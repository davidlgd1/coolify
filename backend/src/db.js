const mysql = require('mysql2/promise');

const pool = mysql.createPool({
  host: process.env.MARIADB_HOST || 'localhost',
  user: process.env.MARIADB_USER || 'user',
  password: process.env.MARIADB_PASSWORD || 'password',
  database: process.env.MARIADB_DATABASE || 'bd',
  waitForConnections: true,
  connectionLimit: 5,
});

module.exports = pool;
