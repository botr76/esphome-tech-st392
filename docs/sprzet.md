# Sprzęt

Interfejs ma dwa kanały odbiorcze (linia sterownika i linia panelu) oraz nadajnik na linię panelu.
Wszystko mieści się na kawałku płytki uniwersalnej.

> Przed podłączeniem **zmierz miernikiem** napięcia na żyłach przy włączonym sterowniku.
> Kolory żył w Twojej instalacji mogą być inne niż tu opisane.

## Lista części

| Element | Ilość |
|---|---|
| ESP32 DevKit (WROOM-32) | 1 |
| Rezystor 10 kΩ | 5 |
| Rezystor 4,7 kΩ | 2 |
| Rezystor 100 Ω | 1 |
| Tranzystor BC547 (B/C) | 2 |
| Rozgałęźnik RJ12 + kabel 6P4C (lub odczep na istniejącym kablu) | 1 |
| Zasilacz USB 5 V dla ESP32 | 1 |
| Analizator stanów logicznych 8 kanałów (opcjonalnie, bardzo pomaga) | 1 |

## Magistrala

Kabel między panelem a modułem wykonawczym ma 4 żyły: **GND**, **zasilanie ok. +13 V**
(nie podłączamy) i **dwie linie danych**, każda w jedną stronę:

| Linia | Kierunek | Spoczynek | Uwagi |
|---|---|---|---|
| linia sterownika | moduł → panel | niski (0 V), w ramce 3,3 V | odwrócony UART 9600 8N1 |
| linia panelu | panel → moduł | wysoki ok. 5 V (podciągnięcie ~2,7 kΩ w sterowniku) | w ramce też odwrócony UART |

## Odbiór

```
linia sterownika ──[10 kΩ]──────────────── GPIO16   (UART RX, inverted: true)

linia panelu ──┬──[10 kΩ]──┬────────────── GPIO18   (remote_receiver, ok. 2,2–2,5 V)
   (odczep)    │           [10 kΩ]
               │            │
               │           GND
               └── do nadajnika (niżej)

GND magistrali ─────────────────────────── GND ESP32
```

Dzielnik 10 k/10 k jest **konieczny** – chroni GPIO18 przed 5 V linii panelu.

## Nadajnik (zapis)

Dwa tranzystory szeregowo działają jak bramka AND: linia jest ściągana do masy tylko wtedy,
gdy ESP jednocześnie daje zezwolenie (GPIO19) i nadaje dane (GPIO17). Bez zezwolenia oba
tranzystory są zatkane i panel pracuje normalnie, nawet gdy ESP się restartuje.

```
odczep linii panelu ──[100 Ω]── C  T1 (BC547)
                                E  T1 ── C  T2 (BC547)
                                         E  T2 ── GND

GPIO17 (UART2 TX) ──[4,7 kΩ]──┬── B T1        GPIO19 (zezwolenie) ──[4,7 kΩ]──┬── B T2
                            [10 kΩ]                                         [10 kΩ]
                               │                                               │
                              GND                                             GND
```

- BC547, płaską stroną do siebie: **C – B – E** (sprawdź w karcie katalogowej swojego egzemplarza).
- TX nie jest odwracany programowo: spoczynek UART = stan wysoki = T1 przewodzi → linia w stanie
  „spoczynek w ramce”, bit startu = T1 zatkany → linia wysoka. Odwrócenie robi tranzystor.
- Przy nadawaniu linia spada do ok. 0,4 V.
- Kontrola po zlutowaniu (bez zasilania): między końcem rezystora 100 Ω a GND powinno być
  bardzo dużo (u autora 0,9 MΩ), czyli tranzystory nie zwierają linii.

## Zasilanie

Najprościej z ładowarki USB. Zasilanie +13 V z magistrali da się wykorzystać przez przetwornicę
(np. MP1584 ustawioną na 5 V, dioda 1N5819 na wejściu), ale wtedy ostrożnie z masą.

## Obudowa

[hardware/obudowa](../hardware/obudowa) – STL pudełka i pokrywy oraz skrypt, z którego powstały.
