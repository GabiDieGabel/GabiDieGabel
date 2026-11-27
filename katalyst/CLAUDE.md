# KATalyst – Projektleitfaden für Claude

Chemie-Aufbauspiel im Pixel-Stil (Browser, Deutsch): Im Labor frei experimentieren und Stoffe entdecken,
entdeckte Reaktionen in einer wachsenden Chemiefabrik hochskalieren, Produkte verkaufen. Mit Katzen.

## Starten & Testen

- **Spielen:** `index.html` im Browser öffnen (oder `start.bat`). Kein Build, kein Server, keine Abhängigkeiten.
- **Logik-Tests (Node):** `node tests/data.test.js` (Daten, Erreichbarkeit, Wirtschaft; `-v` listet alle Stoffwerte)
  und `node tests/sim.test.js` (Fabrik-Simulation: Gewinn, Überhitzung, Überdruck, Strafen, Speichern).
- **Browser-Selbsttest:** `index.html?demo=test&selftest` klickt sich durch die echte Oberfläche und loggt
  `SELFTEST OK` bzw. die Fehler in die Konsole (Seitentitel wird ebenfalls gesetzt).
- **Demo-Zustände für Screenshots:** `?demo=lab0`, `?demo=lab`, `?demo=lab2` (alle Laborgeräte), `?demo=factory`, `?demo=factory-pharma` (Pharma-Halle und alle neuen Maschinen) (speichern nicht).
- Nach jeder Änderung an Daten oder Logik beide Node-Tests laufen lassen; nach UI-Änderungen den Selbsttest.

## Architektur

Klassische `<script>`-Dateien (keine ES-Module, damit `file://` funktioniert). Alles hängt am globalen `KAT`
(in den Dateien als `K`). **Die Ladereihenfolge in `index.html` ist wichtig:** Daten → Logik → Grafik → UI → `main.js`.

| Datei | Inhalt |
|---|---|
| `js/data/substances.js` | `K.SUBS`: alle Stoffe. Salze werden aus Kation × Anion generiert (`na_cl`, `cu_so4` …). |
| `js/data/reactions.js` | `K.RX`: handgeschriebene Reaktionen `R(proc, edukte, produkte, opts)`. |
| `js/data/pack_*.js` | Inhaltspakete (Metalle, Organik, Bio, Hightech): weitere Stoffe und Reaktionen über `K.defSub` / `K.defRx` / `K.overSub`. Neue Inhalte am besten hier oder in einem neuen Paket ergänzen (in `index.html` und `tests/load.js` eintragen, vor `chem.js`). |
| `js/data/pack_life.js` | Farbstoffe, Aromen, Pflanzenschutz, Wasserstoffwirtschaft, Kernbrennstoff (nur ziviler Reaktorbrennstoff), Medizin (Wirkstoffe, Infusionen, Medizinprodukte), Prüflabor (`fam: 'qc'`), PEM-Elektrolyseur. |
| `js/data/pack_pharma.js` | **Pharma-Technik & Maschinenstufen**: Verfahren `tablet` (Tablettieren) und `steril` (Abfüllen an der Sterilwerkbank), Arzneiformen (`K.DOSAGE_FORMS`), Laboranalytik (`LAB_UPGRADES` mit `lab: 1..3`), Pharma-Maschinen (`gmp: true`), weitere Maschinen für alle Verfahrenslinien (alt → Stahl → modern), Bauleisten-Gruppe „Pharma“, Erfolge. Lädt nach `pack_life.js`. |
| `js/data/goals.js` | `K.ACHIEVEMENTS` (Erfolge mit `check(st)`), `K.STORY` (Großkunden-Kette, geliefert wird durch Verkaufen), `K.MUSEUM` (Stoffe mit eigenem Exponat-Artwork `x_<id>` in `sprites2.js`). |
| `js/data/pack_fab.js` | **Chipfabrik**: Fab-Verfahren (`oxid litho etch dope depo cmp pack`, nur im Reinraum, Rezepte mit `fab: true` sind ohne Labor verfügbar), Wafer-Herstellung, Prozesschemikalien, Reinraum-Maschinen (`site: 'fab'`), `K.FAB` (Kosten, Ausbau, Technologieknoten), `K.FAB_GROUPS`. Muss nach `goals.js` geladen werden. |
| `js/data/machines.js` | `K.PROCS`, `K.LAB_TOOLS`, `K.LAB_UPGRADES`, `K.MACHINES`, `K.BUILD_GROUPS`, `K.LEVELS`, `K.LAND`, Katzennamen. |
| `js/core/chem.js` | Reaktions-Engine: `K.chem.react()` (Labor), generische Regeln, `byId()`, `computeValues()`. |
| `js/core/state.js` | `K.state` (Spielstand), `K.game` (Kaufen/Verkaufen/Markt/Stufen/Speichern), Events `K.on/K.emit`. |
| `js/core/factory.js` | `K.factory`: Fabrik-Simulation ohne Grafik (`tick`, `place`, `link`, `explode` …). |
| `js/gfx/sprites.js` | Alle Pixel-Sprites prozedural (Maschinen, Stoff-Icons, Katzen). |
| `js/gfx/sprites2.js` | Sprites der Maschinenfamilien aus dem Inhalts-Update (`Object.assign(K.gfx.FAM, …)`), zusätzliche Overlays (`K.gfx.overlay2`) und Icons. |
| `js/gfx/sprites_fab.js` | Sprites der Reinraum-Maschinen, Wafer-/Chip-Artwork, Icons der Fab-Verfahren. Am Ende: Prüflabor und PEM-Elektrolyseur. |
| `js/gfx/sprites_pharma.js` | Sprites der Maschinen aus `pack_pharma.js` (Pharma-Linie und neue Stufen), Icons `tablet`, `steril`, `analysis`, `nmr`, `gmp` und Labor-Ausbau-Icons. |
| `js/gfx/fx.js` | Partikel, Bildschirmwackeln, WebAudio-Soundeffekte (`K.sfx('boom')`). |
| `js/gfx/music.js` | Prozedurale Chiptune-Musik (Stücke `lab` und `factory` als Notenlisten in `SONGS`; nachts weicher). Startet erst nach der ersten Eingabe. |
| `js/gfx/cats.js` | Katzen-Verhalten (laufen, sitzen, schlafen, flüchten, streicheln). |
| `js/ui/panels.js` | HUD, Toasts, Tooltips, Modals (Shop, Journal, Markt, Menü), Ziele/Tutorial (`GOALS`). `U.fitHud()` verdichtet die Kopfzeile stufenweise (CSS-Klassen `c1`–`c4` an `#hud`), bis sie ins Fenster passt. |
| `js/ui/lab.js` | Laboransicht (`K.lab`). |
| `js/ui/factoryview.js` | `make(SITE)` erzeugt die Ansicht eines Standorts: `K.factoryView` (Werk, `'main'`) und `K.fabView` (Reinraum, `'fab'`): Kamera, Bauen, Leitungen, Inspektor. |
| `js/main.js` | Start, Hauptschleife (Simulation in festen 0,25-s-Ticks), Eingaben, Demo-Zustände. |

`core/` und `data/` dürfen **kein DOM** benutzen (laufen in Node-Tests). Kommunikation Logik → UI nur über Events
(`toast`, `discover`, `levelup`, `newcat`, `boom`, `reset`).

Eine „View“ (Labor/Fabrik) implementiert: `scale(w,h)`, `resize(w,h)`, `enter()`, `leave()`, `update(dt)`,
`draw(ctx,t)`, `renderPanels()`, optional `pointer(type,x,y,e)` / `click(x,y)`, `hover(x,y)`, `key(e,down)`.

## Spielmechanik in Kürze

- **Verfahren (`proc`)**: `mix heat burn filter grind form ferment crystal distill electro extract dry cool furnace uv arc pressure chroma tablet steril`.
  Jedes ist ein Laborwerkzeug **und** eine Fähigkeit von Fabrikmaschinen (`MACHINES[x].procs`).
  `tablet`/`steril` sind die Galenik: Wirkstoff + Füllstoff/Behältnis → Arzneiform (Tabletten, Kapseln, Ampullen, Infusionen).
- **Reaktionssuche im Labor** (`chem.react`): (1) größte passende handgeschriebene Reaktion, deren Edukte + Katalysator
  im Gefäß sind; (2) Gefahrenregeln (Explosivstoff + Hitze, Oxidationsmittel + Brennstoff + Hitze, stoßempfindlich);
  (3) generische Regeln (Säure+Base, Metall+Säure, Carbonat+Säure, Oxid+Säure, CO₂+Lauge, Fällung, Säure aus Salz,
  Verbrennung, Denaturierung, Pyrolyse); (4) sonst „nichts passiert“ + ggf. Hinweis.
- **Laboranalytik** (`chem.analyze(inhalt, proc, stufe, bekannt, vorhanden)`): Nach einem Fehlschlag wertet das beste gekaufte
  Gerät aus – DC-Kammer (fehlt genau eine Zutat?), HPLC (Stoffgruppe der fehlenden Zutat), Tisch-NMR (Zutat, Katalysator
  oder andere Methode). Der Magnetrührer halbiert die Versuchsdauer.
- **Katalysatoren/Kulturen** (`opts.cat`) werden nicht verbraucht. In der Fabrik wird 1 Einheit in die Maschine eingesetzt.
- **Reaktions-ID** = `proc:edukt1+edukt2+…` (alphabetisch, inkl. Katalysator). Entdeckte IDs stehen in `state.rx`
  und sind die wählbaren Fabrik-Rezepte. Generische Reaktionen werden über `chem.byId()` rekonstruiert.
- **Werte**: `computeValues()` berechnet `sub.value` und `sub.depth` (früheste Stufe) automatisch aus der günstigsten
  der *frühesten* Routen (Aufschlag ×1,45 pro Schritt × `mk`). Kaufbare Stoffe verkaufen sich zum halben Preis.
  Marktsättigung drückt Preise (`game.price`). Entdeckungen geben eine Patentprämie.
- **Markt** (`state.js`, Oberfläche in `panels.js`, Reiter `news range stock sales`): `game.price` = Wert × Sättigung × `demandMult`.
  **Marktbericht** `st.demand` (je Spieltag, `rollDemand`, Texte in `K.MARKET`): 3 gefragte Produkte ×1,6, eine Branche ×1,25,
  eine ×0,75; Event `market` beim Tageswechsel. **Sortiment** `st.noSell` (`game.offered/setOffered`): Ausgelistetes verkauft die
  Verkaufsrampe nicht, sondern lagert es ein; keine Aufträge/Berichte dafür; Abfälle (Wert ≤ 0) sind nie ausgelistet.
  **Umsatzbuch** `st.sales` (heute je Stoff, `closeDay` schreibt 7 Tage Verlauf). Aufträge lassen sich ablehnen (`declineContract`).
- **Inspektor Eingang/Ausgang** (`ioBlock` in `factoryview.js`): fest aus Rezept bzw. Leitungen (`plannedIn`), nicht aus dem
  aktuellen Inhalt; Mengen = Rate × Drossel. Nur Tanks zeigen zusätzlich den aktuellen Inhalt.
- **Stufen**: Anzahl entdeckter (nicht kaufbarer) Stoffe → `K.LEVELS`. Stufe schaltet Rohstoffe (`tier`), Geräte und
  Maschinen frei; bei jedem Aufstieg läuft eine neue Katze zu.
- **Fabrik-Gefahren**: Wärmelast `rx.q × rate` > Kühlung → Temperatur steigt → Explosion (Kühltürme helfen, Drosseln auch);
  Gas in Tanks ohne Ventil > 100 % → Überdruck → Explosion; Rezepte mit `boom` beschädigen die Maschine;
  Explosionen lösen Kettenreaktionen bei Nachbarn mit explosivem/brennbarem Inhalt aus; giftige Gase ohne
  Abnehmer werden abgeblasen → Umweltstrafe. **Katzen kommen nie zu Schaden – sie flüchten nur.**
  Feuerwehren haben eine Schutzstufe `prot` (0,5 Spritzenhaus, 1 Werkfeuerwehr, 2 Berufsfeuerwehr).
- **Reinheit & Qualität** (`K.QUALITY` in `state.js`): Jede Maschine führt `m.pin` (Reinheit am Eingang) und `m.pur` (am Ausgang).
  Rohstoffe kommen technisch (97 %). Trennverfahren (`purify`) entfernen einen Anteil der Verunreinigungen, alle anderen
  Verfahren fügen etwas hinzu (`dirt`). Die **Bauart** skaliert beides (`K.machineQuality(d)`: `style` 0 alt ×2/×1,5,
  1 Stahl ×1, 2 modern ×0,5/×0,6; `gmp: true` zusätzlich ×0,2/×0,5). Jeder Prozessor kann statt eines Rezepts
  `@purify` fahren (Reinigungsstufe). Grade: technisch < 98 % ≤ rein < 99,5 % ≤ hochrein. Arzneien brauchen „hochrein“,
  Lebensmittel „rein“ – sonst Preisabschlag und Rückrufrisiko (`game.tickQuality`, Event `recall`). Prüflabor (`fam: 'qc'`)
  gibt nur frei, was die eingestellte Stufe erreicht. Verkäufe aus dem Labor-Lager sind nicht betroffen.
- **Tankverunreinigung**: Tanks behalten nach dem Leeren eine Restmenge (`m.res`), die den nächsten Stoff verunreinigt oder
  mit ihm reagiert; „Reinigen“ kostet Geld, Tanks mit `cip: true` reinigen sich selbst. Liegen zwei Stoffe im selben Tank,
  reagieren sie wie beim Mischen im Labor (`chem.match`/`matchGeneric` mit `mix`).

- **Tag und Nacht**: `K.daylight()` liefert Dunkelheit und Uhrzeit aus `state.time` (`K.DAY_LENGTH` Sekunden pro Tag). Fabrik und Labor dunkeln ab und zeichnen Lichtinseln; `?night` in der URL erzwingt in Demos die Nacht.
- **Leitungen**: direkte Verbindung Quelle → Ziel; optional mit Knickpunkten `link.via` (Kachelkoordinaten), die man im Leitungsmodus durch Klicks auf freie Felder setzt. Rein optisch, keine Auswirkung auf die Simulation.
- **Erfolge / Großkunden**: `game.checkAchievements()` läuft einmal pro Sekunde; `game.storyDeliver()` hängt an `game.sell()`. Demo-Modals: `?demo=lab&modal=trophies&tab=museum`.

- **Standorte**: Jede Maschine hat `m.site` (`'main'` oder `'fab'`); `factory.place/canPlace/machineAt/land` nehmen den Standort als Parameter, Leitungen gibt es nur innerhalb eines Standorts. Material wechselt über das Lager: im Werk per Verkaufsrampe im Modus „Einlagern“ hinein, im Reinraum holt die Materialschleuse (`inv: true`) es wieder heraus.

**Neuer Stoff** (`substances.js`): `S('id', 'Name', 'Formel', 's|l|g', '#farbe', 'kategorie', { tags: '…', buy, tier, v, boom, d })`.
Ohne `buy` muss er über eine Reaktion herstellbar sein (der Test meldet sonst „nicht herstellbar“).

**Neue Reaktion** (`reactions.js`): `R('heat', ['a', 'b'], ['c', 'd*2'], { cat: 'pt', q: 2, name: '…', msg: '…', mk: 1.5 })`.
Edukt-Menge ist immer 1 (nur Produkte dürfen `*n` haben). Kombination aus `proc` + Edukten + `cat` muss eindeutig sein.

**Stand des Inhalts:** 808 Stoffe (92 kaufbar), 697 handgeschriebene Reaktionen (2300 mit generischen Regeln), 27 Verfahren (20 Labor + 7 Reinraum), 156 Maschinen an zwei Standorten (21 in GMP-Bauweise), 84 Erfolge. Jede Labor-Verfahrenslinie hat Maschinen auf mindestens 4 Stufen und in mehreren Bauarten (der Simulationstest prüft das).

**Maschinen-Optionen:** `look` (Sprite-Familie, falls abweichend von `fam`), `fixed`/`free` (Import fördert festen Stoff gratis), `only: 'g'|'s'` (Tank nur für Gase/Feststoffe), `accept` (Entsorgung, `fam: 'sink'`), `range` (Kühler, Feuerwehr), `prot` (Schutzstufe der Feuerwehr), `perch` (Katzenplatz), `gmp` (Pharma-Bauweise, sehr sauber), `cip` (Tank reinigt sich selbst), `site: 'both'` (in Werk und Reinraum baubar). Maschinen mit eigener Sprite-Bauform, aber Standardverhalten, bekommen eine eigene `fam` ohne `case` (z. B. `'pharma'`) – sie laufen dann als Prozessor. Reaktor-Bauformen behalten `fam: 'reactor'` (damit Wärmehaushalt und Kühlung gelten) und unterscheiden sich über `look`, `procs`, `rate` und `cool`.

**Neue Maschine** (`machines.js`): `def('id', 'Name', 'familie', stufe, breite, höhe, kosten, { rate, cap, cool, procs, style })`,
in `BUILD_GROUPS` eintragen. Für eine neue *Familie* zusätzlich `FAM.<familie>` in `sprites.js` bzw. `sprites2.js` (Sprite + Meta für Overlays; `tests/icons.html?all` zeigt alle Sprites)
und ggf. einen `case` in `factory.tick`.

**Neue generische Regel**: in `chem.js` → `genericPair` / `genericSingle`; danach `node tests/data.test.js -v` prüfen.

## Konventionen

- Sprache der Oberfläche und der Code-Kommentare: **Deutsch**. Bezeichner im Code: Englisch.
- **Pixel-Stil ist Pflicht**: Grafik nur prozedural mit ganzzahligen Rechtecken (`K.gfx.r`), Kachel = 16 px,
  dunkle Kontur `K.gfx.O`, keine Kantenglättung, keine externen Bilder. UI-Schriften: VT323 (Text) und
  Press Start 2P (Überschriften) aus `assets/fonts` (beide SIL OFL).
- **Keine Emojis und keine Symbol-Schriftzeichen in der Oberfläche.** Jedes Symbol ist ein eigenes Pixel-Icon: `K.ui.pic('name')` (HTML) bzw. `K.gfx.icon('name')`; neue Icons als 10×10-Zeichenraster in `ICONS` (`sprites.js`) anlegen.
  In gespeichertem HTML (Laborjournal) Platzhalter `[[name]]` verwenden, `K.toast(text, art, 'iconname')` für Meldungen.
  `tests/icons.html` zeigt alle Icons und Katzen vergrößert (`?all` auch alle Maschinen).
- Maschinenstufen sehen unterschiedlich aus: `style` 0 = alt (Holz/Rost/Kupfer), 1 = Stahl, 2 = modern (weiß, LEDs).
- Chemie soll plausibel und lehrreich bleiben (echte Verfahrensnamen), aber spielerisch vereinfacht:
  keine Mengen-, Temperatur- oder Syntheseanleitungen, die über Schulbuchniveau hinausgehen.
- Spielstand: `localStorage['katalyst-save-v1']`. Bei inkompatiblen Änderungen an `state` Migration in `game.load()` ergänzen.
- **Arbeitsweise: erst Preview, dann echtes Spiel.** Änderungen werden in der Kopie `../katalyst-preview/` gebaut
  (eigener Spielstand über `preview.js`, Schild „PREVIEW“ in der Kopfzeile). Erst wenn der Nutzer „ok“ sagt, übernimmt
  `node preview-tools/merge.js --apply` (im Preview-Ordner) die Dateien hierher; danach die Preview neu aus `katalyst/` kopieren
  und `node preview-tools/baseline.js` ausführen. Nichts Bestehendes entfernen.

## Ideen für die Weiterentwicklung

Noch offen:

- Echte Rohrverlegung auf dem Raster (statt direkter Verbindungen), Pumpen, Förderbänder für Feststoffe.
- Stromnetz/Kraftwerk, Dampf als Energieträger, Wärmeintegration (Abwärme nutzen).
- Mitarbeiter, Forschungsbaum, Sicherheitsinspektionen, Versicherung.
- Offline-Fortschritt, mehrere Werke/Standorte, Weltkarte mit Handel, Preiskurven und Ereignissen.
- Touch-Bedienung, Wetter, mehr Katzen-Interaktionen (Namen vergeben, Spielzeug, Futter).

Neue Ideen (17.11.2026) – zum Aussuchen, nichts davon ist eingebaut:

- **Zulassung neuer Arzneien:** Eine neu entdeckte Arznei durchläuft erst klinische Studien (Phase I–III, kostet Zeit und Geld), bevor sie zum vollen Preis verkauft werden darf. Wer sie auslässt, verkauft nur als „Forschungschemikalie“ zum Bruchteil.
- **Patente und Generika:** Wer einen Stoff als Erster entdeckt, bekommt einige Spieltage lang einen Preisaufschlag; danach drängen Generika auf den Markt und der Preis fällt. Belohnt ständiges Weiterforschen.
- **GMP-Inspektion:** Gelegentlich kündigt sich die Behörde an. Wer Arzneien ohne Prüflabor oder in alten Maschinen herstellt, zahlt Strafe oder muss die Linie stilllegen; wer besteht, bekommt ein Zertifikat mit Preisbonus.
- **Verschleiß und Wartung:** Alte Maschinen verlieren im Betrieb langsam Zustand und fallen öfter aus; ein Wartungstrupp oder eine Werkstatt hält sie in Schuss. Macht das Aufrüsten noch spürbarer.
- **Saisonale Nachfrage und Ereignisse** (Grundlage gibt es: täglicher Marktbericht mit Branchen-Schlagzeilen): Grippewelle (Fiebersenker gefragt), Hitzewelle (Kühlung schwächer, Sonnencreme gefragt), Winter (Frostschutz, Streusalz), Rohstoffkrise (Erdöl teuer).
- **Kosmetik-Sparte:** Cremes, Sonnenschutz, Lippenstift, Haarfärbemittel – passt direkt zu den neuen Galenik-Maschinen.
- **Diagnostik:** Schnelltests, Teststreifen, PCR-Reagenzien, Kontrastmittel-Spritzen; eigene Reinraum-Linie für Biochips.
- **Tierarznei und Futterzusätze:** Wurmkuren, Vitamine fürs Vieh – und natürlich Katzenfutter mit Taurin.
- **Laboranten:** Angestellte im Labor, die einen gespeicherten Versuch automatisch wiederholen und so kleine Mengen herstellen.
- **Blaupausen:** Eine fertige Produktionslinie markieren, speichern und an anderer Stelle mit einem Klick nachbauen.
- **Chemie-Lexikon:** Zu jedem entdeckten Stoff eine Lexikonseite mit Herkunft, Verwendung und Sicherheit (die Texte aus `d` sind der Anfang). Lehrreich und ein schöner Sammelanreiz.
- **Herausforderungen:** Szenarien mit Sonderregeln, z. B. „Insel ohne Erdöl“, „Nur Biochemie“ oder „In 30 Minuten zur ersten Million“.
- **Sandbox-Modus:** Unendlich Geld und alles freigeschaltet, nur zum Bauen und Experimentieren.
- **Impfstoffe ausbauen:** bewusst offen gelassen, der Nutzer war sich noch unsicher.

Bereits umgesetzt: Tankverunreinigung, Reinheitsgrade mit Prüflabor und Chargenrückrufen, Farbstoffe, Aromen, Pflanzenschutz, Halbleiterchemie, Kernbrennstoff, Wasserstoffwirtschaft, Medizin mit Galenik und Laboranalytik, Feuerwehr in drei Stufen, Musik, Tag/Nacht, Markt mit Marktbericht, Sortiment und Umsatzbuch.
