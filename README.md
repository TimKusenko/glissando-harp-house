# Glissando · Fachzentrum für Harfe

[Website ansehen](https://timkusenko.github.io/glissando-harp-house/)

Eigenständiges Redesign auf Grundlage der veröffentlichten Lovable-Fassung. Statisch erzeugte HTML-Seiten, TypeScript und Three.js. Die Harfe ist ein interaktives Anschauungsmodell. Web Audio erzeugt die Töne synthetisch. Die Instrumentenfotos zeigen die Originalmodelle. Die Nahaufnahmen von Harfenhals und Werkbank im Einstieg sind KI-generierte Illustrationen.

## Entwicklung

Mit Node.js ab Version 22 und npm im Projektordner arbeiten.

```sh
npm ci
npm run build
npm run check
npm test
npm start
```

[Lokale Vorschau](http://127.0.0.1:4189/glissando-harp-house/). Nach Änderungen erneut bauen. Für die zusätzliche Browserprüfung bei laufendem Server und installiertem Chrome in einem zweiten Terminal `node test/browser.mjs` ausführen.

- Inhalte und Metadaten liegen in `src/pages` und `src/pages.json`, die gemeinsamen Abschnitte in `src/layout.mjs`.
- Bewegungen, Menü und Klangsteuerung liegen in `src/main.ts`, die Geometrie in `src/harp.ts`.
- Der Build erstellt `dist` für GitHub Pages. Für andere Ziele lässt sich die komplette Basisadresse über `SITE_URL` setzen.
- `main` enthält den Quellcode, `gh-pages` die veröffentlichten Dateien. Neue Builds getrennt auf den Pages-Branch übertragen.
- Die Links für Bestellungen führen zum bestehenden Sage-Shop. Die Website verarbeitet keine Zahlungen.

## Quellen

[Ausgangsfassung](https://glissando-harp-house.lovable.app/) und [Glissando](https://www.glissando.de/). Die Rechte an übernommenen Fotos, Texten und Kennzeichen verbleiben bei den jeweiligen Rechteinhabern. Diese Projektfassung ist ein eigenständiges Redesign. Cormorant Garamond und DM Sans werden mit OFL-Lizenzen ausgeliefert. Die Betreiberangaben und rechtlichen Verweise sind vor einer offiziellen Übernahme zu prüfen.
