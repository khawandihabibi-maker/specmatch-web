require("dotenv").config();
const express = require("express");
const mysql = require("mysql2/promise");
const cors = require("cors");
const path = require("path");

const app = express();
const PORT = process.env.PORT || 3000;

app.use(cors());
app.use(express.json());
app.use(express.static(path.join(__dirname, "public")));

const pool = mysql.createPool({
    host: process.env.DB_HOST || "localhost",
    port: process.env.DB_PORT || 3306,
    user: process.env.DB_USER || "root",
    password: process.env.DB_PASSWORD || "",
    database: process.env.DB_NAME || "db_specmatch",
    ssl: process.env.DB_HOST && process.env.DB_HOST !== "localhost"
        ? { rejectUnauthorized: false }
        : undefined,
    waitForConnections: true,
    connectionLimit: 10
});

// Cek status database
app.get("/api/health", async (req, res) => {
    try {
        await pool.query("SELECT 1");
        res.json({ status: "ONLINE", database: process.env.DB_NAME || "db_specmatch" });
    } catch (err) {
        res.status(500).json({ status: "OFFLINE", error: err.message });
    }
});

// ==================== API KATALOG PERANGKAT (FOKUS LAPTOP) ====================
app.get("/api/perangkat", async (req, res) => {
    try {
        const { kategori, tier, max_harga, q } = req.query;
        // Sesuai Bab 1.5 Ruang Lingkup: difokuskan pada perangkat laptop
        let sql = "SELECT * FROM perangkat WHERE kategori = 'Laptop'";
        const params = [];

        if (kategori && kategori !== "ALL" && kategori !== "Laptop") {
            sql = "SELECT * FROM perangkat WHERE kategori = ?";
            params.push(kategori);
        }

        if (tier && tier !== "ALL") {
            if (tier === "Low-End" || tier === "Entry-Level") {
                sql += " AND (tier = 'Low-End' OR tier = 'Entry-Level')";
            } else {
                sql += " AND tier = ?";
                params.push(tier);
            }
        }

        if (max_harga && !isNaN(max_harga) && Number(max_harga) > 0) {
            sql += " AND harga_idr <= ?";
            params.push(Number(max_harga));
        }

        if (q && q.trim() !== "") {
            sql += " AND (nama_perangkat LIKE ? OR prosesor_chipset LIKE ? OR gpu_grafis LIKE ? OR merek LIKE ? OR fitur_unggulan LIKE ?)";
            const keyword = `%${q.trim()}%`;
            params.push(keyword, keyword, keyword, keyword, keyword);
        }

        sql += " ORDER BY skor_performa DESC, id ASC";
        const [rows] = await pool.query(sql, params);
        res.json({ success: true, total: rows.length, data: rows });
    } catch (err) {
        res.status(500).json({ success: false, message: err.message });
    }
});

// ==================== API MANAJEMEN INVENTARIS ASET ====================
app.get("/api/inventaris", async (req, res) => {
    try {
        const [rows] = await pool.query("SELECT * FROM inventaris_aset ORDER BY id DESC");
        res.json({ success: true, total: rows.length, data: rows });
    } catch (err) {
        res.status(500).json({ success: false, message: err.message });
    }
});

app.post("/api/inventaris", async (req, res) => {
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
            bobot_dimensi,
            slot_upgrade,
            harga_beli_idr,
            skor_performa,
            skor_efisiensi,
            catatan_aset
        } = req.body;

        const sql = `
            INSERT INTO inventaris_aset
            (kode_aset, nama_perangkat, pemilik_divisi, kondisi, prosesor_chipset, gpu_grafis, ram_gb, storage_gb, tipe_storage, layar_display, sistem_pendingin, baterai_daya, bobot_dimensi, slot_upgrade, harga_beli_idr, skor_performa, skor_efisiensi, catatan_aset)
            VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
        `;

        const [result] = await pool.query(sql, [
            kode_aset,
            nama_perangkat,
            pemilik_divisi || "Gudang Lab TI",
            kondisi || "Tersedia",
            prosesor_chipset,
            gpu_grafis,
            Number(ram_gb) || 8,
            Number(storage_gb) || 256,
            tipe_storage || "NVMe SSD",
            layar_display || '14" FHD',
            sistem_pendingin || "Single-Fan Standard",
            baterai_daya || "42Wh Li-Ion",
            bobot_dimensi || "1.60 kg",
            slot_upgrade || "Standard Slot",
            Number(harga_beli_idr) || 0,
            Number(skor_performa) || 50,
            Number(skor_efisiensi) || 75,
            catatan_aset || ""
        ]);

        res.status(201).json({
            success: true,
            message: "Aset berhasil ditambahkan ke inventaris",
            id: result.insertId
        });
    } catch (err) {
        res.status(500).json({ success: false, message: err.message });
    }
});

// Update Status, Alokasi Pemegang, atau Riwayat Upgrade/Servis Aset
app.put("/api/inventaris/:id", async (req, res) => {
    try {
        const { kondisi, pemilik_divisi, ram_gb, storage_gb, catatan_aset } = req.body;
        const fields = [];
        const params = [];

        if (kondisi !== undefined) {
            fields.push("kondisi = ?");
            params.push(kondisi);
        }
        if (pemilik_divisi !== undefined) {
            fields.push("pemilik_divisi = ?");
            params.push(pemilik_divisi);
        }
        if (ram_gb !== undefined) {
            fields.push("ram_gb = ?");
            params.push(Number(ram_gb));
        }
        if (storage_gb !== undefined) {
            fields.push("storage_gb = ?");
            params.push(Number(storage_gb));
        }
        if (catatan_aset !== undefined) {
            fields.push("catatan_aset = ?");
            params.push(catatan_aset);
        }

        if (fields.length === 0) {
            return res.status(400).json({ success: false, message: "Tidak ada data yang diperbarui" });
        }

        params.push(req.params.id);
        await pool.query(`UPDATE inventaris_aset SET ${fields.join(", ")} WHERE id = ?`, params);
        res.json({ success: true, message: "Data inventaris aset berhasil diperbarui" });
    } catch (err) {
        res.status(500).json({ success: false, message: err.message });
    }
});

app.delete("/api/inventaris/:id", async (req, res) => {
    try {
        await pool.query("DELETE FROM inventaris_aset WHERE id = ?", [req.params.id]);
        res.json({ success: true, message: "Aset dihapus dari inventaris" });
    } catch (err) {
        res.status(500).json({ success: false, message: err.message });
    }
});

app.listen(PORT, () => {
    console.log(`[Hardware & Benchmark Hub] Server berjalan di http://localhost:${PORT}`);
});