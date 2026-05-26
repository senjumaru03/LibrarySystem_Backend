const express = require('express');
const router = express.Router();
const sql = require('mssql');

router.get('/', async (req, res) => {
  try {
    const result = await sql.query`SELECT * FROM adminTransactions`;
    res.json(result.recordset);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
