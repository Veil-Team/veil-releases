# Veil на роутере с Entware

Пакет `veil-core_<версия>_<арх>.ipk` ставит клиент Veil на роутер, где уже есть
Entware: Keenetic (KN-1010/1011, Giga, Ultra), а также любая другая машина с
opkg. Ставится в `/opt`, данных `%APPDATA%`/`ui.json` не касается, работает без
администратора со стороны прошивки — только root внутри Entware.

Пакет устанавливает `/opt/bin/veil-core`, помощник настройки `/opt/bin/veil` (`veil setup`, `veil rules`, `veil geodata`), rc-скрипт `/opt/etc/init.d/S99veil`, а также готовые `/opt/etc/veil/veil.conf` и `/opt/etc/veil/rules.txt` (сохраняются при обновлении через `conffiles`). Ядро протокола то же, что на Windows и Android (Noise IKpsk2, датаграммный data plane, адаптивный FEC, мультипат, анти-ИИ DPI маскировка), поэтому ссылка `veil://` подходит та же, что у остальных устройств: роутер занимает один слот в блоке адресов пользователя и не вытесняет телефон или ПК.

## Что нужно

- Entware (`opkg`), root в нём.
- `ca-bundle` — обязателен для транспорта `wss`: без пакета ядро не проверяет
  сертификат Cloudflare и пишет `standby path failed … x509: certificate signed
  by unknown authority`. Проверено живьём: без него туннель поднимается по `udp`,
  но резервный путь по `wss` мёртв, а телеметрия не отправляется.
- Ничего другого: `kmod-tun`, `iproute2` и `iptables` не нужны. `kmod-tun` в
  Entware отсутствует вовсе — устройство `/dev/net/tun` предоставляет только
  прошивка роутера.

```sh
opkg update
opkg install ca-bundle
opkg install /tmp/veil-core_0.1.0-beta.4_mipselsf-k3.4.ipk
```

`mipselsf-k3.4` — архитектура MT7621 (Keenetic Giga, Ultra KN-1810, Viva, Hero, Hopper); `aarch64-3.10` — ARM64-модели (Peak, Ultra KN-1811, Titan, Challenger SE); `armv7sf-k3.2` — ARMv7-модели (Skipper, Duo, Hero 4G+). Все три архива собираются автоматически вместе с клиентскими релизами через `tool\package-alpha.ps1`. Сборка одной архитектуры вручную:

```powershell
powershell -ExecutionPolicy Bypass -File tool\package-entware.ps1 `
  -Version 0.1.0-beta.4 -Arch aarch64-3.10 -Goarch arm64
```

(`-Arch` — это фид Entware, в который целится пакет, `-Goarch`/`-Gomips`/`-Goarm` — цели
Go. Соответствие: `mipselsf-k3.4` → `mipsle`/`softfloat`, `aarch64-3.10` →
`arm64`, `armv7sf-k3.2` → `arm`/`7`. Скрипт проверяет, что в собранном бинаре
лежит `e_machine` выбранной архитектуры, иначе пакет не собирается.)

## Быстрая настройка (`veil setup`)

Сразу после `opkg install` запустите интерактивный мастер настройки:

```sh
veil setup
```

Мастер сохранит ссылку `veil://` в `/opt/etc/veil/link.txt` (`chmod 600`), предложит выбрать режим (`proxy` / `tun`), маршрутизацию (`rule` с рулсетами / `global`), пресет DPI-маскировки (`light` / `balanced` / `maximum`), при необходимости залочит транспорт `wss`, загрузит `geoip.dat` + `geosite.dat` в `/opt/var/cache/veil/geodata` и сразу запустит туннель.

Повседневные команды:

```sh
veil status                             # статус туннеля, рулсетов, стелс-режима и geodata
veil rules add proxy .example.com       # добавить правило в /opt/etc/veil/rules.txt
veil set STEALTH=maximum                # поменять параметр в /opt/etc/veil/veil.conf
veil vk import /tmp/vk-cookies.txt      # импорт VK кук/токена, выгруженных с ПК/телефона
veil geodata update                     # обновить geoip.dat и geosite.dat
veil doctor                             # проверить транспорты из сети роутера
veil logs -f                            # смотреть /opt/var/log/veil.log
veil restart                            # применить изменения
```

## Ссылка

Ссылка — учётный секрет: в ней приватный ключ и PSK. Файл пишется с правами 600.

```sh
echo 'veil://…' > /opt/etc/veil/link.txt
chmod 600 /opt/etc/veil/link.txt
```

Второй способ — `LINK='veil://…'` в `/opt/etc/veil/veil.conf`. Файл удобнее:
длинную строку не надо экранировать от `$` и `!`.

`veil-server user add -name router …` выдаёт ссылку так же, как для телефона;
перевыпускать её при обновлении клиента не нужно.

## Режимы

`MODE` в `/opt/etc/veil/veil.conf`:

- **proxy** (по умолчанию) — на роутере поднимается SOCKS5 и HTTP-CONNECT
  листенер (`LISTEN=0.0.0.0:1080`). Ничего в маршрутизации не меняется: упал
  туннель — локальная сеть и интернет живут как обычно, просто без Veil. Это
  единственный режим, который гарантированно работает на любой прошивке, потому
  что не требует ни модуля ядра, ни прав на маршруты.
- **tun** — клиент открывает `/dev/net/tun`. Если оставить `TUN_SUBNETS=''`,
  маршрутизация остаётся ручной (см. ниже); если указать подсети LAN
  (например `TUN_SUBNETS='192.168.1.0/24'`), `S99veil` сам поднимет policy routing
  в таблице `100` (с `throw` для локальных диапазонов RFC1918) на `start` и
  уберёт правила на `stop`.

Управление сервисом:

```sh
veil start   # или /opt/etc/init.d/S99veil start
veil status
veil stop
```

Скрипт запускается при загрузке (`S99`), `ENABLED=no` отключает автозапуск, не
удаляя пакет. Лог — `/opt/var/log/veil.log`, pid — `/opt/var/run/veil.pid`,
кэш `geodata` и состояния — `/opt/var/cache/veil/`.

## Рулсеты, GeoIP/GeoSite и стелс-режимы

Из коробки в `/opt/etc/veil/veil.conf` включён сплит-режим `ROUTING=rule`:

- `BYPASS_GEOIP='ru,by'` и `BYPASS_GEOSITE='ru'` — прямой обход для РФ/РБ через
  автоматически скачиваемые `geoip.dat` / `geosite.dat` (если прямой доступ к
  репозиторию заблокирован, ядро докачает базы сразу после подъёма туннеля).
- `PROXY_GEOSITE='youtube,discord,openai,instagram,meta,twitter'` — принудительный
  туннель для ключевых сервисов поверх странового обхода.
- `BLOCK_GEOSITE='category-ads-all'` — блокировка рекламы и трекеров на уровне роутера
  (очистите в `''`, чтобы отключить).
- `RULES_FILE=/opt/etc/veil/rules.txt` — готовые исключения для локалки и интерфейса
  роутера (`192.168.0.0/16`, `my.keenetic.net`) и пользовательские правила `proxy`/`direct`/`block`.
  Домен соответствует самому имени и всем поддоменам; ведущая `*.` принимается как тот же
  суффикс (включая apex, то есть `*.example.com` матчит и `example.com`).
- `STEALTH=balanced` — пресет маскировки от ТСПУ (`light`, `balanced`, `maximum` или `link`
  чтобы брать настройки из самой ссылки `veil://`).
- `ROUTING=global` — весь трафик идёт через туннель (блокировки `BLOCK_GEOSITE`/`BLOCK_LIST`
  продолжают работать).

## proxy: как пустить клиентов

Ссылку на листенер задают вручную — автоматического перехвата в этом режиме нет
(в ядре нет поддержки прозрачного прокси: оно умеет только SOCKS5 и HTTP).

- Телевизор, приставка, браузер с настройкой прокси: `socks5://192.168.1.1:1080`
  или `http://192.168.1.1:1080`.
- Android: SOCKS5 в настройках Wi-Fi, «By-pass proxy for» — локалка.
- Windows: «Прокси» в параметрах системы.
- Клиенты, которые прокси не умеют, требуют внешнего tproxy-слоя
  (`hev-socks5-tproxy` есть в Entware) — это уже не наш пакет.

`LISTEN=0.0.0.0:1080` открыт на всех интерфейсах, включая WAN: авторизации в
листенере нет. Если роутер доступен снаружи, ограничьте порт файрволом:

```sh
iptables -I INPUT -p tcp --dport 1080 ! -s 192.168.1.0/24 -j DROP
```

## tun: маршруты вручную

Сначала проверьте, что прошивка дала устройство:

```sh
[ -c /dev/net/tun ] && echo ok
```

Если файла нет — модуля TUN в прошивке нет, остаётся `MODE=proxy`.

Клиент создаёт интерфейс, поднимает его и настраивает адрес/MTU сам
(`veil-core run -tun veil0 -no-routes`). Дальше трафик заворачивается правилами:

```sh
# таблица для туннеля
ip route add default dev veil0 table 100
ip rule add from 192.168.1.0/24 lookup 100 priority 1000
# трафик самого роутера, если нужен
ip rule add from all lookup 100 priority 1100
```

Проверка: `curl -s https://ifconfig.co/json` с клиента LAN должен вернуть адрес
сервера, `ip rule show` — вашу строку. Снять: `ip rule del priority 1000`,
`ip route flush table 100`.

Что важно знать до того, как включать: с `ip rule from all` пакеты самого
клиента Veil тоже уйдут в туннель, и он замкнётся на себя. Транспортный сокет
привязан к физическому интерфейсу только на Windows, поэтому на роутере клиент
нужно исключить из правила (например `ip rule add uidrange 0-0 …` не поможет при
root — используйте `-no-routes` и правило по адресу сервера):

```sh
ip route add <IP-сервера> via <шлюз-провайдера> table main
```

Kill switch на роутере не реализован: при падении клиента правила остаются, и
трафик уходит в никуда — это честнее, чем молча вернуть его напрямую, но
прибирать правила после сбоя придётся руками (`S99veil stop` их не снимает,
потому что не ставит).

## Флаги

Всё, что принимает `veil-core run`, доступно через `EXTRA` в конфиге:

```sh
EXTRA='-only wss -fec 2:1:512 -pacing 20000000 -rules /opt/etc/veil/rules.txt'
```

- `-only wss` — не тратить бюджет хендшейка на транспорты, которые провайдер
  режет.
- `-fec 2:1:512` — Reed-Solomon для путей с потерей 1–2 %; parity включается
  только по факту потерь, на чистой линии бесплатен.
- `-pacing 20000000` — сгладить burst'ы под слабый канал (бит/с).
- `-vk-cookies` / `VK_COOKIES` в `/opt/etc/veil/veil.conf` (удобнее всего через `veil vk import`, скопировав куки из `Settings → VK account` на ПК или телефоне) — авторизация для `vk-turn` после отключения анонимных звонков в ВК.
- `-telemost <ссылка>` — комната **Яндекс Телемоста** (`https://telemost.yandex.ru/j/...`, работает анонимно без аккаунта) в качестве TURN-резерва под белые списки в дополнение к `-vk-hash`.
- `-rules`/`-geoip`/`-geosite`/`-block` — фильтры по адресам; в proxy-режиме
  решение принимается на соединение и сначала по имени, в tun — только по
  адресу.
- `-rekey 2h` — ротация ключей в простое (по умолчанию 2 ч).

## Диагностика

```sh
/opt/etc/init.d/S99veil status
tail -n 50 /opt/var/log/veil.log
/opt/bin/veil-core doctor -link "$(cat /opt/etc/veil/link.txt)"
```

`doctor` поднимает хендшейк по каждому транспорту из ссылки и печатает таблицу
`TRANSPORT/RESULT/RTT/DETAIL` — он отвечает на вопрос, какие пути живы из сети
этого роутера прямо сейчас, не поднимая туннель.

Типовые строки:

| строка в логе | что значит |
| --- | --- |
| `no link: put it in /opt/etc/veil/link.txt` | ссылка не задана |
| `error: proto: unsupported link version` | ссылка битая или от другой схемы |
| `x509: certificate signed by unknown authority` | не установлен `ca-bundle` |
| `dial … network is unreachable` | нет маршрута до сервера (провайдер/локальная сеть) |
| `handshake timed out` | пакеты до сервера не доходят: транспорт режется |

## Удаление

```sh
/opt/etc/init.d/S99veil stop
opkg remove veil-core
```

Конфиг и ссылка в `/opt/etc/veil` остаются: повторная установка поднимает
туннель тем же ключом.