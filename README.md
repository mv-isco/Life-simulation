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

Сайт игры: **https://mv-isco.github.io/Life-simulation/**. Можно и просто открыть `index.html` в браузере, ничего устанавливать не нужно.

Есть два способа играть:

- **Компьютер — экран, телефоны — пульты.** На компьютере нажмите «Создать игру на этом экране»: появятся код и QR-код. Друзья открывают ссылку на своих телефонах (или сканируют QR-код), создают персонажей и выбирают варианты там, а компьютер после каждого хода показывает, кто что выбрал и чем это кончилось. Аккаунты не нужны: телефоны соединяются с компьютером напрямую (WebRTC через [PeerJS](https://peerjs.com/)). Надёжнее всего работает, когда все в одной Wi-Fi сети.
- **На одном устройстве.** Телефон или ноутбук передаётся по кругу.

Настройки партии:

- Игроков: от 1 до 8.
- Длина партии: короткая (12 ходов), средняя (20) или длинная (30).
- Мир: общий, где жизни игроков пересекаются (общий бизнес, долги, конкурсы, работа у друга), или у каждого свой, без пересечений.
- Языки: русский и английский, переключаются кнопкой RU/EN.

Отдельно есть онлайн-режим в версии на claude.ai: там каждому игроку нужен свой аккаунт claude.ai.

## Что внутри

| Файл | Что в нём |
|---|---|
| `index.html` | страница и стили |
| `core.js` | общие данные: таланты, города, профессии, карты судьбы, мировые события |
| `helpers.js` | правила для персонажа: работа, брак, бизнес, учёба, общие решения друзей |
| `content1.js` – `content7.js` | все ситуации и варианты по годам, на двух языках |
| `engine.js` | ход жизни по годам, симуляция и финальные итоги |
| `ui1.js`, `ui2.js` | интерфейс, онлайн-режим и запуск |
| `party.js` | режим «компьютер — экран, телефоны — пульты»: связь между устройствами и их экраны |

Вся партия считается заново из выборов игроков по общему случайному «зерну», поэтому при одних и тех же выборах результат одинаков на любом устройстве и на любом языке.

---

**American Dream '78** is a browser game for 1–8 players. Each player lives the life of an American born in 1960 to a working-class family, from age 18 (1978) to 65 (2025), picking one of four choices each turn. At the end you see who got richest, happiest and healthiest, and who lived the best life. Play at https://mv-isco.github.io/Life-simulation/ or open `index.html` in a browser; switch the language with the RU/EN button. Host a game on a computer and everyone joins from their own phone with a code or QR code, no accounts needed (peer-to-peer via PeerJS; works best on the same Wi-Fi), or pass one device around.
