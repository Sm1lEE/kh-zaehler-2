# Der Arbeitsspeicher ist die Wahrheit, IndexedDB die Niederschrift

Die App liest ihren gesamten Bestand **einmal beim Start** in den Arbeitsspeicher und rechnet
danach ausschließlich dort. IndexedDB wird zur Laufzeit **nur noch geschrieben**, nie mehr
gelesen. Geschrieben wird **vor** jeder Anzeige: erst bestätigt die Datenbank, dann ändert sich
der Zustand, dann der Bildschirm.

```ts
type Snapshot = {
  foods: readonly Food[]
  entries: readonly Entry[]
  settings: Settings
  baseDataState: BaseDataState
}

/** The one seam. Nothing above it knows that IndexedDB exists. */
type Store = {
  readAll(): Promise<Snapshot>
  putFood(food: Food): Promise<Food>
  removeFood(id: string): Promise<void>
  putEntry(entry: Entry): Promise<Entry>
  removeEntry(id: string): Promise<void>
  putSettings(settings: Settings): Promise<Settings>
  applyBaseData(plan: BaseDataPlan): Promise<BaseDataState>
  rescueDump(): Promise<unknown> // schema-blind, see ADR 0013
}
```

> **Ergänzt durch [ADR 0015](0015-der-import-ersetzt-die-datei-ist-der-zustand.md).** Die Naht
> bekommt eine achte Methode, `replaceAll(snapshot)`, für den Import einer Sicherung — und sie ist
> die **einzige, die `updatedAt` nicht setzt**, weil ein Import ein Zurückschreiben ist und keine
> Änderung. `rescueDump()` liest dort außerdem `getAllKeys()` mit: der `singletons`-Store hat keinen
> `keyPath`, ohne die Schlüssel sind seine beiden Objekte nicht auseinanderzuhalten.

Der Bestand liegt **datensatzweise**, nicht als ein Dokument:

```ts
// Schema version 1, created in onupgradeneeded (ADR 0013).
db.createObjectStore('foods', { keyPath: 'id' })
const entries = db.createObjectStore('entries', { keyPath: 'id' })
entries.createIndex('eatenAt', 'eatenAt')
db.createObjectStore('singletons') // 'settings' and 'baseDataState' under fixed keys
```

Der Start läuft **streng nacheinander**, und nichts Fachliches erscheint, bevor er durch ist:

```ts
const start = async (): Promise<Snapshot> => {
  const db = await openStore() // may migrate — ADR 0013
  await adoptBaseData(db) // additive, idempotent, one transaction — ADR 0006
  return readAll(db) // the last read of this session
}
```

Jede Nutzerhandlung ist **genau eine Transaktion**, und sie läuft mit strikter Dauerhaftigkeit:

```ts
db.transaction('entries', 'readwrite', { durability: 'strict' })
```

## Considered Options

### Ein Dokument statt vieler Datensätze

Der gesamte Zustand als ein JSON-Objekt unter einem Schlüssel. Verworfen wegen **Wachstum und
Schadensradius**. Einträge sind das einzige unbegrenzt wachsende Ding dieser App — nach zehn
Jahren rund 30 000 Stück, einige MB. Bei einem Dokument zahlt der teuerste Schreibvorgang für die
billigste Handlung, und zwar jedes Jahr ein Stück teurer. Vor allem aber bedroht ein
abgebrochener Schreibvorgang dort den **ganzen** Bestand statt eines Datensatzes. Der übliche
Vorteil des Dokuments — Atomarität — ist keiner: eine IndexedDB-Transaktion über mehrere Object
Stores ist ohnehin alles oder nichts.

### IndexedDB als Lesequelle zur Laufzeit

Jede Ansicht fragt ab, was sie braucht, und hat einen Ladezustand. Verworfen aus zwei Gründen.

**Fast alles in dieser App ist abgeleitet, und zwar aus allem.** Der Verlauf braucht jeden je
erfassten Tag auf einmal, und seine Skala ist das Maximum über *alle* Tage (ADR 0011). Die
Vorschlagsreihenfolge braucht Nutzungszahlen der letzten 30 Tage **plus** die letzte Nutzung
überhaupt, über den gesamten Bestand (ADR 0010). Die Vorbelegung braucht den letzten Eintrag je
Lebensmittel, die Herkunft den Vergleich jedes Lebensmittels mit der Referenzkopie (ADR 0005).
Als Cursor-Wanderungen geschrieben wäre jede dieser Ableitungen asynchron und nur gegen eine
Datenbank testbar; über einem Array sind es `filter`, `map`, `reduce`.

**Die Datenmenge ist von Natur aus beschränkt.** Sie wächst nicht mit Nutzerzahl oder Erfolg,
sondern damit, wie oft *ein Mensch isst*. Eine Architektur, die für diese Menge Ladezustände
einführt, zahlt Komplexität für ein Problem, das nie eintritt.

### Erst den Speicher ändern, dann schreiben — oder gebündelt schreiben

Verworfen, weil diese App **rund acht Mal am Tag schreibt**. Bei diesem Volumen kaufen beide
Varianten Millisekunden, die niemand bemerkt, und bezahlen sie mit einem Zeitfenster, in dem der
Bildschirm etwas behauptet, das nirgends liegt. Gebündeltes Schreiben ist zusätzlich schlicht
schlechter: es führt dieses Fenster ein, ohne etwas dafür zu bekommen, weil es bei acht
Schreibvorgängen am Tag nichts zu bündeln gibt.

Das eigentliche Argument ist aber, dass die gewählte Reihenfolge **das Scheitern ehrlich macht**.
Im Lockdown Mode ist IndexedDB in Safari abgeschaltet; dazu kommen privates Surfen und
Speicherfehler. So merkt die App das beim ersten Schreibversuch. Andersherum trüge der Nutzer
einen halben Tag lang Essen in den Arbeitsspeicher ein, und beim Schließen wäre alles weg — der
schlimmste denkbare Ausgang für genau diese App.

### Entwürfe mitschreiben

Den Zustand des halbfertigen Formulars laufend wegschreiben und beim Start wiederherstellen.
Verworfen: was hier verloren geht, ist **kein Datenverlust, sondern eine Wiederholung von
Sekunden**. Diese App hat einen echten Verlustbegriff — jahrelange, unwiederbringliche Historie —,
und ihn auf drei angetippte Ziffern auszudehnen verwässert ihn. Der Preis wäre außerdem höher als
er aussieht: Schreiben bei jedem Tastendruck, ausgerechnet für das einzige Datum, das noch niemand
bestätigt hat, plus drei neue Fragen (Wann verfällt ein Entwurf? Was, wenn sein Lebensmittel
gelöscht wurde? Gilt sein alter Zeitpunkt nach ADR 0008 oder ein neuer?).

Dasselbe gilt für einen wiederhergestellten Navigationszustand: die App öffnet **immer auf der
Tagesansicht von heute**.

### Früh rendern und nebenher abgleichen

Verworfen, weil der Basisdatenabgleich **im Normalfall nichts tut**: er ist additiv und
idempotent, und die beiden Verzeichnisse *sind* der Stand (ADR 0006). Beim tausendsten Start heißt
das einen Datensatz lesen, zwei Listen vergleichen, fertig. Teuer ist er an genau zwei Tagen — beim
allerersten Start und nach einem Update mit neuen Lebensmitteln oder Reparaturen —, und das sind
die Momente, in denen man den Bestand vollständig sehen will, bevor man ihn sieht. Nebenher
abgeglichen zeigte er das Gegenteil: eine Liste, die sich unter dem Finger verändert.

Dazu eröffnete er einen **zweiten Weg in den Speicher**, außerhalb des bestätigten Schreibpfads.
Ausnahmen von dieser Regel sind teurer, als sie aussehen.

### Synchronisierung zwischen mehreren Instanzen

Ein `BroadcastChannel`, über den jede Änderung sich den anderen Tabs meldet. Verworfen wegen des
Verhältnisses: das braucht ein Nachrichtenformat, eine Reihenfolgegarantie, Echo-Unterdrückung und
Tests für all das — für einen Fall, der auf dem Zielgerät **nicht auftreten kann**, weil die
installierte App auf iOS genau ein Fenster hat. Was bleibt, ist die Absicherung des
Versionswechsels, und die steht in ADR 0013.

Ebenfalls verworfen: bei jeder Rückkehr in den Vordergrund alles neu zu lesen. Das führte zwei Tabs
zwar zusammen, bezahlte aber jeden App-Wechsel mit einem Vollscan — teuer für den Normalfall, damit
ein Randfall hübscher wird.

### Die Naht mit Austauschbarkeit begründen

Die übliche Rechtfertigung — „damit wir später den Speicher tauschen können" — ist hier
**nachweislich falsch**. localStorage, IndexedDB, OPFS und SQLite-WASM liegen im selben
Origin-Topf und werden gemeinsam gelöscht (Recherche zu #3); es gibt kein besseres Ziel. Die Naht
verdient sich anders: durch Testbarkeit, durch den einen erzwingbaren Schreibpfad und dadurch, dass
`rescueDump()` einen Ort bekommt, an dem seine Schemablindheit sichtbar ist.

### Dexie statt `idb`

Verworfen aus zwei Gründen, die beide aus eigenen Entscheidungen folgen. Dexie bringt eine
**Abfragesprache**, die hier nicht gebraucht wird — es wird einmal alles gelesen und im Speicher
gerechnet. Und es bringt ein **eigenes Schema- und Migrationsmodell**, das mit ADR 0013 in
Konkurrenz träte, wo IndexedDBs native Versionierung gerade wegen ihrer Garantien gewählt wurde.
Eine Bibliothek, die die Mechanik ersetzt, um deretwillen man sich entschieden hat, ist ein
Rückschritt.

### Die rohe API ohne `idb`

Vertretbar und knapp unterlegen. Dafür sprächen **null Laufzeit-Abhängigkeiten** in einer App, die
zehn Jahre lang Daten hält. Dagegen der bekannte Fallstrick: **IndexedDB-Transaktionen schließen
sich selbsttätig**, sobald der Aufrufstapel leerläuft. Von Hand gelegte Promises, einmal falsch
abgewartet, ergeben eine Transaktion, die mitten in der Arbeit stirbt — sporadisch, schwer
reproduzierbar, in genau der Sorte Code, die nie fehlschlagen darf. `idb` löst nichts anderes als
das und versteckt IndexedDB nicht.

## Consequences

- **Genau ein Ladeaugenblick, danach nie wieder.** Kein Spinner in der Tagesansicht, kein Flackern
  im Verlauf, kein „Daten noch nicht da" beim Erfassen. Das ist der Rendervertrag an #12 und #13:
  **nichts Fachliches erscheint mit unvollständigem Bestand.**
- **Der Start liest alles.** Nach vielen Jahren sind das einige hundert Millisekunden. Das ist die
  einzige Engstelle der App, und sie ist bewusst dort platziert, wo eine Wartezeit erwartet wird.
- **Drift zwischen Speicher und Datenbank ist ausgeschlossen** — durch die Reihenfolge (bei einem
  Fehlschlag bleibt der Speicher unangetastet, beide haben den Datensatz nicht), durch die
  Atomarität (kein halber Zustand) und durch zwei Regeln, an denen die Garantie tatsächlich hängt:
  **die Naht gibt den geschriebenen Datensatz zurück, und genau der geht in den Zustand** (ein
  Objekt, zwei Verwendungen, kein separat gebautes Zweitobjekt), und **der Zustand ist
  unveränderlich**. Könnte UI-Code ein `Food` an Ort und Stelle ändern, wäre die Reihenfolge
  umgangen, ohne dass ein Schreibvorgang fehlschlagen *könnte* — es gäbe keinen. So ist der
  einzige Weg, den Speicher zu ändern, der Weg über die Platte.
- **Kein regelmäßiger Abgleich „stimmen Speicher und Datenbank noch überein?".** Das wäre
  Misstrauen gegen die eigene Struktur, kostete jedes Mal einen Vollscan und **entdeckte** einen
  Fehler, statt ihn unmöglich zu machen.
- **Strikte Dauerhaftigkeit, weil „Transaktion abgeschlossen" sonst nicht „auf der Platte" heißt.**
  Der Standardwert ist in mehreren Browsern entspannt; stirbt das Gerät in diesem Fenster, ist ein
  bestätigter Eintrag weg. Bei acht Schreibvorgängen am Tag ist der Preis nicht messbar, und
  unbekannte Optionen werden folgenlos ignoriert — das Risiko ist einseitig. Die Browser-Unterstützung
  ist noch nicht am Beleg geprüft.
- **Zwei Tabs sehen einander nicht.** Neue Einträge aus dem einen gehen nicht verloren — der andere
  fasst sie nie an, weil er sie nicht kennt. Verloren gehen kann nur, was **beide am selben
  Datensatz** tun; der wahrscheinlichste Fall sind die `settings`, die ein einziges Objekt sind, wo
  ein alter Tab beim Umstellen der Anzeigeeinheit einen anderswo gesetzten Zielwert zurückdreht.
  Auf dem Zielgerät kommt das nicht vor.
- **Der `eatenAt`-Index wird im Normalbetrieb nicht angefasst.** Er kostet fast nichts und ist der
  Rettungsanker, falls sich das Volumen je anders entwickelt als angenommen.
- **Oberhalb der Naht arbeitet die App auf einfachen Arrays.** `orderFoods`, `dailyTotal`,
  `history`, `historyScale`, `prefillFor`, `isEdited`, `adoptBaseData` — der Löwenanteil des
  Projekts — braucht in Tests weder Datenbank noch Browser noch eine asynchrone Zeile.
- **Die App erhebt beim Start, ob sie geschützt läuft**, aus zwei Quellen zusammengesetzt:

  ```ts
  type Protection = {
    persisted: boolean // navigator.storage.persisted()
    standalone: boolean // matchMedia('(display-mode: standalone)').matches
  }
  ```

  Auf Chrome und Firefox kann `persist()` echte Persistenz erwirken; auf iOS ist es laut Recherche
  zu #3 **kein Antrag, sondern ein Statusabruf** und beantwortet damit „bin ich die installierte
  App oder der Safari-Tab, dessen Bestand nach sieben Tagen ohne Benutzung gelöscht wird?". Es
  wird **einmal** beim Start aufgerufen, nicht wiederholt: der WebKit-Code löscht bei negativem
  Ergebnis die Persistenz-Markierung der Domain, und auch wenn die getrennten Bestände das
  folgenlos machen sollten, gibt es dafür keinen Beleg.
- **Was aus einem negativen Signal folgt, entscheidet #14.** Diese Ebene liefert die Tatsache, nicht
  die Konsequenz.
- **Auf `navigator.storage.estimate()` wird verzichtet.** Größenlimits sind bei wenigen MB kein
  Risiko; eine Füllstandsanzeige wäre Beruhigung ohne Aussage.
- **`durability`, `idb` und der Index sind ohne Migration änderbar.** Was *nicht* ohne Migration
  änderbar ist, sind die Store-Namen und die Schlüsselpfade — sie sind ab dem ersten
  ausgelieferten Gerät ein Vertrag, genauso wie die Exportschlüssel (#11).
