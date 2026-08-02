# Der Import ersetzt — die Datei ist der Zustand

Es gibt **eine** Sicherungsdatei, sie trägt den vollständigen Bestand, und ein Import **ersetzt**
den vorhandenen Bestand durch sie. Nichts wird zusammengeführt, nichts abgeglichen, nichts
geraten.

Die Datei ist ein Umschlag um genau den `Snapshot`, den ADR 0012 beim Start liest:

```json
{
  "app": "kh-zaehler",
  "schemaVersion": 1,
  "exportedAt": "2026-08-02T17:04:11.482Z",
  "foods": [],
  "entries": [],
  "settings": {},
  "baseDataState": {}
}
```

`app` ist kein Zierat: ohne den Marker begrüßt eine fremde JSON-Datei den Nutzer mit einem
Schemafehler statt mit „Das ist keine KH-Zähler-Sicherung". `exportedAt` ist ein **UTC-Moment** —
eine Maschinenangabe, dieselbe Begründung wie beim `updatedAt` in ADR 0014, angezeigt wird sie in
Ortszeit. Die Versionszahl und das Rückwärtslesen alter Dateien regelt ADR 0016.

Abgeleitetes steht nicht in der Datei: `history`, `orderFoods`, `prefillFor` und `origin` ergeben
sich aus dem Obigen. Die Herkunft insbesondere entsteht weiterhin aus dem Vergleich gegen die
Referenzkopie des **Zielgeräts** (ADR 0005), nicht aus einem mitgelieferten Feld.

## Der `baseDataState` reist mit

Er ist das vierte Feld, und er ist der einzige strittige Punkt gewesen. ADR 0014 vermutete, er
gehöre „vermutlich nicht in die Datei — sonst importierte ein zweites Gerät die Übernahme-Historie
des ersten". Diese Vermutung ist hiermit verworfen.

Der Grund ist ein einziger Fall, und er ist kein Randfall. Der Nutzer löscht ein **mitgeliefertes**
Lebensmittel. Das Verzeichnis merkt sich seine ID, und ADR 0005 verspricht: „kein Update bringt es
zurück." Reist das Verzeichnis nicht mit, ist die Lebensmittelliste auf dem Zielgerät ohne dieses
Lebensmittel, das Verzeichnis aber leer — und der nächste **Basisdatenabgleich** setzt es wieder
ein. Ohne den `baseDataState` in der Datei hält die Löschung mitgelieferter Lebensmittel nur so
lange, wie das Gerät nicht gewechselt wird.

Die Sorge aus ADR 0014 ist in allen drei Richtungen gegenstandslos:

| Lage | Was passiert | Bewertung |
| --- | --- | --- |
| Zielgerät hat **ältere** App | das Verzeichnis enthält IDs, die im Bundle des Ziels nicht vorkommen | folgenlos — der Abgleich fügt ein, was im Bundle steht und *nicht* im Verzeichnis; überzählige IDs treffen auf nichts |
| Zielgerät hat **neuere** App | das Verzeichnis ist eine Teilmenge, der Abgleich ergänzt den Rest | richtig, und die Sammelnotiz aus ADR 0006 meldet es korrekt |
| übernommene **Reparaturen** | gelten als erledigt und werden nicht erneut versucht | richtig — die importierten Lebensmittel tragen den `to`-Wert bereits |

Damit ändert sich, was der `baseDataState` **ist**. Er ist keine Buchführung dieses einen Geräts
mehr, sondern das **Negativbild der Lebensmittelliste**: zusammen sagen die beiden „diese
Lebensmittel gibt es — und diese hier wurden einmal angeboten und sind fort." Die zweite Hälfte ist
eine Nutzeraussage, und Nutzeraussagen gehören in die Sicherung. `CONTEXT.md` ist entsprechend
nachgezogen.

Der ehrliche Preis: ein Import kann Lebensmittel **wegnehmen**, die auf dem Zielgerät im Bundle
liegen und dort nie zu sehen waren — weil das importierte Verzeichnis sagt „schon ausgeliefert".
Bei „die Datei ist der Zustand" ist das konsequent, aber es ist die eine Stelle, an der der Import
über den sichtbaren Bestand hinaus wirkt.

## Drei Absicherungen vor dem Ersetzen

Ersetzen ist der einzige Vorgang dieser App, der Nutzerdaten vernichtet. Die Invariante aus ADR
0013 bleibt trotzdem wahr — sie lautet „die App löscht **nie von sich aus**", und hier löscht der
Nutzer. Das trägt nur, wenn er weiß, was er tut:

1. **Gegenüberstellung mit rohen Zahlen.** Datum der Sicherung, Anzahl Einträge, deren Zeitraum,
   Anzahl Lebensmittel — und derselbe Satz Zahlen für den jetzigen Stand daneben. Der reale Fehler
   ist nicht „ich wusste nicht, dass es ersetzt", sondern **die falsche Datei**, meistens das
   ältere von zwei Backups. Dagegen hilft nur, die Datei zu *benennen*, bevor sie wirkt.
2. **Tippbestätigung `ERSETZEN`.** Bestätigt die Absicht, wo die Gegenüberstellung die Auswahl
   bestätigt.
3. **Ein Knopf „Erst jetzigen Stand sichern"**, der den gewöhnlichen Export auslöst — als
   Nutzerhandlung. **Nicht automatisch**: ein Automatismus lüde ungefragt eine Datei ins
   Dateisystem, und auf iOS hängt der Download ohnehin an einer Nutzergeste.

Kein Rückgängig und kein „Vorher-Stand" in IndexedDB — das wäre ein zweiter Bestand, und ADR 0012
hat genau einen. Ein Rückgängig, das einen Neustart nicht überlebt, wäre außerdem eine Zusage, die
genau dann bricht, wenn man sie braucht. Kein Sonderfall für den leeren Bestand: frisch installiert
stehen da eben `0 Einträge`, derselbe Dialog, derselbe Code.

## Erst prüfen, dann eine Transaktion

```
JSON parsen  →  Umschlag prüfen (app-Marker, schemaVersion)
             →  zu neu? ablehnen
             →  Migrationsleiter hochklettern (ADR 0016)
             →  Ergebnis streng gegen das aktuelle Schema prüfen
             →  erst jetzt: eine Transaktion, alle Stores leeren, alles schreiben
```

**Nur das aktuelle Schema wird streng geprüft, nicht das der Datei.** Alte Schemata als Validatoren
zu pflegen hieße, jede je gültige Form für immer mitzuschleppen. Stattdessen läuft die Datei locker
geprüft in die Leiter, und das **Ergebnis** wird streng geprüft: war die Datei Müll, stürzt entweder
eine Sprosse ab oder das Ergebnis fällt durch — beide Wege enden gleich und richtig, nämlich mit
einem unveränderten Bestand.

**Jeder ungültige Datensatz bricht den ganzen Import ab.** Kein Überspringen, kein „412 von 1.243
Einträgen übernommen": wenn die Datei der Zustand ist, existiert ein teilweise angenommener Zustand
nirgends und wurde von niemandem gewählt. Die Meldung nennt das erste Problem konkret („Eintrag
412: `eatenAt` ist kein gültiger Zeitpunkt"), sonst kann niemand die Datei reparieren.

**Unbekannte Zusatzfelder werden ignoriert.** Aus einer neueren Version können sie nicht kommen —
die wird am Umschlag abgelehnt. Bleibt die von Hand reparierte Datei, und die soll nicht an einem
vergessenen Feld scheitern.

**Nicht-Regel, ausdrücklich:** `entry.foodId` muss auf nichts zeigen. ADR 0005 erlaubt die tote
Referenz („eine Herkunftsnotiz, keine Fremdschlüsselgarantie"), weil der Snapshot trägt. Diese
Prüfung darf nicht eingebaut werden — sonst ist jede Sicherung mit gelöschten Lebensmitteln
unimportierbar. **Doppelte IDs innerhalb der Datei** brechen dagegen ab; sie fielen beim Schreiben
still übereinander.

## Nach dem Import lädt sich die App neu

```ts
await store.replaceAll(snapshot)
location.reload()
```

Der importierte `baseDataState` kann eine **Teilmenge** dessen sein, was das Bundle dieses Geräts
kennt — der Basisdatenabgleich müsste also sofort erneut laufen, mitsamt der Sammelnotiz aus ADR
0006. Das nachzubauen hieße, einen **zweiten Weg in den Speicher** zu eröffnen, den ADR 0012 mit
einigem Aufwand auf genau einen reduziert hat. Ein Neuladen kostet eine Zeile und lässt die eine
Startreihenfolge (*öffnen → migrieren → abgleichen → lesen → rendern*) ihre Arbeit tun.

## Der Import ist ein Zurückschreiben, kein Schreiben

ADR 0012 legt fest, dass `updatedAt` **an der einen Stelle gesetzt wird, die schreibt** — „nicht von
Aufrufern". Liefe der Import durch diese Naht, trüge danach jeder Datensatz das Importdatum. Damit
richtete er genau den Schaden an, gegen den ADR 0014 geschrieben wurde („tragen **alle**
Bestandsdatensätze das Migrationsdatum, und die echte Änderungsgeschichte ist unwiederbringlich
weg") — nur nicht einmalig, sondern bei jedem Gerätewechsel.

Deshalb bekommt die Naht eine **benannte Ausnahme**:

```ts
type Store = {
  // …the existing methods stamp updatedAt — the seam owns it (ADR 0012).
  putFood(food: Food): Promise<Food>
  putEntry(entry: Entry): Promise<Entry>

  /** Restores a snapshot verbatim: clears every store, then writes the records as given.
   *  The only method that does NOT stamp updatedAt — this is a restore, not a write. */
  replaceAll(snapshot: Snapshot): Promise<Snapshot>
}
```

Die Ausnahme hängt an einer Methode, nicht an einem Aufrufer-Flag: `replaceAll` *ist* die Ausnahme,
sie kann nicht versehentlich anderswo auftreten.

## Ausgabe und Eingabe

**Zwei Ausgabewege, der zweite zur Laufzeit geprüft:**

```ts
const file = new File([json], `kh-zaehler-${stamp}.json`, { type: 'application/json' })

// Path 1, always available: blob URL + <a download>. iOS 13+.
// Path 2, offered only if the runtime agrees — asked with the real file, not a guessed MIME type.
const canShareFile = navigator.canShare?.({ files: [file] }) ?? false
```

MDN führt `.json` nicht unter den „usually shareable" Typen, aber das ist eine indikative
Aufzählung, keine Norm — was WebKit durchlässt, weiß nur `canShare()` auf dem Gerät. Der
Teilen-Weg ist kein Beiwerk: auf iOS landet man damit im nativen Share-Sheet („In Dateien
speichern", iCloud Drive, Mail), und das ist der einzige Weg, auf dem eine Sicherung **das Gerät
verlässt**. Ein Download in den Downloads-Ordner desselben Telefons ist gegen Geräteverlust
wertlos — Grundlage für #14.

**Die Endung wird nicht gebeugt.** Lehnt `canShare()` die JSON ab, wäre die naheliegende Ausflucht,
dieselben Bytes als `.txt` zu teilen. Abgelehnt: das produziert zwei Dateitypen für dieselbe Sache
im selben iCloud-Ordner, und „welche von den beiden?" ist die letzte Frage, die man haben will,
wenn man die Sicherung braucht.

**Import über `<input type="file">` ohne `accept`.** Das Attribut ist auf iOS eigenwillig und graut
bei ungewöhnlichen Typen gültige Dateien aus; eine WebKit-Primärquelle, die das Verhalten
festschreibt, gibt es nicht. Geprüft wird der Inhalt, nie die Endung.

**Dateiname `kh-zaehler-2026-08-02-1704.json`** — Datum **und** Uhrzeit auf die Minute. Nicht aus
Ordnungsliebe: die Sicherheitskopie aus Absicherung 3 entsteht am selben Tag wie der Import, den sie
absichert. Mit reinem Datum lägen zwei Dateien nebeneinander, die nur das Betriebssystem mit „(1)"
unterscheidet — ausgerechnet in der Minute, in der man in Panik die richtige greifen muss.

**Die Datei ist eingerückt** (`JSON.stringify(file, null, 2)`), UTF-8 ohne BOM. Nach zehn Jahren
sind das grob 10 MB statt 6 — der Preis dafür, dass ein Mensch sie 2033 mit einem Texteditor
reparieren kann. Bei einer Datei, deren Zweck Überleben ist, ist Lesbarkeit kein Luxus.

## Considered Options

### Zusammenführen statt Ersetzen

Verworfen aus drei Gründen. **Es baut die Merge-Maschine wieder auf**, die ADR 0005 (vier zu
mischende Bestände) und ADR 0006 (Feld-für-Feld-Mischung: „trägt ihre Kosten dauerhaft in jedem
Datensatz und löst dafür einen Fall, der ein paar Mal im Jahr eintritt") gerade abgeschafft haben —
diesmal für zwei Bestände, die *beide* dem Nutzer gehören, also ohne die Referenzkopie als
Schiedsrichter.

**Es bräuchte einen Konfliktlöser, und der einzige Kandidat ist ausdrücklich ungeprüft.** Bei einer
Kollision auf demselben `Entry.id` müsste `updatedAt` entscheiden — das Feld, über das ADR 0014
sagt: „Diese Felder tun heute nichts. Sie werden geschrieben und nie gelesen … wer sie später
heranzieht, sollte wissen, dass sie bis dahin ungeprüft mitliefen." Der Import wäre der erste Leser,
ausgerechnet in dem Vorgang, der Daten überschreibt.

**Ersetzen löst drei Unterfragen ersatzlos auf:** kollidierende IDs gibt es nicht, Dubletten-Erkennung
entfällt, und was mit dem `baseDataState` geschieht, beantwortet sich von selbst.

Der Preis ist benannt und akzeptiert: zwei Geräte lassen sich nicht vereinigen. Wer auf dem neuen
Telefon schon drei Tage erfasst hat und dann das alte Backup einspielt, verliert sie. Zwei
divergierte Historien zu vereinigen *ist* das Sync-Problem, das die Karte ausgeschlossen hat.

### Eine CSV der Einträge daneben

Verworfen. **Sie kann nicht zurück** — keine Snapshots, keine IDs, keine Lebensmittelliste, keine
Zielwert-Historie —, ist also eine Sackgasse, und Sackgassen erzeugen Support („Ich hab die CSV
bearbeitet, warum importiert sie nicht?"). **Sie wäre ein zweiter dauerhafter Vertrag**:
Spaltenreihenfolge ist so bindend wie die Exportschlüssel (ADR 0012).

Ausschlaggebend ist aber der dritte Grund: **sie ist die Hintertür zu der Statistik, die ADR 0011
geschlossen hat**. Die Entscheidung dort war nicht „zu aufwendig", sondern „**unwahr**" — ein
vergessenes Abendessen ist von einem echten Tag nicht unterscheidbar. In einer Tabelle wird dieselbe
Rechnung sofort gemacht, und dort sogar schlechter: eine **Lücke** kommt in einer Zeilenliste
schlicht nicht vor, der Durchschnitt läuft still nur über die erfassten Tage. Die App lieferte ein
Format aus, dessen naheliegendste Verwendung ihre eigene Kernentscheidung unterläuft.

Der Fall, der damit unbedient bleibt, ist der **Diabetologe** — jemand will seine Historie zeigen.
Er verlangt keine CSV, sondern eine lesbare Tagesliste zum Zeigen oder Drucken; das ist eine
Ansichtsfrage und liegt auf der Karte als Nebel.

### Die Rettungsdatei als Importquelle

Verworfen. **Wann immer eine Rettungsdatei wirklich gebraucht wird, kann der Importeur nicht
helfen**: er lässt dieselbe Leiter laufen, die gerade gescheitert ist, und er braucht eine
funktionierende Datenbank, in die er schreiben kann. Eine Rettungsdatei ist per Definition eine
Datei, die die normale Maschinerie nicht verarbeiten konnte. Dazu kommt, dass in beiden von ADR 0013
genannten Lagen die Daten auf dem Gerät gar nicht weg sind — bei gescheiterter Migration rollt die
Transaktion zurück, bei `VersionError` liegen sie unversehrt und zu neu da.

Es gibt einen echten Pfad, auf dem ein zweiter Leser hülfe: strukturell gescheiterte Migration,
Nutzer sichert roh, löscht die Site-Daten, installiert neu, importiert. Dagegen steht, dass dieser
Leser die **Store-Namen je Schema-Version** kennen müsste — eine zweite Leiter neben der ersten,
für einen Weg, der einmal im Jahrzehnt begangen wird. Der Rohexport-Knopf heißt deshalb ehrlich
„Daten roh sichern — zur Fehlersuche".

**Nebenbefund, unabhängig davon gültig:** `rescueDump()` ist heute verlustbehaftet. Der
`singletons`-Store hat keinen `keyPath` (ADR 0012), die Schlüssel `'settings'` und
`'baseDataState'` liegen außerhalb der Werte — `getAll()` liefert zwei namenlose Objekte. Er muss
die Schlüssel mitnehmen (`getAllKeys()`), auch als reines Diagnoseartefakt.

### `updatedAt` beim Import neu stempeln

Vertretbar und verworfen. Konsequent wäre es: „das Feld ordnet Fassungen *auf diesem Gerät*, nach
einem Import fangen alle Fassungen neu an." Nur macht es `updatedAt` damit endgültig zu einer
Geräteangabe — und dann bräuchte man es für einen späteren Sync gar nicht mitzunehmen, womit die
Begründung von ADR 0014 in sich zusammenfiele. Ein Feld, das existiert, weil es sich nicht
rekonstruieren lässt, darf nicht von der Wiederherstellung planiert werden.

### Automatisches Sicherheitsbackup oder ein Rückgängig

Beides verworfen, siehe oben: der Automatismus schreibt ungefragt und ist auf iOS an eine
Nutzergeste gebunden, das Rückgängig verlangt einen zweiten Bestand.

## Consequences

- **Der Export ist ein echtes Backup, kein Datenauszug.** Aus der Datei allein lässt sich der
  vollständige Zustand herstellen — das ist die Zusage, auf der #14 aufbaut.
- **`CONTEXT.md` ändert sich am `Basisdatenstand`.** Er war „die Buchführung dieses einen Geräts …
  er beschreibt das Gerät, nicht die Person". Beides stimmt nicht mehr.
- **Die Naht aus ADR 0012 bekommt `replaceAll`** und damit ihre einzige Methode, die nicht stempelt.
- **Die Exportschlüssel sind ab dem ersten ausgelieferten Gerät ein Vertrag** — ADR 0012 hat das
  vorweggenommen, hier werden sie festgelegt: `app`, `schemaVersion`, `exportedAt`, `foods`,
  `entries`, `settings`, `baseDataState`.
- **Zwei Verhaltensweisen sind auf dem Gerät ungeprüft** und als eigenes Ticket abgelegt: ob
  `<a download>` in der installierten Homescreen-App genauso läuft wie im Safari-Tab, und was
  `canShare()` dort zu einer JSON sagt. Die Regel oben ist gegen beide Ausgänge robust, weil sie zur
  Laufzeit zurückfällt — aber welchen Weg der Nutzer tatsächlich bekommt, entscheidet, worauf #14
  seine Backup-Strategie stellt.
- **Der Ersetzen-Dialog ist die einzige Stelle der App, die zwei Bestände nebeneinander zeigt.**
  Das ist Anzeige, nicht Logik: er vergleicht Zahlen, er mischt nichts.

