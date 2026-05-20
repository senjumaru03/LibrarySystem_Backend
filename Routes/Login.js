const express = require('express');
const router = express.Router();
const { sql, config } = require('../dbConfig');

router.post('/', async (req, res) => {
  const { email, password } = req.body;

  try {
    const pool = await sql.connect(config);

    const result = await pool.request()
      .input('email', sql.VarChar, email)
      .query('SELECT userId, username, passwordHash, roleId, firstName, lastName FROM Users WHERE email = @email');

    if (result.recordset.length === 0) {
      return res.status(401).json({ success: false, message: 'Invalid email or password' });
    }

    const user = result.recordset[0];

    if (user.passwordHash !== password) {
      return res.status(401).json({ success: false, message: 'Invalid email or password' });
    }

    res.json({ success: true, user });
  } catch (err) {
    console.error(err);
    res.status(500).send('Login failed');
  }
});

module.exports = router;
