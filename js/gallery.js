// js/gallery.js
import { loadTarotDeck, tarotDeck } from "./deck.js";
import { getSeenCards, saveSeenCard } from "./seen.js";

// --- Определяем категорию карты по имени/пути ---
function getCardCategory(card) {
  const img = card.image.toLowerCase();
  if (img.includes("majorarcana")) return "major";
  if (img.includes("wands")) return "wands";
  if (img.includes("cups")) return "cups";
  if (img.includes("swords")) return "swords";
  if (img.includes("pentacles")) return "pentacles";
  return "other";
}

let currentFilter = "all";

function renderGrid() {
  const grid = document.getElementById("galleryGrid");
  if (!grid) return;

  grid.innerHTML = "";

  const seen = getSeenCards();

  // Прогресс
  const progress = document.getElementById("galleryProgress");
  if (progress) {
    const total = tarotDeck.length;
    const opened = tarotDeck.filter((c) => seen.has(c.name)).length;
    progress.textContent = `Открыто ${opened} из ${total} карт`;
  }

  tarotDeck.forEach((card) => {
    const category = getCardCategory(card);
    if (currentFilter !== "all" && category !== currentFilter) return;

    const item = document.createElement("div");
    item.className = "gallery-item";
    if (seen.has(card.name)) item.classList.add("seen");

    item.innerHTML = `
      <div class="gallery-item-inner">
        <img src="${card.image}" alt="${card.name}" loading="lazy">
        <div class="gallery-item-name">${card.name}</div>
      </div>
    `;

    item.addEventListener("click", () => openModal(card));
    grid.appendChild(item);
  });
}

function openModal(card) {
  const modal = document.getElementById("modal");
  const body = document.getElementById("modalBody");

  if (!modal || !body) return;

  saveSeenCard(card.name);

  body.innerHTML = `
    <div class="modal-card">
      <img src="${card.image}" alt="${card.name}">
    </div>
    <div class="modal-info">
      <h2>${card.name}</h2>

      <div class="modal-section">
        <div class="modal-label upright-label">Прямое положение</div>
        <div class="modal-meaning">${card.upright}</div>
        <p>${card.upright_description}</p>
      </div>

      <div class="modal-section">
        <div class="modal-label reversed-label">Перевёрнутое положение</div>
        <div class="modal-meaning">${card.reversed}</div>
        <p>${card.reversed_description}</p>
      </div>

      <a class="modal-more-btn" href="card.html?name=${encodeURIComponent(card.name)}">
        Подробнее о карте →
      </a>
    </div>
  `;

  modal.classList.remove("hidden");
  document.body.style.overflow = "hidden";

  renderGrid();
}

function closeModal() {
  const modal = document.getElementById("modal");
  if (!modal) return;

  modal.classList.add("hidden");
  document.body.style.overflow = "";
}

document.addEventListener("DOMContentLoaded", async () => {
  await loadTarotDeck();

  renderGrid();

  const filters = document.getElementById("filters");
  if (filters) {
    filters.addEventListener("click", (e) => {
      const btn = e.target.closest(".filter-btn");
      if (!btn) return;

      filters.querySelectorAll(".filter-btn").forEach((b) => b.classList.remove("active"));
      btn.classList.add("active");
      currentFilter = btn.dataset.filter;
      renderGrid();
    });
  }

  const modalClose = document.getElementById("modalClose");
  const modalOverlay = document.getElementById("modalOverlay");
  if (modalClose) modalClose.addEventListener("click", closeModal);
  if (modalOverlay) modalOverlay.addEventListener("click", closeModal);

  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") closeModal();
  });
});