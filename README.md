# SpecMatch IT-Hub (Fullstack Node.js + MySQL)

## Cara Menjalankan di Laragon
1. Ekstrak folder `specmatch` ke dalam `C:\laragon\www\specmatch`.
2. Buka Laragon, klik **Start All** (pastikan service **MySQL** menyala).
3. Klik tombol **Database** di Laragon (HeidiSQL) -> **File > Load SQL file...** -> pilih `db_specmatch.sql` lalu jalankan (`F9`).
4. Buka **Terminal** Laragon, lalu jalankan perintah:
   ```bash
   cd C:\laragon\www\specmatch
   npm install
   npm start
   ```
5. Buka browser dan akses `http://localhost:3000`.
