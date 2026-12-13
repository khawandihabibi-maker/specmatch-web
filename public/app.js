let catalogDB = [];
let inventoryDB = [];
let currentCatalogFilter = "ALL";
let currentTierFilter = "ALL";
let currentCatalogSort = "DEFAULT";
let currentRecCategory = "Laptop";
let currentUseCase = "programming";
let customSAWWeights = null;
let showSAWNormMatrix = false;
let lastSAWRankedList = [];
let currentBenchCat = "Laptop";
let currentCompareCount = 2;
let radarChartInstance = null;
let selectedInventoryIds = [];
let specScrollObserver = null;
let dashboardCounterRaf = null;
let cyberBgRaf = null;
let lastDashboardStats = {
    totalUnits: 0,
    tersediaCount: 0,
    digunakanCount: 0,
    highCount: 0,
    midCount: 0,
    lowCount: 0,
    perbaikanRusakCount: 0,
    totalValue: 0
};

// Hapus sisa sesi lama di localStorage agar sesi otomatis reset saat tab/browser ditutup
localStorage.removeItem("specmatch_google_token");
localStorage.removeItem("specmatch_google_user");

let googleIdToken = sessionStorage.getItem("specmatch_google_token") || null;
let currentUser = JSON.parse(sessionStorage.getItem("specmatch_google_user") || "null");

// ==================== DETEKSI & SINKRONISASI DARK / LIGHT MODE ====================
function isLightModeActive() {
    const html = document.documentElement;
    const body = document.body;
    if (!body) return false;

    if (
        html.classList.contains("light-mode") ||
        html.classList.contains("light") ||
        body.classList.contains("light-mode") ||
        body.classList.contains("light") ||
        html.getAttribute("data-theme") === "light" ||
        body.getAttribute("data-theme") === "light"
    ) {
        return true;
    }

    const headerBtns = document.querySelectorAll("header button, #sidebar button");
    for (const btn of headerBtns) {
        const txt = (btn.textContent || "").trim().toLowerCase();
        if (txt === "dark mode" || txt.includes("dark mode")) return true;
        if (txt === "light mode" || txt.includes("light mode")) return false;
    }

    const savedTheme =
        localStorage.getItem("theme") ||
        localStorage.getItem("specmatch_theme") ||
        localStorage.getItem("color-theme");
    return savedTheme === "light";
}

function syncLiquidGlassTheme() {
    if (!document.body) return;
    const isLight = isLightModeActive();
    document.body.classList.toggle("specmatch-light", isLight);
}

// ==================== ENGINE LIQUID GLASS, RESPONSIVE UI & CYBER BINARY ====================
function injectSmoothAnimations() {
    if (document.getElementById("specmatch-motion-styles")) return;

    const style = document.createElement("style");
    style.id = "specmatch-motion-styles";
    style.textContent = `
        /* Transisi tema halus saat ganti Dark / Light Mode */
        body, #sidebar, header, .glass-panel, input, select, textarea, .nav-btn {
            transition: background-color 0.28s ease, color 0.24s ease, border-color 0.24s ease, box-shadow 0.24s ease, transform 0.22s ease;
        }

        /* ==================== DARK MODE LIQUID GLASS (DEFAULT) ==================== */
        body {
            background-color: #030816 !important;
            background-image:
                radial-gradient(circle at 12% 16%, rgba(34, 211, 238, 0.28) 0%, transparent 40%),
                radial-gradient(circle at 86% 22%, rgba(56, 189, 248, 0.22) 0%, transparent 42%),
                radial-gradient(circle at 52% 52%, rgba(14, 165, 233, 0.12) 0%, transparent 48%),
                radial-gradient(circle at 78% 84%, rgba(16, 185, 129, 0.22) 0%, transparent 44%),
                linear-gradient(180deg, #020617 0%, #051126 50%, #020617 100%) !important;
            background-attachment: fixed !important;
        }

        #specmatch-cyber-grid {
            position: fixed;
            inset: 0;
            z-index: 0;
            pointer-events: none;
            background-image:
                linear-gradient(to right, rgba(34, 211, 238, 0.055) 1px, transparent 1px),
                linear-gradient(to bottom, rgba(34, 211, 238, 0.055) 1px, transparent 1px);
            background-size: 40px 40px;
        }

        #specmatch-cyber-canvas {
            position: fixed;
            inset: 0;
            width: 100%;
            height: 100%;
            z-index: 0;
            pointer-events: none;
            opacity: 0.94;
        }

        /* ==================== HIERARKI TIPOGRAFI & STATISTIK ==================== */
        #page-title {
            font-size: clamp(1.45rem, 2.2vw, 1.75rem) !important;
            line-height: 1.25 !important;
            letter-spacing: -0.02em;
        }

        #stat-total-devices,
        #stat-segment-summary,
        #stat-maintenance,
        #stat-total-value {
            font-size: clamp(1.35rem, 2vw, 1.7rem) !important;
            font-weight: 800 !important;
            line-height: 1.2 !important;
            font-variant-numeric: tabular-nums;
            display: inline-flex;
            align-items: center;
            gap: 0.35rem;
        }

        #stat-laptop-count {
            font-size: 0.75rem !important;
            font-variant-numeric: tabular-nums;
            display: inline-flex;
            align-items: center;
            gap: 0.35rem;
        }

        /* ==================== RESPONSIVITAS GRID KATALOG & HEADER MOBILE ==================== */
        #catalog-grid {
            display: grid !important;
            grid-template-columns: minmax(0, 1fr) !important;
            gap: 1.15rem !important;
        }

        @media (min-width: 640px) {
            #catalog-grid {
                grid-template-columns: repeat(2, minmax(0, 1fr)) !important;
            }
        }

        @media (min-width: 1180px) {
            #catalog-grid {
                grid-template-columns: repeat(3, minmax(0, 1fr)) !important;
            }
        }

        @media (max-width: 639px) {
            header > div {
                flex-wrap: wrap !important;
                gap: 0.65rem !important;
            }
            #global-search {
                width: 100% !important;
                min-width: 0 !important;
                font-size: 0.875rem !important;
            }
            #sidebar {
                position: fixed !important;
                top: 0 !important;
                left: 0 !important;
                bottom: 0 !important;
                width: min(85vw, 320px) !important;
                z-index: 60 !important;
                overflow-y: auto !important;
            }
        }

        #specmatch-sidebar-backdrop {
            position: fixed;
            inset: 0;
            z-index: 50;
            background: rgba(2, 6, 23, 0.62);
            backdrop-filter: blur(4px);
            -webkit-backdrop-filter: blur(4px);
            animation: specBackdropFade 0.2s ease-out both;
        }

        @keyframes specSidebarSlideIn {
            0% { opacity: 0; transform: translateX(-22px); }
            100% { opacity: 1; transform: translateX(0); }
        }

        .spec-sidebar-open {
            animation: specSidebarSlideIn 0.24s cubic-bezier(0.22, 1, 0.36, 1) both;
        }

        /* ==================== SIDEBAR, HEADER & GLASS PANEL ==================== */
        #sidebar {
            background:
                radial-gradient(140% 60% at 0% 0%, rgba(255, 255, 255, 0.18) 0%, transparent 55%),
                linear-gradient(
                    165deg,
                    rgba(255, 255, 255, 0.12) 0%,
                    rgba(12, 24, 46, 0.56) 48%,
                    rgba(6, 14, 30, 0.72) 100%
                ) !important;
            backdrop-filter: blur(16px) saturate(170%) brightness(1.06) !important;
            -webkit-backdrop-filter: blur(16px) saturate(170%) brightness(1.06) !important;
            border-right: 1px solid rgba(255, 255, 255, 0.26) !important;
            box-shadow:
                inset -1px 0 1px 0 rgba(255, 255, 255, 0.26),
                inset 0 1.5px 1px 0 rgba(255, 255, 255, 0.42),
                14px 0 36px -12px rgba(2, 6, 23, 0.68) !important;
        }

        #sidebar > div:first-child div[class*="rounded-"] {
            background:
                radial-gradient(100% 100% at 20% 15%, rgba(255, 255, 255, 0.38) 0%, transparent 60%),
                linear-gradient(135deg, rgba(34, 211, 238, 0.34) 0%, rgba(16, 185, 129, 0.24) 100%) !important;
            border: 1px solid rgba(165, 243, 252, 0.55) !important;
            box-shadow:
                inset 0 1.5px 1px 0 rgba(255, 255, 255, 0.65),
                inset 0 -1px 1px 0 rgba(34, 211, 238, 0.35),
                0 6px 20px -4px rgba(34, 211, 238, 0.45) !important;
        }

        #sidebar > div:first-child div[class*="rounded-"] svg {
            color: #a5f3fc !important;
            stroke: #a5f3fc !important;
            filter: drop-shadow(0 0 6px rgba(34, 211, 238, 0.6));
        }

        @media (min-width: 1024px) {
            #sidebar {
                position: sticky !important;
                top: 0 !important;
                height: 100vh !important;
                align-self: flex-start !important;
            }
        }

        header {
            background:
                linear-gradient(
                    180deg,
                    rgba(255, 255, 255, 0.13) 0%,
                    rgba(11, 22, 42, 0.50) 100%
                ) !important;
            backdrop-filter: blur(14px) saturate(165%) brightness(1.05) !important;
            -webkit-backdrop-filter: blur(14px) saturate(165%) brightness(1.05) !important;
            border-bottom: 1px solid rgba(255, 255, 255, 0.24) !important;
            box-shadow:
                inset 0 1px 0 0 rgba(255, 255, 255, 0.36),
                inset 0 -1px 0 0 rgba(103, 232, 249, 0.16),
                0 10px 28px -12px rgba(2, 6, 23, 0.58) !important;
        }

        .glass-panel {
            background:
                radial-gradient(120% 75% at 10% 0%, rgba(255, 255, 255, 0.22) 0%, rgba(255, 255, 255, 0.04) 44%, transparent 72%),
                linear-gradient(
                    145deg,
                    rgba(255, 255, 255, 0.13) 0%,
                    rgba(14, 26, 48, 0.44) 48%,
                    rgba(8, 18, 36, 0.54) 100%
                ) !important;
            backdrop-filter: blur(14px) saturate(165%) brightness(1.06) !important;
            -webkit-backdrop-filter: blur(14px) saturate(165%) brightness(1.06) !important;
            border: 1px solid rgba(255, 255, 255, 0.28) !important;
            box-shadow:
                inset 0 1.5px 1px 0 rgba(255, 255, 255, 0.48),
                inset 1px 0 1px 0 rgba(255, 255, 255, 0.22),
                inset 0 -1px 1px 0 rgba(103, 232, 249, 0.24),
                0 14px 34px -10px rgba(2, 6, 23, 0.65),
                0 0 24px -12px rgba(34, 211, 238, 0.20) !important;
            contain: layout style;
        }

        .glass-panel:hover {
            border-color: rgba(165, 243, 252, 0.46) !important;
            box-shadow:
                inset 0 1.5px 1px 0 rgba(255, 255, 255, 0.60),
                inset 1px 0 1px 0 rgba(255, 255, 255, 0.30),
                inset 0 -1px 1px 0 rgba(103, 232, 249, 0.36),
                0 18px 38px -10px rgba(2, 6, 23, 0.72),
                0 0 28px -8px rgba(34, 211, 238, 0.30) !important;
        }

        .glass-panel .bg-slate-900\\/75,
        .glass-panel .bg-slate-900\\/80,
        .glass-panel .bg-slate-900\\/90,
        .glass-panel .bg-slate-900\\/70,
        .glass-panel .bg-slate-900\\/60,
        .glass-panel .bg-slate-900,
        .glass-panel .bg-slate-950,
        #sidebar .bg-slate-900\\/80,
        #sidebar .bg-slate-900\\/60,
        #sidebar .bg-slate-900,
        #sidebar .bg-slate-950 {
            background: linear-gradient(
                145deg,
                rgba(255, 255, 255, 0.08) 0%,
                rgba(6, 14, 30, 0.38) 100%
            ) !important;
            border-color: rgba(255, 255, 255, 0.18) !important;
            box-shadow: inset 0 1px 0 0 rgba(255, 255, 255, 0.18) !important;
        }

        input[type="text"],
        input[type="number"],
        select,
        textarea {
            background: linear-gradient(
                180deg,
                rgba(255, 255, 255, 0.09) 0%,
                rgba(7, 16, 34, 0.48) 100%
            ) !important;
            border: 1px solid rgba(255, 255, 255, 0.24) !important;
            box-shadow:
                inset 0 1px 0 0 rgba(255, 255, 255, 0.24),
                0 4px 12px -4px rgba(2, 6, 23, 0.45) !important;
        }

        input[type="text"]:focus,
        input[type="number"]:focus,
        select:focus,
        textarea:focus {
            border-color: rgba(103, 232, 249, 0.65) !important;
            background: linear-gradient(
                180deg,
                rgba(34, 211, 238, 0.12) 0%,
                rgba(8, 20, 42, 0.60) 100%
            ) !important;
            box-shadow:
                inset 0 1px 0 0 rgba(255, 255, 255, 0.32),
                0 0 0 3px rgba(34, 211, 238, 0.16) !important;
        }

        select option {
            background-color: #071226;
            color: #f8fafc;
        }

        .nav-btn {
            border-radius: 16px !important;
        }

        .spec-nav-pill {
            background: rgba(255, 255, 255, 0.03) !important;
            border: 1px solid transparent !important;
            color: #cbd5e1 !important;
        }

        .spec-nav-pill:hover {
            background: linear-gradient(
                135deg,
                rgba(255, 255, 255, 0.14) 0%,
                rgba(255, 255, 255, 0.05) 100%
            ) !important;
            border-color: rgba(255, 255, 255, 0.24) !important;
            box-shadow: inset 0 1px 0 0 rgba(255, 255, 255, 0.28) !important;
            color: #ffffff !important;
            transform: translateX(3px);
        }

        .spec-nav-pill-active {
            background:
                radial-gradient(100% 90% at 15% 0%, rgba(255, 255, 255, 0.34) 0%, transparent 65%),
                linear-gradient(
                    135deg,
                    rgba(255, 255, 255, 0.24) 0%,
                    rgba(34, 211, 238, 0.22) 55%,
                    rgba(16, 185, 129, 0.14) 100%
                ) !important;
            border: 1px solid rgba(255, 255, 255, 0.42) !important;
            box-shadow:
                inset 0 1.5px 1px 0 rgba(255, 255, 255, 0.60),
                inset 0 -1px 1px 0 rgba(103, 232, 249, 0.30),
                0 8px 22px -6px rgba(6, 182, 212, 0.38) !important;
            color: #ffffff !important;
            font-weight: 600 !important;
        }

        .spec-nav-pill-active i,
        .spec-nav-pill-active svg {
            color: #a5f3fc !important;
            filter: drop-shadow(0 0 5px rgba(34, 211, 238, 0.55));
        }

        .nav-btn:active {
            transform: scale(0.97);
        }

        #asset-modal > div,
        #edit-asset-modal > div,
        #catalog-detail-modal > div {
            background:
                radial-gradient(120% 70% at 12% 0%, rgba(255, 255, 255, 0.22) 0%, transparent 55%),
                linear-gradient(
                    155deg,
                    rgba(255, 255, 255, 0.14) 0%,
                    rgba(10, 20, 38, 0.78) 100%
                ) !important;
            backdrop-filter: blur(18px) saturate(175%) !important;
            -webkit-backdrop-filter: blur(18px) saturate(175%) !important;
            border: 1px solid rgba(255, 255, 255, 0.32) !important;
            box-shadow:
                inset 0 1.5px 1px 0 rgba(255, 255, 255, 0.48),
                inset 0 -1px 1px 0 rgba(103, 232, 249, 0.24),
                0 24px 56px -12px rgba(0, 0, 0, 0.80) !important;
        }

        /* ==================== LIGHT MODE LIQUID GLASS (CRYSTAL FROSTED) ==================== */
        body.specmatch-light,
        body.light-mode,
        html.light-mode body,
        body.light,
        html.light body,
        [data-theme="light"] body {
            background-color: #eef6ff !important;
            background-image:
                radial-gradient(circle at 12% 16%, rgba(56, 189, 248, 0.32) 0%, transparent 42%),
                radial-gradient(circle at 86% 22%, rgba(34, 211, 238, 0.26) 0%, transparent 44%),
                radial-gradient(circle at 52% 52%, rgba(125, 211, 252, 0.22) 0%, transparent 50%),
                radial-gradient(circle at 78% 84%, rgba(52, 211, 153, 0.26) 0%, transparent 45%),
                linear-gradient(180deg, #f8fafc 0%, #e0f2fe 52%, #f0f9ff 100%) !important;
            color: #0f172a !important;
        }

        body.specmatch-light #specmatch-cyber-grid,
        body.light-mode #specmatch-cyber-grid,
        html.light-mode #specmatch-cyber-grid,
        body.light #specmatch-cyber-grid {
            background-image:
                linear-gradient(to right, rgba(2, 132, 199, 0.08) 1px, transparent 1px),
                linear-gradient(to bottom, rgba(2, 132, 199, 0.08) 1px, transparent 1px);
        }

        body.specmatch-light #specmatch-cyber-canvas,
        body.light-mode #specmatch-cyber-canvas,
        html.light-mode #specmatch-cyber-canvas,
        body.light #specmatch-cyber-canvas {
            opacity: 0.42;
        }

        body.specmatch-light #sidebar,
        body.light-mode #sidebar,
        html.light-mode #sidebar,
        body.light #sidebar {
            background:
                radial-gradient(140% 60% at 0% 0%, rgba(255, 255, 255, 0.96) 0%, transparent 58%),
                linear-gradient(
                    165deg,
                    rgba(255, 255, 255, 0.92) 0%,
                    rgba(240, 249, 255, 0.86) 50%,
                    rgba(224, 242, 254, 0.90) 100%
                ) !important;
            border-right: 1px solid rgba(255, 255, 255, 0.95) !important;
            box-shadow:
                inset -1px 0 1px 0 rgba(255, 255, 255, 0.95),
                inset 0 1.5px 1px 0 rgba(255, 255, 255, 1),
                12px 0 32px -12px rgba(15, 23, 42, 0.14) !important;
        }

        body.specmatch-light #sidebar > div:first-child div[class*="rounded-"],
        body.light-mode #sidebar > div:first-child div[class*="rounded-"],
        html.light-mode #sidebar > div:first-child div[class*="rounded-"],
        body.light #sidebar > div:first-child div[class*="rounded-"] {
            background:
                radial-gradient(100% 100% at 20% 15%, rgba(255, 255, 255, 0.92) 0%, transparent 60%),
                linear-gradient(135deg, rgba(14, 165, 233, 0.24) 0%, rgba(16, 185, 129, 0.20) 100%) !important;
            border: 1px solid rgba(2, 132, 199, 0.42) !important;
            box-shadow:
                inset 0 1.5px 1px 0 rgba(255, 255, 255, 0.95),
                0 6px 18px -4px rgba(14, 165, 233, 0.28) !important;
        }

        body.specmatch-light #sidebar > div:first-child div[class*="rounded-"] svg,
        body.light-mode #sidebar > div:first-child div[class*="rounded-"] svg,
        html.light-mode #sidebar > div:first-child div[class*="rounded-"] svg,
        body.light #sidebar > div:first-child div[class*="rounded-"] svg {
            color: #0284c7 !important;
            stroke: #0284c7 !important;
            filter: none;
        }

        body.specmatch-light header,
        body.light-mode header,
        html.light-mode header,
        body.light header {
            background:
                linear-gradient(
                    180deg,
                    rgba(255, 255, 255, 0.86) 0%,
                    rgba(240, 249, 255, 0.74) 100%
                ) !important;
            border-bottom: 1px solid rgba(255, 255, 255, 0.95) !important;
            box-shadow:
                inset 0 1px 0 0 rgba(255, 255, 255, 1),
                0 8px 24px -10px rgba(15, 23, 42, 0.10) !important;
        }

        body.specmatch-light .glass-panel,
        body.light-mode .glass-panel,
        html.light-mode .glass-panel,
        body.light .glass-panel {
            background:
                radial-gradient(120% 75% at 10% 0%, rgba(255, 255, 255, 0.96) 0%, rgba(255, 255, 255, 0.48) 46%, transparent 74%),
                linear-gradient(
                    145deg,
                    rgba(255, 255, 255, 0.84) 0%,
                    rgba(240, 249, 255, 0.70) 52%,
                    rgba(224, 242, 254, 0.64) 100%
                ) !important;
            border: 1px solid rgba(255, 255, 255, 0.94) !important;
            box-shadow:
                inset 0 1.5px 1px 0 rgba(255, 255, 255, 1),
                inset 1px 0 1px 0 rgba(255, 255, 255, 0.88),
                inset 0 -1px 1px 0 rgba(14, 165, 233, 0.18),
                0 12px 30px -10px rgba(15, 23, 42, 0.12),
                0 0 22px -10px rgba(14, 165, 233, 0.16) !important;
        }

        body.specmatch-light .glass-panel:hover,
        body.light-mode .glass-panel:hover,
        html.light-mode .glass-panel:hover,
        body.light .glass-panel:hover {
            border-color: rgba(56, 189, 248, 0.65) !important;
            box-shadow:
                inset 0 1.5px 1px 0 rgba(255, 255, 255, 1),
                0 16px 34px -10px rgba(15, 23, 42, 0.16),
                0 0 26px -8px rgba(14, 165, 233, 0.24) !important;
        }

        body.specmatch-light .glass-panel .bg-slate-900\\/75,
        body.specmatch-light .glass-panel .bg-slate-900\\/80,
        body.specmatch-light .glass-panel .bg-slate-900\\/90,
        body.specmatch-light .glass-panel .bg-slate-900\\/70,
        body.specmatch-light .glass-panel .bg-slate-900\\/60,
        body.specmatch-light .glass-panel .bg-slate-900,
        body.specmatch-light .glass-panel .bg-slate-950,
        body.specmatch-light #sidebar .bg-slate-900\\/80,
        body.specmatch-light #sidebar .bg-slate-900\\/60,
        body.specmatch-light #sidebar .bg-slate-900,
        body.specmatch-light #sidebar .bg-slate-950 {
            background: linear-gradient(
                145deg,
                rgba(255, 255, 255, 0.85) 0%,
                rgba(241, 245, 249, 0.78) 100%
            ) !important;
            border-color: rgba(148, 163, 184, 0.35) !important;
            box-shadow: inset 0 1px 0 0 rgba(255, 255, 255, 0.92) !important;
        }

        body.specmatch-light input[type="text"],
        body.specmatch-light input[type="number"],
        body.specmatch-light select,
        body.specmatch-light textarea {
            background: rgba(255, 255, 255, 0.88) !important;
            border: 1px solid rgba(148, 163, 184, 0.45) !important;
            color: #0f172a !important;
            box-shadow:
                inset 0 1px 0 0 rgba(255, 255, 255, 0.95),
                0 4px 12px -4px rgba(15, 23, 42, 0.08) !important;
        }

        body.specmatch-light select option {
            background-color: #f8fafc;
            color: #0f172a;
        }

        body.specmatch-light .spec-nav-pill {
            background: rgba(255, 255, 255, 0.38) !important;
            border: 1px solid transparent !important;
            color: #334155 !important;
        }

        body.specmatch-light .spec-nav-pill:hover {
            background: rgba(255, 255, 255, 0.88) !important;
            border-color: rgba(14, 165, 233, 0.38) !important;
            box-shadow: inset 0 1px 0 0 rgba(255, 255, 255, 0.98) !important;
            color: #0f172a !important;
        }

        body.specmatch-light .spec-nav-pill-active {
            background:
                radial-gradient(100% 90% at 15% 0%, rgba(255, 255, 255, 0.98) 0%, transparent 65%),
                linear-gradient(
                    135deg,
                    rgba(255, 255, 255, 0.94) 0%,
                    rgba(186, 230, 253, 0.78) 60%,
                    rgba(167, 243, 208, 0.55) 100%
                ) !important;
            border: 1px solid rgba(56, 189, 248, 0.58) !important;
            box-shadow:
                inset 0 1.5px 1px 0 rgba(255, 255, 255, 1),
                0 8px 20px -6px rgba(14, 165, 233, 0.25) !important;
            color: #0f172a !important;
        }

        body.specmatch-light .spec-nav-pill-active i,
        body.specmatch-light .spec-nav-pill-active svg {
            color: #0284c7 !important;
            filter: none;
        }

        body.specmatch-light .glass-panel h1,
        body.specmatch-light .glass-panel h2,
        body.specmatch-light .glass-panel h3,
        body.specmatch-light .glass-panel h4,
        body.specmatch-light .glass-panel .text-white,
        body.specmatch-light #sidebar .text-white,
        body.specmatch-light header .text-white {
            color: #0f172a !important;
        }

        body.specmatch-light button.bg-slate-900,
        body.specmatch-light button.bg-cyan-600,
        body.specmatch-light button.bg-emerald-600 {
            color: #ffffff !important;
        }

        body.specmatch-light .glass-panel .text-slate-100,
        body.specmatch-light .glass-panel .text-slate-200,
        body.specmatch-light #sidebar .text-slate-200 {
            color: #1e293b !important;
        }

        body.specmatch-light .glass-panel .text-slate-300,
        body.specmatch-light #sidebar .text-slate-300 {
            color: #475569 !important;
        }

        body.specmatch-light .glass-panel .text-cyan-300,
        body.specmatch-light .glass-panel .text-cyan-200,
        body.specmatch-light .spec-stat-counting {
            color: #0284c7 !important;
        }

        body.specmatch-light .glass-panel .text-emerald-300,
        body.specmatch-light .glass-panel .text-emerald-200 {
            color: #059669 !important;
        }

        body.specmatch-light .glass-panel .text-purple-300 {
            color: #7c3aed !important;
        }

        body.specmatch-light .glass-panel .bg-white\\/10,
        body.specmatch-light .glass-panel .bg-white\\/15 {
            background-color: rgba(15, 23, 42, 0.06) !important;
        }

        body.specmatch-light .glass-panel .border-white\\/15,
        body.specmatch-light .glass-panel .border-white\\/20,
        body.specmatch-light .glass-panel .border-white\\/25,
        body.specmatch-light .glass-panel .divide-white\\/15 > * {
            border-color: rgba(148, 163, 184, 0.28) !important;
        }

        body.specmatch-light #asset-modal > div,
        body.specmatch-light #edit-asset-modal > div,
        body.specmatch-light #catalog-detail-modal > div {
            background:
                radial-gradient(120% 70% at 12% 0%, rgba(255, 255, 255, 0.96) 0%, transparent 55%),
                linear-gradient(
                    155deg,
                    rgba(255, 255, 255, 0.92) 0%,
                    rgba(240, 249, 255, 0.88) 100%
                ) !important;
            border: 1px solid rgba(255, 255, 255, 0.95) !important;
            color: #0f172a !important;
            box-shadow: 0 24px 56px -12px rgba(15, 23, 42, 0.22) !important;
        }

        /* ==================== KEYFRAMES & INTERACTION ==================== */
        @keyframes specTabEnter {
            0% { opacity: 0; transform: translateY(12px); }
            100% { opacity: 1; transform: translateY(0); }
        }

        @keyframes specHeaderGlide {
            0% { opacity: 0; transform: translateX(-8px); }
            100% { opacity: 1; transform: translateX(0); }
        }

        @keyframes specCardPop {
            0% { opacity: 0; transform: translateY(14px); }
            100% { opacity: 1; transform: translateY(0); }
        }

        @keyframes specBubbleRise {
            0% { opacity: 0; transform: translateY(24px) scale(0.96); }
            100% { opacity: 1; transform: translateY(0) scale(1); }
        }

        @keyframes specStatLand {
            0% { transform: scale(1.04); }
            100% { transform: scale(1); }
        }

        @keyframes specModalOpen {
            0% { opacity: 0; transform: translateY(14px) scale(0.96); }
            100% { opacity: 1; transform: translateY(0) scale(1); }
        }

        @keyframes specModalClose {
            0% { opacity: 1; transform: translateY(0) scale(1); }
            100% { opacity: 0; transform: translateY(10px) scale(0.96); }
        }

        @keyframes specBackdropFade {
            0% { opacity: 0; }
            100% { opacity: 1; }
        }

        .spec-stat-counting {
            color: #67e8f9 !important;
        }

        .spec-stat-landed {
            animation: specStatLand 0.25s ease-out both;
        }

        .spec-scroll-bubble {
            opacity: 0;
            transform: translateY(24px) scale(0.96);
        }

        .spec-scroll-bubble.spec-bubble-visible {
            animation: specBubbleRise 0.42s cubic-bezier(0.22, 1, 0.36, 1) var(--stagger-delay, 0ms) both;
        }

        .spec-anim-tab {
            animation: specTabEnter 0.3s cubic-bezier(0.22, 1, 0.36, 1) both;
        }

        .spec-anim-header {
            animation: specHeaderGlide 0.26s ease-out both;
        }

        .spec-anim-card {
            animation: specCardPop 0.32s ease-out both;
        }

        .spec-modal-backdrop {
            animation: specBackdropFade 0.2s ease-out both;
        }

        .spec-modal-box-in {
            animation: specModalOpen 0.24s cubic-bezier(0.22, 1, 0.36, 1) both;
        }

        .spec-modal-box-out {
            animation: specModalClose 0.16s ease-in both;
        }

        button, .cat-filter-btn, .tier-filter-btn, .usecase-btn {
            transition: transform 0.16s ease, background-color 0.18s ease, border-color 0.18s ease, box-shadow 0.18s ease, color 0.18s ease !important;
        }
        button:active, .cat-filter-btn:active, .tier-filter-btn:active, .usecase-btn:active {
            transform: scale(0.97);
        }

        #catalog-grid > .glass-panel:hover,
        #comp-winner-summary > div:hover,
        #rec-main-card .grid > div:hover,
        #comparison-bars-container > div:hover {
            transform: translateY(-4px);
        }
    `;
    document.head.appendChild(style);

    syncLiquidGlassTheme();
    const themeObserver = new MutationObserver(() => syncLiquidGlassTheme());
    themeObserver.observe(document.documentElement, { attributes: true, attributeFilter: ["class", "data-theme"] });
    themeObserver.observe(document.body, { attributes: true, attributeFilter: ["class", "data-theme"] });
    document.addEventListener("click", () => {
        setTimeout(syncLiquidGlassTheme, 0);
        requestAnimationFrame(syncLiquidGlassTheme);
    });

    initCyberBinaryBackground();
    initScrollBubbleObserver();
}

// ==================== KONTROL OVERLAY SIDEBAR MOBILE ====================
function openMobileSidebar() {
    const sb = document.getElementById("sidebar");
    if (!sb) return;
    sb.classList.remove("hidden");
    sb.classList.add("flex", "spec-sidebar-open");

    if (!document.getElementById("specmatch-sidebar-backdrop")) {
        const backdrop = document.createElement("div");
        backdrop.id = "specmatch-sidebar-backdrop";
        backdrop.addEventListener("click", closeMobileSidebar);
        document.body.appendChild(backdrop);
    }
}

function closeMobileSidebar() {
    const sb = document.getElementById("sidebar");
    if (sb && window.innerWidth < 1024) {
        sb.classList.add("hidden");
        sb.classList.remove("flex", "spec-sidebar-open");
    }
    const backdrop = document.getElementById("specmatch-sidebar-backdrop");
    if (backdrop) backdrop.remove();
}

// ==================== BACKGROUND CYBER ANGKA BINER (OPTIMIZED 24FPS) ====================
function initCyberBinaryBackground() {
    if (document.getElementById("specmatch-cyber-canvas")) return;

    Array.from(document.body.children).forEach((el) => {
        if (el.tagName !== "SCRIPT" && el.tagName !== "STYLE" && el.id !== "sidebar") {
            if (getComputedStyle(el).position === "static") {
                el.style.position = "relative";
                el.style.zIndex = "1";
            }
        }
    });

    const gridLayer = document.createElement("div");
    gridLayer.id = "specmatch-cyber-grid";
    document.body.prepend(gridLayer);

    const canvas = document.createElement("canvas");
    canvas.id = "specmatch-cyber-canvas";
    document.body.prepend(canvas);

    const ctx = canvas.getContext("2d");
    let width = 0;
    let height = 0;
    let streams = [];
    const colSpacing = 38;
    const rowSpacing = 26;
    const mouse = { x: -9999, y: -9999 };
    let isScrolling = false;
    let scrollPauseTimer = null;

    window.addEventListener(
        "scroll",
        () => {
            isScrolling = true;
            clearTimeout(scrollPauseTimer);
            scrollPauseTimer = setTimeout(() => {
                isScrolling = false;
            }, 120);
        },
        { passive: true }
    );

    window.addEventListener("mousemove", (e) => {
        mouse.x = e.clientX;
        mouse.y = e.clientY;
    }, { passive: true });

    window.addEventListener("mouseleave", () => {
        mouse.x = -9999;
        mouse.y = -9999;
    });

    function createStream(colIndex, randomStartY = false) {
        const length = 6 + Math.floor(Math.random() * 9);
        const chars = Array.from({ length }, () => (Math.random() > 0.5 ? "1" : "0"));
        const isEmerald = Math.random() < 0.28;
        return {
            x: colIndex * colSpacing + colSpacing / 2,
            y: randomStartY
                ? Math.random() * (height + length * rowSpacing) - length * rowSpacing
                : -Math.random() * 220 - length * rowSpacing,
            speed: 1.4 + Math.random() * 2.2,
            length,
            chars,
            isEmerald,
            baseAlpha: 0.22 + Math.random() * 0.24,
            tick: Math.floor(Math.random() * 20)
        };
    }

    function setupCanvas() {
        width = window.innerWidth;
        height = window.innerHeight;
        canvas.width = width;
        canvas.height = height;

        const cols = Math.ceil(width / colSpacing);
        streams = [];
        for (let i = 0; i < cols; i++) {
            if (Math.random() < 0.62) {
                streams.push(createStream(i, true));
            }
        }
    }

    setupCanvas();
    let resizeTimer = null;
    window.addEventListener("resize", () => {
        clearTimeout(resizeTimer);
        resizeTimer = setTimeout(() => {
            setupCanvas();
            if (window.innerWidth >= 1024) closeMobileSidebar();
        }, 180);
    });

    let lastFrameTime = 0;
    const frameInterval = 1000 / 24;

    function renderCyberFrame(now) {
        cyberBgRaf = requestAnimationFrame(renderCyberFrame);
        if (document.hidden || isScrolling) return;
        if (now - lastFrameTime < frameInterval) return;
        lastFrameTime = now;

        const isLight = document.body.classList.contains("specmatch-light");

        ctx.clearRect(0, 0, width, height);
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.font = "600 13px ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace";

        for (let s = 0; s < streams.length; s++) {
            const st = streams[s];
            st.y += st.speed;
            st.tick++;

            if (st.tick % 10 === 0) {
                const randIdx = Math.floor(Math.random() * st.chars.length);
                st.chars[randIdx] = st.chars[randIdx] === "1" ? "0" : "1";
            }

            const dx = Math.abs(st.x - mouse.x);
            const nearCol = dx < 120;

            for (let j = 0; j < st.length; j++) {
                const charY = st.y - j * rowSpacing;
                if (charY < -rowSpacing || charY > height + rowSpacing) continue;

                const fade = 1 - j / st.length;
                let hoverBoost = 0;
                if (nearCol) {
                    const dy = Math.abs(charY - mouse.y);
                    if (dy < 120) {
                        hoverBoost = (1 - (dx + dy) / 240) * 0.42;
                    }
                }

                if (j === 0) {
                    if (isLight) {
                        ctx.fillStyle = st.isEmerald
                            ? `rgba(5, 150, 105, ${Math.min(0.85, st.baseAlpha + 0.35 + hoverBoost).toFixed(2)})`
                            : `rgba(2, 132, 199, ${Math.min(0.85, st.baseAlpha + 0.38 + hoverBoost).toFixed(2)})`;
                    } else {
                        ctx.fillStyle = st.isEmerald
                            ? `rgba(110, 231, 183, ${Math.min(0.95, st.baseAlpha + 0.42 + hoverBoost).toFixed(2)})`
                            : `rgba(165, 243, 252, ${Math.min(0.95, st.baseAlpha + 0.44 + hoverBoost).toFixed(2)})`;
                    }
                } else {
                    const alpha = Math.min(0.85, st.baseAlpha * fade + hoverBoost * fade);
                    if (isLight) {
                        ctx.fillStyle = st.isEmerald
                            ? `rgba(5, 150, 105, ${alpha.toFixed(2)})`
                            : `rgba(2, 132, 199, ${alpha.toFixed(2)})`;
                    } else {
                        ctx.fillStyle = st.isEmerald
                            ? `rgba(16, 185, 129, ${alpha.toFixed(2)})`
                            : `rgba(34, 211, 238, ${alpha.toFixed(2)})`;
                    }
                }

                ctx.fillText(st.chars[j], st.x, charY);
            }

            if (st.y - st.length * rowSpacing > height) {
                const colIdx = Math.floor(st.x / colSpacing);
                streams[s] = createStream(colIdx, false);
            }
        }
    }

    if (cyberBgRaf) cancelAnimationFrame(cyberBgRaf);
    cyberBgRaf = requestAnimationFrame(renderCyberFrame);
}

function triggerBubbleReveal(el) {
    if (!el || el.classList.contains("spec-bubble-visible")) return;
    el.classList.add("spec-bubble-visible");
}

function initScrollBubbleObserver() {
    if (!("IntersectionObserver" in window)) return;

    specScrollObserver = new IntersectionObserver(
        (entries) => {
            entries.forEach((entry) => {
                if (entry.isIntersecting) {
                    triggerBubbleReveal(entry.target);
                }
            });
        },
        {
            root: null,
            threshold: 0.05,
            rootMargin: "0px 0px -15px 0px"
        }
    );
}

function observeScrollBubbles(rootEl = document) {
    if (!rootEl) return;
    const targets = rootEl.querySelectorAll(".spec-scroll-bubble");
    targets.forEach((el, idx) => {
        if (!el.style.getPropertyValue("--stagger-delay")) {
            el.style.setProperty("--stagger-delay", `${(idx % 4) * 55}ms`);
        }

        if (!specScrollObserver) {
            triggerBubbleReveal(el);
            return;
        }

        specScrollObserver.observe(el);

        const rect = el.getBoundingClientRect();
        if (rect.top < window.innerHeight - 10 && rect.bottom > 0) {
            requestAnimationFrame(() => triggerBubbleReveal(el));
        }
    });
}

function applyBubbleRevealToTab(tabEl, reset = false) {
    if (!tabEl) return;
    const panels = tabEl.querySelectorAll(".glass-panel");
    panels.forEach((panel, idx) => {
        if (panel.closest("#catalog-grid")) return;
        panel.classList.add("spec-scroll-bubble");
        panel.style.setProperty("--stagger-delay", `${(idx % 4) * 55}ms`);
        if (reset) {
            panel.classList.remove("spec-bubble-visible");
        }
    });

    if (reset) {
        tabEl.querySelectorAll(".spec-scroll-bubble").forEach((el) => {
            el.classList.remove("spec-bubble-visible");
        });
    }

    observeScrollBubbles(tabEl);
}

function replayAnimation(el, className) {
    if (!el) return;
    el.classList.remove(className);
    void el.offsetWidth;
    el.classList.add(className);
}

function getAuthHeaders(extraHeaders = {}) {
    const headers = { ...extraHeaders };
    if (googleIdToken) {
        headers["Authorization"] = `Bearer ${googleIdToken}`;
    }
    return headers;
}

function guardGoogleAccess(namaFitur = "fitur ini") {
    if (!currentUser || !googleIdToken) {
        alert(`Silakan login dengan akun Google terlebih dahulu untuk mengakses ${namaFitur}.`);
        if (window.google && window.google.accounts) {
            google.accounts.id.prompt();
        }
        return false;
    }
    return true;
}

function requireAdminAccess() {
    return guardGoogleAccess("fitur manajemen aset");
}

async function initGoogleAuth() {
    updateAuthUI();
    try {
        const res = await fetch("/api/auth/config");
        const { clientId } = await res.json();
        if (!clientId) return;

        const waitGoogle = setInterval(() => {
            if (window.google && window.google.accounts) {
                clearInterval(waitGoogle);
                google.accounts.id.initialize({
                    client_id: clientId,
                    callback: handleGoogleCredentialResponse,
                    auto_select: false
                });
                const btnContainer = document.getElementById("google-signin-btn");
                if (btnContainer) {
                    google.accounts.id.renderButton(btnContainer, {
                        theme: "outline",
                        size: "medium",
                        width: 210,
                        text: "signin_with"
                    });
                }
            }
        }, 200);
    } catch (err) {
        console.error("Gagal memuat konfigurasi Google Auth:", err);
    }
}

async function handleGoogleCredentialResponse(response) {
    try {
        const res = await fetch("/api/auth/google", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ credential: response.credential })
        });
        const data = await res.json();
        if (!res.ok) throw new Error(data.error || "Login gagal");

        googleIdToken = response.credential;
        currentUser = data.user;
        sessionStorage.setItem("specmatch_google_token", googleIdToken);
        sessionStorage.setItem("specmatch_google_user", JSON.stringify(currentUser));

        updateAuthUI();
        await fetchInventory();
        updateDashboardStats(true);
        renderInventoryTable();
        populateComparisonDropdowns(false);
        showToast(`Selamat datang, ${currentUser.name}!`);
    } catch (err) {
        alert(err.message);
    }
}

function logoutGoogle() {
    googleIdToken = null;
    currentUser = null;
    inventoryDB = [];
    selectedInventoryIds = [];
    sessionStorage.removeItem("specmatch_google_token");
    sessionStorage.removeItem("specmatch_google_user");
    localStorage.removeItem("specmatch_google_token");
    localStorage.removeItem("specmatch_google_user");
    if (window.google && window.google.accounts) {
        google.accounts.id.disableAutoSelect();
    }
    updateAuthUI();
    updateDashboardStats(false);
    renderInventoryTable();
    populateComparisonDropdowns(false);
    switchTab("dashboard");
    showToast("Anda telah keluar dari akun Google.", "info");
}

function updateAuthUI() {
    const signInBtn = document.getElementById("google-signin-btn");
    const profileBox = document.getElementById("user-profile-box");
    const roleBadge = document.getElementById("role-badge");
    if (!signInBtn || !profileBox) return;

    if (currentUser && googleIdToken) {
        signInBtn.style.display = "none";
        signInBtn.classList.add("hidden");
        profileBox.style.display = "flex";
        profileBox.classList.remove("hidden");
        profileBox.classList.add("flex");
        replayAnimation(profileBox, "spec-anim-header");
        document.getElementById("user-avatar").src =
            currentUser.picture || "https://ui-avatars.com/api/?name=" + encodeURIComponent(currentUser.name);
        document.getElementById("user-name").textContent = currentUser.name;
        document.getElementById("user-email").textContent = currentUser.email;
        if (roleBadge) {
            roleBadge.textContent = "Terverifikasi";
            roleBadge.className = "px-2 py-0.5 rounded text-[10px] font-bold bg-emerald-500/20 text-emerald-500 border border-emerald-500/30";
        }
    } else {
        signInBtn.style.display = "flex";
        signInBtn.classList.remove("hidden");
        profileBox.style.display = "none";
        profileBox.classList.add("hidden");
        profileBox.classList.remove("flex");
        if (roleBadge) {
            roleBadge.textContent = "Pengguna Umum";
            roleBadge.className = "px-2 py-0.5 rounded text-[10px] font-bold bg-slate-800 text-slate-300";
        }
    }
}

const SAW_PROFILES = {
    office: {
        label: "Office / Kuliah / Harian",
        weights: { c1: 0.25, c2: 0.05, c3: 0.20, c4: 0.10, c5: 0.40 }
    },
    programming: {
        label: "Programming & Multitasking",
        weights: { c1: 0.35, c2: 0.10, c3: 0.25, c4: 0.15, c5: 0.15 }
    },
    design: {
        label: "Desain / Video Editing",
        weights: { c1: 0.30, c2: 0.30, c3: 0.20, c4: 0.10, c5: 0.10 }
    },
    gaming_ai: {
        label: "Gaming / AI & 3D Render",
        weights: { c1: 0.25, c2: 0.40, c3: 0.15, c4: 0.10, c5: 0.10 }
    }
};

function formatRupiah(angka) {
    const num = Number(angka) || 0;
    return new Intl.NumberFormat("id-ID", {
        style: "currency",
        currency: "IDR",
        maximumFractionDigits: 0
    }).format(num);
}

function normalizeSegmentName(tier) {
    if (tier === "High-End") return "High-End";
    if (tier === "Mid-Range") return "Mid-Range";
    return "Low-End";
}

function getTierBadgeHTML(tier) {
    const seg = normalizeSegmentName(tier);
    if (seg === "High-End") {
        return `<span class="px-2.5 py-0.5 rounded-md text-[11px] font-bold uppercase tracking-wider bg-purple-500/20 text-purple-400 border border-purple-500/40">High-End</span>`;
    } else if (seg === "Mid-Range") {
        return `<span class="px-2.5 py-0.5 rounded-md text-[11px] font-bold uppercase tracking-wider bg-cyan-500/20 text-cyan-400 border border-cyan-500/40">Mid-Range</span>`;
    } else {
        return `<span class="px-2.5 py-0.5 rounded-md text-[11px] font-bold uppercase tracking-wider bg-emerald-500/20 text-emerald-400 border border-emerald-500/40">Low-End</span>`;
    }
}

function normalizeAssetStatus(status) {
    if (status === "Optimal" || status === "Tersedia") return "Tersedia";
    if (status === "Digunakan") return "Digunakan";
    if (status === "Maintenance" || status === "Perlu Upgrade" || status === "Dalam Perbaikan") return "Dalam Perbaikan";
    if (status === "Rusak") return "Rusak";
    return "Tersedia";
}

function getStatusBadgeHTML(rawStatus) {
    const status = normalizeAssetStatus(rawStatus);
    if (status === "Tersedia") {
        return `<span class="px-2.5 py-1 rounded-lg text-[11px] font-semibold bg-emerald-500/15 text-emerald-400 border border-emerald-500/30">Tersedia</span>`;
    } else if (status === "Digunakan") {
        return `<span class="px-2.5 py-1 rounded-lg text-[11px] font-semibold bg-cyan-500/15 text-cyan-400 border border-cyan-500/30">Digunakan</span>`;
    } else if (status === "Dalam Perbaikan") {
        return `<span class="px-2.5 py-1 rounded-lg text-[11px] font-semibold bg-amber-500/15 text-amber-400 border border-amber-500/30">Dalam Perbaikan</span>`;
    } else {
        return `<span class="px-2.5 py-1 rounded-lg text-[11px] font-semibold bg-rose-500/15 text-rose-400 border border-rose-500/30">Rusak</span>`;
    }
}

function showToast(message, type = "success") {
    const container = document.getElementById("toast-container");
    if (!container) return;
    const toast = document.createElement("div");
    const bgColor =
        type === "warning"
            ? "bg-amber-950/90 border-amber-400/50 text-amber-200"
            : type === "info"
              ? "bg-cyan-950/90 border-cyan-400/50 text-cyan-200"
              : "bg-emerald-950/90 border-emerald-400/50 text-emerald-200";
    toast.className = `flex items-center gap-2.5 px-4 py-3 rounded-2xl border shadow-2xl text-xs sm:text-sm font-medium transition-all duration-300 transform translate-y-3 opacity-0 ${bgColor}`;
    toast.innerHTML = `<i data-lucide="info" class="w-4 h-4 shrink-0"></i><span>${message}</span>`;
    container.appendChild(toast);
    if (window.lucide) lucide.createIcons();

    requestAnimationFrame(() => toast.classList.remove("translate-y-3", "opacity-0"));
    setTimeout(() => {
        toast.classList.add("opacity-0", "translate-y-3");
        setTimeout(() => toast.remove(), 300);
    }, 3200);
}

// ==================== ENGINE EKSPOR LAPORAN CSV & PDF (TAHAP 3) ====================
function getExportDateStamp() {
    const d = new Date();
    const yyyy = d.getFullYear();
    const mm = String(d.getMonth() + 1).padStart(2, "0");
    const dd = String(d.getDate()).padStart(2, "0");
    return `${yyyy}-${mm}-${dd}`;
}

function escapeHTMLText(val) {
    return String(val ?? "")
        .replace(/&/g, "&amp;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;")
        .replace(/"/g, "&quot;");
}

function downloadCSVFile(filename, headers, rows) {
    const escapeCell = (cell) => {
        const str = String(cell ?? "");
        if (/[",\n\r]/.test(str)) {
            return `"${str.replace(/"/g, '""')}"`;
        }
        return str;
    };

    const csvContent =
        "\uFEFF" +
        [headers.map(escapeCell).join(","), ...rows.map((r) => r.map(escapeCell).join(","))].join("\r\n");

    const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.setAttribute("download", filename);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
    showToast(`File CSV "${filename}" berhasil diunduh!`);
}

function openPrintReportWindow({ title, subtitle, summaryCards = [], headers = [], rows = [], footnote = "" }) {
    const printWin = window.open("", "_blank", "width=1120,height=780");
    if (!printWin) {
        showToast("Izinkan pop-up browser untuk membuka pratinjau cetak / simpan PDF.", "warning");
        return;
    }

    const printedAt = new Date().toLocaleString("id-ID", {
        dateStyle: "full",
        timeStyle: "short"
    });
    const operatorName = currentUser ? `${currentUser.name} (${currentUser.email})` : "Pengguna Umum";

    const summaryHTML = summaryCards.length
        ? `<div class="summary-grid">${summaryCards
              .map(
                  (c) => `
                <div class="summary-card">
                    <div class="summary-label">${escapeHTMLText(c.label)}</div>
                    <div class="summary-value">${escapeHTMLText(c.value)}</div>
                    ${c.sub ? `<div class="summary-sub">${escapeHTMLText(c.sub)}</div>` : ""}
                </div>
            `
              )
              .join("")}</div>`
        : "";

    const htmlDoc = `<!DOCTYPE html>
<html lang="id">
<head>
    <meta charset="UTF-8" />
    <title>${escapeHTMLText(title)} — SpecMatch</title>
    <style>
        @page { size: A4 landscape; margin: 12mm; }
        * { box-sizing: border-box; }
        body {
            font-family: "Segoe UI", Roboto, Helvetica, Arial, sans-serif;
            color: #0f172a;
            background: #ffffff;
            margin: 0;
            padding: 18px;
            font-size: 11px;
            line-height: 1.45;
        }
        .report-header {
            display: flex;
            justify-content: space-between;
            align-items: flex-start;
            border-bottom: 2px solid #0284c7;
            padding-bottom: 12px;
            margin-bottom: 14px;
            gap: 16px;
        }
        .brand-tag {
            display: inline-block;
            font-size: 10px;
            font-weight: 700;
            letter-spacing: 0.08em;
            text-transform: uppercase;
            color: #0284c7;
            background: #e0f2fe;
            padding: 3px 8px;
            border-radius: 4px;
            margin-bottom: 5px;
        }
        h1 {
            margin: 0;
            font-size: 18px;
            font-weight: 800;
            color: #0f172a;
        }
        .subtitle {
            margin: 3px 0 0;
            color: #475569;
            font-size: 11.5px;
        }
        .meta-box {
            text-align: right;
            font-size: 10.5px;
            color: #334155;
            white-space: nowrap;
        }
        .summary-grid {
            display: grid;
            grid-template-columns: repeat(auto-fit, minmax(150px, 1fr));
            gap: 10px;
            margin-bottom: 14px;
        }
        .summary-card {
            border: 1px solid #cbd5e1;
            background: #f8fafc;
            border-radius: 8px;
            padding: 9px 11px;
        }
        .summary-label {
            font-size: 9.5px;
            text-transform: uppercase;
            font-weight: 700;
            color: #64748b;
        }
        .summary-value {
            font-size: 13.5px;
            font-weight: 800;
            color: #0f172a;
            margin-top: 2px;
        }
        .summary-sub {
            font-size: 10px;
            color: #0284c7;
            margin-top: 2px;
        }
        table {
            width: 100%;
            border-collapse: collapse;
            margin-top: 4px;
        }
        th {
            background: #0f172a;
            color: #ffffff;
            text-align: left;
            padding: 7px 8px;
            font-size: 10px;
            font-weight: 700;
            text-transform: uppercase;
            letter-spacing: 0.03em;
            border: 1px solid #0f172a;
        }
        td {
            padding: 6px 8px;
            border: 1px solid #cbd5e1;
            vertical-align: top;
            font-size: 10.5px;
        }
        tbody tr:nth-child(even) {
            background: #f8fafc;
        }
        tbody tr:first-child {
            background: #ecfeff;
            font-weight: 600;
        }
        .report-footer {
            margin-top: 14px;
            padding-top: 8px;
            border-top: 1px solid #cbd5e1;
            display: flex;
            justify-content: space-between;
            font-size: 9.5px;
            color: #64748b;
        }
        .no-print-bar {
            background: #0f172a;
            color: #f8fafc;
            padding: 10px 16px;
            border-radius: 8px;
            margin-bottom: 14px;
            display: flex;
            justify-content: space-between;
            align-items: center;
        }
        .no-print-btn {
            background: #22d3ee;
            color: #0f172a;
            border: none;
            padding: 7px 14px;
            border-radius: 6px;
            font-weight: 700;
            cursor: pointer;
            font-size: 12px;
        }
        @media print {
            body { padding: 0; }
            .no-print-bar { display: none !important; }
        }
    </style>
</head>
<body>
    <div class="no-print-bar">
        <span><strong>Pratinjau Laporan PDF SpecMatch</strong> — Pilih tujuan printer <em>"Save as PDF / Simpan sebagai PDF"</em>.</span>
        <button class="no-print-btn" onclick="window.print()">Cetak / Simpan PDF</button>
    </div>
    <div class="report-header">
        <div>
            <span class="brand-tag">SpecMatch Analytics &amp; Asset System</span>
            <h1>${escapeHTMLText(title)}</h1>
            <p class="subtitle">${escapeHTMLText(subtitle)}</p>
        </div>
        <div class="meta-box">
            <div><strong>Tanggal Cetak:</strong> ${escapeHTMLText(printedAt)}</div>
            <div><strong>Operator:</strong> ${escapeHTMLText(operatorName)}</div>
        </div>
    </div>
    ${summaryHTML}
    <table>
        <thead>
            <tr>${headers.map((h) => `<th>${escapeHTMLText(h)}</th>`).join("")}</tr>
        </thead>
        <tbody>
            ${rows
                .map(
                    (row) =>
                        `<tr>${row.map((cell) => `<td>${escapeHTMLText(cell)}</td>`).join("")}</tr>`
                )
                .join("")}
        </tbody>
    </table>
    <div class="report-footer">
        <span>${escapeHTMLText(footnote || "Dokumen dihasilkan otomatis oleh platform SpecMatch.")}</span>
        <span>Universitas Satya Terra Bhinneka • Teknik Informatika</span>
    </div>
    <script>
        window.onload = function() {
            setTimeout(function() { window.print(); }, 250);
        };
    </script>
</body>
</html>`;

    printWin.document.open();
    printWin.document.write(htmlDoc);
    printWin.document.close();
}

function exportSAWToCSV() {
    if (!lastSAWRankedList || lastSAWRankedList.length === 0) {
        showToast("Belum ada data pemeringkatan SAW untuk diekspor.", "warning");
        return;
    }

    const headers = [
        "Peringkat",
        "Kategori",
        "Nama Perangkat",
        "Merek",
        "Segmen",
        "Prosesor (CPU)",
        "Kartu Grafis (GPU)",
        "RAM (GB)",
        "Storage (GB)",
        "Harga (IDR)",
        "C1 CPU Score",
        "C2 GPU Score",
        "r1 (Norm CPU)",
        "r2 (Norm GPU)",
        "r3 (Norm RAM)",
        "r4 (Norm Storage)",
        "r5 (Norm Harga)",
        "Skor Akhir SAW (Vi)",
        "Price-to-Perf (pts/Jt)"
    ];

    const rows = lastSAWRankedList.map((item, idx) => [
        idx + 1,
        item.type,
        item.name,
        item.brand,
        item.tier,
        item.cpu,
        item.gpu,
        item.ramGb,
        item.storageGb,
        item.price,
        item.c1_cpu,
        item.c2_gpu,
        item.norm.r1,
        item.norm.r2,
        item.norm.r3,
        item.norm.r4,
        item.norm.r5,
        item.sawScore,
        item.priceToPerfRatio
    ]);

    downloadCSVFile(`SpecMatch_Rekomendasi_SAW_${currentRecCategory}_${getExportDateStamp()}.csv`, headers, rows);
}

function exportSAWToPDF() {
    if (!lastSAWRankedList || lastSAWRankedList.length === 0) {
        showToast("Belum ada data pemeringkatan SAW untuk dicetak.", "warning");
        return;
    }

    const w = getActiveSAWWeights();
    const budgetMillion = Number(document.getElementById("budget-slider")?.value || 15);
    const profileLabel = customSAWWeights
        ? "Bobot Kustom Manual"
        : (SAW_PROFILES[currentUseCase] || SAW_PROFILES.programming).label;
    const top1 = lastSAWRankedList[0];

    const weightSummary = `C1:${Math.round(w.c1 * 100)}% • C2:${Math.round(w.c2 * 100)}% • C3:${Math.round(w.c3 * 100)}% • C4:${Math.round(w.c4 * 100)}% • C5:${Math.round(w.c5 * 100)}%`;

    const summaryCards = [
        { label: "Kategori Perangkat", value: currentRecCategory, sub: `${lastSAWRankedList.length} kandidat dievaluasi` },
        { label: "Profil Kebutuhan", value: profileLabel, sub: weightSummary },
        { label: "Batas Anggaran", value: formatRupiah(budgetMillion * 1000000), sub: "Kriteria Cost (C5)" },
        { label: "Rekomendasi #1 SAW", value: top1.name, sub: `Skor Preferensi V1 = ${top1.sawScore}` }
    ];

    const headers = [
        "Rank",
        "Nama Perangkat",
        "Segmen",
        "Spesifikasi Utama (CPU / GPU / Memori)",
        "Harga (C5)",
        "Normalisasi (r1 | r2 | r3 | r4 | r5)",
        "Skor Vi"
    ];

    const rows = lastSAWRankedList.slice(0, 15).map((item, idx) => [
        `#${idx + 1}`,
        `${item.name} (${item.brand})`,
        item.tier,
        `${item.cpu} | ${item.gpu} | ${item.ram} / ${item.storage}`,
        formatRupiah(item.price),
        `${item.norm.r1} | ${item.norm.r2} | ${item.norm.r3} | ${item.norm.r4} | ${item.norm.r5}`,
        item.sawScore
    ]);

    openPrintReportWindow({
        title: `Laporan Hasil Rekomendasi Metode SAW — ${currentRecCategory}`,
        subtitle: "Pemeringkatan perangkat keras berbasis normalisasi matriks keputusan 5 kriteria (Simple Additive Weighting).",
        summaryCards,
        headers,
        rows,
        footnote: `Bobot Aktif: ${weightSummary}`
    });
}

function getFilteredInventoryForExport() {
    const statusFilter = document.getElementById("filter-inv-status")?.value || "ALL";
    const invSearchInput = document.getElementById("inv-search-input");
    const searchQuery = invSearchInput ? invSearchInput.value.toLowerCase().trim() : "";

    return inventoryDB.filter((item) => {
        const normalizedSt = normalizeAssetStatus(item.kondisi);
        const matchStatus = statusFilter === "ALL" || normalizedSt === statusFilter;
        return (
            matchStatus &&
            (!searchQuery ||
                item.nama_perangkat.toLowerCase().includes(searchQuery) ||
                item.kode_aset.toLowerCase().includes(searchQuery) ||
                (item.pemilik_divisi || "").toLowerCase().includes(searchQuery))
        );
    });
}

function exportInventoryToCSV() {
    if (!guardGoogleAccess("ekspor laporan inventaris")) return;
    const list = getFilteredInventoryForExport();
    if (list.length === 0) {
        showToast("Tidak ada data inventaris untuk diekspor.", "warning");
        return;
    }

    const headers = [
        "Kode Aset",
        "Nama Perangkat",
        "Kategori",
        "Segmen",
        "Status Kondisi",
        "Pemilik / Divisi",
        "Prosesor / Chipset",
        "Kartu Grafis (GPU)",
        "RAM (GB)",
        "Storage (GB)",
        "Sistem Pendingin",
        "Harga Beli (IDR)",
        "Skor Performa",
        "Catatan Aset"
    ];

    const rows = list.map((item) => {
        const perf = Number(item.skor_performa || 70);
        const seg = perf >= 85 ? "High-End" : perf >= 65 ? "Mid-Range" : "Low-End";
        return [
            item.kode_aset,
            item.nama_perangkat,
            detectInventoryCategory(item),
            seg,
            normalizeAssetStatus(item.kondisi),
            item.pemilik_divisi || "-",
            item.prosesor_chipset || "-",
            item.gpu_grafis || "-",
            item.ram_gb || 0,
            item.storage_gb || 0,
            item.sistem_pendingin || "-",
            Number(item.harga_beli_idr || 0),
            perf,
            item.catatan_aset || "-"
        ];
    });

    downloadCSVFile(`SpecMatch_Rekap_Inventaris_${getExportDateStamp()}.csv`, headers, rows);
}

function exportInventoryToPDF() {
    if (!guardGoogleAccess("cetak laporan inventaris")) return;
    const list = getFilteredInventoryForExport();
    if (list.length === 0) {
        showToast("Tidak ada data inventaris untuk dicetak.", "warning");
        return;
    }

    const tersedia = list.filter((i) => normalizeAssetStatus(i.kondisi) === "Tersedia").length;
    const digunakan = list.filter((i) => normalizeAssetStatus(i.kondisi) === "Digunakan").length;
    const bermasalah = list.filter((i) => {
        const st = normalizeAssetStatus(i.kondisi);
        return st === "Dalam Perbaikan" || st === "Rusak";
    }).length;
    const totalNilai = list.reduce((sum, i) => sum + Number(i.harga_beli_idr || 0), 0);

    const summaryCards = [
        { label: "Total Unit Tercatat", value: `${list.length} Unit`, sub: "Sesuai filter aktif" },
        { label: "Status Operasional", value: `${tersedia} Tersedia`, sub: `${digunakan} Sedang Digunakan` },
        { label: "Perbaikan / Rusak", value: `${bermasalah} Unit`, sub: "Perlu tindak lanjut" },
        { label: "Total Valuasi Aset", value: formatRupiah(totalNilai), sub: "Akumulasi harga perolehan" }
    ];

    const headers = [
        "Kode Aset",
        "Nama Perangkat",
        "Kategori & Segmen",
        "Spesifikasi Teknis",
        "Status",
        "Pemilik / Divisi",
        "Harga Beli",
        "Catatan"
    ];

    const rows = list.map((item) => {
        const perf = Number(item.skor_performa || 70);
        const seg = perf >= 85 ? "High-End" : perf >= 65 ? "Mid-Range" : "Low-End";
        return [
            item.kode_aset,
            item.nama_perangkat,
            `${detectInventoryCategory(item)} (${seg})`,
            `${item.prosesor_chipset} | ${item.gpu_grafis} | ${item.ram_gb}GB/${item.storage_gb}GB`,
            normalizeAssetStatus(item.kondisi),
            item.pemilik_divisi || "-",
            formatRupiah(item.harga_beli_idr || 0),
            item.catatan_aset || "-"
        ];
    });

    openPrintReportWindow({
        title: "Laporan Rekapitulasi Inventaris Aset Perangkat Keras",
        subtitle: "Daftar status ketersediaan, alokasi divisi, dan valuasi aset perangkat keras terdata.",
        summaryCards,
        headers,
        rows,
        footnote: `Total ${list.length} unit aset diekspor • Valuasi: ${formatRupiah(totalNilai)}`
    });
}

function exportComparisonToPDF() {
    const items = getMergedComparableItems(currentBenchCat);
    if (items.length === 0) return;

    const hwA = items.find((i) => i.id === document.getElementById("select-hw-a")?.value) || items[0];
    const hwB = items.find((i) => i.id === document.getElementById("select-hw-b")?.value) || items[Math.min(1, items.length - 1)];
    const hwC =
        currentCompareCount === 3
            ? items.find((i) => i.id === document.getElementById("select-hw-c")?.value) || items[Math.min(2, items.length - 1)]
            : null;
    const activeDevices = hwC ? [hwA, hwB, hwC] : [hwA, hwB];

    const highestPerf = [...activeDevices].sort((a, b) => b.overallScore - a.overallScore)[0];
    const bestRatio = [...activeDevices].sort((a, b) => b.priceToPerfRatio - a.priceToPerfRatio)[0];

    const summaryCards = [
        { label: "Kategori Komparasi", value: currentBenchCat, sub: `${activeDevices.length} perangkat dibandingkan` },
        { label: "Performa Tertinggi", value: highestPerf.name, sub: `Skor ${highestPerf.overallScore}/100` },
        { label: "Price-to-Perf Terbaik", value: bestRatio.name, sub: `${bestRatio.priceToPerfRatio} pts / Juta Rp` }
    ];

    const headers = ["Parameter Kriteria", hwA.name, hwB.name, ...(hwC ? [hwC.name] : [])];
    const rows = [
        ["Sumber & Segmen", `${hwA.source} (${hwA.tier})`, `${hwB.source} (${hwB.tier})`, ...(hwC ? [`${hwC.source} (${hwC.tier})`] : [])],
        ["Prosesor / Chipset", hwA.cpu, hwB.cpu, ...(hwC ? [hwC.cpu] : [])],
        ["Skor CPU (C1)", `${hwA.c1_cpu.toLocaleString("id-ID")} pts`, `${hwB.c1_cpu.toLocaleString("id-ID")} pts`, ...(hwC ? [`${hwC.c1_cpu.toLocaleString("id-ID")} pts`] : [])],
        ["Kartu Grafis (GPU)", hwA.gpu, hwB.gpu, ...(hwC ? [hwC.gpu] : [])],
        ["Skor GPU (C2)", `${hwA.c2_gpu.toLocaleString("id-ID")} pts`, `${hwB.c2_gpu.toLocaleString("id-ID")} pts`, ...(hwC ? [`${hwC.c2_gpu.toLocaleString("id-ID")} pts`] : [])],
        ["RAM & Storage", `${hwA.ram} • ${hwA.storage}`, `${hwB.ram} • ${hwB.storage}`, ...(hwC ? [`${hwC.ram} • ${hwC.storage}`] : [])],
        ["Layar / Display", hwA.display || "-", hwB.display || "-", ...(hwC ? [hwC.display || "-"] : [])],
        ["Harga Perangkat (C5)", formatRupiah(hwA.price), formatRupiah(hwB.price), ...(hwC ? [formatRupiah(hwC.price)] : [])],
        ["Skor Keseluruhan", `${hwA.overallScore}/100`, `${hwB.overallScore}/100`, ...(hwC ? [`${hwC.overallScore}/100`] : [])],
        ["Price-to-Performance", `${hwA.priceToPerfRatio} pts/Jt`, `${hwB.priceToPerfRatio} pts/Jt`, ...(hwC ? [`${hwC.priceToPerfRatio} pts/Jt`] : [])]
    ];

    openPrintReportWindow({
        title: `Laporan Komparasi Perangkat Side-by-Side (${currentBenchCat})`,
        subtitle: "Matriks evaluasi spesifikasi teknis, skor benchmark sintetis, dan rasio price-to-performance.",
        summaryCards,
        headers,
        rows
    });
}

// ==================== PEMODELAN 5 KRITERIA TABEL 3.3 ====================
function normalizeCatalogItem(row) {
    const perf = Number(row.skor_performa) || 70;
    const eff = Number(row.skor_efisiensi) || 80;
    const price = Number(row.harga_idr) || 10000000;
    const ramGb = Number(row.ram_gb) || 8;
    const storageGb = Number(row.storage_gb) || 256;
    const catType = row.kategori || "Laptop";
    const hasDiscreteGPU = /(RTX|GTX|RX\s*\d|RADEON\s*PRO|ARC\s*A|ADRENO\s*7|IMMORTALIS)/i.test(row.gpu_grafis || "");

    const cpuBenchmark = Math.round(perf * 235 + ramGb * 45);
    const gpuBenchmark = hasDiscreteGPU
        ? Math.round(perf * 135 + 1200)
        : Math.round(perf * 42 + 450);

    const priceInMillion = Math.max(1, price / 1000000);
    const priceToPerfRatio = Number(((perf / priceInMillion) * 10).toFixed(2));
    const valueScore = Math.min(98, Math.max(45, Math.round(priceToPerfRatio * 1.15 + 32)));

    const singleCore = Math.min(99, Math.round(perf * 0.96 + 3));
    const multiCore = Math.min(99, perf);
    const gaming = hasDiscreteGPU ? Math.min(99, Math.round(perf * 1.03)) : Math.max(30, Math.round(perf * 0.68));

    return {
        rawId: row.id,
        id: `cat-${row.id}`,
        type: catType,
        brand: row.merek,
        tier: normalizeSegmentName(row.tier),
        name: row.nama_perangkat,
        cpu: row.prosesor_chipset,
        gpu: row.gpu_grafis,
        ram: `${ramGb}GB RAM`,
        ramGb,
        storage: `${storageGb}GB ${row.tipe_storage || (catType === "HP" ? "UFS" : "NVMe SSD")}`,
        storageGb,
        display: row.layar_display,
        cooling: row.sistem_pendingin || "Standard Cooling",
        battery: row.baterai_daya || "Standard Battery",
        weight: row.bobot_dimensi || "-",
        upgrade: row.slot_upgrade || "Standard Slot",
        specs: `${row.prosesor_chipset}, ${row.gpu_grafis}, ${ramGb}GB RAM, ${storageGb}GB`,
        features: row.fitur_unggulan || "-",
        notes: row.catatan_teknis || row.fitur_unggulan || "-",
        price,
        c1_cpu: cpuBenchmark,
        c2_gpu: gpuBenchmark,
        c3_ram: ramGb,
        c4_storage: storageGb,
        c5_price: price,
        overallScore: perf,
        singleCore,
        multiCore,
        gaming,
        efficiency: eff,
        priceToPerfRatio,
        valueScore
    };
}

// ==================== INISIALISASI SISTEM ====================
async function initSystem() {
    injectSmoothAnimations();
    document.querySelectorAll(".nav-btn").forEach((btn) => {
        btn.className = "nav-btn spec-nav-pill w-full flex items-center gap-3 px-3.5 py-3 rounded-2xl text-sm font-medium transition-all";
    });
    const initNav = document.getElementById("nav-dashboard");
    if (initNav) {
        initNav.className = "nav-btn spec-nav-pill-active w-full flex items-center gap-3 px-3.5 py-3 rounded-2xl text-sm font-medium transition-all";
    }

    if (window.lucide) lucide.createIcons();
    initGoogleAuth();
    try {
        await Promise.all([checkDatabaseHealth(), fetchCatalog(), fetchInventory()]);
    } catch (e) {
        console.error(e);
    }
    updateDashboardStats(true);
    renderCatalog();
    updateRecommendation();
    setBenchmarkCategory("Laptop");
    renderInventoryTable();

    const dashTab = document.getElementById("tab-dashboard");
    replayAnimation(dashTab, "spec-anim-tab");
    applyBubbleRevealToTab(dashTab, true);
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
        console.error("Gagal memuat katalog:", err);
    }
}

async function fetchInventory() {
    if (!currentUser || !googleIdToken) {
        inventoryDB = [];
        return;
    }
    try {
        const res = await fetch("/api/inventaris", {
            headers: getAuthHeaders()
        });
        const json = await res.json();
        if (json.success) inventoryDB = json.data;
    } catch (err) {
        console.error("Gagal memuat inventaris:", err);
    }
}

function switchTab(tabName) {
    if (tabName === "rekomendasi") {
        if (!guardGoogleAccess("Sistem Rekomendasi SAW")) return;
    }
    if (tabName === "inventaris") {
        if (!guardGoogleAccess("Manajemen Inventaris Aset")) return;
    }

    document.querySelectorAll(".tab-content").forEach((el) => {
        el.classList.add("hidden");
        el.classList.remove("spec-anim-tab");
    });

    const targetTab = document.getElementById(`tab-${tabName}`);
    if (targetTab) {
        targetTab.classList.remove("hidden");
        replayAnimation(targetTab, "spec-anim-tab");
    }

    document.querySelectorAll(".nav-btn").forEach((btn) => {
        btn.className = "nav-btn spec-nav-pill w-full flex items-center gap-3 px-3.5 py-3 rounded-2xl text-sm font-medium transition-all";
    });

    const activeBtn = document.getElementById(`nav-${tabName}`);
    if (activeBtn) {
        activeBtn.className = "nav-btn spec-nav-pill-active w-full flex items-center gap-3 px-3.5 py-3 rounded-2xl text-sm font-medium transition-all";
    }

    const titles = {
        dashboard: ["SpecMatch — Katalog Perangkat", "Katalog Laptop, Smartphone (HP), dan PC Desktop dalam segmen High-End, Mid-Range, dan Low-End."],
        rekomendasi: ["Sistem Rekomendasi Metode SAW", "Pemeringkatan Laptop, Smartphone & PC berbasis normalisasi matriks 5 kriteria (CPU, GPU, RAM, Storage, Harga)."],
        benchmark: ["Komparasi Perangkat (Side-by-Side)", "Perbandingan matriks spesifikasi teknis, selisih skor benchmark, dan rasio price-to-performance."],
        inventaris: ["Manajemen Inventaris Aset Perangkat Keras", "Pelacakan status ketersediaan (Tersedia, Digunakan, Dalam Perbaikan, Rusak) & riwayat pemeliharaan."]
    };

    const pageTitle = document.getElementById("page-title");
    const pageSub = document.getElementById("page-subtitle");
    if (pageTitle && pageSub) {
        pageTitle.textContent = titles[tabName][0];
        pageSub.textContent = titles[tabName][1];
        replayAnimation(pageTitle, "spec-anim-header");
        replayAnimation(pageSub, "spec-anim-header");
    }

    if (tabName === "benchmark") populateComparisonDropdowns(false);
    if (tabName === "dashboard") {
        updateDashboardStats(true);
        renderCatalog(document.getElementById("global-search").value);
    }
    if (tabName === "rekomendasi") updateRecommendation();
    if (tabName === "inventaris") renderInventoryTable();

    applyBubbleRevealToTab(targetTab, true);
    closeMobileSidebar();
}

document.getElementById("mobile-menu-btn").addEventListener("click", openMobileSidebar);
document.getElementById("close-mobile-menu").addEventListener("click", closeMobileSidebar);

// ==================== STATISTIK & REKAPITULASI ASET (COUNT-UP ANIMATION) ====================
function updateDashboardStats(fromZero = false) {
    const targets = {
        totalUnits: inventoryDB.length,
        tersediaCount: inventoryDB.filter((i) => normalizeAssetStatus(i.kondisi) === "Tersedia").length,
        digunakanCount: inventoryDB.filter((i) => normalizeAssetStatus(i.kondisi) === "Digunakan").length,
        perbaikanRusakCount: inventoryDB.filter((i) => {
            const st = normalizeAssetStatus(i.kondisi);
            return st === "Dalam Perbaikan" || st === "Rusak";
        }).length,
        highCount: inventoryDB.filter((i) => Number(i.skor_performa || 70) >= 85).length,
        midCount: inventoryDB.filter((i) => {
            const s = Number(i.skor_performa || 70);
            return s >= 65 && s < 85;
        }).length,
        lowCount: inventoryDB.filter((i) => Number(i.skor_performa || 70) < 65).length,
        totalValue: inventoryDB.reduce((acc, item) => acc + Number(item.harga_beli_idr || 0), 0)
    };

    const elTotalDevices = document.getElementById("stat-total-devices");
    const elLaptopCount = document.getElementById("stat-laptop-count");
    const elSegmentSummary = document.getElementById("stat-segment-summary");
    const elMaintenance = document.getElementById("stat-maintenance");
    const elTotalValue = document.getElementById("stat-total-value");

    if (!elTotalDevices || !elLaptopCount || !elSegmentSummary || !elMaintenance || !elTotalValue) return;

    const start = fromZero
        ? {
              totalUnits: 0,
              tersediaCount: 0,
              digunakanCount: 0,
              highCount: 0,
              midCount: 0,
              lowCount: 0,
              perbaikanRusakCount: 0,
              totalValue: 0
          }
        : { ...lastDashboardStats };

    elLaptopCount.innerHTML = `<i data-lucide="check-circle-2" class="w-3.5 h-3.5 shrink-0"></i> <span id="stat-tersedia-num">${start.tersediaCount}</span> Tersedia • <span id="stat-digunakan-num">${start.digunakanCount}</span> Digunakan`;
    if (window.lucide) lucide.createIcons();

    const elTersediaNum = document.getElementById("stat-tersedia-num");
    const elDigunakanNum = document.getElementById("stat-digunakan-num");
    const statEls = [elTotalDevices, elSegmentSummary, elMaintenance, elTotalValue];

    if (dashboardCounterRaf) cancelAnimationFrame(dashboardCounterRaf);

    const hasDifference = Object.keys(targets).some((k) => targets[k] !== start[k]);
    if (!hasDifference) {
        elTotalDevices.textContent = `${targets.totalUnits} Unit`;
        if (elTersediaNum) elTersediaNum.textContent = targets.tersediaCount;
        if (elDigunakanNum) elDigunakanNum.textContent = targets.digunakanCount;
        elSegmentSummary.textContent = `${targets.highCount} High • ${targets.midCount} Mid • ${targets.lowCount} Low`;
        elMaintenance.textContent = `${targets.perbaikanRusakCount} Unit`;
        elTotalValue.textContent = formatRupiah(targets.totalValue);
        lastDashboardStats = { ...targets };
        return;
    }

    statEls.forEach((el) => {
        el.classList.remove("spec-stat-landed");
        el.classList.add("spec-stat-counting");
    });

    const duration = 800;
    const startTime = performance.now();

    function stepCounter(now) {
        const elapsed = now - startTime;
        const progress = Math.min(elapsed / duration, 1);
        const ease = progress === 1 ? 1 : 1 - Math.pow(2, -10 * progress);

        const curUnits = Math.round(start.totalUnits + (targets.totalUnits - start.totalUnits) * ease);
        const curTersedia = Math.round(start.tersediaCount + (targets.tersediaCount - start.tersediaCount) * ease);
        const curDigunakan = Math.round(start.digunakanCount + (targets.digunakanCount - start.digunakanCount) * ease);
        const curHigh = Math.round(start.highCount + (targets.highCount - start.highCount) * ease);
        const curMid = Math.round(start.midCount + (targets.midCount - start.midCount) * ease);
        const curLow = Math.round(start.lowCount + (targets.lowCount - start.lowCount) * ease);
        const curMaintenance = Math.round(start.perbaikanRusakCount + (targets.perbaikanRusakCount - start.perbaikanRusakCount) * ease);
        const curValue = Math.round(start.totalValue + (targets.totalValue - start.totalValue) * ease);

        elTotalDevices.textContent = `${curUnits} Unit`;
        if (elTersediaNum) elTersediaNum.textContent = curTersedia;
        if (elDigunakanNum) elDigunakanNum.textContent = curDigunakan;
        elSegmentSummary.textContent = `${curHigh} High • ${curMid} Mid • ${curLow} Low`;
        elMaintenance.textContent = `${curMaintenance} Unit`;
        elTotalValue.textContent = formatRupiah(curValue);

        if (progress < 1) {
            dashboardCounterRaf = requestAnimationFrame(stepCounter);
        } else {
            dashboardCounterRaf = null;
            lastDashboardStats = { ...targets };
            statEls.forEach((el) => {
                el.classList.remove("spec-stat-counting");
                replayAnimation(el, "spec-stat-landed");
            });
        }
    }

    dashboardCounterRaf = requestAnimationFrame(stepCounter);
}

// ==================== MODUL 1: KATALOG PERANGKAT (SORTING + DETAIL MODAL) ====================
function filterCatalog(category, btnEl) {
    currentCatalogFilter = category;
    document.querySelectorAll(".cat-filter-btn").forEach((btn) => {
        btn.className = "cat-filter-btn px-3.5 py-2 rounded-xl text-[13px] font-semibold bg-white/10 text-slate-200 hover:bg-white/20 border border-white/20 flex items-center gap-1.5 transition-all";
    });
    if (btnEl) {
        btnEl.className = "cat-filter-btn px-3.5 py-2 rounded-xl text-[13px] font-semibold bg-cyan-400 text-slate-950 flex items-center gap-1.5 transition-all shadow-md shadow-cyan-500/30";
    }
    renderCatalog(document.getElementById("global-search").value);
}

function filterTier(tier, btnEl) {
    currentTierFilter = tier;
    document.querySelectorAll(".tier-filter-btn").forEach((btn) => btn.classList.remove("ring-2", "ring-cyan-400"));
    if (btnEl) btnEl.classList.add("ring-2", "ring-cyan-400");
    renderCatalog(document.getElementById("global-search").value);
}

function setCatalogSort(sortType) {
    currentCatalogSort = sortType;
    renderCatalog(document.getElementById("global-search").value);
}

function ensureCatalogSortControl() {
    const countLabel = document.getElementById("catalog-count-label");
    if (!countLabel || document.getElementById("catalog-sort-select")) return;

    const parent = countLabel.parentElement;
    if (parent) {
        parent.classList.add("flex", "flex-wrap", "items-center", "justify-between", "gap-2.5");
    }

    const sortWrapper = document.createElement("div");
    sortWrapper.className = "flex items-center gap-2";
    sortWrapper.innerHTML = `
        <label for="catalog-sort-select" class="text-xs text-slate-400 whitespace-nowrap">Urutkan:</label>
        <select id="catalog-sort-select" onchange="setCatalogSort(this.value)" class="px-3 py-1.5 rounded-xl text-xs font-semibold text-slate-100 cursor-pointer focus:outline-none">
            <option value="DEFAULT">Standar Katalog</option>
            <option value="PERF_DESC">Performa Tertinggi</option>
            <option value="VALUE_DESC">Price-to-Perf Terbaik</option>
            <option value="PRICE_ASC">Harga Termurah</option>
            <option value="PRICE_DESC">Harga Termahal</option>
        </select>
    `;
    countLabel.insertAdjacentElement("afterend", sortWrapper);
}

function openCatalogDetailModal(rawId) {
    const hw = catalogDB.find((item) => item.rawId === rawId);
    if (!hw) return;

    let modal = document.getElementById("catalog-detail-modal");
    if (!modal) {
        modal = document.createElement("div");
        modal.id = "catalog-detail-modal";
        modal.className = "fixed inset-0 z-50 hidden items-center justify-center p-4 bg-slate-950/75 backdrop-blur-sm";
        modal.addEventListener("click", (e) => {
            if (e.target === modal) closeCatalogDetailModal();
        });
        document.body.appendChild(modal);
    }

    modal.innerHTML = `
        <div class="glass-panel w-full max-w-2xl max-h-[90vh] overflow-y-auto rounded-3xl p-5 sm:p-6 space-y-5 relative">
            <div class="flex items-start justify-between gap-3 pb-4 border-b border-white/20">
                <div>
                    <div class="flex items-center gap-2 flex-wrap mb-2">
                        <span class="px-2.5 py-0.5 rounded-md text-[11px] font-bold bg-white/15 text-slate-100 border border-white/25">${hw.type} • ${hw.brand}</span>
                        ${getTierBadgeHTML(hw.tier)}
                        <span class="px-2.5 py-0.5 rounded-md text-[11px] font-mono bg-cyan-500/20 text-cyan-300 border border-cyan-400/35">${hw.priceToPerfRatio} pts/Jt</span>
                    </div>
                    <h3 class="text-xl sm:text-2xl font-extrabold text-white">${hw.name}</h3>
                </div>
                <button onclick="closeCatalogDetailModal()" class="p-2 rounded-xl bg-white/10 hover:bg-rose-500/25 text-slate-200 hover:text-rose-300 border border-white/20 transition-colors" title="Tutup">
                    <i data-lucide="x" class="w-5 h-5"></i>
                </button>
            </div>

            <div class="grid grid-cols-3 gap-2.5 font-mono">
                <div class="p-3 rounded-2xl bg-slate-900/80 border border-slate-800">
                    <span class="text-[11px] font-sans text-slate-400 block">Skor Total</span>
                    <span class="text-lg sm:text-xl font-black text-emerald-300">${hw.overallScore}/100</span>
                </div>
                <div class="p-3 rounded-2xl bg-slate-900/80 border border-slate-800">
                    <span class="text-[11px] font-sans text-slate-400 block">CPU Benchmark</span>
                    <span class="text-lg sm:text-xl font-extrabold text-cyan-300">${hw.c1_cpu.toLocaleString("id-ID")}</span>
                </div>
                <div class="p-3 rounded-2xl bg-slate-900/80 border border-slate-800">
                    <span class="text-[11px] font-sans text-slate-400 block">GPU Benchmark</span>
                    <span class="text-lg sm:text-xl font-extrabold text-purple-300">${hw.c2_gpu.toLocaleString("id-ID")}</span>
                </div>
            </div>

            <div class="grid grid-cols-1 sm:grid-cols-2 gap-3 text-[13px]">
                <div class="p-3.5 rounded-xl bg-slate-900/75 border border-slate-800">
                    <span class="text-[11px] text-slate-400 block">Prosesor / Chipset</span>
                    <strong class="text-white mt-0.5 block">${hw.cpu}</strong>
                </div>
                <div class="p-3.5 rounded-xl bg-slate-900/75 border border-slate-800">
                    <span class="text-[11px] text-slate-400 block">Kartu Grafis (GPU)</span>
                    <strong class="text-white mt-0.5 block">${hw.gpu}</strong>
                </div>
                <div class="p-3.5 rounded-xl bg-slate-900/75 border border-slate-800">
                    <span class="text-[11px] text-slate-400 block">Memori & Penyimpanan</span>
                    <strong class="text-white mt-0.5 block">${hw.ram} • ${hw.storage}</strong>
                </div>
                <div class="p-3.5 rounded-xl bg-slate-900/75 border border-slate-800">
                    <span class="text-[11px] text-slate-400 block">Layar / Display</span>
                    <strong class="text-white mt-0.5 block">${hw.display}</strong>
                </div>
                <div class="p-3.5 rounded-xl bg-slate-900/75 border border-slate-800">
                    <span class="text-[11px] text-slate-400 block">Sistem Pendingin</span>
                    <strong class="text-slate-100 mt-0.5 block">${hw.cooling}</strong>
                </div>
                <div class="p-3.5 rounded-xl bg-slate-900/75 border border-slate-800">
                    <span class="text-[11px] text-slate-400 block">Baterai & Daya</span>
                    <strong class="text-slate-100 mt-0.5 block">${hw.battery}</strong>
                </div>
                <div class="p-3.5 rounded-xl bg-slate-900/75 border border-slate-800">
                    <span class="text-[11px] text-slate-400 block">Bobot & Dimensi</span>
                    <strong class="text-slate-100 mt-0.5 block">${hw.weight}</strong>
                </div>
                <div class="p-3.5 rounded-xl bg-slate-900/75 border border-slate-800">
                    <span class="text-[11px] text-slate-400 block">Slot Upgrade</span>
                    <strong class="text-slate-100 mt-0.5 block">${hw.upgrade}</strong>
                </div>
            </div>

            <div class="p-3.5 rounded-xl bg-slate-900/75 border border-slate-800 text-[13px] space-y-1.5">
                <div><span class="text-cyan-300 font-semibold">Fitur Unggulan:</span> <span class="text-slate-200">${hw.features}</span></div>
                <div><span class="text-emerald-300 font-semibold">Catatan Teknis:</span> <span class="text-slate-300">${hw.notes}</span></div>
            </div>

            <div class="pt-3 border-t border-white/20 flex flex-wrap items-center justify-between gap-3">
                <div>
                    <span class="text-xs text-slate-400 block">Harga Pasar</span>
                    <span class="font-mono font-extrabold text-xl text-white">${formatRupiah(hw.price)}</span>
                </div>
                <div class="flex items-center gap-2.5">
                    <button onclick="closeCatalogDetailModal(); quickCompare('${hw.type}', '${hw.id}')" class="px-4 py-2.5 rounded-xl bg-cyan-400 hover:bg-cyan-300 text-slate-950 font-bold text-[13px] transition-all">
                        Bandingkan Perangkat
                    </button>
                    <button onclick="closeCatalogDetailModal(); addCatalogToInventory(${hw.rawId})" class="px-4 py-2.5 rounded-xl bg-white/15 hover:bg-emerald-500/30 text-slate-100 hover:text-emerald-300 font-semibold text-[13px] border border-white/25 transition-all">
                        + Inventaris
                    </button>
                </div>
            </div>
        </div>
    `;

    animateModalOpen(modal);
    if (window.lucide) lucide.createIcons();
}

function closeCatalogDetailModal() {
    animateModalClose(document.getElementById("catalog-detail-modal"));
}

function renderCatalog(searchQuery = "") {
    ensureCatalogSortControl();
    const grid = document.getElementById("catalog-grid");
    const q = searchQuery.toLowerCase().trim();

    let filtered = catalogDB.filter((item) => {
        const matchCat = currentCatalogFilter === "ALL" || item.type === currentCatalogFilter;
        const matchTier = currentTierFilter === "ALL" || item.tier === currentTierFilter;
        const matchSearch =
            !q ||
            item.name.toLowerCase().includes(q) ||
            item.type.toLowerCase().includes(q) ||
            item.brand.toLowerCase().includes(q) ||
            item.tier.toLowerCase().includes(q) ||
            item.specs.toLowerCase().includes(q);
        return matchCat && matchTier && matchSearch;
    });

    if (currentCatalogSort === "PRICE_ASC") {
        filtered = [...filtered].sort((a, b) => a.price - b.price);
    } else if (currentCatalogSort === "PRICE_DESC") {
        filtered = [...filtered].sort((a, b) => b.price - a.price);
    } else if (currentCatalogSort === "PERF_DESC") {
        filtered = [...filtered].sort((a, b) => b.overallScore - a.overallScore);
    } else if (currentCatalogSort === "VALUE_DESC") {
        filtered = [...filtered].sort((a, b) => b.priceToPerfRatio - a.priceToPerfRatio);
    }

    document.getElementById("catalog-count-label").textContent = `Menampilkan ${filtered.length} perangkat`;

    if (filtered.length === 0) {
        grid.innerHTML = `<div class="col-span-full glass-panel rounded-2xl p-10 text-center text-slate-300 text-sm spec-anim-card">Tidak ditemukan perangkat yang sesuai filter.</div>`;
        return;
    }

    grid.innerHTML = filtered.map((hw, idx) => `
        <div style="--stagger-delay: ${(idx % 3) * 60}ms" class="spec-scroll-bubble glass-panel rounded-2xl p-5 flex flex-col justify-between transition-all group">
            <div>
                <div class="flex items-center justify-between gap-2 mb-3">
                    <span class="px-2.5 py-0.5 rounded-md text-[11px] font-bold bg-white/15 text-slate-100 border border-white/25">${hw.type} • ${hw.brand}</span>
                    ${getTierBadgeHTML(hw.tier)}
                </div>

                <h4 class="text-[17px] leading-snug font-extrabold text-white group-hover:text-cyan-400 transition-colors">${hw.name}</h4>
                <div class="mt-2.5 mb-3.5 flex items-baseline justify-between gap-2 pb-3 border-b border-white/15">
                    <div>
                        <span class="text-2xl font-black font-mono text-emerald-300 tracking-tight">${hw.overallScore}<span class="text-sm font-bold text-slate-400">/100</span></span>
                        <span class="block text-[11px] text-slate-400 mt-0.5">Skor performa keseluruhan</span>
                    </div>
                    <span class="text-[11px] font-mono px-2 py-1 rounded-lg bg-cyan-500/15 text-cyan-300 border border-cyan-400/30">
                        ${hw.priceToPerfRatio} pts/Jt
                    </span>
                </div>

                <div class="space-y-2 text-[13px] bg-slate-900/75 p-3.5 rounded-xl border border-slate-800/80">
                    <div class="flex items-center justify-between gap-3">
                        <span class="text-slate-400 shrink-0">CPU</span>
                        <span class="text-slate-100 font-semibold text-right truncate" title="${hw.cpu}">${hw.cpu}</span>
                    </div>
                    <div class="flex items-center justify-between gap-3">
                        <span class="text-slate-400 shrink-0">GPU</span>
                        <span class="text-slate-100 font-semibold text-right truncate" title="${hw.gpu}">${hw.gpu}</span>
                    </div>
                    <div class="flex items-center justify-between gap-3">
                        <span class="text-slate-400 shrink-0">Memori</span>
                        <span class="text-slate-100 font-semibold text-right truncate">${hw.ram} • ${hw.storage}</span>
                    </div>
                    <div class="flex items-center justify-between gap-3">
                        <span class="text-slate-400 shrink-0">Layar</span>
                        <span class="text-slate-200 text-right truncate" title="${hw.display}">${hw.display}</span>
                    </div>
                </div>

                <div class="mt-3 grid grid-cols-2 gap-2.5 font-mono">
                    <div class="p-2.5 rounded-xl bg-slate-900/80 border border-slate-800">
                        <span class="text-[11px] font-sans text-slate-400 block">CPU Benchmark</span>
                        <span class="text-[15px] text-cyan-300 font-extrabold mt-0.5 block">${hw.c1_cpu.toLocaleString("id-ID")}</span>
                    </div>
                    <div class="p-2.5 rounded-xl bg-slate-900/80 border border-slate-800">
                        <span class="text-[11px] font-sans text-slate-400 block">GPU Benchmark</span>
                        <span class="text-[15px] text-emerald-300 font-extrabold mt-0.5 block">${hw.c2_gpu.toLocaleString("id-ID")}</span>
                    </div>
                </div>
            </div>

            <div class="mt-4 pt-3.5 border-t border-white/20 space-y-3">
                <div class="flex items-baseline justify-between gap-2">
                    <span class="text-xs text-slate-400">Harga pasar</span>
                    <span class="font-mono font-extrabold text-lg text-white">${formatRupiah(hw.price)}</span>
                </div>
                <div class="flex items-center gap-2">
                    <button onclick="openCatalogDetailModal(${hw.rawId})" class="min-h-[40px] px-3 py-2 rounded-xl bg-white/15 hover:bg-white/25 text-slate-100 font-semibold text-[13px] border border-white/25 transition-all flex items-center justify-center gap-1.5" title="Lihat Spesifikasi Lengkap">
                        <i data-lucide="eye" class="w-4 h-4"></i>
                        <span>Detail</span>
                    </button>
                    <button onclick="quickCompare('${hw.type}', '${hw.id}')" class="flex-1 min-h-[40px] px-3 py-2 rounded-xl bg-cyan-500/25 hover:bg-cyan-400 text-cyan-200 hover:text-slate-950 font-bold text-[13px] border border-cyan-400/45 transition-all flex items-center justify-center gap-1.5">
                        <span>Bandingkan</span>
                        <i data-lucide="arrow-right" class="w-4 h-4"></i>
                    </button>
                    <button onclick="addCatalogToInventory(${hw.rawId})" title="Catat ke Inventaris Aset" class="min-h-[40px] min-w-[40px] px-3 rounded-xl bg-white/15 hover:bg-emerald-500/30 text-slate-100 hover:text-emerald-300 border border-white/25 transition-colors flex items-center justify-center">
                        <i data-lucide="folder-plus" class="w-4 h-4"></i>
                    </button>
                </div>
            </div>
        </div>
    `).join("");

    observeScrollBubbles(grid);
    if (window.lucide) lucide.createIcons();
}

// ==================== MODUL 2: METODE SIMPLE ADDITIVE WEIGHTING (SAW) ====================
function switchRecCategory(cat) {
    currentRecCategory = cat;
    ["laptop", "hp", "pc"].forEach((k) => {
        const btn = document.getElementById(`rec-cat-${k}`);
        if (btn) {
            btn.className = "flex items-center gap-2 px-4 py-2 rounded-xl text-[13px] sm:text-sm font-semibold text-slate-400 hover:text-cyan-400 transition-all";
        }
    });
    const activeBtn = document.getElementById(`rec-cat-${cat.toLowerCase()}`);
    if (activeBtn) {
        activeBtn.className = "flex items-center gap-2 px-4 py-2 rounded-xl text-[13px] sm:text-sm font-semibold bg-cyan-400 text-slate-950 transition-all shadow-md shadow-cyan-500/30";
    }
    updateRecommendation();
}

function selectUseCase(useCase) {
    currentUseCase = useCase;
    customSAWWeights = null;
    document.querySelectorAll(".usecase-btn").forEach((btn) => {
        btn.className = btn.dataset.case === useCase
            ? "usecase-btn w-full p-3.5 rounded-xl border border-cyan-400/70 bg-cyan-500/20 text-left transition-all shadow-md shadow-cyan-500/15"
            : "usecase-btn w-full p-3.5 rounded-xl border border-white/20 bg-slate-900/60 text-left hover:border-cyan-400/40 transition-all";
    });
    const panel = document.getElementById("saw-custom-weights-panel");
    if (panel) panel.classList.add("hidden");
    updateRecommendation();
}

function getActiveSAWWeights() {
    if (customSAWWeights) return customSAWWeights;
    const profile = SAW_PROFILES[currentUseCase] || SAW_PROFILES.programming;
    return profile.weights;
}

function toggleCustomSAWPanel() {
    let panel = document.getElementById("saw-custom-weights-panel");
    if (!panel) return;
    panel.classList.toggle("hidden");
    if (!panel.classList.contains("hidden")) {
        const w = getActiveSAWWeights();
        ["c1", "c2", "c3", "c4", "c5"].forEach((k) => {
            const inp = document.getElementById(`saw-slider-${k}`);
            const lbl = document.getElementById(`saw-val-${k}`);
            if (inp) inp.value = Math.round(w[k] * 100);
            if (lbl) lbl.textContent = `${Math.round(w[k] * 100)}%`;
        });
    }
}

function onCustomSAWWeightChange() {
    const raw = {
        c1: Number(document.getElementById("saw-slider-c1")?.value || 20),
        c2: Number(document.getElementById("saw-slider-c2")?.value || 20),
        c3: Number(document.getElementById("saw-slider-c3")?.value || 20),
        c4: Number(document.getElementById("saw-slider-c4")?.value || 20),
        c5: Number(document.getElementById("saw-slider-c5")?.value || 20)
    };
    const sum = raw.c1 + raw.c2 + raw.c3 + raw.c4 + raw.c5 || 100;
    customSAWWeights = {
        c1: Number((raw.c1 / sum).toFixed(3)),
        c2: Number((raw.c2 / sum).toFixed(3)),
        c3: Number((raw.c3 / sum).toFixed(3)),
        c4: Number((raw.c4 / sum).toFixed(3)),
        c5: Number((raw.c5 / sum).toFixed(3))
    };

    ["c1", "c2", "c3", "c4", "c5"].forEach((k) => {
        const lbl = document.getElementById(`saw-val-${k}`);
        if (lbl) lbl.textContent = `${Math.round(customSAWWeights[k] * 100)}%`;
    });

    document.querySelectorAll(".usecase-btn").forEach((btn) => {
        btn.className = "usecase-btn w-full p-3.5 rounded-xl border border-white/20 bg-slate-900/60 text-left hover:border-cyan-400/40 transition-all";
    });

    updateRecommendation();
}

function toggleSAWNormView() {
    showSAWNormMatrix = !showSAWNormMatrix;
    updateRecommendation();
}

function compareTopSAW() {
    if (lastSAWRankedList.length < 2) {
        showToast("Minimal butuh 2 perangkat pada hasil rekomendasi untuk dibandingkan.", "warning");
        return;
    }
    const topItems = lastSAWRankedList.slice(0, Math.min(3, lastSAWRankedList.length));
    switchTab("benchmark");
    setBenchmarkCategory(currentRecCategory);
    setCompareCount(topItems.length);
    document.getElementById("select-hw-a").value = topItems[0].id;
    document.getElementById("select-hw-b").value = topItems[1].id;
    if (topItems.length === 3) {
        document.getElementById("select-hw-c").value = topItems[2].id;
    }
    renderComparison();
    showToast(`Membandingkan Top ${topItems.length} rekomendasi SAW (${currentRecCategory})!`, "info");
}

function calculateSAWRanking(candidates, weights) {
    if (candidates.length === 0) return [];

    const maxC1 = Math.max(...candidates.map((c) => c.c1_cpu));
    const maxC2 = Math.max(...candidates.map((c) => c.c2_gpu));
    const maxC3 = Math.max(...candidates.map((c) => c.c3_ram));
    const maxC4 = Math.max(...candidates.map((c) => c.c4_storage));
    const minC5 = Math.min(...candidates.map((c) => c.c5_price));

    return candidates
        .map((item) => {
            const r1 = maxC1 > 0 ? item.c1_cpu / maxC1 : 0;
            const r2 = maxC2 > 0 ? item.c2_gpu / maxC2 : 0;
            const r3 = maxC3 > 0 ? item.c3_ram / maxC3 : 0;
            const r4 = maxC4 > 0 ? item.c4_storage / maxC4 : 0;
            const r5 = item.c5_price > 0 ? minC5 / item.c5_price : 0;

            const vi =
                weights.c1 * r1 +
                weights.c2 * r2 +
                weights.c3 * r3 +
                weights.c4 * r4 +
                weights.c5 * r5;

            return {
                ...item,
                norm: {
                    r1: r1.toFixed(3),
                    r2: r2.toFixed(3),
                    r3: r3.toFixed(3),
                    r4: r4.toFixed(3),
                    r5: r5.toFixed(3)
                },
                sawScore: Number(vi.toFixed(4))
            };
        })
        .sort((a, b) => b.sawScore - a.sawScore);
}

function updateRecommendation() {
    const budgetMillion = Number(document.getElementById("budget-slider").value);
    const budgetRupiah = budgetMillion * 1000000;
    document.getElementById("budget-display").textContent = formatRupiah(budgetRupiah);

    const w = getActiveSAWWeights();
    const weightsBadge = document.getElementById("saw-weights-badge");

    if (weightsBadge && !document.getElementById("saw-custom-trigger-wrap")) {
        const triggerWrap = document.createElement("div");
        triggerWrap.id = "saw-custom-trigger-wrap";
        triggerWrap.className = "mt-2.5 space-y-2.5";
        triggerWrap.innerHTML = `
            <div class="flex items-center justify-between gap-2">
                <span class="text-[11px] text-slate-400" id="saw-mode-indicator">Mode: Preset Profil</span>
                <button type="button" onclick="toggleCustomSAWPanel()" class="px-2.5 py-1 rounded-lg text-[11px] font-semibold bg-white/10 hover:bg-cyan-500/20 text-cyan-300 border border-white/20 transition-all">
                    Atur Bobot Manual
                </button>
            </div>
            <div id="saw-custom-weights-panel" class="hidden p-3 rounded-xl bg-slate-950/90 border border-cyan-500/30 space-y-2 text-xs">
                <p class="text-[11px] text-slate-400">Geser bobot prioritas (otomatis dinormalisasi ke 100%):</p>
                <div class="space-y-1.5">
                    <div>
                        <div class="flex justify-between text-[11px]"><span class="text-cyan-300">C1 CPU (Benefit)</span><span id="saw-val-c1" class="font-mono font-bold">35%</span></div>
                        <input id="saw-slider-c1" type="range" min="5" max="70" value="35" oninput="onCustomSAWWeightChange()" class="w-full accent-cyan-400 cursor-pointer">
                    </div>
                    <div>
                        <div class="flex justify-between text-[11px]"><span class="text-emerald-300">C2 GPU (Benefit)</span><span id="saw-val-c2" class="font-mono font-bold">10%</span></div>
                        <input id="saw-slider-c2" type="range" min="5" max="70" value="10" oninput="onCustomSAWWeightChange()" class="w-full accent-emerald-400 cursor-pointer">
                    </div>
                    <div>
                        <div class="flex justify-between text-[11px]"><span class="text-purple-300">C3 RAM (Benefit)</span><span id="saw-val-c3" class="font-mono font-bold">25%</span></div>
                        <input id="saw-slider-c3" type="range" min="5" max="70" value="25" oninput="onCustomSAWWeightChange()" class="w-full accent-purple-400 cursor-pointer">
                    </div>
                    <div>
                        <div class="flex justify-between text-[11px]"><span class="text-amber-300">C4 Storage (Benefit)</span><span id="saw-val-c4" class="font-mono font-bold">15%</span></div>
                        <input id="saw-slider-c4" type="range" min="5" max="70" value="15" oninput="onCustomSAWWeightChange()" class="w-full accent-amber-400 cursor-pointer">
                    </div>
                    <div>
                        <div class="flex justify-between text-[11px]"><span class="text-rose-300">C5 Harga (Cost)</span><span id="saw-val-c5" class="font-mono font-bold">15%</span></div>
                        <input id="saw-slider-c5" type="range" min="5" max="70" value="15" oninput="onCustomSAWWeightChange()" class="w-full accent-rose-400 cursor-pointer">
                    </div>
                </div>
            </div>
        `;
        weightsBadge.insertAdjacentElement("afterend", triggerWrap);
    }

    const modeIndicator = document.getElementById("saw-mode-indicator");
    if (modeIndicator) {
        const profileLabel = (SAW_PROFILES[currentUseCase] || SAW_PROFILES.programming).label;
        modeIndicator.textContent = customSAWWeights ? "Mode: Bobot Kustom Manual" : `Mode: ${profileLabel}`;
    }

    weightsBadge.innerHTML = `
        <div class="p-1.5 rounded bg-slate-950 border border-slate-800"><span class="text-slate-400 block">C1 CPU</span><strong class="text-cyan-400">${Math.round(w.c1 * 100)}%</strong></div>
        <div class="p-1.5 rounded bg-slate-950 border border-slate-800"><span class="text-slate-400 block">C2 GPU</span><strong class="text-emerald-400">${Math.round(w.c2 * 100)}%</strong></div>
        <div class="p-1.5 rounded bg-slate-950 border border-slate-800"><span class="text-slate-400 block">C3 RAM</span><strong class="text-purple-400">${Math.round(w.c3 * 100)}%</strong></div>
        <div class="p-1.5 rounded bg-slate-950 border border-slate-800"><span class="text-slate-400 block">C4 ROM</span><strong class="text-amber-400">${Math.round(w.c4 * 100)}%</strong></div>
        <div class="p-1.5 rounded bg-slate-950 border border-slate-800"><span class="text-slate-400 block">C5 Harga</span><strong class="text-rose-400">${Math.round(w.c5 * 100)}%</strong></div>
    `;

    const categoryItems = catalogDB.filter((item) => item.type === currentRecCategory);
    if (categoryItems.length === 0) return;

    let candidates = categoryItems.filter((l) => l.price <= budgetRupiah);
    let outOfBudgetNote = "";
    if (candidates.length === 0) {
        candidates = [...categoryItems].sort((a, b) => a.price - b.price).slice(0, 5);
        outOfBudgetNote = `<span class="text-xs text-amber-400 block mt-1">* Menampilkan 5 opsi ${currentRecCategory} terdekat karena anggaran di bawah harga minimum katalog.</span>`;
    }

    const rankedList = calculateSAWRanking(candidates, w);
    lastSAWRankedList = rankedList;
    const bestMatch = rankedList[0];

    const mainCard = document.getElementById("rec-main-card");
    mainCard.classList.add("spec-scroll-bubble");
    mainCard.classList.remove("spec-bubble-visible");
    mainCard.innerHTML = `
        <div class="flex flex-wrap items-start justify-between gap-3 pb-4 border-b border-white/20">
            <div>
                <div class="flex items-center gap-2 flex-wrap mb-1.5">
                    <span class="px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-emerald-500/25 text-emerald-300 border border-emerald-400/45">PERINGKAT #1 SAW (V<sub>1</sub> = ${bestMatch.sawScore})</span>
                    <span class="px-2 py-0.5 rounded-md text-[11px] font-bold bg-white/15 text-slate-100 border border-white/25">${bestMatch.type}</span>
                    ${getTierBadgeHTML(bestMatch.tier)}
                </div>
                <h3 class="text-xl sm:text-2xl font-extrabold text-white">${bestMatch.name}</h3>
                ${outOfBudgetNote}
            </div>
            <div class="text-left sm:text-right">
                <span class="text-xs text-slate-400 block">Harga Pasar (C5)</span>
                <span class="text-xl sm:text-2xl font-extrabold font-mono text-cyan-300">${formatRupiah(bestMatch.price)}</span>
            </div>
        </div>
        <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
            <div style="--stagger-delay: 40ms" class="spec-scroll-bubble p-3.5 rounded-xl bg-slate-900/90 border border-slate-800"><span class="text-[11px] uppercase text-cyan-400 font-semibold">C1 • Prosesor &amp; Skor</span><p class="font-bold text-white text-[13px] sm:text-sm mt-1">${bestMatch.cpu}</p><span class="text-xs font-mono text-slate-300">Benchmark: ${bestMatch.c1_cpu.toLocaleString("id-ID")} (r₁=${bestMatch.norm.r1})</span></div>
            <div style="--stagger-delay: 100ms" class="spec-scroll-bubble p-3.5 rounded-xl bg-slate-900/90 border border-slate-800"><span class="text-[11px] uppercase text-emerald-400 font-semibold">C2 • Kartu Grafis &amp; Skor</span><p class="font-bold text-white text-[13px] sm:text-sm mt-1">${bestMatch.gpu}</p><span class="text-xs font-mono text-slate-300">Benchmark: ${bestMatch.c2_gpu.toLocaleString("id-ID")} (r₂=${bestMatch.norm.r2})</span></div>
            <div style="--stagger-delay: 160ms" class="spec-scroll-bubble p-3.5 rounded-xl bg-slate-900/90 border border-slate-800"><span class="text-[11px] uppercase text-purple-400 font-semibold">C3 &amp; C4 • Memori &amp; Storage</span><p class="font-bold text-white text-[13px] sm:text-sm mt-1">${bestMatch.ram} • ${bestMatch.storage}</p><span class="text-xs font-mono text-slate-300">r₃=${bestMatch.norm.r3} • r₄=${bestMatch.norm.r4}</span></div>
        </div>
        <div class="pt-4 border-t border-white/20 flex flex-wrap items-center justify-between gap-3">
            <div class="text-[13px] text-slate-200">Rasio Price-to-Performance: <span class="font-mono font-bold text-emerald-300 text-sm">${bestMatch.priceToPerfRatio} pts/Jt</span></div>
            <div class="flex flex-wrap items-center gap-2.5">
                <button onclick="openCatalogDetailModal(${bestMatch.rawId})" class="flex items-center gap-2 px-3.5 py-2.5 rounded-xl text-[13px] font-semibold bg-white/10 hover:bg-white/20 text-slate-100 border border-white/20">Detail Spesifikasi</button>
                <button onclick="compareTopSAW()" class="flex items-center gap-2 px-4 py-2.5 rounded-xl text-[13px] font-semibold bg-white/15 hover:bg-white/25 text-cyan-300 border border-cyan-400/40">Bandingkan Top 3 SAW</button>
                <button onclick="addCatalogToInventory(${bestMatch.rawId})" class="flex items-center gap-2 bg-gradient-to-r from-cyan-400 to-emerald-400 text-slate-950 font-bold text-[13px] px-5 py-2.5 rounded-xl shadow-lg shadow-cyan-500/25">Catat ke Inventaris</button>
            </div>
        </div>
    `;
    observeScrollBubbles(mainCard.parentElement);

    const rankingTableContainer = document.getElementById("saw-ranking-table");
    rankingTableContainer.innerHTML = `
        <div class="flex flex-wrap items-center justify-between gap-2 mb-3">
            <span class="text-xs text-slate-300">
                Menampilkan <strong>${Math.min(8, rankedList.length)}</strong> dari ${rankedList.length} kandidat •
                Mode: <strong class="text-cyan-300">${showSAWNormMatrix ? "Matriks Normalisasi (r₁–r₅)" : "Nilai Kriteria Asli (Xᵢⱼ)"}</strong>
            </span>
            <div class="flex flex-wrap items-center gap-2">
                <button type="button" onclick="toggleSAWNormView()" class="px-3 py-1.5 rounded-xl text-xs font-semibold bg-white/15 hover:bg-cyan-500/25 text-cyan-200 border border-cyan-400/35 transition-all">
                    ${showSAWNormMatrix ? "Lihat Nilai Asli (Xᵢⱼ)" : "Lihat Matriks Normalisasi (Rᵢⱼ)"}
                </button>
                <button type="button" onclick="exportSAWToCSV()" class="flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold bg-emerald-500/20 hover:bg-emerald-500/30 text-emerald-300 border border-emerald-400/40 transition-all" title="Unduh CSV">
                    <i data-lucide="file-spreadsheet" class="w-3.5 h-3.5"></i>
                    <span>CSV</span>
                </button>
                <button type="button" onclick="exportSAWToPDF()" class="flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold bg-cyan-500/20 hover:bg-cyan-500/30 text-cyan-300 border border-cyan-400/40 transition-all" title="Cetak / Simpan PDF">
                    <i data-lucide="printer" class="w-3.5 h-3.5"></i>
                    <span>PDF</span>
                </button>
            </div>
        </div>
        <table class="w-full text-left border-collapse text-[13px]">
            <thead>
                <tr class="bg-slate-900 border-b border-white/20 text-slate-200">
                    <th class="py-2.5 px-3">Rank</th>
                    <th class="py-2.5 px-3">Model Perangkat</th>
                    <th class="py-2.5 px-3">Segmen</th>
                    <th class="py-2.5 px-3 font-mono">${showSAWNormMatrix ? "r₁ (CPU)" : "C1 (CPU)"}</th>
                    <th class="py-2.5 px-3 font-mono">${showSAWNormMatrix ? "r₂ (GPU)" : "C2 (GPU)"}</th>
                    <th class="py-2.5 px-3 font-mono">${showSAWNormMatrix ? "r₃ / r₄" : "C3 / C4"}</th>
                    <th class="py-2.5 px-3 font-mono">${showSAWNormMatrix ? "r₅ (Cost)" : "C5 (Harga)"}</th>
                    <th class="py-2.5 px-3 font-mono text-emerald-300">Skor V<sub>i</sub></th>
                    <th class="py-2.5 px-3 text-right">Aksi</th>
                </tr>
            </thead>
            <tbody class="divide-y divide-white/15">
                ${rankedList.slice(0, 8).map((item, idx) => `
                    <tr style="--stagger-delay: ${idx * 45}ms" class="spec-scroll-bubble hover:bg-white/10 transition-colors ${idx === 0 ? "bg-cyan-400/15" : ""}">
                        <td class="py-2.5 px-3 font-mono font-bold ${idx === 0 ? "text-cyan-300" : "text-slate-400"}">#${idx + 1}</td>
                        <td class="py-2.5 px-3 font-semibold text-white">${item.name}</td>
                        <td class="py-2.5 px-3">${getTierBadgeHTML(item.tier)}</td>
                        <td class="py-2.5 px-3 font-mono text-slate-200">${showSAWNormMatrix ? item.norm.r1 : item.c1_cpu.toLocaleString("id-ID")}</td>
                        <td class="py-2.5 px-3 font-mono text-slate-200">${showSAWNormMatrix ? item.norm.r2 : item.c2_gpu.toLocaleString("id-ID")}</td>
                        <td class="py-2.5 px-3 font-mono text-slate-200">${showSAWNormMatrix ? `${item.norm.r3} / ${item.norm.r4}` : `${item.c3_ram}G/${item.c4_storage}G`}</td>
                        <td class="py-2.5 px-3 font-mono text-slate-200">${showSAWNormMatrix ? item.norm.r5 : formatRupiah(item.c5_price)}</td>
                        <td class="py-2.5 px-3 font-mono font-bold text-emerald-300">${item.sawScore}</td>
                        <td class="py-2.5 px-3 text-right">
                            <button onclick="quickCompare('${item.type}', '${item.id}')" class="px-3 py-1.5 rounded-lg bg-white/15 hover:bg-cyan-400 hover:text-slate-950 text-cyan-300 text-xs font-semibold transition-colors">Bandingkan</button>
                        </td>
                    </tr>
                `).join("")}
            </tbody>
        </table>
    `;
    observeScrollBubbles(rankingTableContainer);
    if (window.lucide) lucide.createIcons();
}

// ==================== MODUL 3: KOMPARASI PERANGKAT (LAPTOP, HP, PC) ====================
function detectInventoryCategory(inv) {
    const text = `${inv.nama_perangkat || ""} ${inv.catatan_aset || ""} ${inv.prosesor_chipset || ""}`.toLowerCase();
    if (/\b(hp|smartphone|iphone|galaxy s|galaxy a|redmi|poco|xiaomi|realme|oppo|vivo|infinix|tecno|rog phone|iqoo|pixel)\b/.test(text)) {
        return "HP";
    }
    if (/\b(pc|desktop|workstation|tower|mini pc|imac|mac mini|mac studio|ryzen 9 7950|i9-14900k|i7-14700k|i5-14400f)\b/.test(text)) {
        return "PC";
    }
    return "Laptop";
}

function quickCompare(type, id) {
    switchTab("benchmark");
    setBenchmarkCategory(type || "Laptop");
    document.getElementById("select-hw-a").value = id;
    renderComparison();
    showToast("Perangkat ditambahkan ke panel komparasi!", "info");
}

function setCompareCount(count) {
    currentCompareCount = count;
    document.getElementById("btn-comp-2").className = count === 2 ? "px-3 py-1.5 rounded-lg text-[13px] font-semibold bg-cyan-400 text-slate-950" : "px-3 py-1.5 rounded-lg text-[13px] font-semibold text-slate-400";
    document.getElementById("btn-comp-3").className = count === 3 ? "px-3 py-1.5 rounded-lg text-[13px] font-semibold bg-cyan-400 text-slate-950" : "px-3 py-1.5 rounded-lg text-[13px] font-semibold text-slate-400";
    document.getElementById("comp-selectors-grid").className = count === 2 ? "grid grid-cols-1 md:grid-cols-2 gap-4 items-end" : "grid grid-cols-1 md:grid-cols-3 gap-4 items-end";
    const selC = document.getElementById("selector-c-wrapper");
    selC.classList.toggle("hidden", count === 2);
    if (count === 3) replayAnimation(selC, "spec-anim-card");
    renderComparison();
}

function setBenchmarkCategory(cat) {
    currentBenchCat = cat;
    ["laptop", "hp", "pc"].forEach((k) => {
        const btn = document.getElementById(`bench-cat-${k}`);
        if (btn) btn.className = "px-3.5 py-2 rounded-xl text-[13px] font-semibold bg-white/10 text-slate-200 hover:bg-white/20 border border-white/20";
    });
    const activeBtn = document.getElementById(`bench-cat-${cat.toLowerCase()}`);
    if (activeBtn) activeBtn.className = "px-3.5 py-2 rounded-xl text-[13px] font-semibold bg-cyan-400 text-slate-950 shadow-md shadow-cyan-500/30";
    populateComparisonDropdowns(true);
}

function getMergedComparableItems(cat) {
    const catItems = catalogDB.filter((item) => item.type === cat).map((item) => ({ ...item, source: "Katalog" }));

    const invItems = inventoryDB
        .filter((inv) => detectInventoryCategory(inv) === cat)
        .map((inv) => {
            const perf = Number(inv.skor_performa) || 65;
            const eff = Number(inv.skor_efisiensi) || 80;
            const price = Number(inv.harga_beli_idr) || 10000000;
            const ramGb = Number(inv.ram_gb) || 8;
            const storageGb = Number(inv.storage_gb) || 512;
            const hasDiscreteGPU = /(RTX|GTX|RX\s*\d|RADEON\s*PRO|ARC\s*A|ADRENO\s*7|IMMORTALIS)/i.test(inv.gpu_grafis || "");
            const priceInMillion = Math.max(1, price / 1000000);
            const priceToPerfRatio = Number(((perf / priceInMillion) * 10).toFixed(2));

            return {
                id: `inv-${inv.id}`,
                name: inv.nama_perangkat,
                brand: "Aset Inventaris",
                type: cat,
                tier: perf >= 85 ? "High-End" : perf >= 65 ? "Mid-Range" : "Low-End",
                cpu: inv.prosesor_chipset,
                gpu: inv.gpu_grafis,
                ram: `${ramGb}GB RAM`,
                ramGb,
                storage: `${storageGb}GB ${inv.tipe_storage || (cat === "HP" ? "UFS" : "NVMe SSD")}`,
                storageGb,
                display: inv.layar_display || '14" FHD',
                cooling: inv.sistem_pendingin || "Standard Cooling",
                price,
                c1_cpu: Math.round(perf * 235 + ramGb * 45),
                c2_gpu: hasDiscreteGPU ? Math.round(perf * 135 + 1200) : Math.round(perf * 42 + 450),
                c3_ram: ramGb,
                c4_storage: storageGb,
                overallScore: perf,
                singleCore: Math.min(99, perf + 3),
                multiCore: perf,
                gaming: hasDiscreteGPU ? Math.min(99, perf + 2) : Math.max(30, perf - 8),
                efficiency: eff,
                priceToPerfRatio,
                valueScore: Math.min(98, Math.max(45, Math.round(priceToPerfRatio * 1.15 + 32))),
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

    const optionsHTML = items.map((i) => `<option value="${i.id}">[${i.source} • ${i.tier}] ${i.name} — ${formatRupiah(i.price)}</option>`).join("");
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
    const bestRatio = [...activeDevices].sort((a, b) => b.priceToPerfRatio - a.priceToPerfRatio)[0];
    const highestGPU = [...activeDevices].sort((a, b) => b.c2_gpu - a.c2_gpu)[0];

    const perfDiffAB = hwA.overallScore - hwB.overallScore;
    const priceDiffAB = Math.abs(hwA.price - hwB.price);
    const fasterName = perfDiffAB >= 0 ? hwA.name : hwB.name;
    const cheaperName = hwA.price <= hwB.price ? hwA.name : hwB.name;

    const winnerSummary = document.getElementById("comp-winner-summary");
    winnerSummary.innerHTML = `
        <div style="--stagger-delay: 0ms" class="spec-scroll-bubble p-3.5 rounded-xl bg-cyan-500/20 border border-cyan-400/45"><span class="text-[11px] uppercase text-cyan-300 font-bold">Benchmark Tertinggi</span><p class="text-[15px] font-bold text-white mt-0.5">${highestPerf.name}</p><span class="text-xs text-slate-200 font-mono">Skor ${highestPerf.overallScore}/100</span></div>
        <div style="--stagger-delay: 60ms" class="spec-scroll-bubble p-3.5 rounded-xl bg-emerald-500/20 border border-emerald-400/45"><span class="text-[11px] uppercase text-emerald-300 font-bold">Price-to-Performance Terbaik</span><p class="text-[15px] font-bold text-white mt-0.5">${bestRatio.name}</p><span class="text-xs text-slate-200 font-mono">${bestRatio.priceToPerfRatio} pts / Juta Rp</span></div>
        <div style="--stagger-delay: 120ms" class="spec-scroll-bubble p-3.5 rounded-xl bg-purple-500/20 border border-purple-400/45"><span class="text-[11px] uppercase text-purple-300 font-bold">Komputasi GPU Tertinggi</span><p class="text-[15px] font-bold text-white mt-0.5">${highestGPU.name}</p><span class="text-xs text-slate-200 font-mono">${highestGPU.c2_gpu.toLocaleString("id-ID")} pts</span></div>
        <div class="col-span-full p-3 rounded-xl bg-slate-900/75 border border-white/15 flex flex-wrap items-center justify-between gap-2 text-xs text-slate-200">
            <span><strong>Analisis Selisih A vs B:</strong> <span class="text-cyan-300 font-semibold">${fasterName}</span> unggul <strong class="font-mono">${Math.abs(perfDiffAB)} poin</strong> pada skor performa keseluruhan.</span>
            <span><strong class="text-emerald-300">${cheaperName}</strong> lebih hemat <strong class="font-mono">${formatRupiah(priceDiffAB)}</strong>.</span>
        </div>
    `;
    observeScrollBubbles(winnerSummary);

    const isLight = document.body.classList.contains("specmatch-light");
    const gridStroke = isLight ? "rgba(15, 23, 42, 0.14)" : "rgba(255, 255, 255, 0.16)";
    const labelColor = isLight ? "#1e293b" : "#e2e8f0";

    const ctx = document.getElementById("comparisonRadarChart").getContext("2d");
    if (radarChartInstance) radarChartInstance.destroy();
    const datasets = [
        { label: hwA.name, data: [hwA.singleCore, hwA.multiCore, hwA.gaming, hwA.efficiency, hwA.valueScore], backgroundColor: "rgba(6, 182, 212, 0.24)", borderColor: "#0284c7", borderWidth: 2 },
        { label: hwB.name, data: [hwB.singleCore, hwB.multiCore, hwB.gaming, hwB.efficiency, hwB.valueScore], backgroundColor: "rgba(16, 185, 129, 0.24)", borderColor: "#059669", borderWidth: 2 }
    ];
    if (hwC) datasets.push({ label: hwC.name, data: [hwC.singleCore, hwC.multiCore, hwC.gaming, hwC.efficiency, hwC.valueScore], backgroundColor: "rgba(168, 85, 247, 0.24)", borderColor: "#7c3aed", borderWidth: 2 });

    radarChartInstance = new Chart(ctx, {
        type: "radar",
        data: { labels: ["Single-Core CPU", "Multi-Core CPU", "Benchmark GPU", "Efisiensi Daya", "Price-to-Perf"], datasets },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            animation: { duration: 350, easing: "easeOutQuart" },
            scales: { r: { min: 0, max: 100, ticks: { display: false }, grid: { color: gridStroke }, angleLines: { color: gridStroke }, pointLabels: { color: labelColor } } },
            plugins: { legend: { position: "bottom", labels: { color: labelColor } } }
        }
    });

    const metricDefs = [
        { key: "singleCore", label: "Indeks CPU Single-Core" },
        { key: "multiCore", label: "Indeks CPU Multi-Core" },
        { key: "gaming", label: "Indeks Komputasi GPU" },
        { key: "efficiency", label: "Efisiensi Termal & Daya" },
        { key: "valueScore", label: "Rasio Price-to-Performance" }
    ];
    const barsContainer = document.getElementById("comparison-bars-container");
    barsContainer.innerHTML = metricDefs.map((m, idx) => `
        <div style="--stagger-delay: ${idx * 50}ms" class="spec-scroll-bubble p-3 rounded-xl bg-slate-900/70 border border-slate-800/80 space-y-1.5">
            <div class="flex justify-between text-[13px]"><span class="text-slate-200 font-semibold">${m.label}</span><span class="font-mono"><span class="text-cyan-300">A:${hwA[m.key]}</span> <span class="text-emerald-300">B:${hwB[m.key]}</span>${hwC ? ` <span class="text-purple-300">C:${hwC[m.key]}</span>` : ""}</span></div>
            <div class="w-full bg-white/10 h-2 rounded-full overflow-hidden"><div class="bg-cyan-400 h-full rounded-full transition-all duration-400" style="width:${hwA[m.key]}%"></div></div>
            <div class="w-full bg-white/10 h-2 rounded-full overflow-hidden"><div class="bg-emerald-400 h-full rounded-full transition-all duration-400" style="width:${hwB[m.key]}%"></div></div>
            ${hwC ? `<div class="w-full bg-white/10 h-2 rounded-full overflow-hidden"><div class="bg-purple-400 h-full rounded-full transition-all duration-400" style="width:${hwC[m.key]}%"></div></div>` : ""}
        </div>
    `).join("");
    observeScrollBubbles(barsContainer);

    const maxCpu = Math.max(...activeDevices.map((d) => d.c1_cpu));
    const maxGpu = Math.max(...activeDevices.map((d) => d.c2_gpu));
    const maxMem = Math.max(...activeDevices.map((d) => (d.ramGb || 0) * 1000 + (d.storageGb || 0)));
    const minPrice = Math.min(...activeDevices.map((d) => d.price));
    const maxRatio = Math.max(...activeDevices.map((d) => d.priceToPerfRatio));

    const winBadge = (label = "Terbaik") =>
        `<span class="ml-1.5 inline-block px-1.5 py-0.5 rounded text-[10px] font-bold bg-emerald-500/20 text-emerald-300 border border-emerald-400/40 align-middle">${label}</span>`;

    const specRows = [
        { label: "Segmen Kelas", getVal: (d) => getTierBadgeHTML(d.tier) },
        { label: "Prosesor / Chipset (CPU)", getVal: (d) => d.cpu },
        {
            label: "Skor Benchmark CPU (C1)",
            getVal: (d) => `<span class="font-mono text-cyan-300 font-semibold">${d.c1_cpu.toLocaleString("id-ID")} pts</span>${d.c1_cpu === maxCpu ? winBadge() : ""}`
        },
        { label: "Kartu Grafis (GPU)", getVal: (d) => d.gpu },
        {
            label: "Skor Benchmark GPU (C2)",
            getVal: (d) => `<span class="font-mono text-emerald-300 font-semibold">${d.c2_gpu.toLocaleString("id-ID")} pts</span>${d.c2_gpu === maxGpu ? winBadge() : ""}`
        },
        {
            label: "Kapasitas RAM & Storage",
            getVal: (d) => {
                const score = (d.ramGb || 0) * 1000 + (d.storageGb || 0);
                return `${d.ram} • ${d.storage}${score === maxMem ? winBadge("Kapasitas Maks") : ""}`;
            }
        },
        { label: "Layar / Display", getVal: (d) => d.display || "-" },
        {
            label: "Harga Perangkat (C5)",
            getVal: (d) => `<strong class="text-white font-mono">${formatRupiah(d.price)}</strong>${d.price === minPrice ? winBadge("Termurah") : ""}`
        },
        {
            label: "Rasio Price-to-Performance",
            getVal: (d) => `<strong class="text-emerald-300 font-mono">${d.priceToPerfRatio} pts / Juta Rp</strong>${d.priceToPerfRatio === maxRatio ? winBadge("Paling Worth It") : ""}`
        }
    ];
    const specTableContainer = document.getElementById("comparison-spec-table");
    specTableContainer.innerHTML = `
        <div class="flex items-center justify-between gap-2 mb-3">
            <span class="text-xs text-slate-300">Matriks Komparasi Teknis (${activeDevices.length} Perangkat)</span>
            <button type="button" onclick="exportComparisonToPDF()" class="flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold bg-cyan-500/20 hover:bg-cyan-500/30 text-cyan-300 border border-cyan-400/40 transition-all">
                <i data-lucide="printer" class="w-3.5 h-3.5"></i>
                <span>Cetak / PDF Komparasi</span>
            </button>
        </div>
        <table class="w-full text-left border-collapse text-[13px]">
            <thead><tr class="bg-slate-900 border-b border-white/20"><th class="py-3 px-4 text-slate-200">Parameter Kriteria</th><th class="py-3 px-4 text-cyan-300">${hwA.name}</th><th class="py-3 px-4 text-emerald-300">${hwB.name}</th>${hwC ? `<th class="py-3 px-4 text-purple-300">${hwC.name}</th>` : ""}</tr></thead>
            <tbody class="divide-y divide-white/15">${specRows.map((r, idx) => `<tr style="--stagger-delay: ${idx * 40}ms" class="spec-scroll-bubble hover:bg-white/10 transition-colors"><td class="py-2.5 px-4 text-slate-200 bg-white/5">${r.label}</td><td class="py-2.5 px-4 text-slate-100">${r.getVal(hwA)}</td><td class="py-2.5 px-4 text-slate-100">${r.getVal(hwB)}</td>${hwC ? `<td class="py-2.5 px-4 text-slate-100">${r.getVal(hwC)}</td>` : ""}</tr>`).join("")}</tbody>
        </table>
    `;
    observeScrollBubbles(specTableContainer);
    if (window.lucide) lucide.createIcons();
}

// ==================== MODUL 4: MANAJEMEN INVENTARIS ASET ====================
function ensureInventoryExportControls() {
    if (document.getElementById("inv-export-controls")) return;
    const statusFilterEl = document.getElementById("filter-inv-status");
    const targetParent = statusFilterEl ? statusFilterEl.parentElement : null;
    if (!targetParent) return;

    const wrap = document.createElement("div");
    wrap.id = "inv-export-controls";
    wrap.className = "flex items-center gap-2";
    wrap.innerHTML = `
        <button type="button" onclick="exportInventoryToCSV()" class="flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-semibold bg-emerald-500/20 hover:bg-emerald-500/30 text-emerald-300 border border-emerald-400/40 transition-all" title="Unduh CSV Inventaris">
            <i data-lucide="file-spreadsheet" class="w-4 h-4"></i>
            <span>CSV</span>
        </button>
        <button type="button" onclick="exportInventoryToPDF()" class="flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-semibold bg-cyan-500/20 hover:bg-cyan-500/30 text-cyan-300 border border-cyan-400/40 transition-all" title="Cetak / Simpan PDF Inventaris">
            <i data-lucide="printer" class="w-4 h-4"></i>
            <span>PDF</span>
        </button>
    `;
    targetParent.appendChild(wrap);
}

async function addCatalogToInventory(rawId) {
    if (!requireAdminAccess()) return;
    const hw = catalogDB.find((item) => item.rawId === rawId);
    if (!hw) return;

    const payload = {
        kode_aset: `INV-AST-${String(inventoryDB.length + 1).padStart(3, "0")}`,
        nama_perangkat: hw.name,
        pemilik_divisi: "Gudang Lab Informatika",
        kondisi: "Tersedia",
        prosesor_chipset: hw.cpu,
        gpu_grafis: hw.gpu,
        ram_gb: hw.ramGb,
        storage_gb: hw.storageGb,
        tipe_storage: hw.type === "HP" ? "UFS Storage" : "NVMe SSD",
        layar_display: hw.display,
        sistem_pendingin: "Pengadaan 2026 • Kondisi Baru",
        baterai_daya: hw.battery,
        harga_beli_idr: hw.price,
        skor_performa: hw.overallScore,
        skor_efisiensi: hw.efficiency,
        catatan_aset: `Tercatat dari katalog ${hw.type} (${hw.tier})`
    };

    try {
        const res = await fetch("/api/inventaris", {
            method: "POST",
            headers: getAuthHeaders({ "Content-Type": "application/json" }),
            body: JSON.stringify(payload)
        });
        const json = await res.json();
        if (json.success) {
            await fetchInventory();
            updateDashboardStats(false);
            renderInventoryTable();
            populateComparisonDropdowns(false);
            showToast(`Aset "${hw.name}" berhasil dicatat!`);
        } else {
            showToast("Gagal: " + (json.error || json.message), "warning");
        }
    } catch {
        showToast("Gagal menyimpan data ke server.", "warning");
    }
}

function toggleInventoryCompare(invId, checkboxEl) {
    const idx = selectedInventoryIds.indexOf(invId);
    if (idx > -1) selectedInventoryIds.splice(idx, 1);
    else {
        if (selectedInventoryIds.length >= 3) {
            checkboxEl.checked = false;
            showToast("Maksimal 3 perangkat dapat dipilih!", "warning");
            return;
        }
        selectedInventoryIds.push(invId);
    }
    updateInventoryCompareBar();
}

function updateInventoryCompareBar() {
    const bar = document.getElementById("inv-compare-bar");
    if (!bar) return;
    if (selectedInventoryIds.length === 0) {
        bar.classList.add("hidden");
        bar.classList.remove("flex");
        return;
    }
    bar.classList.remove("hidden");
    bar.classList.add("flex");
    replayAnimation(bar, "spec-anim-card");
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
        showToast("Centang minimal 2 perangkat untuk dibandingkan!", "warning");
        return;
    }
    const firstItem = inventoryDB.find((i) => i.id === selectedInventoryIds[0]);
    const targetCat = firstItem ? detectInventoryCategory(firstItem) : "Laptop";

    switchTab("benchmark");
    setBenchmarkCategory(targetCat);
    setCompareCount(selectedInventoryIds.length);
    document.getElementById("select-hw-a").value = `inv-${selectedInventoryIds[0]}`;
    document.getElementById("select-hw-b").value = `inv-${selectedInventoryIds[1]}`;
    if (selectedInventoryIds.length === 3) document.getElementById("select-hw-c").value = `inv-${selectedInventoryIds[2]}`;
    renderComparison();
}

function renderInventoryTable(globalQuery = null) {
    ensureInventoryExportControls();
    const statusFilter = document.getElementById("filter-inv-status").value;
    const invSearchInput = document.getElementById("inv-search-input");
    const searchQuery = globalQuery !== null ? globalQuery : invSearchInput ? invSearchInput.value : "";
    const tbody = document.getElementById("inventory-tbody");
    if (!tbody) return;

    const filtered = inventoryDB.filter((item) => {
        const normalizedSt = normalizeAssetStatus(item.kondisi);
        const matchStatus = statusFilter === "ALL" || normalizedSt === statusFilter;
        const q = searchQuery.toLowerCase();
        return matchStatus && (
            item.nama_perangkat.toLowerCase().includes(q) ||
            item.kode_aset.toLowerCase().includes(q) ||
            (item.pemilik_divisi || "").toLowerCase().includes(q)
        );
    });

    if (filtered.length === 0) {
        tbody.innerHTML = `<tr><td colspan="8" class="py-8 text-center text-slate-300 text-sm">Tidak ada data inventaris aset yang sesuai.</td></tr>`;
        if (window.lucide) lucide.createIcons();
        return;
    }

    tbody.innerHTML = filtered.map((item, idx) => {
        const isChecked = selectedInventoryIds.includes(item.id);
        const perf = Number(item.skor_performa || 70);
        const seg = perf >= 85 ? "High-End" : perf >= 65 ? "Mid-Range" : "Low-End";
        const cat = detectInventoryCategory(item);
        return `
            <tr style="--stagger-delay: ${(idx % 8) * 40}ms" class="spec-scroll-bubble hover:bg-white/10 transition-colors ${isChecked ? "bg-cyan-400/15" : ""}">
                <td class="py-3 px-3 text-center"><input type="checkbox" ${isChecked ? "checked" : ""} onchange="toggleInventoryCompare(${item.id}, this)" class="w-4 h-4 rounded cursor-pointer"></td>
                <td class="py-3 px-3 font-mono text-xs text-cyan-300 font-semibold">${item.kode_aset}<span class="block text-[11px] text-slate-400 font-sans">${item.sistem_pendingin || ""}</span></td>
                <td class="py-3 px-3"><div class="font-semibold text-white text-[14px]">${item.nama_perangkat}</div><div class="mt-1 flex items-center gap-1.5">${getTierBadgeHTML(seg)}<span class="px-2 py-0.5 rounded text-[10px] bg-white/10 text-slate-300">${cat}</span></div></td>
                <td class="py-3 px-3 text-[13px] text-slate-200">${item.prosesor_chipset}<span class="block text-slate-300">${item.gpu_grafis} • ${item.ram_gb}GB/${item.storage_gb}GB</span></td>
                <td class="py-3 px-3">${getStatusBadgeHTML(item.kondisi)}</td>
                <td class="py-3 px-3 text-[13px] text-slate-100 font-medium">${item.pemilik_divisi}</td>
                <td class="py-3 px-3 text-[13px] text-slate-300 max-w-[180px] truncate" title="${item.catatan_aset || '-'}">${item.catatan_aset || "-"}</td>
                <td class="py-3 px-3 text-right whitespace-nowrap">
                    <button onclick="quickCompare('${cat}', 'inv-${item.id}')" class="p-2 rounded-lg bg-white/15 hover:bg-white/25 text-purple-300 mr-1" title="Bandingkan"><i data-lucide="git-compare" class="w-4 h-4"></i></button>
                    <button onclick="openEditAssetModal(${item.id})" class="p-2 rounded-lg bg-white/15 hover:bg-white/25 text-cyan-300 mr-1" title="Update Status / Upgrade"><i data-lucide="edit-3" class="w-4 h-4"></i></button>
                    <button onclick="deleteAsset(${item.id})" class="p-2 rounded-lg bg-white/15 hover:bg-white/25 text-rose-400" title="Hapus Aset"><i data-lucide="trash-2" class="w-4 h-4"></i></button>
                </td>
            </tr>
        `;
    }).join("");

    observeScrollBubbles(tbody);
    if (window.lucide) lucide.createIcons();
}

function animateModalOpen(modalEl) {
    if (!modalEl) return;
    modalEl.classList.remove("hidden");
    modalEl.classList.add("flex", "spec-modal-backdrop");
    const box = modalEl.firstElementChild;
    if (box) {
        box.classList.remove("spec-modal-box-out");
        replayAnimation(box, "spec-modal-box-in");
    }
}

function animateModalClose(modalEl) {
    if (!modalEl) return;
    const box = modalEl.firstElementChild;
    if (box) {
        box.classList.remove("spec-modal-box-in");
        box.classList.add("spec-modal-box-out");
        setTimeout(() => {
            modalEl.classList.add("hidden");
            modalEl.classList.remove("flex", "spec-modal-backdrop");
            box.classList.remove("spec-modal-box-out");
        }, 160);
    } else {
        modalEl.classList.add("hidden");
        modalEl.classList.remove("flex");
    }
}

function openEditAssetModal(id) {
    if (!requireAdminAccess()) return;
    const item = inventoryDB.find((i) => i.id === id);
    if (!item) return;

    document.getElementById("edit-asset-id").value = item.id;
    document.getElementById("edit-asset-status").value = normalizeAssetStatus(item.kondisi);
    document.getElementById("edit-asset-location").value = item.pemilik_divisi || "";
    document.getElementById("edit-asset-ram").value = item.ram_gb || 8;
    document.getElementById("edit-asset-storage").value = item.storage_gb || 512;
    document.getElementById("edit-asset-notes").value = item.catatan_aset || "";

    animateModalOpen(document.getElementById("edit-asset-modal"));
}

function closeEditAssetModal() {
    animateModalClose(document.getElementById("edit-asset-modal"));
}

async function handleEditAssetSubmit(e) {
    e.preventDefault();
    const id = document.getElementById("edit-asset-id").value;
    const payload = {
        kondisi: document.getElementById("edit-asset-status").value,
        pemilik_divisi: document.getElementById("edit-asset-location").value.trim(),
        ram_gb: document.getElementById("edit-asset-ram").value,
        storage_gb: document.getElementById("edit-asset-storage").value,
        catatan_aset: document.getElementById("edit-asset-notes").value.trim()
    };

    const res = await fetch(`/api/inventaris/${id}`, {
        method: "PUT",
        headers: getAuthHeaders({ "Content-Type": "application/json" }),
        body: JSON.stringify(payload)
    });
    const json = await res.json();
    if (json.success) {
        closeEditAssetModal();
        await fetchInventory();
        updateDashboardStats(false);
        renderInventoryTable();
        populateComparisonDropdowns(false);
        showToast("Status & riwayat aset berhasil diperbarui!");
    } else {
        showToast("Gagal memperbarui aset: " + (json.error || json.message), "warning");
    }
}

async function deleteAsset(id) {
    if (!requireAdminAccess()) return;
    if (!confirm("Hapus data aset ini dari inventaris?")) return;
    const res = await fetch(`/api/inventaris/${id}`, {
        method: "DELETE",
        headers: getAuthHeaders()
    });
    const json = await res.json();
    if (json.success) {
        selectedInventoryIds = selectedInventoryIds.filter((selId) => selId !== id);
        updateInventoryCompareBar();
        await fetchInventory();
        updateDashboardStats(false);
        renderInventoryTable();
        populateComparisonDropdowns(false);
        showToast("Data aset dihapus dari inventaris.", "info");
    }
}

function populateQuickFillDropdown() {
    const sel = document.getElementById("quick-fill-catalog");
    sel.innerHTML = `<option value="">-- Pilih template perangkat katalog --</option>` + catalogDB.map((l) => `<option value="${l.rawId}">[${l.type} • ${l.tier}] ${l.name}</option>`).join("");
}

function applyQuickFillCatalog(rawId) {
    const hw = catalogDB.find((l) => l.rawId === Number(rawId));
    if (!hw) return;
    document.getElementById("input-asset-name").value = hw.name;
    document.getElementById("input-asset-cpu").value = hw.cpu;
    document.getElementById("input-asset-gpu").value = hw.gpu;
    document.getElementById("input-asset-ram").value = hw.ramGb;
    document.getElementById("input-asset-storage").value = hw.storageGb;
    document.getElementById("input-asset-score").value = hw.overallScore;
    document.getElementById("input-asset-price").value = hw.price;
    document.getElementById("input-asset-display").value = hw.display;
}

function openAddModal() {
    if (!requireAdminAccess()) return;
    document.getElementById("asset-form").reset();
    document.getElementById("input-asset-code").value = `INV-AST-${String(inventoryDB.length + 1).padStart(3, "0")}`;
    populateQuickFillDropdown();
    animateModalOpen(document.getElementById("asset-modal"));
}

function closeAddModal() {
    animateModalClose(document.getElementById("asset-modal"));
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
        headers: getAuthHeaders({ "Content-Type": "application/json" }),
        body: JSON.stringify(payload)
    });
    const json = await res.json();
    if (json.success) {
        closeAddModal();
        await fetchInventory();
        updateDashboardStats(false);
        renderInventoryTable();
        populateComparisonDropdowns(false);
        switchTab("inventaris");
        showToast(`Aset "${payload.nama_perangkat}" berhasil dicatat!`);
    } else {
        showToast("Gagal: " + (json.error || json.message), "warning");
    }
}

function handleGlobalSearch(query) {
    const invSearchInput = document.getElementById("inv-search-input");
    if (invSearchInput) invSearchInput.value = query;
    renderCatalog(query);
    renderInventoryTable(query);
}

window.addEventListener("DOMContentLoaded", initSystem);