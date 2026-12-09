USE db_specmatch;

-- 1. Tambah kolom spesifikasi detail (Kompatibel MySQL 8.4)
ALTER TABLE perangkat
ADD COLUMN sistem_pendingin VARCHAR(120) DEFAULT 'Standard Cooling' AFTER layar_display,
ADD COLUMN baterai_daya VARCHAR(100) DEFAULT 'Standard Battery / PSU' AFTER sistem_pendingin,
ADD COLUMN bobot_dimensi VARCHAR(80) DEFAULT '-' AFTER baterai_daya,
ADD COLUMN slot_upgrade VARCHAR(120) DEFAULT 'Standard Slot' AFTER bobot_dimensi,
ADD COLUMN catatan_teknis TEXT AFTER fitur_unggulan;

-- 2. Buat tabel baru untuk Manajemen Inventaris Aset
CREATE TABLE IF NOT EXISTS inventaris_aset (
    id INT AUTO_INCREMENT PRIMARY KEY,
    kode_aset VARCHAR(50) NOT NULL,
    nama_perangkat VARCHAR(120) NOT NULL,
    pemilik_divisi VARCHAR(100) NOT NULL,
    kondisi ENUM('Optimal', 'Perlu Upgrade', 'Maintenance') DEFAULT 'Optimal',
    prosesor_chipset VARCHAR(100) NOT NULL,
    gpu_grafis VARCHAR(100) NOT NULL,
    ram_gb INT NOT NULL,
    storage_gb INT NOT NULL,
    tipe_storage VARCHAR(50) NOT NULL,
    layar_display VARCHAR(100) NOT NULL,
    sistem_pendingin VARCHAR(120) DEFAULT 'Single-Fan Standard',
    baterai_daya VARCHAR(100) DEFAULT '42Wh Li-Ion',
    bobot_dimensi VARCHAR(80) DEFAULT '1.60 kg',
    slot_upgrade VARCHAR(120) DEFAULT '1x SO-DIMM, 1x M.2',
    harga_beli_idr BIGINT DEFAULT 0,
    skor_performa INT DEFAULT 50,
    skor_efisiensi INT DEFAULT 75,
    catatan_aset TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- 3. Isi detail spesifikasi teknis untuk katalog Laptop yang sudah ada
UPDATE perangkat SET 
    sistem_pendingin = 'Single-Fan + 1 Heatpipe',
    baterai_daya = '37Wh Li-Ion (45W Adapter)',
    bobot_dimensi = '1.60 kg',
    slot_upgrade = '1x SO-DIMM DDR4 (Max 16GB), 1x M.2 NVMe',
    catatan_teknis = 'Cocok untuk coding web ringan (HTML/CSS/JS/Node.js), tugas kuliah, dan manajemen database lokal.'
WHERE nama_perangkat LIKE '%VivoBook 14 X415DAP%';

UPDATE perangkat SET 
    sistem_pendingin = 'Dual-Fan Omen Tempest Cooling',
    baterai_daya = '83Wh Li-Polymer (230W Adapter)',
    bobot_dimensi = '2.31 kg',
    slot_upgrade = '2x SO-DIMM DDR5 (Up to 64GB), 2x M.2 PCIe 4.0',
    catatan_teknis = 'Desain minimalis tanpa aksen gaming mencolok, sistem dual-fan menjaga suhu stabil saat kompilasi berat, editing video, dan gaming rata kanan.'
WHERE nama_perangkat LIKE '%Victus 16%';

UPDATE perangkat SET 
    sistem_pendingin = 'Dual-Fan IceCool Thermal',
    baterai_daya = '50Wh Li-Ion (65W USB-C PD)',
    bobot_dimensi = '1.30 kg',
    slot_upgrade = 'Onboard LPDDR5X, 1x M.2 PCIe 4.0',
    catatan_teknis = 'Layar OLED akurasi warna tinggi dengan arsitektur dual-fan dalam bodi tipis aluminium.'
WHERE nama_perangkat LIKE '%Vivobook S 14 OLED%' OR nama_perangkat LIKE '%IdeaPad Slim 5%';

UPDATE perangkat SET 
    sistem_pendingin = 'Hyperchamber Dual-Fan Exhaust',
    baterai_daya = '60Wh Li-Ion (170W Adapter)',
    bobot_dimensi = '2.38 kg',
    slot_upgrade = '2x SO-DIMM DDR5, 2x M.2 NVMe PCIe 4.0',
    catatan_teknis = 'Performa tinggi untuk simulasi, machine learning dasar, dan gaming dengan MUX Switch.'
WHERE nama_perangkat LIKE '%LOQ 15IRX9%';

UPDATE perangkat SET 
    sistem_pendingin = 'Dual Arc Flow Fans (84 Blades)',
    baterai_daya = '90Wh Li-Ion (240W Adapter)',
    bobot_dimensi = '2.20 kg',
    slot_upgrade = '2x SO-DIMM DDR5, 2x M.2 NVMe PCIe 4.0',
    catatan_teknis = 'Kapasitas baterai 90Wh sangat awet untuk mobilitas kampus, didukung pendinginan dual-fan tangguh.'
WHERE nama_perangkat LIKE '%TUF Gaming A15%';

UPDATE perangkat SET 
    sistem_pendingin = 'Tri-Fan Technology + Liquid Metal',
    baterai_daya = '73Wh Li-Ion (180W Adapter)',
    bobot_dimensi = '1.50 kg',
    slot_upgrade = 'Onboard LPDDR5X, 1x M.2 PCIe 4.0',
    catatan_teknis = 'Workstation ultra-portabel premium dengan bodi CNC aluminium dan layar OLED 120Hz.'
WHERE nama_perangkat LIKE '%Zephyrus G14%';

-- 4. Tambah beberapa seri Laptop tambahan (Low, Mid, High)
INSERT INTO perangkat 
(nama_perangkat, merek, kategori, tier, prosesor_chipset, gpu_grafis, ram_gb, storage_gb, tipe_storage, layar_display, sistem_pendingin, baterai_daya, bobot_dimensi, slot_upgrade, fitur_unggulan, catatan_teknis, harga_idr, skor_performa, skor_efisiensi)
VALUES
('Acer Aspire 5 Slim A514-56M', 'Acer', 'Laptop', 'Entry-Level', 'Intel Core i3-1315U', 'Intel UHD Graphics', 8, 512, 'NVMe PCIe 4.0 SSD', '14" WUXGA IPS 60Hz', 'Single-Fan + Dual Copper Heatpipe', '50Wh Li-Ion (65W)', '1.50 kg', 'Onboard LPDDR5, 1x M.2 NVMe', 'Thunderbolt 4, Desain Clean Office', 'Ideal untuk mahasiswa baru, pemrograman dasar, dan penggunaan harian hemat daya.', 6299000, 56, 89),
('HP Pavilion Plus 14-ew1005TU', 'HP', 'Laptop', 'Mid-Range', 'Intel Core Ultra 5 125H', 'Intel Arc Graphics (7-Core)', 16, 512, 'NVMe PCIe 4.0 SSD', '14" 2.8K OLED 120Hz', 'Dual-Fan HP Thermal Architecture', '68Wh Li-Polymer (100W USB-C)', '1.38 kg', 'Onboard LPDDR5X, 1x M.2 PCIe 4.0', 'Full Metal Chassis, Dual-Fan, IMAX Enhanced', 'Tampilan profesional elegan tanpa label gaming, sangat mumpuni untuk coding full-stack dan editing.', 13999000, 81, 88),
('ASUS Zenbook 14 OLED UX3405MA', 'ASUS', 'Laptop', 'Mid-Range', 'Intel Core Ultra 7 155H', 'Intel Arc Graphics (8-Core)', 16, 1024, 'NVMe PCIe 4.0 SSD', '14" FHD+ OLED 60Hz', 'Dual-Fan Quiet Cooling', '75Wh Li-Ion (65W USB-C)', '1.20 kg', 'Onboard LPDDR5X, 1x M.2 PCIe 4.0', 'Bodi Tipis 14.9mm, Baterai 75Wh', 'Ultrabook bisnis/engineering dengan daya tahan baterai panjang dan bobot sangat ringan.', 15999000, 84, 91),
('MSI Prestige 16 AI Studio', 'MSI', 'Laptop', 'High-End', 'Intel Core Ultra 7 155H', 'NVIDIA GeForce RTX 4060 8GB', 32, 1024, 'NVMe PCIe 4.0 SSD', '16" QHD+ IPS 165Hz 100% DCI-P3', 'Dual-Fan Cooler Boost', '99.9Wh Li-Polymer (140W USB-C)', '1.60 kg', 'Onboard LPDDR5, 2x M.2 NVMe', 'Baterai Maksimal 99.9Wh, Bodi Magnesium-Aluminium', 'Performa RTX 4060 dalam sasis bisnis elegan berbobot hanya 1.6 kg tanpa estetika gaming mencolok.', 23499000, 92, 86);

-- 5. Contoh data awal pada Inventaris Aset
INSERT INTO inventaris_aset
(kode_aset, nama_perangkat, pemilik_divisi, kondisi, prosesor_chipset, gpu_grafis, ram_gb, storage_gb, tipe_storage, layar_display, sistem_pendingin, baterai_daya, bobot_dimensi, slot_upgrade, harga_beli_idr, skor_performa, skor_efisiensi, catatan_aset)
VALUES
('AST-2025-001', 'ASUS VivoBook 14 X415DAP', 'Unit Utama (Dev & Kuliah)', 'Optimal', 'AMD Ryzen 3 3250U', 'AMD Radeon Vega 3', 16, 512, 'NVMe PCIe 3.0 SSD', '14" FHD 60Hz', 'Single-Fan Standard', '37Wh Li-Ion', '1.60 kg', '1x SO-DIMM (Terisi 16GB), 1x M.2', 5800000, 48, 84, 'Sudah di-upgrade ke RAM 16GB. Digunakan untuk VS Code, Laragon, Node.js, dan database.'),
('AST-2025-002', 'Lenovo IdeaPad 3 14ADA05', 'Kelompok 04 - Anggota A', 'Perlu Upgrade', 'AMD Athlon Silver 3050U', 'AMD Radeon Graphics', 4, 256, 'NVMe PCIe 3.0 SSD', '14" HD TN 60Hz', 'Single-Fan Basic', '35Wh Li-Ion', '1.60 kg', '1x SO-DIMM DDR4, 1x M.2', 4200000, 32, 80, 'RAM 4GB sering penuh saat menjalankan browser dan editor bersamaan.');