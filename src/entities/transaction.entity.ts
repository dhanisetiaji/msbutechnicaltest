import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
  ManyToOne,
  OneToMany,
  JoinColumn,
} from 'typeorm';
import { TransactionStatus } from '../common/enums/transaction-status.enum';

@Entity('transactions')
export class Transaction {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column()
  userId: string;

  @Column({
    type: 'enum',
    enum: TransactionStatus,
    default: TransactionStatus.PENDING,
  })
  status: TransactionStatus;

  @Column({ type: 'decimal', precision: 10, scale: 2 })
  totalAmount: number;

  @Column({ nullable: true })
  callbackUrl: string;

  @Column({ nullable: true })
  midtransOrderId: string;

  @Column({ nullable: true })
  midtransTransactionId: string;

  @Column({ nullable: true })
  snapToken: string;

  @Column({ nullable: true })
  snapRedirectUrl: string;

  @ManyToOne('User', 'transactions')
  @JoinColumn({ name: 'userId' })
  user: any;

  @OneToMany('TransactionItem', 'transaction', {
    cascade: true,
  })
  items: any[];

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;
}
