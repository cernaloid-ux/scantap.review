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
      ru: "Стандартный размер — 60 × 60 мм (квадрат со скруглёнными углами R5 или круг Ø60 мм). Сверху графика запечатана объёмной прозрачной линзой из оптической эпоксидной смолы (~1.8 мм), а внутри встроен NFC-чип NTAG213 на оригинальной клеевой основе 3M.",
      ro: "Dimensiunea standard este 60 × 60 mm (pătrat cu colțuri rotunjite sau cerc Ø60 mm). Grafica este protejată de o lentilă 3D din rășină epoxidică transparentă (~1,8 mm), iar în interior se află cipul NFC NTAG213 pe adeziv industrial 3M.",
      en: "Every sticker measures 60 × 60 mm (rounded square R5 or round Ø60 mm). Artwork is sealed beneath a crystal-clear ~1.8 mm 3D epoxy resin dome housing an NTAG213 NFC coil on genuine 3M backing.",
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
      ru: "Нет, эпоксидная смола полностью герметична: вода скатывается каплями, а регулярная протирка влажной салфеткой или антисептиком не стирает печать и QR-код.",
      ro: "Da, rășina epoxidică este complet impermeabilă. Lichidele și curățarea zilnică cu dezinfectant nu afectează imprimarea sau codul QR.",
      en: "Completely waterproof and wipe-resistant. Daily sanitizing sprays and spills bead cleanly off the sealed epoxy dome without fading the print.",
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
      ru: "Приложения не нужны. Все iPhone (начиная с XR/XS и новее) и 99% современных Android-смартфонов считывают NFC фоново. Если NFC у гостя выключен — достаточно навести обычную камеру на векторный QR-код на стикере.",
      ro: "Nu este nevoie de nicio aplicație. Toate iPhone-urile recente și majoritatea telefoanelor Android citesc NFC instant. Dacă NFC-ul este oprit, camera foto scanează imediat codul QR.",
      en: "Zero apps required. Modern iPhones (XR/XS and newer) and Android phones read the NFC chip automatically in background; camera QR works as an instant universal backup.",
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
      ru: "Да! Вы можете добавить в корзину, например, 6 стикеров Google и 4 стикера TripAdvisor — система автоматически сложит общее количество (10 шт.) и посчитает оптовую цену 250 лей за каждую штуку.",
      ro: "Desigur! Puteți adăuga în coș, de exemplu, 6 buc. Google și 4 buc. TripAdvisor — sistemul adună cantitatea totală (10 buc.) și aplică prețul de 250 lei/buc.",
      en: "Yes! Mix any Google, TripAdvisor, square, round, black, or white stickers in your cart — wholesale MDL pricing applies to the combined quantity.",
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
      ru: "Да, стикеры подключаются к нашей системе динамических редиректов scantap.review. Вы можете изменить целевой URL (Google Карты, TripAdvisor, меню или Instagram) в любой момент, и уже наклеенные стикеры сразу начнут открывать новый адрес.",
      ro: "Da, fiecare autocolant folosește routerul nostru dinamic scantap.review. Destinația poate fi actualizată oricând fără să schimbați autocolantele fizice.",
      en: "Yes. Every sticker routes through our dynamic redirect engine, letting us repoint tables or locations anytime without reprinting.",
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
      ru: "Чем больше общее количество стикеров в корзине, тем ниже цена за единицу: 1–2 шт. — 300 лей/шт., 3–4 шт. — 280 лей/шт., 5–9 шт. — 270 лей/шт., 10–49 шт. — 250 лей/шт., 50+ шт. — 200 лей/шт.",
      ro: "Prețul scade automat odată cu volumul total din coș: 1–2 buc. → 300 lei/buc., 3–4 buc. → 280 lei/buc., 5–9 buc. → 270 lei/buc., 10–49 buc. → 250 lei/buc., 50+ buc. → 200 lei/buc.",
      en: "Volume tiers automatically apply to total cart quantity: 1–2 pcs = 300 MDL/pc, 3–4 pcs = 280 MDL/pc, 5–9 pcs = 270 MDL/pc, 10–49 pcs = 250 MDL/pc, 50+ pcs = 200 MDL/pc.",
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
      ru: "Да, выбирайте опцию «Свой цвет / лого» в каталоге. Мы адаптируем фон, логотип заведения и подпись, сохраняя читаемость QR-кода и объёмную заливку 3D-смолой.",
      ro: "Da, selectați opțiunea «Logo / Culoare proprie» în catalog. Integrăm sigla dvs. păstrând contrastul optim al codului QR.",
      en: "Yes — pick the Custom Brand option in our catalog and share your notes/logo during checkout.",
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
      ru: "Доставка по Кишинёву полностью бесплатная (0 лей). В остальные города и населённые пункты Молдовы заказы отправляем через службу Nova Posta. Также доступен самовывоз из шоурума: Кишинёв, ул. Мирон Костин, 25.",
      ro: "Livrarea în Chișinău este complet gratuită (0 lei). În celelalte orașe și localități din Moldova expediem comenzile prin serviciul Nova Posta. De asemenea, puteți ridica comanda din showroom: Chișinău, str. Miron Costin 25.",
      en: "Courier delivery within Chișinău is completely free (0 MDL). Orders to other cities and towns across Moldova are dispatched via Nova Posta. Pickup is also available at our showroom: 25 Miron Costin St, Chișinău.",
    },
  },
];
