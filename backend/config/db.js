import { Client as PgClient } from "pg";
import { MongoClient } from "mongodb";

export async function connectPostgres(connectionString) {
  const client = new PgClient({ connectionString });
  await client.connect();
  return client;
}

export async function connectMongo(connectionString, dbName) {
  const client = new MongoClient(connectionString);
  await client.connect();
  return client.db(dbName);
}
