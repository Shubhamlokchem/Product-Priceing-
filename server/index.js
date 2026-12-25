const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
require('dotenv').config();

const authRoutes    = require('./routes/auth');
const productRoutes = require('./routes/products');
const priceRoutes   = require('./routes/prices');
const queryRoutes   = require('./routes/queries');
const settingRoutes = require('./routes/settings');

const app = express();
app.use(cors());
app.use(express.json());

// Zip JSON answers (product lists etc. shrink to about a tenth) — no extra package needed
const zlib = require('zlib');
app.use((req, res, next) => {
  const json = res.json.bind(res);
  res.json = (obj) => {
    const body = JSON.stringify(obj);
    if (body.length < 1400 || !/\bgzip\b/.test(req.headers['accept-encoding'] || '') || res.get('Content-Encoding')) return json(obj);
    res.set({ 'Content-Type': 'application/json; charset=utf-8', 'Content-Encoding': 'gzip', Vary: 'Accept-Encoding' });
    return res.send(zlib.gzipSync(body));
  };
  next();
});

app.use('/api/auth',     authRoutes);
app.use('/api/products', productRoutes);
app.use('/api/prices',   priceRoutes);
app.use('/api/queries',  queryRoutes);
app.use('/api/settings', settingRoutes);

// Health check (also used to see if the database is connected)
const health = (req, res) => res.json({ message: 'PricingHub API running', database: mongoose.connection.readyState === 1 ? 'connected' : 'not connected' });
app.get('/api', health);
app.use('/api', (req, res) => res.status(404).json({ message: 'API route not found' }));

// ── Frontend: one Render service serves both the API and the React app ───────
// `npm run build` (repo root) builds the client into ./build. If a build is found it is served
// here, and every non-API path returns index.html so React Router pages work on refresh.
const path = require('path');
const fs = require('fs');
const BUILD_DIR = [path.join(__dirname, '..', 'build'), path.join(__dirname, '..', 'client', 'build')]
  .find(d => fs.existsSync(path.join(d, 'index.html')));
if (BUILD_DIR) {
  app.use(express.static(BUILD_DIR));
  app.get('*', (req, res) => res.sendFile(path.join(BUILD_DIR, 'index.html')));
  console.log('Serving frontend from ' + BUILD_DIR);
} else {
  app.get('/', health);   // API-only (no frontend build found)
}

// ── Drop stale indexes from old schema ───────────────────────────────────────
async function dropStaleIndexes() {
  try {
    const db = mongoose.connection.db;
    const collection = db.collection('users');
    const indexes = await collection.indexes();
    const stale = indexes.find(i => i.name === 'username_1');
    if (stale) {
      await collection.dropIndex('username_1');
      console.log('Dropped stale username_1 index');
    }
  } catch (e) {
    // index may not exist — safe to ignore
  }
}

// ── Create default admin if none exists ──────────────────────────────────────
async function seedAdmin() {
  const User = require('./models/User');
  const count = await User.countDocuments({ role: 'admin' });
  if (count > 0) return;
  await User.create({
    name: 'Admin',
    email: 'admin@lokchem.com',
    password: 'admin123',
    role: 'admin',
  });
  console.log('Default admin created → email: admin@lokchem.com  password: admin123');
}

// ── MongoDB connect ───────────────────────────────────────────────────────────
// ── Start ─────────────────────────────────────────────────────────────────────
// The port opens FIRST, so Render always sees the service as up (otherwise a slow or
// blocked database makes Render fail the deploy with "No open ports detected").
// The database then connects in the background and keeps retrying until it works.
const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log('Server running on port ' + PORT));

const missing = ['MONGO_URI', 'JWT_SECRET'].filter(k => !process.env[k]);
if (missing.length) {
  console.error(`\n*** MISSING SETTING: ${missing.join(', ')} ***`);
  console.error('Add it in Render → your backend service → Environment, then redeploy.\n');
}

let started = false;
const connectDb = async () => {
  if (!process.env.MONGO_URI) return;
  try {
    await mongoose.connect(process.env.MONGO_URI, { serverSelectionTimeoutMS: 15000 });
    console.log('MongoDB connected');
    if (!started) {
      started = true;
      await dropStaleIndexes();
      await seedAdmin();
      const { seedProducts, properCaseExistingProducts } = require('./seedData');
      await seedProducts(false);
      await properCaseExistingProducts();   // one-time: existing product names → proper case
    }
  } catch (err) {
    console.error('MongoDB connection error:', err.message);
    console.error('Check MONGO_URI in Render Environment and that MongoDB Atlas → Network Access allows 0.0.0.0/0. Retrying in 15 s…');
    setTimeout(connectDb, 15000);
  }
};
connectDb();
