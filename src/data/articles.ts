import { MEDIA, type MediaAsset } from "@/lib/media";

export type ArticleCategory = "google" | "hardware" | "strategy" | "placement";

export interface BlogArticle {
  slug: string;
  category: ArticleCategory;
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
    publishedAt: "2026-12-02",
    media: MEDIA.sceneRestaurantTap,
    categoryLabel: { ru: "GOOGLE КАРТЫ", ro: "GOOGLE MAPS", en: "GOOGLE MAPS" },
    title: {
      ru: "Как проверить ссылку Google Карт",
      ro: "Cum verificați linkul Google Maps",
      en: "Check your Google Maps link",
    },
    excerpt: {
      ru: "Перед печатью убедитесь, что гость попадёт в нужный филиал.",
      ro: "Înainte de tipărire, verificați dacă linkul duce la filiala dorită.",
      en: "Before printing, confirm that the link opens the right branch.",
    },
    paragraphs: {
      ru: [
        "Откройте карточку заведения и сравните название, адрес и отметку на карте. У соседних точек одной сети названия могут совпадать.",
        "Проверьте ссылку на другом телефоне. Если открывается общий список мест, уточните адрес назначения и повторите проверку. Предложите гостю поделиться впечатлением, оставив выбор оценки за ним.",
      ],
      ro: [
        "Deschideți profilul și comparați numele, adresa și punctul pe hartă. Filialele apropiate pot avea același nume.",
        "Testați linkul pe alt telefon. Dacă apare o listă de locuri, corectați destinația și repetați. Invitați oaspetele să descrie experiența și să aleagă nota.",
      ],
      en: [
        "Open the listing and compare its name, street address and map pin. Nearby branches may share a name.",
        "Try another phone. If a list of places appears, correct the destination and test again. Invite guests to describe their experience and choose their own rating.",
      ],
    },
  },
  {
    slug: "pochemu-3d-epoksidnaya-smola-luchshe-bumazhnykh-nakleek",
    category: "hardware",
    publishedAt: "2026-11-24",
    media: MEDIA.macroResinWaterproof,
    categoryLabel: {
      ru: "ТЕХНОЛОГИЯ 3D СМОЛЫ",
      ro: "RĂȘINĂ 3D",
      en: "3D EPOXY TECH",
    },
    title: {
      ru: "Как выглядит табличка под смолой",
      ro: "Cum arată plăcuța sub rășină",
      en: "What an epoxy finish looks like",
    },
    excerpt: {
      ru: "При выборе фона учитывайте свет у стойки.",
      ro: "Țineți cont de lumina de la tejghea când alegeți fundalul.",
      en: "Consider counter lighting when choosing a background.",
    },
    paragraphs: {
      ru: [
        "Прозрачный верхний слой придаёт табличке объём. Под прямым светом на поверхности может появиться блик. Посмотрите на образец с разных сторон.",
        "Проверьте, виден ли весь QR и его светлое поле. Если лампа отражается в центре, сместите табличку и повторите сканирование.",
      ],
      ro: [
        "Stratul transparent conferă volum. Lumina directă poate produce reflexii. Priviți modelul din mai multe unghiuri.",
        "Verificați codul QR și marginea deschisă. Dacă lampa se reflectă în centru, mutați plăcuța și scanați din nou.",
      ],
      en: [
        "The clear top layer adds depth. Direct lighting can create reflections. Look at a sample from several angles.",
        "Check that the whole QR code and its light border are visible. If a lamp reflects in the center, move the plaque and rescan.",
      ],
    },
  },
  {
    slug: "google-plus-tripadvisor-svyazka-dlya-restoranov",
    category: "strategy",
    publishedAt: "2026-11-17",
    media: MEDIA.sceneRestaurantTripadvisor,
    categoryLabel: {
      ru: "HORECA СТРАТЕГИЯ",
      ro: "HORECA & TURISM",
      en: "HOSPITALITY",
    },
    title: {
      ru: "Google Карты и TripAdvisor в одном зале",
      ro: "Google Maps și TripAdvisor în aceeași sală",
      en: "Google Maps and TripAdvisor in one venue",
    },
    excerpt: {
      ru: "Как оставить выбор площадки за гостем.",
      ro: "Cum să lăsați oaspetele să aleagă platforma.",
      en: "Let guests choose a platform.",
    },
    paragraphs: {
      ru: [
        "Разместите таблички так, чтобы название каждой площадки было видно до сканирования. Между ними оставьте место для телефона.",
        "Проверьте каждую ссылку по отдельности. Если гость спрашивает, какую выбрать, предложите привычный ему сервис.",
      ],
      ro: [
        "Amplasați plăcuțele cu numele platformelor vizibile înainte de scanare. Lăsați spațiu între ele pentru telefon.",
        "Verificați separat fiecare link. Dacă oaspetele întreabă ce să aleagă, sugerați platforma pe care o folosește deja.",
      ],
      en: [
        "Keep both platform names visible before scanning. Leave room between the plaques for a phone.",
        "Check each link separately. If guests ask which one to use, suggest the service they already know.",
      ],
    },
  },
  {
    slug: "nfc-ili-qr-chto-rabotaet-bystree-v-polumrake",
    category: "hardware",
    publishedAt: "2026-11-08",
    media: MEDIA.sceneBarCocktail,
    categoryLabel: { ru: "NFC VS QR", ro: "NFC VS QR", en: "NFC VS QR" },
    title: {
      ru: "NFC и QR при слабом освещении",
      ro: "NFC și QR în lumină slabă",
      en: "NFC and QR in low light",
    },
    excerpt: {
      ru: "Протестируйте оба способа перехода при вечернем свете.",
      ro: "Testați ambele metode la lumina de seară.",
      en: "Check both options under evening lighting.",
    },
    paragraphs: {
      ru: [
        "Поднесите телефон с включённым NFC к табличке. Если подсказка не появилась, проверьте настройки телефона и положение антенны.",
        "Наведите камеру на QR так, чтобы он полностью попал в кадр. Если камера не фокусируется, добавьте света и попробуйте снова.",
      ],
      ro: [
        "Apropiați telefonul cu NFC activat. Dacă nu apare notificarea, verificați setările și poziția antenei.",
        "Încadrați complet codul QR. Dacă aparatul nu focalizează, adăugați lumină și încercați din nou.",
      ],
      en: [
        "Bring an NFC-enabled phone near the plaque. If no prompt appears, check the settings and antenna position.",
        "Frame the entire QR code. If the camera cannot focus, add light and try again.",
      ],
    },
  },
  {
    slug: "luchshie-mesta-dlya-razmeshcheniya-stikerov-6x6",
    category: "placement",
    publishedAt: "2026-10-29",
    media: MEDIA.macro3mMounting,
    categoryLabel: {
      ru: "ПРАКТИКА МОНТАЖА",
      ro: "GHID DE PLASARE",
      en: "PLACEMENT GUIDE",
    },
    title: {
      ru: "Как выбрать место для таблички",
      ro: "Cum alegeți locul plăcuței",
      en: "Choose a spot for a plaque",
    },
    excerpt: {
      ru: "Примерьте табличку до крепления.",
      ro: "Probați poziția înainte de fixare.",
      en: "Try the position before mounting.",
    },
    paragraphs: {
      ru: [
        "Сядьте на место гостя. Проверьте, не перекрывают ли табличку меню, терминал или посуда. У стойки повторите проверку стоя.",
        "Попробуйте поднести телефон с обеих сторон. Если приходится тянуться через стол, переместите табличку ближе к краю.",
      ],
      ro: [
        "Așezați-vă în locul oaspetelui. Verificați dacă meniul, terminalul sau vesela acoperă plăcuța. La tejghea verificați în picioare.",
        "Încercați cu telefonul din ambele părți. Dacă trebuie să vă întindeți, mutați plăcuța spre margine.",
      ],
      en: [
        "Sit in the guest’s seat. Check for menus, payment terminals or dishes blocking the plaque. At a counter, repeat the check standing up.",
        "Try reaching the plaque from both sides. If guests must lean across the table, move it closer to the edge.",
      ],
    },
  },
  {
    slug: "dinamicheskie-ssylki-zachem-oni-biznesu",
    category: "strategy",
    publishedAt: "2026-10-18",
    media: MEDIA.macroQrSharpness,
    categoryLabel: {
      ru: "ДИНАМИЧЕСКИЕ РЕДИРЕКТЫ",
      ro: "LINKURI DINAMICE",
      en: "DYNAMIC LINKS",
    },
    title: {
      ru: "Что происходит при смене ссылки",
      ro: "Ce se întâmplă când schimbați linkul",
      en: "What happens when a link changes",
    },
    excerpt: {
      ru: "У напечатанного QR и страницы отзыва разные адреса.",
      ro: "Codul QR și pagina de recenzii au adrese diferite.",
      en: "The printed QR and review page use different addresses.",
    },
    paragraphs: {
      ru: [
        "QR содержит постоянный адрес ScanTap. При открытии сервис находит назначение и отправляет гостя на выбранную страницу.",
        "После смены назначения заново отсканируйте исходный QR. Обновление вкладки с уже открытой страницей отзыва не проверяет переход.",
      ],
      ro: [
        "Codul QR conține o adresă ScanTap permanentă. La deschidere, serviciul caută destinația și trimite oaspetele la pagina aleasă.",
        "După modificare, scanați codul inițial din nou. Reîncărcarea paginii de recenzii deja deschise nu testează redirecționarea.",
      ],
      en: [
        "The QR code contains a permanent ScanTap address. When opened, the service looks up the destination and directs the guest to that page.",
        "After a destination change, scan the original code again. Refreshing the review page that is already open skips the redirect.",
      ],
    },
  },
];
