// js/card-of-day.js
import { loadTarotDeck, tarotDeck } from "./deck.js";
import { getCookie, todayStr, setCookieUntilMidnight } from "./cookies.js";
import { createFlipCard, cardDescriptionHTML } from "./card-ui.js";
import { generateShareImage, downloadBlob, shareCardImage } from "./share.js";
import { saveSeenCard } from "./seen.js";

let mainCard = null;
let reversed = false;
let shareBlob = null;

// 1) В drawCard() — нормализуем boolean и сбрасываем кэш картинки
function drawCard(forceShow = false) {
  if (tarotDeck.length === 0) return;

  const lastDrawDate = getCookie("lastDrawDate");
  const savedCardData = getCookie("savedCard");
  const today = todayStr();

  if (lastDrawDate === today && savedCardData) {
    const saved = JSON.parse(savedCardData);
    mainCard = tarotDeck.find((card) => card.name === saved.name);
    reversed = saved.reversed === true;

    if (!mainCard) {
      console.error("Ошибка загрузки сохранённой карты 😔");
      return;
    }
  } else {
    const randomIndex = Math.floor(Math.random() * tarotDeck.length);
    reversed = Math.random() > 0.5;
    mainCard = tarotDeck[randomIndex];

    setCookieUntilMidnight("lastDrawDate", today);
    setCookieUntilMidnight(
      "savedCard",
      JSON.stringify({ name: mainCard.name, reversed }),
    );
  }

  shareBlob = null;
  renderCard(forceShow);
}

function renderCard(instant = false) {
  const controls = document.getElementById("controls");
  const taroReading = document.getElementById("taroReading");
  const taroImages = document.getElementById("taroImages");
  const taroDescription = document.getElementById("taroDescription");

  if (!controls || !taroReading || !taroImages || !taroDescription) return;

  controls.classList.add("hidden");
  taroReading.classList.remove("hidden");

  taroImages.innerHTML = "";
  taroDescription.innerHTML = "";

  const cardWithState = { ...mainCard, isReversed: reversed };
  saveSeenCard(cardWithState.name);

  // Левая — рубашка, класс card-wrapper card-1
  const left = document.createElement("div");
  left.className = "card-wrapper card-1";
  left.innerHTML = `<img class="card-image" src="img/back.jpg" alt="Рубашка карты">`;
  taroImages.appendChild(left);

  // Центральная — flip-карта, + классы card-wrapper card-2
  const center = createFlipCard(cardWithState, {
    revealDelay: instant ? 0 : 400,
  });
  center.classList.add("card-wrapper", "card-2");
  taroImages.appendChild(center);

  // Правая — рубашка, класс card-wrapper card-3
  const right = document.createElement("div");
  right.className = "card-wrapper card-3";
  right.innerHTML = `<img class="card-image" src="img/back.jpg" alt="Рубашка карты">`;
  taroImages.appendChild(right);

  // Описание
  const desc = document.createElement("div");
  desc.innerHTML = cardDescriptionHTML(cardWithState);
  setTimeout(
    () => {
      taroDescription.appendChild(desc);
    },
    instant ? 0 : 1100,
  );
}

/**
 * Боковая карта — рубашкой вверх, с анимацией выезда.
 * @param {"card-left"|"card-right"} sideClass
 */
function buildSideCard(sideClass) {
  const wrapper = document.createElement("div");
  wrapper.className = `side-card ${sideClass}`;

  const inner = document.createElement("div");
  inner.className = "side-card-inner";

  const img = document.createElement("img");
  img.src = "img/back.jpg";
  img.alt = "Рубашка карты";

  inner.appendChild(img);
  wrapper.appendChild(inner);
  return wrapper;
}

// --- Шеринг ---
async function ensureShareBlob() {
  if (shareBlob) return shareBlob;
  const cardWithState = { ...mainCard, isReversed: reversed };
  shareBlob = await generateShareImage(cardWithState);
  return shareBlob;
}

async function onShareClick() {
  const btn = document.getElementById("shareButton");
  const originalText = btn.textContent;
  btn.disabled = true;
  btn.textContent = "Генерация…";

  try {
    const blob = await ensureShareBlob();
    const cardWithState = { ...mainCard, isReversed: reversed };
    await shareCardImage(blob, cardWithState);
  } catch (err) {
    console.error("Ошибка шеринга:", err);
    alert("Не удалось создать картинку 😔");
  } finally {
    btn.disabled = false;
    btn.textContent = originalText;
  }
}

async function onDownloadClick() {
  const btn = document.getElementById("downloadButton");
  const originalText = btn.textContent;
  btn.disabled = true;
  btn.textContent = "Генерация…";

  try {
    const blob = await ensureShareBlob();
    downloadBlob(blob, "card-of-day.png");
  } catch (err) {
    console.error("Ошибка скачивания:", err);
    alert("Не удалось создать картинку 😔");
  } finally {
    btn.disabled = false;
    btn.textContent = originalText;
  }
}

document.addEventListener("DOMContentLoaded", async () => {
  const controls = document.getElementById("controls");
  const taroReading = document.getElementById("taroReading");

  if (controls) controls.classList.add("hidden");
  if (taroReading) taroReading.classList.add("hidden");

  await loadTarotDeck();

  const drawButton = document.getElementById("drawButton");
  if (drawButton) {
    drawButton.addEventListener("click", () => drawCard(false));
  }

  const shareButton = document.getElementById("shareButton");
  if (shareButton) shareButton.addEventListener("click", onShareClick);

  const downloadButton = document.getElementById("downloadButton");
  if (downloadButton) downloadButton.addEventListener("click", onDownloadClick);

  const lastDrawDate = getCookie("lastDrawDate");
  const today = todayStr();
  const savedCardData = getCookie("savedCard");

  if (lastDrawDate === today && savedCardData) {
    drawCard(true);
  } else {
    if (controls) controls.classList.remove("hidden");
  }
});
