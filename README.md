# Американская мечта '78

Браузерная игра для компании от 1 до 8 человек. Каждый проживает жизнь американца, родившегося в 1960 году в небогатой семье: с 18 лет (1978) до 65 (2025). На каждом ходу нужно выбрать один из четырёх вариантов, и у каждого выбора есть последствия, иногда через много лет. В конце видно, кто стал богаче, счастливее и здоровее и кто прожил лучшую жизнь.

## Скриншоты

<table>
  <tr>
    <td align="center"><img src="screenshots/01-menu.png" width="250" alt="Главное меню"><br>Главное меню</td>
    <td align="center"><img src="screenshots/02-character.png" width="250" alt="Создание персонажа"><br>Создание персонажа</td>
    <td align="center"><img src="screenshots/03-turn.png" width="250" alt="Ход: ситуация и четыре варианта"><br>Ход: ситуация и 4 варианта</td>
  </tr>
  <tr>
    <td align="center"><img src="screenshots/04-reveal.png" width="250" alt="Кто что выбрал и чем это кончилось"><br>Кто что выбрал</td>
    <td align="center"><img src="screenshots/05-final.png" width="250" alt="Итоги жизни: кто в чём лучший"><br>Итоги: кто в чём лучший</td>
    <td align="center"><img src="screenshots/06-life-story.png" width="250" alt="Карточка жизни игрока"><br>Карточка жизни и биография</td>
  </tr>
  <tr>
    <td align="center"><img src="screenshots/07-english.png" width="250" alt="English version"><br>English version</td>
    <td></td>
    <td></td>
  </tr>
</table>

## Как играть

Откройте `index.html` в браузере. Ничего устанавливать не нужно.

- Игроков: от 1 до 8, все на одном устройстве, телефон передаётся по кругу.
- Длина партии: короткая (12 ходов), средняя (20) или длинная (30).
- Мир: общий, где жизни игроков пересекаются (общий бизнес, долги, конкурсы, работа у друга), или у каждого свой, без пересечений.
- Языки: русский и английский, переключаются кнопкой RU/EN.

Онлайн-режим (каждый играет со своего телефона) работает только в версии на claude.ai. Если открыть файл с диска или через GitHub, будет доступна игра на одном устройстве.

## Что внутри

| Файл | Что в нём |
|---|---|
| `index.html` | страница и стили |
| `core.js` | общие данные: таланты, города, профессии, карты судьбы, мировые события |
| `helpers.js` | правила для персонажа: работа, брак, бизнес, учёба, общие решения друзей |
| `content1.js` – `content7.js` | все ситуации и варианты по годам, на двух языках |
| `engine.js` | ход жизни по годам, симуляция и финальные итоги |
| `ui1.js`, `ui2.js` | интерфейс, онлайн-режим и запуск |

Вся партия считается заново из выборов игроков по общему случайному «зерну», поэтому при одних и тех же выборах результат одинаков на любом устройстве и на любом языке.

---

**American Dream '78** is a browser game for 1–8 players. Each player lives the life of an American born in 1960 to a working-class family, from age 18 (1978) to 65 (2025), picking one of four choices each turn. At the end you see who got richest, happiest and healthiest, and who lived the best life. Open `index.html` in a browser; switch the language with the RU/EN button. Online play works only in the claude.ai version.
