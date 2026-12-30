import { Body, Controller, Delete, Get, HttpCode, Param, Post, Put, Query, Req, UseGuards } from '@nestjs/common';
import { AuthGuard, type AuthRequest } from '../auth/auth.guard.js';
import { VerifiedGuard } from '../common/verified.guard.js';
import { parsePost } from './post.validation.js';
import { PostsService } from './posts.service.js';

@Controller('posts')
@UseGuards(AuthGuard, VerifiedGuard)
export class PostsController {
  constructor(private readonly posts: PostsService) {}

  @Post()
  create(@Req() { user }: AuthRequest, @Body() body: unknown) {
    return this.posts.create(user.uid, parsePost(body, user.uid));
  }

  // GET /posts?author=uid, without the parameter returns my posts
  @Get()
  list(@Req() { user }: AuthRequest, @Query('author') author?: string, @Query('cursor') cursor?: string) {
    return this.posts.byAuthor(typeof author === 'string' && author ? author : user.uid, cursor);
  }

  @Get('feed')
  feed(@Query('cursor') cursor?: string) {
    return this.posts.feed(cursor);
  }

  @Get(':id')
  get(@Param('id') id: string) {
    return this.posts.get(id);
  }

  @Put(':id')
  update(@Req() { user }: AuthRequest, @Param('id') id: string, @Body() body: unknown) {
    return this.posts.update(id, user.uid, parsePost(body, user.uid));
  }

  @Delete(':id')
  @HttpCode(204)
  remove(@Req() { user }: AuthRequest, @Param('id') id: string) {
    return this.posts.remove(id, user.uid);
  }
}
