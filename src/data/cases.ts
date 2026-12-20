import { MEDIA } from "@/lib/media";

// Illustrative workflows, not customer testimonials.
export const CASE_STUDIES = [
  {
    media: MEDIA.sceneCoffeeCounter,
    title: {
      ru: "При выдаче кофе",
      ro: "La ridicarea cafelei",
      en: "At coffee pickup",
    },
    description: {
      ru: "Поставьте табличку рядом с зоной выдачи. Когда гость заберёт напиток, покажите, где можно оставить отзыв о визите.",
      ro: "Amplasați plăcuța lângă zona de ridicare. Când clientul ia cafeaua, arătați-i unde poate lăsa o recenzie.",
      en: "Place a plaque near pickup. As guests collect their drinks, show them where they can leave a review.",
    },
    href: "/google-reviews",
  },
  {
    media: MEDIA.sceneHotelReception,
    title: {
      ru: "При выезде из отеля",
      ro: "La plecarea din hotel",
      en: "At hotel checkout",
    },
    description: {
      ru: "Оставьте табличку на стойке. После возврата ключа предложите гостю рассказать о проживании на TripAdvisor.",
      ro: "Lăsați plăcuța la recepție. După predarea cheii, invitați oaspetele să descrie sejurul pe TripAdvisor.",
      en: "Keep a plaque at reception. After guests return their keys, invite them to share their stay on TripAdvisor.",
    },
    href: "/tripadvisor",
  },
  {
    media: MEDIA.sceneRestaurantTap,
    title: { ru: "После ужина", ro: "După cină", en: "After dinner" },
    description: {
      ru: "Положите табличку рядом со счётом. Покажите оба варианта перехода, чтобы гость мог выбрать NFC или QR.",
      ro: "Puneți plăcuța lângă nota de plată. Arătați ambele opțiuni pentru ca oaspetele să aleagă NFC sau QR.",
      en: "Place a plaque beside the bill. Point out both ways to open the page so guests can choose NFC or QR.",
    },
    href: "/how-it-works",
  },
];
