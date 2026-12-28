import { Module } from '@nestjs/common';
import { AppController } from './app.controller.js';
import { AccountController } from './auth/account.controller.js';
import { AppService } from './app.service.js';

@Module({
  controllers: [AppController, AccountController],
  providers: [AppService],
})
export class AppModule {}
