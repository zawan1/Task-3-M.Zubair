require('dotenv').config();

const { createApp } = require('./app');
const { port } = require('./config');
const { ensureSeeded } = require('./store');

async function bootstrap() {
  await ensureSeeded();

  const app = createApp();

  app.listen(port, () => {
    // eslint-disable-next-line no-console
    console.log(`Municipal Complaint API listening on port ${port}`);
  });
}

bootstrap().catch((error) => {
  // eslint-disable-next-line no-console
  console.error(error);
  process.exit(1);
});
