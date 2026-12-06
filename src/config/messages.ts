/**
 * All user-facing strings — single source for i18n.
 * Keys are semantic, not structural. Translators work with this file only.
 * Adding a language = adding one object here, no code changes.
 */

// Message functions - only functions that format strings
type MessageFn = (...args: any[]) => string;

// Command aliases - arrays of strings
type CommandAlias = string[];

// All message keys map to either a string or a message function
type MessageValue = string | MessageFn;

// Separate type for messages (no command aliases)
interface MessagesBase {
  // Setup flow
  langPick: string;
  setupIntro: string;
  setupOwnerOnly: string;
  typeStart: string;
  noFounder: string;
  langSet: string;
  setupHint: string;
  setupOpen: string;
  waitStage: string;
  rolesStep: (names: string[]) => string;
  rolesSaved: string;
  rolesBad: string;
  filtersStep: string;
  fLinks: string;
  fMedia: string;
  fStickers: string;
  fForwards: string;
  fNext: string;
  welcomeStep: string;
  setupDone: string;
  founder: (owner: string) => string;
  askAdmin: string;
  ready: string;
  ownerOnly: string;
  notTgAdmin: string;
  expired: (target: string) => string;

  // General
  groupOnly: string;
  noAccess: string;
  noTarget: string;
  badDuration: string;
  cantTarget: string;
  badRole: string;
  roleTooHigh: string;
  roleSet: (target: string, level: string) => string;
  roleRemoved: (target: string) => string;
  banned: (target: string, until: string) => string;
  muted: (target: string, until: string) => string;
  warned: (target: string, count: number, until: string) => string;
  unbanned: (target: string) => string;
  unmuted: (target: string) => string;
  until: (date: string) => string;
  forever: string;
  adminBy: string;
  reason: string;
  logsEmpty: string;
  logsTitle: string;
  banlistTitle: string;
  mutelistTitle: string;
  listEmpty: string;
  rulesTitle: string;
  rulesEmpty: string;
  rulesSaved: string;
  rulesNeedText: string;
  apiError: (detail: string) => string;

  // Economy
  balance: (name: string, amount: number) => string;
  dailyReady: (amount: number, balance: number) => string;
  dailyWait: (duration: string) => string;
  topEmpty: string;
  topTitle: string;
  giveNoTarget: string;
  giveBadAmount: string;
  giveSelf: string;
  giveInsufficient: string;
  giveSuccess: (from: string, to: string, amount: number) => string;

  // Games: Coin Flip
  flipUsage: string;
  flipBadSide: string;
  flipBadAmount: string;
  flipInsufficient: string;
  flipWin: (side: string, amount: number, balance: number) => string;
  flipLose: (side: string, amount: number, balance: number) => string;

  // Games: Card Duel
  aceUsage: string;
  aceBadAmount: string;
  aceInsufficient: string;
  aceSelf: string;
  aceChallengeSent: (from: string, to: string, amount: number) => string;
  aceAlreadyPending: string;
  aceTargetPending: string;
  aceNoChallenge: string;
  aceAccepted: (challenger: string, target: string, amount: number) => string;
  aceDeclined: (challenger: string, target: string) => string;
  aceDraw: (card1: string, card2: string, balance: number) => string;
  aceWin: (
    winner: string,
    loser: string,
    wCard: string,
    lCard: string,
    amount: number,
    balance: number,
  ) => string;

  // Games: Dice
  diceUsage: string;
  diceBadNumber: string;
  diceBadAmount: string;
  diceInsufficient: string;
  diceWin: (
    rolled: number,
    target: number,
    amount: number,
    balance: number,
  ) => string;
  diceLose: (
    rolled: number,
    target: number,
    amount: number,
    balance: number,
  ) => string;

  // Games: Slots
  slotsUsage: string;
  slotsBadAmount: string;
  slotsInsufficient: string;
  slotsMinBet: string;
  slotsSpin: (
    reels: string[],
    win: number,
    balance: number,
    combo?: string,
  ) => string;

  // Games: RPS
  rpsUsage: string;
  rpsBadAmount: string;
  rpsInsufficient: string;
  rpsSelf: string;
  rpsChallengeSent: (from: string, to: string, amount: number) => string;
  rpsAlreadyPending: string;
  rpsTargetPending: string;
  rpsNoChallenge: string;
  rpsBadChoice: string;
  rpsDraw: (choice: string, balance: number) => string;
  rpsWin: (
    winner: string,
    loser: string,
    wChoice: string,
    lChoice: string,
    amount: number,
    balance: number,
  ) => string;

  // Games: Quiz
  quizStart: (question: string, options: string[]) => string;
  quizAlreadyActive: string;
  quizBadAnswer: string;
  quizCorrect: (streak: number, reward: number, balance: number) => string;
  quizWrong: (correct: number, balance: number) => string;
  quizTimeout: (correct: number, balance: number) => string;

  // Help
  help: (cmd: (action: string) => string) => string;
}

interface CommandAliases {
  cmd_balance: string[];
  cmd_daily: string[];
  cmd_top: string[];
  cmd_give: string[];
  cmd_flip: string[];
  cmd_ace: string[];
  cmd_dice: string[];
  cmd_slots: string[];
  cmd_rps: string[];
  cmd_quiz: string[];
  cmd_accept: string[];
  cmd_decline: string[];
  cmd_ban: string[];
  cmd_unban: string[];
  cmd_mute: string[];
  cmd_unmute: string[];
  cmd_warn: string[];
  cmd_banlist: string[];
  cmd_mutelist: string[];
  cmd_logs: string[];
  cmd_role: string[];
  cmd_rules: string[];
  cmd_help: string[];
}

export type Language = "ru" | "en";
export type Messages = MessagesBase & CommandAliases;
export type MessagesOnly = MessagesBase;

const RU: Messages = {
  // --- Setup flow ---
  langPick: "👋 Привет! Я John Cena.\n🌐 Выберите язык / Choose language",
  setupIntro:
    "👋 Привет! Я John Cena. Чтобы начать настройку, напишите «Начать».",
  setupOwnerOnly: "👑 Настраивать бота может только основатель чата.",
  typeStart: "Напишите «Начать», чтобы начать настройку.",
  noFounder: "⚠️ Не удалось определить основателя чата. Добавьте бота снова.",
  langSet: "🌐 Язык: русский.",
  setupHint: "⚙️ Основатель чата, нажмите кнопку, чтобы настроить бота.",
  setupOpen: "Открыть настройку",
  waitStage: "Ответьте на последний вопрос бота: кнопкой или текстом.",
  rolesStep: (names: string[]) =>
    `🎚 Уровни доступа. Текущие названия:\n` +
    names
      .slice(0, 6)
      .map((n, i) => `${i + 1} — ${n}`)
      .join("\n") +
    `\n7 — ${names[6]}: только основатель чата, назначить нельзя.\n\n` +
    `Уровни 1–4 могут банить, мутить, варнить и смотреть логи. Уровень 5 и выше ещё назначает уровни через /role. ` +
    `Действовать можно только на тех, чей уровень ниже вашего.\n\n` +
    `Чтобы переименовать уровни 1–6, пришлите строки вида «3 Ст. Модератор». Закончив, напишите «Далее».`,
  rolesSaved: "✅ Сохранено. Пришлите ещё строки или напишите «Далее».",
  rolesBad:
    "❌ Формат: уровень и название, например «3 Ст. Модератор». Уровень от 1 до 6. Уровень 7 назначается только основателю и не переименовывается. Несколько строк можно прислать сразу.",
  filtersStep:
    "🛡 Автофильтры. ✅ — разрешено, 🚫 — удаляется у всех, кроме админов. Нажимайте кнопки, чтобы переключить, затем «Далее».",
  fLinks: "Ссылки",
  fMedia: "Медиа",
  fStickers: "Стикеры",
  fForwards: "Пересылки",
  fNext: "Далее",
  welcomeStep:
    "💬 Пришлите приветствие для новых участников. Напишите {user}, чтобы упомянуть их ником. Или «-», чтобы без приветствия.",
  setupDone: "✅ Настройка сохранена.",
  founder: (owner: string) =>
    `👑 ${owner} назначен основателем, уровень «Владелец».`,
  askAdmin:
    "🔐 Чтобы продолжить работу, выдайте боту права администратора с правом блокировать и ограничивать участников. Без них бан и мут не сработают.",
  ready:
    "✅ Права администратора получены. Я готов к работе! Список команд: помощь",
  ownerOnly: "👑 Уровень «Владелец» получает только основатель чата.",
  notTgAdmin:
    "🚫 Уровень можно назначить только настоящему админу чата. Сначала выдайте ему права админа в Telegram.",
  expired: (target: string) =>
    `${target}, твое наказание уже прошло. Но помни, что его всегда можно выдать повторно...`,

  // --- General ---
  groupOnly: "Это работает только в групповом чате.",
  noAccess: "⛔ Эта команда доступна только админам чата.",
  noTarget: "Укажите пользователя: ответом на его сообщение или тегом @ник.",
  badDuration:
    "Срок укажите так: 30м, 2ч, 3д или inf. Пример: мут @ник 3ч флуд.",
  cantTarget:
    "Нельзя применить к этому пользователю: его уровень не ниже вашего.",
  badRole:
    "Уровень укажите числом от 0 до 7 или названием, например «Модератор». 0 снимает админку.",
  roleTooHigh: "Нельзя назначить уровень не ниже вашего.",
  roleSet: (target: string, level: string) => `🎖 ${target} теперь «${level}».`,
  roleRemoved: (target: string) => `🧹 ${target} лишён админки.`,
  banned: (target: string, until: string) => `🔨 ${target} забанен ${until}.`,
  muted: (target: string, until: string) => `🔇 ${target} замучен ${until}.`,
  warned: (target: string, count: number, until: string) =>
    `⚠️ ${target} получил предупреждение ${until} (активных: ${count}).`,
  unbanned: (target: string) => `✅ ${target} разбанен.`,
  unmuted: (target: string) => `🔊 ${target} размучен.`,
  until: (date: string) => `до ${date}`,
  forever: "навсегда",
  adminBy: "Админ",
  reason: "Причина",
  logsEmpty: "Логи пусты.",
  logsTitle: "📜 Последние записи:",
  banlistTitle: "⛔ Забаненные через бота:",
  mutelistTitle: "🔇 Замученные через бота:",
  listEmpty: "Список пуст.",
  rulesTitle: "📜 Правила чата:",
  rulesEmpty:
    "Правил пока нет. Админ задаёт их командой «правила задать текст».",
  rulesSaved: "✅ Правила сохранены.",
  rulesNeedText: "Напишите текст правил после слова «задать».",
  apiError: (detail: string) => `Telegram не выполнил действие: ${detail}`,

  // --- Economy ---
  balance: (name: string, amount: number) =>
    `💰 ${name}, на балансе ${amount} монет.`,
  dailyReady: (amount: number, balance: number) =>
    `🎁 +${amount} монет. Баланс: ${balance}.`,
  dailyWait: (duration: string) =>
    `⏳ Вы уже получали бонус. Следующий через ${duration}.`,
  topEmpty: "Пока тут пусто, как в холодильнике студента.",
  topTitle: "🏆 Топ-10 богачей:",
  giveNoTarget:
    "Не нашёл получателя. Ответьте командой на его сообщение или напишите «перевод @ник сумма».",
  giveBadAmount: "Укажите сумму целым числом больше нуля.",
  giveSelf: "Нельзя переводить самому себе.",
  giveInsufficient: "Недостаточно монет. Баланс: {balance}.",
  giveSuccess: (from: string, to: string, amount: number) =>
    `💸 ${from} перевёл ${amount} монет ${to}.`,

  // --- Games: Coin Flip ---
  flipUsage: "Формат: монетка орёл|решка сумма. Пример: монетка орёл 100",
  flipBadSide: "Сторона: орёл или решка.",
  flipBadAmount: "Ставка — целое число больше нуля.",
  flipInsufficient: "Недостаточно монет. Баланс: {balance}.",
  flipWin: (side: string, amount: number, balance: number) =>
    `🎉 Выпал ${side}! +${amount} монет. Баланс: ${balance}.`,
  flipLose: (side: string, amount: number, balance: number) =>
    `😔 Выпал ${side}. −${amount} монет. Баланс: ${balance}.`,

  // --- Games: Card Duel ---
  aceUsage: "Формат: дуэль @ник сумма. Пример: дуэль @user 500",
  aceBadAmount: "Ставка — целое число больше нуля.",
  aceInsufficient: "Недостаточно монет. Баланс: {balance}.",
  aceSelf: "Нельзя вызвать себя на дуэль.",
  aceChallengeSent: (from: string, to: string, amount: number) =>
    `⚔️ ${from} вызвал ${to} на дуэль за ${amount} монет! Напишите «принять» или «отклонить».`,
  aceAlreadyPending:
    "У вас уже есть исходящий вызов. Дождитесь ответа или отклоните его.",
  aceTargetPending: "У этого игрока уже есть входящий вызов.",
  aceNoChallenge: "Нет активного вызова к вам.",
  aceAccepted: (challenger: string, target: string, amount: number) =>
    `⚔️ ${target} принял вызов ${challenger}! Раздаю карты...`,
  aceDeclined: (challenger: string, target: string) =>
    `🛑 ${target} отказался от дуэли с ${challenger}.`,
  aceDraw: (card1: string, card2: string, balance: number) =>
    `🤝 Ничья! Обе карты: ${card1}. Ставки возвращены. Баланс: ${balance}.`,
  aceWin: (
    winner: string,
    loser: string,
    wCard: string,
    lCard: string,
    amount: number,
    balance: number,
  ) =>
    `🃏 ${winner}: ${wCard} vs ${loser}: ${lCard}\n🏆 ${winner} забирает ${amount} монет! Баланс: ${balance}.`,

  // --- Games: Dice ---
  diceUsage: "Формат: кубик <число 1-6> <сумма>. Пример: кубик 4 100",
  diceBadNumber: "Число должно быть от 1 до 6.",
  diceBadAmount: "Ставка — целое число больше нуля.",
  diceInsufficient: "Недостаточно монет. Баланс: {balance}.",
  diceWin: (rolled: number, target: number, amount: number, balance: number) =>
    `🎲 Выпало: ${rolled}! Вы угадали! +${amount} монет. Баланс: ${balance}.`,
  diceLose: (rolled: number, target: number, amount: number, balance: number) =>
    `🎲 Выпало: ${rolled}. Вы не угадали (нужно было ${target}). −${amount} монет. Баланс: ${balance}.`,

  // --- Games: Slots ---
  slotsUsage: "Формат: слоты <сумма>. Минимальная ставка: {minBet}.",
  slotsBadAmount: "Ставка — целое число больше нуля.",
  slotsInsufficient: "Недостаточно монет. Баланс: {balance}.",
  slotsMinBet: "Минимальная ставка: {minBet} монет.",
  slotsSpin: (reels: string[], win: number, balance: number, combo?: string) =>
    `🎰 ${reels.join(" | ")}\n${combo ? `🏆 ${combo}! ` : "😔 Проигрыш. "}${win > 0 ? `+${win} монет.` : ""} Баланс: ${balance}.`,

  // --- Games: RPS ---
  rpsUsage: "Формат: рпс @ник сумма. Пример: рпс @user 100",
  rpsBadAmount: "Ставка — целое число больше нуля.",
  rpsInsufficient: "Недостаточно монет. Баланс: {balance}.",
  rpsSelf: "Нельзя играть самому с собой.",
  rpsChallengeSent: (from: string, to: string, amount: number) =>
    `✊ ${from} вызвал ${to} на «Камень-Ножницы-Бумага» за ${amount} монет! Выбирай: камень, ножницы, бумага.`,
  rpsAlreadyPending: "У вас уже есть исходящий вызов.",
  rpsTargetPending: "У этого игрока уже есть входящий вызов.",
  rpsNoChallenge: "Нет активного вызова к вам.",
  rpsBadChoice: "Выбери: камень, ножницы или бумага.",
  rpsDraw: (choice: string, balance: number) =>
    `🤝 Ничья! Оба выбрали ${choice}. Ставки возвращены. Баланс: ${balance}.`,
  rpsWin: (
    winner: string,
    loser: string,
    wChoice: string,
    lChoice: string,
    amount: number,
    balance: number,
  ) =>
    `✂️ ${winner}: ${wChoice} побеждает ${loser}: ${lChoice}\n🏆 ${winner} забирает ${amount} монет! Баланс: ${balance}.`,

  // --- Games: Quiz ---
  quizStart: (question: string, options: string[]) =>
    `🧠 Викторина!\n\n${question}\n\n` +
    options.map((o, i) => `${i + 1}. ${o}`).join("\n") +
    "\n\nОтветьте цифрой (1-4). Время: 30 сек.",
  quizAlreadyActive:
    "У вас уже есть активный вопрос. Ответьте или подождите истечения времени.",
  quizBadAnswer: "Введите число от 1 до 4.",
  quizCorrect: (streak: number, reward: number, balance: number) =>
    `✅ Верно! +${reward} монет${streak > 1 ? ` (серия ${streak}, бонус +${streak * 50})` : ""}. Баланс: ${balance}.`,
  quizWrong: (correct: number, balance: number) =>
    `❌ Неверно! Правильный ответ: ${correct}. Серия сброшена. Баланс: ${balance}.`,
  quizTimeout: (correct: number, balance: number) =>
    `⏰ Время вышло! Правильный ответ: ${correct}. Баланс: ${balance}.`,

  // --- Help ---
  help: (cmd: (action: string) => string) =>
    [
      "🎰 John Cena на связи. Команды пишутся словами, без слэша:",
      `${cmd("balance")} — баланс`,
      `${cmd("daily")} — бонус 500 монет раз в сутки`,
      `${cmd("top")} — топ-10 богачей`,
      `${cmd("give")} @ник сумма — перевод (или ответом на сообщение)`,
      `${cmd("flip")} орёл|решка сумма — монетка, выигрыш 2x`,
      `${cmd("ace")} @ник сумма — дуэль на карты: у кого выше карта, тот забирает ставку`,
      `${cmd("dice")} <1-6> сумма — угадай число на кубике, выигрыш 5x`,
      `${cmd("slots")} сумма — играй в слоты, джекпот до 100x`,
      `${cmd("rps")} @ник сумма — камень-ножницы-бумага против игрока`,
      `${cmd("quiz")} — викторина, отвечай на вопросы и зарабатывай`,
      `${cmd("accept")} и ${cmd("decline")} — ответ на вызов на дуэль/рпс`,
      `${cmd("rules")} — правила чата`,
      "",
      "🛡 Админ-команды (только для админов чата):",
      `${cmd("ban")} @ник или ответом — бан навсегда, без причины`,
      `${cmd("ban")} @ник 3д причина — бан на срок с причиной (м — минуты, ч — часы, д — дни)`,
      `${cmd("unban")} @ник или ответом — снять бан`,
      `${cmd("mute")} @ник или ответом — мут навсегда, без причины`,
      `${cmd("mute")} @ник 3ч причина — мут на срок с причиной`,
      `${cmd("unmute")} @ник или ответом — снять мут`,
      `${cmd("warn")} @ник или ответом — предупреждение без срока`,
      `${cmd("warn")} @ник 3д причина — предупреждение на срок с причиной`,
      `${cmd("banlist")} — кто забанен через бота`,
      `${cmd("mutelist")} — кто в муте через бота`,
      `${cmd("logs")} — последние записи модерации`,
      `${cmd("role")} @ник или ответом, уровень 0–7 или название — назначить уровень (нужен «Администратор»)`,
      `${cmd("rules")} задать текст — задать правила (нужен «Администратор»)`,
      `${cmd("help")} — этот список`,
    ].join("\n"),

  // --- Command aliases (first = canonical) ---
  cmd_balance: ["баланс", "бал"],
  cmd_daily: ["бонус"],
  cmd_top: ["топ"],
  cmd_give: ["перевод"],
  cmd_flip: ["монетка"],
  cmd_ace: ["дуэль"],
  cmd_dice: ["кубик"],
  cmd_slots: ["слоты"],
  cmd_rps: ["рпс", "кнб"],
  cmd_quiz: ["викторина", "квиз"],
  cmd_accept: ["принять"],
  cmd_decline: ["отклонить"],
  cmd_ban: ["бан"],
  cmd_unban: ["разбан"],
  cmd_mute: ["мут"],
  cmd_unmute: ["размут"],
  cmd_warn: ["пред", "варн"],
  cmd_banlist: ["банлист"],
  cmd_mutelist: ["мутлист"],
  cmd_logs: ["логи"],
  cmd_role: ["роль"],
  cmd_rules: ["правила"],
  cmd_help: ["помощь", "команды"],
};

const EN: Messages = {
  // --- Setup flow ---
  langPick: "👋 Hi! I'm John Cena.\n🌐 Choose language / Выберите язык",
  setupIntro: "👋 Hi! I'm John Cena. To start setup, send «Start».",
  setupOwnerOnly: "👑 Only the chat founder can configure the bot.",
  typeStart: "Send «Start» to begin setup.",
  noFounder: "⚠️ Could not determine chat founder. Re-add the bot.",
  langSet: "🌐 Language: English.",
  setupHint: "⚙️ Chat founder, tap the button to set up the bot.",
  setupOpen: "Open setup",
  waitStage: "Answer the bot's last question: with a button or with text.",
  rolesStep: (names: string[]) =>
    `🎚 Access levels. Current names:\n` +
    names
      .slice(0, 6)
      .map((n, i) => `${i + 1} — ${n}`)
      .join("\n") +
    `\n7 — ${names[6]}: only the chat founder, cannot be assigned.\n\n` +
    `Levels 1–4 can ban, mute, warn and read logs. Level 5+ can also assign levels with /role. ` +
    `You can only act on users with a lower level.\n\n` +
    `To rename levels 1–6, send lines like «3 Sr. Moderator». When done, send «Next».`,
  rolesSaved: "✅ Saved. Send more lines or send «Next».",
  rolesBad:
    "❌ Format: level and name, e.g. «3 Sr. Moderator». Level 1–6. Level 7 belongs to founder and can't be renamed. Multiple lines allowed.",
  filtersStep:
    "🛡 Autofilters. ✅ — allowed, 🚫 — removed for everyone except admins. Tap buttons to toggle, then «Next».",
  fLinks: "Links",
  fMedia: "Media",
  fStickers: "Stickers",
  fForwards: "Forwards",
  fNext: "Next",
  welcomeStep:
    "💬 Send the welcome message for new members. Write {user} to mention them by name. Or «-» for no welcome message.",
  setupDone: "✅ Setup saved.",
  founder: (owner: string) => `👑 ${owner} is the founder, level «Owner».`,
  askAdmin:
    "🔐 To continue, make me a chat admin with the right to ban and restrict members. Without it, bans and mutes won't work.",
  ready: "✅ Admin rights received. I'm ready to work! Commands: help",
  ownerOnly: "👑 The «Owner» level is only for the chat founder.",
  notTgAdmin:
    "🚫 A level can only be given to a real chat admin. Make them a Telegram admin first.",
  expired: (target: string) =>
    `${target}, your punishment is over. But remember, it can always be issued again...`,

  // --- General ---
  groupOnly: "This works only in group chats.",
  noAccess: "⛔ This command is for chat admins only.",
  noTarget: "Specify a user: reply to their message or tag them as @username.",
  badDuration:
    "Duration format: 30m, 2h, 3d or inf. Example: mute @user 3h spam.",
  cantTarget: "You can't act on this user: their level is not below yours.",
  badRole:
    "Level must be a number 0–7 or a name, e.g. «Moderator». 0 removes admin rights.",
  roleTooHigh: "You can't assign a level not below your own.",
  roleSet: (target: string, level: string) => `🎖 ${target} is now «${level}».`,
  roleRemoved: (target: string) => `🧹 ${target} has no admin rights anymore.`,
  banned: (target: string, until: string) => `🔨 ${target} banned ${until}.`,
  muted: (target: string, until: string) => `🔇 ${target} muted ${until}.`,
  warned: (target: string, count: number, until: string) =>
    `⚠️ ${target} got a warning ${until} (active: ${count}).`,
  unbanned: (target: string) => `✅ ${target} unbanned.`,
  unmuted: (target: string) => `🔊 ${target} unmuted.`,
  until: (date: string) => `until ${date}`,
  forever: "forever",
  adminBy: "Admin",
  reason: "Reason",
  logsEmpty: "The log is empty.",
  logsTitle: "📜 Latest entries:",
  banlistTitle: "⛔ Banned through the bot:",
  mutelistTitle: "🔇 Muted through the bot:",
  listEmpty: "The list is empty.",
  rulesTitle: "📜 Chat rules:",
  rulesEmpty: "No rules yet. An admin can set them with «rules set text».",
  rulesSaved: "✅ Rules saved.",
  rulesNeedText: "Write the rules text after the word «set».",
  apiError: (detail: string) => `Telegram failed the action: ${detail}`,

  // --- Economy ---
  balance: (name: string, amount: number) =>
    `💰 ${name}, your balance is ${amount} coins.`,
  dailyReady: (amount: number, balance: number) =>
    `🎁 +${amount} coins. Balance: ${balance}.`,
  dailyWait: (duration: string) =>
    `⏳ You already claimed the bonus. Next in ${duration}. Patience, knight.`,
  topEmpty: "Still empty, like a student's fridge.",
  topTitle: "🏆 Top 10 richest:",
  giveNoTarget:
    "Couldn't find recipient. Reply to their message or write «give @username amount».",
  giveBadAmount: "Amount must be a positive integer.",
  giveSelf: "You can't transfer to yourself.",
  giveInsufficient: "Insufficient coins. Balance: {balance}.",
  giveSuccess: (from: string, to: string, amount: number) =>
    `💸 ${from} sent ${amount} coins to ${to}.`,

  // --- Games: Coin Flip ---
  flipUsage: "Format: flip heads|tails amount. Example: flip heads 100",
  flipBadSide: "Side: heads or tails.",
  flipBadAmount: "Bet must be a positive integer.",
  flipInsufficient: "Insufficient coins. Balance: {balance}.",
  flipWin: (side: string, amount: number, balance: number) =>
    `🎉 It's ${side}! +${amount} coins. Balance: ${balance}.`,
  flipLose: (side: string, amount: number, balance: number) =>
    `😔 It's ${side}. −${amount} coins. Balance: ${balance}.`,

  // --- Games: Card Duel ---
  aceUsage: "Format: duel @username amount. Example: duel @user 500",
  aceBadAmount: "Bet must be a positive integer.",
  aceInsufficient: "Insufficient coins. Balance: {balance}.",
  aceSelf: "You can't challenge yourself.",
  aceChallengeSent: (from: string, to: string, amount: number) =>
    `⚔️ ${from} challenged ${to} to a card duel for ${amount} coins! Reply «accept» or «decline».`,
  aceAlreadyPending:
    "You already have an outgoing challenge. Wait for response or decline it.",
  aceTargetPending: "This player already has an incoming challenge.",
  aceNoChallenge: "No active challenge to you.",
  aceAccepted: (challenger: string, target: string, amount: number) =>
    `⚔️ ${target} accepted ${challenger}'s challenge! Dealing cards...`,
  aceDeclined: (challenger: string, target: string) =>
    `🛑 ${target} declined the duel from ${challenger}.`,
  aceDraw: (card1: string, card2: string, balance: number) =>
    `🤝 Draw! Both cards: ${card1}. Bets returned. Balance: ${balance}.`,
  aceWin: (
    winner: string,
    loser: string,
    wCard: string,
    lCard: string,
    amount: number,
    balance: number,
  ) =>
    `🃏 ${winner}: ${wCard} vs ${loser}: ${lCard}\n🏆 ${winner} takes ${amount} coins! Balance: ${balance}.`,

  // --- Games: Dice ---
  diceUsage: "Format: dice <number 1-6> <amount>. Example: dice 4 100",
  diceBadNumber: "Number must be 1–6.",
  diceBadAmount: "Bet must be a positive integer.",
  diceInsufficient: "Insufficient coins. Balance: {balance}.",
  diceWin: (rolled: number, target: number, amount: number, balance: number) =>
    `🎲 Rolled: ${rolled}! You guessed it! +${amount} coins. Balance: ${balance}.`,
  diceLose: (rolled: number, target: number, amount: number, balance: number) =>
    `🎲 Rolled: ${rolled}. Missed (needed ${target}). −${amount} coins. Balance: ${balance}.`,

  // --- Games: Slots ---
  slotsUsage: "Format: slots <amount>. Minimum bet: {minBet}.",
  slotsBadAmount: "Bet must be a positive integer.",
  slotsInsufficient: "Insufficient coins. Balance: {balance}.",
  slotsMinBet: "Minimum bet: {minBet} coins.",
  slotsSpin: (reels: string[], win: number, balance: number, combo?: string) =>
    `🎰 ${reels.join(" | ")}\n${combo ? `🏆 ${combo}! ` : "😔 Lost. "}${win > 0 ? `+${win} coins.` : ""} Balance: ${balance}.`,

  // --- Games: RPS ---
  rpsUsage: "Format: rps @username amount. Example: rps @user 100",
  rpsBadAmount: "Bet must be a positive integer.",
  rpsInsufficient: "Insufficient coins. Balance: {balance}.",
  rpsSelf: "You can't play against yourself.",
  rpsChallengeSent: (from: string, to: string, amount: number) =>
    `✊ ${from} challenged ${to} to Rock-Paper-Scissors for ${amount} coins! Choose: rock, paper, scissors.`,
  rpsAlreadyPending: "You already have an outgoing challenge.",
  rpsTargetPending: "This player already has an incoming challenge.",
  rpsNoChallenge: "No active challenge to you.",
  rpsBadChoice: "Choose: rock, paper, or scissors.",
  rpsDraw: (choice: string, balance: number) =>
    `🤝 Draw! Both chose ${choice}. Bets returned. Balance: ${balance}.`,
  rpsWin: (
    winner: string,
    loser: string,
    wChoice: string,
    lChoice: string,
    amount: number,
    balance: number,
  ) =>
    `✂️ ${winner}: ${wChoice} beats ${loser}: ${lChoice}\n🏆 ${winner} takes ${amount} coins! Balance: ${balance}.`,

  // --- Games: Quiz ---
  quizStart: (question: string, options: string[]) =>
    `🧠 Quiz Time!\n\n${question}\n\n` +
    options.map((o, i) => `${i + 1}. ${o}`).join("\n") +
    "\n\nReply with a number (1-4). Time: 30 sec.",
  quizAlreadyActive:
    "You already have an active question. Answer it or wait for timeout.",
  quizBadAnswer: "Enter a number from 1 to 4.",
  quizCorrect: (streak: number, reward: number, balance: number) =>
    `✅ Correct! +${reward} coins${streak > 1 ? ` (streak ${streak}, bonus +${streak * 50})` : ""}. Balance: ${balance}.`,
  quizWrong: (correct: number, balance: number) =>
    `❌ Wrong! Correct answer: ${correct}. Streak reset. Balance: ${balance}.`,
  quizTimeout: (correct: number, balance: number) =>
    `⏰ Time's up! Correct answer: ${correct}. Balance: ${balance}.`,

  // --- Help ---
  help: (cmd: (action: string) => string) =>
    [
      "🎰 John Cena here. Commands are plain words, no slash:",
      `${cmd("balance")} — balance`,
      `${cmd("daily")} — 500 coins bonus once a day`,
      `${cmd("top")} — top 10 richest`,
      `${cmd("give")} @username amount — transfer (or reply to their message)`,
      `${cmd("flip")} heads|tails amount — coin flip, win 2x`,
      `${cmd("ace")} @username amount — card duel: higher card takes the stake`,
      `${cmd("dice")} <1-6> amount — guess dice number, win 5x`,
      `${cmd("slots")} amount — play slots, jackpot up to 100x`,
      `${cmd("rps")} @username amount — rock-paper-scissors vs player`,
      `${cmd("quiz")} — trivia quiz, answer questions to earn`,
      `${cmd("accept")} and ${cmd("decline")} — answer a duel/rps challenge`,
      `${cmd("rules")} — chat rules`,
      "",
      "🛡 Admin commands (chat admins only):",
      `${cmd("ban")} @username or reply — permanent ban, no reason`,
      `${cmd("ban")} @username 3d reason — timed ban with reason (m — minutes, h — hours, d — days)`,
      `${cmd("unban")} @username or reply — lift a ban`,
      `${cmd("mute")} @username or reply — permanent mute, no reason`,
      `${cmd("mute")} @username 3h reason — timed mute with reason`,
      `${cmd("unmute")} @username or reply — lift a mute`,
      `${cmd("warn")} @username or reply — warning with no expiry`,
      `${cmd("warn")} @username 3d reason — timed warning with reason`,
      `${cmd("banlist")} — who is banned through the bot`,
      `${cmd("mutelist")} — who is muted through the bot`,
      `${cmd("logs")} — latest moderation entries`,
      `${cmd("role")} @username or reply, level 0–7 or name — assign a level (needs «Administrator»)`,
      `${cmd("rules")} set text — set the rules (needs «Administrator»)`,
      `${cmd("help")} — this list`,
    ].join("\n"),

  // --- Command aliases ---
  cmd_balance: ["balance", "bal"],
  cmd_daily: ["daily"],
  cmd_top: ["top"],
  cmd_give: ["give"],
  cmd_flip: ["flip"],
  cmd_ace: ["duel", "ace"],
  cmd_dice: ["dice"],
  cmd_slots: ["slots"],
  cmd_rps: ["rps"],
  cmd_quiz: ["quiz", "trivia"],
  cmd_accept: ["accept"],
  cmd_decline: ["decline"],
  cmd_ban: ["ban"],
  cmd_unban: ["unban"],
  cmd_mute: ["mute"],
  cmd_unmute: ["unmute"],
  cmd_warn: ["warn"],
  cmd_banlist: ["banlist"],
  cmd_mutelist: ["mutelist"],
  cmd_logs: ["logs"],
  cmd_role: ["role"],
  cmd_rules: ["rules"],
  cmd_help: ["help", "commands"],
};

// These are referenced in messages — keep in sync with constants.ts
const ADMIN_LEVELS_RU = [
  "Мл. Модератор",
  "Модератор",
  "Ст. Модератор",
  "Куратор",
  "Администратор",
  "Ст. Администратор",
  "Владелец",
];

const ADMIN_LEVELS_EN = [
  "Jr. Moderator",
  "Moderator",
  "Sr. Moderator",
  "Curator",
  "Administrator",
  "Sr. Administrator",
  "Owner",
];

export const MESSAGES: Record<Language, Messages> = { ru: RU, en: EN };
export const DEFAULT_LANGUAGE: Language = "ru";

export function getMessages(lang: Language): Messages {
  return MESSAGES[lang] ?? MESSAGES[DEFAULT_LANGUAGE];
}
