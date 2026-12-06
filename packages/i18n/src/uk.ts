import { formatLength, NBSP } from "./format";
import type { PluralForms } from "./plural";
import { ukFlythrough } from "./uk-flythrough";
import { ukFurniture } from "./uk-furniture";
import { ukGroup } from "./uk-group";
import { ukLanding } from "./uk-landing";
import { ukLegal } from "./uk-legal";
import { ukSystem } from "./uk-system";
import { ukWalk } from "./uk-walk";

type Params = Record<string, string | number>;

const lengthParam = (params: Params, name: string) =>
  formatLength(Number(params[name]));

const axisNames: Record<string, string> = {
  width: "ширина",
  depth: "глибина",
  height: "висота",
};

export const uk = {
  ...ukFurniture,
  ...ukFlythrough,
  ...ukWalk,
  ...ukGroup,
  ...ukSystem,
  ...ukLanding,
  ...ukLegal,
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
  "editor.ceiling": "Показати стелю",
  "editor.toolDoor": "Двері",
  "editor.toolWindow": "Вікно",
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
  "wallKindHint.partition": "Легка стіна між кімнатами, її можна зносити.",
  "wallKindHint.loadBearing":
    "Тримає перекриття. Зносити без проєкту не можна.",
  "wallKindHint.exterior": "Стіна будинку з вулицею з одного боку.",

  "tour.label": "Знайомство з редактором",
  "tour.step": "{value} з 4",
  "tour.next": "Далі",
  "tour.done": "Зрозуміло",
  "tour.close": "Закрити підказки",
  "tour.1":
    "Це ваша кімната 4 × 5 м. Тягніть кути й стіни, а точні розміри вводьте в панелі праворуч.",
  "tour.2":
    "Нові стіни малюються кліками, клавіша W. Двері та вікна ставляться на стіну: D і O.",
  "tour.3":
    "Клацніть кімнату, щоб змінити її призначення, підлогу, стіни і стелю. Потягніть по порожньому місцю, щоб виділити кілька речей рамкою, а правою кнопкою, щоб рухати план.",
  "tour.4": "Подивіться результат у 3D: клавіша 2 або перемикач угорі.",

  "gallery.open": "Новий проєкт",
  "gallery.title": "Новий проєкт",
  "gallery.house": "Тип будинку",
  "gallery.rooms": "Кімнати",
  "gallery.any": "Усі",
  "gallery.empty": "Таких шаблонів поки немає. Спробуйте інший фільтр.",
  "gallery.box": "Порожня коробка",
  "gallery.boxNote": "4 × 5 м, вікно, двері, базове оздоблення",
  "gallery.note":
    "Поточний проєкт збережено в цьому браузері. Площі шаблонів орієнтовні, усе можна змінити.",
  "house.khrushchevka": "Хрущовка",
  "house.czech": "Чеський проєкт",
  "house.stalinka": "Сталінка",
  "house.newBuild": "Новобудова",

  "finish.tabRoom": "Кімната",
  "finish.tabFloor": "Підлога",
  "finish.tabWalls": "Стіни",
  "finish.tabCeiling": "Стеля",
  "finish.tabs": "Розділи кімнати",
  "finish.material": "Матеріал",
  "finish.wallpaperKind": "Вид шпалер",
  "finish.color": "Колір",
  "finish.colorCode": "Код кольору",
  "finish.colorError": "Формат #RRGGBB",
  "finish.palette": "Палітра",
  "finish.recent": "Нещодавні в проєкті",
  "finish.gloss": "Ступінь блиску",
  "finish.pattern": "Укладання",
  "finish.scale": "Масштаб",
  "finish.rotation": "Поворот",
  "finish.scaleError": "Від 10 до 1000 %",
  "finish.rotationError": "Від 0 до 359°",
  "finish.tileWidth": "Плитка, ширина",
  "finish.tileHeight": "Плитка, висота",
  "finish.tileError": "Від 1 до 300 см",
  "finish.groutWidth": "Шов",
  "finish.groutError": "Від 0 до 20 мм",
  "finish.groutColor": "Колір шва",
  "finish.mixed": "На стінах різні матеріали. Новий ляже на всі стіни кімнати.",
  "finish.copy": "Копіювати оздоблення",
  "finish.paste": "Вставити оздоблення",
  "finish.wallSide": "Сторона стіни",
  "finish.outside": "Зовні",
  "finish.wallFinish": "Оздоблення",
  "finish.unitMm": "мм",
  "finish.unitPercent": "%",
  "finish.unitDegree": "°",
  "baseboard.title": "Плінтус",
  "baseboard.enabled": "Плінтус по периметру",
  "baseboard.kind": "Тип",
  "baseboard.height": "Висота",
  "baseboard.heightError": "Від 3 до 30 см",
  "baseboard.color": "Колір",
  "baseboard.note": "Переривається біля дверей автоматично.",
  "ceiling.kind": "Конструкція",
  "ceiling.boxWidth": "Ширина короба",
  "ceiling.boxDrop": "Опускання",
  "ceiling.boxWidthError": "Від 10 до 300 см",
  "ceiling.boxDropError": "Від 3 до 100 см",
  "ceiling.led": "Прихована LED-стрічка",
  "ceiling.ledTone": "Світло стрічки",
  "ceiling.warm": "Тепле",
  "ceiling.neutral": "Нейтральне",
  "ceiling.cold": "Холодне",

  "material.paint": "Фарба",
  "material.wallpaper": "Однотонні шпалери",
  "material.wallpaperStripes": "Шпалери в смужку",
  "material.wallpaperCheck": "Шпалери в клітинку",
  "material.wallpaperGeometric": "Геометричні шпалери",
  "material.wallpaperDamask": "Шпалери з вензелями",
  "material.wallpaperFloral": "Шпалери з квітами",
  "material.wallpaperLinen": "Текстильні шпалери",
  "material.wallpaperJacquard": "Жакардові шпалери",
  "material.wallpaperConcrete": "Шпалери під бетон",
  "materialGroup.wallpaper": "Шпалери",
  "wallpaperKind.wallpaper": "Однотонні",
  "wallpaperKind.wallpaperStripes": "Смужка",
  "wallpaperKind.wallpaperCheck": "Клітинка",
  "wallpaperKind.wallpaperGeometric": "Геометрія",
  "wallpaperKind.wallpaperDamask": "Вензелі",
  "wallpaperKind.wallpaperFloral": "Квіти",
  "wallpaperKind.wallpaperLinen": "Текстиль",
  "wallpaperKind.wallpaperJacquard": "Жакард",
  "wallpaperKind.wallpaperConcrete": "Під бетон",
  "material.ceramicTile": "Керамічна плитка",
  "material.porcelainStoneware": "Керамограніт",
  "material.decorativePlaster": "Декоративна штукатурка",
  "material.wallPanels": "Стінові панелі",
  "material.stone": "Камінь",
  "material.brick": "Цегла",
  "material.laminate": "Ламінат",
  "material.parquet": "Паркет",
  "material.linoleum": "Лінолеум",
  "material.carpet": "Ковролін",
  "material.selfLevelingFloor": "Наливна підлога",
  "material.stretchCeilingMatte": "Натяжна, матова",
  "material.stretchCeilingGloss": "Натяжна, глянцева",
  "material.drywallCeiling": "Гіпсокартон",
  "material.slatCeiling": "Рейкова",

  "gloss.deepMatte": "Глибокоматова",
  "gloss.matte": "Матова",
  "gloss.semiMatte": "Напівматова",
  "gloss.satin": "Сатинова",
  "gloss.semiGloss": "Напівглянцева",
  "gloss.gloss": "Глянцева",

  "pattern.straight": "Пряма",
  "pattern.offset": "Зі зміщенням",
  "pattern.diagonal": "Діагональ",
  "pattern.herringbone": "Ялинка",

  "ceilingKind.flat": "Рівна",
  "ceilingKind.perimeterBox": "Короб по периметру",
  "ceilingKind.centerBox": "Короб у центрі",
  "ceilingKind.stepped": "Ступінчаста",

  "baseboardKind.mdf": "МДФ",
  "baseboardKind.pvc": "ПВХ",
  "baseboardKind.wood": "Дерево",
  "baseboardKind.hidden": "Тіньовий",

  "sash.fixed": "Глуха",
  "sash.turn": "Поворотна",
  "sash.tiltTurn": "Поворотно-відкидна",

  "roomType.unassigned": "Кімната",
  "roomType.living": "Вітальня",
  "roomType.bedroom": "Спальня",
  "roomType.kids": "Дитяча",
  "roomType.kitchen": "Кухня",
  "roomType.kitchenLiving": "Кухня-вітальня",
  "roomType.bathroom": "Ванна",
  "roomType.toilet": "Туалет",
  "roomType.hallway": "Коридор",
  "roomType.storage": "Комора",
  "roomType.balcony": "Балкон",

  "panel.room": "Кімната",
  "panel.roomType": "Призначення",
  "panel.roomName": "Назва",
  "panel.roomNamePlaceholder": "Наприклад, кабінет",
  "panel.roomArea": "Площа підлоги",
  "panel.roomPerimeter": "Периметр",
  "panel.roomCeiling": "Висота стелі",
  "panel.roomCeilingHint": "Порожнє поле: як у квартирі",
  "panel.totalArea": "Загальна площа",
  "panel.roomsCount": "Кімнат",

  "opening.door.swing": "Розпашні",
  "opening.door.double": "Двостулкові",
  "opening.door.sliding": "Розсувні вздовж стіни",
  "opening.door.pocket": "Розсувні в стіну",
  "opening.door.folding": "Складні, «книжка»",
  "opening.door.entrance": "Вхідні",
  "opening.door.balcony": "Балконні",
  "opening.window.single": "Одностулкове",
  "opening.window.double": "Двостулкове",
  "opening.window.triple": "Тристулкове",
  "opening.window.panoramic": "Панорамне",
  "opening.window.floor": "Панорамне в підлогу",

  "panel.door": "Двері",
  "panel.window": "Вікно",
  "panel.newDoor": "Нові двері",
  "panel.newWindow": "Нове вікно",
  "panel.openingType": "Тип",
  "panel.openingWidth": "Ширина",
  "panel.openingHeight": "Висота",
  "panel.sillHeight": "Висота підвіконня",
  "panel.fromStart": "Від початку стіни",
  "panel.fromEnd": "Від кінця стіни",
  "panel.openingWidthError": "Від 40 до 400 см",
  "panel.openingHeightError": "Від 50 до 300 см",
  "panel.sillError": "Від 0 до 200 см",
  "panel.offsetError": "Проріз має лишатися на стіні",
  "panel.flip": "Змінити бік",
  "panel.deleteOpening": "Видалити",
  "panel.standardWidths": "Стандартна ширина",
  "panel.placeHelp":
    "Наведіть на стіну і клацніть. Двері відчинятимуться в той бік стіни, де курсор.",

  "wallKind.partition": "Внутрішня",
  "wallKind.loadBearing": "Несуча",
  "wallKind.exterior": "Зовнішня",

  "deleteWall.title": "Видалити несучу стіну?",
  "deleteWall.body":
    "Знесення несучої стіни в житті потребує проєкту та погодження. Вікна й двері на ній теж зникнуть. Дію можна скасувати.",
  "deleteWall.confirm": "Видалити",
  "deleteWall.cancel": "Залишити",

  "shortcuts.select": "Вибір",
  "shortcuts.wall": "Малювати стіни",
  "shortcuts.door": "Ставити двері",
  "shortcuts.window": "Ставити вікна",
  "shortcuts.dimensions": "Показати або сховати розміри",
  "shortcuts.plan": "План",
  "shortcuts.view3d": "3D",
  "shortcuts.delete": "Видалити вибране",
  "shortcuts.catalog": "Каталог меблів і світла",
  "shortcuts.rotate": "Повернути предмет, з Shift у інший бік",
  "shortcuts.duplicate": "Дублювати предмет або світильник",
  "shortcuts.escape": "Завершити стіну або зняти вибір",
  "shortcuts.undo": "Скасувати",
  "shortcuts.redo": "Повторити",
  "shortcuts.pan": "Рухати план, також пробіл з мишкою або два пальці",
  "shortcuts.zoom": "Масштаб",
  "shortcuts.fit": "Показати весь план",
  "shortcuts.free": "Малювати без прив’язки",
  "shortcuts.help": "Ця довідка",
  "shortcuts.marquee": "Виділити рамкою",
  "shortcuts.addToSelection": "Додати до виділеного або прибрати",
  "shortcuts.selectAll": "Виділити все на плані",
  "keys.rightDrag": "Права кнопка",
  "keys.wheel": "Колесо або щипок",
  "keys.drag": "Тягнути по порожньому",
  "keys.click": "Клацання",

  "save.idle": "Зміни ще не збережено",
  "save.saving": "Зберігається…",
  "save.saved": "Збережено о {time}",
  "tabs.title": "Проєкт відкрито в іншій вкладці",
  "tabs.text":
    "Редагувати проєкт можна лише в одній вкладці, щоб зміни не затерли одні одних. Тут він поки відкритий для перегляду.",
  "tabs.takeOver": "Працювати тут",
  "tabs.view": "Лише переглянути",
  "tabs.banner": "Тільки перегляд: проєкт відкрито в іншій вкладці",
  "save.offline": "Немає інтернету, зміни збережено на цьому пристрої",
  "save.failed":
    "Не вдалося зберегти. Експортуйте проєкт у файл, щоб не втратити зміни",

  "checks.title": "Перевірки",
  "checks.empty": "Проблем не знайдено",
  "checks.list": "Усі перевірки проєкту",
  "checks.close": "Закрити перевірки",
  "checks.error": "Помилки",
  "checks.warning": "Попередження",
  "checks.hint": "Поради",
  "checks.show": "Показати",
  "checks.dismiss": "Не показувати більше",
  "checks.hidden": "Приховані",
  "checks.restore": "Повернути",
  "checks.allClear":
    "Усе гаразд. Коли редактор помітить проблему, вона з’явиться тут.",
  "checks.disclaimer":
    "Перевірки є рекомендаціями і не замінюють проєкт від інженера. Перепланування та роботи з несучими стінами, газом і електрикою потребують погодження та фахівців.",
  "checks.source.norm": "Норма",
  "checks.source.manufacturer": "Вимоги виробників",
  "checks.source.ergonomics": "Ергономіка",
  "checks.source.proposal": "Рекомендація",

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
  "ds.wallTypePartition": "Внутрішня",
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

  "rules.opening.outside-wall": () =>
    "Проріз не вміщається в стіну. Посуньте його або зменште ширину.",
  "rules.opening.overlap": () =>
    "Прорізи накладаються один на один. Розсуньте їх уздовж стіни.",
  "rules.door.interior-in-exterior": () =>
    "Міжкімнатні двері не ставлять у зовнішню стіну. Тут потрібні вхідні або балконні двері.",
  "rules.door.near-corner": (params: Params) =>
    `Двері ближче ніж ${lengthParam(params, "minGap")} до кута: не вміститься наличник.`,
  "rules.door.swing-clash": () =>
    "Двері відчиняються одні в одні. Змініть бік відчинення або посуньте одні з них.",
  "rules.door.blocked-by-item": () =>
    "Двері впираються в предмет. Посуньте предмет або змініть бік відчинення.",
  "rules.finish.wrong-surface": () =>
    "Цей матеріал не призначений для такої поверхні. Виберіть інший.",
  "rules.floor.wood-in-wet-room": () =>
    "Ламінат і паркет бояться вологи. У ванній краще плитка, керамограніт або наливна підлога.",
  "rules.item.collision": () =>
    "Предмет заходить у стіну або в інший предмет. Посуньте його.",
  "rules.item.above-ceiling": (params: Params) =>
    `Предмет вищий за стелю (${lengthParam(params, "ceiling")}). Зменште висоту.`,
  "rules.item.narrow-passage": (params: Params) =>
    `Прохід перед предметом ${lengthParam(params, "gap")}. Щоб пройти, треба хоча б ${lengthParam(params, "minPassage")}, зручно 90${NBSP}см.`,
  "rules.item.front-blocked": (params: Params) =>
    params.kind === "drawers"
      ? "Шухляди впираються в предмет або стіну і не висунуться повністю."
      : "Дверцята впираються в предмет або стіну і не відчиняться повністю.",
  "rules.kitchen.fridge-near-stove": (params: Params) =>
    `Холодильник за ${lengthParam(params, "gap")} від плити. Виробники радять щонайменше ${lengthParam(params, "minGap")}, інакше він нагрівається і швидше зношується.`,
  "rules.item.heavy-on-drywall": () =>
    "Це висить на гіпсокартоні. Потрібна закладна в стіні, інакше кріплення може не витримати.",
  "rules.bed.near-window-or-radiator": (params: Params) =>
    params.reason === "window"
      ? "Узголів’я під вікном, звідти тягне холодом. Краще поставити ліжко до глухої стіни."
      : "Ліжко біля батареї, вночі буде сухо й спекотно. Краще відступити хоча б на 50 см.",
  "rules.item.non-standard-size": (params: Params) =>
    `Нестандартний розмір: зазвичай ${axisNames[String(params.axis)] ?? ""} від ${lengthParam(params, "min")} до ${lengthParam(params, "max")}. Перевірте, чи такий предмет є в продажу.`,
  "rules.room.too-small": () =>
    "Схоже, це випадкова кімната площею менше 1 м². Перевірте, чи стіни стоять там, де треба.",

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
  string | readonly string[] | PluralForms | ((params: Params) => string)
>;

export type Dictionary = typeof uk;
