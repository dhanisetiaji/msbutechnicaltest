import { IsEnum } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';
import { TransactionStatus } from '../../common/enums/transaction-status.enum';

export class UpdateTransactionStatusDto {
  @ApiProperty({ enum: TransactionStatus, example: TransactionStatus.SUCCESS, description: 'Transaction status' })
  @IsEnum(TransactionStatus)
  status: TransactionStatus;
}
