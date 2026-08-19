import { app } from './app';
import { env } from './config/env';
import { sequelize } from './models';

async function main() {
  await sequelize.authenticate();
  console.log('Database connection established.');

  app.listen(env.port, () => {
    console.log(`Server listening on http://localhost:${env.port}`);
  });
}

main().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
