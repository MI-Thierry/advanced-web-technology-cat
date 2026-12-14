const mysql = require('mysql2/promise');
const { Sequelize } = require('sequelize');

// XAMPP default: user "root" with no password
const DB = { host: 'localhost', user: 'root', password: '', name: 'FYP' };

const sequelize = new Sequelize(DB.name, DB.user, DB.password, {
  host: DB.host,
  dialect: 'mysql',
  logging: false,
});

// Create the FYP database if it does not exist yet
async function createDatabase() {
  const conn = await mysql.createConnection({ host: DB.host, user: DB.user, password: DB.password });
  await conn.query(`CREATE DATABASE IF NOT EXISTS \`${DB.name}\``);
  await conn.end();
}

module.exports = { sequelize, createDatabase };
