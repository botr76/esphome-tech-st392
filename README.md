# esphome-tech-st392

**Sterownik kominkowy TECH ST-392 zPID w Home Assistant – lokalnie, bez chmury, z zapisem parametrów.**

ESP32 z ESPHome podsłuchuje magistralę TECH RS między panelem a modułem wykonawczym sterownika
i wysyła rozkazy dokładnie tak, jak robi to panel. Wszystkie parametry z menu panelu można
czytać i zmieniać z Home Assistanta, a do tego uruchomić rozpalanie, skasować alarm,
włączyć/wyłączyć przepustnicę czy kalibrację.

> ⚠️ **Projekt nieoficjalny**, niezwiązany z firmą TECH Sterowniki. Sterownik kominka z płaszczem
> wodnym odpowiada za bezpieczeństwo instalacji. Zapis do sterownika robisz **na własną
> odpowiedzialność**. Nadajnik po starcie ESP jest zawsze wyłączony, a w pierwszej minucie
> po starcie nic nie jest wysyłane.

![Karta „Kominek – panel TECH”](docs/panel-card.png)

## Co działa

| | |
|---|---|
| **Odczyt** | temperatury (C.O., C.W.U., bufor, spaliny), zadana, tryb pracy, alarm, przepustnica (pozycja, zadana, ruch), pompy, styk, wszystkie parametry menu |
| **Zapis** | zadana C.O., parametry Ustawień C.O., pompy dodatkowej, rozpalania/wygaszania, menu serwisowego, przedmuchu, tryb pracy pomp, bufor, styk, przepustnica wł/wył |
| **Akcje** | Rozpal, Kasuj alarm, Kalibracja przepustnicy |
| **Diagnostyka** | dziennik zmian rejestrów, rozkazy panelu, zrzut wszystkich rejestrów, log nieznanych ramek, emulacja modułu internetowego (eksperyment) |
| **Karty HA** | „Kominek – panel TECH” (ikony i okno ustawiania jak na panelu), wizualizacja kominka |

Skuteczność zapisu: **18/18 rozkazów przyjętych za pierwszym razem** (ESP nadaje w trakcie
długiej ramki sterownika, gdy linia panelu jest wolna – szczegóły w [docs/protokol.md](docs/protokol.md)).

## Testowane na

| | |
|---|---|
| Sterownik | TECH ST-392 zPID (ekran startowy: „ST-390 Sterownik kominka”) |
| Oprogramowanie | LCD 3.0-r4 · MOD 3.0-r3 · zPID 5.7 |
| ESP | ESP32 DevKit (WROOM-32), ESPHome 2026.12, framework ESP-IDF |
| Home Assistant | 2026.12 |

Inne wersje oprogramowania (4.x, 5.x, 6.x) i modele (ST-391, ST-392S) **mogą mieć inne numery
rejestrów**. Zacznij wtedy od samego odczytu i [procedury podsłuchu](docs/podsluch.md).
Chętnie przyjmę opisy różnic (Issues / Pull Requests).

## Szybki start

1. **Sprzęt:** zbuduj interfejs wg [docs/sprzet.md](docs/sprzet.md) (kilka rezystorów i 2× BC547).
   Najpierw tylko odbiór – nadajnik można dolutować później.
2. **ESPHome:** skopiuj `esphome/kominek-tech.yaml` i `esphome/tech-st392.yaml` do katalogu ESPHome,
   utwórz `secrets.yaml` na podstawie `secrets.yaml.example`, wgraj.
3. **Sprawdź odczyt:** encje „Tech ramki odebrane” i „Tech ramki panelu” powinny rosnąć (~330/min),
   „Tech błędy ramek” stać w miejscu, temperatury zgadzać się z panelem.
4. **Zapis:** włącz w HA „Tech nadajnik aktywny” i zmień jakiś parametr. W logu ESP zobaczysz
   `wysłano w trakcie ramki 01FE …`, echo `ROZKAZ PANELU …` i `OK po 1 próbie`.
5. **Karty:** [homeassistant/README.md](homeassistant/README.md).

## Dokumentacja

- [docs/protokol.md](docs/protokol.md) – warstwa fizyczna, ramki, CRC, cykl odpytywania, jak nadaje ESP, moduł internetowy
- [Przeglądarka rejestrów (online)](https://botr76.github.io/esphome-tech-st392/docs/rejestry.html) – ~100 rejestrów: znaczenie, kodowanie, status, mapa rozkazów, ekrany menu
- [docs/sprzet.md](docs/sprzet.md) – schemat interfejsu odbiorczego i nadajnika
- [docs/podsluch.md](docs/podsluch.md) – jak ustalić rejestry innego sterownika
- [hardware/obudowa](hardware/obudowa) – obudowa do druku 3D (STL + skrypt)

## Podziękowania

- [agirilovich/Tech_RS-mqtt-gateway](https://github.com/agirilovich/Tech_RS-mqtt-gateway) – format ramki, CRC, idea interfejsu na BC547
- wątki na [elektroda.pl](https://www.elektroda.pl/rtvforum/topic2975308.html) i [forum.arturhome.pl](https://forum.arturhome.pl/t/sterowniki-tech-i-protokol-rs/15595) o protokole TECH RS
- kod, analiza protokołu i dokumentacja powstały we współpracy z asystentem AI (Claude)

## Licencja

[MIT](LICENSE). Nazwy TECH, ST-392, eModul są znakami ich właścicieli i użyte tylko informacyjnie.

---

### English (short)

ESPHome package for the **TECH ST-392 zPID** fireplace controller (Polish manufacturer TECH Sterowniki).
An ESP32 sniffs the proprietary **TECH RS** bus (inverted UART 9600 8N1, frames `02 26 <addr> [reg val]… 02 18 CRC16/MCRF4XX`)
and injects panel commands, so every menu parameter can be **read and written** from Home Assistant –
locally, without the eModul cloud. Includes a full register/command map (https://botr76.github.io/esphome-tech-st392/docs/rejestry.html), Polish),
the timing trick that makes writes reliable (transmit *during* the controller's long `01FE` frame), hardware schematic,
3D-printable enclosure and two custom Lovelace cards. Unofficial project – use at your own risk.
