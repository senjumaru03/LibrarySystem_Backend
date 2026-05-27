const express = require('express');
const router = express.Router();
const sql = require('mssql');

router.put('/update', async (req, res) => {
  try {
    await sql.query`
      UPDATE Penalties
      SET amount = DATEDIFF(MINUTE, ut.deadline, ISNULL(ut.dateReturned, GETDATE())) * 10,
          status = 'Overdue'
      FROM Penalties p
      JOIN userTransactions ut ON p.userTransactionId = ut.userTransactionId
      WHERE ut.deadline < GETDATE() AND ut.dateReturned IS NULL AND p.status = 'Overdue'
    `;
    res.json({ success: true, message: 'Penalties updated' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.get('/:userId', async (req, res) => {
  const { userId } = req.params;
  try {
    const result = await sql.query`
      SELECT p.penalizedId, p.userTransactionId, b.title, p.amount, p.status, ut.deadline
      FROM Penalties p
      JOIN userTransactions ut ON p.userTransactionId = ut.userTransactionId
      JOIN BookDetails b ON ut.bookId = b.bookId
      WHERE p.userId = ${userId}
    `;
    res.json(result.recordset);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.put('/pay', async (req, res) => {
  const { penalizedId, userTransactionId } = req.body;

  try {
    await sql.query`
      UPDATE Penalties
      SET status = 'Paid'
      WHERE penalizedId = ${penalizedId}
    `;

    await sql.query`
      UPDATE userTransactions
      SET status = 'Returned',
          dateReturned = GETDATE()
      WHERE userTransactionId = (
        SELECT userTransactionId FROM Penalties WHERE penalizedId = ${penalizedId}
      )
    `;

    await sql.query`
      UPDATE BookDetails
      SET availableBooks = availableBooks + ut.quantityBorrowed
      FROM BookDetails b
      JOIN userTransactions ut ON b.bookId = ut.bookId
      JOIN Penalties p ON ut.userTransactionId = p.userTransactionId
      WHERE p.penalizedId = ${penalizedId}
    `;

    await sql.query`
      UPDATE userTransactions
      SET dateReturned = GETDATE(), status = 'Returned'
      WHERE userTransactionId = ${userTransactionId}
    `;

    res.json({ success: true, message: 'Penalty paid, book returned, inventory updated' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});
;


router.put('/markOverdue', async (req, res) => {
  try {
    await sql.query`
      UPDATE userTransactions
      SET status = 'Overdue'
      WHERE deadline < GETDATE() AND dateReturned IS NULL AND status = 'On-Going'
    `;

    await sql.query`
      INSERT INTO Penalties (userTransactionId, userId, amount, status)
      SELECT ut.userTransactionId, ut.userId,
             DATEDIFF(MINUTE, ut.deadline, GETDATE()) * 10, 'Unpaid'
      FROM userTransactions ut
      WHERE ut.status = 'Overdue'
        AND NOT EXISTS (
          SELECT 1 FROM Penalties p WHERE p.userTransactionId = ut.userTransactionId
        )
    `;

    res.json({ success: true, message: 'Overdue transactions updated and penalties created' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});


module.exports = router;
