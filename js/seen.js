// js/seen.js
const STORAGE_KEY = "seenCards";

export function getSeenCards() {
  try {
    return new Set(JSON.parse(localStorage.getItem(STORAGE_KEY) || "[]"));
  } catch {
    return new Set();
  }
}

export function saveSeenCard(name) {
  const seen = getSeenCards();
  if (seen.has(name)) return; // уже есть — не пишем лишний раз
  seen.add(name);
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify([...seen]));
  } catch (e) {
    console.warn("Не удалось сохранить seenCards:", e);
  }
}

export function saveSeenCards(cards) {
  const seen = getSeenCards();
  let changed = false;
  cards.forEach((c) => {
    if (!seen.has(c.name)) {
      seen.add(c.name);
      changed = true;
    }
  });
  if (changed) {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify([...seen]));
    } catch (e) {
      console.warn("Не удалось сохранить seenCards:", e);
    }
  }
}