// Индексы items ссылаются на позиции в P. Фото идут в том же порядке.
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
  "Лаут"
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
  "#326391"
];
const D=[
  {
    "n": "Ardbeg",
    "r": 0,
    "a": 55.64085,
    "b": -6.10811,
    "loc": "Южный берег Айлы, к востоку от Порт-Эллена",
    "i": 0,
    "items": [
      0,
      21
    ]
  },
  {
    "n": "Lagavulin",
    "r": 0,
    "a": 55.63565,
    "b": -6.12614,
    "loc": "Бухта Лагавулин, между Ardbeg и Laphroaig",
    "i": 1,
    "items": [
      1
    ]
  },
  {
    "n": "Laphroaig",
    "r": 0,
    "a": 55.62974,
    "b": -6.15129,
    "loc": "Юг Айлы, у Порт-Эллена",
    "i": 2,
    "items": [
      2
    ]
  },
  {
    "n": "Bowmore",
    "r": 0,
    "a": 55.75681,
    "b": -6.29021,
    "loc": "Боумор, берег залива Лох-Индаал",
    "i": 3,
    "items": [
      3
    ]
  },
  {
    "n": "Talisker",
    "r": 1,
    "a": 57.301,
    "b": -6.3525,
    "loc": "Остров Скай, деревня Карбост на берегу Лох-Харпорт",
    "i": 4,
    "items": [
      4,
      22
    ]
  },
  {
    "n": "Highland Park",
    "r": 1,
    "a": 58.96901,
    "b": -2.95606,
    "loc": "Оркнейские острова, южная окраина Керкуолла",
    "i": 5,
    "items": [
      5
    ]
  },
  {
    "n": "Glenmorangie",
    "r": 1,
    "a": 57.82589,
    "b": -4.078,
    "loc": "Тейн, берег залива Дорнох-Ферт",
    "i": 6,
    "items": [
      6,
      23
    ]
  },
  {
    "n": "Dalmore",
    "r": 1,
    "a": 57.68809,
    "b": -4.24312,
    "loc": "Алнесс, берег Кромарти-Ферт",
    "i": 7,
    "items": [
      7
    ]
  },
  {
    "n": "Oban",
    "r": 1,
    "a": 56.41482,
    "b": -5.47229,
    "loc": "Обан, западное побережье материковой Шотландии",
    "i": 8,
    "items": [
      8
    ]
  },
  {
    "n": "Glenfiddich",
    "r": 2,
    "a": 57.45361,
    "b": -3.12861,
    "loc": "Даффтаун, долина реки Фиддик",
    "i": 9,
    "items": [
      9,
      20
    ]
  },
  {
    "n": "The Glenlivet",
    "r": 2,
    "a": 57.3433,
    "b": -3.3387,
    "loc": "Долина реки Ливет, у Баллиндаллоха",
    "i": 10,
    "items": [
      10
    ]
  },
  {
    "n": "The Macallan",
    "r": 2,
    "a": 57.48482,
    "b": -3.21099,
    "loc": "Крейгеллаки, западный берег реки Спей",
    "i": 11,
    "items": [
      11
    ]
  },
  {
    "n": "Aberlour",
    "r": 2,
    "a": 57.46677,
    "b": -3.22653,
    "loc": "Аберлауэр, у впадения ручья Лауэр в Спей",
    "i": 12,
    "items": [
      12
    ]
  },
  {
    "n": "The Balvenie",
    "r": 2,
    "a": 57.45822,
    "b": -3.12909,
    "loc": "Даффтаун, к северу от Glenfiddich",
    "i": 13,
    "items": [
      13
    ]
  },
  {
    "n": "Auchentoshan",
    "r": 3,
    "a": 55.92263,
    "b": -4.43791,
    "loc": "Клайдбанк, к западу от Глазго",
    "i": 14,
    "items": [
      14
    ]
  },
  {
    "n": "Glenkinchie",
    "r": 3,
    "a": 55.89104,
    "b": -2.89011,
    "loc": "Восточный Лотиан, к юго-востоку от Эдинбурга",
    "i": 15,
    "items": [
      15
    ]
  },
  {
    "n": "Springbank",
    "r": 4,
    "a": 55.4254,
    "b": -5.6084,
    "loc": "Кэмпбелтаун, юг полуострова Кинтайр",
    "i": 16,
    "items": [
      16
    ]
  },
  {
    "n": "Glen Scotia",
    "r": 4,
    "a": 55.4293,
    "b": -5.6047,
    "loc": "Кэмпбелтаун, северная сторона бухты",
    "i": 17,
    "items": [
      17
    ]
  },
  {
    "n": "Lochranza",
    "r": 1,
    "a": 55.69944,
    "b": -5.28028,
    "loc": "Север острова Арран, деревня Лохранза",
    "i": 18,
    "items": [
      18
    ]
  },
  {
    "n": "Pulteney",
    "r": 1,
    "a": 58.43556,
    "b": -3.08463,
    "loc": "Уик, северо-восточное побережье",
    "i": 19,
    "items": [
      19
    ]
  },
  {
    "n": "Old Bushmills",
    "r": 5,
    "a": 55.20179,
    "b": -6.52073,
    "loc": "Бушмилс, графство Антрим, Северная Ирландия",
    "i": 20,
    "items": [
      24
    ]
  },
  {
    "n": "Midleton",
    "r": 6,
    "a": 51.91749,
    "b": -8.16278,
    "loc": "Мидлтон, графство Корк",
    "i": 21,
    "items": [
      25
    ]
  },
  {
    "n": "Wild Turkey",
    "r": 7,
    "a": 38.04056,
    "b": -84.85384,
    "loc": "Лоренсберг, долина реки Кентукки",
    "i": 22,
    "items": [
      26
    ]
  },
  {
    "n": "Maker’s Mark",
    "r": 7,
    "a": 37.64778,
    "b": -85.34889,
    "loc": "Лоретто, округ Марион",
    "i": 23,
    "items": [
      27
    ]
  },
  {
    "n": "Yamazaki",
    "r": 8,
    "a": 34.893194,
    "b": 135.674556,
    "loc": "Симамото, префектура Осака",
    "i": 24,
    "items": [
      28
    ]
  },
  {
    "n": "Hakushu",
    "r": 9,
    "a": 35.82667,
    "b": 138.30167,
    "loc": "Хокуто, у подножия Японских Альп",
    "i": 25,
    "items": [
      29
    ]
  },
  {
    "n": "Cooley",
    "r": 10,
    "a": 53.996639,
    "b": -6.221556,
    "loc": "Полуостров Кули, графство Лаут",
    "i": 26,
    "items": [
      30
    ]
  }
];
const aliases=[
  "ардбег",
  "лагавулин",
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
  "мидлтон редбрест редбрэст",
  "вайлд терки уайлд тёрки",
  "мейкерс марк мэйкерс марк",
  "ямазаки ямадзаки ямасаки сантори",
  "хакушу хакусю сантори",
  "кули коннемара коннемарра"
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
  "Ирландский виски Single Pot Still",
  "Кентуккийский бурбон",
  "Кентуккийский бурбон",
  "Японский односолодовый виски",
  "Японский односолодовый виски",
  "Торфяной ирландский односолодовый виски"
];
const P=[
  {
    "n": "Ardbeg 10",
    "url": "https://decanter.ru/product/ardbeg-10-yo-id5287",
    "price": 7500,
    "src": "https://www.enotecacorona.com/spirits/16863-whisky-ardbeg-ten-70cl.html",
    "ml": 700
  },
  {
    "n": "Lagavulin 16",
    "url": "https://decanter.ru/product/lagavulin-16-years-old-id245221",
    "price": 12680,
    "src": "https://www.vinumnobile.de/lagavulin-single-malt-scotch-whisky-16yo.html",
    "ml": 700
  },
  {
    "n": "Laphroaig 10",
    "url": "https://decanter.ru/product/laphroaig-10-years-old-id266553",
    "price": 6660,
    "src": "https://shop.klauss.de/products/laphroaig-10-jahre-single-malt-scotch-whisky-0-7-liter",
    "ml": 700
  },
  {
    "n": "Bowmore 12",
    "url": "https://decanter.ru/product/bowmore-12-years-id3350",
    "price": 6360,
    "src": "https://spiritly.com/products/bowmore-12-years-whisky",
    "ml": 700
  },
  {
    "n": "Talisker 10",
    "url": "https://decanter.ru/product/talisker-10-years-old-id244854",
    "price": 6600,
    "src": "https://www.finescottishhampers.com/scottish-whisky-bottles/talisker-10-year-old-whisky-70cl/",
    "ml": 700
  },
  {
    "n": "Highland Park 12",
    "url": "https://decanter.ru/product/highland-park-aged-12-years-id2229",
    "price": 10430,
    "src": "https://www.tastingcollection.com/nl_en/highland-park-12-years-70cl.html",
    "ml": 700
  },
  {
    "n": "Glenmorangie Original 12",
    "url": "https://decanter.ru/product/glenmorangie-the-original-12-years-old-id261148",
    "price": 5140,
    "src": "https://www.thecorkscrew.ie/products/glenmorangie-original-12-year-old-70cl",
    "ml": 700
  },
  {
    "n": "Dalmore 12",
    "url": "https://decanter.ru/product/dalmore-12-years-old-id4044",
    "price": 9890,
    "src": "https://www.rob-brussels.be/fr/a-ap-wheco-2270.html",
    "ml": 700
  },
  {
    "n": "Oban 14",
    "url": "https://decanter.ru/product/oban-14-years-old-id247636",
    "price": 10560,
    "src": "https://www.bbfoodservice.co.uk/product/465494-1",
    "ml": 700
  },
  {
    "n": "Glenfiddich 12",
    "url": "https://decanter.ru/product/glenfiddich-malt-scotch-whisky-12-yo-id12899",
    "price": 5510,
    "src": "https://elcatador.com/products/glenfiddich-12-anos",
    "ml": 700
  },
  {
    "n": "Glenlivet 12",
    "url": "https://decanter.ru/product/glenlivet-12-yo-id2030",
    "price": 7540,
    "src": "https://whisky.nl/glenlivet-12-years-70cl.html",
    "ml": 700
  },
  {
    "n": "Macallan Double Cask 12",
    "url": "https://decanter.ru/product/macallan-double-cask-12-years-old-id15253",
    "price": 13540,
    "src": "https://www.themacallan.com/en-us/single-malt-scotch-whisky/double-cask-12-years-old-2018-2024",
    "ml": 700
  },
  {
    "n": "Aberlour 12",
    "url": "https://decanter.ru/product/aberlour-12-years-old-id4950",
    "price": 5980,
    "src": "https://www.609.com.tw/Product/110036",
    "ml": 700
  },
  {
    "n": "Balvenie Doublewood 12",
    "url": "https://decanter.ru/product/balvenie-doublewood-12-yo-malt-scotch-whisky-id3999",
    "price": 8824,
    "src": "https://shop.us.thebalvenie.com/",
    "ml": 700
  },
  {
    "n": "Auchentoshan American Oak",
    "url": "https://decanter.ru/product/auchentoshan-american-oak-id6832",
    "price": 3990,
    "src": "https://www.liquorland.com.au/spirits/auchentoshan-american-oak-single-malt-whisky-700ml_2743630",
    "ml": 700
  },
  {
    "n": "Glenkinchie 12",
    "url": "https://decanter.ru/product/glenkinchie-12-years-old-id2161",
    "price": 8590,
    "src": "https://spiritory.com/glenkinchie-12-years-old-single-malt-whisky",
    "ml": 750
  },
  {
    "n": "Springbank 10",
    "url": "https://vinotheque.ru/catalog/krepkiy_alkogol/viski/viski_springbank_10_let_0_7_l_p_u/",
    "price": 8990,
    "src": "https://grainvine.com/products/springbank-10-years-old-campbeltown-single-malt-scotch-whisky",
    "ml": 700
  },
  {
    "n": "Glen Scotia Double Cask",
    "url": "https://decanter.ru/product/glen-scotia-double-cask-id80716",
    "price": 6110,
    "src": "https://www.alfadrink.ro/produse/single-malt-scotch-whisky/glen-scotia-double-cask-07l",
    "ml": 700
  },
  {
    "n": "Arran 10",
    "url": "https://decanter.ru/product/arran-10-years-id3360",
    "price": 6830,
    "src": "https://www.whiskybrother.com/products/arran-10-year-old-scotch-whisky",
    "ml": 700
  },
  {
    "n": "Old Pulteney 12",
    "url": "https://decanter.ru/product/old-pulteney-12-years-old-id105267",
    "price": 6550,
    "src": "https://www.dirckiii.nl/old-pulteney-12-years-single-malt-70-cl",
    "ml": 700
  },
  {
    "n": "Glenfiddich 15",
    "url": "https://decanter.ru/product/glenfiddich-malt-scotch-whisky-15-yo-id132959",
    "price": 9090,
    "src": "https://www.liquoronbroadway.com/products/glenfiddich-single-malt-15-year-old",
    "ml": 700
  },
  {
    "n": "Ardbeg Uigeadail",
    "url": "https://decanter.ru/product/ardbeg-uigeadail-id5286",
    "price": 11240,
    "src": "https://www.winerelique.com/ardbeg-uigeadail-scotch-whisky-700ml-bottle.html",
    "ml": 700
  },
  {
    "n": "Talisker Skye",
    "url": "https://decanter.ru/product/talisker-skye-id106275",
    "price": 5300,
    "src": "https://www.paramountliquor.com.au/products/talisker-skye-single-malt-whisky-700ml-75021",
    "ml": 700
  },
  {
    "n": "Glenmorangie Lasanta 12",
    "url": "https://decanter.ru/product/glenmorangie-the-lasanta-12-years-id125471",
    "price": 6850,
    "src": "https://lostnliquor.com/products/glenmorangie-the-lasanta-12-year-highland-single-malt-scotch-whisky",
    "ml": 700
  },
  {
    "n": "Bushmills 10",
    "url": "https://decanter.ru/product/bushmills-10-yo-id2055",
    "price": 5920,
    "src": "https://spiritory.com/bushmills-10-years-old",
    "ml": 700
  },
  {
    "n": "Redbreast 12",
    "url": "https://decanter.ru/product/redbreast-12-yo-id5332",
    "price": 8700,
    "src": "https://whisky.nl/redbreast-12-years-70cl.html",
    "ml": 700
  },
  {
    "n": "Wild Turkey 101",
    "url": "https://decanter.ru/product/wild-turkey-101-id12675",
    "price": 6800,
    "src": "https://www.finestore.ro/wild-turkey-101-proof-07l",
    "ml": 700
  },
  {
    "n": "Maker’s Mark",
    "url": "https://decanter.ru/product/makers-mark-id2067",
    "price": 3580,
    "src": "https://shop.supervalu.ie/product/markers-mark-bourbon-whisky-70-cl-id-1028090000",
    "ml": 700
  },
  {
    "n": "Yamazaki 12",
    "url": "https://decanter.ru/product/suntory-yamazaki-12-years-id3306",
    "price": 30000,
    "src": "https://barrelsandbeyondph.com/products/the-yamazaki-12yo-70cl",
    "ml": 700
  },
  {
    "n": "Suntory Hakushu 12",
    "url": "https://decanter.ru/product/suntory-hakushu-12-years-id3366",
    "price": 31000,
    "src": "https://www.paulsliquor.com.au/products/suntory-hakushu-12-year-old-single-malt-japanese-whisky-700ml",
    "ml": 700
  },
  {
    "n": "Connemara Peated Single Malt",
    "url": "https://decanter.ru/product/connemara-peated-single-malt-id263066",
    "price": 4660,
    "src": "https://whisky.nl/connemara-original-70cl.html",
    "ml": 700
  }
];
