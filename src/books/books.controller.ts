import { 
  Controller, 
  Get, 
  Post, 
  Delete, 
  Patch,
  Put,
  Body, 
  Param, 
  UseGuards,
  ValidationPipe 
} from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse, ApiBearerAuth, ApiParam, ApiBody } from '@nestjs/swagger';
import { BooksService } from './books.service';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { Roles } from '../auth/decorators/roles.decorator';
import { CurrentUser } from '../auth/decorators/current-user.decorator';
import { UserRole } from '../common/enums/user-role.enum';
import { AddToCartDto } from './dto/add-to-cart.dto';
import { CreateBookDto } from './dto/create-book.dto';
import { UpdateBookDto } from './dto/update-book.dto';
import { UpdateStockDto } from './dto/update-stock.dto';

@ApiTags('Books')
@Controller('books')
@UseGuards(JwtAuthGuard, RolesGuard)
@ApiBearerAuth('JWT-auth')
export class BooksController {
  constructor(private booksService: BooksService) {}

  @Get()
  @Roles(UserRole.CUSTOMER, UserRole.ADMIN)
  @ApiOperation({ summary: 'Get all books (auto-detect by role: customer sees stock > 0, admin sees all)' })
  @ApiResponse({ status: 200, description: 'List of books based on user role' })
  async getAllBooks(@CurrentUser() user: any) {
    if (user.role === UserRole.ADMIN) {
      return this.booksService.getAllBooksAdmin();
    }
    return this.booksService.getAvailableBooks();
  }

  @Get(':id')
  @Roles(UserRole.CUSTOMER, UserRole.ADMIN)
  @ApiOperation({ summary: 'Get book details by ID' })
  @ApiParam({ name: 'id', description: 'Book UUID' })
  @ApiResponse({ status: 200, description: 'Book details' })
  @ApiResponse({ status: 404, description: 'Book not found' })
  async getBookById(@Param('id') id: string) {
    return this.booksService.getBookById(id);
  }

  @Post()
  @Roles(UserRole.ADMIN)
  @ApiOperation({ summary: '[Admin] Create new book' })
  @ApiBody({ type: CreateBookDto })
  @ApiResponse({ status: 201, description: 'Book created successfully' })
  async createBook(@Body(ValidationPipe) createBookDto: CreateBookDto) {
    return this.booksService.createBook(createBookDto);
  }

  @Put(':id')
  @Roles(UserRole.ADMIN)
  @ApiOperation({ summary: '[Admin] Update book details' })
  @ApiParam({ name: 'id', description: 'Book UUID' })
  @ApiBody({ type: UpdateBookDto })
  @ApiResponse({ status: 200, description: 'Book updated successfully' })
  @ApiResponse({ status: 404, description: 'Book not found' })
  async updateBook(
    @Param('id') id: string,
    @Body(ValidationPipe) updateBookDto: UpdateBookDto,
  ) {
    return this.booksService.updateBook(id, updateBookDto);
  }

  @Patch(':id/stock')
  @Roles(UserRole.ADMIN)
  @ApiOperation({ summary: '[Admin] Update book stock' })
  @ApiParam({ name: 'id', description: 'Book UUID' })
  @ApiBody({ type: UpdateStockDto })
  @ApiResponse({ status: 200, description: 'Stock updated successfully' })
  @ApiResponse({ status: 404, description: 'Book not found' })
  async updateStock(
    @Param('id') id: string,
    @Body(ValidationPipe) updateStockDto: UpdateStockDto,
  ) {
    return this.booksService.updateStock(id, updateStockDto);
  }

  @Delete(':id')
  @Roles(UserRole.ADMIN)
  @ApiOperation({ summary: '[Admin] Delete book from catalog' })
  @ApiParam({ name: 'id', description: 'Book UUID' })
  @ApiResponse({ status: 200, description: 'Book deleted successfully' })
  @ApiResponse({ status: 404, description: 'Book not found' })
  async deleteBook(@Param('id') id: string) {
    return this.booksService.deleteBook(id);
  }

  @Post('cart')
  @Roles(UserRole.CUSTOMER)
  @ApiOperation({ summary: '[Customer] Add book to cart' })
  @ApiBody({ type: AddToCartDto })
  @ApiResponse({ status: 201, description: 'Book added to cart' })
  @ApiResponse({ status: 400, description: 'Insufficient stock' })
  async addToCart(
    @CurrentUser() user: any,
    @Body(ValidationPipe) addToCartDto: AddToCartDto,
  ) {
    return this.booksService.addToCart(user.id, addToCartDto);
  }

  @Get('cart/my-cart')
  @Roles(UserRole.CUSTOMER)
  @ApiOperation({ summary: '[Customer] Get my cart items' })
  @ApiResponse({ status: 200, description: 'Cart items with book details' })
  async getCart(@CurrentUser() user: any) {
    return this.booksService.getCart(user.id);
  }

  @Delete('cart/:itemId')
  @Roles(UserRole.CUSTOMER)
  @ApiOperation({ summary: '[Customer] Remove item from cart' })
  @ApiParam({ name: 'itemId', description: 'Cart Item UUID' })
  @ApiResponse({ status: 200, description: 'Item removed from cart' })
  @ApiResponse({ status: 404, description: 'Cart item not found' })
  async removeFromCart(
    @CurrentUser() user: any,
    @Param('itemId') itemId: string,
  ) {
    return this.booksService.removeFromCart(user.id, itemId);
  }
}
