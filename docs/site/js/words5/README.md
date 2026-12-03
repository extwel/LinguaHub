# Словари «Пятибуквицы»

`en.js`, `ru.js`, `kk.js` — все слова из 5 букв, которые игра принимает как попытку.
Если введённого слова нет в словаре, попытка не засчитывается («Такого слова нет в словаре»).
Буква «ё» записана как «е»: на экранной клавиатуре её нет. Все загадываемые слова
(`EN5`, `RU5`, `KK5` в `js/data.js`) входят в словари.

Словари загружаются только при открытии игры, отдельно для каждого языка (11–22 КБ в сжатом виде).

## Откуда слова

| Язык | Источник | Лицензия |
|---|---|---|
| en | Hunspell en_US (SCOWL), пакет [wooorm/dictionaries](https://github.com/wooorm/dictionaries): основы слов и формы, которые встречаются в частотном списке [FrequencyWords](https://github.com/hermitdave/FrequencyWords) (OpenSubtitles 2018) | SCOWL — свободная (MIT/BSD-подобная); FrequencyWords — MIT, данные CC BY-SA 4.0 |
| ru | Hunspell ru_RU (А. И. Лебедев), репозиторий [LibreOffice/dictionaries](https://github.com/LibreOffice/dictionaries): основы и формы, которые есть в частотном списке FrequencyWords | BSD; FrequencyWords — MIT, данные CC BY-SA 4.0 |
| kk | Статьи категорий «Kazakh lemmas» и «Kazakh non-lemma forms» английского [Викисловаря](https://en.wiktionary.org/) и слова корпуса [Leipzig Corpora Collection](https://wortschatz.uni-leipzig.de/) `kaz_wikipedia_2021_100K`, встретившиеся не меньше 3 раз и только со строчной буквы | Викисловарь — CC BY-SA 4.0; Leipzig Corpora — CC BY 4.0 |

Имена собственные отброшены: в Hunspell они записаны с заглавной буквы, в корпусе — тоже.
Казахский словарь собран из открытых источников и может пропускать редкие слова.
