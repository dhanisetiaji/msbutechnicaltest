import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, MoreThan } from 'typeorm';
import { Book } from '../entities/book.entity';
import { Cart } from '../entities/cart.entity';
import { CartItem } from '../entities/cart-item.entity';
import { AddToCartDto } from './dto/add-to-cart.dto';
import { CreateBookDto } from './dto/create-book.dto';
import { UpdateBookDto } from './dto/update-book.dto';
import { UpdateStockDto } from './dto/update-stock.dto';

@Injectable()
export class BooksService {
  constructor(
    @InjectRepository(Book)
    private bookRepository: Repository<Book>,
    @InjectRepository(Cart)
    private cartRepository: Repository<Cart>,
    @InjectRepository(CartItem)
    private cartItemRepository: Repository<CartItem>,
  ) {}

  async getAvailableBooks() {
    return this.bookRepository.find({
      where: { stock: MoreThan(0) },
      order: { createdAt: 'DESC' },
    });
  }

  async getBookById(id: string) {
    const book = await this.bookRepository.findOne({ where: { id } });
    
    if (!book) {
      throw new NotFoundException('Book not found');
    }

    return book;
  }

  async addToCart(userId: string, addToCartDto: AddToCartDto) {
    const book = await this.bookRepository.findOne({
      where: { id: addToCartDto.bookId },
    });

    if (!book) {
      throw new NotFoundException('Book not found');
    }

    if (book.stock < addToCartDto.quantity) {
      throw new BadRequestException('Insufficient stock');
    }

    let cart = await this.cartRepository.findOne({
      where: { userId },
      relations: ['items'],
    });

    if (!cart) {
      cart = this.cartRepository.create({ userId });
      await this.cartRepository.save(cart);
    }

    const existingItem = await this.cartItemRepository.findOne({
      where: { cartId: cart.id, bookId: addToCartDto.bookId },
    });

    if (existingItem) {
      const newQuantity = existingItem.quantity + addToCartDto.quantity;
      
      if (book.stock < newQuantity) {
        throw new BadRequestException('Insufficient stock');
      }

      existingItem.quantity = newQuantity;
      await this.cartItemRepository.save(existingItem);
      
      return existingItem;
    }

    const cartItem = this.cartItemRepository.create({
      cartId: cart.id,
      bookId: addToCartDto.bookId,
      quantity: addToCartDto.quantity,
    });

    await this.cartItemRepository.save(cartItem);

    return cartItem;
  }

  async getCart(userId: string) {
    const cart = await this.cartRepository.findOne({
      where: { userId },
      relations: ['items'],
    });

    if (!cart) {
      return { items: [] };
    }

    const items = await this.cartItemRepository
      .createQueryBuilder('cartItem')
      .leftJoinAndSelect('cartItem.book', 'book')
      .where('cartItem.cartId = :cartId', { cartId: cart.id })
      .getMany();

    return {
      id: cart.id,
      items: items.map(item => ({
        id: item.id,
        quantity: item.quantity,
        book: item.book,
      })),
    };
  }

  async removeFromCart(userId: string, cartItemId: string) {
    const cart = await this.cartRepository.findOne({
      where: { userId },
    });

    if (!cart) {
      throw new NotFoundException('Cart not found');
    }

    const cartItem = await this.cartItemRepository.findOne({
      where: { id: cartItemId, cartId: cart.id },
    });

    if (!cartItem) {
      throw new NotFoundException('Cart item not found');
    }

    await this.cartItemRepository.remove(cartItem);

    return { message: 'Item removed from cart' };
  }

  async getAllBooksAdmin() {
    return this.bookRepository.find({
      order: { createdAt: 'DESC' },
    });
  }

  async createBook(createBookDto: CreateBookDto) {
    const book = this.bookRepository.create(createBookDto);
    return this.bookRepository.save(book);
  }

  async updateBook(id: string, updateBookDto: UpdateBookDto) {
    const book = await this.bookRepository.findOne({ where: { id } });

    if (!book) {
      throw new NotFoundException('Book not found');
    }

    Object.assign(book, updateBookDto);
    return this.bookRepository.save(book);
  }

  async updateStock(id: string, updateStockDto: UpdateStockDto) {
    return this.bookRepository.manager.transaction(async (manager) => {
      const book = await manager.findOne(Book, {
        where: { id },
        lock: { mode: 'pessimistic_write' },
      });

      if (!book) {
        throw new NotFoundException('Book not found');
      }

      book.stock = updateStockDto.stock;
      return manager.save(Book, book);
    });
  }

  async deleteBook(id: string) {
    const book = await this.bookRepository.findOne({ where: { id } });
    
    if (!book) {
      throw new NotFoundException('Book not found');
    }

    await this.bookRepository.remove(book);
    return {};
  }
}