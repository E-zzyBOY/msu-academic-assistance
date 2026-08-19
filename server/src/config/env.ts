import dotenv from 'dotenv';

dotenv.config();

function required(name: string): string {
  const value = process.env[name];
  if (!value) {
    throw new Error(`Missing required environment variable: ${name}`);
  }
  return value;
}

const dbDialect = (process.env.DB_DIALECT ?? 'sqlite') as 'sqlite' | 'postgres';

export const env = {
  port: Number(process.env.PORT ?? 4000),
  db: {
    dialect: dbDialect,
    storage: process.env.DB_STORAGE ?? './data/dev.sqlite',
    // Only required for the postgres dialect — sqlite needs none of this.
    host: dbDialect === 'postgres' ? required('DB_HOST') : process.env.DB_HOST ?? '',
    port: Number(process.env.DB_PORT ?? 5432),
    name: dbDialect === 'postgres' ? required('DB_NAME') : process.env.DB_NAME ?? '',
    user: dbDialect === 'postgres' ? required('DB_USER') : process.env.DB_USER ?? '',
    password: process.env.DB_PASSWORD ?? '',
  },
  jwt: {
    secret: required('JWT_SECRET'),
    expiresIn: process.env.JWT_EXPIRES_IN ?? '7d',
  },
  firebaseServiceAccountPath: process.env.FIREBASE_SERVICE_ACCOUNT_PATH,
};
