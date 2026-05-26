// ── PRESET QUOTES ───────────────────────────────
const PRESETS = [
  "The only way to do great work is to love what you do. — Steve Jobs",
  "Innovation distinguishes between a leader and a follower. — Steve Jobs",
  "Life is what happens when you're busy making other plans. — John Lennon",
  "The future belongs to those who believe in the beauty of their dreams. — Eleanor Roosevelt",
  "It is during our darkest moments that we must focus to see the light. — Aristotle",
];

// ── UTILITY FUNCTIONS ───────────────────────────
function drawRoundedRect(ctx, x, y, width, height, radius) {
  ctx.beginPath();
  ctx.moveTo(x + radius, y);
  ctx.lineTo(x + width - radius, y);
  ctx.quadraticCurveTo(x + width, y, x + width, y + radius);
  ctx.lineTo(x + width, y + height - radius);
  ctx.quadraticCurveTo(x + width, y + height, x + width - radius, y + height);
  ctx.lineTo(x + radius, y + height);
  ctx.quadraticCurveTo(x, y + height, x, y + height - radius);
  ctx.lineTo(x, y + radius);
  ctx.quadraticCurveTo(x, y, x + radius, y);
  ctx.closePath();
}

function hexToRgb(hex) {
  const result = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(hex);
  return result ? {
    r: Number.parseInt(result[1], 16),
    g: Number.parseInt(result[2], 16),
    b: Number.parseInt(result[3], 16)
  } : { r: 46, g: 207, b: 160 };
}

// ── THEMES ──────────────────────────────────────
const THEMES = [
  {
    name: "Deep Teal",
    bg: "#03291F",
    text: "#E8FFF8",
    accent: "#2ECFA0",
    lightbg: "#062B1E",
    muted: "#7EC4AA",
  },
  {
    name: "Midnight",
    bg: "#0A0E27",
    text: "#F0F4FF",
    accent: "#00D9FF",
    lightbg: "#1A1F3A",
    muted: "#7D9FFF",
  },
  {
    name: "Sunset",
    bg: "#3D1E1E",
    text: "#FFE8D1",
    accent: "#FF6B4A",
    lightbg: "#5C2E2E",
    muted: "#FF9E7D",
  },
  {
    name: "Forest",
    bg: "#1A3A2A",
    text: "#E0F7F4",
    accent: "#4ECDC4",
    lightbg: "#2D5A4A",
    muted: "#7FDDCE",
  },
  {
    name: "Ocean",
    bg: "#0F2847",
    text: "#E8F4FF",
    accent: "#00B4FF",
    lightbg: "#1A3A5C",
    muted: "#7FCCFF",
  },
  {
    name: "Lavender",
    bg: "#2D1B4E",
    text: "#F5E8FF",
    accent: "#BB86FC",
    lightbg: "#3D2B5E",
    muted: "#D9B8FF",
  },
];

// ── STATE ────────────────────────────────────────
let state = {
  quote: PRESETS[0],
  theme: THEMES[0],
  format: "square", // 'square' (1:1) or 'story' (9:16)
};

// ── DOM ELEMENTS ─────────────────────────────────
const presetGrid = document.getElementById("presetGrid");
const customQuote = document.getElementById("customQuote");
const themeSwatches = document.getElementById("themeSwatches");
const formatBtns = document.getElementById("formatBtns");
const downloadBtn = document.getElementById("downloadBtn");
const canvas = document.getElementById("postCanvas");
const ctx = canvas.getContext("2d");
const canvasWrap = document.getElementById("canvasWrap");

// ── INITIALIZE ───────────────────────────────────
function init() {
  renderPresets();
  renderThemes();
  renderFormatButtons();
  setupEventListeners();
  redrawCanvas();
}

// ── RENDER PRESETS ──────────────────────────────
function renderPresets() {
  presetGrid.innerHTML = "";
  PRESETS.forEach((quote, idx) => {
    const btn = document.createElement("button");
    btn.className = "preset-btn";
    if (idx === 0) btn.classList.add("active");
    btn.textContent = quote;
    btn.addEventListener("click", () => selectPreset(quote, btn));
    presetGrid.appendChild(btn);
  });
}

function selectPreset(quote, btnEl) {
  state.quote = quote;
  customQuote.value = ""; // Clear custom input
  document.querySelectorAll(".preset-btn").forEach((b) => b.classList.remove("active"));
  btnEl.classList.add("active");
  redrawCanvas();
}

// ── RENDER THEMES ───────────────────────────────
function renderThemes() {
  themeSwatches.innerHTML = "";
  THEMES.forEach((theme, idx) => {
    const group = document.createElement("div");
    group.className = "swatch-group";

    const swatch = document.createElement("div");
    swatch.className = "swatch";
    if (idx === 0) swatch.classList.add("active");
    swatch.style.background = theme.bg;
    swatch.style.borderColor = "transparent";

    swatch.addEventListener("click", () => selectTheme(theme, swatch));

    const label = document.createElement("div");
    label.className = "swatch-label";
    label.textContent = theme.name;

    group.appendChild(swatch);
    group.appendChild(label);
    themeSwatches.appendChild(group);
  });
}

function selectTheme(theme, swatchEl) {
  state.theme = theme;
  document.querySelectorAll(".swatch").forEach((s) => s.classList.remove("active"));
  swatchEl.classList.add("active");
  redrawCanvas();
}

// ── RENDER FORMAT BUTTONS ────────────────────────
function renderFormatButtons() {
  const buttons = formatBtns.querySelectorAll(".fmt-btn");
  buttons.forEach((btn) => {
    btn.addEventListener("click", () => {
      const fmt = btn.dataset.fmt;
      state.format = fmt;
      buttons.forEach((b) => b.classList.remove("active"));
      btn.classList.add("active");
      redrawCanvas();
    });
  });
}

// ── SETUP EVENT LISTENERS ────────────────────────
function setupEventListeners() {
  customQuote.addEventListener("input", (e) => {
    state.quote = e.target.value || PRESETS[0];
    document.querySelectorAll(".preset-btn").forEach((b) => b.classList.remove("active"));
    redrawCanvas();
  });

  downloadBtn.addEventListener("click", downloadImage);
}

// ── REDRAW CANVAS ────────────────────────────────
function redrawCanvas() {
  const format = state.format;
  const width = 1080;
  const height = format === "square" ? 1080 : 1920;

  canvas.width = width;
  canvas.height = height;

  // Fill background
  ctx.fillStyle = state.theme.bg;
  ctx.fillRect(0, 0, width, height);

  // Add accent rectangle
  ctx.fillStyle = state.theme.accent;
  ctx.fillRect(0, 0, width, 8);

  // Draw quote text
  drawQuoteText(width, height);
}

function drawQuoteText(width, height) {
  // Draw decorative dots pattern
  drawDecorativeDots(width, height);

  // Draw AI WORKS pill at top
  drawAIWorksPill(width, height);

  // Draw opening quotation mark
  ctx.font = `bold 120px 'DM Serif Display', serif`;
  ctx.fillStyle = state.theme.accent;
  ctx.textAlign = "left";
  ctx.fillText('"', 60, 200);

  // Draw main quote text
  const padding = 100;
  const maxWidth = width - padding * 2;
  const fontSize = width === 1080 ? 46 : 54;

  // Word wrap
  const words = state.quote.split(" ");
  let lines = [];
  let currentLine = "";

  ctx.font = `bold ${fontSize}px 'DM Serif Display', serif`;
  ctx.fillStyle = state.theme.text;
  ctx.textAlign = "center";

  words.forEach((word) => {
    const testLine = currentLine + (currentLine ? " " : "") + word;
    const metrics = ctx.measureText(testLine);

    if (metrics.width > maxWidth && currentLine) {
      lines.push(currentLine);
      currentLine = word;
    } else {
      currentLine = testLine;
    }
  });
  if (currentLine) lines.push(currentLine);

  // Calculate vertical centering for quote
  const lineHeight = fontSize * 1.5;
  const totalHeight = lineHeight * lines.length;
  const startY = height / 2 - totalHeight / 2;

  // Draw quote lines
  lines.forEach((line, idx) => {
    const y = startY + idx * lineHeight;
    ctx.fillText(line, width / 2, y);
  });

  // Draw closing quotation mark on the right
  ctx.font = `bold 120px 'DM Serif Display', serif`;
  ctx.fillStyle = state.theme.accent;
  ctx.textAlign = "right";
  ctx.fillText('"', width - 60, height - 280);

  // Draw footer section
  drawFooter(width, height);
}

function drawDecorativeDots(width, height) {
  const dotRadius = 3;
  const rgb = hexToRgb(state.theme.accent);
  ctx.fillStyle = `rgba(${rgb.r}, ${rgb.g}, ${rgb.b}, 0.15)`;
  
  // Create a pattern of dots
  for (let x = 50; x < width; x += 80) {
    for (let y = 50; y < height; y += 80) {
      ctx.beginPath();
      ctx.arc(x, y, dotRadius, 0, Math.PI * 2);
      ctx.fill();
    }
  }
}

function drawAIWorksPill(width, height) {
  const pillWidth = 160;
  const pillHeight = 50;
  const x = width / 2 - pillWidth / 2;
  const y = 50;

  // Draw pill background (semi-transparent with border)
  ctx.strokeStyle = state.theme.accent;
  ctx.lineWidth = 2;
  
  const rgb = hexToRgb(state.theme.accent);
  ctx.fillStyle = `rgba(${rgb.r}, ${rgb.g}, ${rgb.b}, 0.1)`;
  
  drawRoundedRect(ctx, x, y, pillWidth, pillHeight, 25);
  ctx.fill();
  ctx.stroke();

  // Draw text
  ctx.font = `600 16px 'DM Sans', sans-serif`;
  ctx.fillStyle = state.theme.accent;
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText("AI WORKS", width / 2, y + pillHeight / 2);
}

function drawFooter(width, height) {
  const footerY = height - 120;
  
  // Draw separator line
  ctx.strokeStyle = state.theme.accent;
  ctx.lineWidth = 1;
  ctx.globalAlpha = 0.3;
  ctx.beginPath();
  ctx.moveTo(80, footerY);
  ctx.lineTo(width - 80, footerY);
  ctx.stroke();
  ctx.globalAlpha = 1;

  // Draw footer text
  ctx.font = `400 14px 'DM Sans', sans-serif`;
  ctx.fillStyle = state.theme.muted || state.theme.accent;
  ctx.textAlign = "center";
  ctx.textBaseline = "top";
  ctx.fillText("AI tips & tricks · under 3 minutes · every week", width / 2, footerY + 20);

  // Draw hashtag
  ctx.font = `500 16px 'DM Sans', sans-serif`;
  ctx.fillStyle = state.theme.accent;
  ctx.fillText("#AIWorks", width / 2, footerY + 50);
}

// ── DOWNLOAD IMAGE ───────────────────────────────
function downloadImage() {
  const link = document.createElement("a");
  link.href = canvas.toDataURL("image/png");
  const format = state.format === "square" ? "1x1" : "9x16";
  link.download = `ai-works-quote-${format}-${Date.now()}.png`;
  link.click();
}

// ── START ────────────────────────────────────────
init();
