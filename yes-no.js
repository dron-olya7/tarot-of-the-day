// js/yes-no.js
import { loadTarotDeck, drawRandomCards } from "./deck.js";
import { createFlipCard, cardDescriptionHTML } from "./card-ui.js";
import { saveSeenCard } from "./seen.js";

let question = "";

function renderAnswer(card) {
  saveSeenCard(card.name);

  const controls = document.getElementById("controls");
  const result = document.getElementById("yesNoResult");
  const answerEl = document.getElementById("yesNoAnswer");
  const cardEl = document.getElementById("yesNoCard");
  const descEl = document.getElementById("yesNoDesc");

  if (!controls || !result || !answerEl || !cardEl || !descEl) return;

  controls.classList.add("hidden");
  result.classList.remove("hidden");

  answerEl.innerHTML = "";
  cardEl.innerHTML = "";
  descEl.innerHTML = "";

  const isYes = !card.isReversed;

  // Заголовок с вопросом
  if (question.trim()) {
    const q = document.createElement("div");
    q.className = "yesno-question";
    q.textContent = `«${question.trim()}»`;
    answerEl.appendChild(q);
  }

  // Ответ ДА / НЕТ
  const answer = document.createElement("div");
  answer.className = `yesno-big ${isYes ? "yes" : "no"}`;
  answer.textContent = isYes ? "ДА" : "НЕТ";
  answerEl.appendChild(answer);

  // === ТРИ КАРТЫ (как в карте дня) ===
  // Левая — рубашка
  const left = document.createElement("div");
  left.className = "card-wrapper card-1";
  left.innerHTML = `<img class="card-image" src="img/back.jpg" alt="Рубашка карты">`;
  cardEl.appendChild(left);

  // Центральная — flip-карта
  const center = createFlipCard(card, { revealDelay: 300 });
  center.classList.add("card-wrapper", "card-2");
  cardEl.appendChild(center);

  // Правая — рубашка
  const right = document.createElement("div");
  right.className = "card-wrapper card-3";
  right.innerHTML = `<img class="card-image" src="img/back.jpg" alt="Рубашка карты">`;
  cardEl.appendChild(right);

  // Описание (появляется после переворота)
  const desc = document.createElement("div");
  desc.innerHTML = cardDescriptionHTML(card);
  descEl.appendChild(desc);
}

function ask() {
  const input = document.getElementById("questionInput");
  question = input ? input.value : "";

  const cards = drawRandomCards(1);
  renderAnswer(cards[0]);
}

document.addEventListener("DOMContentLoaded", async () => {
  const controls = document.getElementById("controls");
  const result = document.getElementById("yesNoResult");

  controls.classList.add("hidden");
  result.classList.add("hidden");

  await loadTarotDeck();

  const drawButton = document.getElementById("drawButton");
  if (drawButton) {
    drawButton.addEventListener("click", ask);
  }

  const input = document.getElementById("questionInput");
  if (input) {
    input.addEventListener("keydown", (e) => {
      if (e.key === "Enter") ask();
    });
  }

  controls.classList.remove("hidden");
});