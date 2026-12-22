import { createApp } from './app.js';

const port = Number.parseInt(process.env.PORT ?? '3000', 10);

createApp().listen(port, () => {
  console.log(`ghostflag-demo-shop listening on port ${port}`);
});
