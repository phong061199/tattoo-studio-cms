const express = require('express');
const fs = require('fs');
const path = require('path');
const multer = require('multer');

const app = express();
const PORT = process.env.PORT || 3000;
const DB_PATH = path.join(__dirname, 'data', 'db.json');

app.use(express.json({ limit: '10mb' }));
app.use(express.static(path.join(__dirname, 'public')));

// Multer storage for image uploads
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    const uploadDir = path.join(__dirname, 'public', 'images', 'uploads');
    if (!fs.existsSync(uploadDir)) fs.mkdirSync(uploadDir, { recursive: true });
    cb(null, uploadDir);
  },
  filename: (req, file, cb) => {
    const safeName = Date.now() + '-' + file.originalname.replace(/[^a-zA-Z0-9._-]/g, '_');
    cb(null, safeName);
  }
});
const upload = multer({ storage });

function readDb() {
  return JSON.parse(fs.readFileSync(DB_PATH, 'utf8'));
}

function writeDb(data) {
  fs.writeFileSync(DB_PATH, JSON.stringify(data, null, 2), 'utf8');
}

// Simple auth middleware for admin routes
const ADMIN_TOKEN = 'tattoo-admin-secret-2026';
function requireAuth(req, res, next) {
  const token = req.headers['x-admin-token'];
  if (token !== ADMIN_TOKEN) {
    return res.status(401).json({ error: 'Unauthorized' });
  }
  next();
}

// Public API: Get all site data (excluding bookings)
app.get('/api/site-data', (req, res) => {
  const db = readDb();
  const { bookings, ...publicData } = db;
  res.json(publicData);
});

// Public API: Create a booking
app.post('/api/bookings', (req, res) => {
  const { customerName, phone, service, artist, date, time, note } = req.body;
  if (!customerName || !phone) {
    return res.status(400).json({ error: 'Vui lòng nhập họ tên và số điện thoại.' });
  }
  const db = readDb();
  const newBooking = {
    id: 'bk-' + Date.now(),
    customerName,
    phone,
    service: service || 'Tư vấn chung',
    artist: artist || 'Bất kỳ Artist nào',
    date: date || '',
    time: time || '',
    note: note || '',
    status: 'pending',
    createdAt: new Date().toISOString()
  };
  db.bookings.unshift(newBooking);
  writeDb(db);
  res.status(201).json({ message: 'Đặt lịch thành công!', booking: newBooking });
});

// Admin Login
app.post('/api/admin/login', (req, res) => {
  const { username, password } = req.body;
  if (username === 'admin' && password === 'admin123') {
    return res.json({ token: ADMIN_TOKEN, user: { username: 'admin', role: 'Quản trị viên' } });
  }
  res.status(401).json({ error: 'Sai tên đăng nhập hoặc mật khẩu' });
});

// Admin: Get full DB
app.get('/api/admin/db', requireAuth, (req, res) => {
  res.json(readDb());
});

// Admin: Update settings
app.put('/api/admin/settings', requireAuth, (req, res) => {
  const db = readDb();
  db.settings = { ...db.settings, ...req.body };
  writeDb(db);
  res.json(db.settings);
});

// Admin: Update booking status or delete
app.patch('/api/admin/bookings/:id', requireAuth, (req, res) => {
  const db = readDb();
  const idx = db.bookings.findIndex(b => b.id === req.params.id);
  if (idx === -1) return res.status(404).json({ error: 'Not found' });
  db.bookings[idx] = { ...db.bookings[idx], ...req.body };
  writeDb(db);
  res.json(db.bookings[idx]);
});

app.delete('/api/admin/bookings/:id', requireAuth, (req, res) => {
  const db = readDb();
  db.bookings = db.bookings.filter(b => b.id !== req.params.id);
  writeDb(db);
  res.json({ ok: true });
});

// Generic CRUD for collections: services, gallery, pricing, artists, testimonials, news
const COLLECTIONS = ['services', 'gallery', 'pricing', 'artists', 'testimonials', 'news'];

app.post('/api/admin/:collection', requireAuth, (req, res) => {
  const { collection } = req.params;
  if (!COLLECTIONS.includes(collection)) return res.status(400).json({ error: 'Invalid collection' });
  const db = readDb();
  const item = { id: collection.slice(0, 3) + '-' + Date.now(), ...req.body };
  db[collection].push(item);
  writeDb(db);
  res.status(201).json(item);
});

app.put('/api/admin/:collection/:id', requireAuth, (req, res) => {
  const { collection, id } = req.params;
  if (!COLLECTIONS.includes(collection)) return res.status(400).json({ error: 'Invalid collection' });
  const db = readDb();
  const idx = db[collection].findIndex(item => item.id === id);
  if (idx === -1) return res.status(404).json({ error: 'Not found' });
  db[collection][idx] = { ...db[collection][idx], ...req.body, id };
  writeDb(db);
  res.json(db[collection][idx]);
});

app.delete('/api/admin/:collection/:id', requireAuth, (req, res) => {
  const { collection, id } = req.params;
  if (!COLLECTIONS.includes(collection)) return res.status(400).json({ error: 'Invalid collection' });
  const db = readDb();
  db[collection] = db[collection].filter(item => item.id !== id);
  writeDb(db);
  res.json({ ok: true });
});

// Admin: Upload image
app.post('/api/admin/upload', requireAuth, upload.single('image'), (req, res) => {
  if (!req.file) return res.status(400).json({ error: 'No file uploaded' });
  res.json({ url: `/images/uploads/${req.file.filename}` });
});

// Admin route
app.get('/admin', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'admin.html'));
});

app.listen(PORT, () => {
  console.log(`Tattoo Studio server running at http://localhost:${PORT}`);
  console.log(`Admin Panel available at http://localhost:${PORT}/admin`);
});
