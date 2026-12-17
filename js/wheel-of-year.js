// js/wheel-of-year.js
import { loadTarotDeck, drawRandomCards } from "./deck.js";
import { setCookie, getCookie, todayStr } from "./cookies.js";
import { createFlipCard, cardDescriptionHTML } from "./card-ui.js";
import { saveSeenCards } from "./seen.js";

const MONTHS = [
  "Январь", "Февраль", "Март", "Апрель", "Май", "Июнь",
  "Июль", "Август", "Сентябрь", "Октябрь", "Ноябрь", "Декабрь",
];

let wheelCards = [];
let revealed = [];

function saveWheel() {
  const today = todayStr();
  setCookie("wheelDate", today, 1);
  setCookie(
    "wheelCards",
    JSON.stringify(
      wheelCards.map((c) => ({ name: c.name, isReversed: c.isReversed }))
    ),
    1
  );
}

function loadWheelFromCookie() {
  const savedDate = getCookie("wheelDate");
  const savedCards = getCookie("wheelCards");
  if (savedDate !== todayStr() || !savedCards) return null;

  try {
    const parsed = JSON.parse(savedCards);
    return parsed
      .map((s) => {
        const card = window.__deck?.find((c) => c.name === s.name);
        return card ? { ...card, isReversed: s.isReversed } : null;
      })
      .filter(Boolean);
  } catch {
    return null;
  }
}

function renderWheel() {
  saveSeenCards(wheelCards);

  const controls = document.getElementById("controls");
  const result = document.getElementById("wheelResult");
  const grid = document.getElementById("wheelGrid");

  if (!controls || !result || !grid) return;

  // Скрываем кнопку — карты уже показаны
  controls.classList.add("hidden");
  result.classList.remove("hidden");
  grid.innerHTML = "";

  wheelCards.forEach((card, i) => {
    const slot = document.createElement("div");
    slot.className = "wheel-slot";

    const monthLabel = document.createElement("div");
    monthLabel.className = "wheel-month";
    monthLabel.textContent = MONTHS[i];
    slot.appendChild(monthLabel);

    const flip = createFlipCard(card, { revealDelay: 0 });
    flip.classList.remove("is-flipped");

    flip.addEventListener("click", () => {
      if (!flip.classList.contains("is-flipped")) {
        flip.classList.add("is-flipped");
        revealed[i] = true;
      }
      openModal(card, i);
    });

    slot.appendChild(flip);

    const desc = document.createElement("div");
    desc.className = "wheel-desc";
    slot.appendChild(desc);

    grid.appendChild(slot);
  });
}

function openAll() {
  document.querySelectorAll(".wheel-slot .flip-card").forEach((flip, i) => {
    if (!flip.classList.contains("is-flipped")) {
      setTimeout(() => {
        flip.classList.add("is-flipped");
        revealed[i] = true;
      }, i * 120);
    }
  });
}

function drawWheel() {
  wheelCards = drawRandomCards(12);
  revealed = new Array(12).fill(false);
  saveWheel();
  renderWheel();
}

// ===== МОДАЛКА =====
function openModal(card, index) {
  const modal = document.getElementById("wheelModal");
  const body = document.getElementById("wheelModalBody");

  if (!modal || !body) return;

  body.innerHTML = `
    <div class="wheel-modal-card">
      <img src="${card.image}" alt="${card.name}" class="${
    card.isReversed ? "reversed" : ""
  }">
    </div>
    <div class="wheel-modal-info">
      <div class="wheel-modal-month">${MONTHS[index]}</div>
      ${cardDescriptionHTML(card)}
    </div>
  `;

  modal.classList.remove("hidden");
  document.body.style.overflow = "hidden";
}

function closeModal() {
  const modal = document.getElementById("wheelModal");
  if (!modal) return;
  modal.classList.add("hidden");
  document.body.style.overflow = "";
}

document.addEventListener("DOMContentLoaded", async () => {
  const controls = document.getElementById("controls");
  const result = document.getElementById("wheelResult");

  controls.classList.add("hidden");
  result.classList.add("hidden");

  const deck = await loadTarotDeck();
  window.__deck = deck;

  const drawButton = document.getElementById("drawButton");
  if (drawButton) drawButton.addEventListener("click", drawWheel);

  const openAllButton = document.getElementById("openAllButton");
  if (openAllButton) openAllButton.addEventListener("click", openAll);

  // Модалка
  const modalClose = document.getElementById("wheelModalClose");
  const modalOverlay = document.getElementById("wheelModalOverlay");
  if (modalClose) modalClose.addEventListener("click", closeModal);
  if (modalOverlay) modalOverlay.addEventListener("click", closeModal);
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") closeModal();
  });

  // Восстановление из cookie
  const saved = loadWheelFromCookie();
  if (saved && saved.length === 12) {
    wheelCards = saved;
    revealed = new Array(12).fill(false);
    renderWheel();
  } else {
    controls.classList.remove("hidden");
  }
});