import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn } from 'typeorm';

@Entity('error_logs')
export class ErrorLog {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ nullable: true })
  userId: string;

  @Column()
  method: string;

  @Column()
  url: string;

  @Column({ type: 'int' })
  statusCode: number;

  @Column({ type: 'text' })
  message: string;

  @Column({ type: 'text', nullable: true })
  stack: string;

  @Column({ type: 'jsonb', nullable: true })
  requestBody: any;

  @CreateDateColumn()
  createdAt: Date;
}
