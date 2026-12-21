import { loadTarotDeck, drawRandomCards, tarotDeck } from "./deck.js";
import { getCookie, todayStr, setCookieUntilMidnight } from "./cookies.js";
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

  if (!controls || !result || !cardsEl) return;

  controls.classList.add("hidden");
  result.classList.remove("hidden");
  cardsEl.innerHTML = "";

  cards.forEach((card, i) => {
    const pos = POSITIONS[i];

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

function drawSpread(forceShow = false) {
  const lastSpreadDate = getCookie("lastSpreadDate");
  const savedSpread = getCookie("savedSpread");
  const today = todayStr();

  let cards;

  if (lastSpreadDate === today && savedSpread) {
    let saved;
    try {
      saved = JSON.parse(savedSpread);
    } catch {
      saved = null;
    }

    if (Array.isArray(saved)) {
      cards = saved
        .map((item) => {
          const card = tarotDeck.find((c) => c.name === item.name);
          return card ? { ...card, isReversed: !!item.isReversed } : null;
        })
        .filter(Boolean);
    }

    if (!cards || cards.length !== 3) {
      console.error("Ошибка загрузки сохранённого расклада 😔");
      cards = drawRandomCards(3);
      setCookieUntilMidnight("lastSpreadDate", today);
      setCookieUntilMidnight(
        "savedSpread",
        JSON.stringify(
          cards.map((c) => ({ name: c.name, isReversed: !!c.isReversed }))
        )
      );
    }
  } else {
    cards = drawRandomCards(3);
    setCookieUntilMidnight("lastSpreadDate", today);
    setCookieUntilMidnight(
      "savedSpread",
      JSON.stringify(
        cards.map((c) => ({ name: c.name, isReversed: !!c.isReversed }))
      )
    );
  }

  renderSpread(cards);
}

document.addEventListener("DOMContentLoaded", async () => {
  const controls = document.getElementById("controls");
  const result = document.getElementById("spreadResult");

  if (controls) controls.classList.add("hidden");
  if (result) result.classList.add("hidden");

  await loadTarotDeck();

  const drawButton = document.getElementById("drawButton");
  if (drawButton) {
    drawButton.addEventListener("click", () => {
      if (controls) controls.classList.add("hidden");
      drawSpread();
    });
  }

  const lastSpreadDate = getCookie("lastSpreadDate");
  const savedSpread = getCookie("savedSpread");
  const today = todayStr();

  if (lastSpreadDate === today && savedSpread) {
    drawSpread(true);
  } else {
    if (controls) controls.classList.remove("hidden");
  }
});