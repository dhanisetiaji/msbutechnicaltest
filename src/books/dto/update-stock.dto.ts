import { IsNumber } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class UpdateStockDto {
  @ApiProperty({ example: 50, description: 'New stock quantity' })
  @IsNumber()
  stock: number;
}
