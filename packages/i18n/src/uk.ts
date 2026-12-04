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

  "editor.viewMode": "Режим перегляду",
  "editor.modePlan": "План",
  "editor.mode3d": "3D",
  "editor.tools": "Інструменти",
  "editor.toolSelect": "Вибір",
  "editor.toolWall": "Стіна",
  "editor.shortcuts": "Гарячі клавіші",
  "editor.zoomIn": "Наблизити",
  "editor.zoomOut": "Віддалити",
  "editor.zoomFit": "Показати весь план",
  "editor.zoomLevel": `Масштаб {value}${NBSP}%`,
  "editor.dimensions": "Розміри",
  "editor.viewControls": "Керування виглядом",
  "editor.compass": "Північ",
  "editor.close": "Закрити",
  "editor.desktopOnly":
    "Редактор поки працює на комп’ютері. Відкрийте це посилання на ноутбуці, щоб намалювати план.",

  "plan.label": "План квартири",
  "plan.roleDescription": "креслення",
  "plan.wallStartHint": "Клацніть, щоб почати стіну",
  "plan.typedHint": `Enter: стіна {value}${NBSP}см`,

  "panel.label": "Властивості",
  "panel.apartment": "Квартира",
  "panel.floor": "Поверх",
  "panel.notSet": "Не вказано",
  "panel.floorsTotal": "Поверхів у будинку",
  "panel.northAngle": "Північ на плані",
  "panel.floorError": "Число від −5 до 200",
  "panel.floorsTotalError": "Число від 1 до 200",
  "panel.northAngleError": "Кут від 0 до 359",
  "panel.wall": "Стіна",
  "panel.newWall": "Нова стіна",
  "panel.wallLength": "Довжина",
  "panel.wallThickness": "Товщина",
  "panel.wallHeight": "Висота",
  "panel.wallType": "Тип стіни",
  "panel.lengthError": "Від 5 до 5000 см",
  "panel.thicknessError": "Від 5 до 100 см",
  "panel.heightError": "Від 50 до 600 см",
  "panel.deleteWall": "Видалити стіну",
  "panel.loadBearingNote":
    "Несуча стіна. Знесення або проріз потребує проєкту та погодження.",
  "panel.drawHelp1": "Клацайте на плані, щоб ставити кути.",
  "panel.drawHelp2": "Подвійний клік, Esc або права кнопка завершують стіну.",
  "panel.drawHelp3":
    "Наберіть число і натисніть Enter, щоб задати довжину в сантиметрах.",
  "panel.drawHelp4": "Shift вимикає прив’язку.",
  "panel.inheritNote": "Від наявного кута стіна бере тип і товщину сусідньої.",

  "wallKind.partition": "Перегородка",
  "wallKind.loadBearing": "Несуча",
  "wallKind.exterior": "Зовнішня",

  "deleteWall.title": "Видалити несучу стіну?",
  "deleteWall.body":
    "Знесення несучої стіни в житті потребує проєкту та погодження. Вікна й двері на ній теж зникнуть. Дію можна скасувати.",
  "deleteWall.confirm": "Видалити",
  "deleteWall.cancel": "Залишити",

  "shortcuts.select": "Вибір",
  "shortcuts.wall": "Малювати стіни",
  "shortcuts.dimensions": "Показати або сховати розміри",
  "shortcuts.plan": "План",
  "shortcuts.view3d": "3D",
  "shortcuts.delete": "Видалити вибране",
  "shortcuts.escape": "Завершити стіну або зняти вибір",
  "shortcuts.undo": "Скасувати",
  "shortcuts.redo": "Повторити",
  "shortcuts.pan": "Рухати план",
  "shortcuts.zoom": "Масштаб",
  "shortcuts.fit": "Показати весь план",
  "shortcuts.free": "Малювати без прив’язки",
  "shortcuts.help": "Ця довідка",
  "keys.space": "Пробіл + мишка",
  "keys.wheel": "Колесо або щипок",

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

  "rules.wall.overlap": () =>
    "Стіни накладаються одна на одну. Посуньте стіну або видаліть зайву.",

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
