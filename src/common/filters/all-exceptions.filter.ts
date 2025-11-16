import {
  ExceptionFilter,
  Catch,
  ArgumentsHost,
  HttpException,
  HttpStatus,
} from '@nestjs/common';
import { Request, Response } from 'express';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { ErrorLog } from '../../entities/error-log.entity';

@Catch()
export class AllExceptionsFilter implements ExceptionFilter {
  constructor(
    @InjectRepository(ErrorLog)
    private errorLogRepository: Repository<ErrorLog>,
  ) {}

  async catch(exception: unknown, host: ArgumentsHost) {
    const ctx = host.switchToHttp();
    const response = ctx.getResponse<Response>();
    const request = ctx.getRequest<Request>();

    const status =
      exception instanceof HttpException
        ? exception.getStatus()
        : HttpStatus.INTERNAL_SERVER_ERROR;

    const message =
      exception instanceof HttpException
        ? exception.getResponse()
        : 'Internal server error';

    const errorResponse = {
      statusCode: status,
      timestamp: new Date().toISOString(),
      path: request.url,
      message: typeof message === 'string' ? message : (message as any).message,
    };

    try {
      const user = (request as any).user;
      await this.errorLogRepository.save({
        userId: user?.id || null,
        method: request.method,
        url: request.url,
        statusCode: status,
        message: JSON.stringify(errorResponse.message),
        stack: exception instanceof Error ? exception.stack : null,
        requestBody: request.body,
      });
    } catch (logError) {
      console.error('Failed to log error:', logError);
    }

    response.status(status).json(errorResponse);
  }
}
