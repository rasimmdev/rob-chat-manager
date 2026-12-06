/**
 * Telegram keyboards — inline and reply markup builders.
 */

import type { ChatFilters } from "@core/types.js";
import { getCommandAliases, t } from "@core/i18n.js";

export function langKeyboard() {
  return {
    inline_keyboard: [
      [
        { text: "Русский", callback_data: "lang:ru" },
        { text: "🇬🇧 English", callback_data: "lang:en" },
      ],
    ],
  };
}

export function filtersKeyboard(lang: "ru" | "en", filters: ChatFilters) {
  const messages = t(lang);
  const btn = (key: keyof ChatFilters, label: string) => ({
    text: `${filters[key] ? "✅" : "🚫"} ${label}`,
    callback_data: `flt:${key}`,
  });
  return {
    inline_keyboard: [
      [btn("links", messages.fLinks), btn("media", messages.fMedia)],
      [
        btn("stickers", messages.fStickers),
        btn("forwards", messages.fForwards),
      ],
      [{ text: messages.fNext, callback_data: "flt:next" }],
    ],
  };
}

export function setupButton(botUsername: string, chatId: number) {
  return {
    inline_keyboard: [
      [
        {
          text: "⚙️ Open setup",
          url: `https://t.me/${botUsername}?start=setup_${chatId}`,
        },
      ],
    ],
  };
}

export function gamesKeyboard(lang: "ru" | "en") {
  const aliases = getCommandAliases(lang);
  return {
    inline_keyboard: [
      [
        { text: aliases.cmd_flip[0] ?? "flip", callback_data: "game:flip" },
        { text: aliases.cmd_dice[0] ?? "dice", callback_data: "game:dice" },
      ],
      [
        { text: aliases.cmd_slots[0] ?? "slots", callback_data: "game:slots" },
        { text: aliases.cmd_rps[0] ?? "rps", callback_data: "game:rps" },
      ],
      [
        { text: aliases.cmd_quiz[0] ?? "quiz", callback_data: "game:quiz" },
        { text: aliases.cmd_ace[0] ?? "ace", callback_data: "game:duel" },
      ],
    ],
  };
}

export function rpsChoiceKeyboard(lang: "ru" | "en") {
  return {
    inline_keyboard: [
      [
        {
          text: lang === "ru" ? "🪨 Камень" : "🪨 Rock",
          callback_data: "rps:rock",
        },
        {
          text: lang === "ru" ? "📄 Бумага" : "📄 Paper",
          callback_data: "rps:paper",
        },
        {
          text: lang === "ru" ? "✂️ Ножницы" : "✂️ Scissors",
          callback_data: "rps:scissors",
        },
      ],
    ],
  };
}

export function quizAnswerKeyboard() {
  return {
    inline_keyboard: [
      [
        { text: "1", callback_data: "quiz:1" },
        { text: "2", callback_data: "quiz:2" },
      ],
      [
        { text: "3", callback_data: "quiz:3" },
        { text: "4", callback_data: "quiz:4" },
      ],
    ],
  };
}
