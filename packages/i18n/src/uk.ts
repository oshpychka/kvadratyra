import { formatLength, NBSP } from "./format";
import type { PluralForms } from "./plural";

type Params = Record<string, string | number>;

const lengthParam = (params: Params, name: string) =>
  formatLength(Number(params[name]));

export const uk = {
  "app.name": "Квадратура",
  "app.skipToContent": "Перейти до змісту",

  "meta.description":
    "Безкоштовний онлайн-конструктор квартири: точні розміри, меблі, світло та прогулянка в 3D. Редактор перевіряє, чи все спрацює в житті.",
  "meta.editorTitle": "Редактор",

  "landing.title": `Сплануйте квартиру в${NBSP}точних розмірах і${NBSP}пройдіться нею в${NBSP}3D`,
  "landing.lead":
    "Намалюйте стіни, розставте меблі та світло. Редактор підкаже, що в житті не спрацює, і пояснить чому.",
  "landing.cta": "Створити свій інтер’єр",
  "landing.disclaimer":
    "Перевірки в редакторі є рекомендаціями і не замінюють проєкт від інженера. Перепланування, роботи з несучими стінами, газом і електрикою потребують погодження та фахівців.",

  "project.defaultName": "Моя квартира",
  "project.defaultVariant": "Варіант 1",

  "editor.loading": "Завантажуємо редактор…",
  "editor.toolbar": "Панель проєкту",
  "editor.undo": "Скасувати",
  "editor.redo": "Повторити",
  "editor.view3d": "Тривимірний вигляд квартири",
  "editor.properties": "Параметри квартири",
  "editor.ceilingHeight": "Висота стелі",
  "editor.ceilingHeightHint": "Від 180 до 600 см",
  "editor.ceilingHeightError": "Введіть число від 180 до 600",
  "editor.unitCm": "см",

  "save.idle": "Зміни ще не збережено",
  "save.saving": "Зберігається…",
  "save.saved": "Збережено о {time}",
  "save.offline": "Немає інтернету, зміни збережено на цьому пристрої",
  "save.failed":
    "Не вдалося зберегти. Експортуйте проєкт у файл, щоб не втратити зміни",

  "checks.title": "Перевірки",
  "checks.empty": "Проблем не знайдено",

  "dev.fps": "FPS",
  "dev.frameTime": "Кадр, мс",
  "dev.drawCalls": "Виклики малювання",
  "dev.triangles": "Трикутники",
  "dev.geometries": "Геометрії",
  "dev.textures": "Текстури",
  "dev.benchmark": "Безперервний рендер",

  "ds.title": "Дизайн-система",
  "ds.colors": "Кольори",
  "ds.typography": "Типографіка",
  "ds.glyphs": `Ґанок, їжак, Євген, сім’я: і ї є ґ ’ «лапки» 1–2${NBSP}дні`,
  "ds.buttons": "Кнопки",
  "ds.fields": "Поля",
  "ds.controls": "Перемикачі",
  "ds.feedback": "Сповіщення та статуси",
  "ds.primary": "Додати меблі",
  "ds.secondary": "Скасувати",
  "ds.ghost": "Докладніше",
  "ds.danger": "Видалити стіну",
  "ds.loading": "Зберігаємо…",
  "ds.disabledReason": "Спочатку виберіть стіну",
  "ds.wallLength": "Довжина стіни",
  "ds.wallLengthHint": "Наприклад, 320",
  "ds.wallLengthError": "Введіть число більше 5",
  "ds.wallType": "Тип стіни",
  "ds.wallTypePartition": "Перегородка",
  "ds.wallTypeLoadBearing": "Несуча",
  "ds.wallTypeExterior": "Зовнішня",
  "ds.loadBearingCheckbox":
    "Несуча стіна. Знесення потребує погодження з проєктною організацією",
  "ds.modePlan": "План",
  "ds.mode3d": "3D",
  "ds.modeWalk": "Прогулянка",
  "ds.openDialog": "Відкрити діалог",
  "ds.dialogTitle": "Видалити стіну?",
  "ds.dialogBody":
    "Вікна й двері на цій стіні теж зникнуть. Дію можна скасувати.",
  "ds.close": "Закрити",
  "ds.toastSaved": "Проєкт збережено",
  "ds.tooltipText": "Повернути на 90° (R)",

  "rules.wall.too-short": (params: Params) =>
    `Стіна коротша за ${lengthParam(params, "minLength")}. Зробіть її довшою або видаліть.`,

  "plural.errors": {
    one: "помилка",
    few: "помилки",
    many: "помилок",
    other: "помилки",
  },
  "plural.warnings": {
    one: "попередження",
    few: "попередження",
    many: "попереджень",
    other: "попередження",
  },
  "plural.hints": {
    one: "порада",
    few: "поради",
    many: "порад",
    other: "поради",
  },
} as const satisfies Record<
  string,
  string | PluralForms | ((params: Params) => string)
>;

export type Dictionary = typeof uk;
