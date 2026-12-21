import { loadTarotDeck, tarotDeck } from "./deck.js";
import { saveSeenCard } from "./seen.js";

function getCardNameFromURL() {
  const params = new URLSearchParams(window.location.search);
  return params.get("name");
}

function renderDetails(details) {
  if (!details) return "";
  return `
    <div class="modal-details">
      ${details.general ? `<div class="detail-section"><div class="detail-label">Общее</div><p>${details.general}</p></div>` : ""}
      ${details.love ? `<div class="detail-section"><div class="detail-label">В отношениях</div><p>${details.love}</p></div>` : ""}
      ${details.work ? `<div class="detail-section"><div class="detail-label">В делах</div><p>${details.work}</p></div>` : ""}
      ${details.advice ? `<div class="detail-section"><div class="detail-label">Совет</div><p>${details.advice}</p></div>` : ""}
    </div>
  `;
}

function renderCard(card) {
  const container = document.getElementById("cardContent");
  if (!container) return;

  saveSeenCard(card.name);
  document.title = `${card.name} — Шёпот карт`;

  container.innerHTML = `
    <h1 class="card-page-title">${card.name}</h1>

    <div class="card-page-body">
      <div class="card-page-image">
        <img src="${card.image}" alt="${card.name}">
      </div>

      <div class="card-page-info">
        <div class="modal-section">
          <div class="modal-label upright-label">Прямое положение</div>
          <div class="modal-meaning">${card.upright}</div>
          <p>${card.upright_description}</p>
          ${renderDetails(card.upright_details)}
        </div>

        <div class="modal-section">
          <div class="modal-label reversed-label">Перевёрнутое положение</div>
          <div class="modal-meaning">${card.reversed}</div>
          <p>${card.reversed_description}</p>
          ${renderDetails(card.reversed_details)}
        </div>
      </div>
    </div>
  `;
}

function renderNotFound(name) {
  const container = document.getElementById("cardContent");
  if (!container) return;

  container.innerHTML = `
    <h1 class="card-page-title">Карта не найдена</h1>
    <p style="color:#c0c0c0;text-align:center;">
      Карта «${name || "без имени"}» не найдена в колоде.
    </p>
    <div style="text-align:center;margin-top:20px;">
      <a href="gallery.html" class="secondary-btn" style="display:inline-block;text-decoration:none;padding:12px 24px;border-radius:25px;border:1px solid #65308d;color:#ffd700;">← Вернуться в галерею</a>
    </div>
  `;
}

document.addEventListener("DOMContentLoaded", async () => {
  await loadTarotDeck();

  const name = getCardNameFromURL();
  if (!name) {
    renderNotFound("");
    return;
  }

  const card = tarotDeck.find((c) => c.name === name);
  if (!card) {
    renderNotFound(name);
    return;
  }

  renderCard(card);
});