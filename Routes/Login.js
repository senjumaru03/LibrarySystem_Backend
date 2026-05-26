const express = require('express');
const router = express.Router();
const { sql, config } = require('../dbConfig');

router.post('/', async (req, res) => {
  const { email, password } = req.body;

  try {
    const pool = await sql.connect(config);

    const result = await pool.request()
      .input('email', sql.VarChar, email)
      .query(`
        SELECT userId, username, passwordHash, roleId, firstName, lastName, email, status
        FROM Users
        WHERE email = @email
      `);

    if (result.recordset.length === 0) {
      return res.status(401).json({ success: false, message: 'Invalid email or password' });
    }

    const user = result.recordset[0];

    if (user.passwordHash !== password) {
      return res.status(401).json({ success: false, message: 'Invalid email or password' });
    }

    let details = null;

    if (user.roleId === 1) { 
      const studentResult = await pool.request()
        .input('userId', sql.Int, user.userId)
        .query('SELECT course, yearLevel FROM StudentDetails WHERE userId = @userId');
      details = studentResult.recordset[0] || null;
    } else if (user.roleId === 2) {
      const facultyResult = await pool.request()
        .input('userId', sql.Int, user.userId)
        .query('SELECT department FROM ProfessorDetails WHERE userId = @userId');
      details = facultyResult.recordset[0] || null;
    } else if (user.roleId === 3) {
      const staffResult = await pool.request()
        .input('userId', sql.Int, user.userId)
        .query('SELECT office FROM StaffDetails WHERE userId = @userId');
      details = staffResult.recordset[0] || null;
    }

    res.json({ success: true, user, details });
  } catch (err) {
    console.error(err);
    res.status(500).send('Login failed');
  }
});
;

module.exports = router;
