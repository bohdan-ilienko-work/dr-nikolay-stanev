import type { Locale } from "@/content/routes";

type LocalizedText = Record<Locale, string>;
const text = (
  bg: string,
  ru: string,
  en: string,
  fr: string,
): LocalizedText => ({ bg, ru, en, fr });

export const credentialLabels = {
  profileLink: text(
    "Профил в Дентико",
    "Профиль Dentiko",
    "Dentiko profile",
    "Profil Dentiko",
  ),
  universityLink: text(
    "Документи на МУ–Варна",
    "Документы МУ–Варна",
    "MU Varna records",
    "Documents de l’UM de Varna",
  ),
  abstractLink: text(
    "Автореферат, 2022 (PDF)",
    "Автореферат, 2022 (PDF)",
    "Dissertation abstract, 2022 (PDF)",
    "Résumé de thèse, 2022 (PDF)",
  ),
  dentalMedicineTitle: text(
    "Магистър по дентална медицина",
    "Магистерское образование в стоматологии",
    "Master’s degree in Dental Medicine",
    "Diplôme de master en médecine dentaire",
  ),
  dentalMedicineSummary: text(
    "Завършва Медицински университет – София през 2012 г. Образованието е посочено в университетското становище и професионалните профили.",
    "Окончил Медицинский университет — София в 2012 году. Образование указано в университетском заключении и профессиональных профилях.",
    "Graduated from Medical University of Sofia in 2012. His university review and professional profiles document his dental education.",
    "Diplômé de l’Université de médecine de Sofia en 2012. Sa formation dentaire est documentée dans un avis universitaire et ses profils professionnels.",
  ),
  universityReviewLink: text(
    "Университетско становище (PDF)",
    "Университетское заключение (PDF)",
    "University review (PDF)",
    "Avis universitaire (PDF)",
  ),
  doctorateTitle: text(
    "Образователна и научна степен „доктор“",
    "Исследовательская степень «доктор»",
    "Research doctorate",
    "Doctorat de recherche",
  ),
  doctorateSummary: text(
    "Професионалните профили посочват придобита степен „доктор“ с изследване за влиянието на родителите върху детското орално здраве.",
    "Профессиональные профили указывают присвоенную степень «доктор» за исследование влияния родителей на здоровье полости рта детей.",
    "His professional profiles state that he holds a research doctorate for work on parental influence on children’s oral health.",
    "Ses profils professionnels indiquent l’obtention d’un doctorat consacré à l’influence des parents sur la santé bucco-dentaire des enfants.",
  ),
  dissertationTitle: text(
    "Изследване на детското орално здраве",
    "Исследование здоровья полости рта детей",
    "Research into children’s oral health",
    "Recherche sur la santé bucco-dentaire des enfants",
  ),
  dissertationSummary: text(
    "МУ–Варна публикува автореферата „Влияние на родителите върху детското орално здраве“ през 2022 г. Университетската страница обявява публична защита на 13 май 2022 г.",
    "МУ–Варна опубликовал автореферат «Влияние родителей на здоровье полости рта детей» за 2022 год. На странице университета объявлена публичная защита 13 мая 2022 года.",
    "MU Varna published his 2022 dissertation abstract on parental influence on children’s oral health. The university announced a public defence for 13 May 2022.",
    "L’Université de médecine de Varna publie son résumé de thèse de 2022 sur l’influence des parents sur la santé bucco-dentaire des enfants. La soutenance publique était annoncée pour le 13 mai 2022.",
  ),
  endodonticsTitle: text(
    "Обучения по ендодонтия и микрохирургия",
    "Обучение эндодонтии и микрохирургии",
    "Endodontic and microsurgical training",
    "Formation en endodontie et microchirurgie",
  ),
  endodonticsSummary: text(
    "Профилите посочват мастърклас по микроендодонтска хирургия с д-р Арналдо Кастелучи и ендодонтски мастърклас с д-р Мирена Дойчинова.",
    "В профилях указаны мастер-класс по микроэндодонтической хирургии с доктором Арнальдо Кастеллуччи и эндодонтический мастер-класс с доктором Миреной Дойчиновой.",
    "His profiles list a micro-endodontic surgery masterclass with Dr Arnaldo Castellucci and an endodontic masterclass with Dr Mirena Doichinova.",
    "Ses profils mentionnent une masterclass de microchirurgie endodontique avec le Dr Arnaldo Castellucci et une masterclass d’endodontie avec le Dr Mirena Doichinova.",
  ),
  gnathologyTitle: text(
    "Гнатология и планиране на лечението",
    "Гнатология и планирование лечения",
    "Gnathology and treatment planning",
    "Gnathologie et planification des soins",
  ),
  gnathologySummary: text(
    "Публикуваната биография включва курс по гнатология с д-р Будовски и видеообучение по гнатология и планиране на комплексни случаи.",
    "В опубликованной биографии указаны курс гнатологии с доктором Будовским и видеокурс по гнатологии и планированию сложных случаев.",
    "The published biography lists gnathology training with Dr Budovsky and a video course covering gnathology and planning complex cases.",
    "La biographie publiée mentionne une formation en gnathologie avec le Dr Budovsky et un cours vidéo sur la gnathologie et la planification des cas complexes.",
  ),
  biographyLink: text(
    "Публикувана биография",
    "Опубликованная биография",
    "Published biography",
    "Biographie publiée",
  ),
  paediatricTrainingTitle: text(
    "Продължаващо обучение в детската дентална медицина",
    "Повышение квалификации в детской стоматологии",
    "Continuing education in paediatric dentistry",
    "Formation continue en dentisterie pédiatrique",
  ),
  paediatricTrainingSummary: text(
    "Профилите описват допълнителни курсове по детска дентална медицина с д-р Пешко, д-р Геранина, доц. Скатова и проф. Биденко.",
    "Профили перечисляют дополнительные курсы по детской стоматологии с докторами Пешко и Гераниной, доцентом Скатовой и профессором Биденко.",
    "The profiles list further paediatric dentistry courses with Dr Peshko, Dr Geranina, Associate Professor Skatova and Professor Bidenko.",
    "Les profils citent des formations complémentaires en dentisterie pédiatrique avec les Drs Peshko et Geranina, la Pr associée Skatova et la Pr Bidenko.",
  ),
  painTrainingTitle: text(
    "Обезболяване и комуникация",
    "Обезболивание и коммуникация",
    "Pain management and communication",
    "Prise en charge de la douleur et communication",
  ),
  painTrainingSummary: text(
    "Посочени са обучения по анестезия и обезболяване с д-р Анисимов, мотивационно интервюиране, както и хипноза и хипнотерапия към БАХХ.",
    "Указаны обучение анестезии и обезболиванию с доктором Анисимовым, мотивационное интервьюирование, а также гипноз и гипнотерапия в БАХХ.",
    "Listed training includes dental anaesthesia and pain management with Dr Anisimov, motivational interviewing, and hypnosis and hypnotherapy through the Bulgarian association БАХХ.",
    "Les formations citées portent sur l’anesthésie et la douleur avec le Dr Anisimov, l’entretien motivationnel, ainsi que l’hypnose et l’hypnothérapie auprès de l’association bulgare БАХХ.",
  ),
  membershipsTitle: text(
    "Професионални членства",
    "Профессиональные объединения",
    "Professional memberships",
    "Affiliations professionnelles",
  ),
  membershipsSummary: text(
    "Профилите посочват членство в Българския зъболекарски съюз и Националното сдружение на докторите по детска дентална медицина.",
    "Профили указывают членство в Болгарском союзе стоматологов и Национальном объединении врачей детской стоматологии.",
    "His profiles list membership of the Bulgarian Dental Association and the national association of doctors in paediatric dental medicine.",
    "Ses profils indiquent son affiliation à l’Union bulgare des chirurgiens-dentistes et à l’association nationale des médecins en dentisterie pédiatrique.",
  ),
  teachingTitle: text(
    "Професионален мастърклас във Варна",
    "Профессиональный мастер-класс в Варне",
    "Professional masterclass in Varna",
    "Masterclass professionnelle à Varna",
  ),
  teachingSummary: text(
    "Apriori Academy посочва д-р Станев и проф. Радосвета Андреева като водещи на мастърклас за възстановяване на силно разрушени детски зъби, обявен за 1 февруари 2025 г. във Варна.",
    "Apriori Academy указала доктора Станева и профессора Радосвету Андрееву как ведущих мастер-класса по восстановлению сильно разрушенных детских зубов, объявленного на 1 февраля 2025 года в Варне.",
    "Apriori Academy listed Dr Stanev and Professor Radosveta Andreeva as tutors for a masterclass on restoring severely damaged children’s teeth, scheduled in Varna on 1 February 2025.",
    "Apriori Academy présentait le Dr Stanev et la Pr Radosveta Andreeva comme intervenants d’une masterclass sur la restauration des dents très délabrées chez l’enfant, annoncée à Varna le 1er février 2025.",
  ),
  teachingProgrammeLink: text(
    "Историческа програма",
    "Историческая программа",
    "Historical programme",
    "Programme historique",
  ),
  publicationsTitle: text(
    "Публикации за родители и детско орално здраве",
    "Публикации о родителях и здоровье полости рта детей",
    "Publications on parents and children’s oral health",
    "Publications sur les parents et la santé bucco-dentaire des enfants",
  ),
  publicationsSummary: text(
    "В „Дентална медицина“, том 104, брой 1/2022, Николай Станев и Лилия Дойчинова са автори на статии за информираността на родителите и оценката на кариесния риск при деца от 6 до 10 години.",
    "В журнале «Дентална медицина», том 104, выпуск 1/2022, опубликованы статьи Николая Станева и Лилии Дойчиновой об осведомлённости родителей и оценке риска кариеса у детей 6–10 лет.",
    "Dental Medicine, volume 104, issue 1/2022, includes papers by Nikolay Stanev and Lilia Doichinova on parental awareness and caries-risk assessment in children aged 6–10.",
    "La revue Dental Medicine, volume 104, numéro 1/2022, publie des articles de Nikolay Stanev et Lilia Doichinova sur l’information des parents et l’évaluation du risque carieux chez les enfants de 6 à 10 ans.",
  ),
  journalLink: text(
    "Брой на списанието (PDF)",
    "Выпуск журнала (PDF)",
    "Journal issue (PDF)",
    "Numéro de la revue (PDF)",
  ),
  documentTitle: text(
    "Автореферат, 2022",
    "Автореферат, 2022",
    "Dissertation abstract, 2022",
    "Résumé de thèse, 2022",
  ),
  documentAlt: text(
    "Корица на автореферата на д-р Николай Василев Станев, МУ–Варна, 2022 г.",
    "Обложка автореферата доктора Николая Василева Станева, МУ–Варна, 2022 год",
    "Cover of Dr Nikolay Vasilev Stanev’s dissertation abstract, MU Varna, 2022",
    "Couverture du résumé de thèse du Dr Nikolay Vasilev Stanev, Université de médecine de Varna, 2022",
  ),
  documentDescription: text(
    "Първа страница на официалния автореферат от 2022 г. Това е научен документ, а не сканирана диплома.",
    "Первая страница официального автореферата за 2022 год. Это научный документ, а не скан диплома.",
    "First page of the official 2022 dissertation abstract. This is a research document, not a diploma scan.",
    "Première page du résumé de thèse officiel de 2022. Il s’agit d’un document de recherche, et non d’un diplôme numérisé.",
  ),
};
