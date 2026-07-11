require("dotenv").config();

const { Pool } = require("pg");

const pool = new Pool({
  host: process.env.DB_HOST,
  port: Number(process.env.DB_PORT),
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
  database: process.env.DB_NAME,
});

pool.on("connect", () => {
  console.log("PostgreSQL bağlantısı kuruldu.");
});

pool.on("error", (error) => {
  console.error("PostgreSQL bağlantı hatası:", error.message);
});

module.exports = pool;