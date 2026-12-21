# Tests

## E2E- und Regressionstests (Playwright)

Die Tests sichern das Verhalten des Standardanforderungskatalogs vor einem Refactoring ab. Sie laufen gegen den
Produktions-Build (`dist/`), den ein minimaler statischer Server (`tests/e2e/support/serve-dist.mjs`) ausliefert.

```bash
pnpm test:e2e                  # baut und führt alle Tests aus
pnpm exec playwright test      # ohne neuen Build (dist/ muss aktuell sein)
pnpm test:e2e:update           # Snapshots nach einer gewollten Änderung neu schreiben
```

Gegen einen laufenden Server (z. B. `pnpm serve`) testen: `E2E_BASE_URL=http://localhost:8080 pnpm exec playwright test`.

### Testdaten

Die echte Katalog-Excel ist per `.gitignore` nicht im Repository. `config/katalog.xlsx` wird deshalb per
Route-Interception aus einer deterministischen Fixture geliefert (`tests/e2e/fixtures/katalog.ts`). Sie bildet die
Struktur der echten Datei nach (Blatt `DATEN`, Vorspann, Kopfzeile ab `Nr.`, Spalten gemäß `public/config/*.json`).
Die 13 Zeilen `Fx-01` … `Fx-13` decken gezielt Filter- und Darstellungsfälle ab. Die Konfigurationsdateien
(`public/config/*.json`) sind die echten.

Datum und Uhrzeit sind auf den 15.03.2026 fixiert (Dateinamen der Exporte, Screenshots).

### Aufbau

| Datei                   | Inhalt                                                                                              |
| ----------------------- | --------------------------------------------------------------------------------------------------- |
| `configurator.spec.ts`  | Auswahlseite: Inhalte, Vorauswahl, Hinweise, Validierung, Query-Parameter, Sitzungsspeicher, Footer |
| `results.spec.ts`       | Ergebnisliste: Filterregeln, Zusatzkriterien, Akkordeon-Inhalte, „Alle ausgeklappt", Navigation     |
| `filter-matrix.spec.ts` | Golden Master der Filterlogik: angezeigte Titel je Kombination aus Art und Eigenschaft (JSON)       |
| `export.spec.ts`        | CSV- und HTML-Export: Dateiname und kompletter Dateiinhalt als Snapshot                             |
| `structure.spec.ts`     | ARIA-Snapshots der Seiten (Rollen, Namen, Texte), Fokus nach dem Laden, Tab-Reihenfolge             |
| `visual.spec.ts`        | Screenshots (`@visual`), Desktop und Mobil                                                          |
| `known-issues.spec.ts`  | Bekannte Fehler als `test.fail()`; bestehen erst nach dem Fix, dann `test.fail()` entfernen         |

Jeder Test prüft zusätzlich automatisch, dass keine unerwarteten Laufzeitfehler auftreten (`pageerror`,
`console.error`, HTTP-Status ≥ 400). Bewusst ausgenommen sind zwei schon vorher fehlende Dateien:
`assets/bundes/style.css` und `sw.js`.

### Snapshots

- `tests/e2e/__snapshots__/`: Text-, JSON-, CSV-, HTML- und ARIA-Snapshots. Plattformunabhängig.
- `tests/e2e/__screenshots__/`: Screenshots. Plattformabhängig (Schriftglättung); die Referenzbilder wurden unter
  Linux mit dem Chromium aus Playwright 1.63.0 erzeugt. Auf macOS/Windows nur die übrigen Tests ausführen:
  `pnpm exec playwright test --grep-invert @visual`.

Ändert ein Refactoring einen Snapshot, ist das ein Befund: erst prüfen, ob die Änderung gewollt ist, dann mit
`pnpm test:e2e:update` übernehmen und den Diff der Snapshot-Dateien mit committen.

### Bekannte Fehler (Ist-Verhalten, in den Tests festgehalten)

- **Deep-Link auf `#/results` mit langsamer Konfiguration liefert eine leere Liste.** `createHashRouter` wird beim
  Import von `src/components/App.tsx` erzeugt und startet den Loader, bevor `configurationService.init()` fertig
  ist. Die Standard-Fixture liefert die Excel deshalb erst nach den beiden Konfigurationsdateien aus;
  `known-issues.spec.ts` reproduziert den Fehler ohne diese Wartezeit.
- **Zeilen ohne Anforderungstext werden importiert.** Leere Excel-Zellen kommen als `null` an, `validateTuple()`
  prüft auf `''` (Fixture-Zeile `Fx-13`).
