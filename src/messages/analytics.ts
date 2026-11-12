import type { GeneralPageType } from "@/lib/analytics/adapter";
import type { ConsentLocale } from "@/lib/consent/registry";

export const analyticsPageTitles: Record<
  ConsentLocale,
  Record<GeneralPageType, string>
> = {
  bg: {
    home: "Д-р Николай Станев — стоматолог във Варна",
    about: "За доктора",
    services: "Дентални услуги",
    contact: "Контакти",
    education: "Обучение за стоматолози",
  },
  ru: {
    home: "Д-р Николай Станев — стоматолог в Варне",
    about: "О докторе",
    services: "Стоматологические услуги",
    contact: "Контакты",
    education: "Обучение стоматологов",
  },
  en: {
    home: "Dr. Nikolay Stanev — Dentist in Varna",
    about: "About the doctor",
    services: "Dental services",
    contact: "Contact",
    education: "Education for dentists",
  },
  fr: {
    home: "Dr Nikolay Stanev — Dentiste à Varna",
    about: "À propos du docteur",
    services: "Soins dentaires",
    contact: "Contact",
    education: "Formation pour les dentistes",
  },
};
