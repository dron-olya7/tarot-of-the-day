// js/share.js

/**
 * Рисует карту дня на canvas и возвращает Promise<Blob>.
 * @param {Object} card — объект карты (name, image, reversed, upright, reversed_description, ...)
 * @returns {Promise<Blob>}
 */
export async function generateShareImage(card) {
  const W = 1080;
  const H = 1920;

  const canvas = document.createElement("canvas");
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext("2d");

  // --- Фон: градиент ---
  const bgGrad = ctx.createLinearGradient(0, 0, 0, H);
  bgGrad.addColorStop(0, "#0a0a1a");
  bgGrad.addColorStop(0.5, "#16213e");
  bgGrad.addColorStop(1, "#0a0a1a");
  ctx.fillStyle = bgGrad;
  ctx.fillRect(0, 0, W, H);

  // --- Звёзды ---
  for (let i = 0; i < 200; i++) {
    const x = Math.random() * W;
    const y = Math.random() * H;
    const r = Math.random() * 2 + 0.5;
    const alpha = Math.random() * 0.6 + 0.2;
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fillStyle = `rgba(255,255,255,${alpha})`;
    ctx.fill();
  }

  // --- Заголовок ---
  ctx.fillStyle = "#ffd700";
  ctx.font = "bold 56px 'Majestic', serif";
  ctx.textAlign = "center";
  ctx.fillText("Карта дня", W / 2, 140);

  // --- Загрузка карты ---
  const img = await loadImage(card.image);

  const cardW = 560;
  const cardH = 960;
  const cardX = (W - cardW) / 2;
  const cardY = 220;

  // Тень под картой
  ctx.save();
  ctx.shadowColor = "rgba(0,0,0,0.7)";
  ctx.shadowBlur = 40;
  ctx.shadowOffsetY = 20;
  ctx.fillStyle = "#000";
  roundRect(ctx, cardX, cardY, cardW, cardH, 16);
  ctx.fill();
  ctx.restore();

  // Сама карта (с учётом перевёрнутости)
  ctx.save();
  roundRect(ctx, cardX, cardY, cardW, cardH, 16);
  ctx.clip();

  if (card.reversed) {
    ctx.translate(cardX + cardW / 2, cardY + cardH / 2);
    ctx.rotate(Math.PI);
    ctx.drawImage(img, -cardW / 2, -cardH / 2, cardW, cardH);
  } else {
    ctx.drawImage(img, cardX, cardY, cardW, cardH);
  }
  ctx.restore();

  // --- Название ---
  ctx.fillStyle = "#ffd700";
  ctx.font = "bold 42px 'San-Francisco', sans-serif";
  ctx.textAlign = "center";
  const nameText = `${card.name} ${card.reversed ? "(Перевёрнутая)" : "(Прямая)"}`;
  ctx.fillText(nameText, W / 2, 1260);

  // --- Значение (краткое) ---
  const meaning = card.reversed ? card.reversed : card.upright;
  ctx.fillStyle = "#c0c0c0";
  ctx.font = "28px 'San-Francisco', sans-serif";
  ctx.fillText(meaning, W / 2, 1320);

  // --- Описание (с переносом строк) ---
  const description = card.reversed
    ? card.reversed_description
    : card.upright_description;
  ctx.fillStyle = "#ffffff";
  ctx.font = "26px 'San-Francisco', sans-serif";
  wrapText(ctx, description, W / 2, 1400, W - 160, 38, 4);

  // --- Брендинг ---
  ctx.fillStyle = "#65308d";
  ctx.font = "bold 24px 'San-Francisco', sans-serif";
  ctx.fillText("Таро Рандомайзер", W / 2, H - 60);

  // --- В Blob ---
  return new Promise((resolve) => {
    canvas.toBlob((blob) => resolve(blob), "image/png");
  });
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

function wrapText(ctx, text, centerX, startY, maxWidth, lineHeight, maxLines) {
  const words = text.split(" ");
  let line = "";
  let y = startY;
  let lines = 0;

  for (let i = 0; i < words.length; i++) {
    const testLine = line + words[i] + " ";
    const metrics = ctx.measureText(testLine);
    if (metrics.width > maxWidth && i > 0) {
      if (lines >= maxLines - 1) {
        // последняя строка — обрезаем с многоточием
        line = line.trim();
        if (line.length > 3) line = line.slice(0, -3) + "…";
        ctx.fillText(line, centerX, y);
        return;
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
  const shareData = {
    title: "Моя карта дня",
    text: `Мне выпала ${card.name}${card.reversed ? " (перевёрнутая)" : ""}`,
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

  // Фолбэк — скачать
  downloadBlob(blob, "card-of-day.png");
  return { shared: false, downloaded: true };
}