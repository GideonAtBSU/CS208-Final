var express = require('express');
var router = express.Router();

const NAME_MAX = 50;
const MESSAGE_MAX = 500;
const PAGE_SIZE = 10;

// Remove control characters and surrounding whitespace.
// Non-strings (objects, arrays, numbers) become '' so they fail validation.
function clean(value) {
  if (typeof value !== 'string') return '';
  return value.replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, '').trim();
}

/* GET home page. */
router.get('/', function(req, res, next){
  res.render('index', { title: 'DW Donuts' });
});

router.get('/menu', function(req, res, next){
  res.render('menu', { title: 'DW Menu' });
});

router.get('/about', function(req, res, next){
  res.render('about', { title: 'DW About Us' });
});

router.get('/comments', (req, res) => {
  res.render('comments', { title: 'DW Comments' });
});

// GET /api/comments?page=1 -> one page of comments, newest first
router.get('/api/comments', (req, res) => {
  let page = parseInt(req.query.page, 10);
  if (!Number.isInteger(page) || page < 1) page = 1;

  req.db.query('SELECT COUNT(*) AS total FROM comments', (err, countRows) => {
    if (err) {
      console.error('Count failed:', err);
      return res.status(500).json({ error: 'We could not load comments right now. Please try again.' });
    }

    const total = countRows[0].total;
    const totalPages = Math.max(1, Math.ceil(total / PAGE_SIZE));
    if (page > totalPages) page = totalPages;
    const offset = (page - 1) * PAGE_SIZE;

    req.db.query(
      `SELECT id, name, message, created_at
       FROM comments
       ORDER BY created_at DESC, id DESC
       LIMIT ? OFFSET ?`,
      [PAGE_SIZE, offset],
      (err, rows) => {
        if (err) {
          console.error('Select failed:', err);
          return res.status(500).json({ error: 'We could not load comments right now. Please try again.' });
        }
        res.json({ comments: rows, page, totalPages, total });
      }
    );
  });
});

// POST /api/comments  { name, message }
router.post('/api/comments', (req, res) => {
  const name = clean(req.body && req.body.name);
  const message = clean(req.body && req.body.message);

  const errors = {};
  if (!name) errors.name = 'Please enter your name.';
  else if (name.length > NAME_MAX) errors.name = `Name must be ${NAME_MAX} characters or fewer.`;

  if (!message) errors.message = 'Please enter a comment.';
  else if (message.length > MESSAGE_MAX) errors.message = `Comments must be ${MESSAGE_MAX} characters or fewer.`;

  if (Object.keys(errors).length) {
    return res.status(400).json({ error: 'Please fix the highlighted fields.', fields: errors });
  }

  // Placeholders (?) prevent SQL injection. created_at is filled in by the database.
  req.db.query(
    'INSERT INTO comments (name, message) VALUES (?, ?)',
    [name, message],
    (err, result) => {
      if (err) {
        console.error('Insert failed:', err);
        return res.status(500).json({ error: 'We could not save your comment. Please try again.' });
      }
      req.db.query(
        'SELECT id, name, message, created_at FROM comments WHERE id = ?',
        [result.insertId],
        (err, rows) => {
          if (err || !rows.length) {
            return res.status(201).json({ ok: true });
          }
          res.status(201).json({ comment: rows[0] });
        }
      );
    }
  );
});

module.exports = router;