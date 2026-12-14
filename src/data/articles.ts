import { MEDIA, type MediaAsset } from "@/lib/media";

export type ArticleCategory = "google" | "hardware" | "strategy" | "placement";

export interface BlogArticle {
  slug: string;
  category: ArticleCategory;
  readMinutes: number;
  publishedAt: string;
  media: MediaAsset;
  categoryLabel: { ru: string; ro: string; en: string };
  title: { ru: string; ro: string; en: string };
  excerpt: { ru: string; ro: string; en: string };
  paragraphs: {
    ru: string[];
    ro: string[];
    en: string[];
  };
}

export const BLOG_ARTICLES: BlogArticle[] = [
  {
    slug: "kak-vyiti-v-top-google-maps-v-kishineve",
    category: "google",
    readMinutes: 5,
    publishedAt: "2026-12-02",
    media: MEDIA.sceneRestaurantTap,
    categoryLabel: { ru: "GOOGLE КАРТЫ", ro: "GOOGLE MAPS", en: "GOOGLE MAPS" },
    title: {
      ru: "Как выйти в топ-3 Google Карт в Кишинёве с помощью отзывов",
      ro: "Cum ajungi în top 3 Google Maps în Chișinău prin recenzii reale",
      en: "How to Rank Top 3 on Google Maps in Chișinău Through Reviews",
    },
    excerpt: {
      ru: "Алгоритм локальной выдачи учитывает не только общий балл, но и регулярность новых отзывов, ключевые слова и фотографии от гостей.",
      ro: "Algoritmul Google analizează nu doar media generală, ci și frecvența recenziilor noi, cuvintele-cheie și fotografiile oaspeților.",
      en: "Google’s local pack ranks frequency, fresh photos, and review velocity far higher than stale high scores from two years ago.",
    },
    paragraphs: {
      ru: [
        "Большинство заведений в Кишинёве совершают одну и ту же ошибку: просят гостей написать отзыв только тогда, когда рейтинг уже упал из-за случайного негатива. При этом алгоритмы Google Maps напрямую вознаграждают равномерный еженедельный приток новых 5-звёздочных оценок.",
        "Когда вы размещаете компактный 3D NFC-стикер 6×6 см прямо на краю стола или возле терминала оплаты, трение исчезает: гостю не нужно вводить название заведения вручную. Диплинк-переход открывает карточку оценки ровно за 1 секунду.",
        "Практика наших клиентов показывает: оптимальный порог — 12–25 свежих отзывов в месяц. Уже через 4–6 недель заведение стабильно закрепляется в локальной тройке по запросам «кофейня центр», «ресторан Кишинёв» или «барбершоп рядом».",
      ],
      ro: [
        "Majoritatea localurilor din Chișinău cer recenzii doar atunci când media scade după o nemulțumire izolată. Însă algoritmul Google Maps recompensează constant fluxul săptămânal regulat de recenzii noi de 5 stele.",
        "Plasând autocolantul compact 3D NFC 6×6 cm direct pe marginea mesei sau lângă terminalul POS, eliminăm fricțiunea: clientul nu trebuie să caute manual localul pe hartă, ci ajunge instant în formular printr-o singură atingere.",
        "În practică, 12–25 de recenzii proaspete pe lună ridică profilul în topul local în aproximativ 4–6 săptămâni pentru căutări frecvente din Chișinău.",
      ],
      en: [
        "Most local venues only ask for reviews after an isolated negative score drops their average. Google Maps weights weekly review velocity and photo attachments above legacy ratings.",
        "Placing a compact 6×6 cm 3D NFC sticker at the point of wait eliminates search friction: guests tap once and land directly inside the review composer without typing your business name.",
        "Across Chișinău restaurants and cafés, maintaining 12–25 fresh monthly reviews consistently lifts map pack visibility into the top three spots within 4–6 weeks.",
      ],
    },
  },
  {
    slug: "pochemu-3d-epoksidnaya-smola-luchshe-bumazhnykh-nakleek",
    category: "hardware",
    readMinutes: 4,
    publishedAt: "2026-11-24",
    media: MEDIA.macroResinWaterproof,
    categoryLabel: { ru: "ТЕХНОЛОГИЯ 3D СМОЛЫ", ro: "RĂȘINĂ 3D", en: "3D EPOXY TECH" },
    title: {
      ru: "Почему 3D-эпоксидная смола 6×6 см служит годами в отличии от бумаги",
      ro: "De ce rășina epoxidică 3D 6×6 cm rezistă ani de zile față de autocolantele simple",
      en: "Why 3D Epoxy Resin 6×6 cm Outlasts Standard Vinyl Prints",
    },
    excerpt: {
      ru: "Обычный ламинированный стикер протирается дезинфектором за пару недель. Полимерная 3D-линза защищает QR и NFC-антенну от воды, царапин и УФ.",
      ro: "Autocolantele simple de hârtie sau vinil se decolorează în câteva săptămâni. Lentila din rășină protejează codul QR și cipul de apă și zgârieturi.",
      en: "Flat paper or vinyl decals peel under daily sanitizer wipes. A thick crystal epoxy dome shields both the copper NFC coil and crisp vector QR.",
    },
    paragraphs: {
      ru: [
        "Столики в кафе и ресторанах протираются спиртовыми и мыльными растворами десятки раз в день. Обычные бумажные наклейки быстро мутнеют, края задираются, а QR-код перестаёт читаться уже через месяц.",
        "Мы заливаем каждый стикер оптической двухкомпонентной 3D-смолой толщиной ~1.8 мм с защитой от ультрафиолета. Выпуклая стеклянная капля физически закрывает печать и создаёт эффект дорогой ювелирной линзы.",
        "Формат 60 × 60 мм (квадрат со скруглёнными углами или круг Ø60 мм) подобран специально: он не загромождает маленький кофейный столик, но вмещает полноразмерную медную антенну NTAG213 для безошибочного срабатывания.",
      ],
      ro: [
        "Mesele dintr-o cafenea sunt șterse cu soluții de curățare de zeci de ori pe zi. Etichetele obișnuite se dezlipesc la colțuri și devin ilizibile după câteva săptămâni.",
        "Turnăm fiecare autocolant într-un strat optic de rășină epoxidică 3D de ~1,8 mm cu protecție UV. Domul transparent protejează complet grafica și antena împotriva lichidelor.",
        "Dimensiunea compactă de 60 × 60 mm este echilibrul ideal: ocupă foarte puțin spațiu pe masă, dar oferă suprafață suficientă pentru antena de cupru NTAG213 și codul QR clar.",
      ],
      en: [
        "Hospitality tabletops are wiped down dozens of times a day with detergent and sanitizer. Thin vinyl labels peel at the corners and scuff within weeks.",
        "Every scantap.review badge is cast beneath a ~1.8 mm optical epoxy dome with UV blockers. Spills bead right off while the underlying artwork stays razor-sharp.",
        "Our 60 × 60 mm footprint balances visual discretion with full-size copper NTAG213 coil tuning for rapid smartphone coupling.",
      ],
    },
  },
  {
    slug: "google-plus-tripadvisor-svyazka-dlya-restoranov",
    category: "strategy",
    readMinutes: 5,
    publishedAt: "2026-11-17",
    media: MEDIA.sceneRestaurantTripadvisor,
    categoryLabel: { ru: "HORECA СТРАТЕГИЯ", ro: "HORECA & TURISM", en: "HOSPITALITY" },
    title: {
      ru: "Связка Google + TripAdvisor: как закрывать трафик и местных, и туристов",
      ro: "Combinația Google + TripAdvisor pentru restaurante și hoteluri",
      en: "Pairing Google & TripAdvisor Stickers to Capture Both Locals and Travelers",
    },
    excerpt: {
      ru: "Локальные гости в Молдове ищут через Google Карты, а приезжие и деловые путешественники доверяют TripAdvisor. Разбираем рабочую схему на два касания.",
      ro: "Localnicii folosesc Google Maps, în timp ce turiștii străini aleg restaurantul sau hotelul pe TripAdvisor.",
      en: "Local diners check Google Maps while visiting travelers look to TripAdvisor rankings — pairing both doubles your qualified discovery.",
    },
    paragraphs: {
      ru: [
        "В сегменте HoReCa и отелей работать только с одной платформой — значит отдавать половину аудитории конкурентам. Постоянные гости Кишинёва ориентируются на Google Maps, тогда как командировочные и гости из Европы почти всегда открывают TripAdvisor.",
        "В каталоге scantap.review можно собрать единую партию: например, 10 чёрных стикеров Google 6×6 для зала и 5 стикеров TripAdvisor для ресепшена или VIP-столов. Оптовая цена рассчитывается на общее количество в корзине.",
        "Дополнительный плюс: благодаря динамическим ссылкам вы можете в конце туристического сезона перенаправить даже TripAdvisor-стикер на вашу акцию или онлайн-меню одним кликом.",
      ],
      ro: [
        "Pentru restaurante și hoteluri din Moldova, o singură platformă nu mai este suficientă: clienții locali verifică Google Maps, dar oaspeții din străinătate aleg după scorul TripAdvisor.",
        "În catalogul scantap.review puteți combina în același coș modele Google și TripAdvisor — reducerea de preț se aplică pe cantitatea totală (de la 300 până la 200 lei/buc.).",
        "Iar datorită redirecționării dinamice, puteți redirecționa oricând o masă către meniul digital sau pagina de evenimente fără costuri noi de producție.",
      ],
      en: [
        "Relying on a single platform leaves travelers or locals untapped. Locals filter nearby venues in Google Maps while visiting guests check TripAdvisor lists first.",
        "Inside scantap.review you can mix Google and TripAdvisor stickers in one cart while unlocking wholesale pricing tiers across the total count.",
        "With dynamic redirect routing built in, a reception or dining table plaque can always point to your current priority campaign.",
      ],
    },
  },
  {
    slug: "nfc-ili-qr-chto-rabotaet-bystree-v-polumrake",
    category: "hardware",
    readMinutes: 4,
    publishedAt: "2026-11-08",
    media: MEDIA.sceneBarCocktail,
    categoryLabel: { ru: "NFC VS QR", ro: "NFC VS QR", en: "NFC VS QR" },
    title: {
      ru: "NFC или QR-код в вечернем баре: почему важна двойная технология",
      ro: "NFC vs QR în baruri cu lumină difuză: de ce contează tehnologia dublă",
      en: "NFC vs QR in Dim Lighting: Why Dual Technology Wins",
    },
    excerpt: {
      ru: "В коктейль-барах и лаунжах при приглушённом свете камера не всегда сразу фокусируется на QR, зато чип NTAG213 срабатывает мгновенно.",
      ro: "Seara, camera foto focalizează mai greu în lumină slabă, dar cipul NFC NTAG213 reacționează instant la apropierea telefonului.",
      en: "Low amber lighting slows phone camera autofocus, yet NTAG213 chips unlock instantaneously with a brief tap.",
    },
    paragraphs: {
      ru: [
        "Большинство заведений до сих пор клеят обычный бумажный QR без NFC. Днём в светлой кофейне он работает нормально, но стоит приглушить свет вечером или появиться бликам на столе — половина гостей закрывает камеру после 3 секунд ожидания.",
        "В каждом 3D-стикере scantap.review внутри смолы находится чип NFC NTAG213 с повышенной чувствительностью антенны, дополненный векторным QR-кодом с высокой коррекцией ошибок.",
        "Гость выбирает привычный способ: владельцы современных iPhone и Android касаются стикера за полсекунды, а те, кто предпочитает камеру, считывают сверхчёткий QR (с контрастной белой подложкой на тёмных макетах).",
      ],
      ro: [
        "În lumina slabă de seară sau cu reflexii pe masă, multe telefoane focalizează greu un simplu cod QR. După 3 secunde de așteptare, oaspetele renunță.",
        "Fiecare autocolant scantap.review combină antena rapidă NFC NTAG213 cu un cod QR vectorial de contrast înalt (inclusiv pe bază albă în variantele negre).",
        "Oaspetele folosește metoda preferată fără nicio aplicație suplimentară instalată.",
      ],
      en: [
        "Camera autofocus struggles in cozy bar lighting. If a plain QR code refuses to scan in two seconds, the guest puts their phone away.",
        "Every scantap.review 3D epoxy sticker pairs an NTAG213 coil with a crisp vector QR (including high-contrast white quiet zones on dark bases).",
        "Whether a guest naturally prefers tapping or pointing their camera, the review link opens instantaneously on both iOS and Android.",
      ],
    },
  },
  {
    slug: "luchshie-mesta-dlya-razmeshcheniya-stikerov-6x6",
    category: "placement",
    readMinutes: 5,
    publishedAt: "2026-10-29",
    media: MEDIA.macro3mMounting,
    categoryLabel: { ru: "ПРАКТИКА МОНТАЖА", ro: "GHID DE PLASARE", en: "PLACEMENT GUIDE" },
    title: {
      ru: "7 лучших точек в заведении, куда клеить стикер 6×6 см для максимума сканов",
      ro: "Cele mai eficiente 7 locuri unde să lipești autocolantul 6×6 cm",
      en: "7 High-Converting Spots to Mount Your 6×6 cm 3D Stickers",
    },
    excerpt: {
      ru: "Правильная высота и сценарий ожидания дают в 2.5 раза больше переходов. Разбираем на примерах кофейни, барбершопа, клиники и магазина.",
      ro: "Locul exact unde clientul așteaptă 30–60 de secunde dublează rata de scanare fără efort din partea personalului.",
      en: "Mounting stickers where guests pause for 30–60 seconds consistently doubles conversion with zero staff prompting.",
    },
    paragraphs: {
      ru: [
        "1. Край гостевого стола в кафе и ресторане — прямо в зоне ведущей руки, но не по центру под тарелкой.",
        "2. Стойка бариста рядом с зоной выдачи кофе — гость уже держит телефон в руке, пока ждёт стаканчик.",
        "3. Полка у зеркала в барбершопе и салоне — пик удовлетворения результатом услуги наступает прямо перед уходом.",
        "4. Сразу возле банковского POS-терминала в магазине — когда клиент подносит iPhone для оплаты Apple Pay, переход к отзыву занимает 1 секунду.",
        "Перед поклейкой достаточно протереть поверхность спиртовой салфеткой и плотно прижать 3D-стикер на 10 секунд — промышленный слой 3M фиксирует его надёжно даже на фактурном дереве и камне.",
      ],
      ro: [
        "1. Colțul mesei din restaurant sau cafenea — vizibil, dar fără să incomodeze farfuriile.",
        "2. Lângă espressor sau zona de ridicare a comenzilor — oaspetele așteaptă 1-2 minute cu telefonul în mână.",
        "3. Sub oglinda din barbershop sau salon — exact când clientul vede rezultatul final.",
        "4. Lângă terminalul bancar POS la casă — imediat după plata cu telefonul.",
        "Curățați suprafața cu șervețel cu alcool, dezlipiți folia și presați 10 secunde: adezivul 3M aderă ferm chiar și pe lemn texturat sau piatră.",
      ],
      en: [
        "1. Front corner of café or bistro tables — visible without getting covered by plates.",
        "2. Pickup bar beside the espresso machine where guests naturally wait 90 seconds with their phone in hand.",
        "3. Station ledge under barber and beauty mirrors right when client satisfaction peaks.",
        "4. Beside contactless POS payment terminals — shoppers paying via Apple Pay are literally holding their phone unlocked.",
        "Wipe the surface clean with isopropyl alcohol and press firmly for 10 seconds to bond the industrial 3M backing onto wood, stone, glass, or acrylic.",
      ],
    },
  },
  {
    slug: "dinamicheskie-ssylki-zachem-oni-biznesu",
    category: "strategy",
    readMinutes: 4,
    publishedAt: "2026-10-18",
    media: MEDIA.macroQrSharpness,
    categoryLabel: { ru: "ДИНАМИЧЕСКИЕ РЕДИРЕКТЫ", ro: "LINKURI DINAMICE", en: "DYNAMIC LINKS" },
    title: {
      ru: "Зачем бизнесу динамические QR/NFC-ссылки на базе scantap.review",
      ro: "De ce ai nevoie de linkuri dinamice pe autocolantele QR/NFC",
      en: "Why Dynamic Redirects Future-Proof Every Physical Sticker You Stick",
    },
    excerpt: {
      ru: "Прямой URL на Google Maps может измениться при обновлении карточки или переезде. Динамический движок scantap.review спасает всю партию от перепечатки.",
      ro: "Linkurile directe se pot schimba când actualizezi profilul Google. Sistemul dinamic scantap.review salvează întreaga investiție.",
      en: "Hardcoding static third-party URLs locks you in forever. Dynamic HTTP 307 routing lets every glued sticker adapt instantly.",
    },
    paragraphs: {
      ru: [
        "Представьте, что вы наклеили 30 стикеров в двух кофейнях с зашитым напрямую длинным Google-URL. Если Google обновит Place ID или вы откроете новый бренд — все 30 наклеек станут бесполезны.",
        "С каждой табличкой scantap.review вы получаете короткую динамическую точку маршрутизации (`scantap.review/vash-brend`), работающую через быстрый серверный HTTP 307 Temporary Redirect без агрессивного кэширования браузером.",
        "В любой момент вы можете обновить целевую ссылку — перевести столики с Google Отзывов на TripAdvisor, сезонное меню или анкету лояльности, одновременно отслеживая количество сканов по каждому столику (`/01`, `/02`, `/vip`).",
      ],
      ro: [
        "Dacă programați un URL static lung și profilul Google își schimbă parametrii sau adresa filialei, toate autocolantele lipite devin inutilizabile.",
        "Fiecare autocolant scantap.review trece printr-o rută dinamică rapidă (`scantap.review/brand`) cu redirect HTTP 307 fără cache blocat în browser.",
        "Puteți schimba linkul țintă oricând și puteți urmări câte scanări a adus fiecare masă sau zonă în parte.",
      ],
      en: [
        "Hardcoding a long third-party URL straight onto physical NFC tags risks breaking the entire batch if a Place ID changes or your brand expands.",
        "Every scantap.review plaque points through our low-latency dynamic router (`scantap.review/your-venue`) using strict non-cached HTTP 307 redirects.",
        "Re-target a single table (`/01`, `/02`) or your whole venue anytime while tracking iOS vs Android tap counts per spot.",
      ],
    },
  },
];
