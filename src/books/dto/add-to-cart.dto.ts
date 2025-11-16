import { IsUUID, IsNumber, Min } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class AddToCartDto {
  @ApiProperty({ example: 'd4e5f6a7-b8c9-4d5e-1f2a-3b4c5d6e7f8a', description: 'Book UUID' })
  @IsUUID()
  bookId: string;

  @ApiProperty({ example: 2, description: 'Quantity to add', minimum: 1 })
  @IsNumber()
  @Min(1)
  quantity: number;
}
