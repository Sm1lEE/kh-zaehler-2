# Eine Versionszahl, eine reine Migrationsleiter

_Präzisiert [ADR 0013](0013-migration-ist-alles-oder-nichts.md)._

Die Sicherung erbt **IndexedDBs Schema-Version**. Es gibt keine zweite Zählung für das
Dateiformat. Und weil alte Sicherungen lesbar bleiben müssen, sind Migrationen **reine Funktionen
über Datensätze** — nicht an eine Transaktion gebunden, wie ADR 0013 es skizziert hat.

## Eine Zahl, keine zwei

ADR 0013 hat die Empfehlung hierher gereicht: „dann beantwortet die Datei beim Import die Frage
‚aus welcher Welt kommst du?' in derselben Sprache, die die Datenbank spricht, statt eine zweite
Zählung zu eröffnen." Sie wird übernommen.

Die naheliegende Alternative — `formatVersion` für den Umschlag, `schemaVersion` für die
Datensätze — ist verworfen: zwei Uhren, die man synchron halten muss, für einen Fall, den die erste
Uhr miterschlägt. Ändert sich der Umschlag, wird `SCHEMA_VERSION` hochgezählt, und die zugehörige
Sprosse ist für die Datenbank leer. Der Preis ist ein Versionswechsel auf jedem Gerät, der nichts
tut — atomar, sofort, folgenlos.

## Drei Lagen beim Import

| `schemaVersion` der Datei | Verhalten |
| --- | --- |
| **aktuell** | direkt einlesen |
| **älter** | die Leiter hochklettern, dann einlesen |
| **neuer** | **ablehnen** — „Diese Sicherung stammt aus einer neueren Version von KH-Zähler." |

Die letzte Zeile ist dieselbe Wand wie der `VersionError` aus ADR 0013, aus demselben Grund: eine
alte App, die neue Daten liest, schriebe Felder kaputt, die sie nicht kennt. Bei einer PWA mit
Service Worker ist das kein akademischer Fall — nach einem Update kann noch einmal die alte App
ausgeliefert werden.

## Die Leiter

Alte Daten kommen an **zwei Türen** an: die eigene Datenbank, die seit Monaten nicht geöffnet
wurde, und eine importierte Datei, die es damals gab. Beide brauchen exakt dieselbe Umformung.
Schreibt man sie als `migrateToV2(tx)` — mit der Transaktion als Argument, wie ADR 0013 skizziert —,
funktioniert sie nur an Tür 1, und für Tür 2 schreibt man sie ein zweites Mal. Zwei
Implementierungen derselben Regel, die für immer übereinstimmen müssen, und die zweite läuft so
selten, dass ihre Abweichung erst auffällt, wenn sie schadet.

```ts
const SCHEMA_VERSION = 3

/** One rung per schema version. The key is the version the rung produces. */
const LADDER: Record<number, (s: AnySnapshot) => AnySnapshot> = {
  2: (s) => ({ ...s, foods: s.foods.map(addPortionEvidence) }),
  3: (s) => ({ ...s, entries: s.entries.map(dropLegacyMealField) }),
}

/** Climbs from `from` to SCHEMA_VERSION, one rung at a time. */
const climb = (snapshot: AnySnapshot, from: number): Snapshot => {
  let result = snapshot
  for (let v = from + 1; v <= SCHEMA_VERSION; v++) result = LADDER[v](result)
  return result as Snapshot
}
```

„Leiter" heißt genau das: eine Datei von Version 1 in einer App auf Version 3 steigt `1 → 2 → 3`.
Jede Sprosse wird **einmal** geschrieben, und jeder Startpunkt kommt durch Hintereinanderausführung
oben an — bei fünf Versionen fünf Sprossen statt fünfzehn Direktwegen.

Beide Türen teilen sich denselben Kern:

```ts
// Door 1 — this device's own data, inside the versionchange transaction (ADR 0013)
upgrade(db, fromVersion, _toVersion, tx) {
  if (fromVersion === 0) return createSchemaV1(db)
  createNewStores(db, fromVersion) // structure
  const before = readAllFrom(tx) // content, into memory
  writeAllTo(tx, climb(before, fromVersion))
}

// Door 2 — an imported backup file (ADR 0015)
const readBackup = (raw: unknown): Snapshot => {
  const file = validateEnvelope(raw) // app marker, schemaVersion
  if (file.schemaVersion > SCHEMA_VERSION) throw new BackupTooNew()
  return climb(file, file.schemaVersion)
}
```

**Struktur und Inhalt trennen sich.** Einen Object Store anzulegen ist keine
Datensatz-Umformung und kann keine sein — das bleibt im `upgrade`-Hook (`createNewStores`). Die
Sprosse formt nur **Inhalte** um. Eine Datei hat keine Stores und braucht diesen Teil gar nicht;
die Leiter ist der *gemeinsame* Teil, nicht die ganze Migration.

**Es geht nur, weil der Bestand klein ist.** Die Sprosse bekommt den ganzen Bestand als Array —
genau das, was ADR 0012 beim Start ohnehin tut, mit derselben Begründung: die Datenmenge wächst
damit, wie oft ein Mensch isst. Eine Cursor-Wanderung wäre speicherschonender, ist aber an die
Transaktion gebunden und damit an Tür 1.

## Considered Options

### Alte Sicherungen ab einem gewissen Alter für unlesbar erklären

Verworfen. Das nimmt der Sicherung genau die Eigenschaft, für die sie existiert. Eine Datei, die in
iCloud liegt und drei Jahre alt ist, ist nicht der Ausnahmefall — sie ist der Normalfall des
Ernstfalls.

### Zwei Zahlen, `formatVersion` und `schemaVersion`

Siehe oben: zwei Uhren, die auseinanderlaufen können, gegen einen leeren Versionswechsel, der
nichts kostet.

### Die Migration zweimal schreiben, einmal je Tür

Die ehrliche Variante von „ADR 0013 bleibt, wie es ist". Verworfen: zwei Implementierungen
derselben Regel, von denen eine kaum je läuft. Der Import ist der Vorgang, bei dem ein Fehler
unbemerkt bleibt, bis er nicht mehr behebbar ist.

### Für jede alte Version einen eigenen Validator pflegen

Verworfen zugunsten der Reihenfolge aus ADR 0015: die Datei läuft **locker geprüft** in die Leiter,
und das **Ergebnis** wird streng gegen das aktuelle Schema geprüft. Damit gibt es genau ein streng
gepflegtes Schema statt eines je Version. Eine kaputte alte Datei lässt entweder eine Sprosse
abstürzen oder fällt am Ende durch — in beiden Fällen bleibt der Bestand unverändert.

## Consequences

- **Ein Dauerauftrag:** jede künftige Migration muss als reine Funktion formulierbar sein, auch
  die, bei der eine Cursor-Wanderung bequemer wäre.
- **Jede Sprosse bleibt für immer im Code**, auch wenn niemandes Datenbank mehr auf Version 1
  steht. Irgendwo liegt eine Sicherung von damals, und das ist der Fall, für den sie da ist.
- **Sprossen sind ohne Datenbank prüfbar** — Fixture rein, Snapshot raus. Das ist die Sorte Test,
  die ADR 0012 für den Löwenanteil der App schon vorgesehen hat.
- **Ein Umschlagswechsel kostet einen leeren Versionswechsel** auf jedem Gerät. Gewollt, und der
  Preis für die eine Zahl.
- **`AnySnapshot` ist ein bewusst loser Typ.** Die Eingangsseite einer Sprosse ist per Definition
  eine alte Form; sie streng zu typisieren hieße, alle alten Formen als Typen zu pflegen — dieselbe
  Last, die oben bei den Validatoren abgelehnt wurde.
