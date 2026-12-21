// js/cookies.js
export function setCookie(name, value, days) {
  const date = new Date();
  date.setTime(date.getTime() + days * 24 * 60 * 60 * 1000);
  document.cookie = `${name}=${encodeURIComponent(value)};expires=${date.toUTCString()};path=/`;
}

export function getCookie(name) {
  const match = document.cookie.match(new RegExp("(^| )" + name + "=([^;]+)"));
  return match ? decodeURIComponent(match[2]) : null;
}

export function todayStr() {
  const d = new Date();
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${y}-${m}-${day}`;
}

// cookie до локальной полуночи следующего дня
export function setCookieUntilMidnight(name, value) {
  const now = new Date();
  const next = new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1, 0, 0, 0);
  document.cookie = `${name}=${encodeURIComponent(value)};expires=${next.toUTCString()};path=/`;
}

// cookie до 1 января следующего года (для колеса)
export function setCookieUntilNewYear(name, value) {
  const now = new Date();
  const next = new Date(now.getFullYear() + 1, 0, 1, 0, 0, 0);
  document.cookie = `${name}=${encodeURIComponent(value)};expires=${next.toUTCString()};path=/`;
}