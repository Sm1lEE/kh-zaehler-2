# Nährwert-Quelle: Woher kommen KH-Werte und Standardportionen?

Recherche zu [Issue #2](https://github.com/Sm1lEE/kh-zaehler-2/issues/2).
Stand der Recherche: **2026-08-02**.

> **⚠️ Diese Recherche ist unvollständig.** Der Recherche-Agent wurde vom Session-Limit abgeräumt,
> bevor er den **Bundeslebensmittelschlüssel (BLS)** und **Souci-Fachmann-Kraut** abschließen konnte
> — also ausgerechnet die beiden Quellen, die für deutsche Grundnahrungsmittel am nächsten liegen.
> Was hier steht (Open Food Facts, USDA FoodData Central, BE/KE-Praxis der deutschen
> Schulungsprogramme), ist abgeschlossen und belegt. Siehe [Kapitel 4](#4-was-noch-offen-ist).

**Kontext:** private, deutschsprachige PWA zum Kohlenhydrate-Zählen. Sie soll eine kleine,
handkuratierte Startliste von ca. 150–400 deutschen Grundnahrungsmitteln als JSON im öffentlichen
GitHub-Repo mitbringen. Gespeichert werden Gramm Kohlenhydrate.

---

## 0. Kurzfazit

- **USDA FoodData Central** ist lizenzrechtlich der einzige unproblematische Kandidat (CC0/Public
  Domain, kein Share-alike) — aber inhaltlich für deutsche Grundnahrungsmittel schwach und mit einer
  gefährlichen KH-Definition (Ballaststoffe **inklusive**).
- **Open Food Facts** hat die *richtige* KH-Definition (EU-Etikett, ohne Ballaststoffe) und deutsche
  Produkte, aber ODbL-Share-alike, eine ausdrückliche „nicht für medizinische Zwecke"-Klausel und
  praktisch **keine Daten für unverpackte Grundnahrungsmittel**.
- Für eine handkuratierte Startliste ist **keine der beiden** eine tragfähige Primärquelle; beide
  taugen als *Plausibilitätsprüfung*.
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

## 4. Was noch offen ist

Die folgenden Punkte aus Issue #2 sind **nicht** abgeschlossen:

1. **Bundeslebensmittelschlüssel (BLS)** — die naheliegendste Primärquelle für deutsche
   Grundnahrungsmittel. Der Agent kam bis zu einem Zwischenbefund: **BLS 4.0 enthält keine
   Portionsspalten** (nur Werte je 100 g). Lizenz, Bezugsweg, Kosten und die Abdeckung deutscher
   Alltagsprodukte sind **ungeklärt**.
2. **Souci-Fachmann-Kraut** — Standardwerk der deutschen Lebensmittelanalytik; Lizenz und
   Verfügbarkeit ungeklärt.
3. **Max Rubner-Institut** — Nährwerttabellen als mögliche Quelle, ungeprüft.
4. **Stückgewichte für deutsche Lebensmittel** (Scheibe Brot, mittlere Kartoffel, Brötchen) — es ist
   bisher **keine** Quelle gefunden, die sie belastbar liefert. FNDDS liefert US-Konventionen, BLS 4.0
   liefert gar keine.

---

## 5. Zwischenempfehlung

1. **Startliste nicht aus OFF oder FDC generieren.** Für deutsche Grundnahrungsmittel ist der BLS
   bzw. das Max Rubner-Institut die naheliegende Primärquelle — beides ist noch zu prüfen.
2. **FDC als CC0-Referenz für Rohprodukte** (Obst, Gemüse, Reis, Nudeln trocken) nutzen — mit
   manueller Ballaststoff-Korrektur und explizitem Ausschluss von Einträgen ohne Nutrient 291.
3. **OFF nur zur Plausibilitätsprüfung** gegen deutsche Etiketten, nicht als Datenquelle für das
   Repo. Dann greift die ODbL nicht, und die „no medical purposes"-Klausel wird nicht berührt.
4. **Falls OFF-Werte doch ins Repo wandern:** JSON-Datei unter ODbL 1.0, Lizenz-URI im Repo *und* in
   der Datei, Attribution nach ODbL-4.3-a-Muster plus Link auf `https://de.openfoodfacts.org`.
5. **`serving_size` von OFF nicht vertrauen.** Eigene Portionsgrößen definieren.
6. **Die App speichert „KH nach EU-Deklaration"** — also verwertbare Kohlenhydrate **ohne**
   Ballaststoffe, **inklusive** Polyole. Das ist die Größe, die auf jeder deutschen Verpackung steht,
   und damit die einzige, die der Nutzer gegenprüfen kann.

---

## 6. Explizit nicht belegbar

- Ob ~200 handkuratierte Werte eine „Substantial part" der OFF-Contents sind. Weder ODbL noch OFF
  definieren eine Schwelle.
- Eine ausdrückliche USDA-Aussage, dass Zuckeralkohole in „Carbohydrate, by difference" enthalten
  sind (folgt zwingend aus der Formel, ist aber nicht als Satz dokumentiert).
- Existenz eines FDC-Nährstoffs „Carbohydrate, by summation" / CHOAVL.
- Eine offizielle OFF-Doku, die die EU-Kennzeichnungsgrundlage von `carbohydrates_100g` in Prosa
  erklärt — belegt nur über Taxonomie-Kommentare, Nährstoffhierarchie und FDC-Import-Mapping.
- Die KH-Einheit von LINDA und den pädiatrischen Schulungsprogrammen.

---

## 7. Quellen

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
