import { Injectable, NotFoundException, BadRequestException, Inject } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, DataSource } from 'typeorm';
import { ConfigService } from '@nestjs/config';
import { Transaction } from '../entities/transaction.entity';
import { TransactionItem } from '../entities/transaction-item.entity';
import { Cart } from '../entities/cart.entity';
import { CartItem } from '../entities/cart-item.entity';
import { Book } from '../entities/book.entity';
import { User } from '../entities/user.entity';
import { TransactionStatus } from '../common/enums/transaction-status.enum';
import { CheckoutDto } from './dto/checkout.dto';
import { UpdateTransactionStatusDto } from './dto/update-transaction-status.dto';

@Injectable()
export class TransactionsService {
  constructor(
    @InjectRepository(Transaction)
    private transactionRepository: Repository<Transaction>,
    @InjectRepository(TransactionItem)
    private transactionItemRepository: Repository<TransactionItem>,
    @InjectRepository(Cart)
    private cartRepository: Repository<Cart>,
    @InjectRepository(CartItem)
    private cartItemRepository: Repository<CartItem>,
    @InjectRepository(Book)
    private bookRepository: Repository<Book>,
    @InjectRepository(User)
    private userRepository: Repository<User>,
    private dataSource: DataSource,
    @Inject('MIDTRANS_SNAP')
    private midtransSnap: any,
    private configService: ConfigService,
  ) {}

  async checkout(userId: string) {
    return this.dataSource.transaction(async (manager) => {
      const user = await manager.findOne(User, { where: { id: userId } });
      
      if (!user) {
        throw new NotFoundException('User not found');
      }

      const cart = await manager.findOne(Cart, {
        where: { userId },
        relations: ['items'],
      });

      if (!cart || !cart.items || cart.items.length === 0) {
        throw new BadRequestException('Cart is empty');
      }

      const cartItems = await manager
        .createQueryBuilder(CartItem, 'cartItem')
        .where('cartItem.cartId = :cartId', { cartId: cart.id })
        .setLock('pessimistic_write')
        .getMany();

      let totalAmount = 0;
      const transactionItems = [];
      const itemDetails = [];

      for (const cartItem of cartItems) {
        const book = await manager.findOne(Book, {
          where: { id: cartItem.bookId },
          lock: { mode: 'pessimistic_write' },
        });

        if (!book) {
          throw new NotFoundException(`Book ${cartItem.bookId} not found`);
        }

        if (book.stock < cartItem.quantity) {
          throw new BadRequestException(
            `Insufficient stock for book: ${book.title}`,
          );
        }

        book.stock -= cartItem.quantity;
        await manager.save(Book, book);

        const itemTotal = Number(book.price) * cartItem.quantity;
        totalAmount += itemTotal;

        transactionItems.push({
          bookId: book.id,
          quantity: cartItem.quantity,
          priceAtPurchase: book.price,
        });

        itemDetails.push({
          id: book.id,
          price: Number(book.price),
          quantity: cartItem.quantity,
          name: book.title,
        });
      }

      const transaction = manager.create(Transaction, {
        userId,
        totalAmount,
        status: TransactionStatus.PENDING,
        callbackUrl: this.configService.get('MIDTRANS_CALLBACK_URL'),
        midtransOrderId: `ORDER-${Date.now()}-${userId.substring(0, 8)}`,
      });

      const savedTransaction = await manager.save(Transaction, transaction);

      for (const item of transactionItems) {
        const transactionItem = manager.create(TransactionItem, {
          transactionId: savedTransaction.id,
          ...item,
        });
        await manager.save(TransactionItem, transactionItem);
      }

      const midtransParameter = {
        transaction_details: {
          order_id: savedTransaction.midtransOrderId,
          gross_amount: Math.round(totalAmount),
        },
        item_details: itemDetails,
        customer_details: {
          email: user.email,
        },
        callbacks: {
          finish: this.configService.get('MIDTRANS_CALLBACK_URL'),
        },
      };

      try {
        const snapTransaction = await this.midtransSnap.createTransaction(midtransParameter);
        
        savedTransaction.snapToken = snapTransaction.token;
        savedTransaction.snapRedirectUrl = snapTransaction.redirect_url;
        await manager.save(Transaction, savedTransaction);
      } catch (error) {
        console.error('Midtrans error:', error);
        throw new BadRequestException('Failed to create payment gateway transaction');
      }

      await manager.delete(CartItem, { cartId: cart.id });

      return {
        transactionId: savedTransaction.id,
        orderId: savedTransaction.midtransOrderId,
        totalAmount: savedTransaction.totalAmount,
        status: savedTransaction.status,
        snapToken: savedTransaction.snapToken,
        snapRedirectUrl: savedTransaction.snapRedirectUrl,
      };
    });
  }

  async handleMidtransNotification(notificationBody: any) {
    const orderId = notificationBody.order_id;
    const transactionStatus = notificationBody.transaction_status;
    const fraudStatus = notificationBody.fraud_status;

    const transaction = await this.transactionRepository.findOne({
      where: { midtransOrderId: orderId },
    });

    if (!transaction) {
      throw new NotFoundException('Transaction not found');
    }

    transaction.midtransTransactionId = notificationBody.transaction_id;

    if (transactionStatus === 'capture') {
      if (fraudStatus === 'accept') {
        transaction.status = TransactionStatus.SUCCESS;
      }
    } else if (transactionStatus === 'settlement') {
      transaction.status = TransactionStatus.SUCCESS;
    } else if (
      transactionStatus === 'cancel' ||
      transactionStatus === 'deny' ||
      transactionStatus === 'expire'
    ) {
      transaction.status = TransactionStatus.FAILED;
      
      await this.dataSource.transaction(async (manager) => {
        const items = await manager.find(TransactionItem, {
          where: { transactionId: transaction.id },
        });

        for (const item of items) {
          const book = await manager.findOne(Book, {
            where: { id: item.bookId },
            lock: { mode: 'pessimistic_write' },
          });

          if (book) {
            book.stock += item.quantity;
            await manager.save(Book, book);
          }
        }
      });
    } else if (transactionStatus === 'pending') {
      transaction.status = TransactionStatus.PENDING;
    }

    await this.transactionRepository.save(transaction);

    if (transaction.callbackUrl) {
      try {
        await fetch(transaction.callbackUrl, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            transactionId: transaction.id,
            orderId: transaction.midtransOrderId,
            status: transaction.status,
            totalAmount: transaction.totalAmount,
            midtransStatus: transactionStatus,
          }),
        });
      } catch (error) {
        console.error('Callback failed:', error);
      }
    }

    return {};
  }

  async updateTransactionStatus(
    transactionId: string,
    updateStatusDto: UpdateTransactionStatusDto,
  ) {
    const transaction = await this.transactionRepository.findOne({
      where: { id: transactionId },
    });

    if (!transaction) {
      throw new NotFoundException('Transaction not found');
    }

    transaction.status = updateStatusDto.status;
    await this.transactionRepository.save(transaction);

    if (transaction.callbackUrl) {
      try {
        await fetch(transaction.callbackUrl, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            transactionId: transaction.id,
            status: transaction.status,
            totalAmount: transaction.totalAmount,
          }),
        });
      } catch (error) {
        console.error('Callback failed:', error);
      }
    }

    return transaction;
  }

  async getMyTransactions(userId: string) {
    return this.transactionRepository.find({
      where: { userId },
      order: { createdAt: 'DESC' },
    });
  }

  async getTransactionDetail(userId: string, transactionId: string) {
    const transaction = await this.transactionRepository.findOne({
      where: { id: transactionId, userId },
    });

    if (!transaction) {
      throw new NotFoundException('Transaction not found');
    }

    const items = await this.transactionItemRepository
      .createQueryBuilder('item')
      .leftJoinAndSelect('item.book', 'book')
      .where('item.transactionId = :transactionId', { transactionId })
      .getMany();

    return {
      ...transaction,
      items: items.map(item => ({
        id: item.id,
        quantity: item.quantity,
        priceAtPurchase: item.priceAtPurchase,
        book: item.book,
      })),
    };
  }

  async getAllTransactionsAdmin() {
    return this.transactionRepository.find({
      order: { createdAt: 'DESC' },
    });
  }

  async getSalesReport() {
    const report = await this.transactionItemRepository
      .createQueryBuilder('item')
      .leftJoinAndSelect('item.book', 'book')
      .leftJoin('item.transaction', 'transaction')
      .where('transaction.status = :status', { status: TransactionStatus.SUCCESS })
      .select([
        'book.id as bookId',
        'book.title as title',
        'book.author as author',
        'book.stock as currentStock',
        'SUM(item.quantity) as totalSold',
        'SUM(item.quantity * item.priceAtPurchase) as totalRevenue',
      ])
      .groupBy('book.id')
      .addGroupBy('book.title')
      .addGroupBy('book.author')
      .addGroupBy('book.stock')
      .getRawMany();

    return report.map(item => ({
      bookId: item.bookId,
      title: item.title,
      author: item.author,
      totalSold: parseInt(item.totalSold) || 0,
      currentStock: item.currentStock,
      totalRevenue: parseFloat(item.totalRevenue) || 0,
    }));
  }
}
