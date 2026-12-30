import { Module } from '@nestjs/common';
import { AppController } from './app.controller.js';
import { AccountController } from './auth/account.controller.js';
import { ProfileController } from './profile/profile.controller.js';
import { PostsController } from './posts/posts.controller.js';
import { PostsService } from './posts/posts.service.js';
import { AppService } from './app.service.js';

@Module({
  controllers: [AppController, AccountController, ProfileController, PostsController],
  providers: [AppService, PostsService],
})
export class AppModule {}
