const express = require('express');
const router = express.Router();
const sql = require('mssql');

router.post('/', async (req, res) => {
  const { userId, bookId, quantityBorrowed } = req.body;
  try {
    await sql.query`
    INSERT INTO userTransactions (userId, bookId, dateBorrowed, deadline, status, quantityBorrowed)
    VALUES (${userId}, ${bookId}, GETDATE(), DATEADD(MINUTE, 1, GETDATE()), 'On-Going', ${quantityBorrowed})
    `;

    res.json({ success: true, message: 'Book borrowed successfully' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.get('/:userId', async (req, res) => {
  const { userId } = req.params;
  try {
    await sql.query`
      UPDATE userTransactions
      SET status = 'Overdue'
      WHERE deadline < GETDATE() AND dateReturned IS NULL AND status = 'On-Going'
    `;

    const result = await sql.query`
      SELECT ut.userTransactionId, ut.bookId, b.title, ut.dateBorrowed, ut.deadline, ut.dateReturned, ut.status, ut.quantityBorrowed
      FROM userTransactions ut
      JOIN BookDetails b ON ut.bookId = b.bookId
      WHERE ut.userId = ${userId}
    `;
    res.json(result.recordset);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});


router.put('/return', async (req, res) => {
  const { userTransactionId, bookId, quantityBorrowed } = req.body;
  try {
    await sql.query`
      UPDATE userTransactions
      SET dateReturned = GETDATE(), status = 'Returned'
      WHERE userTransactionId = ${userTransactionId}
    `;

    await sql.query`
      UPDATE BookDetails
      SET availableBooks = availableBooks + ${quantityBorrowed}
      WHERE bookId = ${bookId}
    `;

    res.json({ success: true, message: 'Book returned successfully' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});


module.exports = router;
