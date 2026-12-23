# Jak ustalić rejestry innego sterownika TECH

Numery rejestrów różnią się między modelami i wersjami oprogramowania. Procedura, którą
powstała mapa dla ST-392 (oprogramowanie 3.0):

## 1. Tylko odbiór

Zbuduj sam kanał odbiorczy linii sterownika (GPIO16) i linii panelu (GPIO18), bez nadajnika.
Wgraj pakiet – nadajnik i tak jest domyślnie wyłączony.

Sprawdź encje:
- „Tech ramki odebrane” i „Tech ramki panelu” rosną, „Tech błędy ramek” stoi,
- log `nieznane` jest pusty (inaczej masz inny format ramek – wklej go w Issue).

## 2. Zrzut rejestrów

Przycisk **„Tech zrzut rejestrów”** wysyła wszystkie wartości do logu ESP i encji
„Tech zrzut rejestrów”. Porównaj z ekranem panelu – temperatury są ×0,1 °C, nastawy w °C,
minutach albo sekundach.

## 3. Dziennik zmian

Encja **„Tech zmiany rejestrów”** pokazuje `RRRR:stara>nowa` przy każdej zmianie.
Zmieniaj na panelu **po jednym parametrze, o 1 w górę i z powrotem**, odczekując ~10 s
między krokami (sterownik potwierdza po ~4 s). Zapisuj, co zmieniłeś i o której.

## 4. Rozkazy panelu

Encja **„Tech rozkazy panelu”** i log `ROZKAZ PANELU` pokazują, co panel wysłał:
`FF01: 01FE=0 025A=54 0208=0 0209=0` → rozkaz `025A`, pozycja 0 (za `01FE`).
Para „rozkaz panelu → rejestr stanu” wystarcza do zapisu z HA – dopisz `number`
z `reg` (rozkaz), `ver` (rejestr stanu), `pos` (0/1/2) i `slot` (0 = ramka 01FE, 1 = ramka 0409),
wzorując się na istniejących w `tech-st392.yaml`.

## 5. Analizator stanów logicznych

Przy czymś nietypowym (inne ramki, czasy) najwięcej daje nagranie obu linii analizatorem
(PulseView / sigrok, 1 MHz). Dekoder UART: 9600 8N1, **inverted**.

## Podziel się wynikiem

Opis różnic (model, wersja z ekranu startowego, inne numery rejestrów) najlepiej jako Issue
albo Pull Request z poprawką do dokumentacji.
