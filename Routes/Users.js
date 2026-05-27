const express = require('express');
const router = express.Router();
const sql = require('mssql');

router.put('/:userId', async (req, res) => {
  const { userId } = req.params;
  const { firstName, lastName, email, course, yearLevel, department, office } = req.body;

  try {
    await sql.query`
      UPDATE Users
      SET firstName = ${firstName}, lastName = ${lastName}, email = ${email}
      WHERE userId = ${userId}
    `;

    const roleResult = await sql.query`SELECT roleId FROM Users WHERE userId = ${userId}`;
    const roleId = roleResult.recordset[0].roleId;

    if (roleId === 1) {
      await sql.query`
        UPDATE StudentDetails
        SET course = ${course}, yearLevel = ${yearLevel}
        WHERE userId = ${userId}
      `;
    } else if (roleId === 2) {
      await sql.query`
        UPDATE FacultyDetails
        SET department = ${department}
        WHERE userId = ${userId}
      `;
    } else if (roleId === 3) {
      await sql.query`
        UPDATE StaffDetails
        SET office = ${office}
        WHERE userId = ${userId}
      `;
    }

    res.json({ success: true, message: 'Profile updated successfully' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.get('/', async (req, res) => {
  try {
    const result = await sql.query`SELECT * FROM Users ORDER BY userId DESC`;
    res.json(result.recordset);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.put('/:userId/status', async (req, res) => {
  const { userId } = req.params;
  const { status } = req.body;

  try {
    await sql.query`
      UPDATE Users
      SET status = ${status}, isDeleted = ${status === 'Inactive' ? 1 : 0}
      WHERE userId = ${userId}
    `;
    res.json({ success: true, message: `User ${status}` });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});


module.exports = router;
