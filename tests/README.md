# Tests

Ende-zu-Ende-Tests mit [Playwright](https://playwright.dev), Testfälle unter `tests/e2e`.

```bash
pnpm exec playwright install chromium # einmalig
pnpm test:e2e
```

Der Testlauf baut die Anwendung und startet `vite preview` selbst.
