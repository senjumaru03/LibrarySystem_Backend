// Routes/BookManagement.js
const express = require('express');
const router = express.Router();
const sql = require('mssql');
const multer = require('multer');
const path = require('path');

const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, 'uploads/');
  },
  filename: (req, file, cb) => {
    cb(null, Date.now() + path.extname(file.originalname));
  }
});

const upload = multer({ storage });

router.get('/', async (req, res) => {
  const result = await sql.query`SELECT * FROM BookDetails Order By BookId DESC`;
  res.json(result.recordset);
});

router.post('/', upload.single('picture'), async (req, res) => {
  const { title, author, isbn, publisher, publicationDate, tagId, availableBooks } = req.body;
  const picturePath = req.file ? `/uploads/${req.file.filename}` : null;

  const result = await sql.query`
    INSERT INTO BookDetails (title, author, isbn, publisher, publicationDate, tagId, availableBooks, picture)
    OUTPUT INSERTED.*
    VALUES (${title}, ${author}, ${isbn}, ${publisher}, ${publicationDate}, ${tagId}, ${availableBooks}, ${picturePath})
  `;
  res.json(result.recordset[0]);
});

router.put('/:bookId', upload.single('picture'), async (req, res) => {
  const { bookId } = req.params;
  const { title, author, isbn, publisher, publicationDate, tagId, availableBooks } = req.body;
  const picturePath = req.file ? `/uploads/${req.file.filename}` : req.body.picture;

  await sql.query`
    UPDATE BookDetails
    SET title=${title}, author=${author}, isbn=${isbn}, publisher=${publisher},
        publicationDate=${publicationDate}, tagId=${tagId}, availableBooks=${availableBooks}, picture=${picturePath}
    WHERE bookId=${bookId}
  `;
  res.json({ success: true });
});

router.delete('/:bookId', async (req, res) => {
  const { bookId } = req.params;
  await sql.query`DELETE FROM BookDetails WHERE bookId=${bookId}`;
  res.json({ success: true });
});

module.exports = router;
