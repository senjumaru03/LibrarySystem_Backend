const express = require('express');
const router = express.Router();
const sql = require('mssql');

router.get('/', async (req, res) => {
  try {
    const result = await sql.query`
      SELECT 
        at.adminTransactionId,
        at.userTransactionId,
        u.firstName,
        u.lastName,
        b.title AS bookTitle,
        at.dateBorrowed,
        at.deadline,
        at.dateReturned,
        at.status,
        p.amount AS penaltyAmount,
        p.status AS penaltyStatus,
        p.penalizedId
      FROM AdminTransactions at
      JOIN Users u ON at.userId = u.userId
      JOIN BookDetails b ON at.bookId = b.bookId
      LEFT JOIN Penalties p ON at.userTransactionId = p.userTransactionId
      ORDER BY at.dateBorrowed DESC
    `;
    res.json(result.recordset);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
