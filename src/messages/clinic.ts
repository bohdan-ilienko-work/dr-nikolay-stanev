import type { Locale } from "@/content/routes";

export const clinicMapCopy: Record<
  Locale,
  { alt: string; caption: string; open: string }
> = {
  bg: {
    alt: "Карта на улиците около Dentiko, ул. „Хан Кубрат“ 2, Варна. Адресът е отбелязан срещу Мол Варна, близо до бул. „Христо Смирненски“.",
    caption: "Dentiko · ул. „Хан Кубрат“ 2",
    open: "Отворете маршрут до Dentiko в Google Maps",
  },
  ru: {
    alt: "Карта улиц вокруг Dentiko по адресу ул. «Хан Кубрат» 2, Варна. Адрес отмечен напротив Мол Варна, рядом с бульваром «Христо Смирненски».",
    caption: "Dentiko · ул. «Хан Кубрат» 2",
    open: "Открыть маршрут до Dentiko в Google Maps",
  },
  en: {
    alt: "Street map around Dentiko at 2 Han Kubrat Street, Varna. The address is marked opposite Mall Varna, near Hristo Smirnenski Boulevard.",
    caption: "Dentiko · 2 Han Kubrat Street",
    open: "Open directions to Dentiko in Google Maps",
  },
  fr: {
    alt: "Plan des rues autour de Dentiko, 2 rue Han Kubrat à Varna. L’adresse est indiquée en face de Mall Varna, près du boulevard Hristo Smirnenski.",
    caption: "Dentiko · 2, rue Han Kubrat",
    open: "Ouvrir l’itinéraire vers Dentiko dans Google Maps",
  },
};

export const addresses: Record<Locale, string> = {
  bg: "България, Варна, ж.к. Трошево, ул. „Хан Кубрат“ 2",
  ru: "Болгария, Варна, район Трошево, ул. «Хан Кубрат» 2",
  en: "2 Han Kubrat Street, Troshevo, Varna, Bulgaria",
  fr: "2, rue Han Kubrat, quartier Troshevo, Varna, Bulgarie",
};
