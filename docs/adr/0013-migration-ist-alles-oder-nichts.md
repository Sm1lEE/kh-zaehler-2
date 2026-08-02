# Migration ist alles oder nichts, und die App löscht nie von selbst

**IndexedDBs eigene Versionsnummer ist die Schema-Version.** Sie zählt Strukturänderungen an
Eintrag, Lebensmittel und Einstellungen; Migrationen laufen in der Versionswechsel-Transaktion,
die der Browser dafür vorsieht.

```ts
const SCHEMA_VERSION = 1

const openStore = () =>
  openDB('kh-zaehler', SCHEMA_VERSION, {
    // Runs exactly once, in one atomic versionchange transaction.
    // Nothing async outside IndexedDB may happen in here.
    upgrade(db, fromVersion, toVersion, tx) {
      if (fromVersion < 1) createSchemaV1(db)
      // if (fromVersion < 2) migrateToV2(tx)
    },
    // Another instance holds an older version open — tell the user to close it.
    blocked: () => showBlockedScreen(),
    // We hold it open while another instance wants to upgrade — get out of the way.
    blocking: (_current, _blocked, event) => (event.target as IDBDatabase).close(),
  })
```

Kann die App ihre Daten nicht öffnen, **läuft sie nicht** — aber sie bietet einen Notausgang, der
das Schema nicht kennen muss:

```ts
/** Knows nothing about Food, Entry or Settings — only stores and records. */
const rescueDump = async (): Promise<RescueFile> => {
  const db = await openDB('kh-zaehler') // no version: opens whatever is actually there
  const stores = [...db.objectStoreNames]
  const records = await Promise.all(stores.map((store) => db.getAll(store)))
  return {
    schemaVersion: db.version,
    dumpedAt: new Date().toISOString(),
    stores: Object.fromEntries(stores.map((store, i) => [store, records[i]])),
  }
}
```

Zwei Invarianten gelten ohne Ausnahme:

- **Die App löscht Nutzerdaten nie von sich aus.**
- **Die App läuft nicht ohne funktionierenden Speicher.**

## Considered Options

### Eine eigene `schemaVersion` in den Daten

IndexedDBs Version nur zum Anlegen von Stores und Indizes nutzen, die inhaltliche Migration danach
in gewöhnlichen Transaktionen steuern. Verworfen, weil die native Mechanik genau die drei
Eigenschaften geschenkt liefert, die man sonst von Hand nachbaut — und jede davon ist eine bekannte
Fehlerquelle.

**Es läuft garantiert genau einmal.** Der Browser serialisiert das über alle Instanzen hinweg; eine
zweite kann die Migration nicht parallel starten. Selbstgebaut ist „genau einmal" ein Problem mit
Rennbedingungen.

**Es ist atomar, und der Rollback ist eingebaut.** Die Versionswechsel-Transaktion umspannt alles,
was in `upgrade` passiert. Wirft eine Migration, bricht der Browser ab, und **die Daten stehen
unverändert auf der alten Version**. Das ist das „lieber abbrechen als beschädigen" — geschenkt,
nicht gebaut.

**Der umgekehrte Fall ist abgedeckt.** Öffnet eine ältere App eine neuere Datenbank, wirft der
Browser einen `VersionError`. Das ist kein akademischer Fall: eine PWA mit Service Worker kann nach
einem Update durchaus noch einmal die alten Dateien ausliefern. Selbstgebaut läse eine alte App
fröhlich Felder, die es noch nicht gab, und schriebe sie kaputt.

### Selbstheilung: den unlesbaren Bestand löschen und neu anfangen

Ausdrücklich und dauerhaft ausgeschlossen. Der einzige Weg, auf dem hier etwas verschwindet, führt
über eine ausdrückliche Handlung des Nutzers. Das steht hier, weil es die Art Regel ist, die drei
Jahre später ein hilfreich gemeinter Ein-Zeiler aufweicht.

### Ein Fehlerbildschirm ohne Notausgang

Verworfen, weil der Rohexport **genau in der Lage funktioniert, in der sonst nichts funktioniert**,
und technisch fast geschenkt ist. Wird IndexedDB **ohne Versionsnummer** geöffnet, bekommt man die
Datenbank, wie sie gerade ist, unabhängig davon, welche Version dort steht. Von dort lassen sich
die vorhandenen Store-Namen abfragen und vollständig auslesen. Damit deckt **ein einziger
Rettungspfad beide Fälle ab** — die abgebrochene Migration *und* die zu neuen Daten — und kann auch
eine Struktur retten, die es beim Schreiben dieses Codes noch gar nicht gab.

### Ersatzweise im Arbeitsspeicher laufen, wenn IndexedDB fehlt

Verworfen. Im Lockdown Mode ist IndexedDB in Safari abgeschaltet, dazu kommt privates Surfen. Ohne
Speicher zu starten stellte genau die Falle auf, die ADR 0012 mit der Schreibreihenfolge vermeidet:
ein Tag Erfassung, der beim Schließen verdampft. Die App sagt stattdessen, was los ist, und nennt
bei Lockdown Mode die Ursache beim Namen.

## Consequences

- **Drei Fehlerlagen, ein Bildschirm:** Migration gescheitert, Daten neuer als die App
  (`VersionError`), IndexedDB nicht verfügbar. Die ersten beiden bieten den Rohexport an, die
  dritte hat nichts zu retten.
- **Der Fehlerbildschirm und `rescueDump()` dürfen nichts vom Domänenmodell wissen.** Sie sind Teil
  der Hülle, die rendert, bevor irgendein Datensatz verstanden wurde. Wenn der Rettungsweg ein
  `Food` importiert, ist er keiner mehr.
- **Ein gescheiterter Basisdatenabgleich ist etwas anderes als eine gescheiterte Migration.** Bei
  der Migration weiß die App nicht, welche Form ihre Daten haben — sie läuft nicht. Beim Abgleich
  sind die Nutzerdaten unversehrt und verstanden; nur eine *Lieferung* ist nicht angekommen. Die
  Transaktion rollt zurück, nichts ist halb angewendet, und weil der Abgleich idempotent ist (ADR
  0006), versucht er es beim nächsten Start wieder. **Die App läuft.** Den Start zu verweigern wäre
  eine unheilbare Sperre für ein selbstheilendes Problem.
- **Ohne `blocked`/`blocking` hängt die App nach einem Update still.** Hält eine Instanz die
  Datenbank offen, während eine andere migrieren will, wird der Versionswechsel blockiert — ohne
  Fehler, ohne Meldung, die zweite Instanz startet einfach nie fertig. Das ist der klassische „nach
  dem Update lädt die App ewig"-Fehler; die Behebung kostet die zwei Rückrufe oben und ist eher
  Hygiene als Architektur.
- **In `upgrade` darf nichts Asynchrones außerhalb von IndexedDB passieren** — kein Netzwerk, kein
  Warten auf anderes, sonst stirbt die Transaktion unter der laufenden Migration. Unsere
  Migrationen formen lokale Datensätze um und brauchen nichts von außen.
- **Eine Zahl für die ganze Datenbank.** Stores lassen sich nicht getrennt versionieren. Bei vier
  Stores ist das keine Einschränkung, sondern eine Vereinfachung.
- **Diese Uhr hat nichts mit `startlisteVersion` oder den Reparaturen zu tun.** Der
  Basisdatenabgleich ist *Inhalt* und läuft bei jedem Start additiv (ADR 0006); die Schema-Version
  ist *Form* und ändert sich nur beim Umbau von Feldern. Zwei Uhren, die nichts voneinander wissen.
- **Der Export erbt diese Zahl** — Empfehlung angenommen in
  [ADR 0016](0016-eine-versionszahl-eine-reine-migrationsleiter.md): die Datei beantwortet die Frage
  „aus welcher Welt kommst du?" in derselben Sprache, die die Datenbank spricht, statt eine zweite
  Zählung zu eröffnen. **Die Rettungsdatei hat eine eigene Form** und ist keine Importquelle
  ([ADR 0015](0015-der-import-ersetzt-die-datei-ist-der-zustand.md)).
- **Die Skizze `migrateToV2(tx)` oben ist überholt.** ADR 0016 macht Migrationen zu **reinen
  Funktionen über Datensätze**, weil eine importierte Sicherung dieselbe Umformung braucht und keine
  Transaktion hat. Der `upgrade`-Hook bleibt zuständig für Stores und Indizes; den Inhalt schickt er
  durch dieselbe Leiter wie der Import.
- **Der Rohexport ist der Notnagel, nicht die Backup-Strategie.** Dass es einen freiwilligen,
  regelmäßigen Export gibt, ist #14.
