const express = require('express');
const cors = require('cors');
const registerRoute = require('./Routes/Register');
const loginRoute = require('./Routes/Login');

const app = express();
const port = 3000;


app.use(cors({
  origin: 'http://localhost:5173',
}));
app.use(express.json());

let pool;
async function connectDB() {
  try {
    pool = await sql.connect(config);
    console.log(`Connected to SQL Server port: ${port}`);
  } catch (err) {
    console.error('Database connection failed:', err);
  }
}
connectDB();

app.use('/register', registerRoute);
app.use('/login', loginRoute);

// app.get('/users', async(req,res) => {
//   try{
//     const result = await pool.request().query('SELECT * FROM Users');
//     res.json(result.recordset);
//   } catch (err){
//     console.error('Error fetching users:', err);
//     res.status(500).send('Error fetching users');
//   }
// })

// app.get('/users/:id', async (req, res) => {
//   try {
//     const result = await pool.request()
//       .input('id', sql.Int, req.params.id)
//       .query('SELECT * FROM Users WHERE userId = @id');
//     res.json(result.recordset[0] || {});
//   } catch (err) {
//     console.error('Error fetching user:', err);
//     res.status(500).send('Error fetching user');
//   }
// });

app.listen(port, () => {
  console.log(`Server running at ${port}`);
});