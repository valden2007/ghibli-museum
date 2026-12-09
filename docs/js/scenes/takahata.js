import { getLang } from '../i18n.js';

const HALLS = new Set([
  'grave-fireflies', 'only-yesterday', 'pom-poko', 'yamadas', 'kaguya',
  'ocean-waves', 'whisper-of-the-heart', 'the-cat-returns', 'tales-from-earthsea',
  'arrietty', 'poppy-hill', 'the-red-turtle', 'marnie', 'earwig'
]);

// Captions follow the actual official stills, not the older trailer frames.
const STILL_CAPTIONS = {
  'grave-fireflies': ['Сайта и Сэцуко', 'Светлячки'],
  'only-yesterday': ['Школа', '1966'],
  'pom-poko': ['Тануки', 'Отряд'],
  yamadas: ['Поездка', 'Лодка'],
  kaguya: ['Старик', 'Кагуя'],
  'ocean-waves': ['Станция', 'Мост', 'Класс'],
  'whisper-of-the-heart': ['Сэйдзи', 'Сидзуку', 'Вдвоём'],
  'the-cat-returns': ['Хару', 'Кот', 'Карта'],
  'tales-from-earthsea': ['Дворец', 'Дракон', 'Город'],
  arrietty: ['Сад', 'Дом', 'Ариэтти'],
  'poppy-hill': ['Уми', 'Флаг', 'Дом'],
  'the-red-turtle': ['Лес', 'Утёс', 'Закат'],
  marnie: ['Вокзал', 'Комната', 'Залив'],
  earwig: ['Ая', 'Магия', 'Белла']
};

// The hall shows only a teaser; the complete roster lives in character.html.
const TEASER = {
  'grave-fireflies': {
    ids: ['seita', 'setsuko', 'aunt'],
    lead: {
      ru: 'Трое, вокруг которых держится дом: брат, сестра и тётя, у которой заканчивается терпение.',
      en: 'Three people around one house: a brother, a sister and an aunt whose patience is running out.'
    },
    more: { ru: 'Все персонажи →', en: 'All characters →' }
  },
  'only-yesterday': {
    ids: ['taeko', 'toshio', 'young-taeko'],
    lead: {
      ru: 'Взрослая Таэко, её детство и фермер, рядом с которым можно не торопиться.',
      en: 'Adult Taeko, her childhood and the farmer next to whom she does not have to hurry.'
    },
    more: { ru: 'Все персонажи →', en: 'All characters →' }
  },
  'pom-poko': {
    ids: ['shoukichi', 'ogin', 'gonta'],
    lead: {
      ru: 'Трое тануки, которые по-разному пытаются спасти лес.',
      en: 'Three tanuki trying to save the forest in very different ways.'
    },
    more: { ru: 'Все персонажи →', en: 'All characters →' }
  },
  yamadas: {
    ids: ['takashi', 'matsuko', 'shige'],
    lead: {
      ru: 'Отец, мать и бабушка — три опоры одного дома.',
      en: 'Father, mother and grandmother — three supports of one home.'
    },
    more: { ru: 'Все персонажи →', en: 'All characters →' }
  },
  kaguya: {
    ids: ['kaguya', 'sutemaru', 'sanuki'],
    lead: {
      ru: 'Кагуя, друг детства и приёмный отец — три взгляда на одну судьбу.',
      en: 'Kaguya, her childhood friend and her adoptive father — three views of one fate.'
    },
    more: { ru: 'Все персонажи →', en: 'All characters →' }
  }
};

const COPY = {
  'grave-fireflies': {
    ru: {
      kicker: 'Артефакт · банка',
      title: 'Светлячки в банке',
      lede: 'Свет не заменяет дом, но пока он горит, дети не одни.',
      mark: '螢',
      heroKicker: 'пепел · светлячки · память',
      heroCta: 'Войти в зал ↓',
      toggle: 'Зажечь светлячков',
      toggleOn: 'Погасить',
      frames: [
        { file: 'img/scenes/grave-fireflies/still-1.webp', alt: 'Сайта и Сэцуко', caption: 'Сайта и Сэцуко' },
        { file: 'img/scenes/grave-fireflies/still-2.webp', alt: 'Светлячки в темноте', caption: 'Светлячки' }
      ],
      notes: [
        'В банке — несколько огоньков. Завтра их не будет.',
        'Темнота возвращается, но дети всё ещё вместе.'
      ]
    },
    en: {
      kicker: 'Artifact · jar',
      title: 'Fireflies in a jar',
      lede: 'Light does not replace a home, but while it burns the children are not alone.',
      mark: '螢',
      heroKicker: 'ash · fireflies · memory',
      heroCta: 'Enter the hall ↓',
      toggle: 'Light the fireflies',
      toggleOn: 'Put them out',
      frames: [
        { file: 'img/scenes/grave-fireflies/still-1.webp', alt: 'Seita and Setsuko', caption: 'Seita and Setsuko' },
        { file: 'img/scenes/grave-fireflies/still-2.webp', alt: 'Fireflies in the dark', caption: 'Fireflies' }
      ],
      notes: [
        'A few lights in a jar. Tomorrow they will be gone.',
        'The dark returns, but the children are still together.'
      ]
    }
  },
  'only-yesterday': {
    ru: {
      kicker: 'Артефакт · катушка',
      title: 'Катушка памяти',
      lede: 'Один кадр — 1982, другой — 1966. Нажми, чтобы перевернуть.',
      mark: '1966',
      heroKicker: 'поезд · поле · пятый класс',
      heroCta: 'Войти в зал ↓',
      toggle: 'Перевернуть катушку',
      toggleOn: 'Вернуться в 1982',
      frames: [
        { file: 'img/scenes/only-yesterday/still-1.webp', alt: 'Таэко в деревне', caption: '1982 · деревня' },
        { file: 'img/scenes/only-yesterday/still-2.webp', alt: 'Школьные подруги', caption: '1966 · пятый класс' }
      ],
      notes: [
        'Взрослая Таэко смотрит на поле и не знает, что делать с памятью.',
        'Девочка из 1966-го всё ещё ждёт, что её услышат.'
      ]
    },
    en: {
      kicker: 'Artifact · reel',
      title: 'Memory reel',
      lede: 'One frame is 1982, the other is 1966. Press to turn the reel.',
      mark: '1966',
      heroKicker: 'train · field · fifth grade',
      heroCta: 'Enter the hall ↓',
      toggle: 'Turn the reel',
      toggleOn: 'Back to 1982',
      frames: [
        { file: 'img/scenes/only-yesterday/still-1.webp', alt: 'Taeko in the country', caption: '1982 · the country' },
        { file: 'img/scenes/only-yesterday/still-2.webp', alt: 'School friends', caption: '1966 · fifth grade' }
      ],
      notes: [
        'Adult Taeko looks at the field and does not know what to do with memory.',
        'The girl from 1966 is still waiting to be heard.'
      ]
    }
  },
  'pom-poko': {
    ru: {
      kicker: 'Артефакт · печать',
      title: 'Превращение',
      lede: 'Лес смотрит на город. Нажми на печать, чтобы увидеть, во что он превращается.',
      mark: '狸',
      heroKicker: 'лес · тануки · праздник',
      heroCta: 'Войти в зал ↓',
      toggle: 'Превратить',
      toggleOn: 'Вернуть лес',
      frames: [
        { file: 'img/scenes/pom-poko/still-1.webp', alt: 'Тануки в лесу', caption: 'Тануки в лесу' },
        { file: 'img/scenes/pom-poko/still-2.webp', alt: 'Тануки в траве', caption: 'Взгляд снизу' }
      ],
      notes: [
        'Лес ещё умеет быть собой. Пока.',
        'Чем ближе город, тем чаще приходится быть кем-то другим.'
      ]
    },
    en: {
      kicker: 'Artifact · seal',
      title: 'Transformation',
      lede: 'The forest looks at the city. Press the seal to see what it turns into.',
      mark: '狸',
      heroKicker: 'forest · tanuki · festival',
      heroCta: 'Enter the hall ↓',
      toggle: 'Transform',
      toggleOn: 'Bring the forest back',
      frames: [
        { file: 'img/scenes/pom-poko/still-1.webp', alt: 'Tanuki in the forest', caption: 'Tanuki in the forest' },
        { file: 'img/scenes/pom-poko/still-2.webp', alt: 'Tanuki in the grass', caption: 'A view from below' }
      ],
      notes: [
        'The forest can still be itself. For now.',
        'The closer the city, the more often you have to be someone else.'
      ]
    }
  },
  yamadas: {
    ru: {
      kicker: 'Артефакт · четыре панели',
      title: 'Четыре панели',
      lede: 'Одна семья, четыре кадра. Нажми, чтобы листать.',
      mark: '山田',
      heroKicker: 'дом · быт · тишина',
      heroCta: 'Войти в зал ↓',
      toggle: 'Следующая панель',
      toggleOn: 'Следующая панель',
      frames: [
        { file: 'img/scenes/yamadas/still-1.webp', alt: 'Семья Ямада', caption: 'Утро' },
        { file: 'img/scenes/yamadas/still-2.webp', alt: 'Бабушка и семья', caption: 'Дом' },
        { file: 'img/scenes/yamadas/hero.webp', alt: 'Семья Ямада вместе', caption: 'Все вместе' },
        { file: 'img/films-covers/yamadas.webp', alt: 'Постер «Мои соседи Ямада»', caption: 'Афиша' }
      ],
      notes: [
        'Утро начинается с того, что кто-то забыл купить молоко.',
        'Дом держится не на порядке, а на привычке возвращаться.',
        'Все вместе — уже сюжет.',
        'Четыре панели, одна жизнь.'
      ]
    },
    en: {
      kicker: 'Artifact · four panels',
      title: 'Four panels',
      lede: 'One family, four frames. Press to turn the page.',
      mark: '山田',
      heroKicker: 'home · daily life · quiet',
      heroCta: 'Enter the hall ↓',
      toggle: 'Next panel',
      toggleOn: 'Next panel',
      frames: [
        { file: 'img/scenes/yamadas/still-1.webp', alt: 'The Yamada family', caption: 'Morning' },
        { file: 'img/scenes/yamadas/still-2.webp', alt: 'Grandmother and family', caption: 'Home' },
        { file: 'img/scenes/yamadas/hero.webp', alt: 'The Yamada family together', caption: 'Together' },
        { file: 'img/films-covers/yamadas.webp', alt: 'My Neighbors the Yamadas poster', caption: 'The bill' }
      ],
      notes: [
        'Morning begins with someone forgetting to buy milk.',
        'A home is held together not by order but by the habit of returning.',
        'Together is already a plot.',
        'Four panels, one life.'
      ]
    }
  },
  kaguya: {
    ru: {
      kicker: 'Артефакт · печать луны',
      title: 'Луна и бамбук',
      lede: 'Земля и луна в одном кадре. Нажми на печать, чтобы сменить свет.',
      mark: '竹',
      heroKicker: 'бамбук · двор · луна',
      heroCta: 'Войти в зал ↓',
      toggle: 'Позвать луну',
      toggleOn: 'Вернуться на землю',
      frames: [
        { file: 'img/scenes/kaguya/still-2.webp', alt: 'Праздник под цветами', caption: 'Земля' },
        { file: 'img/scenes/kaguya/still-3.webp', alt: 'Кагуя и луна', caption: 'Луна' }
      ],
      notes: [
        'Земля пахнет травой и обещает остаться.',
        'Луна не спрашивает, хочет ли она возвращаться.'
      ]
    },
    en: {
      kicker: 'Artifact · moon seal',
      title: 'Moon and bamboo',
      lede: 'Earth and moon in one frame. Press the seal to change the light.',
      mark: '竹',
      heroKicker: 'bamboo · court · moon',
      heroCta: 'Enter the hall ↓',
      toggle: 'Call the moon',
      toggleOn: 'Return to earth',
      frames: [
        { file: 'img/scenes/kaguya/still-2.webp', alt: 'A festival under blossoms', caption: 'Earth' },
        { file: 'img/scenes/kaguya/still-3.webp', alt: 'Kaguya and the moon', caption: 'Moon' }
      ],
      notes: [
        'Earth smells of grass and promises to stay.',
        'The moon does not ask whether she wants to return.'
      ]
    }
  },
  'ocean-waves': {
    ru: {
      kicker: 'Артефакт · фотография',
      title: 'Море и год',
      lede: 'Один кадр — школа, другой — море. Нажми, чтобы перевернуть лето.',
      mark: '海',
      heroKicker: 'море · школа · память',
      heroCta: 'Войти в зал ↓',
      toggle: 'Перевернуть фотографию',
      toggleOn: 'Вернуться к школе',
      frames: [
        { file: 'img/scenes/ocean-waves/still-1.webp', alt: 'Школьный двор у моря', caption: 'Школа' },
        { file: 'img/scenes/ocean-waves/still-2.webp', alt: 'Море в Коти', caption: 'Море' },
        { file: 'img/scenes/ocean-waves/still-3.webp', alt: 'Поезд в Токио', caption: 'Токио' }
      ],
      notes: [
        'Лето пахнет солью и школьным мелом.',
        'Море не объясняет, почему всё изменилось.',
        'В Токио те же люди кажутся другими.'
      ]
    },
    en: {
      kicker: 'Artifact · photograph',
      title: 'The sea and the year',
      lede: 'One frame is school, the other is the sea. Press to turn the summer over.',
      mark: '海',
      heroKicker: 'sea · school · memory',
      heroCta: 'Enter the hall ↓',
      toggle: 'Turn the photograph',
      toggleOn: 'Back to school',
      frames: [
        { file: 'img/scenes/ocean-waves/still-1.webp', alt: 'Schoolyard by the sea', caption: 'School' },
        { file: 'img/scenes/ocean-waves/still-2.webp', alt: 'The sea at Kochi', caption: 'The sea' },
        { file: 'img/scenes/ocean-waves/still-3.webp', alt: 'Train to Tokyo', caption: 'Tokyo' }
      ],
      notes: [
        'Summer smells of salt and school chalk.',
        'The sea does not explain why everything changed.',
        'In Tokyo the same people seem different.'
      ]
    }
  },
  'whisper-of-the-heart': {
    ru: {
      kicker: 'Артефакт · библиотечная карточка',
      title: 'Карточка читателя',
      lede: 'Имя на карточке повторяется. Нажми, чтобы найти того, кто читал до тебя.',
      mark: '本',
      heroKicker: 'книги · скрипка · первый шаг',
      heroCta: 'Войти в зал ↓',
      toggle: 'Перевернуть карточку',
      toggleOn: 'Вернуться к полке',
      frames: [
        { file: 'img/scenes/whisper-of-the-heart/still-1.webp', alt: 'Библиотека и книги', caption: 'Библиотека' },
        { file: 'img/scenes/whisper-of-the-heart/still-2.webp', alt: 'Улицы Токио', caption: 'Токио' },
        { file: 'img/scenes/whisper-of-the-heart/still-3.webp', alt: 'Мастерская скрипки', caption: 'Мастерская' }
      ],
      notes: [
        'Книги хранят имена тех, кто читал до тебя.',
        'Город шумит, но внутри библиотеки тихо.',
        'Первая работа всегда кажется недостаточно хорошей.'
      ]
    },
    en: {
      kicker: 'Artifact · library card',
      title: 'Reader’s card',
      lede: 'The same name keeps appearing. Press to find who read before you.',
      mark: '本',
      heroKicker: 'books · violin · first step',
      heroCta: 'Enter the hall ↓',
      toggle: 'Turn the card',
      toggleOn: 'Back to the shelf',
      frames: [
        { file: 'img/scenes/whisper-of-the-heart/still-1.webp', alt: 'Library and books', caption: 'Library' },
        { file: 'img/scenes/whisper-of-the-heart/still-2.webp', alt: 'Tokyo streets', caption: 'Tokyo' },
        { file: 'img/scenes/whisper-of-the-heart/still-3.webp', alt: 'Violin workshop', caption: 'Workshop' }
      ],
      notes: [
        'Books keep the names of those who read before you.',
        'The city is loud, but the library is quiet inside.',
        'The first work always feels not good enough.'
      ]
    }
  },
  'the-cat-returns': {
    ru: {
      kicker: 'Артефакт · кошачья печать',
      title: 'Дверь в королевство',
      lede: 'Обычная улица ведёт во дворец. Нажми на печать, чтобы открыть дверь.',
      mark: '猫',
      heroKicker: 'коты · двор · вера в себя',
      heroCta: 'Войти в зал ↓',
      toggle: 'Открыть дверь',
      toggleOn: 'Вернуться на улицу',
      frames: [
        { file: 'img/scenes/the-cat-returns/still-1.webp', alt: 'Улица и кот', caption: 'Улица' },
        { file: 'img/scenes/the-cat-returns/still-2.webp', alt: 'Кошачье королевство', caption: 'Королевство' },
        { file: 'img/scenes/the-cat-returns/still-3.webp', alt: 'Барон и Хару', caption: 'Барон' }
      ],
      notes: [
        'Обычная улица может оказаться порталом.',
        'Двор живёт по правилам, которые никто не объяснял.',
        'Иногда достаточно сказать, что ты не согласна.'
      ]
    },
    en: {
      kicker: 'Artifact · cat seal',
      title: 'The door to the kingdom',
      lede: 'An ordinary street leads to a palace. Press the seal to open the door.',
      mark: '猫',
      heroKicker: 'cats · court · self-belief',
      heroCta: 'Enter the hall ↓',
      toggle: 'Open the door',
      toggleOn: 'Back to the street',
      frames: [
        { file: 'img/scenes/the-cat-returns/still-1.webp', alt: 'Street and cat', caption: 'Street' },
        { file: 'img/scenes/the-cat-returns/still-2.webp', alt: 'The Cat Kingdom', caption: 'Kingdom' },
        { file: 'img/scenes/the-cat-returns/still-3.webp', alt: 'The Baron and Haru', caption: 'The Baron' }
      ],
      notes: [
        'An ordinary street can be a portal.',
        'The court lives by rules no one explained.',
        'Sometimes it is enough to say you disagree.'
      ]
    }
  },
  'tales-from-earthsea': {
    ru: {
      kicker: 'Артефакт · драконья тень',
      title: 'Тень дракона',
      lede: 'Небо темнеет, когда равновесие нарушено. Нажми, чтобы увидеть тень.',
      mark: '龍',
      heroKicker: 'драконы · море · смерть',
      heroCta: 'Войти в зал ↓',
      toggle: 'Вызвать тень',
      toggleOn: 'Вернуть свет',
      frames: [
        { file: 'img/scenes/tales-from-earthsea/still-1.webp', alt: 'Море и острова', caption: 'Море' },
        { file: 'img/scenes/tales-from-earthsea/still-2.webp', alt: 'Дракон в небе', caption: 'Дракон' },
        { file: 'img/scenes/tales-from-earthsea/still-3.webp', alt: 'Аррен и Ястреб', caption: 'Путь' }
      ],
      notes: [
        'Мир держится на равновесии, которого никто не видит.',
        'Дракон — не армия, а знак болезни мира.',
        'Смерть делает жизнь ценной, а не бессмысленной.'
      ]
    },
    en: {
      kicker: 'Artifact · dragon shadow',
      title: 'The dragon’s shadow',
      lede: 'The sky darkens when the balance breaks. Press to see the shadow.',
      mark: '龍',
      heroKicker: 'dragons · sea · death',
      heroCta: 'Enter the hall ↓',
      toggle: 'Call the shadow',
      toggleOn: 'Bring back the light',
      frames: [
        { file: 'img/scenes/tales-from-earthsea/still-1.webp', alt: 'Sea and islands', caption: 'Sea' },
        { file: 'img/scenes/tales-from-earthsea/still-2.webp', alt: 'Dragon in the sky', caption: 'Dragon' },
        { file: 'img/scenes/tales-from-earthsea/still-3.webp', alt: 'Arren and Sparrowhawk', caption: 'The road' }
      ],
      notes: [
        'The world rests on a balance no one can see.',
        'The dragon is not an army but a sign of the world’s illness.',
        'Death makes life valuable, not meaningless.'
      ]
    }
  },
  arrietty: {
    ru: {
      kicker: 'Артефакт · булавка',
      title: 'Маленькая дверь',
      lede: 'Для лилипута булавка — целый мост. Нажми, чтобы заглянуть под пол.',
      mark: '小',
      heroKicker: 'дом · сад · маленький мир',
      heroCta: 'Войти в зал ↓',
      toggle: 'Открыть дверь',
      toggleOn: 'Вернуться в сад',
      frames: [
        { file: 'img/scenes/arrietty/still-1.webp', alt: 'Ариэтти в саду', caption: 'Сад' },
        { file: 'img/scenes/arrietty/still-2.webp', alt: 'Дом и лилипуты', caption: 'Дом' },
        { file: 'img/scenes/arrietty/still-3.webp', alt: 'Шон и Ариэтти', caption: 'Дружба' }
      ],
      notes: [
        'Капля воды здесь больше озера.',
        'Дом людей — целая страна, если смотреть снизу.',
        'Забота без уважения тоже может быть опасной.'
      ]
    },
    en: {
      kicker: 'Artifact · pin',
      title: 'The small door',
      lede: 'To a borrower a pin is a bridge. Press to look under the floor.',
      mark: '小',
      heroKicker: 'house · garden · small world',
      heroCta: 'Enter the hall ↓',
      toggle: 'Open the door',
      toggleOn: 'Back to the garden',
      frames: [
        { file: 'img/scenes/arrietty/still-1.webp', alt: 'Arrietty in the garden', caption: 'Garden' },
        { file: 'img/scenes/arrietty/still-2.webp', alt: 'House and borrowers', caption: 'House' },
        { file: 'img/scenes/arrietty/still-3.webp', alt: 'Shawn and Arrietty', caption: 'Friendship' }
      ],
      notes: [
        'A drop of water is bigger than a lake here.',
        'A human house is a whole country seen from below.',
        'Care without respect can be dangerous too.'
      ]
    }
  },
  'poppy-hill': {
    ru: {
      kicker: 'Артефакт · сигнальные флаги',
      title: 'Флаги в гавани',
      lede: 'Флаги поднимаются каждое утро. Нажми, чтобы ответить на сигнал.',
      mark: '港',
      heroKicker: 'гавань · школа · память',
      heroCta: 'Войти в зал ↓',
      toggle: 'Поднять флаги',
      toggleOn: 'Опустить флаги',
      frames: [
        { file: 'img/scenes/poppy-hill/still-1.webp', alt: 'Гавань Иокогамы', caption: 'Гавань' },
        { file: 'img/scenes/poppy-hill/still-2.webp', alt: 'Школьный клуб', caption: 'Клуб' },
        { file: 'img/scenes/poppy-hill/still-3.webp', alt: 'Уми и Сюн', caption: 'Уми и Сюн' }
      ],
      notes: [
        'Флаги говорят то, что не решаются сказать люди.',
        'Старый дом помнит больше, чем школа.',
        'Прошлое не приговор, если назвать его вслух.'
      ]
    },
    en: {
      kicker: 'Artifact · signal flags',
      title: 'Flags in the harbour',
      lede: 'The flags go up every morning. Press to answer the signal.',
      mark: '港',
      heroKicker: 'harbour · school · memory',
      heroCta: 'Enter the hall ↓',
      toggle: 'Raise the flags',
      toggleOn: 'Lower the flags',
      frames: [
        { file: 'img/scenes/poppy-hill/still-1.webp', alt: 'Yokohama harbour', caption: 'Harbour' },
        { file: 'img/scenes/poppy-hill/still-2.webp', alt: 'School clubhouse', caption: 'Club' },
        { file: 'img/scenes/poppy-hill/still-3.webp', alt: 'Umi and Shun', caption: 'Umi and Shun' }
      ],
      notes: [
        'Flags say what people cannot bring themselves to say.',
        'The old house remembers more than the school.',
        'The past is not a sentence if it is named aloud.'
      ]
    }
  },
  'the-red-turtle': {
    ru: {
      kicker: 'Артефакт · панцирь',
      title: 'Красный панцирь',
      lede: 'Остров, море и черепаха. Нажми, чтобы услышать воду.',
      mark: '亀',
      heroKicker: 'океан · остров · цикл',
      heroCta: 'Войти в зал ↓',
      toggle: 'Позвать черепаху',
      toggleOn: 'Вернуться на берег',
      frames: [
        { file: 'img/scenes/the-red-turtle/still-1.webp', alt: 'Остров и море', caption: 'Остров' },
        { file: 'img/scenes/the-red-turtle/still-2.webp', alt: 'Человек и черепаха', caption: 'Черепаха' },
        { file: 'img/scenes/the-red-turtle/still-3.webp', alt: 'Семья на берегу', caption: 'Семья' }
      ],
      notes: [
        'Море не отвечает, но меняет человека.',
        'Ярость тоже часть пути к дому.',
        'Жизнь продолжается без слов.'
      ]
    },
    en: {
      kicker: 'Artifact · shell',
      title: 'The red shell',
      lede: 'Island, sea and turtle. Press to hear the water.',
      mark: '亀',
      heroKicker: 'ocean · island · cycle',
      heroCta: 'Enter the hall ↓',
      toggle: 'Call the turtle',
      toggleOn: 'Back to the shore',
      frames: [
        { file: 'img/scenes/the-red-turtle/still-1.webp', alt: 'Island and sea', caption: 'Island' },
        { file: 'img/scenes/the-red-turtle/still-2.webp', alt: 'Man and turtle', caption: 'Turtle' },
        { file: 'img/scenes/the-red-turtle/still-3.webp', alt: 'Family on the shore', caption: 'Family' }
      ],
      notes: [
        'The sea does not answer, but it changes the man.',
        'Rage is part of the road home too.',
        'Life continues without words.'
      ]
    }
  },
  marnie: {
    ru: {
      kicker: 'Артефакт · письмо',
      title: 'Письмо из прошлого',
      lede: 'Конверт без адреса. Нажми, чтобы прочитать то, что помнит дом.',
      mark: '文',
      heroKicker: 'море · марши · память',
      heroCta: 'Войти в зал ↓',
      toggle: 'Открыть письмо',
      toggleOn: 'Закрыть письмо',
      frames: [
        { file: 'img/scenes/marnie/still-1.webp', alt: 'Анна у моря', caption: 'Анна' },
        { file: 'img/scenes/marnie/still-2.webp', alt: 'Старый дом на маршах', caption: 'Дом' },
        { file: 'img/scenes/marnie/still-3.webp', alt: 'Анна и Марни', caption: 'Марни' }
      ],
      notes: [
        'Некоторые письма приходят без адреса.',
        'Дом помнит имена, которые люди забыли.',
        'Принять любовь иногда труднее, чем потерять.'
      ]
    },
    en: {
      kicker: 'Artifact · letter',
      title: 'A letter from the past',
      lede: 'An envelope without an address. Press to read what the house remembers.',
      mark: '文',
      heroKicker: 'sea · marshes · memory',
      heroCta: 'Enter the hall ↓',
      toggle: 'Open the letter',
      toggleOn: 'Close the letter',
      frames: [
        { file: 'img/scenes/marnie/still-1.webp', alt: 'Anna by the sea', caption: 'Anna' },
        { file: 'img/scenes/marnie/still-2.webp', alt: 'Old house on the marshes', caption: 'House' },
        { file: 'img/scenes/marnie/still-3.webp', alt: 'Anna and Marnie', caption: 'Marnie' }
      ],
      notes: [
        'Some letters arrive without an address.',
        'The house remembers names people have forgotten.',
        'Accepting love can be harder than losing it.'
      ]
    }
  },
  earwig: {
    ru: {
      kicker: 'Артефакт · зелье',
      title: 'Котёл и дверь',
      lede: 'В доме ведьмы каждая дверь — правило. Нажми, чтобы заглянуть внутрь.',
      mark: '魔',
      heroKicker: 'ведьма · дом · характер',
      heroCta: 'Войти в зал ↓',
      toggle: 'Открыть дверь',
      toggleOn: 'Закрыть дверь',
      frames: [
        { file: 'img/scenes/earwig/still-1.webp', alt: 'Ая в доме ведьмы', caption: 'Ая' },
        { file: 'img/scenes/earwig/still-2.webp', alt: 'Комната с зельями', caption: 'Зелья' },
        { file: 'img/scenes/earwig/still-3.webp', alt: 'Белла Яга', caption: 'Белла Яга' }
      ],
      notes: [
        'Магия здесь начинается с мытья посуды.',
        'У каждой комнаты свой запрет.',
        'Ученица не обязана быть удобной.'
      ]
    },
    en: {
      kicker: 'Artifact · potion',
      title: 'Cauldron and door',
      lede: 'In a witch’s house every door is a rule. Press to look inside.',
      mark: '魔',
      heroKicker: 'witch · house · character',
      heroCta: 'Enter the hall ↓',
      toggle: 'Open the door',
      toggleOn: 'Close the door',
      frames: [
        { file: 'img/scenes/earwig/still-1.webp', alt: 'Earwig in the witch’s house', caption: 'Earwig' },
        { file: 'img/scenes/earwig/still-2.webp', alt: 'Room of potions', caption: 'Potions' },
        { file: 'img/scenes/earwig/still-3.webp', alt: 'Bella Yaga', caption: 'Bella Yaga' }
      ],
      notes: [
        'Magic here begins with washing the dishes.',
        'Every room has its own prohibition.',
        'A pupil does not have to be convenient.'
      ]
    }
  }
};

function el(tag, className, text) {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (text !== undefined) node.textContent = text;
  return node;
}

function buildArtifact(id, lang) {
  const copy = COPY[id][lang] || COPY[id].ru;
  const section = el('section', `th-moment th-moment--${id}`);
  section.id = 'th-moment';
  const inner = el('div', 'container th-moment__inner');

  inner.append(
    el('p', 'th-moment__kicker', copy.kicker),
    el('h2', 'th-moment__title', copy.title),
    el('p', 'th-moment__lede', copy.lede)
  );

  const stage = el('div', `th-stage th-stage--${id}`);
  const toggle = el('button', 'th-stage__toggle');
  toggle.type = 'button';
  const frames = el('div', 'th-stage__frames');

  copy.frames.forEach((frame, index) => {
    const figure = el('figure', `th-stage__frame${index === 0 ? ' is-active' : ''}`);
    const img = document.createElement('img');
    img.src = frame.file;
    const frameCaption = STILL_CAPTIONS[id]?.[index] || frame.caption;
    img.alt = frameCaption;
    img.width = 720;
    img.height = 405;
    img.loading = 'eager';
    img.decoding = 'async';
    figure.append(img);
    frames.append(figure);
  });

  const caption = el('span', 'th-stage__caption', STILL_CAPTIONS[id]?.[0] || copy.frames[0].caption);
  frames.append(caption);
  if (id === 'grave-fireflies') {
    const glow = el('span', 'th-stage__glow');
    for (let i = 0; i < 7; i += 1) glow.append(el('i'));
    stage.append(glow);
  }
  if (id === 'only-yesterday') stage.append(el('span', 'th-stage__year', '1982 / 1966'));
  if (id === 'pom-poko') stage.append(el('span', 'th-stage__seal', copy.mark));
  if (id === 'kaguya') stage.append(el('span', 'th-stage__moon', copy.mark));

  toggle.append(frames);
  const note = el('p', 'th-stage__note', copy.notes[0]);
  note.setAttribute('aria-live', 'polite');

  const hotspots = el('div', 'th-stage__hotspots');
  const hotspotNotes = [
    ...(Array.isArray(copy.notes) ? copy.notes : []),
    ...copy.frames.map((frame) => frame.caption),
    copy.lede,
  ].filter(Boolean).slice(0, 4);
  const positions = [[22, 30], [68, 24], [30, 68], [72, 70]];
  const counter = el('span', 'th-stage__counter', `0 / ${hotspotNotes.length}`);
  let found = 0;
  hotspotNotes.forEach((text, i) => {
    const hotspot = el('button', 'th-stage__hotspot');
    hotspot.type = 'button';
    hotspot.style.setProperty('--x', `${positions[i][0]}%`);
    hotspot.style.setProperty('--y', `${positions[i][1]}%`);
    hotspot.setAttribute('aria-label', `${copy.title}: ${text}`);
    hotspot.append(el('span', 'th-stage__hotspot-dot'));
    hotspot.addEventListener('click', (event) => {
      event.stopPropagation();
      if (hotspot.classList.contains('is-found')) return;
      hotspot.classList.add('is-found');
      found += 1;
      note.textContent = text;
      counter.textContent = `${found} / ${hotspotNotes.length}`;
      if (found === hotspotNotes.length) stage.classList.add('is-complete');
    });
    hotspots.append(hotspot);
  });

  const viewport = el('div', 'th-stage__viewport');
  viewport.append(toggle, hotspots);

  const progress = el('div', 'th-stage__progress');
  progress.append(
    el('span', 'th-stage__progress-label', lang === 'en' ? 'Details found' : 'Найдено деталей'),
    counter,
  );

  const insets = el('div', 'th-stage__insets');
  copy.frames.slice(1, 3).forEach((frame, i) => {
    const inset = el('button', 'th-stage__inset');
    inset.type = 'button';
    inset.setAttribute('aria-label', STILL_CAPTIONS[id]?.[i + 1] || frame.caption);
    const img = document.createElement('img');
    img.src = frame.file;
    img.alt = '';
    img.loading = 'lazy';
    img.decoding = 'async';
    inset.append(img);
    inset.addEventListener('click', () => setIndex(i + 1));
    insets.append(inset);
  });
  if (insets.childElementCount) stage.append(viewport, insets, progress, note);
  else stage.append(viewport, progress, note);

  inner.append(stage);
  section.append(inner);

  let index = 0;
  const binary = copy.frames.length === 2;
  const setIndex = (next) => {
    index = (next + copy.frames.length) % copy.frames.length;
    frames.querySelectorAll('.th-stage__frame').forEach((figure, i) => {
      figure.classList.toggle('is-active', i === index);
    });
    caption.textContent = STILL_CAPTIONS[id]?.[index] || copy.frames[index].caption;
    note.textContent = copy.notes[index];
    stage.classList.toggle('is-on', binary && index % 2 === 1);
    if (binary) toggle.setAttribute('aria-pressed', String(index % 2 === 1));
    else toggle.removeAttribute('aria-pressed');
    toggle.setAttribute('aria-label', `${copy.toggle}: ${STILL_CAPTIONS[id]?.[index] || copy.frames[index].caption}`);
  };
  toggle.addEventListener('click', () => setIndex(index + 1));
  setIndex(0);

  return {
    section,
    destroy() { section.remove(); }
  };
}

function addHeroExtras(root, id, lang) {
  const copy = COPY[id][lang] || COPY[id].ru;
  const content = root.querySelector('.film-hero-content');
  if (!content) return null;
  const box = el('div', 'th-hero__extras');
  const kicker = el('p', 'th-hero__kicker', copy.heroKicker);
  const mark = el('span', 'th-hero__mark', copy.mark);
  mark.setAttribute('aria-hidden', 'true');
  const cta = el('a', 'th-hero__cta', copy.heroCta);
  cta.href = '#th-moment';
  box.append(kicker, mark, cta);
  content.append(box);
  return box;
}

function buildPeople(film, id, lang) {
  const config = TEASER[id];
  const section = document.getElementById('characters');
  if (!config || !section) return null;
  const roster = Array.isArray(film?.characters) ? film.characters : [];
  const entries = config.ids
    .map((characterId) => roster.find((character) => character.id === characterId))
    .filter(Boolean);
  if (!entries.length) return null;

  // The generic film renderer has already filled the full grid; the hall keeps
  // only the teaser and sends the reader to the chronicle for everyone else.
  section.querySelector('#film-characters')?.setAttribute('hidden', '');
  section.querySelector('.th-people')?.remove();

  const wrap = el('div', 'th-people');
  const lead = el('p', 'th-people__lead', config.lead[lang] || config.lead.ru);
  const grid = el('div', 'th-people__grid');

  entries.forEach((character) => {
    const name = character.name?.[lang] || character.name?.ru || character.id;
    const role = character.role?.[lang] || character.role?.ru || '';
    const link = el('a', 'th-person');
    link.href = `character.html?id=${encodeURIComponent(film.id)}&character=${encodeURIComponent(character.id)}#${encodeURIComponent(character.id)}`;
    const monogram = el('span', 'th-person__monogram', name.trim().charAt(0).toUpperCase());
    monogram.setAttribute('aria-hidden', 'true');
    const text = el('span', 'th-person__text');
    text.append(
      el('strong', 'th-person__name', name),
      el('span', 'th-person__role', role)
    );
    link.append(monogram, text);
    grid.append(link);
  });

  const more = el('a', 'th-people__more', config.more[lang] || config.more.ru);
  more.href = `character.html?id=${encodeURIComponent(film.id)}`;
  wrap.append(lead, grid, more);
  section.append(wrap);
  return wrap;
}

function addSubnavLink(subnav, id, lang) {
  if (!subnav) return null;
  const link = el('a', 'th-subnav-artifact', lang === 'en' ? 'Artifact' : 'Артефакт');
  link.href = '#th-moment';
  subnav.prepend(link);
  return link;
}

export async function mount(ctx) {
  const { root } = ctx;
  const id = document.body.dataset.filmWorld || '';
  if (!root || !HALLS.has(id)) return { unmount() {} };

  root.classList.add('th-hero', `th-hero--${id}`);
  document.body.classList.add('th-hall');

  const subnav = document.getElementById('film-subnav');
  let artifact = buildArtifact(id, getLang());
  let heroBox = addHeroExtras(root, id, getLang());
  let subnavLink = addSubnavLink(subnav, id, getLang());
  let people = null;
  if (subnav) subnav.after(artifact.section);
  else root.after(artifact.section);

  return {
    updateContent(film, lang = getLang()) {
      const next = buildArtifact(id, lang);
      artifact.section.replaceWith(next.section);
      artifact = next;
      heroBox?.remove();
      heroBox = addHeroExtras(root, id, lang);
      subnavLink?.remove();
      subnavLink = addSubnavLink(subnav, id, lang);
      people?.remove();
      people = buildPeople(film, id, lang);
    },
    onEffects() {},
    destroy() {
      artifact.destroy();
      heroBox?.remove();
      subnavLink?.remove();
      people?.remove();
      document.getElementById('film-characters')?.removeAttribute('hidden');
      root.classList.remove('th-hero', `th-hero--${id}`);
      document.body.classList.remove('th-hall');
    }
  };
}
