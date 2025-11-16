import { IsString, IsNumber, IsOptional, Min } from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export class CreateBookDto {
  @ApiProperty({ example: 'Clean Code', description: 'Book title' })
  @IsString()
  title: string;

  @ApiProperty({ example: 'Robert C. Martin', description: 'Book author' })
  @IsString()
  author: string;

  @ApiPropertyOptional({ example: 'A handbook of agile software craftsmanship', description: 'Book description' })
  @IsOptional()
  @IsString()
  description?: string;

  @ApiProperty({ example: 45.00, description: 'Book price', minimum: 0 })
  @IsNumber()
  @Min(0)
  price: number;

  @ApiProperty({ example: 15, description: 'Available stock', minimum: 0 })
  @IsNumber()
  @Min(0)
  stock: number;

  @ApiPropertyOptional({ example: '978-0132350884', description: 'ISBN number' })
  @IsOptional()
  @IsString()
  isbn?: string;

  @ApiPropertyOptional({ example: 'Prentice Hall', description: 'Publisher name' })
  @IsOptional()
  @IsString()
  publisher?: string;

  @ApiPropertyOptional({ example: 2008, description: 'Publication year' })
  @IsOptional()
  @IsNumber()
  publishedYear?: number;
}
