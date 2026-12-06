/**
 * Message formatting utilities for Telegram HTML parse_mode.
 */

export function esc(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;");
}

export function link(userId: number, name: string): string {
  return `<a href="tg://user?id=${userId}">${esc(name)}</a>`;
}

export function bold(text: string): string {
  return `<b>${esc(text)}</b>`;
}

export function italic(text: string): string {
  return `<i>${esc(text)}</i>`;
}

export function code(text: string): string {
  return `<code>${esc(text)}</code>`;
}

export function pre(text: string): string {
  return `<pre>${esc(text)}</pre>`;
}

export function fmtDate(unixSec: number): string {
  return (
    new Date(unixSec * 1000).toISOString().slice(0, 16).replace("T", " ") +
    " UTC"
  );
}

export function formatDuration(ms: number): string {
  const totalMin = Math.ceil(ms / 60_000);
  const h = Math.floor(totalMin / 60);
  const m = totalMin % 60;
  return `${h} ч ${m} мин`;
}
