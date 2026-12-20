import { MEDIA, type MediaAsset } from "@/lib/media";

export interface IndustryItem {
  id: string;
  media: MediaAsset;
  title: { ru: string; ro: string; en: string };
  tag: { ru: string; ro: string; en: string };
  placement: { ru: string; ro: string; en: string };
  description: { ru: string; ro: string; en: string };
}

export const INDUSTRIES: IndustryItem[] = [
  {
    id: "restaurants",
    media: MEDIA.sceneRestaurantTap,
    title: {
      ru: "Рестораны и бистро",
      ro: "Restaurante și bistrouri",
      en: "Restaurants & Bistros",
    },
    tag: {
      ru: "GOOGLE + TRIPADVISOR",
      ro: "GOOGLE + TRIPADVISOR",
      en: "GOOGLE + TRIPADVISOR",
    },
    placement: {
      ru: "Угол стола, подставка под счёт, зона у входа",
      ro: "Colțul mesei, suport notă de plată, recepție",
      en: "Table corner, bill presenter, host stand",
    },
    description: {
      ru: "Выберите место, к которому гость легко поднесёт телефон после расчёта.",
      ro: "Alegeți un loc accesibil telefonului după achitare.",
      en: "Choose a spot guests can reach with their phone after paying.",
    },
  },
  {
    id: "coffee",
    media: MEDIA.sceneCoffeeCounter,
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
      ru: "Проверьте, не закрывают ли стаканы QR в зоне выдачи.",
      ro: "Verificați dacă paharele acoperă codul QR la ridicarea comenzii.",
      en: "Keep cups clear of the QR code at pickup.",
    },
  },
  {
    id: "barbershops",
    media: MEDIA.sceneBarbershopMirror,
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
      ru: "Разместите код рядом с зеркалом и проверьте, нет ли бликов от ламп.",
      ro: "Puneți codul lângă oglindă și verificați reflexiile.",
      en: "Place the code beside the mirror and check for glare.",
    },
  },
  {
    id: "hotels",
    media: MEDIA.sceneHotelReception,
    title: {
      ru: "Отели и апартаменты",
      ro: "Hoteluri și apartamente",
      en: "Hotels & Hospitality",
    },
    tag: {
      ru: "TRIPADVISOR + GOOGLE",
      ro: "TRIPADVISOR + GOOGLE",
      en: "TRIPADVISOR + GOOGLE",
    },
    placement: {
      ru: "Стойка ресепшена при check-out, ключи, прикроватный стол",
      ro: "Recepția la check-out, biroul din cameră",
      en: "Check-out reception counter, room welcome desk",
    },
    description: {
      ru: "Разверните табличку к гостям у стойки выезда.",
      ro: "Orientați plăcuța spre oaspeți la recepție.",
      en: "Face the plaque toward guests at checkout.",
    },
  },
  {
    id: "beauty",
    media: MEDIA.sceneBeautySalon,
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
      ru: "Оставьте рядом с табличкой место для телефона гостя.",
      ro: "Lăsați spațiu lângă plăcuță pentru telefon.",
      en: "Leave space for a phone next to the plaque.",
    },
  },
  {
    id: "clinics",
    media: MEDIA.sceneDentalClinic,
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
      ru: "Выберите доступное место у администратора, в стороне от документов пациентов.",
      ro: "Alegeți un loc la recepție, separat de documentele pacienților.",
      en: "Use a spot at reception away from patient documents.",
    },
  },
  {
    id: "detailing",
    media: MEDIA.sceneAutoDetailing,
    title: {
      ru: "Автодетейлинг и автосервисы",
      ro: "Detailing auto și service",
      en: "Auto Detailing & Showrooms",
    },
    tag: { ru: "ЧЁРНЫЙ ГЛЯНЕЦ", ro: "NEGRU LUCIOS", en: "BLACK GLOSS" },
    placement: {
      ru: "Зона выдачи ключей и ожидания клиента",
      ro: "Masa de predare a cheilor",
      en: "Key handover counter & client lounge",
    },
    description: {
      ru: "Покажите табличку при выдаче ключей. Проверьте переход для этого филиала.",
      ro: "Arătați plăcuța la predarea cheilor. Verificați linkul filialei.",
      en: "Point out the plaque when handing back the keys. Check the branch link.",
    },
  },
  {
    id: "bars-retail",
    media: MEDIA.sceneBarCocktail,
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
      ru: "При приглушённом свете проверьте сканирование с места гостя.",
      ro: "Testați scanarea din locul clientului când lumina este slabă.",
      en: "In dim lighting, test scanning from the guest’s position.",
    },
  },
];
