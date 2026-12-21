# Tests

Ende-zu-Ende-Tests mit [Playwright](https://playwright.dev), Testfälle unter `tests/e2e`.

```bash
pnpm exec playwright install chromium # einmalig
pnpm test:e2e
```

Der Testlauf baut die Anwendung und startet `vite preview` selbst.

## Formular: Barrierefreiheit und Bildvergleich

`form.spec.ts` prüft sechs Zustände des Formulars bei 1280, 768 und 320 Pixel Breite: Ausgangszustand, alles ausgewählt, mit Erläuterungen, Tastaturfokus und zwei Fehlerfälle. Jeder Zustand läuft durch [axe](https://github.com/dequelabs/axe-core) mit allen Regeln und wird mit einem Referenzbild unter `tests/e2e/__screenshots__` verglichen.

Schriften sehen je Betriebssystem anders aus. Der Bildvergleich läuft deshalb nur unter Linux, also in der CI, oder lokal mit Docker. `pnpm test:e2e` überspringt ihn auf macOS und Windows.

```bash
pnpm test:e2e:docker                    # mit Bildvergleich
pnpm test:e2e:docker --update-snapshots # Referenzbilder nach gewollten Änderungen erneuern
```

## Regressionstests mit Snapshots

Diese Tests sichern das fachliche Verhalten ab: Filterlogik, Exporte, Inhalte der Ergebnisliste, Struktur für
Screenreader. Ändert eine Umstellung (z. B. KoliBri, Build) einen Snapshot, ist das ein Befund: erst prüfen, ob die
Änderung gewollt ist, dann übernehmen.

| Datei                   | Inhalt                                                                                                    |
| ----------------------- | --------------------------------------------------------------------------------------------------------- |
| `configurator.spec.ts`  | Auswahlseite: Inhalte, Vorauswahl, Hinweise, Validierung, Query-Parameter, Sitzungsspeicher, Footer       |
| `results.spec.ts`       | Ergebnisliste: Filterregeln, Zusatzkriterien, Inhalte der Einträge, „Alle ausgeklappt“, Navigation        |
| `filter-matrix.spec.ts` | Angezeigte Anforderungen je Kombination aus Art und Eigenschaft (JSON)                                    |
| `export.spec.ts`        | CSV- und HTML-Export: Dateiname und kompletter Dateiinhalt                                                |
| `structure.spec.ts`     | ARIA-Snapshots der Seiten, Fokus nach dem Laden, Tab-Reihenfolge                                          |
| `visual.spec.ts`        | Ergebnisliste bei 1280, 768 und 320 Pixel Breite: axe und Bildvergleich, wie `form.spec.ts` beim Formular |
| `known-issues.spec.ts`  | Bekannte Fehler als `test.fail()`; nach dem Fix meldet Playwright „unerwartet bestanden“                  |

- **Testdaten:** `tests/e2e/fixtures/katalog.ts` liefert eine Katalog-Excel mit 13 Zeilen `Fx-01` … `Fx-13`, die gezielt
  Filter- und Darstellungsfälle abdecken. Die Konfiguration unter `public/config/*.json` ist die echte. Datum und
  Uhrzeit stehen fest auf dem 15.03.2026 (Dateinamen der Exporte).
- **Laufzeitfehler:** Jeder dieser Tests schlägt zusätzlich bei `pageerror`, `console.error` oder HTTP-Status ab 400 fehl.
- **Snapshots:** Text, JSON, CSV, HTML und ARIA liegen unter `tests/e2e/__snapshots__/<Testdatei>/`, Bilder unter
  `tests/e2e/__screenshots__/`. Neu schreiben: `pnpm test:e2e --update-snapshots` (Bilder nur unter Linux oder mit
  `pnpm test:e2e:docker --update-snapshots`).

### Bekannte Fehler

- **Direkter Aufruf von `#/results` liefert eine leere Liste, wenn die Konfiguration langsamer lädt als die Excel.**
  Der Router in `src/components/App.tsx` entsteht beim Laden des Moduls und startet das Laden der Ergebnisse, bevor
  `configurationService.init()` fertig ist. Die übrigen Tests liefern die Excel deshalb erst nach den
  Konfigurationsdateien aus; `known-issues.spec.ts` zeigt den Fehler ohne diese Wartezeit.
- **Zeilen ohne Anforderungstext werden importiert.** Leere Excel-Zellen kommen als `null` an, `validateTuple()` prüft
  auf `''` (Zeile `Fx-13`).
