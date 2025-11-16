import { Module, Global } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';

const midtransClientCore = require('midtrans-client').CoreApi;
const midtransClientSnap = require('midtrans-client').Snap;

@Global()
@Module({
  providers: [
    {
      provide: 'MIDTRANS_CORE',
      useFactory: (configService: ConfigService) => {
        return new midtransClientCore({
          isProduction: configService.get('MIDTRANS_IS_PRODUCTION') === 'true',
          serverKey: configService.get('MIDTRANS_SERVER_KEY'),
          clientKey: configService.get('MIDTRANS_CLIENT_KEY'),
        });
      },
      inject: [ConfigService],
    },
    {
      provide: 'MIDTRANS_SNAP',
      useFactory: (configService: ConfigService) => {
        return new midtransClientSnap({
          isProduction: configService.get('MIDTRANS_IS_PRODUCTION') === 'true',
          serverKey: configService.get('MIDTRANS_SERVER_KEY'),
          clientKey: configService.get('MIDTRANS_CLIENT_KEY'),
        });
      },
      inject: [ConfigService],
    },
  ],
  exports: ['MIDTRANS_CORE', 'MIDTRANS_SNAP'],
})
export class MidtransModule {}
