import type { ConsentLocale } from "@/lib/consent/registry";

const en = {
  title: "Your privacy choices",
  description:
    "We save your privacy choices. With your permission, we can also remember your chosen theme.",
  analyticsDescription:
    "With your permission, we can also use Google Analytics to understand visits and clicks on contact buttons. You can allow these features separately or refuse them. Your choice does not affect access to the site or contacting the doctor.",
  disabledDescription:
    "You can allow theme storage or refuse it. Your choice does not affect access to the site or contacting the doctor. Analytics is switched off.",
  mock: "Local demonstration: no data is sent to Google.",
  acceptAll: "Allow all",
  reject: "Reject optional",
  configure: "Choose settings",
  save: "Save choices",
  close: "Close settings",
  preferencesTitle: "Privacy settings",
  necessary: "Necessary",
  necessaryBody:
    "Always enabled. A first-party cookie stores your choices, policy version, date and a random consent ID for 180 days. This is a project retention period, not a statutory period.",
  preferences: "Preferences",
  preferencesBody:
    "System mode follows your device without saving a preference. Choosing a theme after its menu notice, or allowing preferences here, permits localStorage to remember it for up to 180 days. Language choices can also be saved in a cookie after their menu notice. Withdrawal removes both choices and restores system mode.",
  analytics: "Analytics",
  analyticsBody:
    "Optional visit and contact-button statistics on the home, about, service catalogue, contact and education pages only. Forms and medical service details are excluded. No names, contact details or enquiry information are sent. Google is the recipient only when a future approved GA4 integration is enabled.",
  more: "Your choice can be changed at any time using “Cookie settings” in the footer. Refusal and withdrawal do not affect access. Withdrawal stops future collection; it does not erase information already sent. Policies are drafts until approved by the site operator.",
  cookies: "Cookies",
  privacy: "Privacy",
  settings: "Cookie settings",
  theme: "Theme",
  themeChoiceNotice:
    "Choosing a theme saves it on this device for up to 180 days.",
  light: "Light",
  dark: "Dark",
  system: "System",
  remember: "Remember my theme",
  temporary:
    "System mode follows your device. Choosing a theme after the menu notice permits this preference to be saved.",
  saved: "Theme preference can be saved on this device.",
  error:
    "Your choices could not be verified. Optional features remain off. You can still use the site and call the doctor. Please try saving again.",
  storageName: "Name / storage",
  purpose: "Purpose",
  provider: "Provider",
  retention: "Retention",
  site: "This website",
  days: "Up to 180 days",
  registryCaption: "Storage used by this configuration",
  consentPurpose:
    "Privacy choices, policy version, date and random consent ID. Necessary; set on acceptance and refusal.",
  themePurpose:
    "Theme and expiry time. Activated by an informed theme choice or by allowing preferences in these settings; never merely by visiting.",
  languagePurpose:
    "Selected language. Saved only after an informed language choice with acknowledged preferences consent, for up to 180 days. A direct language URL always takes priority.",
  analyticsPurpose:
    "Visit and session identifiers. Activated only after analytics consent and an approved GA4 launch. Mock mode creates no GA cookies.",
} as const;

export type ConsentCopy = { [K in keyof typeof en]: string };

export const consentCopy: Record<ConsentLocale, ConsentCopy> = {
  en,
  bg: {
    title: "Вашият избор за поверителност",
    description:
      "Запазваме избора ви за поверителност. С ваше разрешение можем да запомним и избраната тема.",
    analyticsDescription:
      "С ваше разрешение можем да използваме и Google Analytics за статистика на посещенията и натисканията на бутоните за връзка. Можете да разрешите тези функции поотделно или да ги откажете. Изборът не ограничава достъпа до сайта или връзката с доктора.",
    disabledDescription:
      "Можете да разрешите запомнянето на темата или да го откажете. Изборът не ограничава достъпа до сайта или връзката с доктора. Аналитиката е изключена.",
    mock: "Локална демонстрация: не се изпращат данни към Google.",
    acceptAll: "Разрешавам всички",
    reject: "Отказвам незадължителните",
    configure: "Настройки",
    save: "Запазвам избора",
    close: "Затваряне на настройките",
    preferencesTitle: "Настройки за поверителност",
    necessary: "Необходими",
    necessaryBody:
      "Винаги включени. Собствена бисквитка запазва избора, версията на политиката, датата и случаен идентификатор на съгласие за 180 дни. Това е избран срок за проекта, а не законов срок.",
    preferences: "Предпочитания",
    preferencesBody:
      "Системният режим следва устройството, без да запазва предпочитание. Изборът на тема след пояснението в менюто или разрешаването на предпочитания тук позволява localStorage да я запомни за до 180 дни. Езикът може да се запази в бисквитка след пояснението в неговото меню. Оттеглянето изтрива и двата избора и възстановява системния режим.",
    analytics: "Аналитика",
    analyticsBody:
      "Незадължителна статистика за посещенията и бутоните за връзка само на началната страница, за доктора, каталога с услуги, контактите и обучението. Формите и медицинските подробности не се измерват. Не се изпращат имена, контакти или данни от запитвания. Google е получател само при бъдещо одобрено включване на GA4.",
    more: "Можете да промените избора по всяко време чрез „Настройки за бисквитки“ в края на страницата. Отказът и оттеглянето не ограничават достъпа. Оттеглянето спира бъдещото събиране, но не изтрива вече изпратени данни. Политиките са проекти до одобрение от оператора.",
    cookies: "Бисквитки",
    privacy: "Поверителност",
    settings: "Настройки за бисквитки",
    theme: "Тема",
    themeChoiceNotice:
      "Изборът на тема я запазва на това устройство за срок до 180 дни.",
    light: "Светла",
    dark: "Тъмна",
    system: "Системна",
    remember: "Запомняне на темата",
    temporary:
      "Системният режим следва устройството. Изборът на тема след пояснението в менюто разрешава запазването ѝ.",
    saved: "Предпочитаната тема може да се запази на това устройство.",
    error:
      "Изборът не може да бъде потвърден. Незадължителните функции остават изключени. Можете да използвате сайта и да се обадите на доктора. Опитайте отново да запазите избора.",
    storageName: "Име / съхранение",
    purpose: "Цел",
    provider: "Доставчик",
    retention: "Срок",
    site: "Този сайт",
    days: "До 180 дни",
    registryCaption: "Съхранение в текущата конфигурация",
    consentPurpose:
      "Избор за поверителност, версия, дата и случаен идентификатор. Необходимо; записва се и при отказ.",
    themePurpose:
      "Тема и срок на валидност. След информиран избор на тема или разрешаване на предпочитания тук, никога само при посещение.",
    languagePurpose:
      "Избран език. Запазва се само след информиран избор с потвърдено разрешение за предпочитания за срок до 180 дни. Езикът в адреса винаги е с предимство.",
    analyticsPurpose:
      "Идентификатори за посетители и сесии. Само след съгласие за аналитика и одобрен старт на GA4. Демонстрацията не създава GA бисквитки.",
  },
  ru: {
    title: "Ваш выбор конфиденциальности",
    description:
      "Мы сохраняем ваш выбор настроек. С вашего разрешения будем запоминать выбранную тему.",
    analyticsDescription:
      "С вашего разрешения мы также сможем использовать Google Analytics для статистики посещений и нажатий на кнопки связи. Вы можете разрешить эти функции отдельно или отказаться от них. Это не повлияет на доступ к сайту и возможность связаться с доктором.",
    disabledDescription:
      "Вы можете разрешить сохранение темы или отказаться от него. Это не повлияет на доступ к сайту и возможность связаться с доктором. Аналитика выключена.",
    mock: "Локальный демонстрационный режим: данные в Google не отправляются.",
    acceptAll: "Разрешить все",
    reject: "Отклонить необязательные",
    configure: "Настроить",
    save: "Сохранить выбор",
    close: "Закрыть настройки",
    preferencesTitle: "Настройки конфиденциальности",
    necessary: "Необходимые",
    necessaryBody:
      "Всегда включены. Собственный cookie сохраняет выбор, версию политики, дату и случайный ID согласия на 180 дней. Это выбранный срок проекта, а не установленный законом срок.",
    preferences: "Предпочтения",
    preferencesBody:
      "По умолчанию системная тема следует настройке устройства без сохранения предпочтения. Выбор темы после пояснения в меню или разрешение предпочтений здесь позволяет localStorage запомнить её на срок до 180 дней. Язык также может сохраняться в cookie после пояснения в его меню. Отзыв удаляет оба выбора и возвращает системный режим.",
    analytics: "Аналитика",
    analyticsBody:
      "Необязательная статистика посещений и кнопок связи только на главной, страницах о докторе, каталога услуг, контактов и обучения. Формы и страницы медицинских услуг не измеряются. Имена, контакты и данные обращений не передаются. Google получает данные только после будущего согласованного включения GA4.",
    more: "Изменить выбор можно в любой момент через «Настройки cookies» внизу страницы. Отказ и отзыв не ограничивают доступ. Отзыв прекращает будущий сбор, но не удаляет ранее переданные данные. Политики остаются проектами до согласования оператором сайта.",
    cookies: "Cookies",
    privacy: "Конфиденциальность",
    settings: "Настройки cookies",
    theme: "Тема",
    themeChoiceNotice:
      "При выборе тема сохраняется на этом устройстве на срок до 180 дней.",
    light: "Светлая",
    dark: "Тёмная",
    system: "Системная",
    remember: "Запомнить тему",
    temporary:
      "Системная тема следует настройке устройства. Выбор темы после пояснения в меню разрешает сохранение этого предпочтения.",
    saved: "Выбранная тема может сохраняться на этом устройстве.",
    error:
      "Не удалось подтвердить настройки. Необязательные функции остаются выключенными. Сайт и звонок доктору доступны. Попробуйте сохранить выбор ещё раз.",
    storageName: "Название / хранение",
    purpose: "Назначение",
    provider: "Поставщик",
    retention: "Срок",
    site: "Этот сайт",
    days: "До 180 дней",
    registryCaption: "Хранение в текущей конфигурации",
    consentPurpose:
      "Выбор, версия политики, дата и случайный ID согласия. Необходимый; записывается и при отказе.",
    themePurpose:
      "Тема и срок действия. После информированного выбора темы или разрешения предпочтений здесь, но не от самого посещения.",
    languagePurpose:
      "Выбранный язык. Сохраняется только после информированного выбора и подтверждённого разрешения предпочтений на срок до 180 дней. Язык в URL всегда имеет приоритет.",
    analyticsPurpose:
      "Идентификаторы посетителей и сессий. Только после согласия на аналитику и согласованного запуска GA4. Mock не создаёт GA-cookies.",
  },
  fr: {
    title: "Vos choix de confidentialité",
    description:
      "Nous conservons vos choix de confidentialité. Avec votre autorisation, nous pouvons aussi mémoriser le thème choisi.",
    analyticsDescription:
      "Avec votre autorisation, nous pourrons aussi utiliser Google Analytics pour les statistiques de visites et de clics sur les boutons de contact. Vous pouvez autoriser séparément ces fonctions ou les refuser. Votre choix ne limite ni l’accès au site ni la possibilité de joindre le docteur.",
    disabledDescription:
      "Vous pouvez autoriser la mémorisation du thème ou la refuser. Votre choix ne limite ni l’accès au site ni la possibilité de joindre le docteur. Les statistiques sont désactivées.",
    mock: "Démonstration locale : aucune donnée n’est envoyée à Google.",
    acceptAll: "Tout autoriser",
    reject: "Refuser le facultatif",
    configure: "Personnaliser",
    save: "Enregistrer mes choix",
    close: "Fermer les réglages",
    preferencesTitle: "Réglages de confidentialité",
    necessary: "Nécessaires",
    necessaryBody:
      "Toujours activés. Un cookie interne conserve vos choix, la version de la politique, la date et un identifiant aléatoire de consentement pendant 180 jours. Il s’agit de la durée retenue pour ce projet, et non d’un délai légal.",
    preferences: "Préférences",
    preferencesBody:
      "Le mode système suit votre appareil sans enregistrer de préférence. Choisir un thème après l’information de son menu, ou autoriser les préférences ici, permet au stockage local de le mémoriser pendant 180 jours au maximum. La langue peut aussi être enregistrée dans un cookie après l’information de son menu. Le retrait supprime les deux choix et rétablit le mode système.",
    analytics: "Statistiques",
    analyticsBody:
      "Statistiques facultatives de visites et de boutons de contact, uniquement sur l’accueil, la présentation du docteur, le catalogue des soins, les contacts et la formation. Les formulaires et les pages médicales sont exclus. Aucun nom, coordonnée ou renseignement de demande n’est envoyé. Google ne reçoit des données qu’après une future activation approuvée de GA4.",
    more: "Vous pouvez modifier vos choix à tout moment avec « Réglages des cookies » en bas de page. Le refus et le retrait ne limitent pas l’accès. Le retrait arrête les collectes futures, sans effacer les informations déjà transmises. Les politiques restent des projets jusqu’à leur approbation par l’opérateur.",
    cookies: "Cookies",
    privacy: "Confidentialité",
    settings: "Réglages des cookies",
    theme: "Thème",
    themeChoiceNotice:
      "Choisir un thème l’enregistre sur cet appareil pendant 180 jours au maximum.",
    light: "Clair",
    dark: "Sombre",
    system: "Système",
    remember: "Mémoriser mon thème",
    temporary:
      "Le mode système suit votre appareil. Choisir un thème après l’information du menu autorise l’enregistrement de cette préférence.",
    saved: "Le thème choisi peut être conservé sur cet appareil.",
    error:
      "Impossible de vérifier vos choix. Les fonctions facultatives restent désactivées. Vous pouvez utiliser le site et appeler le docteur. Veuillez réessayer d’enregistrer vos choix.",
    storageName: "Nom / stockage",
    purpose: "Finalité",
    provider: "Fournisseur",
    retention: "Durée",
    site: "Ce site",
    days: "180 jours au maximum",
    registryCaption: "Stockage de la configuration actuelle",
    consentPurpose:
      "Choix, version de la politique, date et identifiant aléatoire de consentement. Nécessaire ; enregistré aussi en cas de refus.",
    themePurpose:
      "Thème et expiration. Après un choix de thème informé ou l’autorisation des préférences ici, jamais du seul fait d’une visite.",
    languagePurpose:
      "Langue choisie. Enregistrée uniquement après un choix informé et une autorisation des préférences confirmée, pendant 180 jours au maximum. La langue de l’URL reste prioritaire.",
    analyticsPurpose:
      "Identifiants de visite et de session. Uniquement après consentement et activation approuvée de GA4. La démonstration ne crée aucun cookie GA.",
  },
};
