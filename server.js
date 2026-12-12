require('dotenv').config();
const express = require('express');
const mysql = require('mysql2/promise');
const cors = require('cors');
const path = require('path');
const { OAuth2Client } = require('google-auth-library');

const app = express();
const PORT = process.env.PORT || 3000;
const GOOGLE_CLIENT_ID = process.env.GOOGLE_CLIENT_ID || '';
const oauthClient = new OAuth2Client(GOOGLE_CLIENT_ID);

app.use(cors());
app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));

// Koneksi Pool MySQL (Mendukung SSL Aiven Cloud & Lokal)
const pool = mysql.createPool({
  host: process.env.DB_HOST || 'localhost',
  port: Number(process.env.DB_PORT) || 3306,
  user: process.env.DB_USER || 'root',
  password: process.env.DB_PASSWORD || '',
  database: process.env.DB_NAME || 'db_specmatch',
  waitForConnections: true,
  connectionLimit: 10,
  queueLimit: 0,
  ssl: process.env.DB_HOST && process.env.DB_HOST !== 'localhost'
    ? { rejectUnauthorized: false }
    : undefined
});

// Middleware verifikasi Google ID Token
async function verifyGoogleUser(req, res, next) {
  try {
    const authHeader = req.headers.authorization || '';
    const token = authHeader.startsWith('Bearer ') ? authHeader.slice(7) : null;

    if (!token) {
      return res.status(401).json({ error: 'Silakan login dengan akun Google terlebih dahulu.' });
    }

    const ticket = await oauthClient.verifyIdToken({
      idToken: token,
      audience: GOOGLE_CLIENT_ID
    });
    const payload = ticket.getPayload();

    req.user = {
      email: payload.email,
      name: payload.name || payload.email.split('@')[0],
      picture: payload.picture || ''
    };
    next();
  } catch (err) {
    console.error('Auth error:', err.message);
    return res.status(401).json({ error: 'Sesi Google tidak valid atau telah kedaluwarsa. Silakan login ulang.' });
  }
}

// Endpoint mengambil Google Client ID untuk frontend
app.get('/api/auth/config', (req, res) => {
  res.json({ clientId: GOOGLE_CLIENT_ID });
});

// Endpoint verifikasi token saat user baru login
app.post('/api/auth/google', async (req, res) => {
  try {
    const { credential } = req.body;
    if (!credential) {
      return res.status(400).json({ error: 'Token Google tidak ditemukan.' });
    }

    const ticket = await oauthClient.verifyIdToken({
      idToken: credential,
      audience: GOOGLE_CLIENT_ID
    });
    const payload = ticket.getPayload();

    res.json({
      success: true,
      user: {
        email: payload.email,
        name: payload.name,
        picture: payload.picture
      }
    });
  } catch (err) {
    res.status(401).json({ error: 'Verifikasi akun Google gagal: ' + err.message });
  }
});

// ==================== API KATALOG PERANGKAT (PUBLIK) ====================
app.get('/api/perangkat', async (req, res) => {
  try {
    const [rows] = await pool.query('SELECT * FROM perangkat ORDER BY id DESC');
    res.json(rows);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// ==================== API INVENTARIS ASET (PRIVAT PER AKUN GOOGLE) ====================
app.get('/api/inventaris', verifyGoogleUser, async (req, res) => {
  try {
    const [rows] = await pool.query(
      'SELECT * FROM inventaris_aset WHERE user_email = ? ORDER BY id DESC',
      [req.user.email]
    );
    res.json(rows);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.post('/api/inventaris', verifyGoogleUser, async (req, res) => {
  try {
    const { nama_aset, kategori, merek_model, spesifikasi, status_kondisi, harga_beli, tanggal_beli, lokasi_penempatan } = req.body;
    const [result] = await pool.query(
      `INSERT INTO inventaris_aset 
       (user_email, user_name, nama_aset, kategori, merek_model, spesifikasi, status_kondisi, harga_beli, tanggal_beli, lokasi_penempatan) 
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [req.user.email, req.user.name, nama_aset, kategori, merek_model, spesifikasi, status_kondisi, harga_beli || 0, tanggal_beli || null, lokasi_penempatan || '']
    );
    res.status(201).json({ id: result.insertId, message: 'Aset berhasil disimpan ke akun Anda.' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.put('/api/inventaris/:id', verifyGoogleUser, async (req, res) => {
  try {
    const { id } = req.params;
    const { nama_aset, kategori, merek_model, spesifikasi, status_kondisi, harga_beli, tanggal_beli, lokasi_penempatan } = req.body;
    const [result] = await pool.query(
      `UPDATE inventaris_aset 
       SET nama_aset = ?, kategori = ?, merek_model = ?, spesifikasi = ?, status_kondisi = ?, harga_beli = ?, tanggal_beli = ?, lokasi_penempatan = ?
       WHERE id = ? AND user_email = ?`,
      [nama_aset, kategori, merek_model, spesifikasi, status_kondisi, harga_beli || 0, tanggal_beli || null, lokasi_penempatan || '', id, req.user.email]
    );
    if (result.affectedRows === 0) {
      return res.status(404).json({ error: 'Data tidak ditemukan atau bukan milik akun Anda.' });
    }
    res.json({ message: 'Data inventaris berhasil diperbarui.' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.delete('/api/inventaris/:id', verifyGoogleUser, async (req, res) => {
  try {
    const { id } = req.params;
    const [result] = await pool.query(
      'DELETE FROM inventaris_aset WHERE id = ? AND user_email = ?',
      [id, req.user.email]
    );
    if (result.affectedRows === 0) {
      return res.status(404).json({ error: 'Data tidak ditemukan atau bukan milik akun Anda.' });
    }
    res.json({ message: 'Aset berhasil dihapus.' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.get('*', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

if (require.main === module) {
  app.listen(PORT, () => {
    console.log(`Server SpecMatch berjalan di http://localhost:${PORT}`);
  });
}

module.exports = app;