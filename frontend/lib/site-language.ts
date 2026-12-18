export type LanguageCode = "uz_latn" | "uz_cyrl" | "ru";

export const SUPPORTED_LANGUAGES: LanguageCode[] = ["uz_latn", "uz_cyrl", "ru"];
export const DEFAULT_LANGUAGE: LanguageCode = "uz_latn";
export const LANGUAGE_COOKIE = "topshirdi_language_v1";
export const LANGUAGE_STORAGE_KEY = "topshirdi_language_v1";

export const LANGUAGE_OPTIONS: Array<{ code: LanguageCode; label: string; shortLabel: string }> = [
  { code: "uz_latn", label: "O'zbek lotin", shortLabel: "UZ" },
  { code: "uz_cyrl", label: "Ўзбек кирилл", shortLabel: "ЎЗ" },
  { code: "ru", label: "Русский", shortLabel: "RU" }
];

type TranslationTree = Record<string, any>;

const translations: Record<LanguageCode, TranslationTree> = {
  uz_latn: {
    common: {
      back: "Orqaga",
      next: "Keyingi",
      close: "Yopish",
      save: "Saqlash",
      loading: "Yuklanmoqda...",
      selectLanguage: "Tilni tanlang",
      language: "Til",
      search: "Qidirish",
      retry: "Qayta urinish",
      noData: "Mavjud emas",
      internetRequired: "Internet aloqasi yo‘q",
      error: "Xatolik"
    },
    nav: {
      login: "Tizimga kirish",
      profile: "Profil",
      adminPanel: "Admin panel",
      subscription: "Obuna",
      buySubscription: "Obunani sotib olish"
    },
    footer: {
      privacy: "Maxfiylik siyosati",
      tickets: "Biletlar",
      topics: "Mavzular"
    },
    social: {
      instagram: "Instagram",
      telegram: "Telegram"
    },
    auth: {
      brand: "Topshirdi",
      heroTitle: "Haydovchilikka tayyormisiz?",
      heroText: "Nazariy bilimlaringizni sinang va imtihonga tayyorlaning.",
      enterTests: "Testlarga kirish",
      registerTitle: "Ro‘yxatdan o‘tish",
      loginTitle: "Tizimga kirish",
      phone: "Telefon raqam",
      password: "Parol",
      confirmPassword: "Parolni tasdiqlash",
      forgotPassword: "Parolni unutdingizmi?",
      registerSuccess: "Ro‘yxatdan o‘tildi. Endi tizimga kiring.",
      loginSuccess: "Tizimga kirildi",
      loginFailed: "Kirish amalga oshmadi",
      registerFailed: "Ro‘yxatdan o‘tish amalga oshmadi",
      loginButton: "Kirish",
      registerButton: "Ro‘yxatdan o‘tish",
      alreadyRegistered: "Bu raqam allaqachon ro‘yxatdan o‘tgan, iltimos tizimga kiring",
      phoneFormatInvalid: "Telefon raqam formati noto‘g‘ri",
      passwordTooShort: "Kamida 6 ta belgidan iborat parol yarating",
      passwordRequired: "Parolni kiriting",
      forgotTitle: "Parolni tiklash",
      forgotText: "Agar parolingizni unutgan bo‘lsangiz, admin bilan Telegram orqali bog‘laning. Admin sizga vaqtinchalik parol beradi.",
      forgotTelegram: "Telegram orqali adminga yozish",
      forgotNoteTitle: "Izoh",
      forgotNoteText: "Vaqtinchalik parolni olganingizdan keyin uni darhol almashtiring.",
      registerAgreementPrefix: "Ro‘yxatdan o‘tish orqali siz ",
      registerAgreementSuffix: " ga rozilik bildirasiz.",
      orTelegram: "yoki Telegram bilan",
      telegramLogin: "Telegram orqali kirish",
      telegramWaiting: "Telegramda tasdiqlang...",
      telegramHint: "Telegramda botni oching, «Start» ni bosing, so‘ng «Kirish» tugmasini bosing. Sayt avtomatik kiradi.",
      telegramOpen: "Telegramni ochish",
      telegramCancel: "Bekor qilish",
      telegramFailed: "Telegram orqali kirib bo‘lmadi",
      loginRegisterHint: "Kirishdan oldin ro‘yxatdan o‘tgan bo‘lishingiz kerak."
    },
    roadSigns: {
      title: "Yo‘l belgilari",
      search: "Belgi nomi yoki raqamini kiriting...",
      all: "Barchasi",
      empty: "Hech narsa topilmadi",
      loading: "Yuklanmoqda...",
      count: "{n} ta belgi",
      prev: "Oldingi",
      next: "Keyingi",
      close: "Yopish",
      noImage: "Rasm yo‘q",
      noData: "Hozircha belgilar qo‘shilmagan"
    },
    home: {
      hero: "Prava olish endi biz bilan oson!",
      topicsTitle: "Mavzu bo‘yicha testlar",
      topicsDesc: "Belgilar va qoidalarni bo‘limma-bo‘lim o‘rganing.",
      ticketsTitle: "Biletlar bo‘yicha testlar",
      ticketsDesc: "Rasmiy biletlar formatida yechib mashq qiling.",
      videosTitle: "Video darsliklar",
      videosDesc: "Mavzulashtirilgan video darsliklar.",
      roadSignsTitle: "Yo‘l belgilari",
      roadSignsDesc: "Barcha belgilar rasmi, raqami va nomi bilan.",
      marathonTitle: "Marafon rejimi",
      marathonDesc: "Uzluksiz savollar: tezlik va aniqlikni oshiring.",
      customTitle: "Random",
      customDesc: "Savol sonini tanlang: savollar har safar tasodifiy tushadi.",
      mistakesTitle: "Mening xatolarim",
      mistakesDesc: "Xato qilgan savollaringizni qayta ko‘rib chiqing.",
      answersTitle: "Barcha testlar javoblari",
      answersDesc: "To‘g‘ri javoblarni izohlar bilan ko‘ring.",
      examTitle: "Imtihon topshirish",
      examDesc: "Haqiqiy imtihondek sinovdan o‘ting.",
      startTests: "Testlarga kirish",
      menuSoon: "Tez kunda",
      menuSoonTitle: "Hozircha demo sahifa",
      demoLabel: "Demo",
      comingSoonText: "Bu bo‘lim keyinroq to‘ldiriladi."
    },
    topics: {
      title: "Mavzularni tanlang",
      subtitle: "Kartaga bosganda shu mavzuning alohida sahifasi ochiladi.",
      loading: "Mavzular yuklanmoqda...",
      empty: "Mavzular hozircha mavjud emas.",
      back: "Orqaga"
    },
    topicDetail: {
      lockedTitle: "Bu mavzu yopiq",
      lockedText: "Bu mavzu faqat ro‘yxatdan o‘tgan foydalanuvchilar uchun. Birinchi mavzu bepul ochiq.",
      progressReset: "Qayta boshlash",
      finish: "Yakunlash",
      finishTitle: "Natija",
      rightAnswer: "To‘g‘ri javob",
      explanation: "Izoh",
      noQuestions: "Bu mavzuda savollar topilmadi."
    },
    tickets: {
      title: "Biletlar bo‘yicha testlar",
      lockedTitle: "Bu bilet yopiq",
      lockedText: "Bu bilet faqat ro‘yxatdan o‘tgan foydalanuvchilar uchun. Birinchi biletlar bepul ochiq.",
      loading: "Biletlar yuklanmoqda...",
      empty: "Biletlar hozircha mavjud emas.",
      lastResult: "Oxirgi: {correct} to‘g‘ri, {wrong} xato",
      clear: "Tozalash",
      clearAll: "Hammasini tozalash",
      clearAllConfirm: "Barcha biletlardagi oxirgi natijalar o‘chirilsinmi?"
    },
    custom: {
      title: "Random",
      subtitle: "Savollar har safar biletlar ichidan tasodifiy tanlanadi.",
      loading: "Testlar yuklanmoqda...",
      empty: "Testlar topilmadi"
    },
    mistakes: {
      title: "Mening xatolarim",
      subtitle: "Xato bo‘lgan savollarni alohida ko‘ring va mashq qiling.",
      loading: "Xatolar yuklanmoqda...",
      empty: "Hozircha xatolar yo‘q",
      listTab: "Ro‘yxat",
      practiceTab: "Mashq qilish",
      clear: "Tozalash",
      kindTicket: "Bilet",
      kindTopic: "Mavzu",
      kindCustom: "Custom",
      kindQuestion: "Savol",
      correctAnswer: "To‘g‘ri javob",
      wrongAnswer: "Noto‘g‘ri javob"
    },
    answers: {
      title: "Barcha testlar javoblari",
      subtitle: "Javoblar faqat biletlar bankidagi savollardan ko‘rsatiladi.",
      search: "Qidirish",
      filter: "Filtr",
      placeholder: "Savol, izoh yoki javob bo‘yicha qidiring",
      all: "Barchasi",
      withImage: "Rasmli",
      withoutImage: "Rasmsiz",
      questionLabel: "Savol {count}",
      total: "{count} ta savol",
      loaded: "{count} yuklandi",
      continue: "Davom etadi",
      allDone: "Hammasi",
      empty: "Natija topilmadi",
      loading: "Savollar yuklanmoqda...",
      noItems: "Tanlangan filtr bo‘yicha savol yo‘q.",
      loadMore: "Ko‘proq yuklash"
    },
    marathon: {
      title: "Marafon rejimi",
      loading: "Marafon yuklanmoqda...",
      empty: "Hozircha savollar topilmadi.",
      back: "Orqaga",
      restart: "Qayta boshlash",
      finish: "Yakunlash",
      answerCount: "Javoblar: {answered}/{total}",
      resultTitle: "Natija",
      correctLabel: "To‘g‘ri"
    },
    exam: {
      title: "Imtihon topshirish",
      loading: "Imtihon ma'lumotlari yuklanmoqda...",
      empty: "Imtihon ma'lumotlari topilmadi",
      finished: "Imtihon yakunlangan. Qayta boshlash uchun \"Qayta boshlash\" tugmasini bosing.",
      restart: "Qayta boshlash",
      finish: "Yakunlash",
      resultTitle: "Natija",
      correctLabel: "To‘g‘ri",
      summary: "{score} ta to‘g‘ri · {total} ta savol"
    },
    videos: {
      title: "Video darsliklar",
      loading: "Video darslar yuklanmoqda...",
      empty: "Hozircha videodarslar mavjud emas",
      retry: "Qayta urinish",
      back: "Orqaga",
      playerLoading: "Video yuklanmoqda...",
      premium: "Premium",
      adminTitle: "Bunny Stream video yuklash",
      adminDesc: "Faqat mavzuni tanlaysiz va video faylni yuklaysiz. Sarlavha ham mavzudan avtomatik olinadi.",
      chooseTopic: "Dars / mavzu tanlang",
      chooseFile: "Video fayl tanlang",
      newVideo: "Yangi video",
      selectedFile: "Tanlangan fayl",
      open: "Ochiq",
      delete: "O‘chirish",
      noVideos: "Hozircha video darslar yo‘q",
      playbackMissing: "Playback URL tayyor emas",
      itemFallbackDesc: "Video darsi"
    },
    settings: {
      title: "Test sozlamalari",
      subtitle: "Test yechish ko‘rinishini o‘zingizga moslang.",
      shuffleTitle: "Testlarni aralashtirish",
      shuffleDesc: "Savollar tartibi har safar aralash ko‘rinadi.",
      autoNextTitle: "Avtomatik o‘tish",
      autoNextDesc: "Javob tanlanganda keyingi savolga o‘tadi.",
      confirmTwiceTitle: "Ikki bosishda tasdiqlash",
      confirmTwiceDesc: "Javob birinchi bosishda sariq bo‘ladi, ikkinchi bosishda belgilanadi."
    },
    progress: {
      correct: "{count} ta to‘g‘ri",
      wrong: "{count} ta noto‘g‘ri",
      unanswered: "{count} ta belgilanmagan",
      questionCounter: "{current}/{total} savol",
      title: "Progres",
      empty: "Natija hali yo‘q"
    },
    celebrate: {
      title: "Tabriklaymiz! 🎉",
      ticketText: "Siz biletni a‘lo darajada yechdingiz!",
      examText: "Siz imtihondan o‘tdingiz!"
    },
    profile: {
      title: "Profil",
      subtitle: "Sizning shaxsiy kabinet ma’lumotlaringiz",
      active: "Faol profil",
      member: "A'zo",
      phone: "Telefon",
      phoneMissing: "Telefon qo‘shilmagan",
      defaultName: "Yo‘lchivoy",
      nameLabel: "Ismingiz",
      saveName: "Saqlash",
      nameSaved: "Ism saqlandi",
      nameSaveFailed: "Ismni saqlab bo‘lmadi",
      changePassword: "Parolni almashtirish",
      logout: "Chiqish",
      deleteAccount: "Accountni o‘chirish",
      deleteTitle: "Accountni o‘chirish",
      deleteWarningTitle: "Diqqat",
      deleteWarningText: "Siz accountni butunlay o‘chirmoqchimisiz? Agar bunday qilsangiz, barcha ma’lumotlaringizni qayta tiklab bo‘lmaydi.",
      cancel: "Bekor qilish",
      confirm: "Roziman",
      subscriptionTitle: "Obuna tanlang",
      plan1w: "1 haftalik",
      plan2w: "2 haftalik",
      plan1m: "1 oylik",
      price1w: "14 000 so‘m",
      price2w: "28 000 so‘m",
      price1m: "45 000 so‘m",
      confirmPurchase: "Roziman",
      passwordChanged: "Parol muvaffaqiyatli almashtirildi",
      passwordChangeFailed: "Parol almashtirilmadi",
      currentPasswordRequired: "Eski parolni kiriting",
      newPasswordMin: "Yangi parol kamida 6 ta belgidan iborat bo‘lsin",
      passwordMismatch: "Yangi parollar mos emas",
      accountDeleted: "Account o‘chirildi",
      accountDeleteFailed: "Account o‘chirilmadi",
      subscriptionPurchased: "Obuna sotib olindi",
      currentPassword: "Eski parol",
      newPassword: "Yangi parol",
      confirmPassword: "Yangi parolni tasdiqlash",
      showPassword: "Ko‘rsatish",
      hidePassword: "Yashirish"
    },
    publicRunner: {
      unanswered: "Javoblar: {answered}/{total}",
      restart: "Qayta boshlash",
      finish: "Yakunlash",
      resultTitle: "Natija",
      correctLabel: "To‘g‘ri",
      correctAnswers: "To‘g‘ri javoblar",
      emptySlot: "Bu slot hali to‘ldirilmagan",
      emptyQuestion: "Bu savol hali to‘ldirilmagan.",
      finishButton: "Yopish"
    },
    public: {
      registerCtaTitle: "Hammasi bir joyda — bepul boshlang",
      registerCtaText: "Barcha biletlar, mavzular va imtihon rejimi bilan to‘liq mashq qilish uchun ro‘yxatdan o‘ting.",
      registerCtaButton: "Ro‘yxatdan o‘tish",
      correctAnswer: "To‘g‘ri javob",
      explanation: "Izoh"
    }
  },
  uz_cyrl: {
    common: {
      back: "Орқага",
      next: "Кейинги",
      close: "Ёпиш",
      save: "Сақлаш",
      loading: "Юкланмоқда...",
      selectLanguage: "Тилни танланг",
      language: "Тил",
      search: "Қидириш",
      retry: "Қайта уриниш",
      noData: "Мавжуд эмас",
      internetRequired: "Интернет алоқаси йўқ",
      error: "Хатолик"
    },
    nav: {
      login: "Тизимга кириш",
      profile: "Профиль",
      adminPanel: "Админ панель",
      subscription: "Обуна",
      buySubscription: "Обунани сотиб олиш"
    },
    footer: {
      privacy: "Махфийлик сиёсати",
      tickets: "Билетлар",
      topics: "Мавзулар"
    },
    social: {
      instagram: "Instagram",
      telegram: "Telegram"
    },
    auth: {
      brand: "Topshirdi",
      heroTitle: "Ҳайдовчиликка тайёрмисиз?",
      heroText: "Назарий билимларингизни синаб кўринг ва имтиҳонга тайёрланинг.",
      enterTests: "Тестларга кириш",
      registerTitle: "Рўйхатдан ўтиш",
      loginTitle: "Тизимга кириш",
      phone: "Телефон рақам",
      password: "Парол",
      confirmPassword: "Паролни тасдиқлаш",
      forgotPassword: "Паролни унутдингизми?",
      registerSuccess: "Рўйхатдан ўтилди. Энди тизимга киринг.",
      loginSuccess: "Тизимга кирилди",
      loginFailed: "Кириш амалга ошмади",
      registerFailed: "Рўйхатдан ўтиш амалга ошмади",
      loginButton: "Кириш",
      registerButton: "Рўйхатдан ўтиш",
      alreadyRegistered: "Бу рақам аллақачон рўйхатдан ўтган, илтимос тизимга киринг",
      phoneFormatInvalid: "Телефон рақам формати нотўғри",
      passwordTooShort: "Камида 6 та белгидан иборат парол яратинг",
      passwordRequired: "Паролни киритинг",
      forgotTitle: "Паролни тиклаш",
      forgotText: "Агар паролингизни унутган бўлсангиз, админ билан Telegram орқали боғланинг. Админ сизга вақтинчалик парол беради.",
      forgotTelegram: "Telegram орқали админга ёзиш",
      forgotNoteTitle: "Изоҳ",
      forgotNoteText: "Вақтинчалик паролни олганингиздан кейин уни дарҳол алмаштиринг.",
      registerAgreementPrefix: "Рўйхатдан ўтиш орқали сиз ",
      registerAgreementSuffix: " га розилик билдирасиз.",
      orTelegram: "ёки Telegram билан",
      telegramLogin: "Telegram орқали кириш",
      telegramWaiting: "Telegramда тасдиқланг...",
      telegramHint: "Telegramда ботни очинг, «Start» ни босинг, сўнг «Кириш» тугмасини босинг. Сайт автоматик киради.",
      telegramOpen: "Telegramни очиш",
      telegramCancel: "Бекор қилиш",
      telegramFailed: "Telegram орқали кириб бўлмади",
      loginRegisterHint: "Киришдан олдин рўйхатдан ўтган бўлишингиз керак."
    },
    roadSigns: {
      title: "Йўл белгилари",
      search: "Белги номи ёки рақамини киритинг...",
      all: "Барчаси",
      empty: "Ҳеч нарса топилмади",
      loading: "Юкланмоқда...",
      count: "{n} та белги",
      prev: "Олдинги",
      next: "Кейинги",
      close: "Ёпиш",
      noImage: "Расм йўқ",
      noData: "Ҳозирча белгилар қўшилмаган"
    },
    home: {
      hero: "Права олиш энди биз билан осон!",
      topicsTitle: "Мавзу бўйича тестлар",
      topicsDesc: "Белгилар ва қоидаларни бўлимма-бўлим ўрганинг.",
      ticketsTitle: "Билетлар бўйича тестлар",
      ticketsDesc: "Расмий билетлар форматида ечиб машқ қилинг.",
      videosTitle: "Видео дарсликлар",
      videosDesc: "Мавзуллаштирилган видео дарсликлар.",
      roadSignsTitle: "Йўл белгилари",
      roadSignsDesc: "Барча белгилар расми, рақами ва номи билан.",
      marathonTitle: "Марафон режими",
      marathonDesc: "Узлуксиз саволлар: тезлик ва аниқликни оширинг.",
      customTitle: "Рандом",
      customDesc: "Савол сонини танланг: саволлар ҳар сафар тасодифий тушади.",
      mistakesTitle: "Менинг хатоларим",
      mistakesDesc: "Хато қилган саволларингизни қайта кўриб чиқинг.",
      answersTitle: "Барча тестлар жавоблари",
      answersDesc: "Тўғри жавобларни изоҳлар билан кўринг.",
      examTitle: "Имтиҳон топшириш",
      examDesc: "Ҳақиқий имтиҳондек синовдан ўтинг.",
      startTests: "Тестларга кириш",
      menuSoon: "Тез кунда",
      menuSoonTitle: "Ҳозирча демо саҳифа",
      demoLabel: "Демо",
      comingSoonText: "Бу бўлим кейинроқ тўлдирилади."
    },
    topics: {
      title: "Мавзуларни танланг",
      subtitle: "Картага босганда шу мавзунинг алоҳида саҳифаси очилади.",
      loading: "Мавзулар юкланмоқда...",
      empty: "Мавзулар ҳозирча мавжуд эмас.",
      back: "Орқага"
    },
    topicDetail: {
      lockedTitle: "Бу мавзу ёпиқ",
      lockedText: "Бу мавзу фақат рўйхатдан ўтган фойдаланувчилар учун. Биринчи мавзу бепул очиқ.",
      progressReset: "Қайта бошлаш",
      finish: "Якунлаш",
      finishTitle: "Натижа",
      rightAnswer: "Тўғри жавоб",
      explanation: "Изоҳ",
      noQuestions: "Бу мавзуда саволлар топилмади."
    },
    tickets: {
      title: "Билетлар бўйича тестлар",
      lockedTitle: "Бу билет ёпиқ",
      lockedText: "Бу билет фақат рўйхатдан ўтган фойдаланувчилар учун. Биринчи билетлар бепул очиқ.",
      loading: "Билетлар юкланмоқда...",
      empty: "Билетлар ҳозирча мавжуд эмас.",
      lastResult: "Охирги: {correct} тўғри, {wrong} хато",
      clear: "Тозалаш",
      clearAll: "Ҳаммасини тозалаш",
      clearAllConfirm: "Барча билетлардаги охирги натижалар ўчирилсинми?"
    },
    custom: {
      title: "Рандом",
      subtitle: "Саволлар ҳар сафар билетлар ичидан тасодифий танланади.",
      loading: "Тестлар юкланмоқда...",
      empty: "Тестлар топилмади"
    },
    mistakes: {
      title: "Менинг хатоларим",
      subtitle: "Хато бўлган саволларни алоҳида кўринг ва машқ қилинг.",
      loading: "Хатолар юкланмоқда...",
      empty: "Ҳозирча хатолар йўқ",
      listTab: "Рўйхат",
      practiceTab: "Машқ қилиш",
      clear: "Тозалаш",
      kindTicket: "Билет",
      kindTopic: "Мавзу",
      kindCustom: "Custom",
      kindQuestion: "Савол",
      correctAnswer: "Тўғри жавоб",
      wrongAnswer: "Нотўғри жавоб"
    },
    answers: {
      title: "Барча тестлар жавоблари",
      subtitle: "Жавоблар фақат билетлар банкидаги саволлардан кўрсатилади.",
      search: "Қидириш",
      filter: "Фильтр",
      placeholder: "Савол, изоҳ ёки жавоб бўйича қидиринг",
      all: "Барчаси",
      withImage: "Расмли",
      withoutImage: "Расмсиз",
      total: "{count} та савол",
      loaded: "{count} юкланди",
      continue: "Давом этади",
      allDone: "Ҳаммаси",
      empty: "Натижа топилмади"
    },
    marathon: {
      title: "Марафон режими",
      loading: "Марафон юкланмоқда...",
      empty: "Ҳозирча саволлар топилмади.",
      back: "Орқага",
      restart: "Қайта бошлаш",
      finish: "Якунлаш",
      answerCount: "Жавоблар: {answered}/{total}",
      resultTitle: "Натижа",
      correctLabel: "Тўғри"
    },
    exam: {
      title: "Имтиҳон топшириш",
      loading: "Имтиҳон маълумотлари юкланмоқда...",
      empty: "Имтиҳон маълумотлари топилмади",
      finished: "Имтиҳон якунланган. Қайта бошлаш учун \"Қайта бошлаш\" тугмасини босинг.",
      restart: "Қайта бошлаш",
      finish: "Якунлаш",
      resultTitle: "Натижа",
      correctLabel: "Тўғри",
      summary: "{score} та тўғри · {total} та савол"
    },
    videos: {
      title: "Видео дарсликлар",
      loading: "Видео дарслар юкланмоқда...",
      empty: "Ҳозирча видеодарсликлар мавжуд эмас",
      retry: "Қайта уриниш",
      back: "Орқага",
      playerLoading: "Видео юкланмоқда...",
      premium: "Премиум",
      adminTitle: "Bunny Stream видео юклаш",
      adminDesc: "Фақат мавзуни танлайсиз ва видео файлини юклайсиз. Сарлавҳа ҳам мавзудан автоматик олинади.",
      chooseTopic: "Дарс / мавзу танланг",
      chooseFile: "Видео файлини танланг",
      newVideo: "Янги видео",
      selectedFile: "Танланган файл",
      open: "Очиқ",
      delete: "Ўчириш",
      noVideos: "Ҳозирча видео дарслар йўқ",
      playbackMissing: "Playback URL тайёр эмас",
      itemFallbackDesc: "Видео дарси"
    },
    settings: {
      title: "Тест созламалари",
      subtitle: "Тест ечиш кўринишини ўзингизга мосланг.",
      shuffleTitle: "Тестларни аралаштириш",
      shuffleDesc: "Саволлар тартиби ҳар сафар аралаш кўринади.",
      autoNextTitle: "Автоматик ўтиш",
      autoNextDesc: "Жавоб танланганда кейинги саволга ўтади.",
      confirmTwiceTitle: "Икки босишда тасдиқлаш",
      confirmTwiceDesc: "Жавоб биринчи босишда сариқ бўлади, иккинчи босишда белгиланади."
    },
    progress: {
      correct: "{count} та тўғри",
      wrong: "{count} та нотўғри",
      unanswered: "{count} та белгиланмаган",
      questionCounter: "{current}/{total} савол",
      title: "Прогресс",
      empty: "Натижа ҳали йўқ"
    },
    celebrate: {
      title: "Табриклаймиз! 🎉",
      ticketText: "Сиз билетни аъло даражада ечдингиз!",
      examText: "Сиз имтиҳондан ўтдингиз!"
    },
    profile: {
      title: "Профиль",
      subtitle: "Сизнинг шахсий кабинет маълумотларингиз",
      active: "Фаол профиль",
      member: "А'зо",
      phone: "Телефон",
      phoneMissing: "Телефон қўшилмаган",
      defaultName: "Йўлчивой",
      nameLabel: "Исмингиз",
      saveName: "Сақлаш",
      nameSaved: "Исм сақланди",
      nameSaveFailed: "Исмни сақлаб бўлмади",
      changePassword: "Паролни алмаштириш",
      logout: "Чиқиш",
      deleteAccount: "Аккаунтни ўчириш",
      deleteTitle: "Аккаунтни ўчириш",
      deleteWarningTitle: "Диққат",
      deleteWarningText: "Сиз аккаунтни бутунлай ўчирмоқчимисиз? Агар бундай қилсангиз, барча маълумотларингизни қайта тиклаб бўлмайди.",
      cancel: "Бекор қилиш",
      confirm: "Розиман",
      subscriptionTitle: "Обуна танланг",
      plan1w: "1 ҳафталик",
      plan2w: "2 ҳафталик",
      plan1m: "1 ойлик",
      price1w: "14 000 сўм",
      price2w: "28 000 сўм",
      price1m: "45 000 сўм",
      confirmPurchase: "Розиман",
      passwordChanged: "Парол муваффақиятли алмаштирилди",
      passwordChangeFailed: "Парол алмаштирилмади",
      currentPasswordRequired: "Эски паролни киритинг",
      newPasswordMin: "Янги парол камида 6 та белгидан иборат бўлсин",
      passwordMismatch: "Янги пароллар мос эмас",
      accountDeleted: "Аккаунт ўчирилди",
      accountDeleteFailed: "Аккаунт ўчирилмади",
      subscriptionPurchased: "Обуна сотиб олинди",
      currentPassword: "Эски парол",
      newPassword: "Янги парол",
      confirmPassword: "Янги паролни тасдиқлаш",
      showPassword: "Кўрсатиш",
      hidePassword: "Яшириш"
    },
    publicRunner: {
      unanswered: "Жавоблар: {answered}/{total}",
      restart: "Қайта бошлаш",
      finish: "Якунлаш",
      resultTitle: "Натижа",
      correctLabel: "Тўғри",
      correctAnswers: "Тўғри жавоблар",
      emptySlot: "Бу слот ҳали тўлдирилмаган",
      emptyQuestion: "Бу савол ҳали тўлдирилмаган.",
      finishButton: "Ёпиш"
    },
    public: {
      registerCtaTitle: "Ҳаммаси бир жойда — бепул бошланг",
      registerCtaText: "Барча билетлар, мавзулар ва имтиҳон режими билан тўлиқ машқ қилиш учун рўйхатдан ўтинг.",
      registerCtaButton: "Рўйхатдан ўтиш",
      correctAnswer: "Тўғри жавоб",
      explanation: "Изоҳ"
    }
  },
  ru: {
    common: {
      back: "Назад",
      next: "Далее",
      close: "Закрыть",
      save: "Сохранить",
      loading: "Загрузка...",
      selectLanguage: "Выберите язык",
      language: "Язык",
      search: "Поиск",
      retry: "Повторить",
      noData: "Нет данных",
      internetRequired: "Нет интернета",
      error: "Ошибка"
    },
    nav: {
      login: "Войти",
      profile: "Профиль",
      adminPanel: "Админ панель",
      subscription: "Подписка",
      buySubscription: "Купить подписку"
    },
    footer: {
      privacy: "Политика конфиденциальности",
      tickets: "Билеты",
      topics: "Темы"
    },
    social: {
      instagram: "Instagram",
      telegram: "Telegram"
    },
    auth: {
      brand: "Topshirdi",
      heroTitle: "Готовы ли вы к вождению?",
      heroText: "Проверьте теоретические знания и подготовьтесь к экзамену.",
      enterTests: "Войти в тесты",
      registerTitle: "Регистрация",
      loginTitle: "Войти",
      phone: "Номер телефона",
      password: "Пароль",
      confirmPassword: "Подтвердите пароль",
      forgotPassword: "Забыли пароль?",
      registerSuccess: "Вы зарегистрированы. Теперь войдите в систему.",
      loginSuccess: "Вход выполнен",
      loginFailed: "Не удалось войти",
      registerFailed: "Не удалось зарегистрироваться",
      loginButton: "Войти",
      registerButton: "Регистрация",
      alreadyRegistered: "Этот номер уже зарегистрирован, пожалуйста, войдите в систему",
      phoneFormatInvalid: "Неверный формат номера телефона",
      passwordTooShort: "Создайте пароль минимум из 6 символов",
      passwordRequired: "Введите пароль",
      forgotTitle: "Восстановление пароля",
      forgotText: "Если вы забыли пароль, свяжитесь с администратором через Telegram. Администратор выдаст вам временный пароль.",
      forgotTelegram: "Написать админу в Telegram",
      forgotNoteTitle: "Примечание",
      forgotNoteText: "После получения временного пароля сразу смените его.",
      registerAgreementPrefix: "Регистрируясь, вы соглашаетесь с ",
      registerAgreementSuffix: ".",
      orTelegram: "или через Telegram",
      telegramLogin: "Войти через Telegram",
      telegramWaiting: "Подтвердите в Telegram...",
      telegramHint: "Откройте бота в Telegram, нажмите «Start», затем «Войти». Сайт войдёт автоматически.",
      telegramOpen: "Открыть Telegram",
      telegramCancel: "Отмена",
      telegramFailed: "Не удалось войти через Telegram",
      loginRegisterHint: "Перед входом нужно зарегистрироваться."
    },
    roadSigns: {
      title: "Дорожные знаки",
      search: "Введите название или номер знака...",
      all: "Все",
      empty: "Ничего не найдено",
      loading: "Загрузка...",
      count: "Знаков: {n}",
      prev: "Предыдущий",
      next: "Следующий",
      close: "Закрыть",
      noImage: "Нет изображения",
      noData: "Знаки пока не добавлены"
    },
    home: {
      hero: "Получить права теперь легко вместе с нами!",
      topicsTitle: "Тесты по темам",
      topicsDesc: "Изучайте знаки и правила по разделам.",
      ticketsTitle: "Тесты по билетам",
      ticketsDesc: "Практикуйтесь в формате официальных билетов.",
      videosTitle: "Видео уроки",
      videosDesc: "Тематические видеоуроки.",
      roadSignsTitle: "Дорожные знаки",
      roadSignsDesc: "Все знаки с изображением, номером и названием.",
      marathonTitle: "Режим марафона",
      marathonDesc: "Непрерывные вопросы: повышайте скорость и точность.",
      customTitle: "Рандом",
      customDesc: "Выберите количество вопросов: вопросы каждый раз выпадают случайно.",
      mistakesTitle: "Мои ошибки",
      mistakesDesc: "Посмотрите вопросы, в которых были ошибки.",
      answersTitle: "Ответы ко всем тестам",
      answersDesc: "Смотрите правильные ответы с пояснениями.",
      examTitle: "Сдать экзамен",
      examDesc: "Пройдите проверку как на настоящем экзамене.",
      startTests: "Войти в тесты",
      menuSoon: "Скоро",
      menuSoonTitle: "Пока демо-страница",
      demoLabel: "Демо",
      comingSoonText: "Этот раздел будет заполнен позже."
    },
    topics: {
      title: "Выберите тему",
      subtitle: "Нажмите на карточку, чтобы открыть отдельную страницу темы.",
      loading: "Загрузка тем...",
      empty: "Пока нет доступных тем.",
      back: "Назад"
    },
    topicDetail: {
      lockedTitle: "Эта тема закрыта",
      lockedText: "Эта тема доступна только зарегистрированным пользователям. Первая тема открыта бесплатно.",
      progressReset: "Начать заново",
      finish: "Завершить",
      finishTitle: "Результат",
      rightAnswer: "Правильный ответ",
      explanation: "Пояснение",
      noQuestions: "В этой теме не найдено вопросов."
    },
    tickets: {
      title: "Тесты по билетам",
      lockedTitle: "Этот билет закрыт",
      lockedText: "Этот билет доступен только зарегистрированным пользователям. Первые билеты открыты бесплатно.",
      loading: "Загрузка билетов...",
      empty: "Пока нет билетов.",
      lastResult: "Последний: {correct} верно, {wrong} ошибок",
      clear: "Очистить",
      clearAll: "Очистить всё",
      clearAllConfirm: "Удалить последние результаты по всем билетам?"
    },
    custom: {
      title: "Рандом",
      subtitle: "Вопросы каждый раз случайно выбираются из билетов.",
      loading: "Загрузка тестов...",
      empty: "Тесты не найдены"
    },
    mistakes: {
      title: "Мои ошибки",
      subtitle: "Смотрите вопросы с ошибками отдельно и тренируйтесь.",
      loading: "Загрузка ошибок...",
      empty: "Пока ошибок нет",
      listTab: "Список",
      practiceTab: "Практика",
      clear: "Очистить",
      kindTicket: "Билет",
      kindTopic: "Тема",
      kindCustom: "Custom",
      kindQuestion: "Вопрос",
      correctAnswer: "Правильный ответ",
      wrongAnswer: "Неправильный ответ"
    },
    answers: {
      title: "Ответы ко всем тестам",
      subtitle: "Ответы показываются только из банка билетов.",
      search: "Поиск",
      filter: "Фильтр",
      placeholder: "Ищите по вопросу, пояснению или ответу",
      all: "Все",
      withImage: "С изображением",
      withoutImage: "Без изображения",
      questionLabel: "Вопрос {count}",
      total: "{count} вопросов",
      loaded: "{count} загружено",
      continue: "Продолжается",
      allDone: "Все",
      empty: "Ничего не найдено",
      loading: "Загрузка вопросов...",
      noItems: "По выбранному фильтру вопросов нет.",
      loadMore: "Загрузить ещё"
    },
    marathon: {
      title: "Режим марафона",
      loading: "Загрузка марафона...",
      empty: "Пока вопросы не найдены.",
      back: "Назад",
      restart: "Начать заново",
      finish: "Завершить",
      answerCount: "Ответы: {answered}/{total}",
      resultTitle: "Результат",
      correctLabel: "Верно"
    },
    exam: {
      title: "Сдать экзамен",
      loading: "Загрузка данных экзамена...",
      empty: "Данные экзамена не найдены",
      finished: "Экзамен завершён. Чтобы начать заново, нажмите кнопку \"Начать заново\".",
      restart: "Начать заново",
      finish: "Завершить",
      resultTitle: "Результат",
      correctLabel: "Верно",
      summary: "{score} верных · {total} вопросов"
    },
    videos: {
      title: "Видео уроки",
      loading: "Загрузка видеоуроков...",
      empty: "Пока нет видеоуроков",
      retry: "Повторить",
      back: "Назад",
      playerLoading: "Видео загружается...",
      premium: "Премиум",
      adminTitle: "Загрузка видео Bunny Stream",
      adminDesc: "Достаточно выбрать тему и загрузить видеофайл. Заголовок тоже подставляется из темы автоматически.",
      chooseTopic: "Выберите урок / тему",
      chooseFile: "Выберите видеофайл",
      newVideo: "Новое видео",
      selectedFile: "Выбранный файл",
      open: "Открыто",
      delete: "Удалить",
      noVideos: "Пока нет видеоуроков",
      playbackMissing: "Playback URL пока не готов",
      itemFallbackDesc: "Видеоурок"
    },
    settings: {
      title: "Настройки теста",
      subtitle: "Настройте вид теста под себя.",
      shuffleTitle: "Перемешивать вопросы",
      shuffleDesc: "Порядок вопросов каждый раз будет другим.",
      autoNextTitle: "Автопереход",
      autoNextDesc: "После ответа переходить к следующему вопросу.",
      confirmTwiceTitle: "Подтверждение двойным нажатием",
      confirmTwiceDesc: "Первое нажатие выделяет вариант жёлтым, второе — подтверждает ответ."
    },
    progress: {
      correct: "{count} верных",
      wrong: "{count} неверных",
      unanswered: "{count} без ответа",
      questionCounter: "{current}/{total} вопрос",
      title: "Прогресс",
      empty: "Пока нет результата"
    },
    celebrate: {
      title: "Поздравляем! 🎉",
      ticketText: "Вы решили билет на отлично!",
      examText: "Вы сдали экзамен!"
    },
    profile: {
      title: "Профиль",
      subtitle: "Ваши данные личного кабинета",
      active: "Активный профиль",
      member: "Участник",
      phone: "Телефон",
      phoneMissing: "Телефон не указан",
      defaultName: "Йулчивой",
      nameLabel: "Ваше имя",
      saveName: "Сохранить",
      nameSaved: "Имя сохранено",
      nameSaveFailed: "Не удалось сохранить имя",
      changePassword: "Сменить пароль",
      logout: "Выйти",
      deleteAccount: "Удалить аккаунт",
      deleteTitle: "Удаление аккаунта",
      deleteWarningTitle: "Внимание",
      deleteWarningText: "Вы действительно хотите удалить аккаунт? После этого все данные восстановить нельзя.",
      cancel: "Отмена",
      confirm: "Подтверждаю",
      subscriptionTitle: "Выберите подписку",
      plan1w: "1 неделя",
      plan2w: "2 недели",
      plan1m: "1 месяц",
      price1w: "14 000 сум",
      price2w: "28 000 сум",
      price1m: "45 000 сум",
      confirmPurchase: "Подтверждаю",
      passwordChanged: "Пароль успешно изменён",
      passwordChangeFailed: "Пароль не изменён",
      currentPasswordRequired: "Введите старый пароль",
      newPasswordMin: "Новый пароль должен содержать минимум 6 символов",
      passwordMismatch: "Новые пароли не совпадают",
      accountDeleted: "Аккаунт удалён",
      accountDeleteFailed: "Аккаунт не удалён",
      subscriptionPurchased: "Подписка куплена",
      currentPassword: "Старый пароль",
      newPassword: "Новый пароль",
      confirmPassword: "Подтверждение нового пароля",
      showPassword: "Показать",
      hidePassword: "Скрыть"
    },
    publicRunner: {
      unanswered: "Ответы: {answered}/{total}",
      restart: "Начать заново",
      finish: "Завершить",
      resultTitle: "Результат",
      correctLabel: "Верно",
      correctAnswers: "Верные ответы",
      emptySlot: "Этот слот ещё не заполнен",
      emptyQuestion: "Этот вопрос ещё не заполнен.",
      finishButton: "Закрыть"
    },
    public: {
      registerCtaTitle: "Всё в одном месте — начните бесплатно",
      registerCtaText: "Зарегистрируйтесь, чтобы полноценно тренироваться по билетам, темам и экзамену.",
      registerCtaButton: "Регистрация",
      correctAnswer: "Правильный ответ",
      explanation: "Пояснение"
    }
  }
};

export function normalizeLanguageCode(value: string | null | undefined, fallback: LanguageCode = DEFAULT_LANGUAGE): LanguageCode {
  const raw = String(value || "").trim().toLowerCase().replace(/-/g, "_");
  if (!raw) return fallback;
  if (SUPPORTED_LANGUAGES.includes(raw as LanguageCode)) return raw as LanguageCode;
  return fallback;
}

export function getTranslation(language: string | null | undefined, key: string, vars?: Record<string, string | number>): string {
  const lang = normalizeLanguageCode(language, DEFAULT_LANGUAGE);
  const value = key.split(".").reduce<any>((acc, part) => (acc && typeof acc === "object" ? acc[part] : undefined), translations[lang]);
  const fallbackValue = key.split(".").reduce<any>((acc, part) => (acc && typeof acc === "object" ? acc[part] : undefined), translations[DEFAULT_LANGUAGE]);
  const text = String(value ?? fallbackValue ?? key);
  if (!vars) return text;
  return Object.entries(vars).reduce((acc, [name, replacement]) => acc.replaceAll(`{${name}}`, String(replacement)), text);
}

export function appendLanguageQuery(path: string, language?: string | null) {
  const lang = normalizeLanguageCode(language, DEFAULT_LANGUAGE);
  const [base, query = ""] = String(path || "").split("?");
  const params = new URLSearchParams(query);
  params.set("lang", lang);
  const suffix = params.toString();
  return suffix ? `${base}?${suffix}` : base;
}

export function getBrowserLanguage(): LanguageCode {
  if (typeof window === "undefined") return DEFAULT_LANGUAGE;
  const cookie = document.cookie
    .split(";")
    .map((item) => item.trim())
    .find((item) => item.startsWith(`${LANGUAGE_COOKIE}=`))
    ?.split("=")
    .slice(1)
    .join("=");
  const stored = window.localStorage.getItem(LANGUAGE_STORAGE_KEY);
  return normalizeLanguageCode(cookie || stored || document.documentElement.lang || DEFAULT_LANGUAGE, DEFAULT_LANGUAGE);
}

export function setBrowserLanguage(language: string) {
  const next = normalizeLanguageCode(language, DEFAULT_LANGUAGE);
  if (typeof window === "undefined") return next;
  window.localStorage.setItem(LANGUAGE_STORAGE_KEY, next);
  document.cookie = `${LANGUAGE_COOKIE}=${next}; path=/; max-age=31536000; samesite=lax`;
  document.documentElement.lang = next.replace("_", "-");
  return next;
}

export function getLanguageOption(language: string | null | undefined) {
  return LANGUAGE_OPTIONS.find((option) => option.code === normalizeLanguageCode(language, DEFAULT_LANGUAGE)) || LANGUAGE_OPTIONS[0];
}
