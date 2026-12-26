# Атлас виски

[Открыть карту](https://fruxxxl.github.io/whisky-atlas/) · [Скачать метки для Google My Maps](whisky-atlas.kml) · 18+

Включаешь обзор, слышишь «недалеко от Спейсайда» и лезешь в карту. Через полчаса уже знаешь, где на Айле делают любимый виски, и зачем-то рассматриваешь дорогу к складу в Street View. Вот для таких прогулок и появился этот атлас 🥃

Начните с [торфяной Айлы](https://fruxxxl.github.io/whisky-atlas/#world/satellite/trip-islay), [сердца Спейсайда](https://fruxxxl.github.io/whisky-atlas/#world/satellite/trip-speyside) или [Talisker на рельефе](https://fruxxxl.github.io/whisky-atlas/#talisker/terrain/11).

## Как искать

Введите название места, напитка или региона. `chivas`, `чивас` и `сршмфы` в неверной раскладке найдут Chivas Regal 12. Можно уточнить возраст и менять порядок слов, например `12 chivas`. Карта переместится, когда вы выберете подсказку.

Клавиша `/` открывает поиск, `↑` и `↓` выбирают подсказку, `Enter` подтверждает выбор. Вне карты и полей ввода `←` и `→` листают места. Чтобы вернуться из карточки к списку, нажмите `Esc`.

- **На карте** нажмите на число, чтобы раскрыть группу меток. Маршрут сбрасывает фильтры и соединяет остановки по прямой. В разделе «Рядом» видны расстояния до ближайших мест. Для купажа метка может указывать на производителя одного из компонентов.
- **В фильтрах** можно выбрать несколько диапазонов цен. Подойдёт любой из них. Вкусовые ноты должны встретиться в одном напитке, как в подборке [«Дым и торф» и «Морские ноты»](https://fruxxxl.github.io/whisky-atlas/#world/satellite/2/taste-smoke-sea).
- **В карточке** есть обзоры [alcorithm](https://www.youtube.com/playlist?list=PLJSTHwgS_hwrvz5O4sKSJrYXuRVLah3Ai) и других авторов, похожие по вкусу напитки и сравнение двух или трёх бутылок. Для некоторых мест доступны история и панорама.
- **«Поделиться»** сохраняет в ссылке место, выбранный напиток, город, маршрут, фильтры, слой и масштаб. Сравнение и списки «Пробовал» и «Хочу попробовать» остаются в этом браузере.

## Цены

Выберите город в поле «Цены в городе» или в карточке напитка. По умолчанию это Москва. В списке мест рядом с минимальной ценой указана конкретная бутылка. Сверяйте объём, розлив и наличие у продавца.

Атлас учитывает рублёвые предложения в наличии и под заказ. Он сверяет акции на [Алкоголикам.ру](https://alkogolikam.ru/) и отдельные релизы на [ShopoClick](https://shopoclick.ru/). В Москве также используются прямые ссылки на магазины. Раскройте «Цены», чтобы проверить источники и посмотреть дневные минимумы за последние 30 дней наблюдений по UTC.

[Сводка](https://github.com/fruxxxl/whisky-atlas/blob/price-data/prices.json) обновляется по [расписанию](.github/workflows/prices.yml) каждые четыре часа. Если источник недоступен, смотрите дату проверки рядом с ценой. После обновления состав выдачи может измениться.

## Как поучаствовать

Нашли ошибку или хотите добавить вискикурню, напиток или обзор? [Откройте Issue](https://github.com/fruxxxl/whisky-atlas/issues/new) со ссылкой на источник или пришлите [pull request](https://github.com/fruxxxl/whisky-atlas/pulls).

Для локального запуска из корня проекта выполните `python3 -m http.server 8000 --bind 127.0.0.1` и откройте [карту](http://127.0.0.1:8000/). Сборка и ключи API не нужны. Для картографических слоёв, панорам и обновления цен нужен интернет.

В [каталоге](catalog.json) массив `D` содержит места, `P` содержит напитки. Поле `items` связывает место с ID напитков. При переименовании сохраняйте `id` и числовой код `legacy` для старых сводок. Новым записям `legacy` не нужен. Варианты названия напитка добавляйте в `aliases`, путь к фото в `photo`, ссылку на источник в `src`.

После правок каталога пересоберите KML командой `node build-kml.mjs`. Для быстрой проверки данных и парсеров выполните `node validate.mjs`. Полная проверка на Node.js 22 включает тесты интерфейса в jsdom.

```sh
npm ci
npm test
```

<details>
<summary>Публикация и обновление цен</summary>

GitHub Pages публикует корень ветки `main`. [Cloudflare Worker](worker/index.mjs) хранит свою копию каталога. После изменений в `catalog.json`, `catalog.js` или `worker/` опубликуйте его отдельно командой `npx wrangler@4.177.0 deploy`. Для своего экземпляра укажите адрес сайта в `origin` и замените адреса Worker и сводок в [prices.js](prices.js) и [check-prices.mjs](check-prices.mjs).

Команда `node check-prices.mjs` выводит расхождения с каталогом. Чтобы обновить локальные файлы цен и истории из ветки `price-data`, выполните

```sh
git fetch origin price-data
git show FETCH_HEAD:prices.json > prices.json
if git cat-file -e FETCH_HEAD:history.json 2>/dev/null; then
  git show FETCH_HEAD:history.json > history.json
fi
node check-prices.mjs --update
```

</details>

## Карта и источники

Карта использует [Leaflet 1.9.4](vendor/leaflet-LICENSE) и [Leaflet.markercluster 1.5.3](vendor/markercluster-LICENSE). Спутниковый слой [EOxCloudless](https://cloudless.eox.at/) от EOX IT Services GmbH содержит изменённые данные Copernicus Sentinel за 2025 год. [Условия EOX](https://cloudless.eox.at/license-non-commercial) разрешают некоммерческое использование этих снимков по [CC BY-NC-SA 4.0](https://creativecommons.org/licenses/by-nc-sa/4.0/).

Схема улиц предоставлена [OpenStreetMap](https://www.openstreetmap.org/copyright), высоты и рельеф взяты из [Terrain Tiles](https://registry.opendata.aws/terrain-tiles/). Контуры подготовлены по данным [Highcharts Map Collection](https://code.highcharts.com/mapdata/) и [Natural Earth](https://www.naturalearthdata.com/). В Шотландии показаны приблизительные районы производства виски, в других странах административные границы.

Фотографии и товарные знаки принадлежат их правообладателям. Нажмите на фотографию бутылки, чтобы открыть источник.
