// js/three-cards.js
import { loadTarotDeck, drawRandomCards } from "./deck.js";
import { createFlipCard, cardDescriptionHTML } from "./card-ui.js";
import { saveSeenCards } from "./seen.js";

const POSITIONS = [
  { key: "past", label: "Прошлое" },
  { key: "present", label: "Настоящее" },
  { key: "future", label: "Будущее" },
];

function renderSpread(cards) {
  saveSeenCards(cards);

  const controls = document.getElementById("controls");
  const result = document.getElementById("spreadResult");
  const cardsEl = document.getElementById("spreadCards");

  controls.classList.add("hidden");
  result.classList.remove("hidden");
  cardsEl.innerHTML = "";

  cards.forEach((card, i) => {
    const pos = POSITIONS[i];

    // Слот: подпись + карта + описание — всё вместе
    const slot = document.createElement("div");
    slot.className = "spread-slot";

    const label = document.createElement("div");
    label.className = "slot-label";
    label.textContent = pos.label;
    slot.appendChild(label);

    const flip = createFlipCard(card, {
      revealDelay: 300 + i * 500,
    });
    slot.appendChild(flip);

    // Описание — в том же слоте, под картой
    const desc = document.createElement("div");
    desc.className = "spread-desc-item";
    desc.innerHTML = cardDescriptionHTML(card);
    desc.style.opacity = "0";
    desc.style.transform = "translateY(20px)";
    desc.style.transition = "opacity 0.8s ease, transform 0.8s ease";
    slot.appendChild(desc);

    cardsEl.appendChild(slot);

    setTimeout(
      () => {
        desc.style.opacity = "1";
        desc.style.transform = "translateY(0)";
      },
      300 + i * 500 + 700
    );
  });
}

function drawSpread() {
  const cards = drawRandomCards(3);
  renderSpread(cards);
}

document.addEventListener("DOMContentLoaded", async () => {
  const controls = document.getElementById("controls");
  const result = document.getElementById("spreadResult");

  controls.classList.add("hidden");
  result.classList.add("hidden");

  await loadTarotDeck();

  const drawButton = document.getElementById("drawButton");
  if (drawButton) {
    drawButton.addEventListener("click", () => {
      controls.classList.remove("hidden");
      drawSpread();
      controls.classList.add("hidden");
    });
  }

  controls.classList.remove("hidden");
});