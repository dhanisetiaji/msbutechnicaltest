import { Injectable, NestMiddleware } from '@nestjs/common';
import { Request, Response, NextFunction } from 'express';

@Injectable()
export class RateLimitMiddleware implements NestMiddleware {
  private requests: Map<string, number[]> = new Map();
  private readonly limit = 100;
  private readonly windowMs = 60000;

  use(req: Request, res: Response, next: NextFunction) {
    const user = (req as any).user;
    const identifier = user?.id || req.ip;
    const now = Date.now();

    if (!this.requests.has(identifier)) {
      this.requests.set(identifier, []);
    }

    const userRequests = this.requests.get(identifier)!;
    const recentRequests = userRequests.filter(
      (timestamp) => now - timestamp < this.windowMs,
    );

    if (recentRequests.length >= this.limit) {
      return res.status(429).json({
        statusCode: 429,
        message: 'Too many requests, please try again later',
        timestamp: new Date().toISOString(),
      });
    }

    recentRequests.push(now);
    this.requests.set(identifier, recentRequests);

    next();
  }
}
