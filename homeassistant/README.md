# Karty Home Assistant

## Kominek – panel TECH (`kominek-panel-card.js`)

Wszystkie ustawienia na jednym ekranie, w stylu panelu ST-392: kafelki z ikonami, wskaźnik
wyjść, okno ustawiania z kolorową tarczą segmentową, przyciskami ▲▼ (z przytrzymaniem),
Min/Max i Anuluj/Ok. Przełączniki, przyciski i tryby pytają przed wykonaniem.

![](../docs/panel-card-dialog.png)

**Instalacja**
1. Skopiuj plik do `/config/www/kominek-panel-card.js`.
2. Ustawienia → Panele → ⋮ → Zasoby → Dodaj: `/local/kominek-panel-card.js`, typ *Moduł JavaScript*.
3. Dodaj widok typu *Panel* z kartą:

```yaml
type: custom:kominek-panel-card
```

Karta zakłada encje z urządzenia ESPHome o nazwie `kominek-tech`
(`number.kominek_tech_kominek_ustaw_…`, `switch.kominek_tech_…` itd.). Przy innej nazwie
urządzenia zmień prefiks w stałej `P` i nazwy w obiekcie `ST` (oraz encję nadajnika w sekcji „Sterowanie”) na początku pliku.

## Wizualizacja kominka (`kominek-visu-card.js`)

Schemat kominka z płaszczem, przepustnicą, pompami i temperaturami (styl ciemny).

```yaml
type: custom:kominek-visu-card
entities:            # opcjonalnie – nadpisz domyślne encje
  zasilanie: sensor.moja_temperatura_zasilania
  powrot: sensor.moja_temperatura_powrotu
  moc: sensor.moc_kominka
```

Domyślne encje są w obiekcie `KV_DEF` na początku pliku. Część z nich (`kotlownia_temp_*`,
`kominek_moc`) to dodatkowe czujniki autora – podmień je na swoje albo usuń.
