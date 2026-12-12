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
  database: process.env.DB_NAME || 'defaultdb',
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
      return res.status(401).json({ success: false, error: 'Silakan login dengan akun Google terlebih dahulu.' });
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
    return res.status(401).json({ success: false, error: 'Sesi Google tidak valid atau kedaluwarsa. Silakan login ulang.' });
  }
}

// ==================== ENDPOINT HEALTH CHECK DATABASE ====================
app.get('/api/health', async (req, res) => {
  try {
    await pool.query('SELECT 1');
    const isCloud = process.env.DB_HOST && process.env.DB_HOST !== 'localhost';
    res.json({
      status: 'ONLINE',
      database: isCloud ? 'Aiven MySQL Cloud' : 'MySQL Lokal'
    });
  } catch (err) {
    console.error('DB Health Error:', err.message);
    res.status(500).json({
      status: 'OFFLINE',
      error: err.message
    });
  }
});

// ==================== ENDPOINT GOOGLE AUTH ====================
app.get('/api/auth/config', (req, res) => {
  res.json({ clientId: GOOGLE_CLIENT_ID });
});

app.post('/api/auth/google', async (req, res) => {
  try {
    const { credential } = req.body;
    if (!credential) {
      return res.status(400).json({ success: false, error: 'Token Google tidak ditemukan.' });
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
    res.status(401).json({ success: false, error: 'Verifikasi akun Google gagal: ' + err.message });
  }
});

// ==================== API KATALOG PERANGKAT (PUBLIK) ====================
app.get('/api/perangkat', async (req, res) => {
  try {
    const [rows] = await pool.query('SELECT * FROM perangkat ORDER BY id DESC');
    res.json({ success: true, data: rows });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// ==================== API INVENTARIS ASET (PRIVAT PER AKUN GOOGLE) ====================
app.get('/api/inventaris', verifyGoogleUser, async (req, res) => {
  try {
    const [rows] = await pool.query(
      'SELECT * FROM inventaris_aset WHERE user_email = ? ORDER BY id DESC',
      [req.user.email]
    );
    res.json({ success: true, data: rows });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

app.post('/api/inventaris', verifyGoogleUser, async (req, res) => {
  try {
    const {
      kode_aset,
      nama_perangkat,
      pemilik_divisi,
      kondisi,
      prosesor_chipset,
      gpu_grafis,
      ram_gb,
      storage_gb,
      tipe_storage,
      layar_display,
      sistem_pendingin,
      baterai_daya,
      harga_beli_idr,
      skor_performa,
      skor_efisiensi,
      catatan_aset
    } = req.body;

    const [result] = await pool.query(
      `INSERT INTO inventaris_aset 
       (user_email, kode_aset, nama_perangkat, pemilik_divisi, kondisi, prosesor_chipset, gpu_grafis, ram_gb, storage_gb, tipe_storage, layar_display, sistem_pendingin, baterai_daya, harga_beli_idr, skor_performa, skor_efisiensi, catatan_aset) 
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        req.user.email,
        kode_aset,
        nama_perangkat,
        pemilik_divisi || 'Gudang Lab Informatika',
        kondisi || 'Tersedia',
        prosesor_chipset || '-',
        gpu_grafis || '-',
        Number(ram_gb) || 8,
        Number(storage_gb) || 256,
        tipe_storage || 'NVMe SSD',
        layar_display || '-',
        sistem_pendingin || 'Standard Cooling',
        baterai_daya || '-',
        Number(harga_beli_idr) || 0,
        Number(skor_performa) || 70,
        Number(skor_efisiensi) || 80,
        catatan_aset || ''
      ]
    );

    res.status(201).json({
      success: true,
      id: result.insertId,
      message: 'Aset berhasil disimpan ke akun Anda.'
    });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message, error: err.message });
  }
});

app.put('/api/inventaris/:id', verifyGoogleUser, async (req, res) => {
  try {
    const { id } = req.params;
    const { kondisi, pemilik_divisi, ram_gb, storage_gb, catatan_aset } = req.body;

    const [result] = await pool.query(
      `UPDATE inventaris_aset 
       SET kondisi = ?, pemilik_divisi = ?, ram_gb = ?, storage_gb = ?, catatan_aset = ?
       WHERE id = ? AND user_email = ?`,
      [kondisi, pemilik_divisi, Number(ram_gb) || 8, Number(storage_gb) || 512, catatan_aset || '', id, req.user.email]
    );

    if (result.affectedRows === 0) {
      return res.status(404).json({ success: false, message: 'Data tidak ditemukan atau bukan milik akun Anda.' });
    }
    res.json({ success: true, message: 'Data inventaris berhasil diperbarui.' });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message, error: err.message });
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
      return res.status(404).json({ success: false, message: 'Data tidak ditemukan atau bukan milik akun Anda.' });
    }
    res.json({ success: true, message: 'Aset berhasil dihapus.' });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message, error: err.message });
  }
});

// Fallback hanya untuk rute non-API dan non-file statis
app.get('*', (req, res) => {
  if (req.path.startsWith('/api/')) {
    return res.status(404).json({ success: false, error: 'Endpoint API tidak ditemukan.' });
  }
  res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

if (require.main === module) {
  app.listen(PORT, () => {
    console.log(`Server SpecMatch berjalan di http://localhost:${PORT}`);
  });
}

module.exports = app;