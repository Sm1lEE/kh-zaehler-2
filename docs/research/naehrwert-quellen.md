# Nährwert-Quelle: Woher kommen KH-Werte und Standardportionen?

Recherche zu [Issue #2](https://github.com/Sm1lEE/kh-zaehler-2/issues/2).
Stand der Recherche: **2026-08-02**. Ausschließlich Primärquellen; jede Aussage ist verlinkt, und
was nicht belegbar war, steht als solches in [Kapitel 8](#8-explizit-nicht-belegbar).

**Kontext:** private, deutschsprachige PWA zum Kohlenhydrate-Zählen. Sie soll eine kleine,
handkuratierte Startliste von ca. 150–400 deutschen Grundnahrungsmitteln als JSON im öffentlichen
GitHub-Repo mitbringen. Gespeichert werden Gramm Kohlenhydrate.

---

## 0. Kurzfazit

- **Der Bundeslebensmittelschlüssel 4.0 beantwortet die Frage.** Seit dem **15.12.2025** ist er
  **kostenlos und steht unter CC BY 4.0** — Weiterverbreitung und Bearbeitung ausdrücklich erlaubt,
  einzige Pflicht ist die Namensnennung des Max Rubner-Instituts. Er führt 7.140 deutsch benannte
  Lebensmittel und mit `CHO` „Kohlenhydrate, verfügbar" **exakt die KH-Größe, die die App speichert**
  (ohne Ballaststoffe, inklusive Polyole). Siehe [Kapitel 4](#4-bundeslebensmittelschlüssel-bls).
- **Souci-Fachmann-Kraut scheidet aus** — die Nutzungsbestimmungen verbieten die Weitergabe an Dritte
  wörtlich. Ist auch nicht nötig: das MRI hat SFK-abgeleitete Werte selbst in den CC-BY-BLS überführt.
- **Für Stückgewichte gibt es keine freie deutsche Quelle.** Das ist ein belegtes Negativergebnis,
  keine Rechercheslücke — BLS 4.0 hat die Portionsspalte gegenüber 3.02 sogar *verloren*. Die
  Startliste muss eigene, dokumentierte Festlegungen treffen.
  Siehe [Kapitel 6](#6-stückgewichte-und-standardportionen).
- **USDA FoodData Central** ist lizenzrechtlich unproblematisch (CC0), aber inhaltlich für deutsche
  Grundnahrungsmittel schwach und mit einer gefährlichen KH-Definition (Ballaststoffe **inklusive**).
  Nach dem BLS-Fund nur noch Randnotiz.
- **Open Food Facts** hat die richtige KH-Definition und deutsche Produkte, aber ODbL-Share-alike,
  eine „nicht für medizinische Zwecke"-Klausel und praktisch **keine Daten für unverpackte
  Grundnahrungsmittel**. Taugt als *Plausibilitätsprüfung*, nicht als Quelle.
- **Kein deutscher Regelgeber schreibt eine KH-Einheit vor.** Die anerkannten Schulungsprogramme
  fahren faktisch „KE/BE parallel"; nur das Düsseldorfer Programm bindet sich materialseitig an die
  10-g-Portion.

---

## 1. Open Food Facts

### 1.1 Lizenzarchitektur — drei getrennte Lizenzen

Quelle: [Terms of use](https://world.openfoodfacts.org/terms-of-use), identisch auf
[/data](https://world.openfoodfacts.org/data) und in der
[API-Doku](https://openfoodfacts.github.io/openfoodfacts-server/api/):

> „The Open Food Facts database is available under the Open Database License.
> Individual contents of the database are available under the Database Contents License.
> Products images are available under the Creative Commons Attribution ShareAlike licence."

Beitragende lizenzieren **unwiderruflich**:

> „By adding information, data and/or photos, contributors agree to place irrevocably their
> contributions under the Database Contents Licence 1.0 for information and data […]"

Lizenzumfang ist begrenzt:

> „The licences mentioned in the above paragraph cover only the rights that belong to Open Food Facts
> and its contributors. Other rights of third parties may apply."

Die [DbCL 1.0](https://opendatacommons.org/licenses/dbcl/1-0/) ist für die *einzelnen Werte* sehr
permissiv:

> „2.1 Rights granted. The Licensor grants to You a worldwide, royalty-free, non-exclusive,
> perpetual, irrevocable copyright license […] These rights explicitly include commercial use […]"
> „2.2 Conditions of Use. You must comply with the ODbL."
> „2.4 Non-assertion of copyright over facts. The Licensor takes the position that factual
> information is not covered by copyright."

### 1.2 ODbL: „Derivative Database" vs. „Produced Work"

Quelle: [ODbL 1.0](https://opendatacommons.org/licenses/odbl/1-0/), Abschnitt 1.0:

> „**Derivative Database** – Means a database based upon the Database […] This includes, but is not
> limited to, Extracting or Re-utilising the whole or a Substantial part of the Contents in a new
> Database."
> „**Produced Work** – a work (such as an image, audiovisual material, text, or sounds) resulting
> from using the whole or a Substantial part of the Contents […]"
> „**Substantial** – Means substantial in terms of quantity or quality or a combination of both. The
> repeated and systematic Extraction or Re-utilisation of insubstantial parts of the Contents may
> amount to the Extraction or Re-utilisation of a Substantial part of the Contents."

Grenzen des Share-alike (4.5):

> „b. Using this Database […] to create a Produced Work does not create a Derivative Database for
> purposes of Section 4.4; and c. Use of a Derivative Database internally within an organisation is
> not to the public and therefore does not fall under the requirements of Section 4.4."

**Einschätzung des Recherche-Agenten (keine Quellenaussage):** Eine JSON-Datei mit ~200 Datensätzen
(Name + KH/100 g) ist strukturell eine **Datenbank**, kein „Produced Work" — die 4.5-b-Ausnahme
greift also nicht. Ob ~200 Werte „Substantial" sind, ist **nicht belegbar**: die ODbL definiert keine
Schwelle, quantitativ ist es verschwindend gering, qualitativ ist eine handverlesene Auswahl der
wichtigsten deutschen Grundnahrungsmittel genau die gezielte Selektion, für die die
„quality"-Alternative gedacht ist.

Der saubere Ausweg: Wenn die Werte tatsächlich handkuratiert sind — aus anderen Quellen bestimmt und
OFF nur zur Plausibilitätsprüfung genutzt — liegt keine Extraktion vor, und die ODbL greift gar
nicht (DbCL 2.4: „factual information is not covered by copyright"). Das muss aber der tatsächlichen
Arbeitsweise entsprechen, nicht nur behauptet werden.

Falls doch aus OFF extrahiert wird: JSON-Liste selbst unter ODbL 1.0 stellen und attribuieren. In
einem öffentlichen GitHub-Repo sind ODbL 4.6 (Zugang) und 4.7 (keine techn. Beschränkungen) dadurch
automatisch erfüllt. **Kosten:** Die Liste kann dann *nicht* unter MIT/CC0 stehen.

### 1.3 Konkrete Pflichten bei Nutzung

**Attribution** — ODbL 4.3 a Musterhinweis:

> „Contains information from DATABASE NAME, which is made available here under the Open Database
> License (ODbL)."

Zusätzlich aus den OFF-Terms:

> „The individuals and entities who reproduce or re-use information […] have to mention the licence
> and to attribute the authorship to Open Food Facts with a link to https://openfoodfacts.org […]
> Such attribution is also necessary for derivative works."

Weitere Pflichten: ODbL 4.2 b/d (Lizenzkopie bzw. URI beilegen, Hinweise intakt lassen), 4.4 a
(Share-alike), 4.6 (maschinenlesbare Kopie anbieten), 4.7 (kein DRM), 4.8 („You may not sublicense
the Database").

Kommerzielle Nutzung ist ausdrücklich erlaubt:

> „The licences are free licences that authorize the use and reproduction of the content for all
> purposes, including commercial use, under certain conditions […]"

### 1.4 Datenqualität — der für uns wichtigste Satz

Quelle: [Terms of use](https://world.openfoodfacts.org/terms-of-use):

> „**The information and data is provided only for indicative information. It can contain errors and
> must not be used for medical purposes.**"

> „Open Food Facts does not guarantee the accuracy of the information and data […] It can contain
> errors due for instance to inaccurate information on labels and packaging, manual input of data,
> or processing of data."

> „**Information and data added by contributors must come directly from the label and packaging of
> the product.**"

Diese letzte Regel heißt strukturell: **unverpackte Grundnahrungsmittel sind per Design nicht
abgedeckt.** Empirisch belegt durch eigene API-Abfragen (2026-08-02):

Kategorie `apples` + `countries_tags_en=germany`, 283 Treffer, erste Seite:

| Produkt | `carbohydrates_100g` |
| --- | --- |
| Bio-Äpfel 4er-Pack (Nur Nur Natur) | `null` |
| Gala Äpfel (Fruchtig-Süss) | `null` |
| Äpfel Klasse I (Granfrutta) | `null` |
| Pink Lady Äpfel | `null` |
| Apfel (Vergro) | 11.2 |

Frisches Obst existiert also als Barcode-Eintrag, aber **ohne Nährwerte** — es gibt keine
Nährwerttabelle auf der Verpackung.

Kategorie `potatoes` + Deutschland (325 Treffer): überwiegend Convenience. Rohe Kartoffel nur als
Handelsware („Kartoffeln festkochend", Lidl: 17,9 g KH/100 g; „Speisefrühkartoffeln vorwiegend
festkochend": 15,9 g) — kein kuratierter Referenzeintrag.

Brot vom Bäcker: kein Eintrag ohne Barcode. `breads` + Deutschland = 4151 Treffer, ausschließlich
verpackte Industrieware.

Verarbeitungsartefakt-Beispiel: „Eiweißreiches Weizenvollkornbrot" liefert
`carbohydrates_100g = 15.7142857142857` — sichtbar aus Portionsangaben zurückgerechnet, mit
Float-Rauschen.

### 1.5 KH-Definition: OFF `carbohydrates` = **ohne** Ballaststoffe, **mit** Polyolen

Das ist der wichtigste Fund für unser Datenmodell, mehrfach primärbelegt.

**1. OFF-Nährstoff-Taxonomie**
([taxonomies/nutrients.txt](https://github.com/openfoodfacts/openfoodfacts-server/blob/main/taxonomies/nutrients.txt)):

```
# total carbohydrates include fiber
zz: carbohydrates-total
de: Gesamtkohlenhydrate (enthält Ballaststoffe), Gesamtkohlenhydrate
...
# carbohydrates or net carbohydrates DO NOT include fiber
zz: carbohydrates
de: Kohlenhydrate
```

**2. Nährstoff-API mit Hierarchie** (`https://world.openfoodfacts.org/cgi/nutrients.pl?cc=de&lc=de`)
— Einrückung = Vererbung:

```
carbohydrates          | Kohlenhydrate
  sugars               | Zucker
    added-sugars       | Hinzugefügter Zucker
  polyols              | mehrwertige Alkohole (Polyole)
fiber                  | Ballaststoffe
  soluble-fiber        | lösliche Ballaststoffe
  insoluble-fiber      | unlösliche Ballaststoffe
carbohydrates-total    | Gesamtkohlenhydrate (enthält Ballaststoffe)
```

`polyols` ist **Kind** von `carbohydrates`; `fiber` steht **daneben**.

**3. OFFs eigenes FDC-Import-Mapping**
([nutrient_map.csv](https://github.com/openfoodfacts/openfoodfacts-server/blob/main/scripts/imports/fdc/data/nutrient_map.csv))
— OFF mappt USDA **nicht** auf `carbohydrates`, sondern auf `carbohydrates-total`:

```csv
"Carbohydrate, by difference",carbohydrates-total,"…The value includes total dietary fiber content"
```

**4. Rechtsgrundlage** — VO (EU) Nr. 1169/2011, Anhang I
([CELEX 32011R1169](https://eur-lex.europa.eu/legal-content/EN/TXT/PDF/?uri=CELEX:32011R1169)):

> „7. ‚carbohydrate' means any carbohydrate which is metabolised by humans, and includes polyols;"
> „8. ‚sugars' means all monosaccharides and disaccharides present in food, but excludes polyols;"
> „12. ‚fibre' means carbohydrate polymers with three or more monomeric units, which are neither
> digested nor absorbed in the human small intestine […]"

Ballaststoffe sind nur *optional* deklarationspflichtig (Art. 30 Abs. 2 e), Polyole ebenfalls.

**Damit ist die Kette geschlossen:** `carbohydrates_100g` eines EU-Produkts = deklarierte KH nach
VO 1169/2011 = **verwertbare KH ohne Ballaststoffe, aber inklusive Zuckeralkohole**. Für die App ist
das exakt die gewünschte Größe — mit einer Fußnote: Polyole zählen mit, obwohl sie glykämisch
deutlich schwächer wirken. `polyols_100g` ist in der Praxis fast nie gefüllt.

**Falle:** In `carbohydrates_100g` können auch US-Produkte stecken, deren Etikett „Total
Carbohydrate" (inkl. Ballaststoffe) angibt. Ob jeder Beitragende korrekt zuordnet, ist **nicht
belegbar**.

### 1.6 `serving_size` ist Freitext und unzuverlässig

Echte Werte (Kategorie `breads`, Deutschland):

```
'1 serving (6 g)'   '12,9 g'   '57 gram'   '35 g'   '37,5 g'
'25 g = 1 Scheibe'  '56g'      '1 slice (38 g)'    '50 g'
```

Dazu `'100 g'`, `'1 portion (100 g)'`, `'200g'` und sehr häufig `null`. Deutsche Dezimalkommata,
gemischte Sprachen, eingebettete Klammern, fehlende Leerzeichen. Die Feldreferenz behauptet
`serving_size : serving size in g` — die Realität hält das nicht ein. **Für eine App, die Gramm
braucht, ohne eigene Normalisierung nicht verwendbar.**

### 1.7 Download, API, Rate Limits

Dumps ([/data](https://world.openfoodfacts.org/data), „generated nightly"): MongoDB, JSONL, CSV
(~0,9 GB gz / ~9 GB entpackt), Parquet (Hugging Face), Delta (14 Tage).

> „You are very welcome to use the API for production cases, as long as 1 API call = 1 real scan by
> a user. Any attempt to scrape the database using the API will very likely be blocked […]"

Rate Limits ([API-Doku](https://openfoodfacts.github.io/openfoodfacts-server/api/)):

> „- 15 req/min/IP address for all read product queries […]
> - 10 req/min/IP address for all search queries […]; don't use it for a search-as-you-type feature,
> you would be blocked very quickly."

> „We ask you to **always use a custom User-Agent to identify your app** […] in the form of
> `AppName/Version (ContactEmail)`."

*Empirisch:* Das globale Limit wurde während der Recherche ausgelöst; die Fehlerantwort ist eine
HTML-Seite, **kein valides JSON** — Client-Code muss das abfangen.

---

## 2. USDA FoodData Central

### 2.1 Lizenz — CC0, unproblematisch

Quelle: [API Guide](https://fdc.nal.usda.gov/api-guide/):

> „USDA FoodData Central data are in the public domain and they are not copyrighted. They are
> published under CC0 1.0 Universal (CC0 1.0)"
> „No permission is needed for their use, but we request that users list FoodData Central as the
> source of the data […]"

Suggested Citation:

> „U.S. Department of Agriculture, Agricultural Research Service. FoodData Central, 2019.
> fdc.nal.usda.gov."

Maschinenlesbar bestätigt in der offiziellen OpenAPI-Spec
(`https://api.nal.usda.gov/fdc/v1/yaml-spec`): `license: Creative Commons 0 1.0 Universal`.

Vorbehalte betreffen nur Branded Foods (Herstellerdaten, Label-Rundung) und Markennamen — für eine
Liste deutscher Grundnahrungsmittel irrelevant, weil Branded Foods gar nicht genutzt wird.

**Hinweis:** Eine Seite „Data Documentation and Licensing" existiert nicht mehr;
`/about-us/data-and-licensing` gibt HTTP 404. Die Lizenzaussage steht heute im API Guide.

### 2.2 Datentypen

| Datentyp | Charakterisierung (wörtlich) | Eignung |
| --- | --- | --- |
| **Foundation Foods** | „values for nutrients […] for a diverse range of basic foods (unprocessed or lightly processed foods)"; „extensive underlying metadata" | Beste Qualität, sehr kleine Abdeckung |
| **SR Legacy** | „was the primary food composition database in the United States for decades"; „will not be updated" | Breiteste generische Abdeckung, **eingefroren** |
| **FNDDS** | „for the foods and beverages reported in What We Eat in America" | Gut für **Portionsgewichte** |
| **Branded** | „values […] that appear on the product label" | US-Marken, für DE unbrauchbar |

### 2.3 KH-Definition — „Carbohydrate, by difference" (Nutrient 1005 / 205)

Quelle: [Foundation Foods Documentation](https://fdc.nal.usda.gov/Foundation_Foods_Documentation/):

> „Carbohydrate content, referred to as ‚carbohydrate by difference' […] is expressed as the
> difference between 100 and the sum of the percentages of water, protein, total lipid (fat), ash,
> and alcohol (when present). **Values for carbohydrate by difference include total dietary fiber
> content.**"

> „Because the analyses of total dietary fiber, total sugars, and starch content are conducted
> separately […] **the sum of these carbohydrate fractions may not equal the carbohydrate-by-difference
> value or may even exceed it.**"

Zuckeralkohole sind durch die Differenzformel zwangsläufig **mit enthalten**; eine explizite
USDA-Aussage dazu ist **nicht belegbar**.

Ein Nährstoff „Carbohydrate, by summation" / CHOAVL konnte in FDC **nicht nachgewiesen** werden.

### 2.4 Die konkrete Falle — belegt an einer echten API-Antwort

`GET /fdc/v1/food/2346403` (Foundation, „Potatoes, gold, without skin, raw"):

```
205    Carbohydrate, by difference                    15.9624 g   [derivation: NC "Calculated"]
293.3  High Molecular Weight Dietary Fiber (HMWDF)    13.25   g   [Analytical, n=8]
293.4  Low Molecular Weight Dietary Fiber (LMWDF)      0.5856 g
269.3  Sugars, Total                                   0.6451 g
291    Fiber, total dietary                           — nicht vorhanden —
```

Labormethode laut Response: `AOAC 2009.01 + 2011.25`, „Eurofin McCleary fiber method for total
dietary fiber inclusive of resistant starch".

**Wer naiv „KH minus Ballaststoffe" rechnet, erhält für rohe Kartoffel ≈ 2,1 g/100 g** statt ~15 —
Faktor ~7 zu niedrig, weil die neue AOAC-Methode resistente Stärke als Ballaststoff zählt. Zusätzlich
fehlt Nutrient 291 bei neueren Foundation-Einträgen komplett, sodass Code, der auf 291 prüft, still
`null` bekommt. Zum Vergleich verhalten sich Foundation-Äpfel normal (Fuji 15.7/2.08, Gala
14.8/2.11, Granny Smith 14.1/2.51). **Die Datenbank ist also nicht in sich konsistent.**

### 2.5 Portionen — vorhanden, aber US-normiert

Foundation (`/food/2346403`, rohe Kartoffel) — nur eine regulatorische US-Referenzmenge:

```json
"foodPortions": [{ "gramWeight": 110.0, "amount": 1.0,
                   "measureUnit": { "name": "RACC" } }]
```

FNDDS (`/food/2707755`, „Bread, rye") — brauchbare Haushaltsmaße:

```
1 small or thin slice   -> 25 g      1 large or thick slice -> 43 g
1 medium/regular slice  -> 32 g      1 slice, snack-size    -> 10 g
```

Es sind aber **US-Konventionen**: „1 medium slice = 32 g" trifft eine amerikanische Sandwichscheibe,
nicht eine deutsche Roggenmischbrotscheibe (typisch 45–55 g).

### 2.6 Abdeckung deutscher Grundnahrungsmittel — empirisch geprüft

**Quark** (`query=quark`): 44 Treffer, **0 in Foundation oder SR Legacy**. Ausschließlich Branded,
überwiegend US-„European-style"-Nachbauten, Spannweite 2,6–10,9 g KH/100 g (Magerquark, Fruchtquark
und Desserts unter demselben Begriff). Kein Referenzeintrag für Magerquark.

**Roggenbrot** (`query=rye bread`): 22.287 Treffer, generisch nur:

```
2707755 Survey (FNDDS)  Bread, rye   CHO 48.3
172684  SR Legacy       Bread, rye   CHO 48.3
```

Deutsches Roggenmischbrot, Roggenvollkornbrot, Weizenmischbrot, Bauernbrot, Schwarzbrot: alle auf
denselben US-Deli-Rye-Wert abgebildet. Ein deutscher Referenzwert für Roggenmischbrot liegt eher bei
~44–46 g.

**Vollkornbrötchen:** kein passender generischer Eintrag gefunden.

**Fazit zur Abdeckung:** FDC deckt botanische/tierische *Rohstoffe* (Kartoffel, Apfel, Reis, Milch)
solide mit Laboranalytik ab, aber **deutsche Verarbeitungsprodukte** (Mischbrot, Brötchen, Quark,
Aufschnitt, Müsli) weder in Benennung noch Rezeptur — und genau die sind der Großteil einer
Alltagsliste.

---

## 3. BE/KE und die Praxis der deutschen Schulungsprogramme

### 3.1 Kein Regelgeber schreibt eine Einheit vor

**G-BA, DMP-Anforderungen-Richtlinie**
([DMP-A-RL, Fassung 20.11.2025, iK 01.04.2026](https://www.g-ba.de/downloads/62-492-4088/DMP-A-RL_2025-11-20_iK-2026-04-01.pdf),
227 Seiten) — per Volltextsuche verifiziert:

- **Anlage 1 (Typ 2):** „Kohlenhydrat" = 0 Treffer, „Broteinheit" = 0, „Diät" = 0. Nur
  „Ernährungsberatung" (2 Treffer).
- **Anlage 7 (Typ 1):** „Ernährung", „Kohlenhydrat", „Broteinheit" je **0 Treffer**.
- **Gesamte Richtlinie:** „Kohlenhydrat" = 3 Treffer, alle in der Adipositas-Anlage.
  „Broteinheit" = **0 Treffer** im gesamten Dokument.

**BAS, Anhang 1 — Schulungsprogramme, Stand 05.05.2026**
([PDF](https://www.bundesamtsozialesicherung.de/fileadmin/redaktion/DMP/DMP1/20260507Anhang_1_Patienten-Schulungsprogramme-DMP.pdf)):
nennt **keine** KH-Einheit; „Kohlenhydrat"/„Broteinheit"/„KE"/„BE" kommen über alle 15 Seiten nicht
vor.

**Damit gibt es in Deutschland keine offiziell vorgeschriebene KH-Einheit.** Die Wahl liegt
vollständig bei den Programmautoren.

### 3.2 Faktische Praxis: „KE/BE parallel"

Die [DDG-Liste anerkannter Schulungsprogramme, Stand 24.04.2025](https://www.ddg.info/fileadmin/user_upload/2025_Liste_anerkannter_Schulungs-_und_Behandlungsprogramme_DDG.pdf)
ist die einzige offizielle Liste, die die Einheit überhaupt benennt — in den Materiallisten:

- **MEDIAS 2 BSC:** „BE/KE-Poster", Ernährungsspiel „KE/BE - Spielend Kohlenhydrate entdecken",
  Poster „Das ist eine BE/KE"
- **MEDIAS 2 ICT:** „BE/KE Poster", „Bausteintabelle"

Programm-Websites bestätigen die Doppelnotation:

- **PRIMAS** (Typ 1): Kurseinheit „Kohlenhydrate beim Essen und Trinken richtig abschätzen";
  „Basalratentest, Überprüfung der **BE/KE-Faktoren**, Korrekturfaktoren"; Ernährungstabelle zeigt,
  „welche Menge genau **einer KE/BE** entspricht"
- **INPUT** (Pumpe): „Überprüfung der **KE-/BE-Schätzfertigkeit**"
- **MEDIAS 2 ICT:** Poster „Das ist eine BE/KE" mit ~100 Abbildungen und Tabelle zu ~300
  Lebensmitteln

**Kein** Programm-Herausgeber publiziert auf den geprüften Seiten die Gramm-Definition von KE oder
BE.

### 3.3 Die eine Ausnahme mit klarer Gramm-Bindung

Das **Düsseldorfer Programm** (DTTP, Grüßer/Jörgens, „Behandlungs- und Schulungsprogramm für
intensivierte Insulintherapie") führt als einziges einen Gramm-Wert im Materialtitel:

> Leporello „**Zehn Gramm KH…**" — zeigt, „welche Nahrungsmittelmengen etwa zehn Gramm Kohlenhydrate
> enthalten"; enthält eine Austauschtabelle mit handelsüblichen Küchenmaßen.
> ([MTX-Shop](https://www.mtx-shop.de/patienten/TYP-1-DIABETES/Buecher/Ernaehrung/Zehn-Gramm-KH.html),
> 19. Auflage 2025)

Also die 10-g-Portion (KE-Äquivalent), ohne das Kürzel „KE" und ohne BE-Bezug.

### 3.4 Die Gramm-Werte selbst

Als staatlich getragene Fachinformation definiert das Nationale Diabetesinformationsportal
([diabinfo.de](https://www.diabinfo.de/leben/info-ecke/kohlenhydrateinheiten.html); Träger: Helmholtz
Munich, Deutsches Diabetes-Zentrum, DZD):

> „1 KE entspricht 10 Gramm Kohlenhydraten"
> „1 BE entspricht 12 Gramm Kohlenhydraten"

### 3.5 Was das für die App heißt

Einschätzung des Recherche-Agenten (keine Quellenaussage): KE (10 g) und BE (12 g) sollten beide
unterstützt und umschaltbar sein, plus reine Gramm-KH. Eine Voreinstellung „KE = 10 g" ist am besten
mit den neueren Programmen und der 10-g-Materiallinie vereinbar, aber die BE muss gleichwertig
verfügbar bleiben, weil die anerkannten Materialien beide Skalen parallel führen.

Nicht geprüft: LINDA (BAS-gelistet, Anerkennung 2005), „Diabetes & Verhalten", sowie die
pädiatrischen Programme.

---

## 4. Bundeslebensmittelschlüssel (BLS)

### 4.1 Die Lage hat sich am 15.12.2025 grundlegend geändert

Der BLS war jahrzehntelang ein kostenpflichtiges Lizenzprodukt mit striktem Weitergabeverbot. **Seit
dem 15.12.2025 ist BLS 4.0 kostenlos und Open Data unter CC BY 4.0.** Damit erledigt sich die gesamte
Lizenz- und Kostenfrage, die Issue #2 aufwirft.

> „Ab sofort kann der BLS kostenlos genutzt werden. Die bisherige Lizenzgebühr entfällt komplett."
> — [BMLEH-Pressemitteilung vom 15.12.2025](https://www.bmleh.de/SharedDocs/Pressemitteilungen/DE/2025/124-essen-transparent-gemacht.html)

### 4.2 Herausgeber, Version, Bezug

**Herausgeber** ist das Max Rubner-Institut (MRI), Karlsruhe:

> „Die Entwicklung und Pflege des BLS erfolgt seit 2004 am Max Rubner-Institut (MRI), dem
> Bundesforschungsinstitut für Ernährung und Lebensmittel im Geschäftsbereich des Bundesministeriums
> für Landwirtschaft, Ernährung und Heimat (BMLEH)." — [blsdb.de/faq](https://blsdb.de/faq), FAQ Nr. 2

**Aktuelle Version: BLS 4.0**, veröffentlicht 15.12.2025. Offizielle Zitierweise laut
[blsdb.de/download](https://blsdb.de/download):

> „Max Rubner-Institut (2025): Bundeslebensmittelschlüssel (BLS), Version 4.0 - Deutsche
> Nährstoffdatenbank. Karlsruhe. DOI: 10.25826/Data20251217-134202-0"

Die Dokumentation trägt „Stand: Januar 2026", ein [Erratum](https://blsdb.de/assets/uploads/Erratum_BLS_4_0_DE.pdf)
„Stand Februar 2026" — die Version wird laufend gepflegt. Das Erratum betrifft Vitamin-A-/Retinol-Werte
von Magermilch, **keine KH-Werte**.

**Bezug:** Direkter Download, kein Bestellprozess, kein Antrag, kein Lizenzvertrag —
[BLS_4_0_2025_DE.zip](https://blsdb.de/assets/uploads/BLS_4_0_2025_DE.zip) (~14 MB). Die alte
Lizenzseite vermerkt: „Der Zugriff auf die BLS-Daten ist jetzt ohne Benutzerkonto möglich"
([blsdb.de/license](https://blsdb.de/license)). Zwei Recherche-Agenten haben das ZIP unabhängig
voneinander per anonymem HTTP-GET ohne Cookies, Header oder Token abgerufen — es gibt faktisch keine
Zugangskontrolle. Inhalt: `BLS_4_0_Daten_2025_DE.xlsx`, `BLS_4_0_Components_DE_EN.xlsx`,
`BLS_4_0_Dokumentation_DE.pdf`.

**Roadmap** ([blsdb.de/bls](https://blsdb.de/bls)):

> „Im Rahmen der geplanten Weiterentwicklung werden regelmäßig aktualisierte BLS-Versionen
> veröffentlicht […] Zudem werden die BLS-Daten durch Einführung der EFSA-Lebensmittelkodierung
> FoodEx2 gezielt auf die Vernetzung mit weiteren Datenbanken vorbereitet."

### 4.3 Kosten und Nutzerkreis

**0 €, für alle, auch Privatpersonen.** Es gibt keinen Erwerbsvorgang mehr und keine
Nutzergruppendifferenzierung.

> „Der BLS 4.0 wird kostenfrei und ohne Lizenzbarrieren bereitgestellt. Die Daten können frei genutzt
> werden - für wissenschaftliche Forschung und Lehre, Ernährungsberatung und -planung, App- und
> Softwareentwicklung sowie in der Lebensmittelindustrie." — [blsdb.de/faq](https://blsdb.de/faq), FAQ Nr. 17

Zum Vergleich die **historische Preisliste BLS 3.0x** (2018, aus
[BLS_3.0X_Lizenzmodelle_und_Nutzungsbedingungen_2018.zip](https://blsdb.de/assets/uploads/BLS_3.0X_Lizenzmodelle_und_Nutzungsbedingungen_2018.zip)):
Einzelplatz-Lizenz „100 € zzgl. MwSt. / 119 € inkl. 19% MwSt.", Server-Jahreslizenz 2000 € zzgl.
MwSt., Softwarepaket-Lizenzen gestaffelt bis 16.000 €. Eine Privatperson konnte die Einzelplatzlizenz
erwerben („Nichtunternehmer (z.B. Hochschulen, Verbraucher)"), durfte aber nichts weitergeben.

### 4.4 Weiterverbreitung — die entscheidende Frage

**Ja, ausdrücklich erlaubt.** Wortgleich auf der Downloadseite und in Kap. 9.3 der
[Originaldokumentation](https://blsdb.de/assets/uploads/BLS_4_0_Dokumentation_DE.pdf):

> „Die Daten des Bundeslebensmittelschlüssels (BLS) stehen als Open Data zur freien Verfügung. […]
> Die Nutzung ist unter der Lizenz **CC BY 4.0** (Creative Commons Namensnennung 4.0 International)
> gestattet. Bei Verwendung ist das Max Rubner-Institut als Herausgeber zu nennen."

[CC BY 4.0 Deed (deutsch)](https://creativecommons.org/licenses/by/4.0/deed.de):

> „**Teilen** — das Material in jedwedem Format oder Medium vervielfältigen und weiterverbreiten und
> zwar für beliebige Zwecke, sogar kommerziell."
> „**Bearbeiten** — das Material remixen, verändern und darauf aufbauen […]"
> „**Namensnennung** — Sie müssen angemessene Urheber- und Rechteangaben machen, einen Link zur Lizenz
> beifügen und angeben, ob Änderungen vorgenommen wurden."

Abschnitt 4 des [Legal Code](https://creativecommons.org/licenses/by/4.0/legalcode.de) erfasst
ausdrücklich auch Sui-generis-Datenbankrechte.

**Einschätzung (keine Quellenaussage, keine Rechtsberatung):** Eine JSON-Datei mit ~200 abgeleiteten
KH-Werten je 100 g im öffentlichen Repo ist unter CC BY 4.0 zulässig. Kein Copyleft, kein
NonCommercial, kein ShareAlike — die Liste darf also unter einer beliebigen eigenen Lizenz stehen,
solange die Attribution beiliegt. Erforderlich: (a) Nennung des MRI, idealerweise mit der offiziellen
Zitierweise inkl. DOI, (b) Link auf die Lizenz, (c) Hinweis, dass eine Auswahl/Bearbeitung
vorgenommen wurde. Beide Recherche-Agenten haben Downloadseite, FAQ, Dokumentation und das komplette
Datenpaket auf zusätzliche einschränkende Klauseln geprüft — es gibt keine.

**Zum Kontrast — BLS 3.0x war strikt verboten.** Die „Liefer- und Nutzungsbedingungen für die
BLS-Datenbank" (Volltext öffentlich im oben verlinkten ZIP) sagten:

> „Elektronische oder Print-Kopien von Teilen des BLS (z.B. einzelner Lebensmittel-Datensätze) dürfen
> nur für den eigenen internen Gebrauch der jeweiligen vom Kunden autorisierten Personen angefertigt
> werden." (Ziff. 3 a)
> „Sofern aus dem BLS einzelne Datensätze übernommen werden sollen, ist eine gesonderte Vereinbarung
> mit dem MRI erforderlich." (Ziff. 3 f iv)
> „Der Kunde ist zu einer Ergänzung, Erweiterung oder sonstigen Bearbeitung des im BLS gespeicherten
> Datenmaterials bzw. zu einer Vermischung mit anderem Datenmaterial nicht berechtigt." (Ziff. 3 f i)

Das ist deshalb relevant, weil **Portionsgrößen nur in 3.0x existierten** (siehe 4.6) — man kann sie
also nicht legal aus der Altversion nachziehen.

### 4.5 KH-Größe — deckungsgleich mit der EU-Deklaration

Der BLS führt **verwertbare (verfügbare) Kohlenhydrate**, nicht Gesamtkohlenhydrate. Aus
`BLS_4_0_Components_DE_EN.xlsx` (Zeile 6) im offiziellen Datenpaket:

| Code | Bezeichnung | Einheit | Gruppe | Formel |
| --- | --- | --- | --- | --- |
| `CHO` | Kohlenhydrate, verfügbar | g | „Makronährstoffe; Kohlenhydrate (**ohne Ballaststoffe**)" | `CHO = SUGAR + STARCH + OLSAC + POLYL` |

Bestätigt in der Dokumentation Kap. 5.3. Die Spaltenüberschrift der Hauptdatei lautet wörtlich
`CHO Kohlenhydrate, verfügbar [g/100g]`. Ballaststoffe (`FIBT`) sind **separat** geführt, ebenso die
Einzelzucker (`GLUS`, `FRUS`, `SUCS`, `LACS`, `MALS`, `GALS`), `STARCH` und `POLYL`.

**Verhältnis zu VO (EU) Nr. 1169/2011:** deckungsgleich. Anhang I der
[konsolidierten Fassung](https://eur-lex.europa.eu/legal-content/DE/TXT/PDF/?uri=CELEX:02011R1169-20250401):

> „7. „Kohlenhydrat" bedeutet jegliches Kohlenhydrat, das im Stoffwechsel des Menschen umgesetzt wird,
> **einschließlich mehrwertiger Alkohole**;"

`POLYL` (mehrwertige Alkohole) ist in `CHO` enthalten, Ballaststoffe nicht — genau die
LMIV-Definition. Das MRI bestätigt die Ausrichtung: die Energieberechnung erfolgt „anhand der sog.
Atwater-Faktoren gemäß EU-Lebensmittelinformationsverordnung" (FAQ Nr. 14), und als Anwendungsfall
werden die „verpflichtenden Nährwertangaben (Big 7) […] gemäß der EU-Lebensmittelinformationsverordnung
(LMIV)" genannt (FAQ Nr. 4).

**Damit ist `CHO` ohne jede Umrechnung genau die Größe, die die App speichert.** Das ist die
wichtigste inhaltliche Aussage dieses Kapitels.

**Randnotiz zur Codesystematik:** Der BLS hat **nie** Gesamtkohlenhydrate geführt. Schon in 3.02 hieß
das Feld `ZK` „Kohlenhydrate, **resorbierbar**"
([BLS_Variablen_3.02.pdf](https://blsdb.de/assets/uploads/BLS_Variablen_3.02.pdf)). In 4.0 wurden alle
Kürzel auf **EuroFIR-Component-Codes** umgestellt; eine offizielle
[Mapping-Tabelle 3.02 → 4.0](https://blsdb.de/assets/uploads/BLS_3_02_4_0_Code_Mapping_DE_EN.xlsx)
existiert.

### 4.6 Abdeckung deutscher Alltagsprodukte — empirisch geprüft

> „Die Hauptdatei BLS_4_0_Daten_2025_DE.xlsx enthält 7.140 Lebensmittel mit jeweils 138 Nährstoffen.
> […] Anzahl Spalten gesamt: 418 Spalten" — Dokumentation Kap. 2.1

Eigene Auswertung der Originaldatei (Werte = `CHO Kohlenhydrate, verfügbar [g/100g]`):

| Suchbegriff | Treffer | Beispiel (BLS-Code, Name, CHO / Ballaststoffe je 100 g) |
| --- | --- | --- |
| Mischbrot | 18 | B271000 Roggenmischbrot — **41,96** / 6,1 |
| Brötchen | 82 | B511000 Weizenbrötchen — **53,97** / 3,6 |
| Speisequark | 15 | M713100 Speisequark Magerstufe, Magerquark <10 % Fett i. Tr. — **3,68** / 0 |
| Müsli | 33 | C512600 Müslimischung Bircher Art, ungesüßt — **49,4** / 10,4 |
| Vollkornbrot | 23 | B121000 Roggenvollkornbrot — **32,49** / 9,62 |

Alle in Issue #2 genannten Kategorien sind enthalten, meist in mehreren Fett- und Zutatenvarianten.
Neu in 4.0: „1.999 neue Lebensmittel […] darunter aktuelle Trends wie Pflanzendrinks, Quinoa,
Chia-Samen und Amaranth" ([blsdb.de/bls](https://blsdb.de/bls)).

Zur Reduktion von 14.814 (3.02) auf 7.140 Einträge:

> „Die Reduktion betrifft zu 91 % strukturelle Redundanzen (wie Obergruppen ohne eigene Daten). Kein
> ernährungsphysiologisch relevantes Grundlebensmittel wurde ersatzlos gestrichen." — [blsdb.de/bls](https://blsdb.de/bls)

### 4.7 Zwischenbefund „keine Portionsspalten" — bestätigt, mit einem Zusatz

**Der Zwischenbefund des Vorgängers stimmt für BLS 4.0.** Zwei Agenten haben unabhängig voneinander
alle 418 Spaltenüberschriften der Hauptdatei ausgelesen und auf `portion|gewicht|menge|stück|masse|verzehr`
gefiltert — **null Treffer**. Die Struktur ist ausnahmslos: 3 Identifikationsspalten + 138 × 3 Spalten
(Wert / Datenherkunft / Referenz) + 1 Spalte `Hinweis` = 418. Auch die Komponenten-Referenzliste
enthält keine Portionsgröße.

> „Alle Nährstoffangaben beziehen sich auf 100 g essbaren Anteil des Lebensmittels. Bei Lebensmitteln
> mit nicht essbaren Teilen (z. B. Schalen, Kerne) ist der nicht essbare Anteil bereits
> herausgerechnet." — Dokumentation Kap. 7.2 „Bezugsgröße"

**Der Zusatz — und er ist bitter:** In **BLS 3.02 existierten** genau diese Felder und sind in 4.0
**weggefallen**. Aus [BLS_Variablen_3.02.pdf](https://blsdb.de/assets/uploads/BLS_Variablen_3.02.pdf),
Abschnitt „Gesamtkennzahlen":

| Feld | Kürzel | Variable | Dimension |
| --- | --- | --- | --- |
| 140 | `GP` | **Mittlere Portionsgröße** | **g/Port** |
| 140 | `GKB` | **Broteinheiten** | BE |

BLS 4.0 hat gegenüber 3.02 also sowohl die Portionsgrößen als auch die Broteinheiten verloren — und
3.02 war nie frei lizenziert, seine Werte dürfen nicht übernommen werden. Ein Teilersatz steckt in
der Codesystematik: die 7. Stelle des BLS-Codes kodiert den Gewichtsbezug („0, 2, 3 = Verzehrsgewicht
ohne Küchenabfall / 1, 4 = Verzehrsgewicht mit Küchenabfall", [blsdb.de/bls](https://blsdb.de/bls)) —
das liefert aber nur Ess- und Abfallanteile, keine Portionsgewichte.

---

## 5. Souci-Fachmann-Kraut, MRI und freie Alternativen

### 5.1 Souci-Fachmann-Kraut — scheidet aus, und wird nicht gebraucht

**Herausgeber:** Wissenschaftliche Verlagsgesellschaft Stuttgart / MedPharm GmbH Scientific Publishers
(Footer [info.sfk.online](https://info.sfk.online/): „© 2025 Wissenschaftliche Verlagsgesellschaft
Stuttgart"). Die Daten pflegt das
[Leibniz-Institut für Lebensmittel-Systembiologie an der TU München](https://www.leibniz-lsb.de/en/databases/food-composition-and-nutrition-tables-souci-fachmann-kraut/)
„on behalf of the German Federal Ministry of Agriculture, Food and Regional Identity (BMLEH)".

**Bezugsformen und Preise:**

| Form | Auflage / Stand | Preis (Verlagsshop) |
| --- | --- | --- |
| Buch „Food Composition and Nutrition Tables" | 9. Aufl. 2024, ISBN 978-3-8047-5093-7 | **189,00 €** |
| „Der kleine Souci/Fachmann/Kraut" | 6. Aufl., ISBN 978-3-8047-4333-5 | **48,00 €** |
| SFK.Online (Apotheke/Arztpraxis) | Stand 01.09.2024 | **240,00 € / Jahr** zzgl. MwSt. |
| SFK.Online (Krankenhaus/Ernährungsberatung) | " | **470,00 € / Jahr** zzgl. MwSt. |
| SFK.Online (Firma) | " | **665,00 € / Jahr** zzgl. MwSt. |

Quelle Preise: [sfk.online/#/info/price](https://www.sfk.online/#/info/price) („Alle genannten Preise
sind jährliche Nutzungslizenzgebühren, für zwölf Monate ab Startdatum, zzgl. Mehrwertsteuer");
Bruttobeleg 256,80 € im [Shop des Deutschen Apotheker Verlags](https://www.deutscher-apotheker-verlag.de/shop/produkt/241000100/sfk-online-i-food-composition-and-nutrition-tables),
dort auch: „Angebot richtet sich nicht an Verbraucher, sondern ausschließlich an gewerbliche Nutzer".
Umfang: „mehr als 800 Lebensmitteln mit Angaben zu über 300 verschiedenen Inhaltsstoffen"
([info.sfk.online](https://info.sfk.online/)).

**Lizenz — die entscheidende Stelle.** Aus den Nutzungsbestimmungen
([sfk.online/#/info/conditions](https://www.sfk.online/#/info/conditions), Ziff. 6.2):

> „Die abgerufenen Dokumente dürfen vom Nutzer **nur für den eigenen Gebrauch** verwendet werden."
> „Erlaubt das Programm den Export von Daten zur Weiterverarbeitung in ein anderes Programm, so sind
> der Export und die damit verbundene Nutzung **nur für den eigenen Bedarf des Endnutzers** gestattet.
> […] Jede Verwendung des Werkes darüber hinaus […] verpflichten zum Schadenersatz und können strafbar
> sein. Hierzu gehören auch die **Weitergabe und Zurverfügungstellung der Daten an Dritte** und die
> sonstige kommerzielle Nutzung der vollständigen Daten oder von Teilen daraus in Verbindung mit neuen
> Programmen oder Systemen oder Printformen."

Ziff. 5:

> „Der Kunde erkennt an, dass es sich bei dem Datenbankportal um ein vom Anbieter hergestelltes
> **Datenbankwerk bzw. um eine Datenbank im Sinne von §§ 4 Abs. 2, 87 a Abs. 1 Urhebergesetz** handelt."

**Einschätzung:** Eindeutig nein. Werte aus SFK.Online in ein öffentliches Repo zu stellen ist genau
der wörtlich verbotene Fall. Der private, nicht-kommerzielle Charakter der PWA hilft nicht — die
Erlaubnis ist positiv auf „eigenen Gebrauch" begrenzt. Hinzu kommt der Datenbankherstellerschutz nach
§§ 87a ff. UrhG. Beim gedruckten Buch ist die Lage für einzelne Zahlen graduell anders (nackte
Messwerte sind für sich nicht urheberrechtsfähig), der Datenbankschutz gilt aber auch dort.

**KH-Größe (nur zur Vollständigkeit):** SFK führt „verwertbare Kohlenhydrate" als Summengröße,
Gesamtballaststoffe separat und die Einzelzucker einzeln — strukturell identisch mit dem BLS. Aus der
SFK-Dokumentation, Kap. 4.2:

> „Bei der Mehrzahl der Lebensmittel wird diese Angabe durch Aufsummierung der Einzeldaten für die vom
> menschlichen Organismus energetisch verwertbaren Mono-, Di-, Oligo- und Polysaccharide […] sowie der
> Zuckeralkohole Sorbit, Xylit, Mannit und Glycerin erhalten."

**Der eigentliche Punkt:** Viele BLS-Referenzspalten nennen als Datenherkunft „Nährstoffdatenbank /
Kirchhoff, E; Souci - Fachmann - Kraut…". Das MRI hat SFK-abgeleitete Werte selbst in eine
CC-BY-4.0-Veröffentlichung überführt. **Man braucht SFK für dieses Projekt schlicht nicht.**

### 5.2 Max Rubner-Institut jenseits des BLS

Eine freie MRI-**Nährwerttabelle** außer dem BLS existiert nicht. Frei verfügbar sind die
NVS-II-Ergebnisberichte
([Teil 1](https://www.mri.bund.de/fileadmin/MRI/Institute/EV/NVS_II_Abschlussbericht_Teil_1_mit_Ergaenzungsbericht.pdf),
[Teil 2](https://www.mri.bund.de/fileadmin/MRI/Institute/EV/NVSII_Abschlussbericht_Teil_2.pdf)) und die
Produktmonitoring-Berichte auf OpenAgrar — letztere aggregierte Zucker-/Fett-/Salzgehalte je
Produktgruppe, für eine Grundnahrungsmittelliste unbrauchbar.

**Nationale Verzehrsstudie II ist als Datenquelle ausgeschlossen** — aus drei unabhängigen Gründen.
[MRI, Scientific-Use-File](https://www.mri.bund.de/de/institute/ernaehrungsverhalten/forschungsprojekte/nvsii/scientific-use-file/):

> „**Nutzungsberechtigt sind ausschließlich Hochschulen und öffentliche bzw. öffentlich geförderte
> wissenschaftliche Forschungseinrichtungen.** Eine weitere Voraussetzung […] ist eine rein
> wissenschaftliche Nutzung, die eine kommerzielle Nutzung der Daten sowie der daraus gewonnenen
> Ergebnisse ausschließt."

[Nutzungsbedingungen des SUF (Stand 01.03.2023)](https://www.mri.bund.de/fileadmin/MRI/Institute/EV/Bedingungen_Scientific-UseFile.pdf):

> „**Verbot der Weitergabe der Daten** — Die Daten können nur für das beantragte Forschungsprojekt
> genutzt werden. **Eine Weitergabe an Dritte ist ausgeschlossen.**"

Und inhaltlich liefert sie ohnehin nicht, was gebraucht wird:

> „**Die Daten zum Lebensmittelverzehr liegen aggregiert für Lebensmittelgruppen wie z. B. Obst vor.**"

Die Nährstoffzufuhr-Daten wurden „mittels der BLS-Version 3.02 (2014)" berechnet — die NVS II ist
also ein *Konsument* des BLS, keine eigenständige Nährwertquelle.

### 5.3 Frei lizenzierte Alternativen — Vergleich

| Quelle | Lizenz (belegt) | Repo-Weitergabe | Deutsche Grundnahrungsmittel | KH = EU-Deklaration | Portionen |
| --- | --- | --- | --- | --- | --- |
| **BLS 4.0 (MRI)** | **CC BY 4.0** | **ja** | **sehr gut (7.140, deutsch benannt)** | **exakt, inkl. Polyole** | nein |
| Schweizer NWDB (BLV) | „Freie Nutzung. Quellenangabe ist Pflicht." | ja | teils, helvetisch benannt | ja (Polyole unklar) | nein |
| Fineli (THL, FI) | CC BY 4.0 | ja | nein (finnisch) | ja | **ja** |
| CIQUAL (ANSES, FR) | Licence Ouverte 2.0 (Etalab) | ja | nein (französisch) | ja | nicht geprüft |
| CoFID (PHE, UK) | Open Government Licence v3.0 | ja | nein (britisch) | ja | nicht geprüft |
| Frida (DTU, DK) | **keine belegt** | eher nein | nein (dänisch) | – | – |
| SFK.Online / Buch | proprietär, Weitergabe verboten | **nein** | gut (800) | ja | nein |
| ÖNWT (dato) | proprietär, AGB nicht auffindbar | **nein** | D-A-CH (10.000+) | ? | **ja** |
| NVS II SUF | nur Hochschulen, Weitergabe verboten | **nein** | – (nur Gruppen) | – | nein |
| EuroFIR | Mitgliedschaft, Publikation genehmigungspflichtig | **nein** | – | – | – |

**Schweizer Nährwertdatenbank — genau geprüft, mit einem Widerspruch.**
[naehrwertdaten.ch/de/downloads](https://naehrwertdaten.ch/de/downloads/):

> „**Das Herunterladen ist kostenlos und die Daten dürfen unter Angabe eines Quellenvermerks auch für
> kommerzielle (z. B. Einbindung in Nährwertberechnungssoftware oder Ernährungstagebuch-App) und
> wissenschaftliche Zwecke verwendet werden.**"

Formal bestätigt: der Datensatz auf
[opendata.swiss](https://opendata.swiss/de/dataset/naehrwerte_lebensmittel) trägt in jeder Distribution
`license = https://opendata.swiss/terms-of-use#terms_by`, also
„[Freie Nutzung. Quellenangabe ist Pflicht.](https://opendata.swiss/de/terms-of-use)" — kommerzielle
Nutzung ausdrücklich erlaubt.

*Der Widerspruch:* Die generische Boilerplate-Seite
[naehrwertdaten.ch/de/rechtliches](https://naehrwertdaten.ch/de/rechtliches/) („Letzte Änderung:
27.02.2019") sagt gegenteilig: „Für die Reproduktion jeglicher Elemente ist die schriftliche
Zustimmung der Urheberrechtsträger im Voraus einzuholen." **Einschätzung:** Das ist eine unveränderte
Bundes-Standardklausel für Website-Inhalte; die spezifischere und neuere Download-Seite plus der
formale opendata.swiss-Eintrag sind die einschlägigen Angaben für den Datensatz. Die Auflösung
zugunsten der Download-Seite ist aber **Einschätzung, keine Quellenaussage**.

Geprüfte Datei (`Schweizer_Nahrwertdatenbank.xlsx`, V 7.1, Stand 01.07.2026): 1.216 generische
Lebensmittel + 230 Markenprodukte. KH-Spalte „Kohlenhydrate, verfügbar (g)", im Sheet „Nutrient Codes"
auf den INFOODS-Tagnamen `CHOAVL` gemappt; Zucker, Stärke und Nahrungsfasern getrennt. **Spalte
„Bezugseinheit" hat über alle 1.216 Zeilen exakt einen Wert: „pro 100g essbarer Anteil" — keine
Portionsgewichte.** Inhaltlich helvetisch: „Halbweissbrot", „Ruchbrot", „Semmeli", „Laugenbrötli",
„Müesli", „Teigwaren" — kein „Mischbrot", kein „Brötchen", kein „Müsli".

**Fineli (Finnland)** ist lizenzrechtlich die sauberste Quelle überhaupt und die einzige geprüfte mit
Portionsangaben ([fineli.fi/fineli/en/avoin-data](https://fineli.fi/fineli/en/avoin-data)):

> „The use of the material is governed by the terms and conditions specified by license **Creative
> Commons Attribution 4.0 or CC-BY 4.0**."
> „**Data package contains house-hold measures and portion sizes of the food items.**"

Inhaltlich finnisch (Ruisleipä statt Mischbrot) — als KH-Quelle unbrauchbar, als **Referenz für
Portionsgewichte** aber verwendbar, siehe Kapitel 6.

**EuroFIR** scheidet aus ([FoodEXplorer](https://www.eurofir.org/our-tools/foodexplorer/)):

> „Members may also publish […] **with written approval (email) from EuroFIR; intent to publish must be
> declared 28 days in advance**." — Fußnote: „Subject to specific national license agreement"

**Österreich:** Die [ÖNWT](https://www.oenwt.at/) ist ein kommerzielles Produkt des privaten Anbieters
dato Denkwerkzeuge („Wir geben die ÖNWT in Zusammenarbeit mit dem Institut für Ernährungswissenschaften
der Universität Wien heraus"), keine Behördenpublikation. Sie hätte als einzige deutschsprachige Quelle
Portionsgrößen — ist aber nicht frei lizenziert. Eine frei zugängliche österreichische Nährwerttabelle
von BMASGK/BMSGPK oder AGES existiert nach dieser Recherche nicht.

---

## 6. Stückgewichte und Standardportionen

### 6.1 Das Ergebnis vorweg: es gibt keine

**Es gibt keine amtliche, frei lizenzierte deutsche Referenzliste für Stückgewichte.** Kein belegter
Wert für „1 Scheibe Mischbrot = X g", „1 Brötchen = X g", „1 mittlere Kartoffel = X g" aus einer
amtlichen deutschen Quelle.

Systematisch geprüft und im Volltext durchsucht: Leitsätze Brot/Kleingebäck, Leitsätze Teigwaren,
FertigPackV §§ 18/22, NVS-II-Berichte Teil 1 und 2, MRI-24h-Recall-Ergänzungsbericht, BLS 4.0
(Dateistruktur), DGE-Qualitätsstandard Betriebe, bzfe.de, baeckerhandwerk.de. Das ist ein **belegtes
Negativergebnis**, keine Rechercheslücke.

### 6.2 Was die einzelnen Kandidaten liefern

**Leitsätze des Deutschen Lebensmittelbuchs — genau ein harter Wert.**
[Leitsätze für Brot und Kleingebäck](https://www.deutsche-lebensmittelbuch-kommission.de/fileadmin/Dokumente/LS/Leitsaetze_fuer_Brot_und_Kleingebaeck_barrierefrei_Stand_Maerz_2024.pdf)
(Neufassung 01.04.2021, BAnz AT 06.05.2021 B2; zuletzt geändert 19.02.2024), Nr. 1.1.2:

> „**Kleingebäck** entspricht den Anforderungen an Brot, sofern in diesen Leitsätzen nicht anders
> beschrieben. **Das Gewicht des Einzelstücks liegt nicht über 250 g.**"

Der 17-seitige Volltext wurde systematisch nach Gewichtsangaben durchsucht — **das ist die einzige
Stelle mit einem Stückgewicht**. Nr. 1.1.1 (Brot) enthält keine, Nr. 1.1.13 stellt klar, dass alle
anderen Mengenangaben Prozentwerte bezogen auf den Getreideanteil sind. Die
[Leitsätze für Teigwaren](https://www.deutsche-lebensmittelbuch-kommission.de/fileadmin/Dokumente/LS/leitsaetze_fuer_teigwaren_barrierefrei.pdf)
enthalten überhaupt keine Portions- oder Stückgewichte.

*Urheberrechtlicher Status:* Die Leitsätze werden als Bekanntmachungen im Bundesanzeiger und im
Gemeinsamen Ministerialblatt veröffentlicht. [§ 5 Abs. 1 UrhG](https://www.gesetze-im-internet.de/urhg/__5.html):
„Gesetze, Verordnungen, **amtliche Erlasse und Bekanntmachungen** […] genießen keinen
urheberrechtlichen Schutz." **Einschätzung:** Starkes Argument für Abs. 1, mindestens für Abs. 2 (dann
Änderungsverbot + Quellenangabepflicht). Zitieren ist unproblematisch.

**FertigPackV — dieselbe 250-g-Schwelle, sonst nichts.** [§ 22 Abs. 2 Nr. 6 FPackV](https://www.gesetze-im-internet.de/fpackv/__22.html)
nimmt aus: „Brot in Form von Kleingebäck mit einem Gewicht des Einzelstücks von 250 Gramm oder
weniger." Feste Nennfüllmengen nach RL 2007/45/EG gelten im Wesentlichen für Wein und Spirituosen,
nicht für Brot.

**NVS II — Gewichte existieren, sind aber nicht publiziert.** Ergebnisbericht Teil 1, Kap. 2.3.7:

> „Das Fotobuch enthielt 48 Bilderreihen von Lebensmitteln, verschiedene Brotformen […] Einige der
> Gewichte von abgebildeten Brotformen mussten neu berechnet werden. […] Den Lebensmitteln und
> Gerichten wurden Fotos mit unterschiedlichen Portionsgrößen aus dem Fotobuch zugewiesen und **die
> entsprechenden Gewichte in den Programmen (DISHES und EPIC-SOFT) hinterlegt**."

Die Gewichte stecken also in den Erhebungsinstrumenten, nicht in einer Publikation. Teil 2 enthält 12
Treffer auf „Portion", keiner davon eine Portionsgewichtstabelle. Der Scientific-Use-File ist nur für
Hochschulen zugänglich und die Weitergabe verboten (siehe 5.2). **Unbrauchbar.**

**DGE — Zahlen ja, aber Modellkonventionen und urheberrechtlich geschützt.** Der
[DGE-Ernährungskreis](https://www.dge.de/gesunde-ernaehrung/gut-essen-und-trinken/dge-ernaehrungskreis/)
nennt u. a.: Obst/Gemüse 110 g, Getreide/Brot/Nudeln 60 g Rohgewicht („Eine Scheibe Brot bzw. eine
Portion Getreideflocken, ungekochte Nudeln und ungegarter Reis entspricht 60 g"), Kartoffeln 250 g,
Milch 250 ml, Joghurt 150 g, Käse 30 g, Ei 60 g, Öl 10 ml.

Entscheidend ist die Herleitung, die die DGE selbst beschreibt:

> „Für eine quantitative, praxisnahe und leicht verständliche Darstellung der optimierten Verzehrmengen
> wurden die Ergebnisse des **Optimierungsmodells** für die einzelnen Lebensmittelgruppen in Portionen
> für den täglichen oder wöchentlichen Verzehr umgerechnet."

**Das sind rückwärts aus einem Modell definierte Rechengrößen, keine gemessenen Stückgewichte.** Das
[DGE-Impressum](https://www.dge.de/impressum/) enthält keinen Nutzungsrechtsabschnitt; die Materialien
tragen Copyright-Vermerke („© DGE 2024"). Keine Lizenzeinräumung — freie Übernahme der Tabellen ist
nicht gedeckt.

**BZfE/BLE — dieselben Zahlen in anderer Höhe, restriktiver lizenziert.** Die Website verzichtet
bewusst auf Gramm: „Die Ernährungspyramide verzichtet bewusst auf konkrete Angaben in Gramm oder
Millilitern" ([bzfe.de](https://www.bzfe.de/essen-und-gesundheit/ernaehrungspyramide/wieviel-esse-ich-wovon)).
Das kostenlose PDF „Die Ernährungspyramide — Kompendium für Ernährungsfachkräfte" (5. Aufl. 2025,
BLE-Medienservice) hat auf S. 10 eine Portionsgrößentabelle: **Brot 75 g**, Getreide 75 g, Nudeln/Reis
75 g roh, Kartoffeln 250 g, Milch 250 ml, Joghurt 150 g, Käse 30 g, Ei 60 g.

**Genau dieselbe Scheibe Brot ist bei der DGE 60 g und beim BZfE 75 g** — das Kompendium erklärt die
Abweichung selbst mit der unterschiedlichen Aufteilung derselben Gesamtmenge. Das belegt direkt, dass
beide Zahlen Konventionen sind.

Lizenz: [BZfE-Impressum](https://www.bzfe.de/rechtliches/impressum) stellt Texte unter **CC BY-NC-ND
4.0** (NC + ND, also weder kommerziell noch bearbeitet nutzbar). Das Kompendium-PDF ist noch
restriktiver: „Nachdruck oder Vervielfältigung – auch auszugsweise – […] nur mit Zustimmung der BLE
gestattet." **Für ein öffentliches Repo mit abgeleiteten Werten ungeeignet.**

**BE/KE-Austauschtabellen — alle kommerzielle Verlagswerke.** MEDIAS 2 („Kalorienbausteintabelle:
Essen nach Maß!"), PRIMAS („Ernährungstabelle – Kohlenhydrate auf einen Blick"), Düsseldorfer Programm
(„Zehn Gramm KH…") — Vertrieb durchweg über den Kirchheim-Verlag Mainz bzw. DIASHOP/mtx-shop. Für
keines konnte eine offene Lizenz oder ein frei einsehbares Original mit Stückgewichten belegt werden.

**Schweizer Nährwertdatenbank: keine Portionen — aber menuCH schon.** Die Nährwertdatenbank selbst
führt nur „pro 100g essbarer Anteil" (siehe 5.3). Der separate BLV-Datensatz
[menuCH – Konsummengen und Portionsgrössen](https://www.blv.admin.ch/blv/de/home/lebensmittel-und-ernaehrung/ernaehrung/menuCH/menuch-konsummengen-und-portionsgroessen.html)
liefert dagegen empirische Verteilungen:

> „Wann immer ein Lebensmittel gegessen wurde, gilt dies als Portion. In dieser Auswertung wurden
> sowohl die Anzahl verzehrter Portionen als auch die **Menge pro Portion nach Lebensmittelkategorie
> und -unterkategorie in Gramm** bestimmt."

Ausgewählte Werte (Erwachsene 18–75, pro Verzehrsanlass, XLSX frei abrufbar):

| Kategorie | Mittelwert | Median | n |
| --- | --- | --- | --- |
| Brot | 81,2 g | 61,3 g | 5017 |
| Kartoffeln | 160,2 g | 141 g | 1116 |
| Teigwaren total | 194,9 g | 170 g | 1495 |
| Reis | 134,2 g | 112 g | 696 |
| Apfel | 177,6 g | 207 g | 1261 |
| Getreideflocken | 48,7 g | 40 g | 699 |
| Fruchtsaft | 225,1 g | 200 g | 986 |

**Wichtige Einschränkung:** „Portion" ist hier die *verzehrte Menge pro Anlass*, **nicht** ein
Stückgewicht. Die 61,3 g Brot sind etwa zwei Scheiben, nicht eine. Die 207 g Apfel dagegen sind
offensichtlich ein Stückgewicht. Schweizer Verzehr, nicht deutsche Handelsware.

**Bäckerhandwerk:** Ein offizielles Verbandsdokument mit Standard-Teiglings- oder Brötchengewichten
wurde nicht gefunden (geprüft: baeckerhandwerk.de, brotinstitut.de, wissensforum-backwaren.de).

**USDA FNDDS** liefert systematische Portionsgewichte unter CC0, aber US-Konventionen („1 medium
slice = 32 g" für Deli Rye) — nur als Vergleichsmaßstab, siehe Kapitel 2.5.

### 6.3 Konsequenz: eigene, dokumentierte Festlegungen

*Das Folgende ist Einschätzung des Recherche-Agenten, keine Quellenaussage und keine Rechtsberatung.*

Die Quellenlage zwingt zu eigenen Festlegungen. Das ist kein Notbehelf: DGE und BZfE machen es selbst
nicht anders und kommen für dieselbe Scheibe Brot auf 60 g bzw. 75 g. Es *gibt* keine objektive
Wahrheit zum Übernehmen. Was zählt, ist Nachvollziehbarkeit.

**Prioritätsordnung je Wert:**

1. **Amtliche Schwellen, wo vorhanden.** Kleingebäck ≤ 250 g (Leitsätze Nr. 1.1.2 + FPackV § 22 Abs. 2
   Nr. 6) — begrenzt „Brötchen" hart nach oben und ist zitierfähig-gemeinfrei.
2. **Handelsübliche Packungsangaben als Primärbeleg für Scheibengewichte.** Für Toast- und Schnittbrot
   der beste Weg: Nennfüllmenge 500 g + Herstellerangabe „ca. 20 Scheiben" ⇒ 25 g/Scheibe, hergeleitet
   aus einer rechtlich verbindlichen Angabe. Produkt, Hersteller, Packungsgröße und Abrufdatum
   dokumentieren. Erzeugt **eigene Daten**.
3. **Eigenes Wiegen mit dokumentierter Methode** für alles ohne Packungsangabe: Brötchen, mittlere
   Kartoffel, mittlerer Apfel, Esslöffel Zucker. n, Streuung, Bezugsquelle, Datum notieren. Fünf
   gewogene Brötchen von zwei Bäckern sind eine ehrlichere Grundlage als ein abgeschriebener Wert
   unklarer Herkunft.
4. **menuCH und Fineli als Plausibilitätscheck**, nicht als Wertquelle. Beide sind frei lizenziert und
   zitierbar; Fineli ist die einzige geprüfte Quelle mit expliziten Haushaltsmaßen und Portionsgrößen
   unter CC BY 4.0.
5. **DGE/BZfE als Konvention für „Portion"-Angaben**, klar getrennt vom Stückgewicht. Wenn die App eine
   „Portion Nudeln" anbietet: 60 g roh (DGE) oder 75 g roh (BZfE) — und **dazuschreiben, welcher
   Konvention man folgt, mit Link**. Eine einzelne Zahl mit Quellenangabe zu zitieren ist etwas
   anderes, als eine Tabelle zu kopieren.

**Für die Datenstruktur:** Jeder Portionseintrag im JSON bekommt ein `quelle`-Feld und ein
`herkunftstyp` aus einem kleinen Vokabular — z. B. `amtlich`, `packungsangabe`, `eigene_messung`,
`konvention_dge`, `konvention_bzfe`, `schaetzung` — plus ein `stand`-Datum. Das kostet fast nichts und
beantwortet die Frage „woher hast du das?", bevor sie gestellt wird.

---

## 7. Empfehlung

### 7.1 KH-Werte: Bundeslebensmittelschlüssel 4.0

**Die Startliste wird aus BLS 4.0 gespeist.** Spalte `CHO Kohlenhydrate, verfügbar [g/100g]`, ohne
Umrechnung — sie ist bereits die LMIV-konforme Größe, die die App speichert (ohne Ballaststoffe,
inklusive Polyole). 7.140 deutsch benannte Lebensmittel decken Mischbrot, Brötchen, Quark und Müsli
in mehreren Varianten ab.

**Attribution im Repo** (CC BY 4.0, Pflicht):

> Max Rubner-Institut (2025): Bundeslebensmittelschlüssel (BLS), Version 4.0 – Deutsche
> Nährstoffdatenbank. Karlsruhe. DOI: 10.25826/Data20251217-134202-0 — lizenziert unter
> [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). Aus dem Gesamtdatensatz wurde eine
> Teilmenge ausgewählt und in JSON überführt.

Gehört sowohl ins README als auch in die JSON-Datei selbst (ein `_attribution`-Feld o. ä.), damit die
Angabe die Datei überlebt, wenn sie einzeln kopiert wird. CC BY ist kein Copyleft — die Liste darf
unter einer beliebigen eigenen Lizenz stehen, solange die Attribution beiliegt.

**Vor jedem Release** gegen [blsdb.de/bls](https://blsdb.de/bls) auf neue Errata prüfen. Das
bestehende Erratum (Vitamin A/Retinol bei Magermilch) betrifft keine KH-Werte, aber dass nach zwei
Monaten schon eines nötig war, ist ein Hinweis.

### 7.2 Portionen und Stückgewichte: eigene, dokumentierte Festlegungen

Es gibt keine frei verwendbare deutsche Quelle (Kapitel 6). Vorgehen nach der Prioritätsordnung in
6.3: amtliche Schwellen → Packungsangaben → eigenes Wiegen → menuCH/Fineli als Plausibilitätscheck →
DGE/BZfE nur als benannte Konvention. Jeder Portionswert bekommt `quelle`, `herkunftstyp` und `stand`
im JSON. Der eine sofort hart belegbare Wert: Was ein Bäcker als Brötchen verkauft, wiegt nach
Verkehrsauffassung ≤ 250 g (Leitsätze Nr. 1.1.2).

### 7.3 Was nicht verwendet wird

- **Souci-Fachmann-Kraut** — Weitergabe an Dritte wörtlich verboten, und inhaltlich über den BLS
  ohnehin abgedeckt.
- **NVS II / Scientific-Use-File** — Nutzerkreis auf Hochschulen beschränkt, Weitergabe verboten,
  liefert nur Lebensmittelgruppen.
- **EuroFIR, ÖNWT** — Lizenz schließt ein öffentliches Repo aus.
- **DGE- und BZfE-Tabellen** — urheberrechtlich geschützt bzw. CC BY-NC-ND. Einzelne Zahlen mit
  Quellenangabe zitieren ist in Ordnung; die Tabelle übernehmen nicht.
- **Open Food Facts** nur zur Plausibilitätsprüfung gegen deutsche Etiketten, nicht als Datenquelle.
  Dann greift die ODbL nicht und die „no medical purposes"-Klausel wird nicht berührt. `serving_size`
  ist Freitext und in keinem Fall verwendbar.
- **USDA FoodData Central** ist nach dem BLS-Fund entbehrlich. Falls doch als Zweitmeinung: niemals
  „KH minus Ballaststoffe" rechnen (Kapitel 2.4).

### 7.4 Unverändert gültig

- **Die App speichert „KH nach EU-Deklaration"** — verwertbare Kohlenhydrate **ohne** Ballaststoffe,
  **inklusive** Polyole. Das ist die Größe auf jeder deutschen Verpackung und damit die einzige, die
  der Nutzer gegenprüfen kann. Der BLS liefert sie direkt.
- **KE (10 g) und BE (12 g)** beide unterstützen und umschaltbar machen, plus reine Gramm-KH
  (Kapitel 3.5).

---

## 8. Explizit nicht belegbar

- Ob ~200 handkuratierte Werte eine „Substantial part" der OFF-Contents sind. Weder ODbL noch OFF
  definieren eine Schwelle.
- Eine ausdrückliche USDA-Aussage, dass Zuckeralkohole in „Carbohydrate, by difference" enthalten
  sind (folgt zwingend aus der Formel, ist aber nicht als Satz dokumentiert).
- Existenz eines FDC-Nährstoffs „Carbohydrate, by summation" / CHOAVL.
- Eine offizielle OFF-Doku, die die EU-Kennzeichnungsgrundlage von `carbohydrates_100g` in Prosa
  erklärt — belegt nur über Taxonomie-Kommentare, Nährstoffhierarchie und FDC-Import-Mapping.
- Die KH-Einheit von LINDA und den pädiatrischen Schulungsprogrammen.

**Zum BLS (Kapitel 4)**

- Trägerschaft und Geschichte des BLS **vor 2004**. Die offizielle Angabe beginnt bei „seit 2004 am
  MRI". Die naheliegende Primärquelle (openagrar-Publikation „Der Bundeslebensmittelschlüssel.
  Aktuelle Entwicklungen, Potenzial und Perspektiven") ist hinter einem Proof-of-Work-Bot-Schutz weder
  per Browser-Fetch noch per curl abrufbar. Eine Verbindung zu BgVV/BfR/BGA ließ sich in keiner
  Primärquelle belegen.
- Ob die angekündigte BLS-Version **3.1** je erschienen ist. Auf blsdb.de existieren nur 3.02 und 4.0.
- Zuständiges Fachinstitut innerhalb des MRI — die englische MRI-Seite „Food Analysis and German
  Nutrient Database" liefert bei direktem Abruf HTTP 404.
- Aktuelle Gruppenstatistik für 4.0 (z. B. Anzahl Brot-Einträge). Die Angabe „ca. 580 Brot und
  Kleingebäck" auf blsdb.de gehört zum Altbestand für 3.02.

**Zu Kapitel 5**

- Ob es eine aktuelle **SFK-CD-ROM oder -App** gibt. Weder info.sfk.online noch der Verlagsshop noch
  die Leibniz-LSB-Seite führen ein solches Produkt — belegt ist weder, dass es sie gibt, noch dass sie
  eingestellt wurden.
- **Lizenzangabe der OpenAgrar-Datensätze** (NVS-II-Berichte, Produktmonitoring). openagrar.de ist
  hinter einer Sicherheitsprüfung, Webseite und OAI-Endpunkt beide unzugänglich.
- **EuroFIR-Mitgliedsbeiträge** — Preisseite liefert HTTP 403, keine Zahl belegt.
- **Frida (DTU, Dänemark) Nutzungsbedingungen im Wortlaut** — trotz Crawl aller 55 JS-Chunks der SPA,
  Wayback-Kopien und DTU-Institutsseite nicht auffindbar. Sicher ist nur: keine benannte offene Lizenz.
- **ÖNWT-Lizenzbedingungen** — die verlinkte Seite „Nutzung und Haftung" liefert HTTP 404.
- **Polyol-Behandlung in der `CHO`-Spalte der Schweizer Nährwertdatenbank** — dokumentiert ist nur der
  INFOODS-Tag `CHOAVL`, keine Berechnungsformel wie beim BLS.
- **Portionsgewichte in CIQUAL und CoFID** — beide Dateien wurden nicht heruntergeladen.
- Die **Auflösung des Widerspruchs bei naehrwertdaten.ch** zwischen Download-Seite („dürfen …
  verwendet werden") und /rechtliches/ („schriftliche Zustimmung … im Voraus einzuholen") ist
  Einschätzung, keine Quellenaussage.

**Zu Kapitel 6**

- Eine **deutsche amtliche oder offizielle Liste empirischer Stückgewichte** existiert nach
  systematischer Prüfung nicht (Volltextsuche in Leitsätzen Brot/Kleingebäck und Teigwaren,
  FPackV §§ 18/22, NVS-II-Berichten Teil 1 und 2, BLS 4.0, DGE-Qualitätsstandard, bzfe.de,
  baeckerhandwerk.de).
- Die **NVS-II-Fotobuch-Portionsgewichte** existieren nachweislich in DISHES/EPIC-SOFT, sind aber
  nicht publiziert.
- Ein **offizielles Dokument des Bäckerhandwerks** mit Standard-Teiglings- oder Brötchengewichten.
- Eine **frei zugängliche Fassung** der MEDIAS-2-, PRIMAS- oder Düsseldorfer BE/KE-Tabellen.

---

## 9. Quellen

**Open Food Facts**
- [Terms of use, contribution and re-use](https://world.openfoodfacts.org/terms-of-use)
- [Data, API and SDKs](https://world.openfoodfacts.org/data)
- [API-Doku (Product Opener)](https://openfoodfacts.github.io/openfoodfacts-server/api/)
- [data-fields.txt](https://static.openfoodfacts.org/data/data-fields.txt)
- [taxonomies/nutrients.txt](https://github.com/openfoodfacts/openfoodfacts-server/blob/main/taxonomies/nutrients.txt)
- [scripts/imports/fdc/data/nutrient_map.csv](https://github.com/openfoodfacts/openfoodfacts-server/blob/main/scripts/imports/fdc/data/nutrient_map.csv)
- Eigene API-Abfragen: `/api/v2/product/4008400402222.json`, `/api/v2/search` (potatoes, apples, breads; Deutschland), `/cgi/nutrients.pl?cc=de&lc=de`

**Lizenztexte**
- [Open Database License (ODbL) v1.0](https://opendatacommons.org/licenses/odbl/1-0/)
- [Database Contents License (DbCL) v1.0](https://opendatacommons.org/licenses/dbcl/1-0/)

**USDA FoodData Central**
- [API Guide (Lizenz, Rate Limits, Citation)](https://fdc.nal.usda.gov/api-guide/)
- [About Us (Datentypen)](https://fdc.nal.usda.gov/about-us/) · [FAQs](https://fdc.nal.usda.gov/faq/)
- [Foundation Foods Documentation](https://fdc.nal.usda.gov/Foundation_Foods_Documentation/)
- [GBFPD (Branded Foods) Documentation](https://fdc.nal.usda.gov/GBFPD_Documentation/)
- Eigene API-Abfragen: `/fdc/v1/food/2346403`, `/fdc/v1/food/2707755`, `/fdc/v1/foods/search`

**EU-Recht**
- [VO (EU) Nr. 1169/2011, ABl. L 304 vom 22.11.2011 — Anhang I, Art. 30](https://eur-lex.europa.eu/legal-content/EN/TXT/PDF/?uri=CELEX:32011R1169)

**Deutsche Schulungsprogramme**
- [BAS, Anhang 1 – Schulungsprogramme, Stand 05.05.2026](https://www.bundesamtsozialesicherung.de/fileadmin/redaktion/DMP/DMP1/20260507Anhang_1_Patienten-Schulungsprogramme-DMP.pdf)
- [G-BA, DMP-Anforderungen-Richtlinie, Fassung 20.11.2025](https://www.g-ba.de/downloads/62-492-4088/DMP-A-RL_2025-11-20_iK-2026-04-01.pdf) · [Richtlinienseite](https://www.g-ba.de/richtlinien/83/)
- [DDG, Anerkannte Schulungs- und Behandlungsprogramme, Stand 24.04.2025](https://www.ddg.info/fileadmin/user_upload/2025_Liste_anerkannter_Schulungs-_und_Behandlungsprogramme_DDG.pdf)
- [PRIMAS – Kurseinheiten](https://www.primas-schulungsprogramm.de/PRIMAS/Schulungen) · [Materialien](https://www.primas-schulungsprogramm.de/PRIMAS/Materialien)
- [INPUT – DMP](https://www.input-schulungsprogramm.de/dmp)
- [MEDIAS 2 ICT – Das BE/KE-Poster](https://www.medias2.de/MEDIAS-2-ICT/Das-Schulungsset/Das-BEKE-Poster)
- [„Zehn Gramm KH=…" (MTX-Shop)](https://www.mtx-shop.de/patienten/TYP-1-DIABETES/Buecher/Ernaehrung/Zehn-Gramm-KH.html)
- [diabinfo.de – Kohlenhydrateinheiten](https://www.diabinfo.de/leben/info-ecke/kohlenhydrateinheiten.html)

**Bundeslebensmittelschlüssel**
- [blsdb.de – Startseite](https://www.blsdb.de/) · [Download (Lizenz CC BY 4.0)](https://blsdb.de/download) · [FAQ](https://blsdb.de/faq) · [BLS-Wissen (Neuerungen 4.0, Roadmap)](https://blsdb.de/bls) · [alte Lizenzseite](https://blsdb.de/license)
- [BLS 4.0 Dokumentation (PDF)](https://blsdb.de/assets/uploads/BLS_4_0_Dokumentation_DE.pdf) · [Datenpaket ZIP](https://blsdb.de/assets/uploads/BLS_4_0_2025_DE.zip) · [Erratum](https://blsdb.de/assets/uploads/Erratum_BLS_4_0_DE.pdf)
- [BLS 3.02 Variablenliste (Felder `GP`, `GKB`)](https://blsdb.de/assets/uploads/BLS_Variablen_3.02.pdf) · [Code-Mapping 3.02 → 4.0](https://blsdb.de/assets/uploads/BLS_3_02_4_0_Code_Mapping_DE_EN.xlsx)
- [BLS 3.0X Lizenzmodelle und Nutzungsbedingungen 2018 (ZIP)](https://blsdb.de/assets/uploads/BLS_3.0X_Lizenzmodelle_und_Nutzungsbedingungen_2018.zip) · [MRI Bestellformular BLS 3.0](https://www.mri.bund.de/fileadmin/MRI/Service/BLS/Lizenzmodell_Bestellformular_BLS_3.0.pdf)
- [BMLEH-Pressemitteilung 15.12.2025](https://www.bmleh.de/SharedDocs/Pressemitteilungen/DE/2025/124-essen-transparent-gemacht.html) · [Gemeinsame PM BMLEH/MRI](https://www.mri.bund.de/de/aktuelles/meldungen/meldungen-einzelansicht/gemeinsame-pressemitteilung-bmleh-und-mri)
- [CC BY 4.0 Deed (deutsch)](https://creativecommons.org/licenses/by/4.0/deed.de) · [Legal Code (deutsch)](https://creativecommons.org/licenses/by/4.0/legalcode.de)
- Eigene Auswertung des Datenpakets: 418 Spaltenüberschriften, `BLS_4_0_Components_DE_EN.xlsx`, Namenssuchen in den 7.140 Datenzeilen

**Souci-Fachmann-Kraut**
- [info.sfk.online](https://info.sfk.online/) · [sfk.online](https://www.sfk.online/) · [Nutzungsbestimmungen](https://www.sfk.online/#/info/conditions) · [Preise](https://www.sfk.online/#/info/price)
- [SFK.Online im Shop des Deutschen Apotheker Verlags](https://www.deutscher-apotheker-verlag.de/shop/produkt/241000100/sfk-online-i-food-composition-and-nutrition-tables) · [Buch 9. Aufl.](https://www.deutscher-apotheker-verlag.de/Food-Composition-and-Nutrition-Tables/9783804750937) · [Kleiner SFK 6. Aufl.](https://www.deutscher-apotheker-verlag.de/Lebensmitteltabelle-fuer-die-Praxis/9783804743335)
- [Leibniz-LSB zur SFK-Datenbank](https://www.leibniz-lsb.de/en/databases/food-composition-and-nutrition-tables-souci-fachmann-kraut/)

**Max Rubner-Institut / NVS II**
- [Scientific-Use-File NVS II](https://www.mri.bund.de/de/institute/ernaehrungsverhalten/forschungsprojekte/nvsii/scientific-use-file/) · [Nutzungsbedingungen SUF (PDF, Stand 01.03.2023)](https://www.mri.bund.de/fileadmin/MRI/Institute/EV/Bedingungen_Scientific-UseFile.pdf)
- [NVS II Ergebnisbericht Teil 1 (PDF)](https://www.mri.bund.de/fileadmin/MRI/Institute/EV/NVS_II_Abschlussbericht_Teil_1_mit_Ergaenzungsbericht.pdf) · [Teil 2 (PDF)](https://www.mri.bund.de/fileadmin/MRI/Institute/EV/NVSII_Abschlussbericht_Teil_2.pdf)

**Weitere Nährwertdatenbanken**
- [Schweizer Nährwertdatenbank – Downloads](https://naehrwertdaten.ch/de/downloads/) · [Rechtliches](https://naehrwertdaten.ch/de/rechtliches/) · [Datensatz auf opendata.swiss](https://opendata.swiss/de/dataset/naehrwerte_lebensmittel) · [opendata.swiss Nutzungsbedingungen](https://opendata.swiss/de/terms-of-use)
- [Fineli Open Data (CC BY 4.0, mit Portionsgrößen)](https://fineli.fi/fineli/en/avoin-data)
- [CIQUAL/ANSES](https://www.anses.fr/en/content/ciqual-nutritional-composition-table) · [CIQUAL 2025 Deposit, Licence Ouverte 2.0](https://entrepot.recherche.data.gouv.fr/dataset.xhtml?persistentId=doi%3A10.57745%2FRDMHWY)
- [CoFID (gov.uk)](https://www.gov.uk/government/publications/composition-of-foods-integrated-dataset-cofid) · [Open Government Licence v3.0](https://www.nationalarchives.gov.uk/doc/open-government-licence/version/3/)
- [EuroFIR – Access to FCDBs](https://www.eurofir.org/food-information/how-to-access-fcdbs/) · [FoodEXplorer](https://www.eurofir.org/our-tools/foodexplorer/)
- [ÖNWT (dato Denkwerkzeuge)](https://www.oenwt.at/)

**Portionen und Stückgewichte**
- [Leitsätze für Brot und Kleingebäck (Stand März 2024, PDF)](https://www.deutsche-lebensmittelbuch-kommission.de/fileadmin/Dokumente/LS/Leitsaetze_fuer_Brot_und_Kleingebaeck_barrierefrei_Stand_Maerz_2024.pdf) · [Leitsätze für Teigwaren (PDF)](https://www.deutsche-lebensmittelbuch-kommission.de/fileadmin/Dokumente/LS/leitsaetze_fuer_teigwaren_barrierefrei.pdf) · [BMLEH zum Deutschen Lebensmittelbuch](https://www.bmleh.de/DE/themen/ernaehrung/lebensmittel-kennzeichnung/deutsche-lebensmittelbuch-kommission/deutsches-lebensmittelbuch.html)
- [§ 5 UrhG (amtliche Werke)](https://www.gesetze-im-internet.de/urhg/__5.html) · [§ 18 FPackV](https://www.gesetze-im-internet.de/fpackv/__18.html)
- [DGE-Ernährungskreis](https://www.dge.de/gesunde-ernaehrung/gut-essen-und-trinken/dge-ernaehrungskreis/) · [DGE-FAQ zu den Ernährungsempfehlungen](https://www.dge.de/gesunde-ernaehrung/faq/lebensmittelbezogene-ernaehrungsempfehlungen-dge/) · [DGE-Impressum](https://www.dge.de/impressum/)
- [BZfE – Wie viel esse ich wovon](https://www.bzfe.de/essen-und-gesundheit/ernaehrungspyramide/wieviel-esse-ich-wovon) · [BZfE-Impressum (CC BY-NC-ND 4.0)](https://www.bzfe.de/rechtliches/impressum)
- [menuCH – Konsummengen und Portionsgrössen (BLV)](https://www.blv.admin.ch/blv/de/home/lebensmittel-und-ernaehrung/ernaehrung/menuCH/menuch-konsummengen-und-portionsgroessen.html) · [XLSX pro Tag](https://www.data.blv.admin.ch/ogd/menuCH_portion_sizes_2014_2015/menuCH_portion_sizes_2014_2015_per_day.xlsx)
- [MEDIAS 2 Patientenbuch (Kirchheim)](https://www.medias2.de/MEDIAS-2-BASIS/Schulungsmaterialien/Deutsche-Ausgabe/Patientenbuch) · [PRIMAS Online-Shop](https://www.primas-schulungsprogramm.de/PRIMAS/Materialien/Online-Shop)
- [Zentralverband des Deutschen Bäckerhandwerks](https://www.baeckerhandwerk.de)
