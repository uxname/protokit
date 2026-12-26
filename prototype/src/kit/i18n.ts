import { LANG } from "@/spec/lang";

/**
 * The panel speaks the product's language (`LANG` in src/spec/lang.ts): Russian
 * for "ru", English otherwise; so do the template's frame and 404 page. Tests read the same
 * strings, so they find the same buttons.
 */
const en = {
  locale: "en-US",
  panel: "Prototype panel",
  panelTitle: "Prototype",
  fold: "Fold the panel",
  sections: "Panel sections",
  tabs: {
    people: "People",
    inbox: "Inbox",
    world: "World",
  },
  openPanel: (name: string) => `Prototype panel: ${name}`,
  newMail: "new letters",
  stranger: "Not signed in",
  strangerHint: "how a stranger sees the system",
  eyesTitle: "View as",
  eyesHint:
    "The choice applies to this tab only: open a second tab and pick someone else there — they share the same data.",
  inboxEmpty:
    "No letters or texts yet. They appear here when the system sends something.",
  mailTitle: "Letters and texts",
  to: (who: string) => `To: ${who}`,
  copyCode: "Copy the code",
  copied: "Copied.",
  copyFailed: "Couldn't copy. Select the code and copy it by hand.",
  done: "Done.",
  timeTitle: "Time",
  timeHint: "Deadlines, reminders and timers count from this time.",
  nowIs: "Now:",
  steps: ["+1 hour", "+1 day", "+1 week", "+1 month", "+6 months"],
  backToPresent: "Back to the present",
  networkTitle: "Network",
  online: "Online",
  offline: "Offline: requests to the server fail",
  eventsTitle: "Events",
  eventsHint:
    "What happens off screen: on the server, at the operator, in mail.",
  happened: "Happens",
  resetTitle: "Start over",
  resetHint:
    "Data, letters, time and network return to the start. Who each tab is stays.",
  resetConfirm: "Yes, reset the world",
  cancel: "Cancel",
  resetWorld: "Reset the world",
  themeTitle: "Theme",
  themes: { light: "Light", dark: "Dark", system: "System" },
  justNow: "just now",
  minAgo: (n: number) => `${n} min ago`,
  hAgo: (n: number) => `${n} h ago`,
  noNetwork: "No connection to the server. Check the internet and try again.",
  loading: "Loading…",
  retry: "Try again",
  close: "Close",
  crashTitle: "Something went wrong",
  crashText: "Reload the page — your data stays where it was.",
  reload: "Reload",
  // The starting frame and 404 of the product (src/components, src/screens) speak it too.
  skipToContent: "Skip to content",
  notFoundTitle: "Page not found",
  notFoundText:
    "There is no page at this address. The rest is on the home page.",
  backHome: "Back to home",
};

const ru: typeof en = {
  locale: "ru-RU",
  panel: "Панель прототипа",
  panelTitle: "Прототип",
  fold: "Свернуть панель",
  sections: "Разделы панели",
  tabs: {
    people: "Люди",
    inbox: "Входящие",
    world: "Мир",
  },
  openPanel: (name) => `Панель прототипа: ${name}`,
  newMail: "новых писем",
  stranger: "Без входа",
  strangerHint: "как видит систему незнакомец",
  eyesTitle: "Глазами",
  eyesHint:
    "Выбор действует только в этой вкладке: откройте вторую вкладку и выберите там другого человека — данные у них общие.",
  inboxEmpty:
    "Писем и SMS пока нет. Они появятся здесь, когда система что-то отправит.",
  mailTitle: "Письма и SMS",
  to: (who) => `Кому: ${who}`,
  copyCode: "Скопировать код",
  copied: "Скопировано.",
  copyFailed: "Не удалось скопировать. Выделите код и скопируйте вручную.",
  done: "Готово.",
  timeTitle: "Время",
  timeHint: "Сроки, напоминания и таймеры считаются от этого времени.",
  nowIs: "Сейчас:",
  steps: ["+1 час", "+1 день", "+1 неделя", "+1 месяц", "+6 месяцев"],
  backToPresent: "Вернуть настоящее",
  networkTitle: "Связь",
  online: "Интернет есть",
  offline: "Интернета нет: запросы к серверу не проходят",
  eventsTitle: "События",
  eventsHint:
    "То, что происходит вне экрана: на сервере, у оператора, в почте.",
  happened: "Случилось",
  resetTitle: "Начать заново",
  resetHint:
    "Данные, письма, время и связь вернутся к исходным. Выбор людей во вкладках сохранится.",
  resetConfirm: "Да, сбросить мир",
  cancel: "Отмена",
  resetWorld: "Сбросить мир",
  themeTitle: "Тема",
  themes: { light: "Светлая", dark: "Тёмная", system: "Как в системе" },
  justNow: "только что",
  minAgo: (n) => `${n} мин назад`,
  hAgo: (n) => `${n} ч назад`,
  noNetwork: "Нет связи с сервером. Проверьте интернет и попробуйте ещё раз.",
  loading: "Загрузка…",
  retry: "Повторить",
  close: "Закрыть",
  crashTitle: "Что-то пошло не так",
  crashText: "Обновите страницу — данные останутся на месте.",
  reload: "Обновить",
  skipToContent: "Перейти к содержимому",
  notFoundTitle: "Такой страницы нет",
  notFoundText: "По этому адресу ничего нет. Всё остальное — на главной.",
  backHome: "На главную",
};

export const lang = LANG;
export const t = lang === "ru" ? ru : en;
