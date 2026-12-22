# Tests

Ende-zu-Ende-Tests mit [Playwright](https://playwright.dev), Testfälle unter `tests/e2e`.

```bash
pnpm exec playwright install chromium # einmalig
pnpm test:e2e
```

Der Testlauf baut die Anwendung und startet `vite preview` selbst.

## Formular: Barrierefreiheit und Bildvergleich

`form.spec.ts` prüft sechs Zustände des Formulars bei 1280, 768 und 320 Pixel Breite: Ausgangszustand, alles ausgewählt, mit Erläuterungen, Tastaturfokus und zwei Fehlerfälle. Jeder Zustand läuft durch [axe](https://github.com/dequelabs/axe-core) mit allen Regeln und wird mit einem Referenzbild unter `tests/e2e/__screenshots__` verglichen.

Schriften sehen je Betriebssystem anders aus. Der Bildvergleich läuft deshalb nur unter Linux, also in der CI, oder lokal mit Docker. `pnpm test:e2e` überspringt ihn auf macOS und Windows, Text-Snapshots prüft es überall.

```bash
pnpm test:e2e:docker                    # mit Bildvergleich
pnpm test:e2e:docker --update-snapshots # Referenzbilder nach gewollten Änderungen erneuern
```
