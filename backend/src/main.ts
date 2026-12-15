import { createApp } from './app';

async function start() {
  const app = await createApp();
  app.enableShutdownHooks();
  await app.listen(Number(process.env.PORT ?? 3000), process.env.HOST ?? '127.0.0.1');
}

start().catch((error: Error) => {
  console.error(error.message);
  process.exitCode = 1;
});
