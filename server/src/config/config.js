require('dotenv').config();

const dialect = process.env.DB_DIALECT || 'sqlite';

const base =
  dialect === 'sqlite'
    ? { dialect: 'sqlite', storage: process.env.DB_STORAGE || './data/dev.sqlite' }
    : {
        username: process.env.DB_USER,
        password: process.env.DB_PASSWORD || null,
        database: process.env.DB_NAME,
        host: process.env.DB_HOST,
        port: process.env.DB_PORT,
        dialect: 'postgres',
      };

module.exports = {
  development: base,
  test: dialect === 'sqlite' ? { dialect: 'sqlite', storage: './data/test.sqlite' } : { ...base, database: `${process.env.DB_NAME}_test` },
  production: base,
};
