import { MEDIA, type MediaAsset } from "@/lib/media";

export interface CaseStudyItem {
  id: string;
  media: MediaAsset;
  venueType: { ru: string; ro: string; en: string };
  venueName: string;
  city: string;
  beforeRating: string;
  afterRating: string;
  reviewsDelta: string;
  stickerUsed: { ru: string; ro: string; en: string };
  quote: { ru: string; ro: string; en: string };
  author: { ru: string; ro: string; en: string };
}

export const CASE_STUDIES: CaseStudyItem[] = [
  {
    id: "bistro-chisinau",
    media: MEDIA.sceneRestaurantTap,
    venueType: { ru: "РЕСТОРАН И БИСТРО", ro: "RESTAURANT & BISTRO", en: "RESTAURANT & BISTRO" },
    venueName: "La Brasserie",
    city: "Кишинёв, Центр",
    beforeRating: "4.3★ (94)",
    afterRating: "4.8★ (386)",
    reviewsDelta: "+292 отзыва / 60 дн.",
    stickerUsed: {
      ru: "Белый квадрат 6×6 см Google · 18 шт.",
      ro: "Pătrat alb 6×6 cm Google · 18 buc.",
      en: "White Square 6×6 cm Google · 18 pcs",
    },
    quote: {
      ru: "Гости сами замечают объёмный стикер на углу стола, пока ждут десерт. Официантам больше не нужно неловко просить отзыв.",
      ro: "Oaspeții observă singuri autocolantul 3D de pe masă în timp ce așteaptă desertul. Chelnerii nu mai trebuie să ceară recenzii.",
      en: "Guests notice the 3D epoxy sticker at the table edge before dessert even arrives — staff no longer have to ask awkwardly.",
    },
    author: {
      ru: "Андрей М., управляющий",
      ro: "Andrei M., manager",
      en: "Andrei M., General Manager",
    },
  },
  {
    id: "tripadvisor-wine",
    media: MEDIA.sceneRestaurantTripadvisor,
    venueType: { ru: "ВИННЫЙ РЕСТОРАН", ro: "RESTAURANT & VINOTECĂ", en: "WINE RESTAURANT" },
    venueName: "Crama Veche",
    city: "Кишинёв",
    beforeRating: "4.4★ TripAdvisor",
    afterRating: "4.9★ · Top 5",
    reviewsDelta: "+148 TripAdvisor",
    stickerUsed: {
      ru: "TripAdvisor 6×6 см · 15 шт.",
      ro: "TripAdvisor 6×6 cm · 15 buc.",
      en: "TripAdvisor 6×6 cm · 15 pcs",
    },
    quote: {
      ru: "Иностранные гости в Молдове первым делом открывают TripAdvisor. Вышли в топ-5 района за один туристический сезон.",
      ro: "Turiștii străini folosesc masiv TripAdvisor. Am urcat în top 5 al zonei într-un singur sezon.",
      en: "International guests in Chișinău check TripAdvisor first. We climbed into the district top 5 in a single season.",
    },
    author: {
      ru: "Елена Б., основательница",
      ro: "Elena B., fondatoare",
      en: "Elena B., Founder",
    },
  },
  {
    id: "specialty-coffee",
    media: MEDIA.sceneCoffeeCounter,
    venueType: { ru: "КОФЕЙНЯ СПЕШЕЛТИ", ro: "CAFENEA SPECIALTY", en: "SPECIALTY COFFEE" },
    venueName: "Roast & Press",
    city: "Кишинёв, Ботаника",
    beforeRating: "4.5★ (62)",
    afterRating: "4.9★ (240)",
    reviewsDelta: "+178 отзывов / 45 дн.",
    stickerUsed: {
      ru: "Google Белый 6×6 см · 8 шт.",
      ro: "Google Alb 6×6 cm · 8 buc.",
      en: "Google White 6×6 cm · 8 pcs",
    },
    quote: {
      ru: "Один стикер прямо возле кофемашины дал больше живых отзывов с фото напитков, чем все прошлогодние акции со скидкой за отзыв.",
      ro: "Un singur autocolant lângă espressor a adus mai multe recenzii cu poze decât toate promoțiile cu reducere de anul trecut.",
      en: "Just placing a plaque right beside our espresso grinder drove more organic photo reviews than any discount campaign.",
    },
    author: {
      ru: "Влад Р., совладелец",
      ro: "Vlad R., cofondator",
      en: "Vlad R., Co-owner",
    },
  },
  {
    id: "barber-loft",
    media: MEDIA.sceneBarbershopMirror,
    venueType: { ru: "БАРБЕРШОП", ro: "BARBERSHOP", en: "BARBERSHOP" },
    venueName: "Iron Fade Club",
    city: "Бельцы",
    beforeRating: "4.6★ (51)",
    afterRating: "4.9★ (189)",
    reviewsDelta: "4.9★ за 2 мес.",
    stickerUsed: {
      ru: "Google Чёрный 6×6 см · 6 шт.",
      ro: "Google Negru 6×6 cm · 6 buc.",
      en: "Google Black 6×6 cm · 6 pcs",
    },
    quote: {
      ru: "Чёрная 3D-смола смотрится с нашим бетоном и ножницами как родная деталь. Отправляем клиенту ссылку одним касанием пока он на кресле.",
      ro: "Rășina neagră arată impecabil pe betonul negru de sub oglindă. Clienții lasă nota de 5 stele chiar înainte să se ridice.",
      en: "Matte black resin matches concrete ledges seamlessly — clients tap once while still looking at their fresh cut.",
    },
    author: {
      ru: "Дмитрий Г., старший мастер",
      ro: "Dumitru G., master barber",
      en: "Dumitru G., Lead Barber",
    },
  },
  {
    id: "boutique-hotel",
    media: MEDIA.sceneHotelReception,
    venueType: { ru: "БУТИК-ОТЕЛЬ", ro: "HOTEL BOUTIQUE", en: "BOUTIQUE HOTEL" },
    venueName: "Villa Miron",
    city: "Кишинёв, Рышкановка",
    beforeRating: "4.4★",
    afterRating: "4.9★ на 2 площадках",
    reviewsDelta: "+210 отзывов",
    stickerUsed: {
      ru: "Микс Google + TripAdvisor · 14 шт.",
      ro: "Mix Google + TripAdvisor · 14 buc.",
      en: "Google + TripAdvisor Combo · 14 pcs",
    },
    quote: {
      ru: "Поставили парный сет Google и TripAdvisor на ресепшене рядом с ключами — за 2 месяца рейтинг перестал отставать от сетевых отелей.",
      ro: "Setul Google + TripAdvisor la recepție lângă chei ne-a urcat scorul la nivelul hotelurilor internaționale.",
      en: "Side-by-side black Google and TripAdvisor stickers by our key tray brought our score inline with 5-star chains.",
    },
    author: {
      ru: "Мария С., директор",
      ro: "Maria S., director",
      en: "Maria S., Director",
    },
  },
  {
    id: "retail-showroom",
    media: MEDIA.sceneRetailCheckout,
    venueType: { ru: "МАГАЗИН ОДЕЖДЫ", ro: "SHOWROOM HAINE", en: "FASHION RETAIL" },
    venueName: "Mono Studio",
    city: "Кишинёв",
    beforeRating: "4.2★ (28)",
    afterRating: "4.8★ (134)",
    reviewsDelta: "+378% за квартал",
    stickerUsed: {
      ru: "Чёрный круг Ø6 см Google · 5 шт.",
      ro: "Cerc negru Ø6 cm Google · 5 buc.",
      en: "Black Round Ø6 cm Google · 5 pcs",
    },
    quote: {
      ru: "Клеили круглый чёрный стикер прямо рядом с банковским терминалом — пока клиент расплачивается телефоном с Apple Pay, он уже видит NFC.",
      ro: "Am lipit cercul negru lângă terminalul bancar — clienții care plătesc cu telefonul ating instant și autocolantul.",
      en: "Placed right beside our contactless POS terminal — customers already holding their phone for Apple Pay tap naturally.",
    },
    author: {
      ru: "Алина К., основатель",
      ro: "Alina C., fondatoare",
      en: "Alina C., Founder",
    },
  },
];
