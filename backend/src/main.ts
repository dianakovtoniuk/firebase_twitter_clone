import { NestFactory } from '@nestjs/core';
import { ExpressAdapter } from '@nestjs/platform-express';
import express from 'express';
import { initializeApp } from 'firebase-admin/app';
import { onRequest } from 'firebase-functions/v2/https';
import { AppModule } from './app.module.js';

initializeApp();

const server = express();
let ready: Promise<unknown> | undefined;

async function bootstrap() {
  const app = await NestFactory.create(AppModule, new ExpressAdapter(server), {
    bodyParser: false,
  });
  app.setGlobalPrefix('api');
  await app.init();
}

export const api = onRequest({ region: 'europe-west1' }, async (req, res) => {
  await (ready ??= bootstrap());
  server(req, res);
});