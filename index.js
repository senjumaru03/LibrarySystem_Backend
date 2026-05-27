const express = require('express');
const cors = require('cors');

const registerRoute = require('./Routes/Register');
const loginRoute = require('./Routes/Login');
const booksRoute = require('./Routes/Books');
const savedBooksRoute = require('./Routes/SavedBooks');
const userTransactionsRoute = require('./Routes/UserTransactions');
const penaltiesRoute = require('./Routes/Penalties');
const usersRoute = require('./Routes/Users');

const BookManagementRoute = require('./Routes/BookManagement');
const TagRoute = require('./Routes/Tags');
const adminTransactionsRoute = require('./Routes/AdminTransactions');
const ReportsRoute = require('./Routes/Reports');

const { sql, config } = require('./dbConfig');

const cron = require('node-cron');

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

cron.schedule('* * * * *', async () => {
  try {
    await sql.query`
      UPDATE Penalties
      SET amount = DATEDIFF(MINUTE, ut.deadline, GETDATE()) * 10
      FROM Penalties p
      JOIN userTransactions ut ON p.userTransactionId = ut.userTransactionId
      WHERE ut.status = 'Overdue'
        AND p.status = 'Overdue'
        AND ut.deadline < GETDATE()
    `;
    console.log('Penalties updated automatically');
  } catch (err) {
    console.error('Error updating penalties:', err);
  }
});

app.use('/register', registerRoute);
app.use('/login', loginRoute);
app.use('/books', booksRoute);
app.use('/savedBooks', savedBooksRoute);
app.use('/userTransactions', userTransactionsRoute);
app.use('/penalties', penaltiesRoute);
app.use('/users', usersRoute);

app.use('/bookManagement', BookManagementRoute);
app.use('/tags', TagRoute);
app.use('/adminTransactions', adminTransactionsRoute);
app.use('/reports', ReportsRoute);

app.use('/uploads', express.static('uploads'));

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