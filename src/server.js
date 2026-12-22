import { createApp } from './app.js';

const DEFAULT_PORT = '3000';
const port = Number.parseInt(process.env.PORT ?? DEFAULT_PORT, 10);

/** Start the demo HTTP server on the configured port. */
createApp().listen(port, () => {
  console.log(`ghostflag-demo-shop listening on port ${port}`);
});
