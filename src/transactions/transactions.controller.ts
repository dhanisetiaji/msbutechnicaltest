import {
  Controller,
  Post,
  Get,
  Patch,
  Body,
  Param,
  UseGuards,
  ValidationPipe,
} from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse, ApiBearerAuth, ApiParam, ApiBody } from '@nestjs/swagger';
import { TransactionsService } from './transactions.service';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { Roles } from '../auth/decorators/roles.decorator';
import { CurrentUser } from '../auth/decorators/current-user.decorator';
import { UserRole } from '../common/enums/user-role.enum';
import { CheckoutDto } from './dto/checkout.dto';
import { UpdateTransactionStatusDto } from './dto/update-transaction-status.dto';

@Controller('transactions')
@UseGuards(JwtAuthGuard, RolesGuard)
@ApiBearerAuth('JWT-auth')
export class TransactionsController {
  constructor(private transactionsService: TransactionsService) {}

  @Post('checkout')
  @Roles(UserRole.CUSTOMER)
  @ApiTags('Transactions (Customer)')
  @ApiOperation({ summary: 'Checkout cart and create Midtrans payment' })
  @ApiResponse({ status: 201, description: 'Checkout successful, returns Midtrans Snap token and URL' })
  @ApiResponse({ status: 400, description: 'Cart is empty or insufficient stock' })
  async checkout(@CurrentUser() user: any) {
    return this.transactionsService.checkout(user.id);
  }

  @Get('my-transactions')
  @Roles(UserRole.CUSTOMER)
  @ApiTags('Transactions (Customer)')
  @ApiOperation({ summary: 'Get my transaction history' })
  @ApiResponse({ status: 200, description: 'List of user transactions' })
  async getMyTransactions(@CurrentUser() user: any) {
    return this.transactionsService.getMyTransactions(user.id);
  }

  @Get(':id')
  @Roles(UserRole.CUSTOMER)
  @ApiTags('Transactions (Customer)')
  @ApiOperation({ summary: 'Get transaction detail' })
  @ApiParam({ name: 'id', description: 'Transaction UUID' })
  @ApiResponse({ status: 200, description: 'Transaction details with items' })
  @ApiResponse({ status: 404, description: 'Transaction not found' })
  async getTransactionDetail(
    @CurrentUser() user: any,
    @Param('id') id: string,
  ) {
    return this.transactionsService.getTransactionDetail(user.id, id);
  }

  @Post('midtrans/notification')
  @ApiTags('Transactions (Customer)')
  @ApiOperation({ summary: 'Midtrans payment notification webhook (called by Midtrans)' })
  @ApiResponse({ status: 200, description: 'Notification processed successfully' })
  async handleMidtransNotification(@Body() notificationBody: any) {
    return this.transactionsService.handleMidtransNotification(notificationBody);
  }

  @Patch(':id/status')
  @ApiTags('Transactions (Customer)')
  @ApiOperation({ summary: 'Manually update transaction status' })
  @ApiParam({ name: 'id', description: 'Transaction UUID' })
  @ApiBody({ type: UpdateTransactionStatusDto })
  @ApiResponse({ status: 200, description: 'Transaction status updated' })
  @ApiResponse({ status: 404, description: 'Transaction not found' })
  async updateTransactionStatus(
    @Param('id') id: string,
    @Body(ValidationPipe) updateStatusDto: UpdateTransactionStatusDto,
  ) {
    return this.transactionsService.updateTransactionStatus(id, updateStatusDto);
  }

  @Get('admin/all')
  @Roles(UserRole.ADMIN)
  @ApiTags('Transactions (Admin)')
  @ApiOperation({ summary: 'Get all transactions' })
  @ApiResponse({ status: 200, description: 'List of all transactions with status' })
  async getAllTransactionsAdmin() {
    return this.transactionsService.getAllTransactionsAdmin();
  }

  @Get('admin/sales-report')
  @Roles(UserRole.ADMIN)
  @ApiTags('Transactions (Admin)')
  @ApiOperation({ summary: 'Get sales report per book' })
  @ApiResponse({ status: 200, description: 'Sales report with total sold, current stock, and revenue per book' })
  async getSalesReport() {
    return this.transactionsService.getSalesReport();
  }
}
