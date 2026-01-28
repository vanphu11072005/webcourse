export default {
  url: process.env.DATABASE_URL,
  dialect: process.env.DATABASE_DIALECT || "mysql",
  pool: {
    max: parseInt(process.env.DB_POOL_MAX, 10) || 5,
    min: parseInt(process.env.DB_POOL_MIN, 10) || 0,
    acquire: parseInt(process.env.DB_POOL_ACQUIRE, 10) || 30000,
    idle: parseInt(process.env.DB_POOL_IDLE, 10) || 10000,
  },
  dialectOptions: {
    ssl: process.env.DATABASE_SSL === "true" ? {
      require: true,
      rejectUnauthorized: false
    } : false
  }
};