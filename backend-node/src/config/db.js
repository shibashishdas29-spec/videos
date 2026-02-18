const mongoose = require("mongoose");
const { Pool } = require("pg");

let pgPool = null;

async function initDbConnections() {
  const mongoUri = process.env.MONGO_URI;
  const postgresUrl = process.env.POSTGRES_URL;

  if (mongoUri) {
    mongoose
      .connect(mongoUri)
      .then(() => console.log("MongoDB connected"))
      .catch((err) => console.warn("MongoDB unavailable:", err.message));
  }

  if (postgresUrl) {
    pgPool = new Pool({ connectionString: postgresUrl });
    pgPool
      .query("SELECT 1")
      .then(() => console.log("PostgreSQL connected"))
      .catch((err) => console.warn("PostgreSQL unavailable:", err.message));
  }
}

function getPgPool() {
  return pgPool;
}

module.exports = { initDbConnections, getPgPool };
