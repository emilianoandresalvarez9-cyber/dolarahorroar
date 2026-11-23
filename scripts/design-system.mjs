// Sistema de Diseño Centralizado — Estilo Bento Fintech Esmeralda ("DólarAhorro AR")
// Inspirado en arquitectura Bento limpia: cápsula superior flotante, rail lateral en cápsulas,
// tarjeta esmeralda estilo Visa, gráfico de barras con trama diagonal y tabla minimalista.

export function getBentoStyles() {
  return `
    @import url('https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@400;500;600;700;800&display=swap');

    :root {
      /* Light Mode — Paleta Bento Fintech Esmeralda */
      --bg-light: #f2f4f3;
      --surface-light: #ffffff;
      --surface-soft-light: #f4f6f5;
      --surface-hover-light: #eaf2ee;
      --text-light: #111827;
      --text-muted-light: #7b8794;
      --text-decimal-light: #9aa3ad;
      --border-light: rgba(17, 24, 39, 0.06);
      --shadow-light: 0 10px 30px rgba(17, 24, 39, 0.035);
      --brand-light: #10894c;
      --brand-hover-light: #0c713e;
      --brand-deep-light: #0a5f34;
      --brand-soft-light: #e7f5ee;
      --bar-muted-light: #87bfa0;
      --bar-stripe-light: rgba(255, 255, 255, 0.22);

      /* Dark Mode — Adaptación Esmeralda Profunda */
      --bg-dark: #0a0f0d;
      --surface-dark: #121a16;
      --surface-soft-dark: #19241e;
      --surface-hover-dark: #1f2e26;
      --text-dark: #f3f7f5;
      --text-muted-dark: #93a69c;
      --text-decimal-dark: #63756c;
      --border-dark: rgba(255, 255, 255, 0.07);
      --shadow-dark: 0 12px 34px rgba(0, 0, 0, 0.35);
      --brand-dark: #19a960;
      --brand-hover-dark: #22c070;
      --brand-deep-dark: #0e6f3d;
      --brand-soft-dark: rgba(25, 169, 96, 0.16);
      --bar-muted-dark: #2a5b42;
      --bar-stripe-dark: rgba(255, 255, 255, 0.14);

      /* Tokens activos con fallback para navegadores sin light-dark() */
      --bg-canvas: var(--bg-light);
      --surface-card: var(--surface-light);
      --surface-soft: var(--surface-soft-light);
      --surface-hover: var(--surface-hover-light);
      --text-primary: var(--text-light);
      --text-muted: var(--text-muted-light);
      --text-decimal: var(--text-decimal-light);
      --border-color: var(--border-light);
      --card-shadow: var(--shadow-light);
      --brand-color: var(--brand-light);
      --brand-hover: var(--brand-hover-light);
      --brand-deep: var(--brand-deep-light);
      --brand-soft: var(--brand-soft-light);
      --bar-muted: var(--bar-muted-light);
      --bar-stripe: var(--bar-stripe-light);

      @media (prefers-color-scheme: dark) {
        --bg-canvas: var(--bg-dark);
        --surface-card: var(--surface-dark);
        --surface-soft: var(--surface-soft-dark);
        --surface-hover: var(--surface-hover-dark);
        --text-primary: var(--text-dark);
        --text-muted: var(--text-muted-dark);
        --text-decimal: var(--text-decimal-dark);
        --border-color: var(--border-dark);
        --card-shadow: var(--shadow-dark);
        --brand-color: var(--brand-dark);
        --brand-hover: var(--brand-hover-dark);
        --brand-deep: var(--brand-deep-dark);
        --brand-soft: var(--brand-soft-dark);
        --bar-muted: var(--bar-muted-dark);
        --bar-stripe: var(--bar-stripe-dark);
      }

      @supports (color: light-dark(white, black)) {
        --bg-canvas: light-dark(var(--bg-light), var(--bg-dark));
        --surface-card: light-dark(var(--surface-light), var(--surface-dark));
        --surface-soft: light-dark(var(--surface-soft-light), var(--surface-soft-dark));
        --surface-hover: light-dark(var(--surface-hover-light), var(--surface-hover-dark));
        --text-primary: light-dark(var(--text-light), var(--text-dark));
        --text-muted: light-dark(var(--text-muted-light), var(--text-muted-dark));
        --text-decimal: light-dark(var(--text-decimal-light), var(--text-decimal-dark));
        --border-color: light-dark(var(--border-light), var(--border-dark));
        --brand-color: light-dark(var(--brand-light), var(--brand-dark));
        --brand-hover: light-dark(var(--brand-hover-light), var(--brand-hover-dark));
        --brand-deep: light-dark(var(--brand-deep-light), var(--brand-deep-dark));
        --brand-soft: light-dark(var(--brand-soft-light), var(--brand-soft-dark));
        --bar-muted: light-dark(var(--bar-muted-light), var(--bar-muted-dark));
        --bar-stripe: light-dark(var(--bar-stripe-light), var(--bar-stripe-dark));
      }

      color-scheme: light dark;
      accent-color: var(--brand-color);
      --radius-card: 26px;
      --radius-pill: 999px;
      --radius-sm: 14px;

      &:has(> head > meta[name="color-scheme"][content="dark"]) {
        color-scheme: dark;
        --bg-canvas: var(--bg-dark);
        --surface-card: var(--surface-dark);
        --surface-soft: var(--surface-soft-dark);
        --surface-hover: var(--surface-hover-dark);
        --text-primary: var(--text-dark);
        --text-muted: var(--text-muted-dark);
        --text-decimal: var(--text-decimal-dark);
        --border-color: var(--border-dark);
        --card-shadow: var(--shadow-dark);
        --brand-color: var(--brand-dark);
        --brand-hover: var(--brand-hover-dark);
        --brand-deep: var(--brand-deep-dark);
        --brand-soft: var(--brand-soft-dark);
        --bar-muted: var(--bar-muted-dark);
        --bar-stripe: var(--bar-stripe-dark);
      }

      &:has(> head > meta[name="color-scheme"][content="light"]) {
        color-scheme: light;
        --bg-canvas: var(--bg-light);
        --surface-card: var(--surface-light);
        --surface-soft: var(--surface-soft-light);
        --surface-hover: var(--surface-hover-light);
        --text-primary: var(--text-light);
        --text-muted: var(--text-muted-light);
        --text-decimal: var(--text-decimal-light);
        --border-color: var(--border-light);
        --card-shadow: var(--shadow-light);
        --brand-color: var(--brand-light);
        --brand-hover: var(--brand-hover-light);
        --brand-deep: var(--brand-deep-light);
        --brand-soft: var(--brand-soft-light);
        --bar-muted: var(--bar-muted-light);
        --bar-stripe: var(--bar-stripe-light);
      }
    }

    .sr-only {
      position: absolute;
      inline-size: 1px;
      block-size: 1px;
      overflow: hidden;
      clip-path: inset(50%);
      white-space: nowrap;
    }

    /* Iconos del botón Claro/Oscuro sincronizados por CSS sin depender de JS */
    .theme-opt-light { display: none; }
    .theme-opt-dark { display: inline-flex; align-items: center; justify-content: center; }

    @media (prefers-color-scheme: dark) {
      :root:not(:has(> head > meta[name="color-scheme"][content="light"])) .theme-opt-light {
        display: inline-flex;
        align-items: center;
        justify-content: center;
      }
      :root:not(:has(> head > meta[name="color-scheme"][content="light"])) .theme-opt-dark {
        display: none;
      }
    }

    :root:has(> head > meta[name="color-scheme"][content="dark"]) .theme-opt-light {
      display: inline-flex;
      align-items: center;
      justify-content: center;
    }
    :root:has(> head > meta[name="color-scheme"][content="dark"]) .theme-opt-dark {
      display: none;
    }
    :root:has(> head > meta[name="color-scheme"][content="light"]) .theme-opt-light {
      display: none;
    }
    :root:has(> head > meta[name="color-scheme"][content="light"]) .theme-opt-dark {
      display: inline-flex;
      align-items: center;
      justify-content: center;
    }

    * {
      box-sizing: border-box;
      margin: 0;
      padding: 0;
    }

    body {
      font-family: 'Plus Jakarta Sans', system-ui, -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
      background-color: var(--bg-canvas);
      color: var(--text-primary);
      line-height: 1.5;
      accent-color: var(--brand-color);
      -webkit-font-smoothing: antialiased;
      padding: 1.25rem 1rem 4rem;
    }

    a {
      color: var(--brand-color);
      text-decoration: none;
      transition: color 0.18s ease, background-color 0.18s ease, transform 0.18s ease;
    }

    /* App Outer Shell */
    .app-shell {
      max-inline-size: 1280px;
      margin-inline: auto;
    }

    /* Floating Pill Top Navigation Bar */
    .top-pill-bar {
      background: var(--surface-card);
      border-radius: var(--radius-pill);
      border: 1px solid var(--border-color);
      box-shadow: var(--card-shadow);
      padding: 0.6rem 0.9rem 0.6rem 1.25rem;
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 1rem;
      margin-block-end: 1.5rem;
      position: sticky;
      inset-block-start: 0.75rem;
      z-index: 40;
      flex-wrap: wrap;
    }

    .brand-mark {
      display: inline-flex;
      align-items: center;
      gap: 0.6rem;
      font-weight: 800;
      font-size: 1.15rem;
      color: var(--brand-color);
      letter-spacing: -0.02em;
    }

    .brand-icon {
      inline-size: 34px;
      block-size: 34px;
      border-radius: 50%;
      background: var(--brand-color);
      color: #ffffff;
      display: inline-flex;
      align-items: center;
      justify-content: center;
      flex-shrink: 0;
    }

    .nav-pill-group {
      display: flex;
      align-items: center;
      gap: 0.2rem;
      background: var(--surface-soft);
      padding: 0.3rem;
      border-radius: var(--radius-pill);
      overflow-x: auto;
      max-inline-size: 100%;
    }

    .nav-pill-link {
      padding: 0.48rem 1rem;
      border-radius: var(--radius-pill);
      font-size: 0.87rem;
      font-weight: 600;
      color: var(--text-muted);
      white-space: nowrap;
    }

    .nav-pill-link:hover {
      color: var(--text-primary);
    }

    .nav-pill-link.active {
      background: var(--surface-card);
      color: var(--text-primary);
      box-shadow: 0 2px 10px rgba(0, 0, 0, 0.06);
    }

    .top-actions {
      display: flex;
      align-items: center;
      gap: 0.5rem;
    }

    .icon-circle-btn {
      inline-size: 40px;
      block-size: 40px;
      border-radius: 50%;
      background: var(--surface-soft);
      color: var(--text-primary);
      border: 1px solid var(--border-color);
      display: inline-flex;
      align-items: center;
      justify-content: center;
      cursor: pointer;
      flex-shrink: 0;
    }

    .icon-circle-btn:hover {
      background: var(--surface-hover);
      color: var(--brand-color);
    }

    .avatar-pill {
      display: inline-flex;
      align-items: center;
      gap: 0.45rem;
      padding: 0.25rem 0.75rem 0.25rem 0.3rem;
      border-radius: var(--radius-pill);
      background: var(--brand-soft);
      color: var(--brand-color);
      font-weight: 700;
      font-size: 0.82rem;
    }

    .avatar-dot {
      inline-size: 28px;
      block-size: 28px;
      border-radius: 50%;
      background: var(--brand-color);
      color: #fff;
      display: inline-flex;
      align-items: center;
      justify-content: center;
      font-size: 0.78rem;
      font-weight: 800;
    }

    /* Main Workspace Grid (Left Floating Icon Rail + Content) */
    .workspace-layout {
      display: grid;
      grid-template-columns: 64px minmax(0, 1fr);
      gap: 1.25rem;
      align-items: start;
    }

    @media (max-width: 900px) {
      .workspace-layout {
        grid-template-columns: 1fr;
      }
      .side-rail {
        flex-direction: row !important;
        justify-content: center;
        position: static !important;
      }
      .rail-capsule {
        flex-direction: row !important;
      }
    }

    .side-rail {
      display: flex;
      flex-direction: column;
      gap: 0.9rem;
      position: sticky;
      inset-block-start: 5.5rem;
    }

    .rail-capsule {
      background: var(--surface-card);
      border: 1px solid var(--border-color);
      box-shadow: var(--card-shadow);
      border-radius: var(--radius-pill);
      padding: 0.45rem;
      display: flex;
      flex-direction: column;
      align-items: center;
      gap: 0.35rem;
    }

    .rail-btn {
      inline-size: 44px;
      block-size: 44px;
      border-radius: 50%;
      display: inline-flex;
      align-items: center;
      justify-content: center;
      color: var(--text-muted);
      position: relative;
    }

    .rail-btn:hover {
      background: var(--surface-soft);
      color: var(--brand-color);
    }

    .rail-btn.active {
      background: var(--brand-color);
      color: #ffffff;
      box-shadow: 0 6px 16px rgba(16, 137, 76, 0.32);
    }

    /* Greeting / Page Header Bar */
    .greeting-row {
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      justify-content: space-between;
      gap: 1rem;
      margin-block-end: 1.35rem;
    }

    .greeting-title {
      font-size: clamp(1.5rem, 2.8vw, 2.15rem);
      font-weight: 700;
      letter-spacing: -0.025em;
      line-height: 1.2;
    }

    .greeting-title span.muted-name {
      color: var(--text-muted);
      font-weight: 500;
    }

    .greeting-controls {
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      gap: 0.65rem;
    }

    .white-pill-chip {
      background: var(--surface-card);
      border: 1px solid var(--border-color);
      box-shadow: var(--card-shadow);
      border-radius: var(--radius-pill);
      padding: 0.55rem 1.05rem;
      font-size: 0.85rem;
      font-weight: 600;
      color: var(--text-primary);
      display: inline-flex;
      align-items: center;
      gap: 0.5rem;
    }

    .white-pill-chip:hover {
      border-color: var(--brand-color);
      color: var(--brand-color);
    }

    .live-pulse {
      inline-size: 8px;
      block-size: 8px;
      border-radius: 50%;
      background: var(--brand-color);
      box-shadow: 0 0 0 4px var(--brand-soft);
    }

    /* Bento Cards & Grids */
    .bento-top-grid {
      display: grid;
      grid-template-columns: minmax(260px, 1.02fr) minmax(320px, 1.5fr) minmax(260px, 1.02fr);
      gap: 1.25rem;
      margin-block-end: 1.25rem;
    }

    .bento-2col {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(min(100%, 340px), 1fr));
      gap: 1.25rem;
      margin-block-end: 1.25rem;
    }

    .bento-3col {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(min(100%, 260px), 1fr));
      gap: 1rem;
      margin-block: 1rem;
    }

    .bento-stack {
      display: flex;
      flex-direction: column;
      gap: 1.25rem;
    }

    @media (max-width: 1120px) {
      .bento-top-grid {
        grid-template-columns: repeat(auto-fit, minmax(min(100%, 310px), 1fr));
      }
    }

    .bento-card {
      background: var(--surface-card);
      border-radius: var(--radius-card);
      border: 1px solid var(--border-color);
      box-shadow: var(--card-shadow);
      padding: 1.35rem;
      position: relative;
    }

    .card-header-row {
      display: flex;
      align-items: flex-start;
      justify-content: space-between;
      gap: 0.75rem;
      margin-block-end: 1rem;
    }

    .card-title {
      font-size: 1rem;
      font-weight: 700;
      color: var(--text-primary);
      line-height: 1.25;
    }

    .card-subtitle {
      font-size: 0.78rem;
      color: var(--text-muted);
      margin-block-start: 0.15rem;
    }

    .arrow-circle {
      inline-size: 36px;
      block-size: 36px;
      border-radius: 50%;
      background: var(--surface-soft);
      color: var(--text-primary);
      display: inline-flex;
      align-items: center;
      justify-content: center;
      flex-shrink: 0;
      font-size: 1rem;
    }

    .arrow-circle:hover {
      background: var(--brand-color);
      color: #ffffff;
    }

    /* Signature Emerald Visa/Cripto Card (from Reference) */
    .emerald-visa-card {
      background: linear-gradient(135deg, #1aa15a 0%, #0f8749 52%, #095b31 100%);
      color: #ffffff;
      border-radius: 22px;
      padding: 1.25rem;
      position: relative;
      overflow: hidden;
      box-shadow: 0 14px 28px rgba(15, 135, 73, 0.25);
    }

    .emerald-visa-card::after {
      content: "";
      position: absolute;
      inset-block-start: -40%;
      inset-inline-end: -20%;
      inline-size: 180px;
      block-size: 180px;
      border-radius: 50%;
      background: radial-gradient(circle, rgba(255, 255, 255, 0.22) 0%, transparent 70%);
      pointer-events: none;
    }

    .visa-top {
      display: flex;
      justify-content: space-between;
      align-items: center;
      margin-block-end: 0.85rem;
      font-weight: 800;
      letter-spacing: 0.04em;
      font-size: 0.95rem;
    }

    .visa-label {
      font-size: 0.76rem;
      opacity: 0.85;
      margin-block-end: 0.2rem;
    }

    .visa-amount {
      font-size: clamp(1.6rem, 2.5vw, 2.05rem);
      font-weight: 800;
      letter-spacing: -0.02em;
      margin-block-end: 1.1rem;
    }

    .visa-footer {
      display: flex;
      justify-content: space-between;
      align-items: center;
      font-size: 0.78rem;
      opacity: 0.9;
      font-weight: 600;
    }

    /* KPI Mini Pill Card ("Weekly Revenue" style) */
    .kpi-inline-row {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 0.75rem;
      margin-block-start: 0.45rem;
    }

    .kpi-value-lg {
      font-size: clamp(1.35rem, 2.2vw, 1.75rem);
      font-weight: 800;
      letter-spacing: -0.025em;
    }

    .kpi-value-lg .decimal-part {
      color: var(--text-decimal);
      font-weight: 600;
    }

    .emerald-badge {
      display: inline-flex;
      align-items: center;
      gap: 0.25rem;
      padding: 0.28rem 0.72rem;
      border-radius: var(--radius-pill);
      background: var(--brand-color);
      color: #ffffff;
      font-size: 0.76rem;
      font-weight: 700;
      white-space: nowrap;
    }

    .soft-badge {
      display: inline-flex;
      align-items: center;
      gap: 0.35rem;
      padding: 0.25rem 0.65rem;
      border-radius: var(--radius-pill);
      background: var(--brand-soft);
      color: var(--brand-color);
      font-size: 0.76rem;
      font-weight: 700;
    }

    /* Segmented Pill Toggle ("Monthly / Annually" style) */
    .segmented-toggle {
      display: inline-flex;
      align-items: center;
      background: var(--surface-soft);
      padding: 0.22rem;
      border-radius: var(--radius-pill);
      gap: 0.2rem;
    }

    .seg-btn {
      border: none;
      background: transparent;
      color: var(--text-muted);
      padding: 0.38rem 0.85rem;
      border-radius: var(--radius-pill);
      font-size: 0.78rem;
      font-weight: 700;
      cursor: pointer;
      font-family: inherit;
    }

    .seg-btn.active {
      background: var(--brand-color);
      color: #ffffff;
    }

    /* Signature Diagonal-Striped Bar Chart ("Engagement Rate" style) */
    .hatched-chart {
      display: grid;
      grid-template-columns: repeat(5, 1fr);
      align-items: end;
      gap: 0.85rem;
      block-size: 195px;
      padding-block: 2rem 0.4rem;
      padding-inline: 0.35rem;
    }

    .chart-col {
      display: flex;
      flex-direction: column;
      align-items: center;
      gap: 0.55rem;
      block-size: 100%;
      justify-content: flex-end;
      position: relative;
    }

    .chart-bar {
      inline-size: 100%;
      max-inline-size: 52px;
      border-radius: 999px;
      background-color: var(--bar-muted);
      background-image: repeating-linear-gradient(
        -45deg,
        transparent,
        transparent 6px,
        var(--bar-stripe) 6px,
        var(--bar-stripe) 11px
      );
      transition: height 0.35s ease, transform 0.2s ease;
      position: relative;
    }

    .chart-bar.is-peak {
      background-color: var(--brand-color);
      box-shadow: 0 10px 22px rgba(16, 137, 76, 0.28);
    }

    .chart-peak-dot {
      position: absolute;
      inset-block-start: -7px;
      inset-inline-start: 50%;
      transform: translateX(-50%);
      inline-size: 14px;
      block-size: 14px;
      border-radius: 50%;
      background: var(--brand-color);
      border: 3px solid var(--surface-card);
    }

    .chart-tooltip {
      position: absolute;
      inset-block-start: -36px;
      inset-inline-start: 50%;
      transform: translateX(-50%);
      background: var(--brand-color);
      color: #ffffff;
      font-size: 0.7rem;
      font-weight: 700;
      padding: 0.2rem 0.55rem;
      border-radius: var(--radius-pill);
      white-space: nowrap;
      box-shadow: 0 4px 10px rgba(16, 137, 76, 0.25);
    }

    .chart-label {
      font-size: 0.72rem;
      font-weight: 700;
      color: var(--text-muted);
      text-align: center;
    }

    /* Sparkline Area Card + Dual Action Pill ("Send / Receive" style) */
    .sparkline-wrap {
      margin-block: 0.75rem;
      block-size: 74px;
      inline-size: 100%;
    }

    .dual-action-pill {
      display: grid;
      grid-template-columns: 1fr 1fr;
      background: var(--surface-soft);
      padding: 0.28rem;
      border-radius: var(--radius-pill);
      gap: 0.25rem;
      margin-block-start: 0.65rem;
    }

    .dual-btn-primary {
      background: var(--brand-color);
      color: #ffffff;
      border-radius: var(--radius-pill);
      padding: 0.6rem 0.9rem;
      text-align: center;
      font-size: 0.84rem;
      font-weight: 700;
      display: inline-flex;
      align-items: center;
      justify-content: center;
      gap: 0.35rem;
    }

    .dual-btn-primary:hover {
      background: var(--brand-hover);
      color: #ffffff;
    }

    .dual-btn-secondary {
      background: var(--surface-card);
      color: var(--text-primary);
      border-radius: var(--radius-pill);
      padding: 0.6rem 0.9rem;
      text-align: center;
      font-size: 0.84rem;
      font-weight: 700;
      display: inline-flex;
      align-items: center;
      justify-content: center;
      gap: 0.35rem;
    }

    .dual-btn-secondary:hover {
      color: var(--brand-color);
    }

    /* Avatar Stack ("Mandatory Payments" style) */
    .avatar-stack {
      display: flex;
      align-items: center;
      gap: 0.45rem;
      margin-block-start: 0.85rem;
      flex-wrap: wrap;
    }

    .mini-avatar {
      inline-size: 38px;
      block-size: 38px;
      border-radius: 50%;
      background: var(--surface-soft);
      border: 2px solid var(--surface-card);
      display: inline-flex;
      align-items: center;
      justify-content: center;
      font-size: 0.76rem;
      font-weight: 800;
      color: var(--text-primary);
    }

    .mini-avatar.is-green {
      background: var(--brand-color);
      color: #ffffff;
    }

    /* Calculator Inputs & Pills */
    .calc-input-row {
      display: flex;
      align-items: center;
      gap: 0.65rem;
      background: var(--surface-soft);
      border: 1px solid var(--border-color);
      border-radius: 16px;
      padding: 0.45rem 0.85rem;
      margin-block: 0.5rem;
    }

    .calc-input-row input[type="number"] {
      border: none;
      background: transparent;
      color: var(--text-primary);
      font-family: inherit;
      font-size: 1.35rem;
      font-weight: 800;
      inline-size: 100%;
      outline: none;
    }

    .range-slider {
      inline-size: 100%;
      cursor: pointer;
      margin-block: 0.45rem;
    }

    .preset-pills {
      display: flex;
      flex-wrap: wrap;
      gap: 0.4rem;
      margin-block-start: 0.5rem;
    }

    .pill-btn {
      padding: 0.38rem 0.75rem;
      border-radius: var(--radius-pill);
      border: 1px solid var(--border-color);
      background: var(--surface-soft);
      color: var(--text-primary);
      font-family: inherit;
      font-size: 0.78rem;
      font-weight: 700;
      cursor: pointer;
    }

    .pill-btn:hover {
      background: var(--brand-color);
      color: #ffffff;
      border-color: var(--brand-color);
    }

    .cta-full {
      display: inline-flex;
      align-items: center;
      justify-content: center;
      gap: 0.45rem;
      inline-size: 100%;
      padding: 0.88rem 1.2rem;
      border-radius: var(--radius-pill);
      background: var(--brand-color);
      color: #ffffff;
      font-weight: 700;
      font-size: 0.92rem;
      margin-block-start: 0.75rem;
      box-shadow: 0 8px 20px rgba(16, 137, 76, 0.22);
    }

    .cta-full:hover {
      background: var(--brand-hover);
      color: #ffffff;
      transform: translateY(-1px);
    }

    .cta-outline {
      background: var(--surface-soft);
      color: var(--text-primary);
      box-shadow: none;
      border: 1px solid var(--border-color);
    }

    .cta-outline:hover {
      background: var(--surface-hover);
      color: var(--brand-color);
    }

    /* Progressive enhancement fallback for accent-color */
    @supports not (accent-color: var(--brand-color)) {
      input[type="range"] {
        -webkit-appearance: none;
        appearance: none;
        background: transparent;
      }
      input[type="range"]::-webkit-slider-runnable-track {
        width: 100%;
        height: 8px;
        background: linear-gradient(to right, var(--brand-color) var(--progress, 50%), #d1d5db var(--progress, 50%));
        border-radius: 999px;
      }
      input[type="range"]::-webkit-slider-thumb {
        -webkit-appearance: none;
        appearance: none;
        height: 16px;
        width: 16px;
        border-radius: 50%;
        background: var(--brand-color);
        cursor: pointer;
        margin-top: -4px;
      }
    }

    /* Responsive Minimalist Table ("Payment History" style + modern-web-guidance) */
    .table-wrapper {
      overflow: auto;
      max-inline-size: 100%;
      max-block-size: min(520px, 80vh);
      container-type: inline-size;
      margin-block-start: 0.75rem;
    }

    table {
      inline-size: 100%;
      border-collapse: separate;
      border-spacing: 0;
    }

    caption {
      position: absolute;
      inline-size: 1px;
      block-size: 1px;
      overflow: hidden;
      clip-path: inset(50%);
    }

    thead {
      position: sticky;
      inset-block-start: 0;
      z-index: 1;
      background: var(--surface-card);
    }

    thead th {
      font-size: 0.78rem;
      font-weight: 600;
      color: var(--text-muted);
      text-align: start;
      padding: 0.7rem 0.75rem;
      border-block-end: 1px solid var(--border-color);
    }

    tbody th, tbody td {
      padding: 0.9rem 0.75rem;
      border-block-end: 1px solid var(--border-color);
      font-size: 0.88rem;
      vertical-align: middle;
    }

    tbody tr:last-child th, tbody tr:last-child td {
      border-block-end: none;
    }

    tbody th {
      position: sticky;
      inset-inline-start: 0;
      background: var(--surface-card);
      text-align: start;
      font-weight: 700;
    }

    .row-brand {
      display: inline-flex;
      align-items: center;
      gap: 0.7rem;
    }

    .row-icon {
      inline-size: 36px;
      block-size: 36px;
      border-radius: 50%;
      background: var(--surface-soft);
      display: inline-flex;
      align-items: center;
      justify-content: center;
      font-size: 0.95rem;
      flex-shrink: 0;
    }

    .status-pill {
      display: inline-flex;
      align-items: center;
      gap: 0.4rem;
      padding: 0.25rem 0.65rem;
      border-radius: var(--radius-pill);
      background: var(--brand-soft);
      color: var(--brand-color);
      font-size: 0.78rem;
      font-weight: 700;
    }

    .status-dot {
      inline-size: 7px;
      block-size: 7px;
      border-radius: 50%;
      background: var(--brand-color);
    }

    @container (width < 600px) {
      table, thead, tbody, tr, th, td {
        display: block;
      }
      thead {
        /* MANDATORY: Hide column header from layout and screen readers. */
        display: none;
      }
      tr {
        margin-block-end: 0.9rem;
        border: 1px solid var(--border-color);
        border-radius: 16px;
        padding: 0.4rem 0.75rem;
      }
      tbody th {
        position: sticky;
        inset-block-start: 0;
        z-index: 2;
        border-block-end: 1px solid var(--border-color);
      }
      tbody td {
        border-block-end: none;
        padding-block: 0.45rem;
      }
      table {
        --label-2: "Cotización";
        --label-3: "Estado";
        --label-4: "Total / Acción";
      }
      td:nth-child(2)::before {
        content: var(--label-2) ": ";
        font-weight: 700;
        color: var(--text-muted);
      }
      td:nth-child(3)::before {
        content: var(--label-3) ": ";
        font-weight: 700;
        color: var(--text-muted);
      }
      td:nth-child(4)::before {
        content: var(--label-4) ": ";
        font-weight: 700;
        color: var(--text-muted);
      }
    }

    /* Link Chips & Directory Cards */
    .link-chip-grid {
      display: flex;
      flex-wrap: wrap;
      gap: 0.55rem;
      margin-block-start: 0.85rem;
    }

    .link-chip {
      padding: 0.48rem 0.95rem;
      background: var(--surface-soft);
      border: 1px solid var(--border-color);
      border-radius: var(--radius-pill);
      font-size: 0.83rem;
      font-weight: 600;
      color: var(--text-primary);
    }

    .link-chip:hover {
      background: var(--brand-color);
      color: #ffffff;
      border-color: var(--brand-color);
    }

    .service-tile {
      background: var(--surface-soft);
      border: 1px solid var(--border-color);
      border-radius: 20px;
      padding: 1rem 1.1rem;
      display: flex;
      flex-direction: column;
      gap: 0.35rem;
      color: inherit;
    }

    .service-tile:hover {
      background: var(--surface-card);
      border-color: var(--brand-color);
      box-shadow: var(--card-shadow);
      transform: translateY(-2px);
    }

    .faq-item {
      padding-block: 0.9rem;
      border-block-end: 1px solid var(--border-color);
    }

    .faq-item:last-child {
      border-block-end: none;
    }

    .numeric, .visa-amount, .kpi-value-lg, td, .chart-tooltip {
      font-variant-numeric: tabular-nums;
      font-feature-settings: "tnum";
    }

    @keyframes result-update {
      0% { opacity: 0.65; transform: translateY(3px); }
      100% { opacity: 1; transform: translateY(0); }
    }

    .result-updated {
      animation: result-update 220ms ease-out;
    }

    .alt-list {
      display: flex;
      flex-direction: column;
      gap: 0.5rem;
      margin-block-start: 0.9rem;
    }

    .alt-row {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 0.75rem;
      padding: 0.65rem 0.9rem;
      border-radius: 14px;
      background: var(--surface-soft);
      border: 1px solid var(--border-color);
      font-size: 0.84rem;
    }

    .alt-row strong {
      color: var(--text-primary);
    }

    .disclosure-note {
      font-size: 0.74rem;
      color: var(--text-muted);
      margin-block-start: 0.65rem;
    }

    @media (prefers-reduced-motion: reduce) {
      *, *::before, *::after {
        scroll-behavior: auto !important;
        animation-duration: 0.01ms !important;
        transition-duration: 0.01ms !important;
      }
    }

    .site-footer {
      margin-block-start: 2rem;
      padding: 1.5rem;
      background: var(--surface-card);
      border-radius: var(--radius-card);
      border: 1px solid var(--border-color);
      font-size: 0.84rem;
      color: var(--text-muted);
      display: flex;
      flex-wrap: wrap;
      justify-content: space-between;
      gap: 1rem;
    }

    .footer-links {
      display: flex;
      flex-wrap: wrap;
      gap: 0.75rem;
      font-weight: 600;
    }
  `;
}

export function renderBentoLayout({
  title,
  description,
  canonicalPath,
  activeNav = 'dashboard',
  greetingPrefix = 'Bienvenido a',
  greetingMuted = 'DólarAhorro AR',
  rates,
  monetization,
  bodyHtml,
  schemaJson
}) {
  const dateStr = new Date().toLocaleDateString('es-AR', {
    day: '2-digit',
    month: 'short',
    year: 'numeric'
  });

  const navItems = [
    { id: 'dashboard', label: 'Dashboard', href: '/index.html' },
    { id: 'servicios', label: 'Servicios USD', href: '/calculadora/dolar-steam.html' },
    { id: 'freelance', label: 'Freelancers', href: '/freelance/cobrar-payoneer-argentina.html' },
    { id: 'billeteras', label: 'Billeteras', href: '/billeteras-virtuales-hoy.html' },
    { id: 'kit', label: 'Kit Pro', href: '/kit-financiero-pro.html' },
    { id: 'latam', label: 'LATAM', href: '/latam/index.html' }
  ];

  const criptoFmt = new Intl.NumberFormat('es-AR', {
    style: 'currency',
    currency: 'ARS',
    maximumFractionDigits: 0
  }).format(rates?.cripto?.venta || 1205);

  return `<!DOCTYPE html>
<html lang="es-AR">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <meta name="color-scheme" content="light dark">
  <script>try{document.querySelector('meta[name="color-scheme"]').content=localStorage.getItem("color-scheme")??"light dark";}catch(e){}</script>
  <title>${title}</title>
  <meta name="description" content="${description}">
  <link rel="canonical" href="${monetization.siteUrl}${canonicalPath}">
  <meta property="og:title" content="${title}">
  <meta property="og:description" content="${description}">
  <meta property="og:type" content="website">
  <meta property="og:url" content="${monetization.siteUrl}${canonicalPath}">
  <style>${getBentoStyles()}</style>
  ${schemaJson ? `<script type="application/ld+json">${JSON.stringify(schemaJson)}</script>` : ''}
</head>
<body>
  <div class="app-shell">
    <!-- Floating Pill Top Bar -->
    <header class="top-pill-bar">
      <a href="/index.html" class="brand-mark">
        <span class="brand-icon" aria-hidden="true">
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="9"/><path d="M12 7v10M9 10.5c0-1.1 1.3-2 3-2s3 .9 3 2-1.3 2-3 2-3 .9-3 2 1.3 2 3 2 3-.9 3-2"/></svg>
        </span>
        <span>${monetization.siteName}</span>
      </a>

      <nav class="nav-pill-group" aria-label="Navegación principal">
        ${navItems
          .map(
            (item) =>
              `<a href="${item.href}" class="nav-pill-link ${activeNav === item.id ? 'active' : ''}">${item.label}</a>`
          )
          .join('')}
      </nav>

      <div class="top-actions">
        <button type="button" id="theme-toggle-btn" class="icon-circle-btn" title="Alternar modo claro / oscuro">
          <span class="theme-opt-light">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="4"/><path d="M12 2v2"/><path d="M12 20v2"/><path d="m4.93 4.93 1.41 1.41"/><path d="m17.66 17.66 1.41 1.41"/><path d="M2 12h2"/><path d="M20 12h2"/><path d="m6.34 17.66-1.41 1.41"/><path d="m19.07 4.93-1.41 1.41"/></svg>
            <span class="sr-only">Cambiar a modo claro</span>
          </span>
          <span class="theme-opt-dark">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9Z"/></svg>
            <span class="sr-only">Cambiar a modo oscuro</span>
          </span>
        </button>
        <a href="/marketing/centro-distribucion.html" class="icon-circle-btn" title="Centro de Distribución Viral & RSS" aria-label="Centro de Distribución Viral">
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 11a9 9 0 0 1 9 9"/><path d="M4 4a16 16 0 0 1 16 16"/><circle cx="5" cy="19" r="1"/></svg>
        </a>
        <a href="/calculadora-monotributo-categorias.html" class="icon-circle-btn" title="Calculadoras Nacionales (Aguinaldo, Alquiler, Monotributo)" aria-label="Calculadoras Nacionales">
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9"/><path d="M13.73 21a2 2 0 0 1-3.46 0"/></svg>
        </a>
        <a href="/panel-ingresos.html" class="avatar-pill" title="Abrir Panel de Ingresos $100k - $5M ARS/mes">
          <span class="avatar-dot">AR</span>
          <span>Panel $100k+</span>
        </a>
      </div>
    </header>

    <div class="workspace-layout">
      <!-- Floating Vertical Icon Rail -->
      <aside class="side-rail" aria-label="Accesos rápidos del panel">
        <div class="rail-capsule">
          <a href="/index.html" class="rail-btn ${activeNav === 'dashboard' ? 'active' : ''}" title="Dashboard Principal">
            <svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2"><rect x="3" y="3" width="7" height="7" rx="2"/><rect x="14" y="3" width="7" height="7" rx="2"/><rect x="3" y="14" width="7" height="7" rx="2"/><rect x="14" y="14" width="7" height="7" rx="2"/></svg>
          </a>
          <a href="/billeteras-virtuales-hoy.html" class="rail-btn ${activeNav === 'billeteras' ? 'active' : ''}" title="Billeteras Virtuales TNA">
            <svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2"><path d="M3 3v18h18"/><path d="m19 9-5 5-4-4-3 3"/></svg>
          </a>
          <a href="/freelance/cobrar-payoneer-argentina.html" class="rail-btn ${activeNav === 'freelance' ? 'active' : ''}" title="Freelancers USD">
            <svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2"><rect x="2" y="5" width="20" height="14" rx="3"/><path d="M16 12h.01"/></svg>
          </a>
          <a href="/calculadora-aguinaldo-sac.html" class="rail-btn ${activeNav === 'nacionales' ? 'active' : ''}" title="Aguinaldo, Alquiler y Monotributo">
            <svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2"><rect x="4" y="2" width="16" height="20" rx="2"/><line x1="8" x2="16" y1="6" y2="6"/><line x1="8" x2="10" y1="10" y2="10"/><line x1="14" x2="16" y1="10" y2="10"/><line x1="8" x2="10" y1="14" y2="14"/><line x1="14" x2="16" y1="14" y2="14"/></svg>
          </a>
        </div>

        <div class="rail-capsule">
          <a href="/kit-financiero-pro.html" class="rail-btn ${activeNav === 'kit' ? 'active' : ''}" title="Kit Financiero Pro">
            <svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/></svg>
          </a>
          <a href="/latam/index.html" class="rail-btn ${activeNav === 'latam' ? 'active' : ''}" title="Expansión Multi-País LATAM">
            <svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2"><circle cx="12" cy="12" r="10"/><line x1="2" x2="22" y1="12" y2="12"/><path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z"/></svg>
          </a>
          <a href="/marketing/centro-distribucion.html" class="rail-btn ${activeNav === 'marketing' ? 'active' : ''}" title="Centro de Tráfico Viral & RSS">
            <svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2"><path d="M22 2 11 13"/><polygon points="22 2 15 22 11 13 2 9 22 2"/></svg>
          </a>
        </div>

        <div class="rail-capsule">
          <a href="/panel-ingresos.html" class="rail-btn ${activeNav === 'panel' ? 'active' : ''}" title="Panel Maestro de Ingresos y Referidos">
            <svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2"><circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 2.83-2.83l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z"/></svg>
          </a>
        </div>
      </aside>

      <!-- Main Bento Canvas -->
      <main>
        <div class="greeting-row">
          <h1 class="greeting-title">${greetingPrefix}, <span class="muted-name">${greetingMuted}</span></h1>
          <div class="greeting-controls">
            <span class="white-pill-chip">
              <span class="live-pulse" aria-hidden="true"></span>
              <span>${dateStr} · Dólar Cripto <strong data-rate="cripto">${criptoFmt}</strong></span>
            </span>
            <a href="${monetization.affiliates.cryptoCardPrimary.url}" target="_blank" rel="noopener sponsored" class="white-pill-chip">
              <span>+ Abrir Tarjeta 0% Impuestos</span>
            </a>
          </div>
        </div>

        ${bodyHtml}

        <footer class="site-footer">
          <div>
            <strong>${monetization.siteName}</strong> · ${monetization.brandTagline}. Cotizaciones actualizadas en tiempo real.
          </div>
          <div class="footer-links">
            <a href="/index.html">Dashboard</a>
            <a href="/calculadora-aguinaldo-sac.html">Aguinaldo</a>
            <a href="/calculadora-alquiler-icl-ipc.html">Alquileres</a>
            <a href="/calculadora-monotributo-categorias.html">Monotributo</a>
            <a href="/calculadora-plazo-fijo-vs-dolar.html">Plazo Fijo</a>
            <a href="/kit-financiero-pro.html">Kit Pro</a>
            <a href="/latam/index.html">LATAM</a>
            <a href="/panel-ingresos.html">Panel $100k+</a>
            <a href="/feed.xml">RSS</a>
            <a href="/api/cotizaciones.json">API</a>
            <a href="/sitemap.xml">Sitemap</a>
          </div>
        </footer>
      </main>
    </div>
  </div>

  <script>
    window.__RATES__ = ${JSON.stringify(rates)};
    async function refreshLiveRates() {
      try {
        const res = await fetch('https://dolarapi.com/v1/dolares');
        if (!res.ok) return;
        const list = await res.json();
        for (const item of list) {
          if (item.casa && item.venta) {
            window.__RATES__[item.casa] = { compra: Number(item.compra || item.venta), venta: Number(item.venta) };
            document.querySelectorAll('[data-rate="' + item.casa + '"]').forEach((el) => {
              el.textContent = new Intl.NumberFormat('es-AR', { style: 'currency', currency: 'ARS', maximumFractionDigits: 0 }).format(item.venta);
            });
          }
        }
        if (typeof window.recalculateCurrentPage === 'function') {
          window.recalculateCurrentPage();
        }
      } catch (e) {}
    }
    refreshLiveRates();
    (function initThemeToggle() {
      const meta = document.querySelector('meta[name="color-scheme"]');
      const btn = document.getElementById('theme-toggle-btn');
      if (!meta || !btn) return;
      const getSystem = () => (window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light');
      const getStored = () => {
        try {
          const v = localStorage.getItem('color-scheme');
          return v === 'light' || v === 'dark' ? v : null;
        } catch (e) { return null; }
      };
      btn.addEventListener('click', () => {
        const currentStored = getStored();
        const rendered = currentStored || getSystem();
        const target = rendered === 'dark' ? 'light' : 'dark';
        const sys = getSystem();
        if (target === sys) {
          try { localStorage.removeItem('color-scheme'); } catch (e) {}
          meta.content = 'light dark';
        } else {
          try { localStorage.setItem('color-scheme', target); } catch (e) {}
          meta.content = target;
        }
      });
      window.addEventListener('storage', (ev) => {
        if (ev.key === 'color-scheme') {
          meta.content = ev.newValue === 'light' || ev.newValue === 'dark' ? ev.newValue : 'light dark';
        }
      });
    })();
    if (!CSS.supports('accent-color', '#000')) {
      document.querySelectorAll('input[type="range"]').forEach((slider) => {
        const updateProgress = () => {
          const min = Number(slider.min || 0);
          const max = Number(slider.max || 100);
          const val = Number(slider.value || 0);
          const pct = Math.round(((val - min) / (max - min)) * 100);
          slider.style.setProperty('--progress', pct + '%');
        };
        slider.addEventListener('input', updateProgress);
        updateProgress();
      });
    }
  </script>
</body>
</html>`;
}
