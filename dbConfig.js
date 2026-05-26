const sql = require('mssql');

const config = {
  server: 'localhost',
  database: 'Final_Project',
  options: {
    trustServerCertificate: true
  },
  authentication: {
    type: 'default',
    options: {
      userName: 'sa',
      password: 'admin123'
    }
  }
};

module.exports = {
  sql,
  config
};