// js/share.js

/**
 * Рисует «Карту дня» в стиле постера:
 * фон + звёзды + заголовок + веер из 3 карт + плашка с текстом.
 * Высота плашки подстраивается под длину описания.
 * @param {Object} card — объект карты (name, image, isReversed, upright, reversed_description, ...)
 * @returns {Promise<Blob>}
 */
export async function generateShareImage(card) {
  const W = 1000;
  const H = 1200;

  const canvas = document.createElement("canvas");
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext("2d");

  // --- Фон ---
  const bgGrad = ctx.createLinearGradient(0, 0, 0, H);
  bgGrad.addColorStop(0, "#020208");
  bgGrad.addColorStop(0.55, "#07101f");
  bgGrad.addColorStop(1, "#020208");
  ctx.fillStyle = bgGrad;
  ctx.fillRect(0, 0, W, H);

  // --- Звёзды ---
  for (let i = 0; i < 220; i++) {
    const x = Math.random() * W;
    const y = Math.random() * H;
    const r = Math.random() * 1.8 + 0.4;
    const alpha = Math.random() * 0.7 + 0.15;
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fillStyle = `rgba(255,255,255,${alpha})`;
    ctx.fill();
  }

  // --- Заголовок ---
  ctx.save();
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillStyle = "#ffffff";
  ctx.shadowColor = "rgba(255,255,255,0.25)";
  ctx.shadowBlur = 10;
  ctx.font = "italic 700 64px 'Majestic', 'Brush Script MT', cursive";
  ctx.fillText("Карта Таро дня", W / 2, 95);
  ctx.restore();

  // --- Загрузка картинок ---
  const [frontImg, backImg] = await Promise.all([
    loadImage(card.image),
    loadImage("img/back.jpg"),
  ]);

  // --- Геометрия ---
  const cardW = 300;
  const cardH = 530;
  const centerX = W / 2;
  const cardTopY = 170;

  const panelX = 85;
  const panelY = cardTopY + cardH - 55; // 645
  const panelW = W - panelX * 2;

  // --- Текст заранее (чтобы посчитать высоту плашки) ---
  const reversed = !!card.isReversed;
  const nameText = `${card.name} (${reversed ? "Перевёрнутая" : "Прямая"})`;
  const meaning = reversed ? card.reversed : card.upright;
  const description = reversed
    ? card.reversed_description
    : card.upright_description;

  // Параметры описания
  const descStartY = panelY + 238;
  const descLineH = 41;
  const descMaxLines = 5;
  const descMaxWidth = panelW - 110;

  // Измеряем, сколько строк займёт описание
  ctx.font = "29px 'San-Francisco', 'Segoe UI', sans-serif";
  const descEndY = measureWrapEnd(
    ctx,
    description,
    descMaxWidth,
    descStartY,
    descLineH,
    descMaxLines
  );

  // Высота плашки: минимум 360, иначе по тексту + 40px запаса
  const panelH = Math.max(360, descEndY - panelY + 40);

  // =========================================================
  // 1) БОКОВЫЕ КАРТЫ — первыми (уйдут под плашку)
  // =========================================================
  drawTiltedCard(ctx, backImg, centerX - 225, cardTopY + 40, cardW, cardH, -0.28);
  drawTiltedCard(ctx, backImg, centerX + 225, cardTopY + 40, cardW, cardH, 0.28);

  // =========================================================
  // 2) ПЛАШКА — непрозрачная, перекрывает низ боковых
  // =========================================================
  ctx.save();
  roundRect(ctx, panelX, panelY, panelW, panelH, 34);
  ctx.fillStyle = "#121e42";
  ctx.fill();
  ctx.strokeStyle = "rgba(255, 215, 0, 0.12)";
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.restore();

  // =========================================================
  // 3) ЦЕНТРАЛЬНАЯ КАРТА — поверх плашки
  // =========================================================
  drawCenterCard(
    ctx,
    frontImg,
    centerX - cardW / 2,
    cardTopY,
    cardW,
    cardH,
    reversed
  );

  // =========================================================
  // 4) ТЕКСТ — поверх плашки
  // =========================================================
  ctx.textAlign = "center";

  // Название
  ctx.fillStyle = "#ffd700";
  ctx.font = "bold 44px 'San-Francisco', 'Segoe UI', sans-serif";
  ctx.fillText(nameText, W / 2, panelY + 130);

  // Значение
  ctx.fillStyle = "#a9b6cc";
  ctx.font = "29px 'San-Francisco', 'Segoe UI', sans-serif";
  ctx.fillText(meaning, W / 2, panelY + 182);

  // Описание
  ctx.fillStyle = "#ffffff";
  ctx.font = "29px 'San-Francisco', 'Segoe UI', sans-serif";
  wrapText(
    ctx,
    description,
    W / 2,
    descStartY,
    descMaxWidth,
    descLineH,
    descMaxLines
  );

  // --- Брендинг ---
  ctx.fillStyle = "rgba(150, 110, 220, 0.9)";
  ctx.font = "bold 24px 'San-Francisco', 'Segoe UI', sans-serif";
  ctx.fillText("Таро Рандомайзер", W / 2, H - 34);

  return new Promise((resolve) => {
    canvas.toBlob((blob) => resolve(blob), "image/png");
  });
}

// --- Отрисовка наклонённой карты (рубашка) ---
function drawTiltedCard(ctx, img, cx, cy, w, h, angle) {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.rotate(angle);

  ctx.shadowColor = "rgba(0,0,0,0.65)";
  ctx.shadowBlur = 28;
  ctx.shadowOffsetY = 12;

  roundRect(ctx, -w / 2, 0, w, h, 14);
  ctx.fillStyle = "#000";
  ctx.fill();

  ctx.shadowColor = "transparent";
  ctx.save();
  roundRect(ctx, -w / 2, 0, w, h, 14);
  ctx.clip();
  ctx.drawImage(img, -w / 2, 0, w, h);
  ctx.restore();

  ctx.restore();
}

// --- Отрисовка центральной карты (лицом) ---
function drawCenterCard(ctx, img, x, y, w, h, isReversed) {
  ctx.save();

  ctx.shadowColor = "rgba(0,0,0,0.75)";
  ctx.shadowBlur = 38;
  ctx.shadowOffsetY = 16;

  roundRect(ctx, x, y, w, h, 14);
  ctx.fillStyle = "#000";
  ctx.fill();

  ctx.shadowColor = "transparent";

  ctx.save();
  roundRect(ctx, x, y, w, h, 14);
  ctx.clip();

  if (isReversed) {
    ctx.translate(x + w / 2, y + h / 2);
    ctx.rotate(Math.PI);
    ctx.drawImage(img, -w / 2, -h / 2, w, h);
  } else {
    ctx.drawImage(img, x, y, w, h);
  }
  ctx.restore();

  roundRect(ctx, x, y, w, h, 14);
  ctx.strokeStyle = "rgba(255, 215, 0, 0.25)";
  ctx.lineWidth = 2;
  ctx.stroke();

  ctx.restore();
}

// --- Вспомогательные ---
function loadImage(src) {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.crossOrigin = "anonymous";
    img.onload = () => resolve(img);
    img.onerror = reject;
    img.src = src;
  });
}

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

/**
 * Рисует текст с переносом строк. Возвращает последнюю Y-координату.
 */
function wrapText(ctx, text, centerX, startY, maxWidth, lineHeight, maxLines) {
  const words = String(text || "").split(" ");
  let line = "";
  let y = startY;
  let lines = 0;

  for (let i = 0; i < words.length; i++) {
    const testLine = line + words[i] + " ";
    const metrics = ctx.measureText(testLine);
    if (metrics.width > maxWidth && i > 0) {
      if (lines >= maxLines - 1) {
        line = line.trim();
        if (line.length > 3) line = line.slice(0, -3) + "…";
        ctx.fillText(line, centerX, y);
        return y;
      }
      ctx.fillText(line.trim(), centerX, y);
      line = words[i] + " ";
      y += lineHeight;
      lines++;
    } else {
      line = testLine;
    }
  }
  ctx.fillText(line.trim(), centerX, y);
  return y;
}

/**
 * Считает, на какой Y закончится текст (без отрисовки).
 */
function measureWrapEnd(ctx, text, maxWidth, startY, lineHeight, maxLines) {
  const words = String(text || "").split(" ");
  let line = "";
  let y = startY;
  let lines = 0;

  for (let i = 0; i < words.length; i++) {
    const testLine = line + words[i] + " ";
    const metrics = ctx.measureText(testLine);
    if (metrics.width > maxWidth && i > 0) {
      if (lines >= maxLines - 1) {
        return y;
      }
      line = words[i] + " ";
      y += lineHeight;
      lines++;
    } else {
      line = testLine;
    }
  }
  return y;
}

/**
 * Скачать Blob как файл.
 */
export function downloadBlob(blob, filename = "card-of-day.png") {
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

/**
 * Поделиться картинкой: Web Share API с фолбэком на скачивание.
 */
export async function shareCardImage(blob, card) {
  const file = new File([blob], "card-of-day.png", { type: "image/png" });
  const reversed = !!card.isReversed;
  const shareData = {
    title: "Моя карта дня",
    text: `Мне выпала ${card.name}${reversed ? " (перевёрнутая)" : ""}`,
    files: [file],
  };

  if (navigator.canShare && navigator.canShare(shareData)) {
    try {
      await navigator.share(shareData);
      return { shared: true };
    } catch (err) {
      if (err.name === "AbortError") return { shared: false, aborted: true };
    }
  }

  downloadBlob(blob, "card-of-day.png");
  return { shared: false, downloaded: true };
}
