import type { Locale } from "@/content/routes";

const en = {
  brand: "Dr. Nikolay Stanev",
  modalTitle: "Contact Dr. Stanev",
  close: "Close",
  loading: "Opening the message form…",
  loadError:
    "The form could not load. You can open the contact page or call the doctor.",
  openPage: "Open the contact page",
  noScript:
    "The draft editor needs JavaScript. No details can be submitted here without it. Please call the doctor to arrange a visit.",
  formTitle: "Let’s prepare your message",
  intro:
    "Leave your contact details and a short note. You can review the draft, copy it or open it in your email app. The website does not send it or confirm an appointment.",
  name: "Your name",
  contactMethod: "Preferred contact method",
  phone: "Telephone",
  email: "Email (optional)",
  emailHint:
    "Optional. When you send the draft, the doctor will see the sender address from your email app.",
  communicationLocale: "Language of communication",
  intent: "Purpose",
  patient: "Appointment",
  course: "Professional training",
  event: "Children’s oral hygiene event",
  reason: "Reason for contacting",
  reasonHint:
    "Optional, up to 500 characters. Keep it brief; do not include medical documents or sensitive details.",
  privacy: "I have read the privacy information.",
  privacyLink: "Privacy information",
  prepare: "Prepare message",
  preparing: "Preparing…",
  validationUnavailable:
    "The draft could not be prepared. Please try again or call the doctor. Nothing has been sent.",
  invalidName: "Enter your name, between 1 and 100 characters.",
  invalidPhone: "Enter a valid telephone number, including the country code.",
  invalidEmail: "Enter a valid email address.",
  invalidReason: "Keep your note within 500 characters.",
  invalidPrivacy: "Please read the privacy information and tick the box.",
  invalidField: "Please check this field.",
  validationSummary: "Please check the highlighted fields.",
  previewTitle: "Your message draft",
  previewIntro:
    "Review your draft below. Nothing has been sent. Your email app will let you review and send it yourself.",
  recipientLabel: "Recipient",
  recipientMissing:
    "The doctor’s email has not been confirmed. Add a confirmed recipient in your email app, copy the draft or call the doctor.",
  recipientCaution:
    "This published email address still needs its current use confirmed. Check the recipient before sending.",
  openEmail: "Open email draft",
  copy: "Copy message",
  copyDone: "Message copied. Nothing has been sent.",
  copyError:
    "The message could not be copied automatically. Select and copy the draft below.",
  call: "Call the doctor",
  edit: "Edit details",
  templateIntro: "Hello Dr. Stanev,",
  templateName: "Name",
  templatePhone: "Telephone",
  templateEmail: "Email",
  templateLocale: "Language of communication",
  templateIntent: "Purpose",
  templateReason: "Reason for contacting",
  templateClosing:
    "Please contact me to discuss the practical details. An appointment time has not yet been agreed.",
  subjectPatient: "Appointment enquiry",
  subjectCourse: "Training enquiry",
  subjectEvent: "Children’s oral hygiene event enquiry",
};

export type AppointmentCopy = typeof en;
export const appointmentMessages: Record<Locale, AppointmentCopy> = {
  en,
  bg: {
    brand: "Д-р Николай Станев",
    modalTitle: "Свържете се с д-р Станев",
    close: "Затвори",
    loading: "Отваряне на формуляра…",
    loadError:
      "Формулярът не се зареди. Можете да отворите страницата за връзка или да се обадите на доктора.",
    openPage: "Отворете страницата за връзка",
    noScript:
      "Редакторът на съобщения изисква JavaScript. Без него тук не могат да бъдат изпращани данни. Моля, обадете се на доктора, за да уговорите посещение.",
    formTitle: "Да подготвим вашето съобщение",
    intro:
      "Оставете данни за връзка и кратка бележка. Можете да прегледате черновата, да я копирате или да я отворите в приложението си за електронна поща. Сайтът не изпраща съобщението и не потвърждава час.",
    name: "Вашето име",
    contactMethod: "Предпочитан начин за връзка",
    phone: "Телефон",
    email: "Имейл (по желание)",
    emailHint:
      "По желание. Когато изпратите черновата, докторът ще вижда адреса на подателя от пощенското ви приложение.",
    communicationLocale: "Език за общуване",
    intent: "Цел на запитването",
    patient: "Записване на час",
    course: "Обучение за колеги",
    event: "Детско мероприятие за орална хигиена",
    reason: "Повод за запитването",
    reasonHint:
      "Незадължително, до 500 знака. Пишете кратко, без медицински документи или чувствителни подробности.",
    privacy: "Запознах се с информацията за поверителност.",
    privacyLink: "Информация за поверителност",
    prepare: "Подгответе съобщението",
    preparing: "Подготовка…",
    validationUnavailable:
      "Черновата не може да бъде подготвена. Опитайте отново или се обадете на доктора. Нищо не е изпратено.",
    invalidName: "Въведете име с дължина от 1 до 100 знака.",
    invalidPhone: "Въведете валиден телефонен номер с международен код.",
    invalidEmail: "Въведете валиден имейл адрес.",
    invalidReason: "Съкратете бележката до 500 знака.",
    invalidPrivacy:
      "Прочетете информацията за поверителност и отбележете полето.",
    invalidField: "Проверете това поле.",
    validationSummary: "Проверете отбелязаните полета.",
    previewTitle: "Чернова на вашето съобщение",
    previewIntro:
      "Прегледайте черновата по-долу. Нищо не е изпратено. В приложението си за електронна поща ще можете да я прегледате и изпратите сами.",
    recipientLabel: "Получател",
    recipientMissing:
      "Имейлът на доктора не е потвърден. Добавете потвърден получател в приложението си за електронна поща, копирайте черновата или се обадете на доктора.",
    recipientCaution:
      "Актуалното предназначение на този публикуван имейл адрес все още трябва да бъде потвърдено. Проверете получателя, преди да изпратите.",
    openEmail: "Отворете чернова в пощата",
    copy: "Копирайте съобщението",
    copyDone: "Съобщението е копирано. Нищо не е изпратено.",
    copyError:
      "Съобщението не можа да бъде копирано автоматично. Маркирайте и копирайте черновата по-долу.",
    call: "Обадете се на доктора",
    edit: "Редактирайте данните",
    templateIntro: "Здравейте, д-р Станев,",
    templateName: "Име",
    templatePhone: "Телефон",
    templateEmail: "Имейл",
    templateLocale: "Език за общуване",
    templateIntent: "Цел на запитването",
    templateReason: "Повод за запитването",
    templateClosing:
      "Моля, свържете се с мен, за да уточним организационните подробности. Час за посещение все още не е уговорен.",
    subjectPatient: "Запитване за час",
    subjectCourse: "Запитване за обучение",
    subjectEvent: "Запитване за детско мероприятие за орална хигиена",
  },
  ru: {
    brand: "Д-р Николай Станев",
    modalTitle: "Связаться с доктором Станевым",
    close: "Закрыть",
    loading: "Открываем форму обращения…",
    loadError:
      "Форма не загрузилась. Откройте страницу обращения или позвоните доктору.",
    openPage: "Открыть страницу обращения",
    noScript:
      "Для подготовки черновика нужен JavaScript. Без него данные из этой формы не отправляются. Чтобы договориться о визите, позвоните доктору.",
    formTitle: "Подготовим ваше сообщение",
    intro:
      "Оставьте контакты и короткую заметку. Черновик можно проверить, скопировать или открыть в почтовом приложении. Сайт не отправляет сообщение и не подтверждает запись.",
    name: "Ваше имя",
    contactMethod: "Предпочтительный способ связи",
    phone: "Телефон",
    email: "Email (необязательно)",
    emailHint:
      "Необязательно. Когда вы отправите черновик, доктор увидит адрес отправителя из вашего почтового приложения.",
    communicationLocale: "Язык общения",
    intent: "Цель обращения",
    patient: "Запись на приём",
    course: "Обучение для стоматологов",
    event: "Детское мероприятие по гигиене полости рта",
    reason: "Повод обращения",
    reasonHint:
      "Необязательно, до 500 символов. Пишите кратко, не добавляйте медицинские документы или чувствительные сведения.",
    privacy: "Я ознакомился с информацией о конфиденциальности.",
    privacyLink: "Информация о конфиденциальности",
    prepare: "Подготовить сообщение",
    preparing: "Подготовка…",
    validationUnavailable:
      "Не удалось подготовить черновик. Попробуйте ещё раз или позвоните доктору. Ничего не отправлено.",
    invalidName: "Укажите имя длиной от 1 до 100 символов.",
    invalidPhone: "Укажите действительный номер телефона с кодом страны.",
    invalidEmail: "Укажите действительный адрес электронной почты.",
    invalidReason: "Сократите заметку до 500 символов.",
    invalidPrivacy:
      "Прочитайте информацию о конфиденциальности и отметьте поле.",
    invalidField: "Проверьте это поле.",
    validationSummary: "Проверьте выделенные поля.",
    previewTitle: "Черновик вашего сообщения",
    previewIntro:
      "Проверьте черновик ниже. Ничего не отправлено. В почтовом приложении вы сможете ещё раз проверить письмо и отправить его самостоятельно.",
    recipientLabel: "Получатель",
    recipientMissing:
      "Адрес электронной почты доктора не подтверждён. Добавьте подтверждённого получателя в почтовом приложении, скопируйте черновик или позвоните доктору.",
    recipientCaution:
      "Актуальное назначение этого опубликованного адреса ещё нужно подтвердить. Проверьте получателя перед отправкой.",
    openEmail: "Открыть черновик в почте",
    copy: "Скопировать сообщение",
    copyDone: "Сообщение скопировано. Ничего не отправлено.",
    copyError:
      "Не удалось скопировать сообщение автоматически. Выделите и скопируйте черновик ниже.",
    call: "Позвонить доктору",
    edit: "Изменить данные",
    templateIntro: "Здравствуйте, доктор Станев!",
    templateName: "Имя",
    templatePhone: "Телефон",
    templateEmail: "Электронная почта",
    templateLocale: "Язык общения",
    templateIntent: "Цель обращения",
    templateReason: "Повод обращения",
    templateClosing:
      "Пожалуйста, свяжитесь со мной, чтобы обсудить организационные детали. Время приёма ещё не согласовано.",
    subjectPatient: "Вопрос о записи на приём",
    subjectCourse: "Вопрос об обучении",
    subjectEvent: "Вопрос о детском мероприятии по гигиене полости рта",
  },
  fr: {
    brand: "Dr Nikolay Stanev",
    modalTitle: "Contacter le Dr Stanev",
    close: "Fermer",
    loading: "Ouverture du formulaire…",
    loadError:
      "Le formulaire n’a pas pu se charger. Ouvrez la page de contact ou téléphonez au docteur.",
    openPage: "Ouvrir la page de contact",
    noScript:
      "L’éditeur de brouillon nécessite JavaScript. Sans lui, aucune donnée ne peut être transmise ici. Veuillez téléphoner au docteur pour convenir d’une visite.",
    formTitle: "Préparons votre message",
    intro:
      "Indiquez vos coordonnées et une courte note. Vous pourrez relire le brouillon, le copier ou l’ouvrir dans votre messagerie. Le site n’envoie pas le message et ne confirme pas de rendez-vous.",
    name: "Votre nom",
    contactMethod: "Moyen de contact souhaité",
    phone: "Téléphone",
    email: "E-mail (facultatif)",
    emailHint:
      "Facultatif. Lorsque vous enverrez le brouillon, le docteur verra l’adresse de l’expéditeur de votre application de messagerie.",
    communicationLocale: "Langue de communication",
    intent: "Objet de la demande",
    patient: "Rendez-vous",
    course: "Formation professionnelle",
    event: "Rencontre d’hygiène bucco-dentaire pour enfants",
    reason: "Motif de votre demande",
    reasonHint:
      "Facultatif, 500 caractères maximum. Restez bref, sans documents médicaux ni détails sensibles.",
    privacy: "J’ai pris connaissance des informations de confidentialité.",
    privacyLink: "Informations de confidentialité",
    prepare: "Préparer le message",
    preparing: "Préparation…",
    validationUnavailable:
      "Impossible de préparer le brouillon. Réessayez ou téléphonez au docteur. Rien n’a été envoyé.",
    invalidName: "Indiquez votre nom, entre 1 et 100 caractères.",
    invalidPhone:
      "Indiquez un numéro de téléphone valide avec l’indicatif du pays.",
    invalidEmail: "Indiquez une adresse e-mail valide.",
    invalidReason: "Limitez votre note à 500 caractères.",
    invalidPrivacy:
      "Lisez les informations de confidentialité et cochez la case.",
    invalidField: "Veuillez vérifier ce champ.",
    validationSummary: "Veuillez vérifier les champs signalés.",
    previewTitle: "Le brouillon de votre message",
    previewIntro:
      "Relisez le brouillon ci-dessous. Rien n’a été envoyé. Votre messagerie vous permettra de le relire puis de l’envoyer vous-même.",
    recipientLabel: "Destinataire",
    recipientMissing:
      "L’adresse e-mail du docteur n’a pas été confirmée. Ajoutez un destinataire confirmé dans votre messagerie, copiez le brouillon ou appelez le docteur.",
    recipientCaution:
      "L’usage actuel de cette adresse publiée reste à confirmer. Vérifiez le destinataire avant l’envoi.",
    openEmail: "Ouvrir le brouillon dans la messagerie",
    copy: "Copier le message",
    copyDone: "Message copié. Rien n’a été envoyé.",
    copyError:
      "Le message n’a pas pu être copié automatiquement. Sélectionnez et copiez le brouillon ci-dessous.",
    call: "Appeler le docteur",
    edit: "Modifier les informations",
    templateIntro: "Bonjour Dr Stanev,",
    templateName: "Nom",
    templatePhone: "Téléphone",
    templateEmail: "E-mail",
    templateLocale: "Langue de communication",
    templateIntent: "Objet de la demande",
    templateReason: "Motif de votre demande",
    templateClosing:
      "Merci de me contacter pour discuter des modalités pratiques. Aucun horaire de rendez-vous n’a encore été convenu.",
    subjectPatient: "Demande de rendez-vous",
    subjectCourse: "Demande de formation",
    subjectEvent:
      "Demande concernant une rencontre d’hygiène bucco-dentaire pour enfants",
  },
};
