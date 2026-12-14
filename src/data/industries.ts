import { MEDIA, type MediaAsset } from "@/lib/media";

export interface IndustryItem {
  id: string;
  media: MediaAsset;
  recommendedQty: string;
  title: { ru: string; ro: string; en: string };
  tag: { ru: string; ro: string; en: string };
  placement: { ru: string; ro: string; en: string };
  description: { ru: string; ro: string; en: string };
}

export const INDUSTRIES: IndustryItem[] = [
  {
    id: "restaurants",
    media: MEDIA.sceneRestaurantTap,
    recommendedQty: "10–30 шт.",
    title: {
      ru: "Рестораны и бистро",
      ro: "Restaurante și bistrouri",
      en: "Restaurants & Bistros",
    },
    tag: { ru: "GOOGLE + TRIPADVISOR", ro: "GOOGLE + TRIPADVISOR", en: "GOOGLE + TRIPADVISOR" },
    placement: {
      ru: "Угол стола, подставка под счёт, зона у входа",
      ro: "Colțul mesei, suport notă de plată, recepție",
      en: "Table corner, bill presenter, host stand",
    },
    description: {
      ru: "Компактные 3D-стикеры 6×6 см идеально ложатся на деревянные и каменные столы, не боятся пролитого вина и моющих средств.",
      ro: "Autocolantele 3D 6×6 cm se potrivesc perfect pe mese din lemn sau piatră, rezistând la lichide și dezinfectanți.",
      en: "Compact 6×6 cm 3D stickers blend cleanly onto walnut and stone tables without crowding plates or glassware.",
    },
  },
  {
    id: "coffee",
    media: MEDIA.sceneCoffeeCounter,
    recommendedQty: "5–15 шт.",
    title: {
      ru: "Кофейни и пекарни",
      ro: "Cafenele și brutării",
      en: "Coffee Shops & Bakeries",
    },
    tag: { ru: "GOOGLE MAPS", ro: "GOOGLE MAPS", en: "GOOGLE MAPS" },
    placement: {
      ru: "Возле кофемашины, на выдаче заказов, на подоконнике",
      ro: "Lângă espressor, zona de ridicare, pervaz",
      en: "Beside espresso bar, pickup counter, window bar",
    },
    description: {
      ru: "Гость ждёт свой флэт-уайт 2 минуты — этого достаточно, чтобы коснуться стикера 6×6 телефоном и поставить 5 звёзд.",
      ro: "Oaspetele așteaptă cafeaua 2 minute — timp suficient pentru o atingere NFC și o recenzie de 5 stele.",
      en: "Guests spend 2 minutes waiting by the bar — just enough to tap and post a 5-star Google review effortlessly.",
    },
  },
  {
    id: "barbershops",
    media: MEDIA.sceneBarbershopMirror,
    recommendedQty: "4–10 шт.",
    title: {
      ru: "Барбершопы",
      ro: "Frizerii & Barbershop",
      en: "Barbershops",
    },
    tag: { ru: "ЧЁРНЫЙ 6×6", ro: "NEGRU 6×6", en: "BLACK 6×6" },
    placement: {
      ru: "Полка перед каждым зеркалом мастера, стойка оплаты",
      ro: "Raftul de sub oglindă, zona de recepție",
      en: "Station ledge under mirror, checkout desk",
    },
    description: {
      ru: "Клиент доволен свежей стрижкой и уже сидит перед зеркалом со смартфоном в руке — стикер на каменной полке собирает 4 из 5 оценок.",
      ro: "Clientul admiră tunsoarea în oglindă cu telefonul în mână — autocolantul pe raft strânge recenzii pe loc.",
      en: "Right after a fresh cut, clients already have their phone out — sleek black resin blends directly into stone stations.",
    },
  },
  {
    id: "hotels",
    media: MEDIA.sceneHotelReception,
    recommendedQty: "10–50 шт.",
    title: {
      ru: "Отели и апартаменты",
      ro: "Hoteluri și apartamente",
      en: "Hotels & Hospitality",
    },
    tag: { ru: "TRIPADVISOR + GOOGLE", ro: "TRIPADVISOR + GOOGLE", en: "TRIPADVISOR + GOOGLE" },
    placement: {
      ru: "Стойка ресепшена при check-out, ключи, прикроватный стол",
      ro: "Recepția la check-out, biroul din cameră",
      en: "Check-out reception counter, room welcome desk",
    },
    description: {
      ru: "Идеальная пара квадратных стикеров Google + TripAdvisor прямо у лотка с ключами на ресепшене для туристов и деловых гостей.",
      ro: "Perechea Google + TripAdvisor la recepție transformă fiecare check-out într-o recenzie internațională.",
      en: "Paired Google + TripAdvisor plaques placed by the key tray capture both local and international traveler ratings.",
    },
  },
  {
    id: "beauty",
    media: MEDIA.sceneBeautySalon,
    recommendedQty: "5–15 шт.",
    title: {
      ru: "Салоны красоты и SPA",
      ro: "Saloane de frumusețe & SPA",
      en: "Beauty Salons & Spas",
    },
    tag: { ru: "КРУГ Ø6 СМ", ro: "CERC Ø6 CM", en: "ROUND Ø6 CM" },
    placement: {
      ru: "Зона ресепшена, столик маникюра, витрина косметики",
      ro: "Recepție, masă manichiură, vitrină cosmetice",
      en: "Front desk, manicure bar, skincare display",
    },
    description: {
      ru: "Белые круглые 3D-стикеры Ø6 см с объёмной смолой смотрятся как премиальный интерьерный элемент рядом с декором салона.",
      ro: "Autocolantele rotunde albe Ø6 cm se integrează ca un accesoriu premium pe recepția salonului.",
      en: "Minimal white circular Ø6 cm resin stickers complement high-end stone and brass salon interiors.",
    },
  },
  {
    id: "clinics",
    media: MEDIA.sceneDentalClinic,
    recommendedQty: "3–10 шт.",
    title: {
      ru: "Стоматологии и медклиники",
      ro: "Clinici dentare și medicale",
      en: "Dental & Medical Clinics",
    },
    tag: { ru: "БЕЛЫЙ 6×6", ro: "ALB 6×6", en: "WHITE 6×6" },
    placement: {
      ru: "Стойка администратора при оплате и записи на повторный визит",
      ro: "Recepția clinicii la achitare și programare",
      en: "Reception counter during check-out and re-booking",
    },
    description: {
      ru: "В медицине доверие строится на свежих отзывах в Google. Гладкая 3D-смола легко обрабатывается медицинским антисептиком.",
      ro: "În clinicile medicale, recenziile recente decid alegerea pacientului. Rășina se igienizează ușor cu dezinfectant.",
      en: "Recent Google reviews build immediate patient trust. Sealed epoxy withstands daily hospital-grade surface wiping.",
    },
  },
  {
    id: "detailing",
    media: MEDIA.sceneAutoDetailing,
    recommendedQty: "3–10 шт.",
    title: {
      ru: "Автодетейлинг и автосервисы",
      ro: "Detailing auto și service",
      en: "Auto Detailing & Showrooms",
    },
    tag: { ru: "ЧЁРНЫЙ КАРБОН", ro: "NEGRU LUCIOS", en: "BLACK GLOSS" },
    placement: {
      ru: "Зона выдачи ключей и ожидания клиента",
      ro: "Masa de predare a cheilor",
      en: "Key handover counter & client lounge",
    },
    description: {
      ru: "Владелец забирает сияющий автомобиль после керамики и прямо у лотка с ключами в 1 касание оставляет восторженный отзыв с фото.",
      ro: "Când clientul preia cheia mașinii proaspăt finisate, autocolantul de pe masă aduce recenzii cu fotografii.",
      en: "Right when owners pick up their freshly detailed keys, one NFC tap captures enthusiastic photo reviews.",
    },
  },
  {
    id: "bars-retail",
    media: MEDIA.sceneBarCocktail,
    recommendedQty: "8–25 шт.",
    title: {
      ru: "Коктейль-бары и шоурумы",
      ro: "Baruri de cocktailuri & Showroom-uri",
      en: "Cocktail Bars & Retail",
    },
    tag: { ru: "NFC В ПОЛУМРАКЕ", ro: "NFC PE ÎNTUNERIC", en: "LOW-LIGHT NFC" },
    placement: {
      ru: "Барная стойка, у POS-терминала кассы, витрина",
      ro: "Tejgheaua barului, lângă terminalul POS",
      en: "Bar counter, beside contactless POS terminal",
    },
    description: {
      ru: "В полумраке бара камера телефона может дольше фокусироваться на QR, а NFC срабатывает за доли секунды на любой яркости.",
      ro: "În lumina difuză de seară, NFC reacționează instant chiar și acolo unde camera focalizează greu.",
      en: "When ambient bar lighting challenges cameras, NFC triggers instantaneously — and crisp white QR backs it up.",
    },
  },
];
