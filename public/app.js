let catalogDB = [];
let inventoryDB = [];
let currentCatalogFilter = "ALL";
let currentTierFilter = "ALL";
let currentRecMode = "laptop";
let currentUseCase = "gaming";
let currentRecBuild = null;
let currentBenchCat = "Laptop";
let currentCompareCount = 2;
let radarChartInstance = null;
let selectedInventoryIds = [];

function formatRupiah(angka) {
    const num = Number(angka) || 0;
    return new Intl.NumberFormat("id-ID", {
        style: "currency",
        currency: "IDR",
        maximumFractionDigits: 0
    }).format(num);
}

function getTierBadgeHTML(tier) {
    if (tier === "High-End") {
        return `<span class="px-2 py-0.5 rounded-md text-[10px] font-bold uppercase tracking-wider bg-purple-500/20 text-purple-300 border border-purple-500/40">High-End</span>`;
    } else if (tier === "Mid-Range") {
        return `<span class="px-2 py-0.5 rounded-md text-[10px] font-bold uppercase tracking-wider bg-cyan-500/20 text-cyan-300 border border-cyan-500/40">Mid-Range</span>`;
    } else {
        return `<span class="px-2 py-0.5 rounded-md text-[10px] font-bold uppercase tracking-wider bg-emerald-500/20 text-emerald-300 border border-emerald-500/40">Low-End</span>`;
    }
}

function showToast(message, type = "success") {
    const container = document.getElementById("toast-container");
    const toast = document.createElement("div");
    const bgColor =
        type === "warning"
            ? "bg-amber-950/95 border-amber-500/50 text-amber-200"
            : type === "info"
              ? "bg-cyan-950/95 border-cyan-500/50 text-cyan-200"
              : "bg-emerald-950/95 border-emerald-500/50 text-emerald-200";
    toast.className = `flex items-center gap-2.5 px-4 py-3 rounded-xl border shadow-2xl text-xs sm:text-sm font-medium transition-all transform translate-y-2 opacity-0 backdrop-blur-md ${bgColor}`;
    toast.innerHTML = `<i data-lucide="info" class="w-4 h-4 shrink-0"></i><span>${message}</span>`;
    container.appendChild(toast);
    if (window.lucide) lucide.createIcons();

    requestAnimationFrame(() => toast.classList.remove("translate-y-2", "opacity-0"));
    setTimeout(() => {
        toast.classList.add("opacity-0", "translate-y-2");
        setTimeout(() => toast.remove(), 300);
    }, 3200);
}

function normalizeCatalogItem(row) {
    const perf = Number(row.skor_performa) || 70;
    const eff = Number(row.skor_efisiensi) || 80;
    const price = Number(row.harga_idr) || 10000000;
    const hasRTX = (row.gpu_grafis || "").toUpperCase().includes("RTX");
    const hasOLED = (row.layar_display || "").toUpperCase().includes("OLED");

    const singleCore = Math.min(99, Math.round(perf * 0.96 + 3));
    const multiCore = Math.min(99, perf);
    const gaming = hasRTX ? Math.min(99, Math.round(perf * 1.03)) : Math.max(30, Math.round(perf * 0.72));
    const displayMobility = hasOLED ? Math.min(98, Math.round(eff * 0.5 + 48)) : Math.min(95, Math.round(eff * 0.6 + 32));
    const valueScore = Math.min(98, Math.max(55, Math.round((perf / (price / 1000000)) * 11 + 35)));

    return {
        rawId: row.id,
        id: `cat-${row.id}`,
        type: row.kategori,
        brand: row.merek,
        tier: row.tier,
        name: row.nama_perangkat,
        cpu: row.prosesor_chipset,
        gpu: row.gpu_grafis,
        ram: `${row.ram_gb}GB RAM`,
        ramGb: Number(row.ram_gb) || 8,
        storage: `${row.storage_gb}GB ${row.tipe_storage}`,
        display: row.layar_display,
        cooling: row.sistem_pendingin || "Standard Cooling",
        battery: row.baterai_daya || "Standard Battery",
        weight: row.bobot_dimensi || "-",
        upgrade: row.slot_upgrade || "Standard Slot",
        specs: `${row.prosesor_chipset}, ${row.gpu_grafis}, ${row.ram_gb}GB RAM, ${row.storage_gb}GB ${row.tipe_storage}`,
        features: row.fitur_unggulan || "-",
        notes: row.catatan_teknis || row.fitur_unggulan || "-",
        price: price,
        overallScore: perf,
        singleCore,
        multiCore,
        gaming,
        efficiency: eff,
        displayMobility,
        valueScore,
        cinebenchR23: `${Math.round(singleCore * 21)} pts (Single) / ${Math.round(multiCore * 235)} pts (Multi)`,
        timeSpy: hasRTX ? `${Math.round(gaming * 132)} pts` : `${Math.round(gaming * 45)} pts`,
        render4kTime: perf >= 85 ? "2 Menit 15 Detik" : perf >= 70 ? "4 Menit 10 Detik" : "8 Menit 30 Detik",
        batteryLife: eff >= 88 ? "10 – 13 Jam" : eff >= 80 ? "7 – 9 Jam" : "4 – 6 Jam",
        fpsEstimate: hasRTX ? "Cyberpunk 2077: 75+ FPS • Valorant: 240+ FPS" : "Valorant: 110+ FPS • GTA V: 60 FPS",
        pros: [
            row.fitur_unggulan || "Arsitektur modern & responsif",
            `Pendingin ${row.sistem_pendingin || "teroptimasi"} menjaga stabilitas suhu`,
            `Slot ekspansi: ${row.slot_upgrade || "Standar tersedia"}`
        ],
        cons: [
            row.catatan_teknis || "Periksa kapasitas RAM/SSD sesuai kebutuhan",
            hasRTX ? "Adaptor daya lebih besar saat beban penuh" : "Kurang ideal untuk rendering 3D berat"
        ]
    };
}

async function initSystem() {
    if (window.lucide) lucide.createIcons();
    try {
        await Promise.all([checkDatabaseHealth(), fetchCatalog(), fetchInventory()]);
    } catch (e) {
        console.error(e);
    }
    updateDashboardStats();
    renderCatalog();
    updateRecommendation();
    setBenchmarkCategory("Laptop");
    renderInventoryTable();
    if (window.lucide) lucide.createIcons();
}

async function checkDatabaseHealth() {
    const badge = document.getElementById("db-status-badge");
    try {
        const res = await fetch("/api/health");
        const json = await res.json();
        if (json.status === "ONLINE") {
            badge.innerHTML = `<span class="w-2 h-2 rounded-full bg-emerald-400 animate-pulse"></span> ${json.database}`;
        }
    } catch {
        badge.innerHTML = `<span class="w-2 h-2 rounded-full bg-rose-500"></span> Offline`;
    }
}

async function fetchCatalog() {
    try {
        const res = await fetch("/api/perangkat");
        const json = await res.json();
        if (json.success) catalogDB = json.data.map(normalizeCatalogItem);
    } catch (err) {
        console.error("Gagal katalog:", err);
    }
}

async function fetchInventory() {
    try {
        const res = await fetch("/api/inventaris");
        const json = await res.json();
        if (json.success) inventoryDB = json.data;
    } catch (err) {
        console.error("Gagal inventaris:", err);
    }
}

function switchTab(tabName) {
    document.querySelectorAll(".tab-content").forEach((el) => el.classList.add("hidden"));
    document.getElementById(`tab-${tabName}`).classList.remove("hidden");

    document.querySelectorAll(".nav-btn").forEach((btn) => {
        btn.className = "nav-btn w-full flex items-center gap-3 px-3.5 py-3 rounded-xl text-sm font-medium text-slate-400 hover:text-slate-100 hover:bg-slate-800/60 transition-all";
    });

    const activeBtn = document.getElementById(`nav-${tabName}`);
    if (activeBtn) {
        activeBtn.className = "nav-btn w-full flex items-center gap-3 px-3.5 py-3 rounded-xl text-sm font-medium transition-all bg-cyan-500/15 text-cyan-400 border border-cyan-500/30";
    }

    const titles = {
        dashboard: ["Dashboard & Katalog Perangkat", "Katalog lengkap Laptop (High-End, Mid-Range, Low-End), Smartphone, dan PC dengan skor benchmark."],
        rekomendasi: ["Rekomendasi Laptop & PC Builder Cerdas", "Temukan laptop terbaik beserta estimasi FPS, Cinebench R23, daya tahan baterai & pro/kontra."],
        benchmark: ["Benchmark & Komparasi Head-to-Head", "Bandingkan 2 hingga 3 laptop dari Katalog maupun daftar Inventaris Aset Anda secara mendalam."],
        inventaris: ["Manajemen Inventaris & Perbandingan Aset", "Kelola aset laptop di MySQL, centang hingga 3 laptop untuk langsung dibandingkan spesifikasinya."]
    };
    document.getElementById("page-title").textContent = titles[tabName][0];
    document.getElementById("page-subtitle").textContent = titles[tabName][1];

    if (tabName === "benchmark") populateComparisonDropdowns(false);
    if (window.innerWidth < 1024) document.getElementById("sidebar").classList.add("hidden");
}

document.getElementById("mobile-menu-btn").addEventListener("click", () => {
    document.getElementById("sidebar").classList.remove("hidden");
    document.getElementById("sidebar").classList.add("flex");
});
document.getElementById("close-mobile-menu").addEventListener("click", () => {
    document.getElementById("sidebar").classList.add("hidden");
    document.getElementById("sidebar").classList.remove("flex");
});

function updateDashboardStats() {
    const totalUnits = inventoryDB.length;
    const maintUnits = inventoryDB.filter((item) => item.kondisi !== "Optimal").length;
    const totalValue = inventoryDB.reduce((acc, item) => acc + Number(item.harga_beli_idr || 0), 0);
    const avgScore = totalUnits > 0 ? Math.round(inventoryDB.reduce((acc, item) => acc + Number(item.skor_performa || 70), 0) / totalUnits) : 0;

    document.getElementById("stat-total-devices").textContent = `${totalUnits} Unit`;
    document.getElementById("stat-laptop-count").innerHTML = `<i data-lucide="laptop" class="w-3.5 h-3.5"></i> ${totalUnits} Unit terdaftar di MySQL`;
    document.getElementById("stat-avg-score").innerHTML = `${avgScore} <span class="text-xs font-normal text-slate-400">/ 100</span>`;
    document.getElementById("stat-maintenance").textContent = `${maintUnits} Unit`;
    document.getElementById("stat-total-value").textContent = formatRupiah(totalValue);
    if (window.lucide) lucide.createIcons();
}

function filterCatalog(category, btnEl) {
    currentCatalogFilter = category;
    document.querySelectorAll(".cat-filter-btn").forEach((btn) => {
        btn.className = "cat-filter-btn px-3.5 py-1.5 rounded-xl text-xs font-semibold bg-slate-800 text-slate-300 hover:bg-slate-700 flex items-center gap-1.5 transition-all";
    });
    if (btnEl) btnEl.className = "cat-filter-btn px-3.5 py-1.5 rounded-xl text-xs font-semibold bg-cyan-500 text-slate-950 flex items-center gap-1.5 transition-all";
    renderCatalog(document.getElementById("global-search").value);
}

function filterTier(tier, btnEl) {
    currentTierFilter = tier;
    document.querySelectorAll(".tier-filter-btn").forEach((btn) => btn.classList.remove("ring-2", "ring-white/60"));
    if (btnEl) btnEl.classList.add("ring-2", "ring-white/60");
    renderCatalog(document.getElementById("global-search").value);
}

function renderCatalog(searchQuery = "") {
    const grid = document.getElementById("catalog-grid");
    const q = searchQuery.toLowerCase().trim();

    const filtered = catalogDB.filter((item) => {
        const matchCat = currentCatalogFilter === "ALL" || item.type === currentCatalogFilter;
        const matchTier = currentTierFilter === "ALL" || item.tier === currentTierFilter;
        const matchSearch =
            !q ||
            item.name.toLowerCase().includes(q) ||
            item.brand.toLowerCase().includes(q) ||
            (item.tier && item.tier.toLowerCase().includes(q)) ||
            item.specs.toLowerCase().includes(q) ||
            item.cooling.toLowerCase().includes(q);
        return matchCat && matchTier && matchSearch;
    });

    document.getElementById("catalog-count-label").textContent = `Menampilkan ${filtered.length} perangkat`;

    if (filtered.length === 0) {
        grid.innerHTML = `<div class="col-span-full glass-panel rounded-2xl p-10 text-center text-slate-400">Tidak ditemukan perangkat yang sesuai.</div>`;
        return;
    }

    grid.innerHTML = filtered.map((hw) => `
        <div class="glass-panel rounded-2xl p-5 flex flex-col justify-between hover:border-cyan-500/40 transition-all group">
            <div>
                <div class="flex items-center justify-between gap-2 mb-3">
                    <div class="flex items-center gap-1.5 flex-wrap">
                        <span class="px-2 py-0.5 rounded-md text-[10px] font-bold bg-slate-800 text-slate-300 border border-slate-700">${hw.type} • ${hw.brand}</span>
                        ${getTierBadgeHTML(hw.tier)}
                    </div>
                    <span class="text-xs font-mono font-bold text-cyan-400 bg-cyan-500/10 px-2 py-0.5 rounded-md border border-cyan-500/20">Skor ${hw.overallScore}/100</span>
                </div>
                <h4 class="text-base font-bold text-white group-hover:text-cyan-400 transition-colors">${hw.name}</h4>
                <div class="mt-3 space-y-1.5 text-xs bg-slate-900/75 p-3 rounded-xl border border-slate-800/80">
                    <div class="flex items-start gap-2"><span class="text-slate-500 w-16 shrink-0">CPU:</span><span class="text-slate-200 font-medium line-clamp-1">${hw.cpu}</span></div>
                    <div class="flex items-start gap-2"><span class="text-slate-500 w-16 shrink-0">GPU:</span><span class="text-slate-200 font-medium line-clamp-1">${hw.gpu}</span></div>
                    <div class="flex items-start gap-2"><span class="text-slate-500 w-16 shrink-0">RAM/SSD:</span><span class="text-slate-300 line-clamp-1">${hw.ram} • ${hw.storage}</span></div>
                    <div class="flex items-start gap-2"><span class="text-slate-500 w-16 shrink-0">Cooling:</span><span class="text-slate-300 line-clamp-1">${hw.cooling}</span></div>
                </div>
                <div class="mt-3.5">
                    <div class="flex justify-between text-[11px] mb-1">
                        <span class="text-slate-400">Indeks Performa Benchmark</span>
                        <span class="font-mono font-semibold text-emerald-400">${hw.overallScore}%</span>
                    </div>
                    <div class="w-full bg-slate-800 h-1.5 rounded-full overflow-hidden">
                        <div class="bg-gradient-to-r from-cyan-500 to-emerald-400 h-full rounded-full" style="width: ${hw.overallScore}%"></div>
                    </div>
                </div>
            </div>
            <div class="mt-4 pt-3 border-t border-slate-800/80 flex items-center justify-between gap-2">
                <div>
                    <span class="text-[10px] text-slate-500 block">Estimasi Harga</span>
                    <span class="font-mono font-bold text-sm text-white">${formatRupiah(hw.price)}</span>
                </div>
                <div class="flex items-center gap-1.5">
                    <button onclick="addCatalogToInventory(${hw.rawId})" title="Simpan ke Inventaris MySQL" class="p-2 rounded-xl bg-slate-800 hover:bg-emerald-500/20 text-slate-300 hover:text-emerald-400 border border-slate-700 transition-colors">
                        <i data-lucide="folder-plus" class="w-4 h-4"></i>
                    </button>
                    <button onclick="quickCompare('${hw.type}', '${hw.id}')" class="px-3 py-2 rounded-xl bg-cyan-500/15 hover:bg-cyan-500 text-cyan-300 hover:text-slate-950 font-semibold text-xs border border-cyan-500/30 transition-all flex items-center gap-1">
                        <span>Bandingkan</span><i data-lucide="arrow-right" class="w-3.5 h-3.5"></i>
                    </button>
                </div>
            </div>
        </div>
    `).join("");
    if (window.lucide) lucide.createIcons();
}

async function addCatalogToInventory(rawId) {
    const hw = catalogDB.find((item) => item.rawId === rawId);
    if (!hw) return;

    const payload = {
        kode_aset: `AST-2026-${String(inventoryDB.length + 1).padStart(3, "0")}`,
        nama_perangkat: hw.name,
        pemilik_divisi: "Pengadaan Baru (Dari Katalog)",
        kondisi: "Optimal",
        prosesor_chipset: hw.cpu,
        gpu_grafis: hw.gpu,
        ram_gb: hw.ramGb,
        storage_gb: 512,
        tipe_storage: "NVMe SSD",
        layar_display: hw.display,
        sistem_pendingin: hw.cooling,
        baterai_daya: hw.battery,
        harga_beli_idr: hw.price,
        skor_performa: hw.overallScore,
        skor_efisiensi: hw.efficiency,
        catatan_aset: hw.notes
    };

    try {
        const res = await fetch("/api/inventaris", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(payload)
        });
        const json = await res.json();
        if (json.success) {
            await fetchInventory();
            updateDashboardStats();
            renderInventoryTable();
            populateComparisonDropdowns(false);
            showToast(`"${hw.name}" berhasil disimpan ke Inventaris MySQL!`);
        }
    } catch {
        showToast("Gagal menyimpan ke server MySQL.", "warning");
    }
}

function quickCompare(type, id) {
    switchTab("benchmark");
    setBenchmarkCategory(type);
    document.getElementById("select-hw-a").value = id;
    renderComparison();
}

function switchRecMode(mode) {
    currentRecMode = mode;
    const btnLaptop = document.getElementById("rec-mode-laptop");
    const btnPc = document.getElementById("rec-mode-pc");
    if (mode === "laptop") {
        btnLaptop.className = "flex items-center gap-2 px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold bg-cyan-500 text-slate-950 transition-all";
        btnPc.className = "flex items-center gap-2 px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold text-slate-400 hover:text-white transition-all";
    } else {
        btnPc.className = "flex items-center gap-2 px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold bg-cyan-500 text-slate-950 transition-all";
        btnLaptop.className = "flex items-center gap-2 px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold text-slate-400 hover:text-white transition-all";
    }
    updateRecommendation();
}

function selectUseCase(useCase) {
    currentUseCase = useCase;
    document.querySelectorAll(".usecase-btn").forEach((btn) => {
        btn.className = btn.dataset.case === useCase
            ? "usecase-btn w-full p-3 rounded-xl border border-cyan-500 bg-cyan-500/10 text-left transition-all"
            : "usecase-btn w-full p-3 rounded-xl border border-slate-800 bg-slate-900/60 text-left hover:border-slate-700 transition-all";
    });
    updateRecommendation();
}

function scoreLaptopForUseCase(laptop, useCase, maxBudget) {
    let perfScore = 0;
    if (useCase === "gaming") perfScore = laptop.gaming * 0.55 + laptop.singleCore * 0.25 + laptop.multiCore * 0.2;
    else if (useCase === "rendering") perfScore = laptop.multiCore * 0.4 + laptop.gaming * 0.3 + laptop.displayMobility * 0.3;
    else if (useCase === "ai") perfScore = laptop.multiCore * 0.4 + laptop.gaming * 0.35 + laptop.efficiency * 0.25;
    else if (useCase === "coding") perfScore = laptop.singleCore * 0.35 + laptop.multiCore * 0.3 + laptop.efficiency * 0.2 + laptop.displayMobility * 0.15;
    else perfScore = laptop.efficiency * 0.4 + laptop.displayMobility * 0.3 + laptop.valueScore * 0.3;
    const budgetUtilization = laptop.price / maxBudget;
    return perfScore + (budgetUtilization >= 0.65 ? 8 : budgetUtilization >= 0.4 ? 4 : 0);
}

function updateRecommendation() {
    const budgetMillion = Number(document.getElementById("budget-slider").value);
    const budgetRupiah = budgetMillion * 1000000;
    document.getElementById("budget-display").textContent = formatRupiah(budgetRupiah);

    const mainCard = document.getElementById("rec-main-card");
    const altSection = document.getElementById("rec-alternatives-section");
    const altGrid = document.getElementById("rec-alternatives-grid");

    if (currentRecMode === "laptop") {
        const laptops = catalogDB.filter((item) => item.type === "Laptop");
        if (laptops.length === 0) return;

        let candidates = laptops.filter((l) => l.price <= budgetRupiah);
        if (candidates.length === 0) candidates = [...laptops].sort((a, b) => a.price - b.price).slice(0, 3);
        candidates.sort((a, b) => scoreLaptopForUseCase(b, currentUseCase, budgetRupiah) - scoreLaptopForUseCase(a, currentUseCase, budgetRupiah));

        const bestMatch = candidates[0];
        const alternatives = candidates.slice(1, 4);

        mainCard.innerHTML = `
            <div class="flex flex-wrap items-start justify-between gap-3 pb-4 border-b border-slate-800">
                <div>
                    <div class="flex items-center gap-2 flex-wrap mb-1.5">
                        <span class="px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-emerald-500/20 text-emerald-300 border border-emerald-500/40">REKOMENDASI UTAMA</span>
                        ${getTierBadgeHTML(bestMatch.tier)}
                        <span class="text-xs font-mono text-slate-400">Merek: ${bestMatch.brand}</span>
                    </div>
                    <h3 class="text-xl sm:text-2xl font-extrabold text-white">${bestMatch.name}</h3>
                </div>
                <div class="text-left sm:text-right">
                    <span class="text-[11px] text-slate-400 block">Harga Pasar Resmi</span>
                    <span class="text-xl sm:text-2xl font-extrabold font-mono text-cyan-400">${formatRupiah(bestMatch.price)}</span>
                </div>
            </div>
            <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div class="p-3.5 rounded-xl bg-slate-900/90 border border-slate-800"><span class="text-[11px] uppercase text-cyan-400 font-semibold">Prosesor</span><p class="font-bold text-white text-xs sm:text-sm mt-1">${bestMatch.cpu}</p></div>
                <div class="p-3.5 rounded-xl bg-slate-900/90 border border-slate-800"><span class="text-[11px] uppercase text-emerald-400 font-semibold">Kartu Grafis</span><p class="font-bold text-white text-xs sm:text-sm mt-1">${bestMatch.gpu}</p></div>
                <div class="p-3.5 rounded-xl bg-slate-900/90 border border-slate-800"><span class="text-[11px] uppercase text-purple-400 font-semibold">Memori & Upgrade</span><p class="font-bold text-white text-xs sm:text-sm mt-1">${bestMatch.ram} (${bestMatch.upgrade})</p></div>
                <div class="p-3.5 rounded-xl bg-slate-900/90 border border-slate-800"><span class="text-[11px] uppercase text-amber-400 font-semibold">Penyimpanan</span><p class="font-bold text-white text-xs sm:text-sm mt-1">${bestMatch.storage}</p></div>
                <div class="p-3.5 rounded-xl bg-slate-900/90 border border-slate-800"><span class="text-[11px] uppercase text-sky-400 font-semibold">Panel Layar</span><p class="font-bold text-white text-xs sm:text-sm mt-1">${bestMatch.display}</p></div>
                <div class="p-3.5 rounded-xl bg-slate-900/90 border border-slate-800"><span class="text-[11px] uppercase text-rose-400 font-semibold">Pendingin & Bobot</span><p class="font-bold text-white text-xs sm:text-sm mt-1">${bestMatch.cooling} • ${bestMatch.weight}</p></div>
            </div>
            <div class="p-4 rounded-xl bg-slate-900/80 border border-slate-800 space-y-3">
                <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 text-xs">
                    <div class="p-2.5 rounded-lg bg-slate-950/70 border border-slate-800/80"><span class="text-slate-500 block text-[11px]">Cinebench R23</span><span class="font-mono font-bold text-cyan-300 mt-0.5 block">${bestMatch.cinebenchR23}</span></div>
                    <div class="p-2.5 rounded-lg bg-slate-950/70 border border-slate-800/80"><span class="text-slate-500 block text-[11px]">3DMark Time Spy</span><span class="font-mono font-bold text-emerald-300 mt-0.5 block">${bestMatch.timeSpy}</span></div>
                    <div class="p-2.5 rounded-lg bg-slate-950/70 border border-slate-800/80"><span class="text-slate-500 block text-[11px]">Render Video 4K</span><span class="font-mono font-bold text-purple-300 mt-0.5 block">${bestMatch.render4kTime}</span></div>
                    <div class="p-2.5 rounded-lg bg-slate-950/70 border border-slate-800/80"><span class="text-slate-500 block text-[11px]">Daya Tahan Baterai</span><span class="font-mono font-bold text-amber-300 mt-0.5 block">${bestMatch.batteryLife}</span></div>
                </div>
                <div class="p-2.5 rounded-lg bg-cyan-950/25 border border-cyan-500/20 text-xs flex items-center justify-between flex-wrap gap-2">
                    <span class="text-slate-300 font-medium">Estimasi FPS Game Populer:</span>
                    <span class="font-mono font-semibold text-cyan-300">${bestMatch.fpsEstimate}</span>
                </div>
            </div>
            <div class="pt-4 border-t border-slate-800 flex flex-wrap items-center justify-between gap-3">
                <div class="text-xs text-slate-400">Skor Indeks Keseluruhan: <span class="font-mono font-bold text-white text-sm">${bestMatch.overallScore}/100</span></div>
                <div class="flex flex-wrap items-center gap-2.5">
                    <button onclick="quickCompare('Laptop', '${bestMatch.id}')" class="flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-semibold bg-slate-800 hover:bg-slate-700 text-cyan-400 border border-cyan-500/30">Kirim ke Perbandingan</button>
                    <button onclick="addCatalogToInventory(${bestMatch.rawId})" class="flex items-center gap-2 bg-gradient-to-r from-cyan-500 to-emerald-500 text-slate-950 font-bold text-xs px-5 py-2.5 rounded-xl">Simpan ke Inventaris</button>
                </div>
            </div>
        `;

        if (alternatives.length > 0) {
            altSection.classList.remove("hidden");
            altGrid.innerHTML = alternatives.map((alt, idx) => `
                <div class="glass-panel rounded-xl p-4 flex flex-col justify-between space-y-3">
                    <div>
                        <div class="flex items-center justify-between gap-2 mb-1.5"><span class="text-[10px] font-bold text-slate-400">Alternatif #${idx + 1}</span>${getTierBadgeHTML(alt.tier)}</div>
                        <h5 class="text-sm font-bold text-white line-clamp-1">${alt.name}</h5>
                        <p class="text-[11px] text-slate-400 mt-1 line-clamp-2">${alt.specs}</p>
                    </div>
                    <div class="pt-2.5 border-t border-slate-800/80 flex items-center justify-between gap-2">
                        <span class="font-mono text-xs font-bold text-emerald-400">${formatRupiah(alt.price)}</span>
                        <button onclick="quickCompare('Laptop', '${alt.id}')" class="px-2.5 py-1 rounded-lg bg-slate-800 text-cyan-400 text-xs">Bandingkan</button>
                    </div>
                </div>
            `).join("");
        } else {
            altSection.classList.add("hidden");
        }
    } else {
        altSection.classList.add("hidden");
        const pcBuild = budgetMillion <= 15
            ? { title: "Entry-Mid 1080p PC Rig", cpu: "Intel Core i5-14600K / Ryzen 5 7600", gpu: "RTX 4060 Ti 8GB", ram: "32GB DDR5", storage: "1TB NVMe", fps: "125 FPS (1080p)", watt: "340 W", price: budgetRupiah - 350000 }
            : budgetMillion <= 32
              ? { title: "Sweet Spot 1440p Workstation", cpu: "AMD Ryzen 7 7800X3D", gpu: "RTX 4070 Super 12GB", ram: "64GB DDR5", storage: "2TB NVMe", fps: "165 FPS (1440p)", watt: "510 W", price: budgetRupiah - 450000 }
              : { title: "Flagship 4K & AI Workstation", cpu: "AMD Ryzen 9 9950X", gpu: "RTX 4090 24GB", ram: "128GB DDR5", storage: "4TB NVMe", fps: "150 FPS (4K)", watt: "780 W", price: budgetRupiah - 600000 };
        mainCard.innerHTML = `
            <div class="flex justify-between pb-4 border-b border-slate-800"><h3 class="text-xl font-bold text-white">${pcBuild.title}</h3><span class="text-xl font-bold font-mono text-emerald-400">${formatRupiah(pcBuild.price)}</span></div>
            <div class="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                <div class="p-3.5 rounded-xl bg-slate-900 border border-slate-800"><span class="text-xs text-cyan-400">CPU</span><p class="font-bold text-white text-sm mt-1">${pcBuild.cpu}</p></div>
                <div class="p-3.5 rounded-xl bg-slate-900 border border-slate-800"><span class="text-xs text-emerald-400">GPU</span><p class="font-bold text-white text-sm mt-1">${pcBuild.gpu}</p></div>
                <div class="p-3.5 rounded-xl bg-slate-900 border border-slate-800"><span class="text-xs text-purple-400">RAM</span><p class="font-bold text-white text-sm mt-1">${pcBuild.ram}</p></div>
                <div class="p-3.5 rounded-xl bg-slate-900 border border-slate-800"><span class="text-xs text-amber-400">Storage & Watt</span><p class="font-bold text-white text-sm mt-1">${pcBuild.storage} • ${pcBuild.watt}</p></div>
            </div>
        `;
    }
    if (window.lucide) lucide.createIcons();
}

function setCompareCount(count) {
    currentCompareCount = count;
    document.getElementById("btn-comp-2").className = count === 2 ? "px-3 py-1.5 rounded-lg text-xs font-semibold bg-cyan-500 text-slate-950" : "px-3 py-1.5 rounded-lg text-xs font-semibold text-slate-400";
    document.getElementById("btn-comp-3").className = count === 3 ? "px-3 py-1.5 rounded-lg text-xs font-semibold bg-cyan-500 text-slate-950" : "px-3 py-1.5 rounded-lg text-xs font-semibold text-slate-400";
    document.getElementById("comp-selectors-grid").className = count === 2 ? "grid grid-cols-1 md:grid-cols-2 gap-4 items-end" : "grid grid-cols-1 md:grid-cols-3 gap-4 items-end";
    document.getElementById("selector-c-wrapper").classList.toggle("hidden", count === 2);
    renderComparison();
}

function setBenchmarkCategory(cat) {
    currentBenchCat = cat;
    ["laptop", "hp", "pc"].forEach((k) => {
        const btn = document.getElementById(`bench-cat-${k}`);
        if (btn) btn.className = "px-3.5 py-2 rounded-xl text-xs font-semibold bg-slate-800 text-slate-300 hover:bg-slate-700";
    });
    const activeBtn = document.getElementById(`bench-cat-${cat.toLowerCase()}`);
    if (activeBtn) activeBtn.className = "px-3.5 py-2 rounded-xl text-xs font-semibold bg-cyan-500 text-slate-950";
    populateComparisonDropdowns(true);
}

function getMergedComparableItems(cat) {
    const catItems = catalogDB.filter((item) => item.type === cat).map((item) => ({ ...item, source: "Katalog" }));
    if (cat !== "Laptop") return catItems;

    const invItems = inventoryDB.map((inv) => {
        const perf = Number(inv.skor_performa) || 60;
        const eff = Number(inv.skor_efisiensi) || 80;
        const price = Number(inv.harga_beli_idr) || 0;
        const hasRTX = (inv.gpu_grafis || "").toUpperCase().includes("RTX");
        return {
            id: `inv-${inv.id}`,
            invId: inv.id,
            assetCode: inv.kode_aset,
            assetStatus: inv.kondisi,
            assetLocation: inv.pemilik_divisi,
            name: inv.nama_perangkat,
            brand: "Aset Inventaris",
            type: "Laptop",
            tier: perf >= 85 ? "High-End" : perf >= 65 ? "Mid-Range" : "Entry-Level",
            cpu: inv.prosesor_chipset,
            gpu: inv.gpu_grafis,
            ram: `${inv.ram_gb}GB RAM`,
            storage: `${inv.storage_gb}GB ${inv.tipe_storage}`,
            display: inv.layar_display,
            cooling: inv.sistem_pendingin || "Single-Fan Standard",
            battery: inv.baterai_daya || "42Wh Li-Ion",
            weight: "1.60 kg",
            price,
            overallScore: perf,
            singleCore: Math.min(99, perf + 3),
            multiCore: perf,
            gaming: hasRTX ? Math.min(99, perf + 2) : Math.max(30, perf - 8),
            efficiency: eff,
            displayMobility: 82,
            valueScore: price > 0 ? Math.min(98, Math.max(60, Math.round((perf / (price / 1000000)) * 12 + 35))) : 80,
            cinebenchR23: `Est. ${perf * 21} / ${perf * 230}`,
            timeSpy: hasRTX ? `Est. ${perf * 130} pts` : `Est. ${perf * 42} pts`,
            fpsEstimate: hasRTX ? "High/Ultra 1080p" : "Esports 1080p Low/Med",
            batteryLife: "7 – 9 Jam",
            source: "Inventaris"
        };
    });
    return [...invItems, ...catItems];
}

function populateComparisonDropdowns(resetSelection = true) {
    const items = getMergedComparableItems(currentBenchCat);
    const selA = document.getElementById("select-hw-a");
    const selB = document.getElementById("select-hw-b");
    const selC = document.getElementById("select-hw-c");
    const prevA = selA.value, prevB = selB.value, prevC = selC.value;

    const optionsHTML = items.map((i) => `<option value="${i.id}">[${i.source}] ${i.name} — ${formatRupiah(i.price)}</option>`).join("");
    selA.innerHTML = optionsHTML;
    selB.innerHTML = optionsHTML;
    selC.innerHTML = optionsHTML;

    if (!resetSelection && prevA && items.some((i) => i.id === prevA)) {
        selA.value = prevA;
        if (prevB) selB.value = prevB;
        if (prevC) selC.value = prevC;
    } else {
        if (items.length > 0) selA.selectedIndex = 0;
        if (items.length > 1) selB.selectedIndex = 1;
        if (items.length > 2) selC.selectedIndex = 2;
    }
    renderComparison();
}

function renderComparison() {
    const items = getMergedComparableItems(currentBenchCat);
    if (items.length === 0) return;

    const hwA = items.find((i) => i.id === document.getElementById("select-hw-a").value) || items[0];
    const hwB = items.find((i) => i.id === document.getElementById("select-hw-b").value) || items[Math.min(1, items.length - 1)];
    const hwC = currentCompareCount === 3 ? (items.find((i) => i.id === document.getElementById("select-hw-c").value) || items[Math.min(2, items.length - 1)]) : null;
    const activeDevices = hwC ? [hwA, hwB, hwC] : [hwA, hwB];

    const highestPerf = [...activeDevices].sort((a, b) => b.overallScore - a.overallScore)[0];
    const bestValue = [...activeDevices].sort((a, b) => b.valueScore - a.valueScore)[0];
    const bestEfficiency = [...activeDevices].sort((a, b) => b.efficiency - a.efficiency)[0];

    document.getElementById("comp-winner-summary").innerHTML = `
        <div class="p-3.5 rounded-xl bg-cyan-950/30 border border-cyan-500/30"><span class="text-[10px] uppercase text-cyan-400 font-bold">Performa Tertinggi</span><p class="text-sm font-bold text-white">${highestPerf.name}</p><span class="text-xs text-slate-400 font-mono">${highestPerf.overallScore}/100</span></div>
        <div class="p-3.5 rounded-xl bg-emerald-950/30 border border-emerald-500/30"><span class="text-[10px] uppercase text-emerald-400 font-bold">Value Terbaik</span><p class="text-sm font-bold text-white">${bestValue.name}</p><span class="text-xs text-slate-400 font-mono">${bestValue.valueScore}/100</span></div>
        <div class="p-3.5 rounded-xl bg-purple-950/30 border border-purple-500/30"><span class="text-[10px] uppercase text-purple-400 font-bold">Efisiensi Daya</span><p class="text-sm font-bold text-white">${bestEfficiency.name}</p><span class="text-xs text-slate-400 font-mono">${bestEfficiency.efficiency}/100</span></div>
    `;

    const ctx = document.getElementById("comparisonRadarChart").getContext("2d");
    if (radarChartInstance) radarChartInstance.destroy();
    const datasets = [
        { label: hwA.name, data: [hwA.singleCore, hwA.multiCore, hwA.gaming, hwA.efficiency, hwA.displayMobility, hwA.valueScore], backgroundColor: "rgba(6, 182, 212, 0.22)", borderColor: "#06b6d4", borderWidth: 2 },
        { label: hwB.name, data: [hwB.singleCore, hwB.multiCore, hwB.gaming, hwB.efficiency, hwB.displayMobility, hwB.valueScore], backgroundColor: "rgba(16, 185, 129, 0.22)", borderColor: "#10b981", borderWidth: 2 }
    ];
    if (hwC) datasets.push({ label: hwC.name, data: [hwC.singleCore, hwC.multiCore, hwC.gaming, hwC.efficiency, hwC.displayMobility, hwC.valueScore], backgroundColor: "rgba(168, 85, 247, 0.22)", borderColor: "#a855f7", borderWidth: 2 });

    radarChartInstance = new Chart(ctx, {
        type: "radar",
        data: { labels: ["Single-Core", "Multi-Core", "Gaming/GPU", "Efisiensi", "Layar/Mobilitas", "Value"], datasets },
        options: { responsive: true, maintainAspectRatio: false, scales: { r: { min: 0, max: 100, ticks: { display: false }, grid: { color: "rgba(148,163,184,0.15)" }, angleLines: { color: "rgba(148,163,184,0.15)" }, pointLabels: { color: "#cbd5e1" } } }, plugins: { legend: { position: "bottom", labels: { color: "#e2e8f0" } } } }
    });

    const metricDefs = [
        { key: "singleCore", label: "Performa Single-Core" },
        { key: "multiCore", label: "Performa Multi-Core" },
        { key: "gaming", label: "Performa Grafis / Gaming" },
        { key: "efficiency", label: "Efisiensi Daya & Termal" },
        { key: "displayMobility", label: "Kualitas Layar & Mobilitas" },
        { key: "valueScore", label: "Value Score" }
    ];
    document.getElementById("comparison-bars-container").innerHTML = metricDefs.map((m) => `
        <div class="p-3 rounded-xl bg-slate-900/70 border border-slate-800/80 space-y-1.5">
            <div class="flex justify-between text-xs"><span class="text-slate-300 font-semibold">${m.label}</span><span class="font-mono"><span class="text-cyan-400">A:${hwA[m.key]}</span> <span class="text-emerald-400">B:${hwB[m.key]}</span>${hwC ? ` <span class="text-purple-400">C:${hwC[m.key]}</span>` : ""}</span></div>
            <div class="w-full bg-slate-800 h-2 rounded-full"><div class="bg-cyan-500 h-full rounded-full" style="width:${hwA[m.key]}%"></div></div>
            <div class="w-full bg-slate-800 h-2 rounded-full"><div class="bg-emerald-500 h-full rounded-full" style="width:${hwB[m.key]}%"></div></div>
            ${hwC ? `<div class="w-full bg-slate-800 h-2 rounded-full"><div class="bg-purple-500 h-full rounded-full" style="width:${hwC[m.key]}%"></div></div>` : ""}
        </div>
    `).join("");

    const specRows = [
        { label: "Tier Kelas", getVal: (d) => getTierBadgeHTML(d.tier) },
        { label: "Prosesor", getVal: (d) => d.cpu },
        { label: "GPU", getVal: (d) => d.gpu },
        { label: "RAM & Storage", getVal: (d) => `${d.ram} • ${d.storage}` },
        { label: "Layar", getVal: (d) => d.display },
        { label: "Pendingin", getVal: (d) => d.cooling },
        { label: "Skor Gabungan", getVal: (d) => `<strong class="text-white font-mono">${d.overallScore}/100</strong>` },
        { label: "Harga / Nilai", getVal: (d) => `<strong class="text-emerald-400 font-mono">${formatRupiah(d.price)}</strong>` }
    ];
    document.getElementById("comparison-spec-table").innerHTML = `
        <table class="w-full text-left border-collapse text-xs">
            <thead><tr class="bg-slate-900 border-b border-slate-800"><th class="py-3 px-4 text-slate-400">Parameter</th><th class="py-3 px-4 text-cyan-400">${hwA.name}</th><th class="py-3 px-4 text-emerald-400">${hwB.name}</th>${hwC ? `<th class="py-3 px-4 text-purple-400">${hwC.name}</th>` : ""}</tr></thead>
            <tbody class="divide-y divide-slate-800/70">${specRows.map((r) => `<tr><td class="py-2.5 px-4 text-slate-400 bg-slate-900/40">${r.label}</td><td class="py-2.5 px-4 text-slate-200">${r.getVal(hwA)}</td><td class="py-2.5 px-4 text-slate-200">${r.getVal(hwB)}</td>${hwC ? `<td class="py-2.5 px-4 text-slate-200">${r.getVal(hwC)}</td>` : ""}</tr>`).join("")}</tbody>
        </table>
    `;
}

function toggleInventoryCompare(invId, checkboxEl) {
    const idx = selectedInventoryIds.indexOf(invId);
    if (idx > -1) selectedInventoryIds.splice(idx, 1);
    else {
        if (selectedInventoryIds.length >= 3) {
            checkboxEl.checked = false;
            showToast("Maksimal 3 laptop dapat dipilih!", "warning");
            return;
        }
        selectedInventoryIds.push(invId);
    }
    updateInventoryCompareBar();
}

function updateInventoryCompareBar() {
    const bar = document.getElementById("inv-compare-bar");
    if (selectedInventoryIds.length === 0) {
        bar.classList.add("hidden");
        bar.classList.remove("flex");
        return;
    }
    bar.classList.remove("hidden");
    bar.classList.add("flex");
    document.getElementById("inv-selected-count").textContent = selectedInventoryIds.length;
    const selectedItems = selectedInventoryIds.map((id) => inventoryDB.find((i) => i.id === id)).filter(Boolean);
    document.getElementById("inv-selected-names").textContent = selectedItems.map((i) => `${i.nama_perangkat} (${i.kode_aset})`).join(" VS ");
}

function clearInventorySelection() {
    selectedInventoryIds = [];
    updateInventoryCompareBar();
    renderInventoryTable();
}

function compareSelectedInventoryLaptops() {
    if (selectedInventoryIds.length < 2) {
        showToast("Centang minimal 2 laptop!", "warning");
        return;
    }
    switchTab("benchmark");
    setBenchmarkCategory("Laptop");
    setCompareCount(selectedInventoryIds.length);
    document.getElementById("select-hw-a").value = `inv-${selectedInventoryIds[0]}`;
    document.getElementById("select-hw-b").value = `inv-${selectedInventoryIds[1]}`;
    if (selectedInventoryIds.length === 3) document.getElementById("select-hw-c").value = `inv-${selectedInventoryIds[2]}`;
    renderComparison();
}

function renderInventoryTable(globalQuery = null) {
    const statusFilter = document.getElementById("filter-inv-status").value;
    const invSearchInput = document.getElementById("inv-search-input");
    const searchQuery = globalQuery !== null ? globalQuery : invSearchInput ? invSearchInput.value : "";
    const tbody = document.getElementById("inventory-tbody");

    const filtered = inventoryDB.filter((item) => {
        const matchStatus = statusFilter === "ALL" || item.kondisi === statusFilter;
        const q = searchQuery.toLowerCase();
        return matchStatus && (item.nama_perangkat.toLowerCase().includes(q) || item.kode_aset.toLowerCase().includes(q) || item.pemilik_divisi.toLowerCase().includes(q));
    });

    if (filtered.length === 0) {
        tbody.innerHTML = `<tr><td colspan="9" class="py-8 text-center text-slate-500 text-sm">Tidak ada data inventaris.</td></tr>`;
        return;
    }

    tbody.innerHTML = filtered.map((item) => {
        const isChecked = selectedInventoryIds.includes(item.id);
        const specSummary = `${item.prosesor_chipset}, ${item.gpu_grafis}, ${item.ram_gb}GB RAM`;
        return `
            <tr class="hover:bg-slate-800/40 ${isChecked ? "bg-cyan-950/25" : ""}">
                <td class="py-3 px-3 text-center"><input type="checkbox" ${isChecked ? "checked" : ""} onchange="toggleInventoryCompare(${item.id}, this)" class="w-4 h-4 rounded cursor-pointer"></td>
                <td class="py-3 px-3 font-mono text-xs text-cyan-400 font-semibold">${item.kode_aset}</td>
                <td class="py-3 px-3 font-semibold text-white">${item.nama_perangkat}</td>
                <td class="py-3 px-3 text-xs text-slate-400">${specSummary}</td>
                <td class="py-3 px-3 font-mono text-xs text-emerald-400 font-bold">${item.skor_performa || 70}/100</td>
                <td class="py-3 px-3 font-mono text-xs text-slate-200">${formatRupiah(item.harga_beli_idr)}</td>
                <td class="py-3 px-3 text-xs text-cyan-300">${item.kondisi}</td>
                <td class="py-3 px-3 text-xs text-slate-300">${item.pemilik_divisi}</td>
                <td class="py-3 px-3 text-right">
                    <button onclick="quickCompare('Laptop', 'inv-${item.id}')" class="p-1.5 rounded-lg bg-slate-800 text-purple-400 mr-1" title="Bandingkan"><i data-lucide="git-compare" class="w-4 h-4"></i></button>
                    <button onclick="deleteAsset(${item.id})" class="p-1.5 rounded-lg bg-slate-800 text-rose-400" title="Hapus"><i data-lucide="trash-2" class="w-4 h-4"></i></button>
                </td>
            </tr>
        `;
    }).join("");
    if (window.lucide) lucide.createIcons();
}

async function deleteAsset(id) {
    if (!confirm("Hapus aset ini dari database MySQL?")) return;
    const res = await fetch(`/api/inventaris/${id}`, { method: "DELETE" });
    const json = await res.json();
    if (json.success) {
        selectedInventoryIds = selectedInventoryIds.filter((selId) => selId !== id);
        updateInventoryCompareBar();
        await fetchInventory();
        updateDashboardStats();
        renderInventoryTable();
        populateComparisonDropdowns(false);
        showToast("Aset dihapus dari MySQL.", "info");
    }
}

function populateQuickFillDropdown() {
    const sel = document.getElementById("quick-fill-catalog");
    sel.innerHTML = `<option value="">-- Pilih template laptop katalog --</option>` + catalogDB.filter((c) => c.type === "Laptop").map((l) => `<option value="${l.rawId}">[${l.tier}] ${l.name}</option>`).join("");
}

function applyQuickFillCatalog(rawId) {
    const hw = catalogDB.find((l) => l.rawId === Number(rawId));
    if (!hw) return;
    document.getElementById("input-asset-name").value = hw.name;
    document.getElementById("input-asset-cooling").value = hw.cooling;
    document.getElementById("input-asset-cpu").value = hw.cpu;
    document.getElementById("input-asset-gpu").value = hw.gpu;
    document.getElementById("input-asset-ram").value = hw.ramGb;
    document.getElementById("input-asset-score").value = hw.overallScore;
    document.getElementById("input-asset-price").value = hw.price;
    document.getElementById("input-asset-display").value = hw.display;
}

function openAddModal() {
    document.getElementById("asset-form").reset();
    document.getElementById("input-asset-code").value = `AST-2026-${String(inventoryDB.length + 1).padStart(3, "0")}`;
    populateQuickFillDropdown();
    document.getElementById("asset-modal").classList.remove("hidden");
    document.getElementById("asset-modal").classList.add("flex");
}

function closeAddModal() {
    document.getElementById("asset-modal").classList.add("hidden");
    document.getElementById("asset-modal").classList.remove("flex");
}

async function handleAssetSubmit(e) {
    e.preventDefault();
    const payload = {
        kode_aset: document.getElementById("input-asset-code").value.trim(),
        kondisi: document.getElementById("input-asset-status").value,
        pemilik_divisi: document.getElementById("input-asset-location").value.trim(),
        nama_perangkat: document.getElementById("input-asset-name").value.trim(),
        sistem_pendingin: document.getElementById("input-asset-cooling").value.trim(),
        prosesor_chipset: document.getElementById("input-asset-cpu").value.trim(),
        gpu_grafis: document.getElementById("input-asset-gpu").value.trim(),
        ram_gb: document.getElementById("input-asset-ram").value,
        storage_gb: document.getElementById("input-asset-storage").value,
        tipe_storage: "NVMe SSD",
        skor_performa: document.getElementById("input-asset-score").value,
        skor_efisiensi: 80,
        harga_beli_idr: document.getElementById("input-asset-price").value,
        layar_display: document.getElementById("input-asset-display").value.trim(),
        catatan_aset: document.getElementById("input-asset-notes").value.trim()
    };

    const res = await fetch("/api/inventaris", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload)
    });
    const json = await res.json();
    if (json.success) {
        closeAddModal();
        await fetchInventory();
        updateDashboardStats();
        renderInventoryTable();
        populateComparisonDropdowns(false);
        switchTab("inventaris");
        showToast(`"${payload.nama_perangkat}" disimpan ke MySQL!`);
    } else {
        showToast("Gagal: " + json.message, "warning");
    }
}

function handleGlobalSearch(query) {
    const invSearchInput = document.getElementById("inv-search-input");
    if (invSearchInput) invSearchInput.value = query;
    renderCatalog(query);
    renderInventoryTable(query);
}

window.addEventListener("DOMContentLoaded", initSystem);