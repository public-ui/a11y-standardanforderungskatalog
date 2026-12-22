# Barrierefreiheit-Dienstekonsolidierung / Standardanforderungskatalog

Dieses Git Repository enthält Ressourcen und Informationen im Zusammenhang mit der Barrierefreiheit für die öffentlichen Stellen des Bundes, speziell bezogen auf die Barrierefreie-Informationstechnik-Verordnung (BITV 2.0) und die Europäische Norm EN 301 549.

Der Standardanforderungskatalog wurde in der Zusammenarbeit des **Bundesministerium des Innern und für Heimat** (BMI), dem **LBIT Hessen** und dem **Informationstechnikzentrum Bund** (ITZBund) realisiert.

## Inhalte

### 1. BITV 2.0

Die Barrierefreie-Informationstechnik-Verordnung (BITV 2.0) ist die maßgebliche Richtlinie für die Barrierefreiheit von IT-Lösungen für öffentliche Stellen des Bundes. Die Anforderungen und Präzisierungen gemäß BITV 2.0 sind hier dokumentiert.

### 2. EN 301 549

Die Europäische Norm EN 301 549 stellt umfassende Anforderungen an die Barrierefreiheit von IKT-Produkten und -Dienstleistungen. In diesem Abschnitt finden Sie relevante Informationen und Verweise auf diese Norm.

### 3. Web Content Accessibility Guidelines (WCAG) 2.1

Die aktuellen Web Content Accessibility Guidelines (WCAG) 2.1 des W3C Konsortiums werden in vielen Punkten von EN 301 549 referenziert. Dieser Abschnitt bietet eine Übersicht über die relevanten Aspekte dieser Leitlinien.

### 4. Standardanforderungskatalog Barrierefreiheit

Für die Maßnahmen der Dienstekonsolidierung wurde ein Standardanforderungskatalog Barrierefreiheit entwickelt. Dieser Katalog erleichtert die Identifizierung konkreter Anforderungen aus den bestehenden Normen für die Soft- und Hardware im Zusammenhang mit IT-Maßnahmen des Bundes.

### 5. Webanwendung auf dem Portal Barrierefreiheit

Der Standardanforderungskatalog Barrierefreiheit steht als Webanwendung auf dem Portal Barrierefreiheit zur Verfügung. Der Zugriff erfolgt über den folgenden Link: [https://www.barrierefreiheit-dienstekonsolidierung.bund.de/Standardanforderungskatalog](https://www.barrierefreiheit-dienstekonsolidierung.bund.de/Standardanforderungskatalog)

## Einbinden

Die App rendert in den Knoten `<div id="bmi-standardanforderungskatalog-app">`. Mit `data-heading-level` legt die einbindende Seite fest, auf welcher Ebene (1–6) der App-Titel steht. Alle weiteren Überschriften der App folgen darunter. Was tiefer als Ebene 6 läge, erscheint als fetter Text ohne Überschrift, weil HTML nur h1 bis h6 kennt. Ohne Angabe steht der Titel auf Ebene 1.

```html
<div id="bmi-standardanforderungskatalog-app" data-heading-level="2"></div>
```

## Entwicklung

Voraussetzungen: Node.js 24 und pnpm (Version siehe `packageManager` in der `package.json`).

```bash
pnpm install
pnpm fetch:catalog # aktuellen Katalog von kolibri.bund.de laden und nach public/config/katalog.json umwandeln
pnpm start         # Entwicklungsserver
pnpm build         # Build nach dist
pnpm test:e2e      # Browsertests, siehe tests/README.md
```

Zu jedem Pull Request aus diesem Repository entsteht eine Vorschau, der Link steht als Kommentar am Pull Request. Sie enthält den aktuellen Katalog von kolibri.bund.de.

Jeder Pull Request durchläuft Format, ESLint, Stylelint, Knip, Build, Browsertests, Audit und CodeQL. Abhängigkeiten aktualisiert Renovate (`renovate.json`): Minor- und Patch-Updates werden bei grüner Pipeline automatisch übernommen, Major-Updates erst nach Freigabe im Dependency Dashboard.

Der Build enthält nur, was die Anwendung verwendet: `vite/slim.ts` entfernt das Theme-CSS nicht genutzter KoliBri-Komponenten, nicht genutzte Icons und alle Schriftformate außer woff2. Der Bedarf wird bei jedem Build aus dem Code ermittelt.

## Release

Jede Version bekommt ein Git-Tag und ein GitHub-Release mit Release Notes. Es werden keine Artefakte gebaut oder angehängt und keine Pakete veröffentlicht. Das Quellcode-Archiv ergänzt GitHub selbst.

1. `version` in der `package.json` erhöhen und nach `develop` mergen.
2. Die gemergten Pull Requests als Rohfassung abrufen. `previous_tag_name` ist das letzte Tag:

   ```bash
   gh api repos/public-ui/a11y-standardanforderungskatalog/releases/generate-notes \
     -f tag_name=2.0.0-beta.0 -f target_commitish=develop -f previous_tag_name=1.1 \
     --jq .body > /tmp/release-notes.md
   ```

3. Daraus die Release Notes auf Deutsch schreiben. Oben stehen zwei bis drei Sätze dazu, was sich für Nutzer:innen ändert, darunter die Änderungen nach Themen, jeweils mit Link zum Pull Request:

   ```markdown
   Was sich für Nutzer:innen ändert, in zwei bis drei Sätzen.

   ## Neues

   - Änderung (#123)

   ## Behobenes

   - Änderung (#124)

   ## Technisches

   - Änderung (#125)
   ```

4. Das Release veröffentlichen, dabei entsteht auch das Tag. `--prerelease` nur bei Vorabversionen angeben:

   ```bash
   gh release create 2.0.0-beta.0 --target develop --title 2.0.0-beta.0 \
     --notes-file /tmp/release-notes.md --prerelease
   ```

Die Anwendung liest den Katalog beim Aufruf aus `config/katalog.json`, die Datei muss beim Ausliefern dort liegen. So lässt sich der Katalog ohne neues Release aktualisieren.

Gepflegt wird der Katalog in Excel. Nach jeder Änderung die Datei umwandeln und die erzeugte JSON-Datei ausliefern:

```bash
pnpm convert:catalog katalog.xlsx katalog.json
```

## Mitwirkung

Wir laden Entwickler:innen, Designer:innen und Interessierte dazu ein, zur Verbesserung der Barrierefreiheit von IT-Lösungen für öffentliche Stellen des Bundes beizutragen. Wenn Sie Vorschläge haben oder Fehler finden, reichen Sie bitte entsprechende Issues oder Pull Requests ein.

## Lizenz

Die Inhalte dieses Repositories unterliegen der [EUPL-Lizenz](LICENSE), sofern nicht anders angegeben.
