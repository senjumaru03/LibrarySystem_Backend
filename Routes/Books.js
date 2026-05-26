const express = require('express');
const router = express.Router();
const sql = require('mssql');

router.get('/', async (req, res) => {
  try {
    const result = await sql.query`SELECT * FROM BookDetails`;
    res.json(result.recordset);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.get('/:id', async (req, res) => {
  const { id } = req.params;
  try {
    const result = await sql.query`
      SELECT * FROM BookDetails WHERE bookId = ${id}
    `;
    if (result.recordset.length === 0) {
      return res.status(404).json({ message: 'Book not found' });
    }
    res.json(result.recordset[0]);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});


module.exports = router;
