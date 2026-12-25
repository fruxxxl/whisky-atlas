// Индексы items ссылаются на позиции в P. Фото первых релизов имеют те же индексы. Валюта по умолчанию — RUB.
const R=[
  "Айла",
  "Хайленд",
  "Спейсайд",
  "Лоуленд",
  "Кэмпбелтаун",
  "Антрим",
  "Корк",
  "Кентукки",
  "Осака",
  "Яманаси",
  "Лаут",
  "Теннесси",
  "Оффали",
  "Сычуань",
  "Уттар-Прадеш",
  "Дублин",
  "Илань",
  "Мияги",
  "Тель-Авив",
  "Нью-Йорк",
  "Мордовия",
  "Ронта-Кинон-Тав",
  "Хёго",
  "Хоккайдо",
  "Уотерфорд",
  "Минская область",
  "Ереван"
];
const colors=[
  "#c44320",
  "#126753",
  "#ad6200",
  "#374ba7",
  "#92226a",
  "#985321",
  "#126753",
  "#90511d",
  "#b84139",
  "#456097",
  "#326391",
  "#c44320",
  "#126753",
  "#ad6200",
  "#374ba7",
  "#92226a",
  "#985321",
  "#126753",
  "#90511d",
  "#b84139",
  "#456097",
  "#326391",
  "#c44320",
  "#126753",
  "#ad6200",
  "#374ba7",
  "#92226a"
];
const D=[
  {
    "n": "Ardbeg",
    "r": 0,
    "a": 55.64085,
    "b": -6.10811,
    "loc": "Южный берег Айлы, к востоку от Порт-Эллена",
    "items": [
      0,
      21,
      99
    ],
    "about": "В 1815 году Джон Макдугалл получил лицензию. Воду для производства берут из озера Уигедал, давшего имя одному из релизов.",
    "source": "https://en.wikipedia.org/wiki/Ardbeg_distillery"
  },
  {
    "n": "Lagavulin",
    "r": 0,
    "a": 55.63565,
    "b": -6.12614,
    "loc": "Бухта Лагавулин, между Ardbeg и Laphroaig. Lagavulin — один из компонентов купажа White Horse.",
    "items": [
      1,
      100
    ],
    "about": "Официальная история начинается в 1816 году. Медленная вторая перегонка помогает получить плотный спирт с выраженным торфяным дымом.",
    "source": "https://en.wikipedia.org/wiki/Lagavulin_distillery"
  },
  {
    "n": "Laphroaig",
    "r": 0,
    "a": 55.62974,
    "b": -6.15129,
    "loc": "Юг Айлы, у Порт-Эллена",
    "items": [
      2,
      101
    ],
    "about": "Братья Джонстон основали производство в 1815 году. Часть ячменя здесь по-прежнему солодят на полу и сушат над торфяным огнём.",
    "source": "https://en.wikipedia.org/wiki/Laphroaig_distillery"
  },
  {
    "n": "Bowmore",
    "r": 0,
    "a": 55.75681,
    "b": -6.29021,
    "loc": "Боумор, берег залива Лох-Индаал",
    "items": [
      3,
      102
    ],
    "about": "Основана в 1779 году. Часть солода готовят на месте, а один из складов выдержки расположен у самой кромки залива.",
    "source": "https://en.wikipedia.org/wiki/Bowmore_distillery"
  },
  {
    "n": "Talisker",
    "r": 1,
    "a": 57.301,
    "b": -6.3525,
    "loc": "Остров Скай, деревня Карбост на берегу Лох-Харпорт",
    "items": [
      4,
      22,
      103,
      104
    ],
    "about": "Братья Макаскиллы основали вискикурню в 1830 году. Необычные изгибы труб над перегонными кубами возвращают часть паров на повторную перегонку.",
    "source": "https://en.wikipedia.org/wiki/Talisker_distillery"
  },
  {
    "n": "Highland Park",
    "r": 1,
    "a": 58.96901,
    "b": -2.95606,
    "loc": "Оркнейские острова, южная окраина Керкуолла",
    "h": 63,
    "hsrc": "https://mapcarta.com/27600356",
    "items": [
      5
    ],
    "about": "Вискикурня ведёт историю с 1798 года. Для сушки солода используют местный торф с большим количеством вереска.",
    "source": "https://en.wikipedia.org/wiki/Highland_Park_distillery"
  },
  {
    "n": "Glenmorangie",
    "r": 1,
    "a": 57.82589,
    "b": -4.078,
    "loc": "Тейн, берег залива Дорнох-Ферт",
    "items": [
      6,
      23,
      105
    ],
    "about": "В 1843 году Уильям Мэтисон превратил пивоварню в вискикурню. Длинные узкие шеи кубов дают лёгким парам больше шансов попасть в дистиллят.",
    "source": "https://en.wikipedia.org/wiki/Glenmorangie_distillery"
  },
  {
    "n": "Dalmore",
    "r": 1,
    "a": 57.68809,
    "b": -4.24312,
    "loc": "Алнесс, берег Кромарти-Ферт",
    "items": [
      7
    ],
    "about": "Работает с 1839 года. Перегонные кубы разного размера и водяные рубашки на их шейках позволяют получать разные по плотности спирты.",
    "source": "https://en.wikipedia.org/wiki/Dalmore_distillery"
  },
  {
    "n": "Oban",
    "r": 1,
    "a": 56.41482,
    "b": -5.47229,
    "loc": "Обан, западное побережье материковой Шотландии",
    "h": 11,
    "hsrc": "https://mapcarta.com/32113408",
    "items": [
      8
    ],
    "about": "Основана в 1794 году. Город и порт выросли вокруг вискикурни, поэтому для расширения здесь осталось мало места.",
    "source": "https://en.wikipedia.org/wiki/Oban_distillery"
  },
  {
    "n": "Glenfiddich",
    "r": 2,
    "a": 57.45361,
    "b": -3.12861,
    "loc": "Даффтаун, долина реки Фиддик",
    "items": [
      9,
      20,
      106,
      107
    ],
    "about": "Уильям Грант начал строительство в 1886 году. Первую перегонку провели на Рождество 1887 года.",
    "source": "https://en.wikipedia.org/wiki/Glenfiddich_distillery"
  },
  {
    "n": "The Glenlivet",
    "r": 2,
    "a": 57.3433,
    "b": -3.3387,
    "loc": "Долина реки Ливет, у Баллиндаллоха",
    "items": [
      10,
      108,
      109,
      110,
      111
    ],
    "about": "В 1824 году Джордж Смит одним из первых в долине получил лицензию. Право на название The Glenlivet семье пришлось отстаивать в суде.",
    "source": "https://en.wikipedia.org/wiki/The_Glenlivet_distillery"
  },
  {
    "n": "The Macallan",
    "r": 2,
    "a": 57.48482,
    "b": -3.21099,
    "loc": "Крейгеллаки, западный берег реки Спей",
    "items": [
      11,
      112
    ],
    "about": "История начинается в 1824 году. В новом здании, открытом в 2018 году, сохранили характерную форму небольших медных кубов.",
    "source": "https://en.wikipedia.org/wiki/The_Macallan_distillery"
  },
  {
    "n": "Aberlour",
    "r": 2,
    "a": 57.46677,
    "b": -3.22653,
    "loc": "Аберлауэр, у впадения ручья Лауэр в Спей",
    "items": [
      12,
      113,
      114,
      115
    ],
    "about": "Джеймс Флеминг основал производство в 1879 году. В линейке часто сочетают выдержку в бочках из-под бурбона и хереса.",
    "source": "https://en.wikipedia.org/wiki/Aberlour_distillery"
  },
  {
    "n": "The Balvenie",
    "r": 2,
    "a": 57.45822,
    "b": -3.12909,
    "loc": "Даффтаун, к северу от Glenfiddich",
    "items": [
      13
    ],
    "about": "Уильям Грант построил вискикурню в 1892 году по соседству с Glenfiddich. Здесь сохранились собственные солодовня и бондарня.",
    "source": "https://en.wikipedia.org/wiki/Balvenie_distillery"
  },
  {
    "n": "Auchentoshan",
    "r": 3,
    "a": 55.92263,
    "b": -4.43791,
    "loc": "Клайдбанк, к западу от Глазго",
    "items": [
      14,
      116
    ],
    "about": "Основана в 1823 году. Для шотландского солодового виски здесь применяют редкую тройную перегонку.",
    "source": "https://en.wikipedia.org/wiki/Auchentoshan_distillery"
  },
  {
    "n": "Glenkinchie",
    "r": 3,
    "a": 55.89104,
    "b": -2.89011,
    "loc": "Восточный Лотиан, к юго-востоку от Эдинбурга",
    "items": [
      15
    ],
    "about": "Братья Рейт построили вискикурню около 1837 года. В бывшей солодовне находится музей с действующей моделью производства.",
    "source": "https://en.wikipedia.org/wiki/Glenkinchie_distillery"
  },
  {
    "n": "Springbank",
    "r": 4,
    "a": 55.4254,
    "b": -5.6084,
    "loc": "Кэмпбелтаун, юг полуострова Кинтайр",
    "items": [
      16,
      117
    ],
    "about": "Работает с 1828 года. Здесь сами солодят ячмень и разливают готовый виски, а для марок Springbank, Longrow и Hazelburn используют разные схемы перегонки.",
    "source": "https://en.wikipedia.org/wiki/Springbank_distillery"
  },
  {
    "n": "Glen Scotia",
    "r": 4,
    "a": 55.4293,
    "b": -5.6047,
    "loc": "Кэмпбелтаун, северная сторона бухты",
    "items": [
      17
    ],
    "about": "Основана в 1832 году как Scotia. Одна пара кубов даёт спирты как из торфяного, так и из недымного солода.",
    "source": "https://en.wikipedia.org/wiki/Glen_Scotia_distillery"
  },
  {
    "n": "Lochranza",
    "r": 1,
    "a": 55.69944,
    "b": -5.28028,
    "loc": "Север острова Арран, деревня Лохранза",
    "items": [
      18,
      118
    ],
    "about": "Открылась в 1995 году. После запуска второй площадки на юге острова название Lochranza отличает эту вискикурню от Lagg.",
    "source": "https://en.wikipedia.org/wiki/Arran_distillery"
  },
  {
    "n": "Pulteney",
    "r": 1,
    "a": 58.43556,
    "b": -3.08463,
    "loc": "Уик, северо-восточное побережье",
    "items": [
      19,
      119
    ],
    "about": "Основана в 1826 году в рыбацком порту Уик. Первый перегонный куб легко узнать по плоской верхушке.",
    "source": "https://en.wikipedia.org/wiki/Old_Pulteney_distillery"
  },
  {
    "n": "Old Bushmills",
    "r": 5,
    "a": 55.20179,
    "b": -6.52073,
    "loc": "Бушмилс, графство Антрим, Северная Ирландия",
    "items": [
      24,
      123
    ],
    "about": "Сама вискикурня зарегистрирована в 1784 году. Дата 1608 на этикетках относится к региональной лицензии на перегонку.",
    "source": "https://en.wikipedia.org/wiki/Old_Bushmills_Distillery"
  },
  {
    "n": "Midleton",
    "r": 6,
    "a": 51.91749,
    "b": -8.16278,
    "loc": "Мидлтон, графство Корк",
    "items": [
      25,
      120,
      121
    ],
    "about": "Современный комплекс открыт в 1975 году рядом со старой вискикурней. Здесь есть и медные кубы для pot still, и колонны для зернового виски.",
    "source": "https://en.wikipedia.org/wiki/New_Midleton_Distillery"
  },
  {
    "n": "Wild Turkey",
    "r": 7,
    "a": 38.04056,
    "b": -84.85384,
    "loc": "Лоренсберг, долина реки Кентукки",
    "items": [
      26,
      122
    ],
    "about": "Марка появилась в 1940 году. Число 101 на этикетке обозначает американскую шкалу proof и соответствует крепости 50,5%.",
    "source": "https://en.wikipedia.org/wiki/Wild_Turkey_(bourbon)"
  },
  {
    "n": "Maker’s Mark",
    "r": 7,
    "a": 37.64778,
    "b": -85.34889,
    "loc": "Лоретто, округ Марион",
    "items": [
      27
    ],
    "about": "Первую партию заложили в 1954 году. Вместо ржи в рецепте используют красную озимую пшеницу, а горлышко бутылки покрывают красным воском.",
    "source": "https://en.wikipedia.org/wiki/Maker%27s_Mark"
  },
  {
    "n": "Yamazaki",
    "r": 8,
    "a": 34.893194,
    "b": 135.674556,
    "loc": "Симамото, префектура Осака",
    "items": [
      28
    ],
    "about": "Строительство началось в 1923 году. На одной площадке сочетают кубы разной формы и бочки из разных пород дуба, включая японскую мидзунару.",
    "source": "https://en.wikipedia.org/wiki/Yamazaki_distillery"
  },
  {
    "n": "Hakushu",
    "r": 9,
    "a": 35.82667,
    "b": 138.30167,
    "loc": "Хокуто, у подножия Японских Альп",
    "items": [
      29
    ],
    "about": "Suntory открыла вискикурню в 1973 году. Она стоит в лесу у подножия Японских Альп на высоте около 700 метров.",
    "source": "https://en.wikipedia.org/wiki/Hakushu_distillery"
  },
  {
    "n": "Cooley",
    "r": 10,
    "a": 53.996639,
    "b": -6.221556,
    "loc": "Полуостров Кули, графство Лаут",
    "items": [
      30
    ],
    "about": "В 1987 году Джон Тилинг переоборудовал спиртовой завод на полуострове Кули. Здесь делают в том числе редкий для Ирландии торфяной солодовый виски.",
    "source": "https://www.whisky.com/whisky-database/distilleries/details/cooley.html"
  },
  {
    "n": "Cragganmore",
    "r": 2,
    "a": 57.41028,
    "b": -3.395,
    "loc": "Баллиндаллох, долина Спея",
    "items": [
      31
    ],
    "about": "Джон Смит основал вискикурню в 1869 году рядом с железной дорогой. У кубов второй перегонки плоские верхушки.",
    "source": "https://en.wikipedia.org/wiki/Cragganmore_distillery"
  },
  {
    "n": "Jack Daniel’s",
    "r": 11,
    "a": 35.285,
    "b": -86.36806,
    "loc": "Линчберг, родник Кейв-Спринг",
    "items": [
      32,
      33
    ],
    "about": "Свою историю марка ведёт с 1866 года. Перед выдержкой спирт медленно проходит сквозь слой угля из сахарного клёна.",
    "source": "https://en.wikipedia.org/wiki/Jack_Daniel%27s"
  },
  {
    "n": "Tullamore D.E.W.",
    "r": 12,
    "a": 53.25323,
    "b": -7.50074,
    "loc": "Талламор, современная вискикурня марки. Выдержанные релизы могут происходить с других площадок.",
    "items": [
      34,
      35
    ],
    "about": "Производство вернулось в Талламор в 2014 году после шестидесятилетнего перерыва. Старый завод закрылся в 1954 году.",
    "source": "https://en.wikipedia.org/wiki/Tullamore_Distillery"
  },
  {
    "n": "Torabhaig",
    "r": 1,
    "a": 57.11301,
    "b": -5.84856,
    "loc": "Полуостров Слит на юге острова Скай",
    "items": [
      36
    ],
    "about": "Перегонку начали в январе 2017 года в восстановленных зданиях фермы. Это вторая действующая легальная вискикурня Ская после Talisker.",
    "source": "https://en.wikipedia.org/wiki/Torabhaig_distillery"
  },
  {
    "n": "Laizhou",
    "r": 13,
    "a": 30.39473,
    "b": 103.50769,
    "loc": "Цюнлай, к западу от Чэнду",
    "items": [
      37
    ],
    "about": "Комплекс построили в 2021 году. В Цюнлае, традиционном центре производства байцзю, теперь делают и солодовый виски.",
    "source": "https://www.whisky.com/whisky-database/distilleries/details/laizhou.html"
  },
  {
    "n": "Rampur",
    "r": 14,
    "a": 28.77476,
    "b": 79.03531,
    "loc": "Рампур, площадка производителя Radico Khaitan. В купаже есть шотландские спирты.",
    "items": [
      38
    ],
    "about": "Предприятие основано в 1943 году как Rampur Distillery. Сегодня Radico Khaitan выпускает и индийский single malt, и купажи.",
    "source": "https://en.wikipedia.org/wiki/Radico_Khaitan"
  },
  {
    "n": "Strathisla",
    "r": 2,
    "a": 57.54649,
    "b": -2.95427,
    "loc": "Кит, дом Chivas Regal. В купаж входят спирты нескольких вискикурен.",
    "items": [
      39
    ],
    "about": "Основана в 1786 году как Milltown. Название Strathisla закрепилось после приобретения предприятия Chivas Brothers в 1950 году.",
    "source": "https://en.wikipedia.org/wiki/Strathisla_distillery"
  },
  {
    "n": "Teeling",
    "r": 15,
    "a": 53.33786,
    "b": -6.27683,
    "loc": "Дублин, район Либертис. Отмечена вискикурня марки.",
    "items": [
      40
    ],
    "about": "В 2015 году братья Тилинг открыли здесь первую новую дублинскую вискикурню более чем за столетие. Для тройной перегонки установили три медных куба.",
    "source": "https://en.wikipedia.org/wiki/Teeling_Distillery"
  },
  {
    "n": "Jim Beam",
    "r": 7,
    "a": 37.92998,
    "b": -85.65381,
    "loc": "Клермонт, площадка James B. Beam",
    "items": [
      41,
      42,
      43
    ],
    "about": "Семья Бим ведёт историю производства с 1795 года. Современное название Jim Beam появилось в 1943 году в честь Джеймса Бима.",
    "source": "https://en.wikipedia.org/wiki/Jim_Beam"
  },
  {
    "n": "Dufftown",
    "r": 2,
    "a": 57.43575,
    "b": -3.12782,
    "loc": "Даффтаун, долина реки Даллан",
    "items": [
      44,
      45
    ],
    "about": "Основана в 1895 году в здании бывшей мельницы. Название The Singleton также встречается на виски с других шотландских площадок.",
    "source": "https://en.wikipedia.org/wiki/Dufftown_distillery"
  },
  {
    "n": "Glen Moray",
    "r": 2,
    "a": 57.64444,
    "b": -3.34111,
    "loc": "Элгин, берег реки Лосси",
    "items": [
      46
    ],
    "about": "В 1897 году бывшую пивоварню на реке Лосси переоборудовали для перегонки виски. Здесь экспериментируют с бочками из-под вина.",
    "source": "https://en.wikipedia.org/wiki/Glen_Moray_distillery"
  },
  {
    "n": "Glenfarclas",
    "r": 2,
    "a": 57.427,
    "b": -3.31636,
    "loc": "У подножия горы Бенриннес",
    "items": [
      47
    ],
    "about": "Основана в 1836 году. С 1865 года ею управляет семья Грант, а перегонные кубы нагревают прямым огнём.",
    "source": "https://en.wikipedia.org/wiki/Glenfarclas_distillery"
  },
  {
    "n": "Benriach",
    "r": 2,
    "a": 57.61194,
    "b": -3.29278,
    "loc": "Южнее Элгина, по дороге в Ротс",
    "items": [
      48
    ],
    "about": "Открылась в 1898 году, но вскоре перегонку остановили. Солодовня продолжала снабжать соседний Longmorn до возобновления производства в 1965 году.",
    "source": "https://en.wikipedia.org/wiki/BenRiach_distillery"
  },
  {
    "n": "Auchroisk",
    "r": 2,
    "a": 57.548,
    "b": -3.11553,
    "loc": "Малбен, недалеко от реки Спей",
    "items": [
      49,
      50
    ],
    "about": "Строительство началось в 1972 году, первая перегонка прошла в 1974-м. Виски отсюда раньше продавали под маркой The Singleton of Auchroisk.",
    "source": "https://en.wikipedia.org/wiki/Auchroisk_distillery"
  },
  {
    "n": "Kavalan",
    "r": 16,
    "a": 24.7137,
    "b": 121.6919,
    "loc": "Юаньшань, равнина Илань",
    "items": [
      51,
      52
    ],
    "about": "Вискикурню основали в 2005 году. В жарком климате Тайваня спирт быстрее взаимодействует с древесиной и интенсивнее испаряется из бочек.",
    "source": "https://en.wikipedia.org/wiki/Kavalan_Distillery"
  },
  {
    "n": "Glenburgie",
    "r": 2,
    "a": 57.62383,
    "b": -3.51821,
    "loc": "Между Форресом и Элгином. Один из источников солодового виски для Ballantine’s.",
    "items": [
      53,
      54
    ],
    "about": "Первые упоминания относятся к 1810 году. В 2004 году предприятие перестроили, сохранив форму прежних перегонных кубов.",
    "source": "https://en.wikipedia.org/wiki/Glenburgie_distillery"
  },
  {
    "n": "Miyagikyo",
    "r": 17,
    "a": 38.30806,
    "b": 140.65056,
    "loc": "Сендай, долина реки Никкава. Здесь установлены колонны Coffey компании Nikka.",
    "items": [
      55
    ],
    "about": "Открылась в 1969 году как вторая вискикурня Nikka. Помимо солодовых спиртов здесь получают зерновые на колоннах конструкции Энеаса Коффи.",
    "source": "https://en.wikipedia.org/wiki/Miyagikyo_distillery"
  },
  {
    "n": "Caol Ila",
    "r": 0,
    "a": 55.85448,
    "b": -6.10934,
    "loc": "Пролив Айла, к северу от Порт-Аскейга. Источник Stairsneach указан автором обзора.",
    "items": [
      56,
      57
    ],
    "about": "Основана в 1846 году. Название по-гэльски означает пролив между Айлой и Джурой, на который выходят окна перегонного зала.",
    "source": "https://en.wikipedia.org/wiki/Caol_Ila_distillery"
  },
  {
    "n": "Jura",
    "r": 1,
    "a": 55.83289,
    "b": -5.95106,
    "loc": "Крейгхаус, восточный берег острова Джура",
    "items": [
      58,
      59,
      60
    ],
    "about": "Первую вискикурню здесь основали в 1810 году. После долгого перерыва производство возобновили в 1963 году на новых высоких кубах.",
    "source": "https://en.wikipedia.org/wiki/Jura_distillery"
  },
  {
    "n": "Tomintoul",
    "r": 2,
    "a": 57.31201,
    "b": -3.41237,
    "loc": "Долина Гленливет, на берегу реки Эйвон",
    "items": [
      61
    ],
    "about": "Основана в 1964 году. Для перегонки используют воду из источника Баллантруан, который дал имя торфяной линейке Old Ballantruan.",
    "source": "https://en.wikipedia.org/wiki/Tomintoul_distillery"
  },
  {
    "n": "Edradour",
    "r": 1,
    "a": 56.70089,
    "b": -3.70281,
    "loc": "Холмы к востоку от Питлохри",
    "items": [
      62
    ],
    "about": "Ведёт историю с 1825 года. На той же площадке из сильно окуренного торфом солода делают виски Ballechin.",
    "source": "https://en.wikipedia.org/wiki/Edradour_distillery"
  },
  {
    "n": "Milk & Honey",
    "r": 18,
    "a": 32.04997,
    "b": 34.7635,
    "loc": "Тель-Авив, улица Ха-Тхия",
    "items": [
      63
    ],
    "about": "Первую израильскую вискикурню основали в 2013 году. Для экспериментов с выдержкой часть бочек отправляют к Мёртвому морю.",
    "source": "https://mh-distillery.com/"
  },
  {
    "n": "Blair Athol",
    "r": 1,
    "a": 56.69847,
    "b": -3.72083,
    "loc": "Питлохри, одна из вискикурен купажа Bell’s",
    "items": [
      64
    ],
    "about": "Основана в 1798 году под названием Aldour. Позднее вискикурня стала одним из основных поставщиков солодовых спиртов для Bell’s.",
    "source": "https://en.wikipedia.org/wiki/Blair_Athol_distillery"
  },
  {
    "n": "Tuthilltown Spirits",
    "r": 19,
    "a": 41.68699,
    "b": -74.17583,
    "loc": "Гардинер, долина Гудзона",
    "items": [
      65,
      66
    ],
    "about": "В начале 2000-х бывшую мельницу в долине Гудзона превратили в небольшую вискикурню. Здесь появилась линейка Hudson.",
    "source": "https://www.whisky.com/whisky/news/newsdetail/article/and-the-winner-is-hudson-baby-bourbon"
  },
  {
    "n": "Wolfburn",
    "r": 1,
    "a": 58.59528,
    "b": -3.55139,
    "loc": "Западная окраина Терсо, Кейтнесс",
    "items": [
      67,
      68
    ],
    "about": "Старая вискикурня 1821 года закрылась в XIX веке. В 2013 году рядом с её руинами заработало новое производство с водой из того же ручья.",
    "source": "https://en.wikipedia.org/wiki/Wolfburn_distillery"
  },
  {
    "n": "Tomatin",
    "r": 1,
    "a": 57.33889,
    "b": -4.00917,
    "loc": "Долина реки Финдхорн к югу от Инвернесса",
    "items": [
      69,
      70
    ],
    "about": "Основана в 1897 году. В 1986 году перешла под контроль японских компаний Takara Shuzo и Okura.",
    "source": "https://en.wikipedia.org/wiki/Tomatin_distillery"
  },
  {
    "n": "Bladnoch",
    "r": 3,
    "a": 54.85833,
    "b": -4.46194,
    "loc": "Уигтаун, на берегу реки Бладнох",
    "items": [
      71
    ],
    "about": "Братья Макклелланды начали производство в 1817 году. После закрытия в 1990-х вискикурню несколько раз возвращали к работе.",
    "source": "https://en.wikipedia.org/wiki/Bladnoch_distillery"
  },
  {
    "n": "Craigellachie",
    "r": 2,
    "a": 57.48861,
    "b": -3.18472,
    "loc": "У слияния рек Фиддик и Спей",
    "items": [
      72
    ],
    "about": "Основана в 1891 году. Для конденсации паров используют традиционные змеевики в чанах с холодной водой.",
    "source": "https://en.wikipedia.org/wiki/Craigellachie_distillery"
  },
  {
    "n": "Benromach",
    "r": 2,
    "a": 57.61413,
    "b": -3.62004,
    "loc": "Северная окраина Форреса",
    "items": [
      73
    ],
    "about": "Основана в 1898 году. После покупки компанией Gordon & MacPhail и реконструкции перегонка возобновилась в 1998 году.",
    "source": "https://en.wikipedia.org/wiki/Benromach_distillery"
  },
  {
    "n": "Bruichladdich",
    "r": 0,
    "a": 55.76636,
    "b": -6.3625,
    "loc": "Западный берег залива Лох-Индаал",
    "items": [
      74,
      75
    ],
    "about": "Открылась в 1881 году. Здесь делают три линии солодового виски с разной степенью окуривания торфом — Bruichladdich, Port Charlotte и Octomore.",
    "source": "https://en.wikipedia.org/wiki/Bruichladdich_distillery"
  },
  {
    "n": "Macduff",
    "r": 1,
    "a": 57.65788,
    "b": -2.51275,
    "loc": "Устье реки Деверон у Банфа",
    "items": [
      76
    ],
    "about": "Работает с 1960 года. У вискикурни пять перегонных кубов, а её солодовый виски выходил под именами Glen Deveron и The Deveron.",
    "source": "https://en.wikipedia.org/wiki/Macduff_distillery"
  },
  {
    "n": "Kemlya",
    "r": 20,
    "a": 54.70185,
    "b": 45.2434,
    "loc": "Село Кемля, ул. Октябрьская. Метка приблизительная.",
    "items": [
      77
    ],
    "about": "Завод основан в 1828 году. Первые односолодовые релизы Kemlya вышли в 2022 году, среди них есть виски с довыдержкой в морёном дубе.",
    "source": "https://www.kemlyawhisky.ru/"
  },
  {
    "n": "Penderyn",
    "r": 21,
    "a": 51.76417,
    "b": -3.52111,
    "loc": "Деревня Пендерин, южная окраина Баннай-Брихейниог",
    "items": [
      78
    ],
    "about": "Перегонку начали в 2000 году. Установка конструкции Дэвида Фарадея объединяет медный куб и колонну, позволяя получать крепкий спирт за один цикл.",
    "source": "https://en.wikipedia.org/wiki/Penderyn_distillery"
  },
  {
    "n": "Tullibardine",
    "r": 1,
    "a": 56.25778,
    "b": -3.78556,
    "loc": "Блэкфорд, у подножия холмов Охил",
    "items": [
      79
    ],
    "about": "В 1949 году на месте пивоварни открыли вискикурню. В серии финишных выдержек число на этикетке обозначает вместимость бочки в литрах.",
    "source": "https://en.wikipedia.org/wiki/Tullibardine_distillery"
  },
  {
    "n": "Inchgower",
    "r": 2,
    "a": 57.66239,
    "b": -2.96425,
    "loc": "Бакки, побережье залива Мори-Ферт",
    "items": [
      80
    ],
    "about": "Построена в 1871 году. Значительная часть спиртов идёт в купажи, а собственный 14-летний релиз вышел в серии Flora & Fauna.",
    "source": "https://en.wikipedia.org/wiki/Inchgower_distillery"
  },
  {
    "n": "Kaikyo",
    "r": 22,
    "a": 34.64478,
    "b": 135.01212,
    "loc": "Акаси, площадка производителя Hatozaki. В купаже могут быть импортные спирты.",
    "items": [
      81
    ],
    "about": "С 2017 года здесь перегоняют виски на территории семейного предприятия, известного производством саке. Название Hatozaki отсылает к маяку в Акаси.",
    "source": "https://www.whisky.com/whisky-database/distilleries/details/kaikyo.html"
  },
  {
    "n": "Ailsa Bay",
    "r": 3,
    "a": 55.2618,
    "b": -4.8335,
    "loc": "Комплекс Girvan на побережье Эршира. Здесь же производят зерновой виски для Grant’s.",
    "items": [
      82,
      83
    ],
    "about": "Солодовую вискикурню построили в 2007 году на территории зернового завода Girvan. На площадке получают спирты с разной интенсивностью торфяного дыма.",
    "source": "https://www.whisky.com/whisky-database/distilleries/details/ailsa-bay.html"
  },
  {
    "n": "Balblair",
    "r": 1,
    "a": 57.84047,
    "b": -4.18042,
    "loc": "Эддертон, берег залива Дорнох-Ферт",
    "items": [
      84
    ],
    "about": "Основана в 1790 году. В 1894 году производство перенесли ближе к железной дороге, сохранив прежний источник воды.",
    "source": "https://en.wikipedia.org/wiki/Balblair_distillery"
  },
  {
    "n": "Dalwhinnie",
    "r": 1,
    "a": 56.94013,
    "b": -4.23806,
    "loc": "Перевал Драмохтер, у озера Лох-Эрихт",
    "items": [
      85
    ],
    "about": "Первые спирты получили в 1898 году. На высоте около 350 метров над уровнем моря вискикурня служит ещё и метеостанцией.",
    "source": "https://en.wikipedia.org/wiki/Dalwhinnie_distillery"
  },
  {
    "n": "Bunnahabhain",
    "r": 0,
    "a": 55.88323,
    "b": -6.12626,
    "loc": "Северо-восток Айлы, напротив острова Джура",
    "items": [
      86
    ],
    "about": "Основана в 1881 году. В отличие от многих соседей на Айле, для основной линейки здесь используют почти не окуренный торфом солод.",
    "source": "https://en.wikipedia.org/wiki/Bunnahabhain_distillery"
  },
  {
    "n": "Knockdhu",
    "r": 1,
    "a": 57.56333,
    "b": -2.75917,
    "loc": "Деревня Нок, у подножия Нок-Хилл",
    "items": [
      87
    ],
    "about": "Перегонку начали в 1894 году. Солодовый виски продают под именем anCnoc, чтобы его не путали с продукцией Knockando.",
    "source": "https://en.wikipedia.org/wiki/Knockdhu_distillery"
  },
  {
    "n": "Yoichi",
    "r": 23,
    "a": 43.18722,
    "b": 140.79167,
    "loc": "Город Йоити, первая вискикурня Nikka. Для купажей отмечена историческая площадка марки.",
    "items": [
      88,
      89,
      90
    ],
    "about": "Масатака Такэцуру основал вискикурню в 1934 году. Кубы до сих пор нагревают прямым огнём на угле.",
    "source": "https://en.wikipedia.org/wiki/Yoichi_distillery"
  },
  {
    "n": "Cardhu",
    "r": 2,
    "a": 57.47047,
    "b": -3.35006,
    "loc": "Нокандо. Одна из ключевых вискикурен марки Johnnie Walker, состав купажей различается.",
    "items": [
      91,
      92,
      93
    ],
    "about": "В 1824 году Джон и Хелен Камминг получили лицензию. Управление производством позднее перешло к их невестке Элизабет.",
    "source": "https://www.whisky.com/whisky-database/distilleries/details/cardhu.html"
  },
  {
    "n": "Gortinore",
    "r": 24,
    "a": 52.2068,
    "b": -7.4225,
    "loc": "Килмактомас, город проекта Gortinore. Отмечен населённый пункт, место дистилляции спиртов не подтверждено.",
    "items": [
      94,
      95
    ],
    "about": "Natterjack выпускают с 2019 года. Для основной версии используют смесь кукурузы и соложёного ячменя с финишем в новом американском дубе.",
    "source": "https://www.natterjack.com/whiskey"
  },
  {
    "n": "Glenrothes",
    "r": 2,
    "a": 57.52643,
    "b": -3.21528,
    "loc": "Ротс, историческая связь с купажем Cutty Sark",
    "items": [
      96
    ],
    "about": "Первая перегонка прошла в декабре 1879 года. Вискикурня долго выпускала солодовый виски с указанием года дистилляции вместо возраста.",
    "source": "https://www.whisky.com/whisky-database/distilleries/details/glenrothes.html"
  },
  {
    "n": "Narach",
    "r": 25,
    "a": 54.93361,
    "b": 26.68861,
    "loc": "Агрогородок Нарочь, Заводская, 58. Метка указывает на населённый пункт.",
    "items": [
      97
    ],
    "about": "История винокурни начинается в 1845 году. В начале XX века на месте деревянного здания возвели каменную винокурню.",
    "source": "https://www.narochdistillery.by/o-kompanii/"
  },
  {
    "n": "Noy",
    "r": 26,
    "a": 40.17363,
    "b": 44.50118,
    "loc": "Ереванский комбинат «Арарат», производитель Old Clark",
    "items": [
      98
    ],
    "about": "Комбинат ведёт историю с 1877 года. Помимо коньяков и вина предприятие выпускало трёхлетний виски Old Clark.",
    "source": "https://en.wikipedia.org/wiki/Yerevan_Ararat_Brandy_Factory"
  }
];
const aliases=[
  "ардбег",
  "лагавулин уайт хорс",
  "лафройг лафроиг",
  "боумор бомор боумоур",
  "талискер",
  "хайленд парк",
  "гленморанджи гленморанжи",
  "далмор",
  "обан обэн",
  "гленфиддик гленфиддих",
  "гленливет",
  "макаллан макалан",
  "аберлауэр аберлор",
  "балвени",
  "окентошен аухентошан",
  "гленкинчи",
  "спрингбанк спрингбэнк",
  "глен скотия глен скотиа",
  "арран лохранза",
  "палтни пултни",
  "бушмилс бушмилз",
  "мидлтон редбрест редбрэст джемесон джеймсон пэдди",
  "вайлд терки уайлд тёрки",
  "мейкерс марк мэйкерс марк",
  "ямазаки ямадзаки ямасаки сантори",
  "хакушу хакусю сантори",
  "кули коннемара коннемарра",
  "крагганмор крэгганмор",
  "джек дэниэлс джек дениэлс",
  "талламор дью тулламор",
  "торавайг тораваг торавай",
  "лайчжоу лайжоу",
  "рампур роял рантамбор",
  "стратайла стратисла чивас ригал",
  "тилинг",
  "джим бим",
  "даффтаун синглтон",
  "глен морей глен морэ",
  "гленфарклас",
  "бенриах бенриак",
  "октройск отруск охройск балмор дру",
  "кавалан",
  "гленбурги баллантайнс балантайнс",
  "миягикё миягикио никка",
  "каол ила куул айла",
  "джура юра",
  "томинтул томинтоул",
  "эдрадур эрадур",
  "милк энд хани mh",
  "блэр атол беллс бэллс",
  "хадсон гудзон татлтаун",
  "волфберн вольфберн вулфберн",
  "томатин",
  "бладнох бладнок",
  "крейгеллахи крейгеллаки",
  "бенромах бенромак",
  "бруклади брухлади порт шарлотт",
  "макдафф глен деверон",
  "кемля кемлянский",
  "пендерин пендерын",
  "таллибардин туллибардин",
  "инчгоуэр инчгауэр",
  "кайкё хатозаки хатодзаки",
  "эйлса бей гирван грантс аэрстоун",
  "балблэр бэлблейр балблейр",
  "далвинни далуинни",
  "бунахавен буннахавен бунахабэн",
  "нокду анок аннок",
  "йоичи йоити никка такецуру",
  "карду джонни уокер джони уокер",
  "гортинор наттерджек",
  "гленротес катти сарк",
  "нарочь нароч",
  "ной олд кларк"
];
const types=[
  "Южный берег Айлы",
  "Скалистая бухта",
  "Прибрежная низина",
  "Побережье залива Лох-Индаал",
  "Морской залив у гор Куиллин",
  "Холмистый юг острова Мейнленд",
  "Низкий берег залива",
  "Прибрежная равнина",
  "Узкая полоса между заливом и холмами",
  "Речная долина среди холмов",
  "Долина у подножия гор",
  "Склон над рекой Спей",
  "Долина Спея",
  "Долина реки Фиддик",
  "Склон над долиной Клайда",
  "Холмистая сельская местность",
  "Низина у бухты",
  "Низина у бухты",
  "Долина на севере гористого острова",
  "Низкое побережье Кейтнесса",
  "Ирландский односолодовый виски",
  "Ирландский виски",
  "Кентуккийский бурбон",
  "Кентуккийский бурбон",
  "Японский односолодовый виски",
  "Японский односолодовый виски",
  "Торфяной ирландский односолодовый виски",
  "Шотландский солодовый виски",
  "Виски Теннесси",
  "Ирландский виски",
  "Шотландское нагорье",
  "Китайский виски",
  "Индийский купаж",
  "Шотландский солодовый виски",
  "Ирландский виски",
  "Кентуккийский бурбон",
  "Шотландский солодовый виски",
  "Шотландский солодовый виски",
  "Шотландский солодовый виски",
  "Шотландский солодовый виски",
  "Шотландский солодовый виски",
  "Тайваньский односолодовый виски",
  "Шотландский солодовый виски",
  "Японский виски",
  "Остров Айла",
  "Шотландское нагорье",
  "Шотландский солодовый виски",
  "Шотландское нагорье",
  "Израильский виски",
  "Шотландское нагорье",
  "Американский виски",
  "Шотландское нагорье",
  "Шотландское нагорье",
  "Шотландская низменность",
  "Шотландский солодовый виски",
  "Шотландский солодовый виски",
  "Остров Айла",
  "Шотландское нагорье",
  "Российский виски",
  "Валлийский виски",
  "Шотландское нагорье",
  "Шотландский солодовый виски",
  "Японская марка",
  "Шотландская низменность",
  "Шотландское нагорье",
  "Шотландское нагорье",
  "Остров Айла",
  "Шотландское нагорье",
  "Японский виски",
  "Шотландский солодовый виски",
  "Ирландская марка",
  "Шотландский солодовый виски",
  "Белорусский виски",
  "Армянский виски"
];
const P=[
  {
    "n": "Ardbeg 10",
    "url": "https://decanter.ru/product/ardbeg-10-yo-id5287",
    "price": 7500,
    "src": "https://www.enotecacorona.com/spirits/16863-whisky-ardbeg-ten-70cl.html",
    "ml": 700,
    "videos": [
      "z0wrujQgReY"
    ],
    "note": "АлкорИтм хвалит торфяной дым. В The Whiskey Wash за ним различают ваниль, лайм и зелёное яблоко.",
    "noteUrl": "https://thewhiskeywash.com/whiskey-reviews/review-ardbeg10-year-old-review-2025/",
    "review": {
      "id": "6gD3Ys6wV2Y",
      "author": "Whiskey is a Journey",
      "title": "Sip It or Skip It: Ardbeg 10 Single Malt Scotch"
    }
  },
  {
    "n": "Lagavulin 16",
    "url": "https://decanter.ru/product/lagavulin-16-years-old-id245221",
    "price": 12680,
    "src": "https://www.vinumnobile.de/lagavulin-single-malt-scotch-whisky-16yo.html",
    "ml": 700,
    "videos": [
      "hQ9NiVcsHDk"
    ],
    "note": "WhiskyNotes описывает маслянистый вкус, в котором дым и травы сменяются сладостью и солью.",
    "noteUrl": "https://www.whiskynotes.be/2012/lagavulin/lagavulin-16-years/",
    "review": {
      "id": "QtUSxUwCqlg",
      "author": "Whisky.com",
      "title": "Lagavulin 16 Years | Whisky Review"
    }
  },
  {
    "n": "Laphroaig 10",
    "url": "https://decanter.ru/product/laphroaig-10-years-old-id266553",
    "price": 6660,
    "src": "https://shop.klauss.de/products/laphroaig-10-jahre-single-malt-scotch-whisky-0-7-liter",
    "ml": 700,
    "videos": [
      "Py6VocrXzCY"
    ],
    "note": "АлкорИтм сравнивает аромат с йодом. В The Whiskey Wash отмечают и сладость, которая постепенно уступает дыму.",
    "noteUrl": "https://thewhiskeywash.com/whiskey-reviews/whisky-review-whiskey-whisky-review-laphroaig-10-year-old-laphroaig-10-distillery/",
    "review": {
      "id": "HwlWxKM04sk",
      "author": "Whiskey Aficionado Trevor Johnston",
      "title": "The Real Truth About Laphroaig 10 (And Why It's So Polarizing!)"
    }
  },
  {
    "n": "Bowmore 12",
    "url": "https://decanter.ru/product/bowmore-12-years-id3350",
    "price": 6360,
    "src": "https://spiritly.com/products/bowmore-12-years-whisky",
    "ml": 700,
    "note": "За тёплым дымом чувствуются печёный ананас и банан, в послевкусии — вересковый мёд.",
    "noteUrl": "https://www.whiskynotes.be/2019/bowmore/bowmore-12-years/",
    "review": {
      "id": "G0xSUID_UrM",
      "author": "Whiskey is a Journey",
      "title": "Sip It or Skip It: Bowmore 12"
    }
  },
  {
    "n": "Talisker 10",
    "url": "https://decanter.ru/product/talisker-10-years-old-id244854",
    "price": 6600,
    "src": "https://www.finescottishhampers.com/scottish-whisky-bottles/talisker-10-year-old-whisky-70cl/",
    "ml": 700,
    "videos": [
      "6Yl5xlehTzM"
    ],
    "note": "В аромате — морская соль и водоросли, во вкусе — чёрный перец и пепел.",
    "noteUrl": "https://www.whiskynotes.be/2022/talisker/talisker-10-year-old-2022/",
    "review": {
      "id": "hExnnnwFEyg",
      "author": "Whiskey is a Journey",
      "title": "Talisker 10: Single Malt Scotch Whisky"
    }
  },
  {
    "n": "Highland Park 12",
    "url": "https://decanter.ru/product/highland-park-aged-12-years-id2229",
    "price": 10430,
    "src": "https://www.tastingcollection.com/nl_en/highland-park-12-years-70cl.html",
    "ml": 700,
    "review": {
      "id": "yaJItY0J5hM",
      "author": "Whisky.com",
      "title": "Highland Park Spicy & Well Rounded 12 Years | Whisky Review"
    }
  },
  {
    "n": "Glenmorangie Original 12",
    "url": "https://decanter.ru/product/glenmorangie-the-original-12-years-old-id261148",
    "price": 5140,
    "src": "https://www.thecorkscrew.ie/products/glenmorangie-original-12-year-old-70cl",
    "ml": 700,
    "review": {
      "id": "ArqNvFWyG-Q",
      "author": "Whisky.com",
      "title": "Glenmorangie Original 12 Years | Whisky Review"
    }
  },
  {
    "n": "Dalmore 12",
    "url": "https://decanter.ru/product/dalmore-12-years-old-id4044",
    "price": 9890,
    "src": "https://www.rob-brussels.be/fr/a-ap-wheco-2270.html",
    "ml": 700,
    "videos": [
      "Rc4PQZaihpw"
    ],
    "note": "АлкорИтм высоко оценивает этот релиз. В The Whiskey Wash отмечают, что изюм и печёные фрукты ярче в аромате, чем во вкусе.",
    "noteUrl": "https://thewhiskeywash.com/scotch-whiskey/whisky-review-dalmore/",
    "review": {
      "id": "V8k2k3v88dE",
      "author": "Whisky.com",
      "title": "Whisky Review/Tasting: Dalmore 12 Years"
    }
  },
  {
    "n": "Oban 14",
    "url": "https://decanter.ru/product/oban-14-years-old-id247636",
    "price": 10560,
    "src": "https://www.bbfoodservice.co.uk/product/465494-1",
    "ml": 700,
    "review": {
      "id": "OxNI6S04eYM",
      "author": "Whiskey Vault",
      "title": "Whiskey Vault Ep 145: Oban 14 Single Malt Review and Tasting with Laphroaig and Lismore Cameo"
    }
  },
  {
    "n": "Glenfiddich 12",
    "url": "https://decanter.ru/product/glenfiddich-malt-scotch-whisky-12-yo-id12899",
    "price": 5510,
    "src": "https://elcatador.com/products/glenfiddich-12-anos",
    "ml": 700,
    "videos": [
      "1xyv9Ag3JSE",
      "dVedgSDJm0Q"
    ],
    "note": "В аромате ириска и карамель соседствуют с лимонной свежестью.",
    "noteUrl": "https://thewhiskeywash.com/scotch-whiskey/scotch-whisky-review-glenfiddich-12-year-old/",
    "review": {
      "id": "OUblzUWbXfE",
      "author": "Whisky Impressions",
      "title": "Glenfiddich 12 yo whisky Review / Tasting (single malt)"
    }
  },
  {
    "n": "Glenlivet 12",
    "url": "https://decanter.ru/product/glenlivet-12-years-old-double-oak-id247234",
    "price": 6200,
    "src": "https://whisky.nl/glenlivet-12-years-70cl.html",
    "ml": 700,
    "videos": [
      "kAHgmnulCqM"
    ],
    "note": "В аромате заметны яблоко и груша, во вкусе — ваниль, абрикос и сладкие ноты дуба.",
    "noteUrl": "https://thewhiskeywash.com/whiskey-articles/how-to-drink-the-glenlivet-12-year-old-getting-the-best-out-of-a-40-scotch/",
    "review": {
      "id": "V7zr7vG5FY0",
      "author": "Scotch 4 Dummies",
      "title": "The Glenlivet 12 Year Review: Is It Still Worth It?"
    },
    "variant": "Double Oak"
  },
  {
    "n": "Macallan Double Cask 12",
    "url": "https://decanter.ru/product/macallan-double-cask-12-years-old-id15253",
    "price": 13540,
    "src": "https://www.themacallan.com/en-us/single-malt-scotch-whisky/double-cask-12-years-old-2018-2024",
    "ml": 700,
    "videos": [
      "_izLb133q3k"
    ],
    "review": {
      "id": "jliXu2ljroY",
      "author": "Whisky.com",
      "title": "Macallan Double Cask 12 Years | Whisky Review"
    }
  },
  {
    "n": "Aberlour 12",
    "url": "https://decanter.ru/product/aberlour-12-years-old-id4950",
    "price": 5980,
    "src": "https://www.609.com.tw/Product/110036",
    "ml": 700,
    "videos": [
      "Dj-p7Ir3Pkk"
    ],
    "review": {
      "id": "_kJRBFtSPio",
      "author": "Whiskey Vault",
      "title": "How to Drink Whisky - Aberlour 12"
    }
  },
  {
    "n": "Balvenie Doublewood 12",
    "url": "https://decanter.ru/product/balvenie-doublewood-12-yo-malt-scotch-whisky-id3999",
    "price": 8824,
    "src": "https://shop.us.thebalvenie.com/products/the-balvenie-doublewood-12",
    "ml": 700,
    "review": {
      "id": "MWPzYmca3Yg",
      "author": "The Whiskey Dictionary",
      "title": "The Balvenie - Doublewood 12 Year | The Whiskey Dictionary"
    }
  },
  {
    "n": "Auchentoshan American Oak",
    "url": "https://decanter.ru/product/auchentoshan-american-oak-id6832",
    "price": 3990,
    "src": "https://www.liquorland.com.au/spirits/auchentoshan-american-oak-single-malt-whisky-700ml_2743630",
    "ml": 700,
    "review": {
      "id": "P5n3bot95cY",
      "author": "Whisky.com",
      "title": "Auchentoshan American Oak"
    }
  },
  {
    "n": "Glenkinchie 12",
    "url": "https://decanter.ru/product/glenkinchie-12-years-old-id2161",
    "price": 8590,
    "src": "https://spiritory.com/glenkinchie-12-years-old-single-malt-whisky",
    "ml": 750,
    "videos": [
      "dqmfn1D2qAo"
    ],
    "review": {
      "id": "Ljb4ovlA7fI",
      "author": "Whisky.com",
      "title": "Glenkinchie 12 years"
    },
    "status": "BackOrder"
  },
  {
    "n": "Springbank 10",
    "url": "https://vinotheque.ru/catalog/krepkiy_alkogol/viski/viski_springbank_10_let_0_7_l_p_u/",
    "price": 8990,
    "src": "https://grainvine.com/products/springbank-10-years-old-campbeltown-single-malt-scotch-whisky",
    "ml": 700,
    "note": "В розливе 2021 года обозреватель отмечает восковую текстуру, грейпфрут и лайм, затем дым и перец.",
    "noteUrl": "https://www.whiskynotes.be/2022/springbank/springbank-10-12-15-18-years-2021/",
    "review": {
      "id": "n8rF_139Z0o",
      "author": "Whiskey is a Journey",
      "title": "Springbank 10: Single Malt Scotch Whisky"
    }
  },
  {
    "n": "Glen Scotia Double Cask",
    "url": "https://decanter.ru/product/glen-scotia-double-cask-id80716",
    "price": 6110,
    "src": "https://www.alfadrink.ro/produse/single-malt-scotch-whisky/glen-scotia-double-cask-07l",
    "ml": 700,
    "review": {
      "id": "3ulrYUEzpk8",
      "author": "Whisky.com",
      "title": "Glen Scotia Double Cask | Whisky Review"
    }
  },
  {
    "n": "Arran 10",
    "url": "https://decanter.ru/product/arran-10-years-id3360",
    "price": 6830,
    "src": "https://www.whiskybrother.com/products/arran-10-year-old-scotch-whisky",
    "ml": 700,
    "review": {
      "id": "R8OEkgQSX3g",
      "author": "Whiskey is a Journey",
      "title": "Sip It or Skip It: Arran 10"
    }
  },
  {
    "n": "Old Pulteney 12",
    "url": "https://decanter.ru/product/old-pulteney-12-years-old-id105267",
    "price": 5730,
    "src": "https://www.dirckiii.nl/old-pulteney-12-years-single-malt-70-cl",
    "ml": 700,
    "review": {
      "id": "s901nujmg1w",
      "author": "Casks-n-Que",
      "title": "Why This Scotch is a Winner! Old Pulteney 12"
    }
  },
  {
    "n": "Glenfiddich 15",
    "url": "https://decanter.ru/product/glenfiddich-malt-scotch-whisky-15-yo-id132959",
    "price": 9090,
    "src": "https://www.liquoronbroadway.com/products/glenfiddich-single-malt-15-year-old",
    "ml": 700,
    "review": {
      "id": "C8VR61PkShQ",
      "author": "McIntyre's Malts",
      "title": "What does GLENFIDDICH 15 TASTE like? Let's find out"
    }
  },
  {
    "n": "Ardbeg Uigeadail",
    "url": "https://decanter.ru/product/ardbeg-uigeadail-id5286",
    "price": 11240,
    "src": "https://www.winerelique.com/ardbeg-uigeadail-scotch-whisky-700ml-bottle.html",
    "ml": 700,
    "videos": [
      "U9R3r9xRh6I"
    ],
    "note": "АлкорИтм выделяет торфяной дым. В The Whiskey Wash к нему добавляют табак, кожу и кофе тёмной обжарки.",
    "noteUrl": "https://thewhiskeywash.com/scotch-whiskey/whisky-review-ardbeg-uigeadail/",
    "review": {
      "id": "vRhCb-VIagg",
      "author": "Whisky.com",
      "title": "Whisky Review/Tasting: Ardbeg Uigeadail"
    },
    "status": "BackOrder"
  },
  {
    "n": "Talisker Skye",
    "url": "https://decanter.ru/product/talisker-skye-id106275",
    "price": 5300,
    "src": "https://www.paramountliquor.com.au/products/talisker-skye-single-malt-whisky-700ml-75021",
    "ml": 700,
    "review": {
      "id": "EWUwgXD6soQ",
      "author": "Whisky.com",
      "title": "Talisker Skye | Whisky Review"
    }
  },
  {
    "n": "Glenmorangie Lasanta 12",
    "url": "https://decanter.ru/product/glenmorangie-the-lasanta-12-years-id125471",
    "price": 6850,
    "src": "https://lostnliquor.com/products/glenmorangie-the-lasanta-12-year-highland-single-malt-scotch-whisky",
    "ml": 700,
    "review": {
      "id": "_WuAsjnKVJg",
      "author": "Мир Качественного Алкоголя",
      "title": "Glenmorangie Lasanta 12 - Обзор Односолодового виски (Гленморанджи Ласанта 12 лет)"
    },
    "status": "BackOrder"
  },
  {
    "n": "Bushmills 10",
    "url": "https://decanter.ru/product/bushmills-10-yo-id2055",
    "price": 5920,
    "src": "https://spiritory.com/bushmills-10-years-old",
    "ml": 700,
    "review": {
      "id": "6FeNbqVzOQo",
      "author": "Whisky.com",
      "title": "Bushmills 10 Years | Whiskey Review"
    }
  },
  {
    "n": "Redbreast 12",
    "url": "https://decanter.ru/product/redbreast-12-yo-id5332",
    "price": 8700,
    "src": "https://whisky.nl/redbreast-12-years-70cl.html",
    "ml": 700,
    "note": "Хересную сладость сменяют перечные и травянистые ноты. Послевкусие долгое, согревающее.",
    "noteUrl": "https://thewhiskeywash.com/reviews/whiskey-review-redbreast-12/",
    "review": {
      "id": "I6stmin_260",
      "author": "Whiskey Vault",
      "title": "Ep 193: Redbreast 12 Irish Whiskey Review and Tasting with Jameson and Green Spot Comparison"
    },
    "status": "BackOrder"
  },
  {
    "n": "Wild Turkey 101",
    "url": "https://decanter.ru/product/wild-turkey-101-id12675",
    "price": 6800,
    "src": "https://www.finestore.ro/wild-turkey-101-proof-07l",
    "ml": 700,
    "note": "101 proof соответствует 50,5% алкоголя.",
    "review": {
      "id": "azTLMVsD62Q",
      "author": "Bourbon Junkies",
      "title": "Is Wild Turkey 101 Still The Best Value in Bourbon?"
    },
    "status": "BackOrder"
  },
  {
    "n": "Maker’s Mark",
    "url": "https://decanter.ru/product/makers-mark-id2067",
    "price": 3580,
    "src": "https://shop.supervalu.ie/product/markers-mark-bourbon-whisky-70-cl-id-1028090000",
    "ml": 700,
    "videos": [
      "oh5hKiPAZ-E",
      "3fFnJoXzMng"
    ],
    "review": {
      "id": "6sLF1xPKvd8",
      "author": "Whiskey Wars",
      "title": "Maker's Mark Review - A very popular Bourbon - How good is it ?"
    }
  },
  {
    "n": "Yamazaki 12",
    "url": "https://decanter.ru/product/suntory-yamazaki-12-years-id3306",
    "price": 30000,
    "src": "https://barrelsandbeyondph.com/products/the-yamazaki-12yo-70cl",
    "ml": 700,
    "review": {
      "id": "6mKcdy8yQWg",
      "author": "Uncensored Whiskey Reviews",
      "title": "The Yamazaki 12 Year Re-Review"
    }
  },
  {
    "n": "Suntory Hakushu 12",
    "url": "https://decanter.ru/product/suntory-hakushu-12-years-id3366",
    "price": 30000,
    "src": "https://www.paulsliquor.com.au/products/suntory-hakushu-12-year-old-single-malt-japanese-whisky-700ml",
    "ml": 700,
    "review": {
      "id": "-DxTkTrrbto",
      "author": "Whiskey is a Journey",
      "title": "Sip It or Skip It: Hakushu 12 Japanese Single Malt Whisky"
    }
  },
  {
    "n": "Connemara Peated Single Malt",
    "url": "https://decanter.ru/product/connemara-peated-single-malt-id263066",
    "price": 4660,
    "src": "https://whisky.nl/connemara-original-70cl.html",
    "ml": 700,
    "videos": [
      "SlnoJtkBA_Y"
    ],
    "review": {
      "id": "UjiK-2YLONo",
      "author": "Whisky.com",
      "title": "Connemara Original"
    },
    "status": "BackOrder"
  },
  {
    "n": "Cragganmore 12",
    "videos": [
      "BIBRxZoutEg",
      "mmmqr06W76s"
    ],
    "url": "https://decanter.ru/product/cragganmore-12-years-old-id246947",
    "ml": 700,
    "price": 7890,
    "note": "АлкорИтму этот релиз не понравился. WhiskyNotes хвалит аромат абрикоса и мёда, но отмечает горечь во вкусе.",
    "noteUrl": "https://www.whiskynotes.be/2018/cragganmore/cragganmore-12-years/",
    "review": {
      "id": "EyBhrmdMQT8",
      "author": "Whisky.com",
      "title": "Whisky Review/Tasting: Cragganmore 12 years"
    }
  },
  {
    "n": "Jack Daniel’s",
    "videos": [
      "WFI9opd7Jwg",
      "3fFnJoXzMng"
    ],
    "url": "https://decanter.ru/product/jack-daniels-no-7-tennessee-id2072",
    "ml": 700,
    "price": 2500,
    "variant": "Old No. 7",
    "review": {
      "id": "fridhw47nhI",
      "author": "Whisky.com",
      "title": "Whiskey Review/Tasting: Jack Daniel's Old No 7"
    }
  },
  {
    "n": "Jack Daniel’s Single Barrel",
    "videos": [
      "PmQ6gHw6qOs"
    ],
    "url": "https://decanter.ru/product/jack-daniels-single-barrel-id848",
    "ml": 750,
    "price": 7330,
    "review": {
      "id": "lPbnAYEGGJY",
      "author": "Whisky.com",
      "title": "Jack Daniel's Single Barrel | Whiskey Review"
    }
  },
  {
    "n": "Tullamore D.E.W. 18",
    "videos": [
      "dWHbwGKjhg4"
    ],
    "url": "https://alkowine.ru/viski-tullamore-dew-18-years-old-07-l/",
    "ml": 700,
    "price": 13600,
    "review": {
      "id": "4A4Tn8uu3ik",
      "author": "АЛКОПАРФЮМЕР",
      "title": "TULLAMORE DEW 18 / дегустация ирландского виски в День святого Патрика"
    }
  },
  {
    "n": "Tullamore D.E.W. 10 Single Malt",
    "videos": [
      "6KvvbNAQ85M"
    ],
    "url": "https://winecantina.ru/catalog/whisky/talmor_dyu_10_letniy_v_podarochnoy_korobke_700_ml/",
    "ml": 700,
    "price": 3591,
    "status": "OutOfStock"
  },
  {
    "n": "Torabhaig",
    "videos": [
      "mhsQkDQpRiQ"
    ],
    "url": "https://decanter.ru/product/torabhaig-allt-gleann-legacy-series-batch-strength-id251933",
    "ml": 700,
    "price": 10710,
    "variant": "Allt Gleann Legacy Series Batch Strength",
    "review": {
      "id": "ZNvd1zigBzg",
      "author": "Whiskey Vault",
      "title": "Torabhaig Single Malt Review"
    }
  },
  {
    "n": "Laizhou Single Malt",
    "videos": [
      "VZIhWvG355Q",
      "H6lQwn3JIFA"
    ],
    "url": "https://www.homeofmalts.com/en/29866/laizhou-px-sherry-cask-cask-strength-chinese-single-malt-whisky",
    "ml": 700,
    "price": 94.99,
    "currency": "EUR",
    "variant": "PX Sherry Cask · Cask Strength",
    "review": {
      "id": "sHZpXyzLPf0",
      "author": "The Whisky Scribe",
      "title": "China’s Laizhou Distillery – Single Malts That Shocked Me!"
    }
  },
  {
    "n": "Royal Ranthambore",
    "videos": [
      "jLnkf4jbLdM"
    ],
    "url": "https://decanter.ru/product/royal-ranthambore-id263796",
    "ml": 750,
    "price": 4640,
    "status": "BackOrder",
    "review": {
      "id": "PdbWAP2XqeE",
      "author": "Whisky reviews English",
      "title": "Royal ranthambore whisky review english"
    }
  },
  {
    "n": "Chivas Regal 12",
    "videos": [
      "zNpYZlHYzjw"
    ],
    "url": "https://decanter.ru/product/chivas-regal-12-yo-id725",
    "ml": 700,
    "price": 4020,
    "review": {
      "id": "ikA5un1MuMI",
      "author": "Whiskey Vault",
      "title": "Chivas Regal 12 Scotch Whisky Review"
    }
  },
  {
    "n": "Teeling Whiskey",
    "videos": [
      "3YwcpADevd4",
      "l4oBHgkkuu8"
    ],
    "url": "https://decanter.ru/product/teeling-irish-whiskey-blend-id242558",
    "ml": 700,
    "price": 4300,
    "variant": "Teeling Irish Whiskey Blend",
    "review": {
      "id": "XE6OyERBF5U",
      "author": "Whisky.com",
      "title": "Whiskey Review/Tasting: Teeling - The Spirit of Dublin"
    }
  },
  {
    "n": "Jim Beam",
    "videos": [
      "FeKMp-564y8",
      "3fFnJoXzMng"
    ],
    "url": "https://decanter.ru/product/jim-beam-id1366",
    "ml": 750,
    "price": 2040,
    "variant": "White Label",
    "review": {
      "id": "E8xe35e516A",
      "author": "Whiskey Vault",
      "title": "Jim Beam [White Label] Review"
    }
  },
  {
    "n": "Jim Beam Double Oak",
    "videos": [
      "k6Ebpmlgn8k"
    ],
    "url": "https://decanter.ru/product/jim-beam-double-oak-id14040",
    "ml": 700,
    "price": 4310,
    "review": {
      "id": "sXhB-U3Ox5k",
      "author": "Whiskey Vault",
      "title": "Jim Beam Double Oak Review"
    }
  },
  {
    "n": "Jim Beam Black Triple Aged",
    "videos": [
      "PmQ6gHw6qOs"
    ],
    "url": "https://decanter.ru/product/jim-beam-black-triple-aged-6-years-old-id179608",
    "ml": 1000,
    "price": 4260,
    "status": "BackOrder"
  },
  {
    "n": "The Singleton 12",
    "videos": [
      "hUre-V0Qcr4"
    ],
    "url": "https://decanter.ru/product/singleton-luscious-nectar-12-years-old-id254495",
    "ml": 700,
    "price": 4470,
    "variant": "Luscious Nectar",
    "review": {
      "id": "p4OjK0dQn6w",
      "author": "Погребок",
      "title": "Шотландский виски Singleton 12 Dufftown, вы рыбов продаете? Обзор 18+"
    }
  },
  {
    "n": "The Singleton of Dufftown 17 Special Release",
    "videos": [
      "aZkc1NNpBG8"
    ],
    "url": "https://decanter.ru/product/the-singleton-17-years-old-special-release-2020-id169764",
    "ml": 700,
    "price": 18940,
    "review": {
      "id": "TEFVVr6kVvk",
      "author": "Malt Activist",
      "title": "(WHISKY BLOGGER HAS MELTDOWN) SINGLETON 17 DIAGEO SPECIAL RELEASE 2020 review by Malt Activist"
    }
  },
  {
    "n": "Glen Moray 12",
    "videos": [
      "09L767qGtjA"
    ],
    "url": "https://decanter.ru/product/glen-moray-12-years-id103497",
    "ml": 700,
    "price": 3750,
    "review": {
      "id": "U4oe-DqwYlc",
      "author": "Whisky.com",
      "title": "Glen Moray 12 years | Whisky Review"
    }
  },
  {
    "n": "Glenfarclas 16",
    "videos": [
      "g6w8EZaNcN8"
    ],
    "url": "https://decanter.ru/product/glenfarclas-16-years-old-sherry-cask-matured-id272341",
    "ml": 700,
    "price": 14000,
    "review": {
      "id": "fl-3JyCTAao",
      "author": "Whisky.com",
      "title": "Glenfarclas 16 Years | Whisky Review"
    }
  },
  {
    "n": "Benriach The Original Ten",
    "videos": [
      "eRGdjd6g55E"
    ],
    "url": "https://decanter.ru/product/benriach-the-original-ten-id195000",
    "ml": 700,
    "price": 6590,
    "note": "АлкорИтм находит вкус резким даже после выдержки в трёх типах бочек.",
    "review": {
      "id": "EQON-33sGnM",
      "author": "Whisky.com",
      "title": "Benriach The Original Ten 10 years old"
    }
  },
  {
    "n": "Auchroisk Octave",
    "videos": [
      "9mueljcb1pY"
    ],
    "url": "https://www.masterofmalt.com/whiskies/auchroisk-22-year-old-1988-the-octave-duncan-taylor-whisky/",
    "ml": 700,
    "price": 75.18,
    "currency": "GBP",
    "variant": "The Octave 1988 · 22 года"
  },
  {
    "n": "Balmore Dru 8",
    "videos": [
      "vp0xlK7j50Y"
    ],
    "url": "https://winecantina.ru/catalog/whisky/viski-balmore-dru-speyside-8-years-old-in-tube-0-7-l/",
    "ml": 700,
    "price": 5481
  },
  {
    "n": "Kavalan Solist Fino Sherry Cask",
    "videos": [
      "NjhDDhTuMls"
    ],
    "url": "https://decanter.ru/product/kavalan-solist-fino-sherry-cask-single-cask-id134068",
    "ml": 700,
    "price": 63120,
    "variant": "Single Cask 57,1%",
    "note": "Fino — сухой херес. Для этой серии используют бочки из-под него, крепость меняется от бочки к бочке.",
    "review": {
      "id": "qcDSzLRNIro",
      "author": "Whisky In The 6",
      "title": "Kavalan Fino Solist"
    }
  },
  {
    "n": "Kavalan Solist Port Cask 58,6%",
    "videos": [
      "CP4BR1okjAc"
    ],
    "url": "https://kuhns.shop/en/products/kavalan-solist-port-cask-taiwanese-single-malt-whisky-0-7l-alc-57-1-vol",
    "ml": 700,
    "price": 125.99,
    "note": "В плейлисте разливают версию 58,6%. Второй автор пробует бочку крепостью 57,1% и отмечает тёмную вишню, сливу и шоколад.",
    "review": {
      "id": "W2THXeGTQtM",
      "author": "Cask and a Glass",
      "title": "Kavalan Whisky Review - Solist Port Cask"
    },
    "currency": "EUR"
  },
  {
    "n": "Ballantine’s",
    "videos": [
      "STJFBUt-HFA"
    ],
    "url": "https://decanter.ru/product/ballantines-finest-id1451",
    "ml": 700,
    "price": 1900,
    "variant": "Finest",
    "review": {
      "id": "Fwcckf7Mx-w",
      "author": "Whiskey Vault",
      "title": "The Whisk(e)y Vault - Episode 57 - Ballantine's Blended Scotch"
    }
  },
  {
    "n": "Ballantine’s Shawna X",
    "videos": [
      "3fCJcbjI-tE"
    ],
    "url": "https://decanter.ru/product/ballantines-finest-shawna-x-limited-edition-id194563",
    "ml": 700,
    "price": 2910,
    "status": "OutOfStock"
  },
  {
    "n": "Nikka Coffey Grain",
    "videos": [
      "VCg_7vLqQIE"
    ],
    "url": "https://www.alcoplaza.ru/Whisky/nikka-coffey-grain-07",
    "ml": 700,
    "price": 8245,
    "note": "Coffey — фамилия изобретателя колонны для перегонки. К кофе название отношения не имеет.",
    "review": {
      "id": "T3px2AgQB-8",
      "author": "Whiskey is a Journey",
      "title": "Nikka Coffey Grain Whisky Review"
    }
  },
  {
    "n": "Stairsneach 5",
    "videos": [
      "_cYNGFxwfJY"
    ],
    "url": "https://kuper.ru/products/22260486-viski-aceo-spirits-stairsneach-islay-odnosolodovyy-700-ml-velikobritaniya-3f44b68",
    "ml": 700,
    "price": 3999.99
  },
  {
    "n": "Caol Ila 12",
    "videos": [
      "Fw3r1JD5tGo"
    ],
    "url": "https://decanter.ru/product/caol-ila-aged-12-years-old-id244701",
    "ml": 700,
    "price": 7910,
    "note": "АлкорИтм выделяет дым. В The Whiskey Wash также отмечают солоноватый вкус и свежую зелень.",
    "noteUrl": "https://thewhiskeywash.com/reviews/whisky-review-caol-ila-12-year-old/",
    "review": {
      "id": "GiLmp7PDL6Y",
      "author": "Whisky Shared",
      "title": "Caol Ila 12 Year Old Whisky Review"
    }
  },
  {
    "n": "Jura Winter Edition",
    "videos": [
      "9kE1KHIY-g4"
    ],
    "url": "https://decanter.ru/product/jura-winter-edition-id272179",
    "ml": 700,
    "price": 5540,
    "review": {
      "id": "v-NWMO1ZgME",
      "author": "Moa Nilsson",
      "title": "WINTER WHISKY? Jura Winter Edition Review (Scotch Highland Single Malt)"
    }
  },
  {
    "n": "Jura Journey",
    "videos": [
      "UKSHiX9vpoI"
    ],
    "url": "https://decanter.ru/product/isle-of-jura-journey-id105353",
    "ml": 700,
    "price": 3970,
    "status": "BackOrder",
    "review": {
      "id": "dkdEGGkl_Wc",
      "author": "The Crafty Drammers",
      "title": "Jura Journey and Ardmore Legacy are they cheap for a reason?"
    }
  },
  {
    "n": "Jura Gagarin",
    "videos": [
      "fovRZtRDqoU"
    ],
    "note": "«Гагарин» — название выпуска на День космонавтики. Независимый розлив Jura по этикетке определить не удалось."
  },
  {
    "n": "Tomintoul 10",
    "videos": [
      "bVCS2FXJJPs"
    ],
    "url": "https://decanter.ru/product/tomintoul-10-years-id80810",
    "ml": 700,
    "price": 7820,
    "status": "BackOrder",
    "note": "АлкорИтм отмечает мягкость и баланс. Malt Mondays ставит 75 из 100, а Whiskyfun выделяет в аромате яблоко и грушу.",
    "noteUrl": "https://www.whiskyfun.com/2024/A-Few-Tomintouls.html",
    "review": {
      "id": "NxTlc-1nTI4",
      "author": "Malt Mondays",
      "title": "Tomintoul 10 Review: Whisky Review #6"
    }
  },
  {
    "n": "Edradour 10",
    "videos": [
      "m1__YNQNhW0"
    ],
    "url": "https://decanter.ru/product/edradour-10-years-old-43-id274543",
    "ml": 700,
    "price": 13080,
    "review": {
      "id": "pzSRKJlSMcE",
      "author": "Whisky.com",
      "title": "Whisky Review/Tasting: Edradour 10 years"
    }
  },
  {
    "n": "M&H",
    "videos": [
      "SM1y_c61k0k"
    ],
    "url": "https://decanter.ru/product/m-h-classic-id185633",
    "ml": 700,
    "price": 5140,
    "variant": "Classic",
    "review": {
      "id": "5sLLvIAg7fo",
      "author": "Whiskey Vault",
      "title": "M&H Whisky Classic Single Malt Review"
    }
  },
  {
    "n": "Bell’s",
    "videos": [
      "7dYNNv6d02o"
    ],
    "url": "https://decanter.ru/product/bells-original-blended-scotch-id2699",
    "ml": 700,
    "price": 1850,
    "variant": "Original",
    "review": {
      "id": "nABOebGnSX4",
      "author": "The Single Malt Review",
      "title": "Bell's Blended Scotch Whisky: The Single Malt Review Episode 173"
    }
  },
  {
    "n": "Hudson Baby Bourbon",
    "videos": [
      "PmQ6gHw6qOs"
    ],
    "url": "https://www.masterofmalt.com/whiskies/tuthilltown-spirits/hudson-baby-bourbon-70cl-whiskey/",
    "ml": 700,
    "price": 49.95,
    "currency": "GBP",
    "review": {
      "id": "kjPjqNfeRlM",
      "author": "GreatDrams Whisky Reviews",
      "title": "Whisky Tastings / Review:  Hudson Baby Bourbon Video Review"
    }
  },
  {
    "n": "Hudson Manhattan Rye",
    "videos": [
      "PmQ6gHw6qOs"
    ],
    "url": "https://www.amathusdrinks.com/hudson-manhattan-rye",
    "ml": 700,
    "price": 49.96,
    "currency": "GBP",
    "review": {
      "id": "es2WU7MxONw",
      "author": "drinkswhisky",
      "title": "NEW YORK WHISKEY??? - HUDSON MANHATTAN RYE REVIEW"
    }
  },
  {
    "n": "Wolfburn Morven",
    "videos": [
      "5tuzymFlzqc"
    ],
    "url": "https://decanter.ru/product/wolfburn-morven-id111215",
    "ml": 700,
    "price": 6140,
    "review": {
      "id": "Y094ySoqvp0",
      "author": "Whisky.com",
      "title": "Wolfburn Morven | Whisky Review with Mark Westmorland"
    }
  },
  {
    "n": "Wolfburn Langskip",
    "videos": [
      "sqnV84DiyJ4"
    ],
    "url": "https://decanter.ru/product/wolfburn-langskip-id128685",
    "ml": 700,
    "price": 8180,
    "status": "BackOrder",
    "review": {
      "id": "erlwB7IfgZY",
      "author": "Whisky.com",
      "title": "Wolfburn Langskip | Whisky Review with Mark Westmorland"
    }
  },
  {
    "n": "Tomatin 14 Port Cask",
    "videos": [
      "sURkJJfGc4Q"
    ],
    "url": "https://decanter.ru/product/tomatin-12-yo-id6802",
    "ml": 700,
    "price": 15550,
    "note": "После основной выдержки виски проводит дополнительное время в бочках из-под портвейна.",
    "review": {
      "id": "79noHXkWJr4",
      "author": "Whisky.com",
      "title": "Whisky Review/Tasting: Tomatin 14 years"
    }
  },
  {
    "n": "Tomatin 12",
    "videos": [
      "kM-C6shISAs"
    ],
    "url": "https://decanter.ru/product/tomatin-12-years-id3311",
    "ml": 700,
    "price": 8140,
    "review": {
      "id": "0oVZe3u5sYc",
      "author": "Whisky.com",
      "title": "Tomatin 12 Years | Whisky Review"
    }
  },
  {
    "n": "Bladnoch Samsara",
    "videos": [
      "YbzgFFA56wk"
    ],
    "url": "https://decanter.ru/product/bladnoch-samsara-id153102",
    "ml": 700,
    "price": 13800,
    "review": {
      "id": "L9EcKVdQbhs",
      "author": "Whisky.com",
      "title": "Whisky Review/Tasting: Bladnoch Samsara"
    }
  },
  {
    "n": "Craigellachie",
    "videos": [
      "EKAi4roH8Vs"
    ],
    "url": "https://decanter.ru/product/craigellachie-13-years-id103150",
    "ml": 700,
    "price": 7250,
    "variant": "13 лет",
    "review": {
      "id": "bbV9gdjzSxY",
      "author": "Whiskey Vault",
      "title": "Whiskey Vault Ep 138: Craigellachie 13 Whisky Review and Tasting with Glenfarclas/Glencadam cameo"
    }
  },
  {
    "n": "Benromach 10",
    "videos": [
      "rd3JLIrQHKE"
    ],
    "url": "https://decanter.ru/product/benromach-10-yo-single-malt-id5608",
    "ml": 700,
    "price": 9680,
    "status": "BackOrder",
    "review": {
      "id": "Gx5D_fDNPgQ",
      "author": "Gwhisky",
      "title": "Benromach 10 REVIEW: Entry-level GOLD?"
    }
  },
  {
    "n": "Port Charlotte 10",
    "videos": [
      "189mq-VmPzs"
    ],
    "url": "https://decanter.ru/product/bruichladdich-port-charlotte-10-years-old-id244601",
    "ml": 700,
    "price": 9200,
    "note": "Дым напоминает дровяной костёр. Автор различает тёмную карамель и шоколад и советует добавить несколько капель воды.",
    "noteUrl": "https://thewhiskeywash.com/reviews/whisky-review-port-charlotte-10/",
    "review": {
      "id": "-WcaZt9Y094",
      "author": "Malt Activist",
      "title": "Port Charlotte 10 REVIEW | Is This The BEST HEAVILY PEATED Islay Whisky?"
    }
  },
  {
    "n": "Bruichladdich The Classic Laddie Scottish Barley",
    "videos": [
      "ScidYYriFpY"
    ],
    "url": "https://decanter.ru/product/bruichladdich-scottish-barley-laddie-classic-id264564",
    "ml": 700,
    "price": 8340,
    "note": "Для The Classic Laddie используют шотландский ячмень без торфяного окуривания.",
    "review": {
      "id": "xIr4Mcbm8aI",
      "author": "Whisky Riffs",
      "title": "Bruichladdich, The Classic Laddie - Islay Unpeated?"
    }
  },
  {
    "n": "Glen Deveron 16",
    "videos": [
      "QX1e9Sv9C7M"
    ],
    "url": "https://port-alliance.ru/catalog/viski_import/glen_deveron_highland_single_malt_scotch_whisky_aged_16_years_40_1l_viski/",
    "ml": 1000,
    "price": 10350,
    "review": {
      "id": "vEH-go_Z1qU",
      "author": "Whisky.com",
      "title": "Whisky Review/Tasting: Glen Deveron 16"
    }
  },
  {
    "n": "Kemlya",
    "videos": [
      "Tuf-xLQn14M"
    ],
    "url": "https://decanter.ru/product/kemlya-russian-oak-id244848",
    "ml": 700,
    "price": 14950,
    "variant": "Рашен Оук",
    "review": {
      "id": "l3bx3T9TcF8",
      "author": "Мир Качественного Алкоголя",
      "title": "Вот как делается первый Российский Виски KEMLYA"
    }
  },
  {
    "n": "Penderyn Myth",
    "videos": [
      "e5tpqx63h7M"
    ],
    "url": "https://decanter.ru/product/penderyn-myth-id12478",
    "ml": 700,
    "price": 6780,
    "review": {
      "id": "RwwVInBTPxo",
      "author": "Whisky.com",
      "title": "Whisky Review/Tasting: Penderyn Myth"
    }
  },
  {
    "n": "Tullibardine 500 Sherry Finish",
    "videos": [
      "Z-NEi21YLJw"
    ],
    "url": "https://decanter.ru/product/tullibardine-500-sherry-finish-id103733",
    "ml": 700,
    "price": 5730,
    "note": "500 — объём хересной бочки в литрах, в которой виски проходит довыдержку.",
    "review": {
      "id": "Jfn3N4ziIaU",
      "author": "No Nonsense Whisky",
      "title": "Tullibardine 500 Sherry Cask Finish"
    }
  },
  {
    "n": "Inchgower 14",
    "videos": [
      "qKwW8iqhLsU"
    ],
    "url": "https://decanter.ru/product/inchgower-14-years-old-id254013",
    "ml": 700,
    "price": 12400,
    "review": {
      "id": "bTJNftTZsHU",
      "author": "Whisky.com",
      "title": "Flora & Fauna: Inchgower 14 years"
    }
  },
  {
    "n": "Hatozaki",
    "videos": [
      "cSM4lXaqqxE"
    ],
    "url": "https://decanter.ru/product/hatozaki-id133964",
    "ml": 700,
    "price": 4020,
    "review": {
      "id": "7LOKFP67L1c",
      "author": "Whiskey Vault",
      "title": "Hatozaki Japanese Whisky Review"
    }
  },
  {
    "n": "Aerstone Sea Cask 10",
    "videos": [
      "TsZ6FMyPtxA"
    ],
    "url": "https://decanter.ru/product/aerstone-sea-cask-10-years-id135578",
    "ml": 700,
    "price": 5490,
    "note": "Sea Cask — более мягкая из двух версий Aerstone. В сравнительном обзоре её пробуют рядом с дымной Land Cask.",
    "review": {
      "id": "2DizZxIVTr4",
      "author": "Whiskey Vault",
      "title": "Aerstone 10 Year \"Land Cask\" & \"Sea Cask\" Review"
    }
  },
  {
    "n": "Grant’s 25",
    "videos": [
      "b4OE5lzi_ok"
    ],
    "url": "https://decanter.ru/product/grants-25-years-old-id4553",
    "ml": 700,
    "price": 30180,
    "status": "OutOfStock"
  },
  {
    "n": "Balblair",
    "videos": [
      "crd2O9HX4Ts",
      "nhMAvzgkA4M"
    ],
    "url": "https://decanter.ru/product/balblair-12-years-id121226",
    "ml": 700,
    "price": 7310,
    "variant": "12 лет",
    "review": {
      "id": "RBZraphNR8w",
      "author": "RB Whisky World",
      "title": "Balblair 12 Years Old - 2 Minute Whisky Review"
    }
  },
  {
    "n": "Dalwhinnie 15",
    "videos": [
      "fBJ3-pr12qE"
    ],
    "url": "https://decanter.ru/product/dalwhinnie-15-years-old-id246232",
    "ml": 700,
    "price": 7590,
    "review": {
      "id": "X7iU86YFEJ4",
      "author": "Gwhisky",
      "title": "Has it improved? | Dalwhinnie 15 re-REVIEW"
    }
  },
  {
    "n": "Bunnahabhain Stiùireadair",
    "videos": [
      "XoDz6WUjnLg"
    ],
    "url": "https://decanter.ru/product/bunnahabhain-stiuireadair-id105289",
    "ml": 700,
    "price": 8570,
    "review": {
      "id": "MMcbEl6M5Hw",
      "author": "Whiskey Novice",
      "title": "Bunnahabhain Stiùireadair review #107 with The Whiskey Novice"
    }
  },
  {
    "n": "anCnoc Peatheart",
    "videos": [
      "vBpZNawB4tA"
    ],
    "url": "https://decanter.ru/product/an-cnoc-peatheart-id132876",
    "ml": 700,
    "price": 11040,
    "note": "У Peatheart, в отличие от классических релизов anCnoc, заметную роль играет торфяной дым.",
    "review": {
      "id": "L2QHzxO-NCE",
      "author": "Whiskey Vault",
      "title": "Whiskey Review: anCnoc Peatheart"
    }
  },
  {
    "n": "Nikka From the Barrel",
    "videos": [
      "CW5ltODjj38"
    ],
    "url": "https://decanter.ru/product/nikka-from-the-barrel-id13018",
    "ml": 500,
    "price": 5940,
    "review": {
      "id": "XfuruS0WasA",
      "author": "Whiskey is a Journey",
      "title": "Nikka From The Barrel Review"
    }
  },
  {
    "n": "Super Nikka Rare Old",
    "videos": [
      "zjnHaYrRZws"
    ],
    "url": "https://decanter.ru/product/super-nikka-id272615",
    "ml": 700,
    "price": 6540,
    "review": {
      "id": "hyfO4lOnd7M",
      "author": "World Whisky Reviews",
      "title": "Whisky Review Super Nikka"
    }
  },
  {
    "n": "Nikka Taketsuru",
    "videos": [
      "JB_n-BIQ_tc"
    ],
    "url": "https://decanter.ru/product/nikka-taketsuru-pure-malt-id13017",
    "ml": 700,
    "price": 17390,
    "status": "BackOrder",
    "variant": "Pure Malt",
    "review": {
      "id": "duQb2ZeIhdU",
      "author": "No Nonsense Whisky",
      "title": "Nikka Taketsuru Pure Malt | No Nonsense Whisky #96"
    }
  },
  {
    "n": "Johnnie Walker Red Label",
    "videos": [
      "TDyicPKBPGA"
    ],
    "url": "https://decanter.ru/product/johnnie-walker-red-label-id79309",
    "ml": 700,
    "price": 1980,
    "review": {
      "id": "wML7zydMz_4",
      "author": "No Nonsense Whisky",
      "title": "Johnnie Walker Red Label (Is it trash?) | No Nonsense Whisky #66"
    }
  },
  {
    "n": "Johnnie Walker Black Label",
    "videos": [
      "TDyicPKBPGA"
    ],
    "url": "https://decanter.ru/product/johnnie-walker-black-label-id109002",
    "ml": 700,
    "price": 3470,
    "review": {
      "id": "NfxcnsL5Pa0",
      "author": "No Nonsense Whisky",
      "title": "Johnnie Walker Black Label (The best JW?) | No Nonsense Whisky #203"
    }
  },
  {
    "n": "Johnnie Walker Green Label",
    "videos": [
      "TDyicPKBPGA"
    ],
    "url": "https://decanter.ru/product/johnnie-walker-green-label-id1403",
    "ml": 700,
    "price": 7920,
    "status": "BackOrder",
    "review": {
      "id": "fMIAbLu_EME",
      "author": "Whisky.com",
      "title": "Johnnie Walker Green Label 15 Years | Whisky Review"
    }
  },
  {
    "n": "Natterjack Irish Whiskey",
    "videos": [
      "DEXdrBIaIgI"
    ],
    "url": "https://decanter.ru/product/natterjack-id263529",
    "ml": 700,
    "price": 4170,
    "status": "BackOrder",
    "review": {
      "id": "MYkkz9Q1Uek",
      "author": "WhiskyJason",
      "title": "Natterjack from Gortinore Distillers - Irish Whiskey Review from WhiskyJason"
    }
  },
  {
    "n": "Natterjack The Mistake",
    "videos": [
      "Agu-SY1ddBA"
    ],
    "url": "https://www.celticwhiskeyshop.com/natterjack-the-mistake",
    "ml": 700,
    "price": 67,
    "currency": "EUR",
    "review": {
      "id": "8JDREb3KFDg",
      "author": "Whiskey Pop",
      "title": "Is this Natterjack Whiskey TRULY a Mistake? Find out Today!"
    }
  },
  {
    "n": "Cutty Sark 12",
    "videos": [
      "q0SAwFBiq0Q"
    ],
    "url": "https://decanter.ru/product/cutty-sark-12-years-old-id248497",
    "ml": 700,
    "price": 3700,
    "review": {
      "id": "-blsjcxWffQ",
      "author": "Agrestal Vestige",
      "title": "Cutty Sark 12 - Blended Scotch Whisky Review"
    }
  },
  {
    "n": "Narach",
    "videos": [
      "vhTIiO4OFp4"
    ],
    "url": "https://winecantina.ru/catalog/whisky/viski-narach-single-malt-in-tube-0-7-l/",
    "ml": 700,
    "price": 2367,
    "review": {
      "id": "47VUIKb8bGY",
      "author": "Mix Drink / Микс Дринк",
      "title": "Виски Нарочь / Narach Single Malt - Белорусский Сингл Молт в Хересных Бочках"
    }
  },
  {
    "n": "Old Clark",
    "videos": [
      "lF-uyKgnOTQ"
    ],
    "note": "В обзоре — армянский Old Clark. Одноимённые напитки российского производства в цену не включены."
  },
  {
    "n": "Ardbeg Corryvreckan",
    "videos": [
      "9mueljcb1pY",
      "r_r_5vFwL2U"
    ],
    "url": "https://decanter.ru/product/ardbeg-corryvreckan-id251403",
    "ml": 750,
    "price": 15910,
    "review": {
      "id": "L_pkSstPspw",
      "author": "No Nonsense Whisky",
      "title": "Ardbeg Corryvreckan | No Nonsense Whisky #261"
    }
  },
  {
    "n": "White Horse",
    "videos": [
      "R2nFEOjFzVM"
    ],
    "url": "https://decanter.ru/product/white-horse-id264857",
    "ml": 750,
    "price": 2290,
    "review": {
      "id": "-RWkM6tdvx4",
      "author": "Moa Nilsson",
      "title": "EDINBURGH WHISKY? White Horse Review (Scotch Blended Whisky)"
    }
  },
  {
    "n": "Laphroaig Quarter Cask",
    "videos": [
      "vbiYLhGNM3U"
    ],
    "url": "https://decanter.ru/product/laphroaig-quarter-cask-single-islay-malt-id1998",
    "ml": 700,
    "price": 7950,
    "review": {
      "id": "ybosfXm2vEI",
      "author": "Gwhisky",
      "title": "The Legend | Laphroaig Quarter Cask reREVIEW"
    }
  },
  {
    "n": "Bowmore 15",
    "videos": [
      "zkI4_ks3810"
    ],
    "url": "https://decanter.ru/product/bowmore-15-yo-id105499",
    "ml": 700,
    "price": 11880,
    "review": {
      "id": "2HrlAdqW1Jg",
      "author": "WhiskyBrasil.com",
      "title": "Bowmore 15 Review"
    }
  },
  {
    "n": "Talisker Dark Storm",
    "videos": [
      "6Yl5xlehTzM"
    ],
    "url": "https://www.soul-of-whisky.de/shop/Talisker-Dark-Storm-mit-1L-und-45-8-p278919125",
    "ml": 1000,
    "price": 74.9,
    "currency": "EUR",
    "review": {
      "id": "v5F5-dbGAb4",
      "author": "Gwhisky",
      "title": "Better than the 10? | Talisker Dark Storm REVIEW"
    }
  },
  {
    "n": "Talisker 57° North",
    "videos": [
      "6Yl5xlehTzM"
    ],
    "url": "https://captainscotch.de/en/products/talisker-57-north-1l",
    "ml": 1000,
    "price": 169.9,
    "currency": "EUR",
    "status": "OutOfStock",
    "review": {
      "id": "6Y0EONzA6mE",
      "author": "Whisky.com",
      "title": "Whisky Review/Tasting: Talisker 57° North"
    }
  },
  {
    "n": "Glenmorangie Quinta Ruban 14",
    "videos": [
      "6echuMRJxKY"
    ],
    "url": "https://decanter.ru/product/glenmorangie-the-quinta-ruban-14-years-id125470",
    "ml": 700,
    "price": 6920,
    "review": {
      "id": "VotmdLsy-Nw",
      "author": "Gwhisky",
      "title": "Is it still a favourite? | Glenmorangie 14 Quinta Ruban REVIEW"
    }
  },
  {
    "n": "Glenfiddich 21 Reserva Rum Cask Finish",
    "videos": [
      "2uYthaUaalQ"
    ],
    "url": "https://decanter.ru/product/glenfiddich-21-years-reserva-rum-cask-finish-id269398",
    "ml": 700,
    "price": 35000,
    "note": "Финиш в бочках из-под рома. АлкорИтм считает, что результат не оправдывает цену даже с учётом возраста.",
    "review": {
      "id": "RMGSi0nwsyw",
      "author": "Kanwar Anand",
      "title": "GLENFIDDICH 21 REVIEW"
    }
  },
  {
    "n": "Glenfiddich 19",
    "videos": [
      "EWjxWPOrw64"
    ],
    "url": "https://www.cru.ru/whisky/scotch/glenfiddich-19-years-0-7/",
    "ml": 700,
    "price": 14889,
    "variant": "19 лет · версия у продавца",
    "review": {
      "id": "tPiCxrgO4mM",
      "author": "Whisky Lovers Society",
      "title": "Glenfiddich Bourbon cask 19 years old | Whisky review"
    }
  },
  {
    "n": "The Glenlivet 18",
    "videos": [
      "kM-iM55b48g"
    ],
    "url": "https://decanter.ru/product/glenlivet-18-years-old-batch-reserve-id159568",
    "ml": 700,
    "price": 15240,
    "review": {
      "id": "x3hnnYgRSJE",
      "author": "Whisky.com",
      "title": "Whisky Review/Tasting: Glenlivet 18 years"
    }
  },
  {
    "n": "The Glenlivet 15",
    "videos": [
      "7fjTyg_G2tw"
    ],
    "url": "https://decanter.ru/product/glenlivet-15-yo-french-oak-reserve-id2032",
    "ml": 700,
    "price": 11190,
    "review": {
      "id": "potDBYCXH70",
      "author": "Kanwar Anand",
      "title": "GLENLIVET 15 WHISKEY REVIEW"
    }
  },
  {
    "n": "The Glenlivet Nàdurra",
    "videos": [
      "VTAm5r3teSk"
    ],
    "url": "https://www.cru.ru/whisky/scotch/glenlivet-nadurra-oloroso-matured/",
    "ml": 700,
    "price": 9163,
    "variant": "Oloroso Matured",
    "review": {
      "id": "E4Ejql_CJ2c",
      "author": "Whisky.com",
      "title": "Whisky Review/Tasting: Glenlivet Nàdurra Peated"
    }
  },
  {
    "n": "The Glenlivet Master Distiller’s Reserve",
    "videos": [
      "KYPldRCqt00"
    ],
    "url": "https://djctrading.co.uk/product/glenlivet-master-distillers-reserve-1l/",
    "ml": 1000,
    "price": 135,
    "review": {
      "id": "fMydRPU_dUE",
      "author": "Whisky.com",
      "title": "Whisky Review/Tasting: The Glenlivet Master Distiller's Reserve"
    },
    "currency": "GBP"
  },
  {
    "n": "The Macallan Sherry Oak 12",
    "videos": [
      "oLRzBTp4AcU"
    ],
    "url": "https://decanter.ru/product/macallan-sherry-oak-collection-12-years-old-id267983",
    "ml": 700,
    "price": 12030,
    "review": {
      "id": "jFoJx7Wri-Y",
      "author": "Gwhisky",
      "title": "Macallan 12 Sherry Oak | Legendary or Overrated?"
    }
  },
  {
    "n": "Aberlour 14 Double Cask Matured",
    "videos": [
      "2N6mK6u8o5I"
    ],
    "url": "https://decanter.ru/product/aberlour-14-years-old-id254136",
    "ml": 700,
    "price": 11000,
    "review": {
      "id": "WL4srbJQUdo",
      "author": "Whisky.com",
      "title": "Aberlour 14 Years Double Cask"
    }
  },
  {
    "n": "Aberlour 10 Forest Reserve",
    "videos": [
      "1uRNJeqHbkk"
    ],
    "url": "https://decanter.ru/product/aberlour-forest-reserve-10-years-old-id279300",
    "ml": 700,
    "price": 5700
  },
  {
    "n": "Aberlour A’bunadh",
    "videos": [
      "BczDYSLqkmw"
    ],
    "url": "https://decanter.ru/product/aberlour-abunadh-batch-80-id255140",
    "ml": 700,
    "price": 18950,
    "status": "BackOrder",
    "variant": "Batch 80",
    "note": "Номер партии имеет значение. A’bunadh разливают без снижения крепости до единого значения.",
    "review": {
      "id": "Jrs_ofDYp4s",
      "author": "Whisky.com",
      "title": "Whisky Review/Tasting: Aberlour A'bunadh"
    }
  },
  {
    "n": "Auchentoshan 12",
    "videos": [
      "hxFpdldfrjs"
    ],
    "url": "https://decanter.ru/product/auchentoshan-12-years-id3356",
    "ml": 700,
    "price": 5500,
    "review": {
      "id": "29ZLF83iR8g",
      "author": "Whiskey Vault",
      "title": "Whiskey Vault Ep 147: Auchentoshan 12 Single Malt Scotch Whisky Review and Tasting"
    }
  },
  {
    "n": "Springbank Vintage 1997 Batch 1",
    "videos": [
      "WMteDlWxPZg",
      "hf_PGES_oLE"
    ],
    "url": "https://hedonism.co.uk/products/springbank-vintage-batch-1-1997",
    "ml": 700,
    "price": 165,
    "currency": "GBP",
    "status": "OutOfStock"
  },
  {
    "n": "Arran Sauternes Cask",
    "videos": [
      "2N6mK6u8o5I"
    ],
    "url": "https://decanter.ru/product/arran-sauternes-cask-finish-id3364",
    "ml": 700,
    "price": 10500,
    "note": "Для финиша используют бочки из-под сладкого белого вина из Сотерна.",
    "review": {
      "id": "2Zg6guWvl_c",
      "author": "Gwhisky",
      "title": "Arran Sauternes Cask Finish REVIEW: Bright, Clean, and BORING?"
    }
  },
  {
    "n": "Old Pulteney · выдержка не уточнена",
    "videos": [
      "EoGfz3cqDTA"
    ],
    "url": "https://decanter.ru/product/old-pulteney-12-years-old-id105267",
    "ml": 700,
    "price": 5730,
    "variant": "12 лет"
  },
  {
    "n": "Paddy",
    "videos": [
      "NiyldeHewTI"
    ],
    "url": "https://decanter.ru/product/paddy-id83790",
    "ml": 700,
    "price": 2750,
    "status": "BackOrder",
    "review": {
      "id": "lU1aRpupihY",
      "author": "The Whiskey Dictionary",
      "title": "Paddy's Irish Whiskey | The Whiskey Dictionary"
    }
  },
  {
    "n": "Jameson",
    "videos": [
      "vBe0M8FK93Q"
    ],
    "url": "https://decanter.ru/product/jameson-id1501",
    "ml": 700,
    "price": 2370,
    "review": {
      "id": "0T2QlkVtJG4",
      "author": "Whisky.com",
      "title": "Jameson | Whiskey Review"
    }
  },
  {
    "n": "Wild Turkey · версия не уточнена",
    "videos": [
      "pNVYVS4wtMA"
    ],
    "url": "https://decanter.ru/product/wild-turkey-81-id267743",
    "ml": 1000,
    "price": 6810,
    "status": "BackOrder",
    "variant": "Wild Turkey 81"
  },
  {
    "n": "Bushmills Black Bush",
    "videos": [
      "_izLb133q3k"
    ],
    "url": "https://decanter.ru/product/bushmills-black-bush-id2056",
    "ml": 700,
    "price": 3170,
    "review": {
      "id": "A_wwcQNxOlM",
      "author": "Whisky.com",
      "title": "Bushmills Black Bush | Whiskey Review"
    }
  }
];
const english=['islay айлей','highland хайленд','speyside спейсайд','lowland лоуленд','campbeltown кэмпбелтаун','antrim','cork','kentucky','osaka','yamanashi','louth','tennessee','offaly','sichuan','uttar-pradesh','dublin','yilan','miyagi','tel-aviv','new-york','mordovia','rhondda','hyogo','hokkaido','waterford','minsk','yerevan'];
const places=['Шотландия','Остров Ирландия','США','Япония','Уэльс','Тайвань','Китай','Израиль','Россия','Индия','Беларусь','Армения'];
const areaOf=[0,0,0,0,0,1,1,2,3,3,1,2,1,6,9,1,5,3,7,2,8,4,3,3,1,10,11];
const slug=n=>n.toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,''),areaSlug=['scotland','ireland','usa','japan','wales','taiwan','china','israel','russia','india','belarus','armenia'];
