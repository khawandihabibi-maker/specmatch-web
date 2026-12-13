let catalogDB = [];
let inventoryDB = [];
let currentCatalogFilter = "ALL";
let currentTierFilter = "ALL";
let currentRecCategory = "Laptop";
let currentUseCase = "programming";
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

// ==================== ENGINE ANIMASI UI, IPHONE LIQUID GLASS & CYBER BINARY ====================
function injectSmoothAnimations() {
    if (document.getElementById("specmatch-motion-styles")) return;

    const style = document.createElement("style");
    style.id = "specmatch-motion-styles";
    style.textContent = `
        :root {
            --glass-sheen-alpha: 0.26;
            --glass-edge-glow: rgba(255, 255, 255, 0.22);
        }

        /* Latar belakang Cyber Base + Ambient Light agar bias warna tembus di balik kaca */
        body {
            background-color: #030712 !important;
            background-image:
                radial-gradient(circle at 14% 18%, rgba(6, 182, 212, 0.20) 0%, transparent 40%),
                radial-gradient(circle at 84% 26%, rgba(56, 189, 248, 0.14) 0%, transparent 42%),
                radial-gradient(circle at 76% 82%, rgba(16, 185, 129, 0.16) 0%, transparent 44%),
                radial-gradient(circle at 22% 85%, rgba(99, 102, 241, 0.12) 0%, transparent 40%),
                linear-gradient(180deg, #020617 0%, #040d1c 50%, #020617 100%) !important;
            background-attachment: fixed !important;
        }

        #specmatch-cyber-grid {
            position: fixed;
            inset: 0;
            z-index: 0;
            pointer-events: none;
            background-image:
                linear-gradient(to right, rgba(34, 211, 238, 0.05) 1px, transparent 1px),
                linear-gradient(to bottom, rgba(34, 211, 238, 0.05) 1px, transparent 1px);
            background-size: 38px 38px;
            mask-image: radial-gradient(ellipse at center, rgba(0, 0, 0, 0.92) 38%, rgba(0, 0, 0, 0.28) 100%);
            -webkit-mask-image: radial-gradient(ellipse at center, rgba(0, 0, 0, 0.92) 38%, rgba(0, 0, 0, 0.28) 100%);
        }

        #specmatch-cyber-canvas {
            position: fixed;
            inset: 0;
            width: 100%;
            height: 100%;
            z-index: 0;
            pointer-events: none;
            opacity: 0.92;
        }

        /* ==================== IPHONE LIQUID GLASS: SIDEBAR KIRI & HEADER ==================== */
        #sidebar {
            background: linear-gradient(
                165deg,
                rgba(255, 255, 255, 0.11) 0%,
                rgba(15, 23, 42, 0.30) 42%,
                rgba(6, 15, 30, 0.38) 100%
            ) !important;
            backdrop-filter: blur(28px) saturate(200%) brightness(1.07) !important;
            -webkit-backdrop-filter: blur(28px) saturate(200%) brightness(1.07) !important;
            border-right: 1px solid var(--glass-edge-glow) !important;
            box-shadow:
                inset -1px 0 0 0 rgba(255, 255, 255, 0.20),
                inset 0 1px 0 0 rgba(255, 255, 255, var(--glass-sheen-alpha)),
                14px 0 40px -12px rgba(2, 6, 23, 0.65) !important;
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
            background: linear-gradient(
                180deg,
                rgba(255, 255, 255, 0.08) 0%,
                rgba(10, 18, 34, 0.32) 100%
            ) !important;
            backdrop-filter: blur(24px) saturate(195%) brightness(1.05) !important;
            -webkit-backdrop-filter: blur(24px) saturate(195%) brightness(1.05) !important;
            border-bottom: 1px solid rgba(255, 255, 255, 0.16) !important;
            box-shadow:
                inset 0 1px 0 0 rgba(255, 255, 255, 0.22),
                inset 0 -1px 0 0 rgba(255, 255, 255, 0.06),
                0 10px 30px -12px rgba(2, 6, 23, 0.55) !important;
        }

        /* ==================== IPHONE LIQUID GLASS: KOTAK STATISTIK & PANEL ==================== */
        .glass-panel {
            background: linear-gradient(
                145deg,
                rgba(255, 255, 255, 0.10) 0%,
                rgba(15, 23, 42, 0.28) 48%,
                rgba(8, 16, 30, 0.36) 100%
            ) !important;
            backdrop-filter: blur(24px) saturate(195%) brightness(1.06) !important;
            -webkit-backdrop-filter: blur(24px) saturate(195%) brightness(1.06) !important;
            border: 1px solid var(--glass-edge-glow) !important;
            box-shadow:
                inset 0 1px 0 0 rgba(255, 255, 255, var(--glass-sheen-alpha)),
                inset 0 -1px 0 0 rgba(255, 255, 255, 0.08),
                inset 1px 0 0 0 rgba(255, 255, 255, 0.10),
                0 14px 34px -12px rgba(2, 6, 23, 0.60) !important;
        }

        .glass-panel:hover {
            border-color: rgba(255, 255, 255, 0.32) !important;
        }

        /* Kotak internal di dalam panel/kartu ikut transparan kaca lembut */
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
            background-color: rgba(4, 10, 22, 0.30) !important;
            border-color: rgba(255, 255, 255, 0.12) !important;
            backdrop-filter: blur(12px) saturate(160%);
            -webkit-backdrop-filter: blur(12px) saturate(160%);
        }

        /* Input pencarian & select ikut bernuansa kaca tembus pandang */
        input[type="text"],
        input[type="number"],
        select,
        textarea {
            background-color: rgba(6, 13, 26, 0.36) !important;
            border-color: rgba(255, 255, 255, 0.18) !important;
            backdrop-filter: blur(14px) saturate(170%) !important;
            -webkit-backdrop-filter: blur(14px) saturate(170%) !important;
            box-shadow: inset 0 1px 0 0 rgba(255, 255, 255, 0.14);
        }

        input[type="text"]:focus,
        input[type="number"]:focus,
        select:focus,
        textarea:focus {
            border-color: rgba(34, 211, 238, 0.55) !important;
            background-color: rgba(8, 18, 36, 0.48) !important;
        }

        /* ==================== TOMBOL NAVIGASI SIDEBAR MODEL KAPSUL IPHONE ==================== */
        .nav-btn {
            border-radius: 16px !important;
            transition: transform 0.22s cubic-bezier(0.34, 1.56, 0.64, 1),
                        background 0.25s ease,
                        color 0.22s ease,
                        border-color 0.25s ease,
                        box-shadow 0.25s ease !important;
        }

        .spec-nav-pill {
            background: rgba(255, 255, 255, 0.02) !important;
            border: 1px solid transparent !important;
            color: #cbd5e1 !important;
        }

        .spec-nav-pill:hover {
            background: linear-gradient(
                135deg,
                rgba(255, 255, 255, 0.12) 0%,
                rgba(255, 255, 255, 0.04) 100%
            ) !important;
            border-color: rgba(255, 255, 255, 0.18) !important;
            box-shadow: inset 0 1px 0 0 rgba(255, 255, 255, 0.22) !important;
            color: #ffffff !important;
            transform: translateX(4px);
        }

        /* Kapsul aktif menyerupai pil Liquid Glass iPhone di gambar referensi */
        .spec-nav-pill-active {
            background: linear-gradient(
                135deg,
                rgba(255, 255, 255, 0.22) 0%,
                rgba(34, 211, 238, 0.16) 55%,
                rgba(255, 255, 255, 0.09) 100%
            ) !important;
            backdrop-filter: blur(18px) saturate(200%) brightness(1.12) !important;
            -webkit-backdrop-filter: blur(18px) saturate(200%) brightness(1.12) !important;
            border: 1px solid rgba(255, 255, 255, 0.34) !important;
            box-shadow:
                inset 0 1px 0 0 rgba(255, 255, 255, 0.48),
                inset 0 -1px 0 0 rgba(255, 255, 255, 0.14),
                0 8px 22px -6px rgba(6, 182, 212, 0.32) !important;
            color: #ffffff !important;
            font-weight: 600 !important;
        }

        .spec-nav-pill-active i,
        .spec-nav-pill-active svg {
            color: #67e8f9 !important;
            filter: drop-shadow(0 0 6px rgba(34, 211, 238, 0.45));
        }

        .nav-btn:active {
            transform: scale(0.97);
        }

        /* Modal pop-up bergaya iPhone Frosted Glass */
        #asset-modal > div,
        #edit-asset-modal > div {
            background: linear-gradient(
                155deg,
                rgba(255, 255, 255, 0.13) 0%,
                rgba(10, 18, 34, 0.62) 100%
            ) !important;
            backdrop-filter: blur(30px) saturate(200%) !important;
            -webkit-backdrop-filter: blur(30px) saturate(200%) !important;
            border: 1px solid rgba(255, 255, 255, 0.26) !important;
            box-shadow:
                inset 0 1px 0 0 rgba(255, 255, 255, 0.35),
                0 24px 60px -12px rgba(0, 0, 0, 0.75) !important;
        }

        @keyframes specTabEnter {
            0% {
                opacity: 0;
                transform: translateY(16px) scale(0.99);
            }
            100% {
                opacity: 1;
                transform: translateY(0) scale(1);
            }
        }

        @keyframes specHeaderGlide {
            0% {
                opacity: 0;
                transform: translateX(-10px);
            }
            100% {
                opacity: 1;
                transform: translateX(0);
            }
        }

        @keyframes specCardPop {
            0% {
                opacity: 0;
                transform: translateY(18px) scale(0.97);
            }
            100% {
                opacity: 1;
                transform: translateY(0) scale(1);
            }
        }

        /* Animasi timbul ke atas membal seperti gelembung saat di-scroll */
        @keyframes specBubbleRise {
            0% {
                opacity: 0;
                transform: translateY(38px) scale(0.9);
            }
            55% {
                opacity: 1;
                transform: translateY(-6px) scale(1.02);
            }
            78% {
                transform: translateY(2px) scale(0.996);
            }
            100% {
                opacity: 1;
                transform: translateY(0) scale(1);
            }
        }

        @keyframes specBubbleHalo {
            0% {
                opacity: 0.65;
                transform: scale(0.6);
            }
            100% {
                opacity: 0;
                transform: scale(1.9);
            }
        }

        @keyframes specStatLand {
            0% { transform: scale(1.05); }
            100% { transform: scale(1); }
        }

        @keyframes specModalOpen {
            0% {
                opacity: 0;
                transform: translateY(18px) scale(0.94);
            }
            100% {
                opacity: 1;
                transform: translateY(0) scale(1);
            }
        }

        @keyframes specModalClose {
            0% {
                opacity: 1;
                transform: translateY(0) scale(1);
            }
            100% {
                opacity: 0;
                transform: translateY(12px) scale(0.95);
            }
        }

        @keyframes specBackdropFade {
            0% { opacity: 0; }
            100% { opacity: 1; }
        }

        @keyframes specRippleWave {
            0% {
                transform: translate(-50%, -50%) scale(0);
                opacity: 0.55;
            }
            100% {
                transform: translate(-50%, -50%) scale(2.8);
                opacity: 0;
            }
        }

        /* Gaya angka berjalan pada kartu statistik dashboard */
        #stat-total-devices,
        #stat-laptop-count,
        #stat-segment-summary,
        #stat-maintenance,
        #stat-total-value {
            font-variant-numeric: tabular-nums;
            display: inline-flex;
            align-items: center;
            gap: 0.35rem;
            transition: text-shadow 0.25s ease, color 0.25s ease;
        }

        .spec-stat-counting {
            text-shadow: 0 0 14px rgba(34, 211, 238, 0.45);
        }

        .spec-stat-landed {
            animation: specStatLand 0.28s cubic-bezier(0.34, 1.56, 0.64, 1) both;
        }

        /* State awal elemen sebelum masuk layar saat scroll */
        .spec-scroll-bubble {
            opacity: 0;
            transform: translateY(38px) scale(0.9);
            will-change: transform, opacity;
        }

        /* State aktif saat elemen tersentuh scroll ke bawah */
        .spec-scroll-bubble.spec-bubble-visible {
            animation: specBubbleRise 0.6s cubic-bezier(0.34, 1.56, 0.64, 1) var(--stagger-delay, 0ms) both;
        }

        .spec-bubble-ring {
            position: absolute;
            top: 12px;
            right: 14px;
            width: 34px;
            height: 34px;
            border-radius: 9999px;
            border: 1.5px solid rgba(255, 255, 255, 0.55);
            background: radial-gradient(circle, rgba(34, 211, 238, 0.25) 0%, transparent 70%);
            pointer-events: none;
            animation: specBubbleHalo 0.7s cubic-bezier(0.22, 1, 0.36, 1) forwards;
        }

        .spec-anim-tab {
            animation: specTabEnter 0.38s cubic-bezier(0.22, 1, 0.36, 1) both;
            will-change: transform, opacity;
        }

        .spec-anim-header {
            animation: specHeaderGlide 0.32s cubic-bezier(0.22, 1, 0.36, 1) both;
        }

        .spec-anim-card {
            animation: specCardPop 0.42s cubic-bezier(0.22, 1, 0.36, 1) both;
            will-change: transform, opacity;
        }

        .spec-modal-backdrop {
            animation: specBackdropFade 0.22s ease-out both;
        }

        .spec-modal-box-in {
            animation: specModalOpen 0.28s cubic-bezier(0.22, 1, 0.36, 1) both;
        }

        .spec-modal-box-out {
            animation: specModalClose 0.18s ease-in both;
        }

        button, .cat-filter-btn, .tier-filter-btn, .usecase-btn {
            position: relative;
            overflow: hidden;
            transition: transform 0.18s cubic-bezier(0.22, 1, 0.36, 1),
                        background-color 0.2s ease,
                        border-color 0.2s ease,
                        box-shadow 0.2s ease,
                        color 0.2s ease !important;
        }
        button:active, .cat-filter-btn:active, .tier-filter-btn:active, .usecase-btn:active {
            transform: scale(0.96);
        }

        /* Hover melayang seragam untuk semua kartu katalog, pemenang komparasi, kriteria SAW & metrik */
        #catalog-grid > .glass-panel,
        #comp-winner-summary > div,
        #rec-main-card .grid > div,
        #comparison-bars-container > div {
            position: relative;
            overflow: hidden;
            transition: transform 0.26s cubic-bezier(0.34, 1.56, 0.64, 1),
                        border-color 0.25s ease,
                        box-shadow 0.25s ease !important;
        }

        #catalog-grid > .glass-panel:hover,
        #comp-winner-summary > div:hover,
        #rec-main-card .grid > div:hover,
        #comparison-bars-container > div:hover {
            transform: translateY(-5px) scale(1.012);
            box-shadow:
                inset 0 1px 0 0 rgba(255, 255, 255, 0.38),
                0 16px 32px -10px rgba(6, 182, 212, 0.28) !important;
        }

        .spec-ripple-dot {
            position: absolute;
            width: 90px;
            height: 90px;
            border-radius: 9999px;
            background: radial-gradient(circle, rgba(255, 255, 255, 0.45) 0%, rgba(34, 211, 238, 0.2) 60%, transparent 100%);
            pointer-events: none;
            animation: specRippleWave 0.55s cubic-bezier(0.22, 1, 0.36, 1) forwards;
        }
    `;
    document.head.appendChild(style);

    // Efek ripple ringan saat tombol diklik
    document.addEventListener("pointerdown", (e) => {
        const btn = e.target.closest("button, .nav-btn, .cat-filter-btn, .tier-filter-btn, .usecase-btn");
        if (!btn) return;
        const rect = btn.getBoundingClientRect();
        const dot = document.createElement("span");
        dot.className = "spec-ripple-dot";
        dot.style.left = `${e.clientX - rect.left}px`;
        dot.style.top = `${e.clientY - rect.top}px`;
        btn.appendChild(dot);
        setTimeout(() => dot.remove(), 560);
    });

    initCyberBinaryBackground();
    initLiquidGlassScrollEffect();
    initScrollBubbleObserver();
}

// Efek pantulan tepi kaca dinamis saat halaman di-scroll (ala iPhone Liquid Glass)
function initLiquidGlassScrollEffect() {
    let ticking = false;
    window.addEventListener(
        "scroll",
        () => {
            if (ticking) return;
            ticking = true;
            requestAnimationFrame(() => {
                const y = window.scrollY || 0;
                const pulse = Math.sin(y * 0.012) * 0.05;
                const sheen = Math.min(0.36, Math.max(0.22, 0.26 + pulse));
                const edgeAlpha = Math.min(0.30, Math.max(0.18, 0.22 + pulse * 0.8));
                document.documentElement.style.setProperty("--glass-sheen-alpha", sheen.toFixed(3));
                document.documentElement.style.setProperty("--glass-edge-glow", `rgba(255, 255, 255, ${edgeAlpha.toFixed(3)})`);
                ticking = false;
            });
        },
        { passive: true }
    );
}

// ==================== BACKGROUND CYBER ANGKA BINER (0 & 1) ====================
function initCyberBinaryBackground() {
    if (document.getElementById("specmatch-cyber-canvas")) return;

    // Pastikan lapisan konten utama berada di atas layer background biner
    Array.from(document.body.children).forEach((el) => {
        if (el.tagName !== "SCRIPT" && el.tagName !== "STYLE") {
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
    const colSpacing = 26;
    const rowSpacing = 20;
    const mouse = { x: -9999, y: -9999 };

    window.addEventListener("mousemove", (e) => {
        mouse.x = e.clientX;
        mouse.y = e.clientY;
    });
    window.addEventListener("mouseleave", () => {
        mouse.x = -9999;
        mouse.y = -9999;
    });

    function createStream(colIndex, randomStartY = false) {
        const length = 8 + Math.floor(Math.random() * 14);
        const chars = Array.from({ length }, () => (Math.random() > 0.5 ? "1" : "0"));
        const isEmerald = Math.random() < 0.24;
        return {
            x: colIndex * colSpacing + colSpacing / 2,
            y: randomStartY
                ? Math.random() * (height + length * rowSpacing) - length * rowSpacing
                : -Math.random() * 260 - length * rowSpacing,
            speed: 0.45 + Math.random() * 0.95,
            length,
            chars,
            isEmerald,
            fontSize: Math.random() < 0.35 ? 12 : 14,
            baseAlpha: 0.20 + Math.random() * 0.24,
            tick: Math.floor(Math.random() * 30)
        };
    }

    function setupCanvas() {
        const dpr = Math.min(window.devicePixelRatio || 1, 2);
        width = window.innerWidth;
        height = window.innerHeight;
        canvas.width = Math.floor(width * dpr);
        canvas.height = Math.floor(height * dpr);
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

        const cols = Math.ceil(width / colSpacing);
        streams = [];
        for (let i = 0; i < cols; i++) {
            if (Math.random() < 0.76) {
                streams.push(createStream(i, true));
            }
        }
    }

    setupCanvas();
    let resizeTimer = null;
    window.addEventListener("resize", () => {
        clearTimeout(resizeTimer);
        resizeTimer = setTimeout(setupCanvas, 150);
    });

    function renderCyberFrame() {
        if (!document.hidden) {
            ctx.clearRect(0, 0, width, height);
            ctx.textAlign = "center";
            ctx.textBaseline = "middle";

            for (let s = 0; s < streams.length; s++) {
                const st = streams[s];
                st.y += st.speed;
                st.tick++;

                // Sesekali acak salah satu digit biner agar terasa hidup
                if (st.tick % 14 === 0) {
                    const randIdx = Math.floor(Math.random() * st.chars.length);
                    st.chars[randIdx] = st.chars[randIdx] === "1" ? "0" : "1";
                }

                ctx.font = `600 ${st.fontSize}px ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace`;

                for (let j = 0; j < st.length; j++) {
                    const charY = st.y - j * rowSpacing;
                    if (charY < -rowSpacing || charY > height + rowSpacing) continue;

                    const fade = 1 - j / st.length;
                    const dx = st.x - mouse.x;
                    const dy = charY - mouse.y;
                    const dist = Math.hypot(dx, dy);
                    const hoverBoost = dist < 140 ? (1 - dist / 140) * 0.48 : 0;

                    if (j === 0) {
                        ctx.fillStyle = st.isEmerald
                            ? `rgba(110, 231, 183, ${Math.min(0.95, st.baseAlpha + 0.44 + hoverBoost)})`
                            : `rgba(165, 243, 252, ${Math.min(0.95, st.baseAlpha + 0.46 + hoverBoost)})`;
                    } else {
                        const alpha = Math.min(0.88, st.baseAlpha * fade + hoverBoost * fade);
                        ctx.fillStyle = st.isEmerald
                            ? `rgba(16, 185, 129, ${alpha.toFixed(3)})`
                            : `rgba(34, 211, 238, ${alpha.toFixed(3)})`;
                    }

                    ctx.fillText(st.chars[j], st.x, charY);
                }

                if (st.y - st.length * rowSpacing > height) {
                    const colIdx = Math.floor(st.x / colSpacing);
                    streams[s] = createStream(colIdx, false);
                }
            }
        }

        cyberBgRaf = requestAnimationFrame(renderCyberFrame);
    }

    if (cyberBgRaf) cancelAnimationFrame(cyberBgRaf);
    cyberBgRaf = requestAnimationFrame(renderCyberFrame);
}

function triggerBubbleReveal(el) {
    if (!el || el.classList.contains("spec-bubble-visible")) return;
    el.classList.add("spec-bubble-visible");

    // Cincin gelembung tipis untuk kartu-kartu sorotan di semua tab
    const isHaloCard =
        el.closest("#catalog-grid") ||
        el.closest("#comp-winner-summary") ||
        el.id === "rec-main-card" ||
        el.closest("#rec-main-card .grid");

    if (isHaloCard) {
        if (getComputedStyle(el).position === "static") {
            el.style.position = "relative";
        }
        const ring = document.createElement("span");
        ring.className = "spec-bubble-ring";
        el.appendChild(ring);
        setTimeout(() => ring.remove(), 720);
    }
}

function initScrollBubbleObserver() {
    if (!("IntersectionObserver" in window)) return;

    specScrollObserver = new IntersectionObserver(
        (entries) => {
            entries.forEach((entry) => {
                if (entry.isIntersecting) {
                    triggerBubbleReveal(entry.target);
                } else if (entry.boundingClientRect.top > window.innerHeight + 20) {
                    entry.target.classList.remove("spec-bubble-visible");
                }
            });
        },
        {
            root: null,
            threshold: 0.06,
            rootMargin: "0px 0px -20px 0px"
        }
    );
}

function observeScrollBubbles(rootEl = document) {
    if (!rootEl) return;
    const targets = rootEl.querySelectorAll(".spec-scroll-bubble");
    targets.forEach((el, idx) => {
        if (!el.style.getPropertyValue("--stagger-delay")) {
            el.style.setProperty("--stagger-delay", `${(idx % 4) * 70}ms`);
        }

        if (!specScrollObserver) {
            triggerBubbleReveal(el);
            return;
        }

        specScrollObserver.observe(el);

        const rect = el.getBoundingClientRect();
        if (rect.top < window.innerHeight - 15 && rect.bottom > 0) {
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
        panel.style.setProperty("--stagger-delay", `${(idx % 4) * 70}ms`);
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

// Helper header otentikasi untuk endpoint privat
function getAuthHeaders(extraHeaders = {}) {
    const headers = { ...extraHeaders };
    if (googleIdToken) {
        headers["Authorization"] = `Bearer ${googleIdToken}`;
    }
    return headers;
}

// Cek status login; jika belum login, beri peringatan & minta login Google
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

// Inisialisasi Google Sign-In saat halaman dimuat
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
            roleBadge.className = "px-2 py-0.5 rounded text-[10px] font-bold bg-emerald-500/20 text-emerald-300 border border-emerald-500/30";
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

// Bobot Kriteria SAW sesuai Tabel 3.3 (C1: CPU, C2: GPU, C3: RAM, C4: Storage, C5: Harga)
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
        return `<span class="px-2 py-0.5 rounded-md text-[10px] font-bold uppercase tracking-wider bg-purple-500/20 text-purple-300 border border-purple-500/40">High-End</span>`;
    } else if (seg === "Mid-Range") {
        return `<span class="px-2 py-0.5 rounded-md text-[10px] font-bold uppercase tracking-wider bg-cyan-500/20 text-cyan-300 border border-cyan-500/40">Mid-Range</span>`;
    } else {
        return `<span class="px-2 py-0.5 rounded-md text-[10px] font-bold uppercase tracking-wider bg-emerald-500/20 text-emerald-300 border border-emerald-500/40">Low-End</span>`;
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
        return `<span class="px-2.5 py-1 rounded-lg text-[11px] font-semibold bg-emerald-500/15 text-emerald-300 border border-emerald-500/30">Tersedia</span>`;
    } else if (status === "Digunakan") {
        return `<span class="px-2.5 py-1 rounded-lg text-[11px] font-semibold bg-cyan-500/15 text-cyan-300 border border-cyan-500/30">Digunakan</span>`;
    } else if (status === "Dalam Perbaikan") {
        return `<span class="px-2.5 py-1 rounded-lg text-[11px] font-semibold bg-amber-500/15 text-amber-300 border border-amber-500/30">Dalam Perbaikan</span>`;
    } else {
        return `<span class="px-2.5 py-1 rounded-lg text-[11px] font-semibold bg-rose-500/15 text-rose-300 border border-rose-500/30">Rusak</span>`;
    }
}

function showToast(message, type = "success") {
    const container = document.getElementById("toast-container");
    if (!container) return;
    const toast = document.createElement("div");
    const bgColor =
        type === "warning"
            ? "bg-amber-950/85 border-amber-400/50 text-amber-200"
            : type === "info"
              ? "bg-cyan-950/85 border-cyan-400/50 text-cyan-200"
              : "bg-emerald-950/85 border-emerald-400/50 text-emerald-200";
    toast.className = `flex items-center gap-2.5 px-4 py-3 rounded-2xl border shadow-2xl text-xs sm:text-sm font-medium transition-all duration-300 transform translate-y-3 opacity-0 backdrop-blur-xl ${bgColor}`;
    toast.innerHTML = `<i data-lucide="info" class="w-4 h-4 shrink-0"></i><span>${message}</span>`;
    container.appendChild(toast);
    if (window.lucide) lucide.createIcons();

    requestAnimationFrame(() => toast.classList.remove("translate-y-3", "opacity-0"));
    setTimeout(() => {
        toast.classList.add("opacity-0", "translate-y-3");
        setTimeout(() => toast.remove(), 300);
    }, 3200);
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
    // Terapkan gaya kapsul Liquid Glass iPhone ke tombol navigasi sidebar saat halaman dibuka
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
    // Wajib login Google untuk tab Rekomendasi SAW & Manajemen Inventaris Aset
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

    // Terapkan animasi bubble pop-up saat scroll pada semua panel di tab aktif
    applyBubbleRevealToTab(targetTab, true);

    if (window.innerWidth < 1024) document.getElementById("sidebar").classList.add("hidden");
}

document.getElementById("mobile-menu-btn").addEventListener("click", () => {
    const sb = document.getElementById("sidebar");
    sb.classList.remove("hidden");
    sb.classList.add("flex");
    replayAnimation(sb, "spec-anim-header");
});
document.getElementById("close-mobile-menu").addEventListener("click", () => {
    document.getElementById("sidebar").classList.add("hidden");
    document.getElementById("sidebar").classList.remove("flex");
});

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

    // Siapkan ikon Lucide sekali agar tidak ter-render ulang 60x per detik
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

    const duration = 950;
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

// ==================== MODUL 1: KATALOG PERANGKAT (LAPTOP, HP, PC + TIER) ====================
function filterCatalog(category, btnEl) {
    currentCatalogFilter = category;
    document.querySelectorAll(".cat-filter-btn").forEach((btn) => {
        btn.className = "cat-filter-btn px-3.5 py-1.5 rounded-xl text-xs font-semibold bg-slate-800/70 text-slate-200 hover:bg-slate-700/80 border border-white/10 flex items-center gap-1.5 transition-all";
    });
    if (btnEl) {
        btnEl.className = "cat-filter-btn px-3.5 py-1.5 rounded-xl text-xs font-semibold bg-cyan-400 text-slate-950 flex items-center gap-1.5 transition-all shadow-md shadow-cyan-500/25";
    }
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
            item.type.toLowerCase().includes(q) ||
            item.brand.toLowerCase().includes(q) ||
            item.tier.toLowerCase().includes(q) ||
            item.specs.toLowerCase().includes(q);
        return matchCat && matchTier && matchSearch;
    });

    document.getElementById("catalog-count-label").textContent = `Menampilkan ${filtered.length} perangkat`;

    if (filtered.length === 0) {
        grid.innerHTML = `<div class="col-span-full glass-panel rounded-2xl p-10 text-center text-slate-300 spec-anim-card">Tidak ditemukan perangkat yang sesuai filter.</div>`;
        return;
    }

    grid.innerHTML = filtered.map((hw, idx) => `
        <div style="--stagger-delay: ${(idx % 3) * 80}ms" class="spec-scroll-bubble glass-panel rounded-2xl p-5 flex flex-col justify-between transition-all group">
            <div>
                <div class="flex items-center justify-between gap-2 mb-3">
                    <div class="flex items-center gap-1.5 flex-wrap">
                        <span class="px-2 py-0.5 rounded-md text-[10px] font-bold bg-white/10 text-slate-200 border border-white/15">${hw.type} • ${hw.brand}</span>
                        ${getTierBadgeHTML(hw.tier)}
                    </div>
                    <span class="text-xs font-mono font-bold text-cyan-300 bg-cyan-500/15 px-2 py-0.5 rounded-md border border-cyan-400/30">Skor ${hw.overallScore}/100</span>
                </div>
                <h4 class="text-base font-bold text-white group-hover:text-cyan-300 transition-colors">${hw.name}</h4>
                <div class="mt-3 space-y-1.5 text-xs bg-slate-900/75 p-3 rounded-xl border border-slate-800/80">
                    <div class="flex items-start gap-2"><span class="text-slate-400 w-16 shrink-0">CPU/SoC:</span><span class="text-slate-100 font-medium line-clamp-1">${hw.cpu}</span></div>
                    <div class="flex items-start gap-2"><span class="text-slate-400 w-16 shrink-0">GPU:</span><span class="text-slate-100 font-medium line-clamp-1">${hw.gpu}</span></div>
                    <div class="flex items-start gap-2"><span class="text-slate-400 w-16 shrink-0">Memori:</span><span class="text-slate-200 line-clamp-1">${hw.ram} • ${hw.storage}</span></div>
                    <div class="flex items-start gap-2"><span class="text-slate-400 w-16 shrink-0">Layar:</span><span class="text-slate-200 line-clamp-1">${hw.display}</span></div>
                </div>
                <div class="mt-3 grid grid-cols-2 gap-2 text-[11px] font-mono">
                    <div class="px-2.5 py-1.5 rounded-lg bg-slate-900/80 border border-slate-800 flex justify-between">
                        <span class="text-slate-400">CPU Bench:</span>
                        <span class="text-cyan-300 font-bold">${hw.c1_cpu.toLocaleString("id-ID")}</span>
                    </div>
                    <div class="px-2.5 py-1.5 rounded-lg bg-slate-900/80 border border-slate-800 flex justify-between">
                        <span class="text-slate-400">GPU Bench:</span>
                        <span class="text-emerald-300 font-bold">${hw.c2_gpu.toLocaleString("id-ID")}</span>
                    </div>
                </div>
            </div>
            <div class="mt-4 pt-3 border-t border-white/15 flex items-center justify-between gap-2">
                <div>
                    <span class="text-[10px] text-slate-400 block">Harga Pasar</span>
                    <span class="font-mono font-bold text-sm text-white">${formatRupiah(hw.price)}</span>
                </div>
                <div class="flex items-center gap-1.5">
                    <button onclick="addCatalogToInventory(${hw.rawId})" title="Catat ke Inventaris Aset" class="p-2 rounded-xl bg-white/10 hover:bg-emerald-500/25 text-slate-200 hover:text-emerald-300 border border-white/15 transition-colors">
                        <i data-lucide="folder-plus" class="w-4 h-4"></i>
                    </button>
                    <button onclick="quickCompare('${hw.type}', '${hw.id}')" class="px-3 py-2 rounded-xl bg-cyan-500/20 hover:bg-cyan-400 text-cyan-200 hover:text-slate-950 font-semibold text-xs border border-cyan-400/35 transition-all flex items-center gap-1">
                        <span>Bandingkan</span><i data-lucide="arrow-right" class="w-3.5 h-3.5"></i>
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
            btn.className = "flex items-center gap-2 px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold text-slate-300 hover:text-white transition-all";
        }
    });
    const activeBtn = document.getElementById(`rec-cat-${cat.toLowerCase()}`);
    if (activeBtn) {
        activeBtn.className = "flex items-center gap-2 px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold bg-cyan-400 text-slate-950 transition-all shadow-md shadow-cyan-500/25";
    }
    updateRecommendation();
}

function selectUseCase(useCase) {
    currentUseCase = useCase;
    document.querySelectorAll(".usecase-btn").forEach((btn) => {
        btn.className = btn.dataset.case === useCase
            ? "usecase-btn w-full p-3.5 rounded-xl border border-cyan-400/60 bg-cyan-500/15 text-left transition-all"
            : "usecase-btn w-full p-3.5 rounded-xl border border-white/15 bg-slate-900/60 text-left hover:border-white/30 transition-all";
    });
    updateRecommendation();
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

    const profile = SAW_PROFILES[currentUseCase] || SAW_PROFILES.programming;
    const w = profile.weights;

    document.getElementById("saw-weights-badge").innerHTML = `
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
        outOfBudgetNote = `<span class="text-xs text-amber-300 block mt-1">* Menampilkan 5 opsi ${currentRecCategory} terdekat karena anggaran di bawah harga minimum katalog.</span>`;
    }

    const rankedList = calculateSAWRanking(candidates, w);
    const bestMatch = rankedList[0];

    const mainCard = document.getElementById("rec-main-card");
    mainCard.classList.add("spec-scroll-bubble");
    mainCard.classList.remove("spec-bubble-visible");
    mainCard.innerHTML = `
        <div class="flex flex-wrap items-start justify-between gap-3 pb-4 border-b border-white/15">
            <div>
                <div class="flex items-center gap-2 flex-wrap mb-1.5">
                    <span class="px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-emerald-500/20 text-emerald-300 border border-emerald-400/40">PERINGKAT #1 SAW (V<sub>1</sub> = ${bestMatch.sawScore})</span>
                    <span class="px-2 py-0.5 rounded-md text-[10px] font-bold bg-white/10 text-slate-200 border border-white/15">${bestMatch.type}</span>
                    ${getTierBadgeHTML(bestMatch.tier)}
                </div>
                <h3 class="text-xl sm:text-2xl font-extrabold text-white">${bestMatch.name}</h3>
                ${outOfBudgetNote}
            </div>
            <div class="text-left sm:text-right">
                <span class="text-[11px] text-slate-300 block">Harga Pasar (C5)</span>
                <span class="text-xl sm:text-2xl font-extrabold font-mono text-cyan-300">${formatRupiah(bestMatch.price)}</span>
            </div>
        </div>
        <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
            <div style="--stagger-delay: 40ms" class="spec-scroll-bubble p-3.5 rounded-xl bg-slate-900/90 border border-slate-800"><span class="text-[11px] uppercase text-cyan-400 font-semibold">C1 • Prosesor &amp; Skor</span><p class="font-bold text-white text-xs sm:text-sm mt-1">${bestMatch.cpu}</p><span class="text-[11px] font-mono text-slate-300">Benchmark: ${bestMatch.c1_cpu.toLocaleString("id-ID")} (r₁=${bestMatch.norm.r1})</span></div>
            <div style="--stagger-delay: 110ms" class="spec-scroll-bubble p-3.5 rounded-xl bg-slate-900/90 border border-slate-800"><span class="text-[11px] uppercase text-emerald-400 font-semibold">C2 • Kartu Grafis &amp; Skor</span><p class="font-bold text-white text-xs sm:text-sm mt-1">${bestMatch.gpu}</p><span class="text-[11px] font-mono text-slate-300">Benchmark: ${bestMatch.c2_gpu.toLocaleString("id-ID")} (r₂=${bestMatch.norm.r2})</span></div>
            <div style="--stagger-delay: 180ms" class="spec-scroll-bubble p-3.5 rounded-xl bg-slate-900/90 border border-slate-800"><span class="text-[11px] uppercase text-purple-400 font-semibold">C3 &amp; C4 • Memori &amp; Storage</span><p class="font-bold text-white text-xs sm:text-sm mt-1">${bestMatch.ram} • ${bestMatch.storage}</p><span class="text-[11px] font-mono text-slate-300">r₃=${bestMatch.norm.r3} • r₄=${bestMatch.norm.r4}</span></div>
        </div>
        <div class="pt-4 border-t border-white/15 flex flex-wrap items-center justify-between gap-3">
            <div class="text-xs text-slate-300">Rasio Price-to-Performance: <span class="font-mono font-bold text-emerald-300 text-sm">${bestMatch.priceToPerfRatio} pts/Jt</span></div>
            <div class="flex flex-wrap items-center gap-2.5">
                <button onclick="quickCompare('${bestMatch.type}', '${bestMatch.id}')" class="flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-semibold bg-white/10 hover:bg-white/20 text-cyan-300 border border-cyan-400/35">Komparasi Side-by-Side</button>
                <button onclick="addCatalogToInventory(${bestMatch.rawId})" class="flex items-center gap-2 bg-gradient-to-r from-cyan-400 to-emerald-400 text-slate-950 font-bold text-xs px-5 py-2.5 rounded-xl">Catat ke Inventaris</button>
            </div>
        </div>
    `;
    observeScrollBubbles(mainCard.parentElement);

    const rankingTableContainer = document.getElementById("saw-ranking-table");
    rankingTableContainer.innerHTML = `
        <table class="w-full text-left border-collapse text-xs">
            <thead>
                <tr class="bg-slate-900 border-b border-white/15 text-slate-300">
                    <th class="py-2.5 px-3">Rank</th>
                    <th class="py-2.5 px-3">Model Perangkat</th>
                    <th class="py-2.5 px-3">Segmen</th>
                    <th class="py-2.5 px-3 font-mono">C1 (CPU)</th>
                    <th class="py-2.5 px-3 font-mono">C2 (GPU)</th>
                    <th class="py-2.5 px-3 font-mono">C3/C4</th>
                    <th class="py-2.5 px-3 font-mono">C5 (Harga)</th>
                    <th class="py-2.5 px-3 font-mono text-emerald-300">Skor V<sub>i</sub></th>
                    <th class="py-2.5 px-3 text-right">Aksi</th>
                </tr>
            </thead>
            <tbody class="divide-y divide-white/10">
                ${rankedList.slice(0, 8).map((item, idx) => `
                    <tr style="--stagger-delay: ${idx * 55}ms" class="spec-scroll-bubble hover:bg-white/10 transition-colors ${idx === 0 ? "bg-cyan-400/10" : ""}">
                        <td class="py-2.5 px-3 font-mono font-bold ${idx === 0 ? "text-cyan-300" : "text-slate-400"}">#${idx + 1}</td>
                        <td class="py-2.5 px-3 font-semibold text-white">${item.name}</td>
                        <td class="py-2.5 px-3">${getTierBadgeHTML(item.tier)}</td>
                        <td class="py-2.5 px-3 font-mono text-slate-200">${item.c1_cpu.toLocaleString("id-ID")}</td>
                        <td class="py-2.5 px-3 font-mono text-slate-200">${item.c2_gpu.toLocaleString("id-ID")}</td>
                        <td class="py-2.5 px-3 font-mono text-slate-200">${item.c3_ram}G/${item.c4_storage}G</td>
                        <td class="py-2.5 px-3 font-mono text-slate-200">${formatRupiah(item.c5_price)}</td>
                        <td class="py-2.5 px-3 font-mono font-bold text-emerald-300">${item.sawScore}</td>
                        <td class="py-2.5 px-3 text-right">
                            <button onclick="quickCompare('${item.type}', '${item.id}')" class="px-2.5 py-1 rounded-lg bg-white/10 hover:bg-cyan-400 hover:text-slate-950 text-cyan-300 transition-colors">Bandingkan</button>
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
function quickCompare(type, id) {
    switchTab("benchmark");
    setBenchmarkCategory(type || "Laptop");
    document.getElementById("select-hw-a").value = id;
    renderComparison();
}

function setCompareCount(count) {
    currentCompareCount = count;
    document.getElementById("btn-comp-2").className = count === 2 ? "px-3 py-1.5 rounded-lg text-xs font-semibold bg-cyan-400 text-slate-950" : "px-3 py-1.5 rounded-lg text-xs font-semibold text-slate-300";
    document.getElementById("btn-comp-3").className = count === 3 ? "px-3 py-1.5 rounded-lg text-xs font-semibold bg-cyan-400 text-slate-950" : "px-3 py-1.5 rounded-lg text-xs font-semibold text-slate-300";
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
        if (btn) btn.className = "px-3.5 py-2 rounded-xl text-xs font-semibold bg-white/10 text-slate-200 hover:bg-white/20 border border-white/15";
    });
    const activeBtn = document.getElementById(`bench-cat-${cat.toLowerCase()}`);
    if (activeBtn) activeBtn.className = "px-3.5 py-2 rounded-xl text-xs font-semibold bg-cyan-400 text-slate-950 shadow-md shadow-cyan-500/25";
    populateComparisonDropdowns(true);
}

function getMergedComparableItems(cat) {
    const catItems = catalogDB.filter((item) => item.type === cat).map((item) => ({ ...item, source: "Katalog" }));
    if (cat !== "Laptop") return catItems;

    const invItems = inventoryDB.map((inv) => {
        const perf = Number(inv.skor_performa) || 65;
        const eff = Number(inv.skor_efisiensi) || 80;
        const price = Number(inv.harga_beli_idr) || 10000000;
        const ramGb = Number(inv.ram_gb) || 8;
        const storageGb = Number(inv.storage_gb) || 512;
        const hasDiscreteGPU = /(RTX|GTX|RX\s*\d|ARC\s*A)/i.test(inv.gpu_grafis || "");
        const priceInMillion = Math.max(1, price / 1000000);
        const priceToPerfRatio = Number(((perf / priceInMillion) * 10).toFixed(2));

        return {
            id: `inv-${inv.id}`,
            name: inv.nama_perangkat,
            brand: "Aset Inventaris",
            type: "Laptop",
            tier: perf >= 85 ? "High-End" : perf >= 65 ? "Mid-Range" : "Low-End",
            cpu: inv.prosesor_chipset,
            gpu: inv.gpu_grafis,
            ram: `${ramGb}GB RAM`,
            storage: `${storageGb}GB ${inv.tipe_storage || "NVMe SSD"}`,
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

    const winnerSummary = document.getElementById("comp-winner-summary");
    winnerSummary.innerHTML = `
        <div style="--stagger-delay: 0ms" class="spec-scroll-bubble p-3.5 rounded-xl bg-cyan-500/15 border border-cyan-400/35 backdrop-blur-md"><span class="text-[10px] uppercase text-cyan-300 font-bold">Benchmark Tertinggi</span><p class="text-sm font-bold text-white">${highestPerf.name}</p><span class="text-xs text-slate-300 font-mono">Skor ${highestPerf.overallScore}/100</span></div>
        <div style="--stagger-delay: 80ms" class="spec-scroll-bubble p-3.5 rounded-xl bg-emerald-500/15 border border-emerald-400/35 backdrop-blur-md"><span class="text-[10px] uppercase text-emerald-300 font-bold">Price-to-Performance Terbaik</span><p class="text-sm font-bold text-white">${bestRatio.name}</p><span class="text-xs text-slate-300 font-mono">${bestRatio.priceToPerfRatio} pts / Juta Rp</span></div>
        <div style="--stagger-delay: 160ms" class="spec-scroll-bubble p-3.5 rounded-xl bg-purple-500/15 border border-purple-400/35 backdrop-blur-md"><span class="text-[10px] uppercase text-purple-300 font-bold">Komputasi GPU Tertinggi</span><p class="text-sm font-bold text-white">${highestGPU.name}</p><span class="text-xs text-slate-300 font-mono">${highestGPU.c2_gpu.toLocaleString("id-ID")} pts</span></div>
    `;
    observeScrollBubbles(winnerSummary);

    const ctx = document.getElementById("comparisonRadarChart").getContext("2d");
    if (radarChartInstance) radarChartInstance.destroy();
    const datasets = [
        { label: hwA.name, data: [hwA.singleCore, hwA.multiCore, hwA.gaming, hwA.efficiency, hwA.valueScore], backgroundColor: "rgba(6, 182, 212, 0.24)", borderColor: "#22d3ee", borderWidth: 2 },
        { label: hwB.name, data: [hwB.singleCore, hwB.multiCore, hwB.gaming, hwB.efficiency, hwB.valueScore], backgroundColor: "rgba(16, 185, 129, 0.24)", borderColor: "#34d399", borderWidth: 2 }
    ];
    if (hwC) datasets.push({ label: hwC.name, data: [hwC.singleCore, hwC.multiCore, hwC.gaming, hwC.efficiency, hwC.valueScore], backgroundColor: "rgba(168, 85, 247, 0.24)", borderColor: "#c084fc", borderWidth: 2 });

    radarChartInstance = new Chart(ctx, {
        type: "radar",
        data: { labels: ["Single-Core CPU", "Multi-Core CPU", "Benchmark GPU", "Efisiensi Daya", "Price-to-Perf"], datasets },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            animation: { duration: 450, easing: "easeOutQuart" },
            scales: { r: { min: 0, max: 100, ticks: { display: false }, grid: { color: "rgba(255,255,255,0.14)" }, angleLines: { color: "rgba(255,255,255,0.14)" }, pointLabels: { color: "#e2e8f0" } } },
            plugins: { legend: { position: "bottom", labels: { color: "#f1f5f9" } } }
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
        <div style="--stagger-delay: ${idx * 65}ms" class="spec-scroll-bubble p-3 rounded-xl bg-slate-900/70 border border-slate-800/80 space-y-1.5">
            <div class="flex justify-between text-xs"><span class="text-slate-200 font-semibold">${m.label}</span><span class="font-mono"><span class="text-cyan-300">A:${hwA[m.key]}</span> <span class="text-emerald-300">B:${hwB[m.key]}</span>${hwC ? ` <span class="text-purple-300">C:${hwC[m.key]}</span>` : ""}</span></div>
            <div class="w-full bg-white/10 h-2 rounded-full overflow-hidden"><div class="bg-cyan-400 h-full rounded-full transition-all duration-500" style="width:${hwA[m.key]}%"></div></div>
            <div class="w-full bg-white/10 h-2 rounded-full overflow-hidden"><div class="bg-emerald-400 h-full rounded-full transition-all duration-500" style="width:${hwB[m.key]}%"></div></div>
            ${hwC ? `<div class="w-full bg-white/10 h-2 rounded-full overflow-hidden"><div class="bg-purple-400 h-full rounded-full transition-all duration-500" style="width:${hwC[m.key]}%"></div></div>` : ""}
        </div>
    `).join("");
    observeScrollBubbles(barsContainer);

    const specRows = [
        { label: "Segmen Kelas", getVal: (d) => getTierBadgeHTML(d.tier) },
        { label: "Prosesor / Chipset (CPU)", getVal: (d) => d.cpu },
        { label: "Skor Benchmark CPU (C1)", getVal: (d) => `<span class="font-mono text-cyan-300">${d.c1_cpu.toLocaleString("id-ID")} pts</span>` },
        { label: "Kartu Grafis (GPU)", getVal: (d) => d.gpu },
        { label: "Skor Benchmark GPU (C2)", getVal: (d) => `<span class="font-mono text-emerald-300">${d.c2_gpu.toLocaleString("id-ID")} pts</span>` },
        { label: "Kapasitas RAM & Storage", getVal: (d) => `${d.ram} • ${d.storage}` },
        { label: "Harga Perangkat (C5)", getVal: (d) => `<strong class="text-white font-mono">${formatRupiah(d.price)}</strong>` },
        { label: "Rasio Price-to-Performance", getVal: (d) => `<strong class="text-emerald-300 font-mono">${d.priceToPerfRatio} pts / Juta Rp</strong>` }
    ];
    const specTableContainer = document.getElementById("comparison-spec-table");
    specTableContainer.innerHTML = `
        <table class="w-full text-left border-collapse text-xs">
            <thead><tr class="bg-slate-900 border-b border-white/15"><th class="py-3 px-4 text-slate-300">Parameter Kriteria</th><th class="py-3 px-4 text-cyan-300">${hwA.name}</th><th class="py-3 px-4 text-emerald-300">${hwB.name}</th>${hwC ? `<th class="py-3 px-4 text-purple-300">${hwC.name}</th>` : ""}</tr></thead>
            <tbody class="divide-y divide-white/10">${specRows.map((r, idx) => `<tr style="--stagger-delay: ${idx * 45}ms" class="spec-scroll-bubble hover:bg-white/10 transition-colors"><td class="py-2.5 px-4 text-slate-300 bg-white/5">${r.label}</td><td class="py-2.5 px-4 text-slate-100">${r.getVal(hwA)}</td><td class="py-2.5 px-4 text-slate-100">${r.getVal(hwB)}</td>${hwC ? `<td class="py-2.5 px-4 text-slate-100">${r.getVal(hwC)}</td>` : ""}</tr>`).join("")}</tbody>
        </table>
    `;
    observeScrollBubbles(specTableContainer);
}

// ==================== MODUL 4: MANAJEMEN INVENTARIS ASET ====================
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
        tbody.innerHTML = `<tr><td colspan="8" class="py-8 text-center text-slate-400 text-sm">Tidak ada data inventaris aset yang sesuai.</td></tr>`;
        return;
    }

    tbody.innerHTML = filtered.map((item, idx) => {
        const isChecked = selectedInventoryIds.includes(item.id);
        const perf = Number(item.skor_performa || 70);
        const seg = perf >= 85 ? "High-End" : perf >= 65 ? "Mid-Range" : "Low-End";
        return `
            <tr style="--stagger-delay: ${(idx % 8) * 50}ms" class="spec-scroll-bubble hover:bg-white/10 transition-colors ${isChecked ? "bg-cyan-400/15" : ""}">
                <td class="py-3 px-3 text-center"><input type="checkbox" ${isChecked ? "checked" : ""} onchange="toggleInventoryCompare(${item.id}, this)" class="w-4 h-4 rounded cursor-pointer"></td>
                <td class="py-3 px-3 font-mono text-xs text-cyan-300 font-semibold">${item.kode_aset}<span class="block text-[10px] text-slate-400 font-sans">${item.sistem_pendingin || ""}</span></td>
                <td class="py-3 px-3"><div class="font-semibold text-white">${item.nama_perangkat}</div><div class="mt-1">${getTierBadgeHTML(seg)}</div></td>
                <td class="py-3 px-3 text-xs text-slate-200">${item.prosesor_chipset}<span class="block text-slate-300">${item.gpu_grafis} • ${item.ram_gb}GB/${item.storage_gb}GB</span></td>
                <td class="py-3 px-3">${getStatusBadgeHTML(item.kondisi)}</td>
                <td class="py-3 px-3 text-xs text-slate-100 font-medium">${item.pemilik_divisi}</td>
                <td class="py-3 px-3 text-xs text-slate-300 max-w-[180px] truncate" title="${item.catatan_aset || '-'}">${item.catatan_aset || "-"}</td>
                <td class="py-3 px-3 text-right whitespace-nowrap">
                    <button onclick="quickCompare('Laptop', 'inv-${item.id}')" class="p-1.5 rounded-lg bg-white/10 hover:bg-white/20 text-purple-300 mr-1" title="Bandingkan"><i data-lucide="git-compare" class="w-4 h-4"></i></button>
                    <button onclick="openEditAssetModal(${item.id})" class="p-1.5 rounded-lg bg-white/10 hover:bg-white/20 text-cyan-300 mr-1" title="Update Status / Upgrade"><i data-lucide="edit-3" class="w-4 h-4"></i></button>
                    <button onclick="deleteAsset(${item.id})" class="p-1.5 rounded-lg bg-white/10 hover:bg-white/20 text-rose-300" title="Hapus Aset"><i data-lucide="trash-2" class="w-4 h-4"></i></button>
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
        }, 170);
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