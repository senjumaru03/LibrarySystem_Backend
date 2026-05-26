const express = require('express');
const router = express.Router();
const sql = require('mssql');

router.get('/users', async (req, res) => {
  const result = await sql.query`
    SELECT roleId, COUNT(*) AS total
    FROM Users
    WHERE status = 'Active'
    GROUP BY roleId
  `;
  res.json(result.recordset);
});

router.get('/borrowTrends', async (req, res) => {
  const result = await sql.query`
    SELECT MONTH(dateBorrowed) AS month, COUNT(*) AS total
    FROM userTransactions
    GROUP BY MONTH(dateBorrowed)
    ORDER BY month
  `;
  res.json(result.recordset);
});

router.get('/topBooks', async (req, res) => {
  const result = await sql.query`
    SELECT TOP 5 b.title, COUNT(*) AS total
    FROM userTransactions ut
    JOIN BookDetails b ON ut.bookId = b.bookId
    GROUP BY b.title
    ORDER BY total DESC
  `;
  res.json(result.recordset);
});

router.get('/penalties', async (req, res) => {
  const result = await sql.query`
    SELECT SUM(amount) AS totalCollected, AVG(amount) AS avgFine
    FROM Penalties
    WHERE status = 'Paid'
  `;
  res.json(result.recordset[0]);
});

router.get('/transactionStats', async (req, res) => {
  const result = await sql.query`
    SELECT status, COUNT(*) AS total
    FROM adminTransactions
    GROUP BY status
  `;
  res.json(result.recordset);
});

module.exports = router;
