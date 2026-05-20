const express = require('express');
const router = express.Router();
const { sql, config } = require('../dbConfig');

router.post('/', async (req, res) => {
  const { roleName, username, passwordHash, firstName, lastName, email, course, yearLevel, department, office } = req.body;

  try {
    const pool = await sql.connect(config);

    const roleResult = await pool.request()
      .input('roleName', sql.VarChar, roleName)
      .query('SELECT roleId FROM Roles WHERE roleName = @roleName');

    if (roleResult.recordset.length === 0) {
      return res.status(400).send('Invalid role');
    }
    const roleId = roleResult.recordset[0].roleId;

    const userResult = await pool.request()
      .input('roleId', sql.Int, roleId)
      .input('username', sql.VarChar, username)
      .input('passwordHash', sql.VarChar, passwordHash)
      .input('firstName', sql.VarChar, firstName)
      .input('lastName', sql.VarChar, lastName)
      .input('email', sql.VarChar, email)
      .query(`
        INSERT INTO Users (roleId, username, passwordHash, firstName, lastName, email)
        OUTPUT INSERTED.userId
        VALUES (@roleId, @username, @passwordHash, @firstName, @lastName, @email)
      `);

    const userId = userResult.recordset[0].userId;

    if (roleName === 'Student') {
      await pool.request()
        .input('userId', sql.Int, userId)
        .input('course', sql.VarChar, course)
        .input('yearLevel', sql.Int, parseInt(yearLevel))
        .query('INSERT INTO StudentDetails (userId, course, yearLevel) VALUES (@userId, @course, @yearLevel)');
        console.log('Received payload:', req.body);
    } else if (roleName === 'Faculty') {
      await pool.request()
        .input('userId', sql.Int, userId)
        .input('department', sql.VarChar, department)
        .query('INSERT INTO ProfessorDetails (userId, department) VALUES (@userId, @department)');
        console.log('Received payload:', req.body);
    } else if (roleName === 'Staff') {
      await pool.request()
        .input('userId', sql.Int, userId)
        .input('office', sql.VarChar, office)
        .query('INSERT INTO StaffDetails (userId, office) VALUES (@userId, @office)');
    }

    res.json({ success: true, userId });
  } catch (err) {
    console.error(err);
    res.status(500).send('Registration failed');
  }
});

module.exports = router;
