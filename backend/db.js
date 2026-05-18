const { Pool } = require("pg");

const pool = new Pool({
  user: "postgres",
  host: "localhost",
  database: "expense_tracker",
  password: "Reilla@4321",
  port: 5432,
});

module.exports = pool;