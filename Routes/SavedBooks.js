const express = require('express');
const router = express.Router();
const sql = require('mssql');

router.post('/', async (req, res) => {
  const { userId, bookId } = req.body;
  try {
    const result = await sql.query`
      SELECT * FROM SavedBooks WHERE userId = ${userId} AND bookId = ${bookId}
    `;
    if (result.recordset.length > 0) {
      await sql.query`
        UPDATE SavedBooks
        SET dateSaved = GETDATE(), dateUnsaved = NULL
        WHERE userId = ${userId} AND bookId = ${bookId}
      `;
    } else {
      await sql.query`
        INSERT INTO SavedBooks (userId, bookId, dateSaved)
        VALUES (${userId}, ${bookId}, GETDATE())
      `;
    }
    res.json({ success: true, message: 'Book saved successfully' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});


router.get('/:userId', async (req, res) => {
  const { userId } = req.params;
  try {
    const result = await sql.query`
      SELECT sb.savedBookId, sb.bookId, b.title, b.author, sb.dateSaved
      FROM SavedBooks sb
      JOIN BookDetails b ON sb.bookId = b.bookId
      WHERE sb.userId = ${userId} AND sb.dateUnsaved IS NULL
    `;
    res.json(result.recordset);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.put('/unsave', async (req, res) => {
  const { userId, bookId } = req.body;
  try {
    await sql.query`
      UPDATE SavedBooks
      SET dateUnsaved = GETDATE()
      WHERE userId = ${userId} AND bookId = ${bookId} AND dateUnsaved IS NULL
    `;
    res.json({ success: true, message: 'Book unsaved successfully' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;