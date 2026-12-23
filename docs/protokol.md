# Protokół TECH RS (ST-392 zPID, oprogramowanie 3.0)

Pełna lista rejestrów: [rejestry.html](rejestry.html). Tu najważniejsze zasady.

## Warstwa fizyczna

- Dwie osobne linie danych (sterownik → panel i panel → sterownik), każda w jedną stronę.
- **Odwrócony UART, 9600 bit/s, 8N1** (bit ≈ 104 µs).
- Sterownik nadaje bajty z odstępami ok. 0,4–0,5 ms i robi w ramce przerwy do ~8,6 ms,
  więc ramka 184 B trwa ok. **270 ms**, a nie 192 ms.

## Ramka

```
02 26 | FF 0x | [rejestr 2 B][wartość 2 B] … | 02 18 | CRC 2 B
```

- `02 26` – początek, `02 18` – koniec danych.
- Adres: `FF 00` sterownik, `FF 01` panel, `FF F4` moduł internetowy.
- Rejestry i wartości big-endian.
- **CRC-16/MCRF4XX**: init `0xFFFF`, wielomian odwrócony `0x8408`, liczone od `02 26` do bajtu
  przed `02 18`, wysyłane starszym bajtem naprzód.
- Pusta ramka (8 B), np. `02 26 FF 01 02 18 CC CC`, oznacza „zapytanie”.
- `02 18` może wystąpić wewnątrz danych – koniec ramki rozpoznaje się dopiero po zgodnym CRC.

```c
uint16_t crc = 0xFFFF;
for (i = 0; i < len; i++) { crc ^= d[i]; for (k = 0; k < 8; k++) crc = (crc & 1) ? (crc >> 1) ^ 0x8408 : crc >> 1; }
```

## Cykl odpytywania (~0,9 s) – panel jest masterem

| Krok | Kto | Ramka | Czas | Zawartość |
|---|---|---|---|---|
| 1 | panel | pusta, 8 B | 9 ms | zapytanie |
| 2 | sterownik | `01FE…`, 184 B | ≈270 ms | lista rejestrów rozkazów, które sterownik przyjmuje (wszystkie = 0) |
| 3 | panel | `01FE 0208 0209` (+ rozkaz), 20+ B | 23 ms | ramka rozkazów, pozycje 0 / 1 / 2 |
| 4 | sterownik | `0376…`, 44 B | ≈63 ms | m.in. stany modułów GSM (035F) i WiFi (0387) |
| 5 | panel | `0409` (+ rozkaz) | 14 ms | ramka rozkazów przedmuchu / modułów |
| 6 | sterownik | `157D…`, 128 B | ≈185 ms | temperatury, nastawy, tryb, alarm, przepustnica |
| 7–8 | panel / sterownik | `1589…`, 128 B | ≈185 ms | wyjścia, parametry |
| 9–10 | panel / sterownik | `16FE…`, 44 B | ≈63 ms | licznik siłownika, przedmuch |

Odstępy między ramkami to tylko **1–6 ms**: panel odzywa się 1–5 ms po końcu ramki sterownika.
**Na magistrali nie ma wolnych przerw.**

## Rozkazy panelu

Panel wysyła rozkaz **jeden raz**, wstawiając parę `rejestr wartość` w ramkę rozkazów:

```
02 26 FF 01  01FE 0000  [poz. 0]  0208 0000  [poz. 1]  0209 0000  [poz. 2]  02 18 CRC
02 26 FF 01  0409 0000  [rozkaz]                                            02 18 CRC
```

Przykład – temperatura załączania pompy C.O. = 54 °C (rozkaz `025A`, pozycja 0):

```
02 26 FF 01 01 FE 00 00 02 5A 00 36 02 08 00 00 02 09 00 00 02 18 31 4D
```

Sterownik potwierdza zmianę w swoim rejestrze stanu (dla `025A` to `15E2`) po ok. 4 s.
Rozkazy modułów (`0387`, `035F`) panel ponawia co ~3,9 s, aż przyjdzie potwierdzenie.
Pełna mapa (28 rozkazów) – w [rejestry.html](rejestry.html), sekcja „Mapa rozkazów panelu”.

## Jak nadaje ESP

Nadawanie po końcu ramki sterownika zawsze zderza się z odpowiedzią panelu (1–5 ms później).
Działa za to nadawanie **w trakcie** długiej ramki `01FE`: sterownik wtedy nadaje, a panel
czeka na koniec jego odpowiedzi, więc **linia panelu jest wolna przez ~270 ms**.

1. Parser ramek sterownika (UART) czeka na ramkę zaczynającą się od `01FE`.
2. Gdy dotrze jej **100.–150. bajt** (zostaje ≥ 50 ms, nasza ramka trwa ~25 ms) i bufor jest pusty
   (bajt jest świeży), ESP włącza zezwolenie, nadaje ramkę jak z panelu i wyłącza zezwolenie.
3. **Echo:** ESP odbiera własną ramkę na linii panelu → ramka przeszła czysto.
4. **Weryfikacja:** czeka do 5 s, aż rejestr stanu przyjmie nową wartość. Do 5 prób.

Skutek uboczny: sterownik ucina wtedy swoją ramkę `01FE` (licznik „Tech błędy ramek” +1) – bez znaczenia.

| Wersja | Moment nadania | Wynik |
|---|---|---|
| 4.2–4.3 | po „ciszy” mierzonej na pinach | ~50 % |
| 4.4–4.6 | po końcu ramki `01FE` | 0 % (zderzenie z panelem) |
| 4.7+ | **w trakcie** ramki `01FE` | 100 %, po 1 próbie |

## Moduł internetowy (FFF4)

- Po włączeniu modułu w menu panel wysyła `0387=1` (WiFi) lub `035F=1` (GSM) w ramce `0409`.
- Sterownik raz na cykl wysyła `02 26 FF F4 02 18 A1 DE` i **czeka ~3 s** na odpowiedź modułu.
- ESP z włączonym przełącznikiem „Tech emulacja modułu (eksperyment)” odpowiada tą samą pustą
  ramką – sterownik przyjmuje „moduł”, panel pokazuje menu modułu internetowego.
- Potem sterownik wysyła do modułu ramkę 132 B (adres `FFF4`): temperatury, pompy, przepustnica,
  zadane i ich zakresy (`169E` = 85/30, `169F` = 70/30), tryb w kodach modułu oraz rejestry zapisu
  zadanych `01F6` / `028E`. Moduł może więc zmieniać tylko zadane – kanał panelu daje więcej.
