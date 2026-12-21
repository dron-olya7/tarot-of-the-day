export let tarotDeck = [];

export async function loadTarotDeck() {
  if (tarotDeck.length > 0) return tarotDeck;

  try {
    const [majorResponse, minorResponse] = await Promise.all([
      fetch("json/majorArcana.json"),
      fetch("json/minorArcana.json"),
    ]);

    if (!majorResponse.ok || !minorResponse.ok) {
      throw new Error("Ошибка загрузки файлов");
    }

    const majorArcana = await majorResponse.json();
    const minorArcana = await minorResponse.json();

    tarotDeck = [...majorArcana, ...minorArcana];
    return tarotDeck;
  } catch (error) {
    console.error("Ошибка загрузки колоды:", error);
    return [];
  }
}

export function drawRandomCards(count) {
  const shuffled = [...tarotDeck].sort(() => Math.random() - 0.5);
  return shuffled.slice(0, count).map((card) => ({
    ...card,
    isReversed: Math.random() > 0.5,
  }));
}