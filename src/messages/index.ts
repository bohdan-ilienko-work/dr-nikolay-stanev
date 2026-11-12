import bg from "./bg.json";
import ru from "./ru.json";
import en from "./en.json";
import fr from "./fr.json";
import type { Locale } from "@/content/routes";
export type Messages = typeof bg;
const messages: Record<Locale, Messages> = { bg, ru, en, fr };
export function getMessages(locale: Locale): Messages {
  return messages[locale];
}
