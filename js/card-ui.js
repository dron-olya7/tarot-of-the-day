export function createFlipCard(card, { revealDelay = 0, startFlipped = false } = {}) {
  const wrapper = document.createElement("div");
  wrapper.className = "flip-card";

  wrapper.innerHTML = `
    <div class="flip-card-inner">
      <div class="flip-card-face flip-card-back">
        <img src="img/back.jpg" alt="Рубашка карты">
      </div>
      <div class="flip-card-face flip-card-front">
        <img src="${card.image}" alt="${card.name}">
      </div>
    </div>
  `;

  if (card.isReversed) wrapper.classList.add("is-reversed");

  if (startFlipped) {
    wrapper.classList.add("no-transition");
    wrapper.classList.add("is-flipped");
    requestAnimationFrame(() => wrapper.classList.remove("no-transition"));
  } else {
    setTimeout(() => wrapper.classList.add("is-flipped"), revealDelay);
  }

  return wrapper;
}

export function cardDescriptionHTML(card) {
  const meaning = card.isReversed ? card.reversed : card.upright;
  const description = card.isReversed
    ? card.reversed_description
    : card.upright_description;
  const posLabel = card.isReversed ? "(Перевёрнутая)" : "(Прямая)";

  return `
    <div class="card-name">${card.name} ${posLabel}</div>
    <div class="card-position">${meaning}</div>
    <p>${description}</p>
  `;
}