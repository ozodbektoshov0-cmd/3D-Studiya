/* ---- Dastur tili: O’zbekcha (asl matn) / English / Русский / العربية ----
   Interfeys matnlari o’zbekcha yozilgan. Til almashganda matn va title atributlari lug’at bo’yicha almashtiriladi.
   Lug’atda yo’q matn o’zbekcha qoladi. Yangi matn qo’shish: pastdagi ro’yxatga “o’zbekcha|English|Русский” qatorini qo’shing. */
(function(){
const raw=`✂ Aniq kesish|✂ Exact cut|✂ Точный разрез
Yoqilsa, shakl chizig’i kesib o’tgan uchburchaklar bo’linadi — qirra tekis chiqadi, qoldiq qolmaydi. “Tegsa” rejimida ishlamaydi.|If on, triangles crossed by the shape outline are split — the edge comes out smooth with no leftovers. Not used in “Touch” mode.|Если включено, треугольники, пересечённые контуром фигуры, разрезаются — край получается ровным, без остатков. В режиме «Касание» не работает.
Shakl bilan Detach|Detach by shape|Detach по фигуре
SHAKL BILAN DETACH|DETACH BY SHAPE|DETACH ПО ФИГУРЕ
Chiziq|Line|Линия
Erkin chiziq|Freehand line|Свободная линия
Aylana|Circle|Круг
Ellips|Ellipse|Эллипс
Uchburchak|Triangle|Треугольник
Romb|Diamond|Ромб
Olti burchak|Hexagon|Шестиугольник
Yulduz|Star|Звезда
Lasso (erkin shakl)|Lasso (free shape)|Лассо (свободная форма)
Ko’pburchak|Polygon|Многоугольник
Ko’rinish:|View:|Вид:
Ko’rinadigan|Visible only|Только видимые
Orqasi bilan|Through (X-ray)|Насквозь (X-ray)
Qamrov:|Coverage:|Охват:
Markaz|Center|Центр
To’liq|Fully inside|Целиком
Tegsa|Touch|Касание
Qalinlik (px):|Thickness (px):|Толщина (px):
✥ Aylantirish|✥ Orbit|✥ Вращение
Tanlov:|Selection:|Выбор:
Yangi|New|Новый
+ Qo’sh|+ Add|+ Добавить
− Ayir|− Subtract|− Вычесть
Bog’langan (L)|Linked (L)|Связанные (L)
Teskari (Ctrl+I)|Invert (Ctrl+I)|Инверсия (Ctrl+I)
Tozalash|Clear|Очистить
Detach — yangi mesh (Enter)|Detach — new mesh (Enter)|Detach — новый меш (Enter)
Nusxa sifatida|As copy|Как копию
Chizing: Shift — qo’shish, Alt — ayirish. O’ng/o’rta tugma — kamera. Ko’pburchak: bosib nuqta qo’ying, Enter/ikki marta bosish — yopish.|Draw: Shift — add, Alt — subtract. Right/middle button — camera. Polygon: click to place points, Enter/double click — close.|Рисуйте: Shift — добавить, Alt — вычесть. Правая/средняя кнопка — камера. Многоугольник: кликайте точки, Enter/двойной клик — замкнуть.

Fayl|File|Файл
Tahrir|Edit|Правка
Qo’shish|Add|Добавить
Obyekt|Object|Объект
Material|Material|Материал
Asboblar|Tools|Инструменты
Model|Model|Модель
Ko’rinish|View|Вид
Ochish (import)…|Open (import)…|Открыть (импорт)…
DFF bilan TXD|DFF with TXD|DFF вместе с TXD
Faqat tanlangan|Selected only|Только выбранное
Eksport|Export|Экспорт
TXD eksport|Export TXD|Экспорт TXD
Render (PNG)|Render (PNG)|Рендер (PNG)
Render (PNG) tayyor|Render (PNG) is ready|Рендер (PNG) готов
Bekor qilish · Ctrl+Z|Undo · Ctrl+Z|Отменить · Ctrl+Z
Qaytarish · Ctrl+Y|Redo · Ctrl+Y|Повторить · Ctrl+Y
Nusxa · Shift+D|Duplicate · Shift+D|Дублировать · Shift+D
O’chirish · X|Delete · X|Удалить · X
Dummy…|Dummy…|Дамми…
Kub|Cube|Куб
Shar|Sphere|Сфера
Silindr|Cylinder|Цилиндр
Konus|Cone|Конус
Halqa|Torus|Тор
Tekislik|Plane|Плоскость
Markazni o’rnatish|Set origin|Установить центр
Silliq / qirrali|Smooth / flat|Гладкий / гранёный
Ko’zgu X|Mirror X|Зеркало X
Ko’zgu Y|Mirror Y|Зеркало Y
Ko’zgu Z|Mirror Z|Зеркало Z
Yashirish / ko’rsatish|Hide / show|Скрыть / показать
Hamma meshlarga|Apply to all meshes|Ко всем мешам
Chrome (yaltiratish)|Chrome (polished)|Хром (полировка)
Yaltiroq bo’yoq|Glossy paint|Глянцевая краска
Oyna|Glass|Стекло
Mat|Matte|Матовый
Poligon kamaytirish (% qoladi)|Reduce polygons (% kept)|Уменьшить полигоны (% остаётся)
GTA SA: avto tayyorlash (kuzov, oyna, eshik, chiroq)|GTA SA: auto-prepare (body, windows, doors, lights)|GTA SA: авто-подготовка (кузов, стёкла, двери, фары)
Tanlanganni kuzov (yashil) qilish|Make selected the body (green)|Сделать выбранное кузовом (зелёным)
Avval kuzov meshlarini tanlang|Select the body meshes first|Сначала выберите меши кузова
DFF: ixcham yozish|DFF: compact output|DFF: компактная запись
Poligon ko’paytirish (asliga qaytarish)|Increase polygons (restore original)|Увеличить полигоны (вернуть оригинал)
Poligon kamaytirishdan oldingi asl holatga qaytaradi|Restores the original mesh from before polygon reduction|Возвращает исходную сетку до уменьшения полигонов
Qaytariladigan asl yo’q — avval poligon kamaytiring|No original to restore — reduce polygons first|Нечего восстанавливать — сначала уменьшите полигоны
Geometriya kamaytirilgandan keyin o’zgargan — asliga qaytarib bo’lmaydi|Geometry changed after reduction — cannot restore original|Геометрия изменена после уменьшения — восстановить нельзя
Yengil mashina 4.5 m|Car 4.5 m|Легковой автомобиль 4.5 м
Kichik mashina 3.8 m|Small car 3.8 m|Малолитражка 3.8 м
Sedan / politsiya 5.0 m|Sedan / police 5.0 m|Седан / полиция 5.0 м
Jip / furgon 5.2 m|SUV / van 5.2 m|Джип / фургон 5.2 м
Yuk mashinasi 7.5 m|Truck 7.5 m|Грузовик 7.5 м
Avtobus 11 m|Bus 11 m|Автобус 11 м
Mototsikl 2.1 m|Motorcycle 2.1 m|Мотоцикл 2.1 м
Velosiped 1.7 m|Bicycle 1.7 m|Велосипед 1.7 м
Odam (bo’yi 1.8 m)|Person (height 1.8 m)|Человек (рост 1.8 м)
Avto razmer|Auto size|Авто-размер
Yerga qo’yish va markazlash|Place on ground and center|Поставить на землю и центрировать
Attach (birlashtirish)|Attach (merge)|Attach (объединить)
Detach (ajratish)|Detach (separate)|Detach (разделить)
Joyini almashtirish (2 obyekt)|Swap positions (2 objects)|Поменять местами (2 объекта)
Birinchisini ikkinchisiga qo’yish|Move first to second|Поставить первый на второй
Reset to parent (o’qlarni tekislash)|Reset to parent (align axes)|Reset to parent (выровнять оси)
Teskari tanlash|Invert selection|Инвертировать выбор
Tanlovni tozalash|Clear selection|Снять выделение
Hammasini ko’rsatish|Show all|Показать всё
Hammasini yashirish|Hide all|Скрыть всё
Faqat tanlanganni ko’rsatish|Show selected only|Показать только выбранное
Uchlarni birlashtirish (weld)|Weld vertices|Объединить вершины (weld)
Normallarni teskari qilish|Flip normals|Перевернуть нормали
Normallarni qayta hisoblash (burchak)|Recalculate normals (angle)|Пересчитать нормали (угол)
Ajratish: bog’langan qismlar|Separate: connected parts|Разделить: связанные части
Ajratish: material bo’yicha|Separate: by material|Разделить: по материалу
Tayanch nuqtani markazlash|Center pivot point|Центрировать опорную точку
LOD nusxalar yaratish|Create LOD copies|Создать копии LOD
Ko’zgu nusxa X|Mirror copy X|Зеркальная копия X
Ko’zgu nusxa Y|Mirror copy Y|Зеркальная копия Y
Ko’zgu nusxa Z|Mirror copy Z|Зеркальная копия Z
Material bo’yicha tanlash|Select by material|Выбрать по материалу
Avtomobil ierarxiyasini tekshirish|Check vehicle hierarchy|Проверить иерархию автомобиля
Yetishmagan dummylarni yaratish|Create missing dummies|Создать недостающие дамми
Yetishmagan _ok/_dam juftlarini yaratish|Create missing _ok/_dam pairs|Создать недостающие пары _ok/_dam
Normalni teskari (flip)|Flip normal|Перевернуть нормаль
Weld (nuqtalarni birlashtirish + silliq)|Weld (merge vertices + smooth)|Weld (слияние вершин + сглаживание)
Transformni qotirish (Apply)|Apply transform|Применить трансформацию
Yakkalash (faqat tanlangan)|Isolate (selected only)|Изолировать (только выбранное)
O’lchash (2 nuqta)|Measure (2 points)|Измерить (2 точки)
Soya|Shadow|Тень
Avto aylanish|Auto rotate|Автовращение
Animatsiya ▶|Animation ▶|Анимация ▶
Animatsiya ⏸|Animation ⏸|Анимация ⏸
Fon: standart|Background: default|Фон: стандартный
Fon rangi|Background color|Цвет фона
Old|Front|Спереди
O’ng|Right|Справа
Yuqori|Top|Сверху
Edit (Tab)|Edit (Tab)|Правка (Tab)
Ko’p tanlash|Multi-select|Мультивыбор
Hammasi (Ctrl+A)|Select all (Ctrl+A)|Выбрать всё (Ctrl+A)
Ramka|Box select|Рамка
Karkas|Wireframe|Каркас
Panjara|Grid|Сетка
Magnit|Snap|Привязка
Modelni shu yerga tashlang yoki Fayl → Ochish (import).|Drop a model here or use File → Open (import).|Перетащите модель сюда или Файл → Открыть (импорт).
Teksturalar|Textures|Текстуры
Xossalar|Properties|Свойства
Nom|Name|Имя
Rang|Color|Цвет
G’adir-budurlik|Roughness|Шероховатость
Metallik|Metalness|Металличность
Shaffoflik|Opacity|Прозрачность
Joy|Position|Позиция
Burilish|Rotation|Поворот
O’lcham|Scale|Масштаб
Model ochilmagan.|No model loaded.|Модель не открыта.
Mesh tanlang|Select a mesh|Выберите меш
Avval mesh tanlang|Select a mesh first|Сначала выберите меш
Avval Edit mode’dan chiqing|Exit Edit mode first|Сначала выйдите из режима Edit
O’lchash: modelda 2 nuqtani bosing|Measure: click 2 points on the model|Измерение: нажмите 2 точки на модели
O’lchash o’chirildi|Measuring turned off|Измерение выключено
2-nuqtani bosing|Click the 2nd point|Нажмите 2-ю точку
Ko’chirish (G)|Move (G)|Переместить (G)
Aylantirish (R)|Rotate (R)|Повернуть (R)
O’lcham (S)|Scale (S)|Масштаб (S)
Kamera (F)|Camera (F)|Камера (F)
G ko’chirish · R aylantirish · S o’lcham · Shift+D nusxa · X o’chirish · F kamera · Tab edit mode|G move · R rotate · S scale · Shift+D duplicate · X delete · F camera · Tab edit mode|G перемещение · R поворот · S масштаб · Shift+D дубль · X удалить · F камера · Tab режим правки
⚙ Sozlamalar|⚙ Settings|⚙ Настройки
ⓘ Ilova haqida|ⓘ About|ⓘ О приложении
Sozlamalar|Settings|Настройки
Ilova haqida|About|О приложении
Yopish|Close|Закрыть
3D ko’rinish sifati|3D view quality|Качество 3D-вида
Ko’rinish sifatini tanlang|Choose view quality|Выберите качество вида
Tayyor to’plam. Pastdagi “Sifatni alohida sozlash” o’zgarsa, “Maxsus” bo’ladi.|Preset. If you change “Fine-tune quality” below, it becomes “Custom”.|Готовый набор. Если изменить «Тонкую настройку качества» ниже, станет «Особый».
FPS chegarasi|FPS limit|Ограничение FPS
Past FPS batareyani tejaydi.|A lower FPS saves battery.|Низкий FPS экономит батарею.
Cheklovsiz|Unlimited|Без ограничений
Orqa fon rangi|Background color|Цвет фона
Standart fon|Default background|Стандартный фон
Qaytarish|Reset|Сбросить
Past|Low|Низкое
O’rta|Medium|Среднее
@Yuqori|High|Высокое
Maxsus|Custom|Особый
Sifatni alohida sozlash|Fine-tune quality|Тонкая настройка качества
Render o’lchami|Render size|Размер рендера
Kadr piksellari. Kattasi aniqroq, lekin sekinroq. Render (PNG) ham shu o’lchamda.|Frame resolution. Larger is sharper but slower. Render (PNG) uses it too.|Разрешение кадра. Больше — чётче, но медленнее. Рендер (PNG) тоже использует его.
FXAA qirralarni silliqlash|FXAA edge smoothing|Сглаживание краёв FXAA
Qirralardagi “zinapoya”ni yumshatadi.|Softens jagged edges.|Смягчает «лесенку» на краях.
Soyalar aniqligi|Shadow quality|Чёткость теней
Past (512)|Low (512)|Низкая (512)
O’rta (1024)|Medium (1024)|Средняя (1024)
Yuqori (2048)|High (2048)|Высокая (2048)
Ultra (4096)|Ultra (4096)|Ультра (4096)
Soya turi|Shadow type|Тип тени
Yumshoq|Soft|Мягкая
Aniq|Sharp|Чёткая
Qattiq|Hard|Жёсткая
Detallar tiniqligi|Detail sharpness|Резкость деталей
Qiya burchakdagi teksturalar tiniqligi (anizotropiya).|Sharpness of textures at steep angles (anisotropy).|Резкость текстур под острым углом (анизотропия).
O’chiq|Off|Выкл.
Xotirani tejash|Memory saving|Экономия памяти
Render o’lchami ≤ 100%, soya ≤ 1024, anizotropiya o’chiq.|Render size ≤ 100%, shadows ≤ 1024, anisotropy off.|Размер рендера ≤ 100%, тени ≤ 1024, анизотропия выкл.
Yoritish va ko’rinish|Lighting and view|Освещение и вид
Yoritish rejimi|Lighting mode|Режим освещения
Studiya|Studio|Студия
Kun|Daylight|День
Kechqurun|Evening|Вечер
Qattiq|Hard|Жёсткое
Umumiy yorug’lik|Ambient light|Общий свет
Asosiy yorug’lik|Main light|Основной свет
Yorug’lik yo’nalishi|Light direction|Направление света
Yorug’lik balandligi|Light elevation|Высота света
Yorug’lik rangi|Light color|Цвет света
Ranglar ishlovi (tone mapping)|Color processing (tone mapping)|Обработка цвета (tone mapping)
Yo’q|None|Нет
Chiziqli|Linear|Линейная
Ekspozitsiya|Exposure|Экспозиция
Soya qoraligi|Shadow darkness|Тёмность тени
Koordinata o’qlari|Coordinate axes|Оси координат
Dummylarni ko’rsatish|Show dummies|Показывать dummy
GTA dummy belgilari (to’q sariq oktaedrlar). O’chiq bo’lsa ular sahnada ko’rinmaydi, lekin Outliner’da qoladi va eksportga kiradi (DFF/YFT).|GTA dummy markers (orange octahedrons). When off they are hidden in the viewport but stay in the Outliner and are included in the export (DFF/YFT).|Маркеры GTA dummy (оранжевые октаэдры). Если выключено — скрыты в окне просмотра, но остаются в Outliner и попадают в экспорт (DFF/YFT).
Kamera va tahrirlash|Camera and editing|Камера и правка
Ko’rish burchagi (FOV)|Field of view (FOV)|Угол обзора (FOV)
Kamera silliq to’xtashi|Smooth camera stop|Плавная остановка камеры
Aylantirish tezligi|Rotation speed|Скорость вращения
Yaqinlashtirish tezligi|Zoom speed|Скорость зума
Siljitish tezligi|Pan speed|Скорость сдвига
Avto aylanish tezligi|Auto-rotate speed|Скорость автовращения
Tutqich (gizmo) o’lchami|Gizmo size|Размер манипулятора (gizmo)
Tutqich koordinatasi|Gizmo space|Система координат манипулятора
Global|Global|Глобальная
Lokal|Local|Локальная
Magnit: siljitish qadami|Snap: move step|Привязка: шаг сдвига
Magnit: burish qadami|Snap: rotation step|Привязка: шаг поворота
Magnit: o’lcham qadami|Snap: scale step|Привязка: шаг масштаба
Bekor qilish tarixi|Undo history|История отмены
Eng ko’p saqlanadigan amallar soni.|Maximum number of stored actions.|Максимальное число сохраняемых действий.
Interfeys va asboblar|Interface and tools|Интерфейс и инструменты
Dastur tili|Language|Язык
Interfeys o’lchami|Interface size|Размер интерфейса
Kichik|Small|Маленький
Oddiy|Normal|Обычный
Katta|Large|Большой
Juda katta|Extra large|Очень большой
Asosiy rang|Accent color|Основной цвет
Chap asboblar paneli|Left tool panel|Левая панель инструментов
Ko’rinish tugmalari (Ortho, Karkas…)|View buttons (Ortho, Wireframe…)|Кнопки вида (Ortho, Каркас…)
O’ng panel (Outliner, Xossalar)|Right panel (Outliner, Properties)|Правая панель (Outliner, Свойства)
Pastki holat qatori|Bottom status bar|Нижняя строка состояния
O’ng panel kengligi|Right panel width|Ширина правой панели
Klaviatura yorliqlari|Keyboard shortcuts|Горячие клавиши
G ko’chirish · R aylantirish · S o’lcham\\nShift+D nusxa · X o’chirish · F kamera\\nCtrl+Z / Ctrl+Y bekor qilish / qaytarish\\nTab — Edit mode · Ctrl+A hammasi\\nNumpad 1 / 3 / 7 — old / o’ng / yuqori|G move · R rotate · S scale\\nShift+D duplicate · X delete · F camera\\nCtrl+Z / Ctrl+Y undo / redo\\nTab — Edit mode · Ctrl+A select all\\nNumpad 1 / 3 / 7 — front / right / top|G перемещение · R поворот · S масштаб\\nShift+D дубль · X удалить · F камера\\nCtrl+Z / Ctrl+Y отмена / повтор\\nTab — режим Edit · Ctrl+A выбрать всё\\nNumpad 1 / 3 / 7 — спереди / справа / сверху
Fayllar va tiklash|Files and recovery|Файлы и восстановление
Standart eksport formati|Default export format|Формат экспорта по умолчанию
Eksport: maks. tekstura|Export: max texture|Экспорт: макс. текстура
DFF bilan TXD ham eksport|Also export TXD with DFF|Экспортировать TXD вместе с DFF
Eksport: Z-up|Export: Z-up|Экспорт: Z-up
Render (PNG): shaffof fon|Render (PNG): transparent background|Рендер (PNG): прозрачный фон
Sahifadan chiqishda ogohlantirish|Warn before leaving the page|Предупреждать при выходе со страницы
Model ochiq bo’lsa, saqlanmagan o’zgarishlar yo’qolishidan oldin so’raydi.|If a model is open, asks before unsaved changes are lost.|Если модель открыта, спросит перед потерей несохранённых изменений.
Sozlamalarni zaxiralash|Back up settings|Резервная копия настроек
Faylga saqlash (.json)|Save to file (.json)|Сохранить в файл (.json)
Sozlamalarni tiklash|Restore settings|Восстановить настройки
Fayldan yuklash…|Load from file…|Загрузить из файла…
Standart sozlamalarga qaytarish|Reset to defaults|Сбросить к стандартным
Hammasini asliga qaytarish|Reset everything|Сбросить всё
Ilova keshi|App cache|Кэш приложения
Yangilanish ko’rinmasa yordam beradi. Modellar o’chmaydi, lekin ochiq sahna yopiladi.|Helps if an update does not show. Your files are safe, but the open scene is closed.|Помогает, если обновление не отображается. Файлы не удаляются, но открытая сцена закроется.
Keshni tozalash va qayta yuklash|Clear cache and reload|Очистить кэш и перезагрузить
Sozlamalar asliga qaytarildi|Settings were reset|Настройки сброшены
Sozlamalar yuklandi|Settings loaded|Настройки загружены
Sozlamalar fayli yaroqsiz|Invalid settings file|Недопустимый файл настроек
3D Studiya — brauzerda ishlaydigan 3D ko’rish, tahrirlash va konvertatsiya dasturi. Fayllar serverga yuklanmaydi: hammasi qurilmangizning o’zida bajariladi. Ilovani telefon yoki kompyuterga o’rnatib, internetsiz ham ishlatish mumkin.|3D Studiya is a 3D viewer, editor and converter that runs in the browser. Files are not uploaded to a server: everything runs on your own device. You can install the app on a phone or computer and use it offline.|3D Studiya — программа для просмотра, редактирования и конвертации 3D в браузере. Файлы не загружаются на сервер: всё выполняется на вашем устройстве. Приложение можно установить на телефон или компьютер и работать без интернета.
Imkoniyatlar|Features|Возможности
GLB, GLTF, OBJ, FBX, STL, PLY, DAE, 3MF, USD, SKP, Z3D, STEP va boshqa ko’plab formatlarni ochish va eksport qilish.|Open and export GLB, GLTF, OBJ, FBX, STL, PLY, DAE, 3MF, USD, SKP, Z3D, STEP and many other formats.|Открытие и экспорт GLB, GLTF, OBJ, FBX, STL, PLY, DAE, 3MF, USD, SKP, Z3D, STEP и многих других форматов.
GTA modlari uchun: DFF, TXD, YFT, YDR, YTD va RPF fayllari, avto razmer, dummy va _ok/_dam vositalari.|For GTA mods: DFF, TXD, YFT, YDR, YTD and RPF files, auto size, dummy and _ok/_dam tools.|Для модов GTA: файлы DFF, TXD, YFT, YDR, YTD и RPF, авто-размер, дамми и инструменты _ok/_dam.
Tahrirlash: ko’chirish, aylantirish, o’lcham, Edit mode, Boolean, poligon kamaytirish, material presetlari.|Editing: move, rotate, scale, Edit mode, Boolean, polygon reduction, material presets.|Редактирование: перемещение, поворот, масштаб, режим Edit, Boolean, уменьшение полигонов, пресеты материалов.
Soya, o’lchash, animatsiya, X-ray, Render (PNG) va ko’rinish sifati sozlamalari.|Shadows, measuring, animation, X-ray, Render (PNG) and view quality settings.|Тени, измерение, анимация, X-ray, рендер (PNG) и настройки качества вида.
Ilova yaratuvchilari|App creators|Создатели приложения
va|and|и
Manzil|Address|Адрес
Buxoro, O’zbekiston|Bukhara, Uzbekistan|Бухара, Узбекистан
Ijtimoiy tarmoqlar|Social networks|Социальные сети
Sayt — 3d-studiya.vercel.app|Website — 3d-studiya.vercel.app|Сайт — 3d-studiya.vercel.app
Texnologiyalar|Technologies|Технологии
Three.js r147 · OpenCascade (STEP/IGES) · rhino3dm · OpenSKP (MIT) · fflate. Uchinchi tomon litsenziyalari: THIRD_PARTY_LICENSES.md.|Three.js r147 · OpenCascade (STEP/IGES) · rhino3dm · OpenSKP (MIT) · fflate. Third-party licenses: THIRD_PARTY_LICENSES.md.|Three.js r147 · OpenCascade (STEP/IGES) · rhino3dm · OpenSKP (MIT) · fflate. Лицензии сторонних компонентов: THIRD_PARTY_LICENSES.md.
3D Studiya — ko’rish, tahrirlash, konvertatsiya|3D Studiya — view, edit, convert|3D Studiya — просмотр, редактирование, конвертация
Rasmdan 3D…|Image to 3D…|Из изображения в 3D…
Rasmdan 3D|Image to 3D|Из изображения в 3D
Rasm tanlash (PNG, JPG, WEBP)…|Choose image (PNG, JPG, WEBP)…|Выбрать изображение (PNG, JPG, WEBP)…
Rasm tanlanmagan|No image selected|Изображение не выбрано
Rejim|Mode|Режим
Relyef — yorqinlik balandlikka aylanadi|Relief — brightness becomes height|Рельеф — яркость становится высотой
Siluet — kontur bo’yicha cho’zish|Silhouette — extrude along the outline|Силуэт — выдавливание по контуру
Siluet / Logo — kontur bo’yicha (tavsiya)|Silhouette / Logo — along outline (recommended)|Силуэт / Логотип — по контуру (рекомендуется)
Relyef — yorqinlik balandlikka|Relief — brightness to height|Рельеф — яркость в высоту
Logo optimallashtirish (Otsu + tozalash)|Logo optimization (Otsu + cleanup)|Оптимизация логотипа (Otsu + очистка)
Kenglik|Width|Ширина
Balandlik / qalinlik|Height / thickness|Высота / толщина
Asos qalinligi|Base thickness|Толщина основания
Aniqlik (panjara):|Detail (grid):|Детализация (сетка):
Yumshatish:|Smoothing:|Сглаживание:
Yumshatish (faqat relyef):|Smoothing (relief only):|Сглаживание (только рельеф):
Siluet chegarasi:|Silhouette threshold:|Порог силуэта:
Teskari (yorug’ ↔ qorong’i)|Invert (light ↔ dark)|Инверсия (светлое ↔ тёмное)
Rasmni tekstura qilib qo’llash|Apply image as texture|Применить изображение как текстуру
Yaratish|Create|Создать
Yopish|Close|Закрыть
Avval rasm tanlang|Choose an image first|Сначала выберите изображение
logo aniqlandi|logo detected|логотип обнаружен
Hech narsa yaratilmadi: “Teskari”ni yoqing yoki chegarani o’zgartiring|Nothing created: enable Invert or change the threshold|Ничего не создано: включите «Инверсия» или измените порог
(aniqlikni kamaytiring)|(reduce detail)|(уменьшите детализацию)
Logo uchun: Siluet + Logo optimallashtirish yoqilgan holda eng yaxshi natija. Aniqlikni 64–112 orasida saqlang — poligon kam, sifat yaxshi.|For logos: Silhouette + Logo optimization gives the best result. Keep detail 64–112 — fewer polygons, better quality.|Для логотипов: Силуэт + Оптимизация логотипа даёт лучший результат. Держите детализацию 64–112 — меньше полигонов, лучше качество.
Detalni moslashtirish (donor → maqsad)…|Fit part (donor → target)…|Подгонка детали (донор → цель)…
Detalni moslashtirish|Fit part|Подгонка детали
Tanlanganni donor qil|Set selection as donor|Выбранное — донор
Tanlanganni maqsad qil|Set selection as target|Выбранное — цель
Yo’nalish|Orientation|Ориентация
Avtomatik (eng kam cho’zilish)|Automatic (least stretching)|Авто (наименьшее растяжение)
Eni (X)|Width (X)|Ширина (X)
Bo’yi (Y)|Height (Y)|Высота (Y)
Uzunligi (Z)|Length (Z)|Длина (Z)
Nisbatni saqlash (bir xil masshtab)|Keep proportions (uniform scale)|Сохранять пропорции (равный масштаб)
Maqsad chegarasidan chiqqanini qirqish|Trim parts outside the target bounds|Обрезать выходящее за границы цели
Kuzovga yopishtirish (oraliqni yopish)|Snap to body (close gaps)|Привязка к кузову (закрыть зазоры)
Eski detal|Old part|Старая деталь
Yashirish|Hide|Скрыть
O’chirish|Delete|Удалить
Qoldirish|Keep|Оставить
Moslashtirish|Fit|Подогнать
Donor va maqsadni belgilang|Set donor and target|Укажите донор и цель
Avval donor detalni tanlang|Select the donor part first|Сначала выберите деталь-донор
Avval maqsad detalni tanlang|Select the target part first|Сначала выберите целевую деталь
Maket|Layout|Макет
Modellash|Modeling|Моделирование
Materiallar|Materials|Материалы
Animatsiya|Animation|Анимация
3D Studiya — brauzerda, serversiz|3D Studiya — in your browser, no server|3D Studiya — в браузере, без сервера
Obyekt rejimi|Object Mode|Режим объекта
Edit rejimi|Edit Mode|Режим правки
Rejim|Mode|Режим
Sahna to’plami|Scene Collection|Коллекция сцены
To’plam|Collection|Коллекция
Obyekt tanlanmagan.|No object selected.|Объект не выбран.
Modelni sahnadan yoki Outliner’dan tanlang.|Select a model in the scene or the Outliner.|Выберите модель в сцене или в Outliner.
Transformatsiya|Transform|Трансформация
Sirt|Surface|Поверхность
Pleybek ×1|Playback ×1|Воспроизведение ×1
Pleybek ×0.5|Playback ×0.5|Воспроизведение ×0.5
Pleybek ×2|Playback ×2|Воспроизведение ×2
Pleybek ×0.25|Playback ×0.25|Воспроизведение ×0.25
Boshi|Start|Начало
Oxiri|End|Конец
Kadr|Frame|Кадр
Boshiga|Jump to start|В начало
Bir kadr orqaga|Previous frame|Предыдущий кадр
Ijro / to’xtatish (Probel)|Play / pause (Space)|Пуск / пауза (Пробел)
Bir kadr oldinga|Next frame|Следующий кадр
Oxiriga|Jump to end|В конец
O’lchash (2 nuqta)|Measure (2 points)|Измерение (2 точки)
Kub qo’shish|Add cube|Добавить куб
Yaqinlashtirish (sudrang) · bosish: modelga moslash|Zoom (drag) · click: fit to model|Масштаб (тяните) · клик: вписать модель
Siljitish (sudrang)|Pan (drag)|Сдвиг (тяните)
Perspektiva / Ortho|Perspective / Ortho|Перспектива / Ortho
Ko’rsatish / yashirish|Show / hide|Показать / скрыть
Tuzilma|Structure|Структура
Ota qilish (aktiv → ikkinchisiga bola)|Parent (active → child of the other)|Назначить родителя (активный → дочерний)
Ildizga ajratish (Unparent)|Unparent (move to root)|Отвязать (в корень)
Boolean: birlashtirish|Boolean: union|Булево: объединение
Boolean: A − B (ayirish)|Boolean: A − B (difference)|Булево: A − B (разность)
Boolean: kesishma|Boolean: intersect|Булево: пересечение
Yuza rejimi (tanlash)|Face mode (select)|Режим граней (выбор)
Extrude (tortish)|Extrude|Выдавливание
Inset (ichkariga kichraytirish)|Inset (shrink inward)|Вставка (уменьшение внутрь)
Yuzani o’chirish|Delete face|Удалить грань
Chamfer (qirrani qiyalatish)|Chamfer (bevel the edge)|Фаска (скос ребра)
Bo’lish (subdivide: tanlangan yoki hammasi)|Subdivide (selected or all)|Подразделить (выбранное или всё)
Tanlovni bekor qilish|Deselect|Снять выделение
UV 90° burish|Rotate UV 90°|Повернуть UV на 90°
Skelet ko’rsatish|Show skeleton|Показать скелет
Suyak tanlash / burish|Select / rotate bone|Выбор / поворот кости
Kalit qo’shish (hozirgi poza)|Add key (current pose)|Добавить ключ (текущая поза)
Klip yaratish|Create clip|Создать клип
Kalitlarni tozalash|Clear keys|Очистить ключи
Qirqish zaxirasi:|Trim margin:|Запас обрезки:
Yopishtirish masofasi:|Snap distance:|Расстояние привязки:
1) Olinadigan detalni (donor) tanlang va tugmani bosing. 2) O‘rniga qo‘yiladigan detalni (maqsad) tanlang va tugmani bosing. 3) Moslashtirish.|1) Select the part to take (donor) and press the button. 2) Select the part it replaces (target) and press the button. 3) Fit.|1) Выберите берущуюся деталь (донор) и нажмите кнопку. 2) Выберите заменяемую деталь (цель) и нажмите кнопку. 3) Подогнать.
Yuza|Face|Грань
Skelet|Skeleton|Скелет
Klip|Clip|Клип
Davlat raqami (nomer)…|License plate (nomer)…|Номерной знак (номер)…
Davlat raqami (nomer)|License plate (nomer)|Номерной знак (номер)
Hudud|Region|Регион
Raqam|Number|Номер
Jismoniy shaxs|Individual|Физическое лицо
Yuridik shaxs|Legal entity|Юридическое лицо
Bayroq ranglari|Flag colors|Цвета флага
Nomerdagidek (tavsiya)|As on the plate (recommended)|Как на номере (рекомендуется)
Rasmiy davlat bayrog’i|Official state flag|Официальный государственный флаг
Eslatma:|Note:|Примечание:
plastina o’lchami turga bog’liq (uzun 520 × 110 mm, kvadrat 340 × 245 mm), birlik — metr. Qismlar alohida mesh: plastina, hoshiya, belgilar, bayroq, UZ. Eksport: Fayl → GLB, OBJ, DFF + TXD va boshqalar. Raqamni «01 A123BC» ko’rinishida ham yozish mumkin.|plate size depends on the type (long 520 × 110 mm, square 340 × 245 mm), unit — meter. Parts are separate meshes: plate, frame, characters, flag, UZ. Export: File → GLB, OBJ, DFF + TXD and others. You can also type the number as “01 A123BC”.|размер таблички зависит от типа (длинная 520 × 110 мм, квадратная 340 × 245 мм), единица — метр. Части — отдельные меши: табличка, рамка, символы, флаг, UZ. Экспорт: Файл → GLB, OBJ, DFF + TXD и др. Номер можно ввести и как «01 A123BC».
Format: jismoniy shaxs (harf + 3 raqam + 2 harf)|Format: individual (letter + 3 digits + 2 letters)|Формат: физическое лицо (буква + 3 цифры + 2 буквы)
Format: yuridik shaxs (3 raqam + 3 harf)|Format: legal entity (3 digits + 3 letters)|Формат: юридическое лицо (3 цифры + 3 буквы)
Boshqa tartib: belgilar avtomatik joylashtirildi|Other layout: characters were placed automatically|Другой порядок: символы расставлены автоматически
Hudud kodini yozing (masalan 01)|Enter the region code (e.g. 01)|Введите код региона (например 01)
Hudud kodi 1–2 belgi bo’lishi kerak|Region code must be 1–2 characters|Код региона — 1–2 символа
Raqamni yozing (masalan A123BC)|Enter the number (e.g. A123BC)|Введите номер (например A123BC)
Raqam juda uzun (ko’pi bilan 9 belgi)|Number is too long (9 characters at most)|Номер слишком длинный (не более 9 символов)
Nomer turi|Plate type|Тип номера
Uzun nomerlar (520 × 110 mm)|Long plates (520 × 110 mm)|Длинные номера (520 × 110 мм)
Kvadrat nomerlar (340 × 245 mm)|Square plates (340 × 245 mm)|Квадратные номера (340 × 245 мм)
Standart (hudud | raqam | bayroq, UZ)|Standard (region | number | flag, UZ)|Стандарт (регион | номер | флаг, UZ)
Standart, yashil hudud katagi|Standard, green region box|Стандарт, зелёная ячейка региона
Bayroq chapda (hududsiz)|Flag on the left (no region)|Флаг слева (без региона)
Yashil (harf + raqam)|Green (letters + digits)|Зелёный (буквы + цифры)
Ko’k (UN)|Blue (UN)|Синий (UN)
Yashil, hududli|Green, with region|Зелёный, с регионом
To’q sariq (H), hududli|Orange (H), with region|Оранжевый (H), с регионом
Hudud o’ngda|Region on the right|Регион справа
Kvadrat: o’ng ustunda hudud, bayroq, UZ|Square: region, flag, UZ in right column|Квадрат: регион, флаг, UZ в правой колонке
Kvadrat: yashil hudud katagi, bayroq, UZ|Square: green region box, flag, UZ|Квадрат: зелёная ячейка региона, флаг, UZ
Kvadrat: pastki o’ngda hudud, bayroq, UZ|Square: region, flag, UZ at bottom right|Квадрат: регион, флаг, UZ внизу справа
Kvadrat: pastki o’ngda yashil hudud, bayroq, UZ|Square: green region, flag, UZ at bottom right|Квадрат: зелёный регион, флаг, UZ внизу справа
Kvadrat: pastki o’ngda bayroq (hududsiz)|Square: flag at bottom right (no region)|Квадрат: флаг внизу справа (без региона)
Kvadrat: to’q sariq, hududli|Square: orange, with region|Квадрат: оранжевый, с регионом
Kvadrat: pastki o’ngda hudud (bayroqsiz)|Square: region at bottom right (no flag)|Квадрат: регион внизу справа (без флага)
Kvadrat: yashil (CMD)|Square: green (CMD)|Квадрат: зелёный (CMD)
Bir qatorli nomer: belgilar avtomatik joylashtiriladi|Single-row plate: characters are placed automatically|Однострочный номер: символы расставляются автоматически
Ikki qatorli: oxirgi 2 harf pastga, qolgani yuqoriga|Two rows: the last 2 letters go to the bottom row, the rest to the top|Две строки: последние 2 буквы — вниз, остальное — вверх
Ikki qatorli: boshidagi harflar yuqoriga, qolgani pastga|Two rows: leading letters go to the top row, the rest to the bottom|Две строки: начальные буквы — вверх, остальное — вниз
Ikki qatorli: raqamlar yuqoriga, harflar pastga|Two rows: digits on top, letters at the bottom|Две строки: цифры сверху, буквы снизу
Pastki qator uchun oxirida harf kerak (masalan 123AB)|The bottom row needs trailing letters (e.g. 123AB)|Для нижней строки нужны буквы в конце (например 123AB)
Yuqori qator uchun boshida harf kerak (masalan PAA123)|The top row needs leading letters (e.g. PAA123)|Для верхней строки нужны буквы в начале (например PAA123)
Raqam ham, harf ham kerak (masalan T123456)|Both digits and letters are needed (e.g. T123456)|Нужны и цифры, и буквы (например T123456)
Qator juda uzun (ko’pi bilan 7 belgi)|Row is too long (7 characters at most)|Строка слишком длинная (не более 7 символов)
Nomer turi noma’lum|Unknown plate type|Неизвестный тип номера
To’q sariq: standart (hudud | raqam | bayroq, UZ)|Orange: standard (region | number | flag, UZ)|Оранжевый: стандарт (регион | номер | флаг, UZ)
Kvadrat: to’q sariq, o’ng ustunda hudud, bayroq, UZ|Square: orange, region, flag, UZ in right column|Квадрат: оранжевый, регион, флаг, UZ в правой колонке
Kvadrat: to’q sariq, pastki o’ngda hudud, bayroq, UZ|Square: orange, region, flag, UZ at bottom right|Квадрат: оранжевый, регион, флаг, UZ внизу справа
Kvadrat: traktor belgisi, pastki o’ngda hudud, bayroq, UZ|Square: tractor symbol, region, flag, UZ at bottom right|Квадрат: знак трактора, регион, флаг, UZ внизу справа
Kvadrat: to’q sariq, traktor belgisi, hudud, bayroq, UZ|Square: orange, tractor symbol, region, flag, UZ|Квадрат: оранжевый, знак трактора, регион, флаг, UZ
YFT bilan YTD|YFT with YTD|YFT вместе с YTD
YFT bilan YTD ham eksport|Also export YTD with YFT|Экспортировать YTD вместе с YFT
YTD eksport|Export YTD|Экспорт YTD
Importda HQ yaxshilash|HQ upgrade on import|HQ-улучшение при импорте
Eksportda HQ yaxshilash|HQ upgrade on export|HQ-улучшение при экспорте
LOW mashinani HQ (sifatli) qilish…|Upgrade LOW car to HQ…|Улучшить LOW авто в HQ…
LOW → HQ (sifatli qilish)|LOW → HQ (Upgrade Quality)|LOW → HQ (Улучшение качества)
Silliqlash darajasi (subdivision)|Smoothing level (subdivision)|Уровень сглаживания (subdivision)
0 (faqat normallar)|0 (normals only)|0 (только нормали)
1× (4× poligon — tavsiya)|1× (4× polygons — recommended)|1× (4× полигонов — реком.)
2× (16× poligon — ultra)|2× (16× polygons — ultra)|2× (16× полигонов — ультра)
O’tkir qirra burchagi (°)|Crease angle (°)|Угол резких граней (°)
Avto PBR materiallar (kuzov, oyna, xrom, shina)|Auto PBR materials (body, glass, chrome, tire)|Авто PBR-материалы (кузов, стекло, хром, шина)
Past sifatli teksturalarni 2× tiniqlashtirish|2× sharpen low-res textures|2× повышение чёткости текстур
HQ qilish|Upgrade to HQ|Сделать HQ
GTA V mashina: YFT + YTD (zip)|GTA V car: YFT + YTD (zip)|Авто GTA V: YFT + YTD (zip)
YTD nomi|YTD name|Имя YTD
GTA V mashinasi uchun YFT (skelet va bo’laklar) va YTD (DXT1/DXT5 teksturalar) bitta zip’da.|YFT (skeleton & parts) and YTD (DXT1/DXT5 textures) for GTA V vehicle in one zip.|YFT (скелет и детали) и YTD (текстуры DXT1/DXT5) для авто GTA V в одном zip.
YFT optimizatsiyasi|Optimize YFT mesh|Оптимизация YFT
YFT mesh optimizatsiyasi|YFT mesh optimization|Оптимизация меша YFT
Takroriy uchlarni birlashtirib, degenerat uchburchaklarni tozalaydi (fayl hajmini kichraytiradi).|Welds duplicate vertices and combines degenerate triangles to reduce file size.|Объединяет дубликаты вершин и удаляет вырожденные треугольники для уменьшения размера файла.
Ommaviy|Batch|Пакетно
Tozalash|Clear|Очистить
Tayyor|Done|Готово
Modelni shu yerga tashlang|Drop a 3D model here|Перетащите 3D-модель сюда
yoki Fayl → Ochish (import) orqali yuklang|or open via File → Open (import)|или откройте через Файл → Открыть (импорт)
Tekstura qidirish…|Search textures…|Поиск текстур…
Tekstura qo’shish…|Add texture…|Добавить текстуру…
Meshga qo’llash|Apply to mesh|Применить к мешу
Modeldan|From model|Из модели
Yuklangan|Imported|Загружено
Faol|In use|Активна
Mos tekstura topilmadi|No matching textures|Текстуры не найдены
Hali tekstura yo’q — PNG, JPG, TXD, YTD yoki model yuklang.|No textures yet — import PNG, JPG, TXD, YTD, or a model.|Текстур пока нет — откройте PNG, JPG, TXD, YTD или модель.
`;
const SUP=['uz','en','ru','ar','az','tr','kk','ky','tg','tk'];
const D={en:{},ru:{},ar:{},az:{},tr:{},kk:{},ky:{},tg:{},tk:{}};const AF=[];const LARM={};const PF_MAP={};const LARM_MAP={};const nz=x=>x.replace(/[‘ʻʼ']/g,'’');
raw.trim().split('\n').forEach(l=>{const a=l.split('|');if(a.length==3){const k=a[0].replace(/\\n/g,'\n');D.en[k]=a[1].replace(/\\n/g,'\n');D.ru[k]=a[2].replace(/\\n/g,'\n')}});
/* o’zgaruvchan sonli matnlar */
const P=[
 [/^«(.+)» belgisi yo’q\. Faqat lotin harflari \(A–Z\) va raqamlar \(0–9\)$/,'Character “$1” is not available. Only Latin letters (A–Z) and digits (0–9)','Символа «$1» нет. Только латинские буквы (A–Z) и цифры (0–9)'],
 [/^Nomer yaratildi: (.+) · (.+) uchburchak$/,'Plate created: $1 · $2 triangles','Номер создан: $1 · треугольников: $2'],
 [/^(.+): PS2 native DFF \(GTA PS2 versiyasi\) qo’llanmaydi.*$/,'$1: PS2 native DFF (GTA PS2 version) is not supported — a PC DFF (San Andreas / Vice City / III) is needed','$1: PS2 native DFF (версия GTA для PS2) не поддерживается — нужен DFF для ПК (San Andreas / Vice City / III)'],
 [/^(.+): DFF buzuq yoki to’liq emas.*$/,'$1: DFF is corrupt or incomplete (the file may be truncated) — copy the file again','$1: DFF повреждён или неполон (файл мог быть обрезан) — скопируйте файл заново'],
 [/^SKP: (\d+) ta orqa yuza mesh’i olib tashlandi.*$/,'SKP: $1 back-face meshes removed (faces are double-sided)','SKP: удалено мешей обратных граней: $1 (грани двусторонние)'],
 [/^(\d+) ta mesh · (.+) uchburchak$/,'$1 meshes · $2 triangles','$1 мешей · $2 треугольников'],
 [/^Razmer: (.+)$/,'Size: $1','Размер: $1'],
 [/^Masofa: (.+)$/,'Distance: $1','Расстояние: $1'],
 [/^Saqlandi: (.+)$/,'Saved: $1','Сохранено: $1'],
 [/^Saqlash xatosi: (.+)$/,'Save error: $1','Ошибка сохранения: $1'],
 [/^(\d+) ta tekstura yuklandi(.*)$/,'$1 textures loaded$2','Загружено текстур: $1$2'],
 [/^Nuqtalar: (.+)$/,'Vertices: $1','Вершины: $1'],
 [/^(\d+) ta animatsiya topildi.*$/,'$1 animations found — View → Animation','Найдено анимаций: $1 — Вид → Анимация'],
 [/^(\d+) ta LOD nusxa yaratildi.*$/,'$1 LOD copies created (hidden)','Создано копий LOD: $1 (скрыты)'],
 [/^(\d+) ta ko’zgu nusxa: (.+)$/,'$1 mirror copies: $2','Зеркальных копий: $1: $2']
];
let lang='uz';const O=new WeakMap();
function trAr(s,opt){const t=s.trim();const k=nz(t);if(!k)return null;const A=D.ar;let r=(opt&&A['@'+k])||A[k];
 if(r!=null)return s.replace(t,()=>r);
 const o=nz(s);let x=o;for(const f of AF)x=x.replace(f[0],f[1]);return x===o?null:x}
function tr(s,opt){if(lang=='uz')return null;if(lang=='ar')return trAr(s,opt);const t=s.trim();const k=nz(t);if(!t)return null;const map=D[lang]||{};let r=(opt&&(map['@'+t]||map['@'+k]))||map[t]||map[k];
 if(r==null&&(lang=='en'||lang=='ru'))for(const p of P)if(p[0].test(k)){r=k.replace(p[0],p[lang=='en'?1:2]);break}
 if(r==null&&PF_MAP[lang]){const o=nz(s);let x=o;for(const f of PF_MAP[lang])x=x.replace(f[0],f[1]);if(x!==o)return x}
 return r==null?null:s.replace(t,()=>r)}
function fix(n){const t=n.nodeValue,e=O.get(n),op=!!n.parentNode&&n.parentNode.tagName=='OPTION';let src=t;
 if(e&&t===e[1])src=e[0];                       /* t — bizning oldingi natijamiz: asl matn saqlangan */
 const r=lang=='uz'?src:(tr(src,op)??src);
 if(!e&&r===src)return;
 O.set(n,[src,r]);if(r!==t)n.nodeValue=r}
const AT=['title','placeholder','aria-label','label'];
function fixA(el,a){const t=el.getAttribute(a);if(t==null)return;const m=el.__i||(el.__i={}),e=m[a];let src=t;
 if(e&&t===e[1])src=e[0];
 const r=lang=='uz'?src:(tr(src)??src);
 if(!e&&r===src)return;
 m[a]=[src,r];if(r!==t)el.setAttribute(a,r)}
function walk(root){
 if(root.nodeType==3){fix(root);return}
 if(root.nodeType!=1)return;
 if(root.tagName=='SCRIPT'||root.tagName=='STYLE')return;
 AT.forEach(a=>fixA(root,a));
 const w=document.createTreeWalker(root,5);let n;
 while(n=w.nextNode()){if(n.nodeType==3){if(!/^(SCRIPT|STYLE)$/.test(n.parentNode.tagName))fix(n)}else AT.forEach(a=>fixA(n,a))}}
new MutationObserver(ms=>{if(lang=='uz'){ms.forEach(m=>m.addedNodes.forEach(n=>0));return}
 ms.forEach(m=>{if(m.type=='characterData')fix(m.target);else if(m.type=='attributes')fixA(m.target,m.attributeName);else m.addedNodes.forEach(walk)})
}).observe(document.documentElement,{childList:true,subtree:true,characterData:true,attributes:true,attributeFilter:AT});
const T0=document.title;
function addRaw(r){r.trim().split('\n').forEach(l=>{const a=l.split('|');if(a.length==3){const k=a[0].replace(/\\n/g,'\n');D.en[k]=a[1];D.ru[k]=a[2]}})}
/* prompt / alert / confirm oynalari ham tarjima qilinadi */
['prompt','alert','confirm'].forEach(n=>{const o=window[n];if(typeof o!='function')return;window[n]=function(m,...a){if(lang!='uz'&&typeof m=='string'){const t=tr(m);if(t!=null)m=t}return o.call(window,m,...a)}});
window.I18N={add(r){addRaw(r);if(lang!='uz')walk(document.body)},
 addAr(a,f,l){for(const k in a)D.ar[nz(k)]=a[k];AF.length=0;f.forEach(x=>AF.push(x));for(const k in l)LARM[k]=l[k];if(lang=='ar')walk(document.body)},
 addLang(code,a,f,l){if(!D[code])D[code]={};for(const k in a)D[code][nz(k)]=a[k];if(f)PF_MAP[code]=f;if(l){const m=LARM_MAP[code]||(LARM_MAP[code]={});for(const k in l)m[k]=l[k]}if(lang==code)walk(document.body)},
 t(s){return tr(s)},l(u){if(lang=='ar'&&LARM[u]!=null)return LARM[u];const m=LARM_MAP[lang];if(m&&m[u]!=null)return m[u];return tr(u)},
 langs:SUP,
 set(l){if(!SUP.includes(l))l='uz';lang=l;document.documentElement.lang=l;document.documentElement.dir=l=='ar'?'rtl':'ltr';walk(document.body);
 const dm=D[lang]||{};const t=lang=='uz'?null:(dm[T0]||dm[nz(T0)]);document.title=t||T0;
 try{window.dispatchEvent(new CustomEvent('i18n-change',{detail:{lang:l}}))}catch(e){}}};
})();
