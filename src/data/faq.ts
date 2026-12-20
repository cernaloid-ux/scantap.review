export interface FaqItem {
  id: string;
  category: "hardware" | "usage" | "pricing" | "delivery";
  question: { ru: string; ro: string; en: string };
  answer: { ru: string; ro: string; en: string };
}

export const FAQ_ITEMS: FaqItem[] = [
  {
    id: "size-material",
    category: "hardware",
    question: {
      ru: "Какого размера 3D-стикеры и из чего они сделаны?",
      ro: "Ce dimensiuni au autocolantele 3D și din ce material sunt fabricate?",
      en: "What dimensions and materials are the 3D stickers?",
    },
    answer: {
      ru: "Квадрат 60 × 60 мм или круг диаметром 60 мм. Под прозрачным слоем эпоксидной смолы — печатный макет с QR. Внутри таблички есть NFC-чип.",
      ro: "Pătrat de 60 × 60 mm sau cerc cu diametrul de 60 mm. Sub rășina epoxidică transparentă este imprimat codul QR. Plăcuța include un cip NFC.",
      en: "Choose a 60 × 60 mm square or a 60 mm circle. Clear epoxy covers the printed QR code. The plaque also contains an NFC chip.",
    },
  },
  {
    id: "waterproof",
    category: "hardware",
    question: {
      ru: "Боятся ли стикеры воды, спирта или протирки столов?",
      ro: "Rezistă autocolantele la apă, alcool și soluții de curățare?",
      en: "Are the stickers waterproof and safe for daily table sanitizing?",
    },
    answer: {
      ru: "Перед использованием спирта или чистящих средств уточните, подходят ли они для покрытия вашей таблички.",
      ro: "Înainte de a folosi alcool sau detergenți, verificați dacă sunt potriviți pentru suprafața plăcuței.",
      en: "Before using alcohol or cleaners, check that they are suitable for your plaque’s finish.",
    },
  },
  {
    id: "phones-compatibility",
    category: "usage",
    question: {
      ru: "Работает на iPhone и Android? Нужны ли приложения?",
      ro: "Funcționează pe iPhone și Android? Trebuie instalată o aplicație?",
      en: "Do guests need an app, and does it work on both iPhone & Android?",
    },
    answer: {
      ru: "Поддержка NFC зависит от модели и настроек телефона. Если касание не работает, попробуйте отсканировать QR камерой.",
      ro: "Suportul NFC depinde de model și setări. Dacă atingerea nu funcționează, scanați codul QR cu camera.",
      en: "NFC support depends on the phone model and settings. If tapping does not work, try scanning the QR code with the camera.",
    },
  },
  {
    id: "google-vs-tripadvisor",
    category: "usage",
    question: {
      ru: "В чём разница между версиями Google и TripAdvisor? Можно ли заказать обе?",
      ro: "Care este diferența dintre Google și TripAdvisor? Pot combina în aceeași comandă?",
      en: "Can I mix Google Reviews and TripAdvisor stickers in one order?",
    },
    answer: {
      ru: "Можно заказать обе версии. Они отличаются оформлением и ссылкой на площадку. Для опта количество складывается.",
      ro: "Puteți comanda ambele versiuni. Designul și linkul diferă. Cantitățile se adună pentru reducere.",
      en: "You can order both. Each has its own artwork and destination. Both count toward the same volume tier.",
    },
  },
  {
    id: "dynamic-link",
    category: "usage",
    question: {
      ru: "Можно ли позже поменять ссылку отзыва без замены стикера?",
      ro: "Pot schimba linkul după ce am lipit autocolantele?",
      en: "Can we update our target review link after stickers are installed?",
    },
    answer: {
      ru: "Да. При изменении назначения в ScanTap напечатанный код остаётся прежним.",
      ro: "Da. Când destinația se schimbă în ScanTap, codul tipărit rămâne același.",
      en: "Yes. Updating the destination in ScanTap leaves the printed code unchanged.",
    },
  },
  {
    id: "wholesale-pricing",
    category: "pricing",
    question: {
      ru: "Как рассчитывается оптовая цена в леях (MDL)?",
      ro: "Cum se calculează prețul en-gros în lei (MDL)?",
      en: "How does your MDL volume tier pricing work?",
    },
    answer: {
      ru: "Цена зависит от общего количества табличек. Каждая табличка со своим дизайном стоит на 100 лей больше стандартной на той же ступени.",
      ro: "Prețul depinde de cantitatea totală. Fiecare plăcuță personalizată costă cu 100 lei mai mult decât cea standard la același prag.",
      en: "Pricing uses the total number of plaques. Each custom plaque adds 100 MDL to the standard price at that tier.",
    },
  },
  {
    id: "custom-logo",
    category: "pricing",
    question: {
      ru: "Делаете ли вы 3D-стикеры с нашим логотипом или в цвете бренда?",
      ro: "Realizați autocolante 3D personalizate cu logo-ul și culorile brandului nostru?",
      en: "Can you print custom 3D epoxy stickers with our logo and brand colors?",
    },
    answer: {
      ru: "Выберите свой дизайн в каталоге. Доплата за собственный цвет или логотип — 100 лей за табличку. Готовые цвета входят в стандартную цену.",
      ro: "Alegeți personalizarea în catalog. Culoarea proprie sau logoul costă 100 lei în plus pe plăcuță. Culorile standard sunt incluse.",
      en: "Choose the custom option in the catalog. A custom color or logo adds 100 MDL per plaque. Stock colors are included.",
    },
  },
  {
    id: "delivery-moldova",
    category: "delivery",
    question: {
      ru: "Сколько стоит и сколько занимает доставка по Молдове?",
      ro: "Cât costă și cât durează livrarea în Moldova?",
      en: "How much is shipping across Moldova, and how fast do you deliver?",
    },
    answer: {
      ru: "Уточните стоимость и сроки для вашего населённого пункта при подтверждении заказа.",
      ro: "Confirmați costul și termenul pentru localitatea dvs. la plasarea comenzii.",
      en: "Confirm delivery cost and timing for your location when you order.",
    },
  },
];
