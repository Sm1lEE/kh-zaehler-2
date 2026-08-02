# Browser-Persistenz: Was hält Daten in einer Offline-PWA dauerhaft?

Recherche zu [Issue #3](https://github.com/Sm1lEE/kh-zaehler-2/issues/3).
Stand der Recherche: **2026-08-02**. Alle Belege sind Primärquellen (WHATWG/W3C-Specs, MDN,
WebKit-Blog und -Bugtracker, WebKit-Quellcode, sqlite.org, caniuse). Jede Aussage nennt Quelle **und**
Quellendatum, weil sich das Thema — besonders iOS Safari — schnell ändert.

**Kontext:** private, installierbare Offline-PWA zum Kohlenhydrate-Zählen. Kein Backend, kein Sync.
Datenverlust ist unwiederbringlich. Zielgerät: Smartphone, wahrscheinlich iOS Safari als
Homescreen-App. Datenvolumen: einige tausend Einträge/Jahr + wenige hundert Lebensmittel, also
im einstelligen MB-Bereich.

---

## 0. Kernaussagen in fünf Sätzen

1. **Die Spec garantiert nichts, was gegen den Nutzer wirkt** — auch `persistent` schützt nur vor
   *automatischer* Löschung durch den Browser, nicht vor „Websitedaten löschen".
2. **Auf iOS ist die 7-Tage-Löschung real**, aber die Domain einer **Homescreen-Web-App ist davon
   ausdrücklich ausgenommen** — die Installation ist damit die wichtigste Einzelmaßnahme.
3. **`navigator.storage.persist()` existiert in Safari (ab 15.2), gewährt aber nichts**: der
   WebKit-Quellcode gibt nur `true` zurück, wenn die Domain schon auf einer Ausnahmeliste steht
   (praktisch: die Standalone-/Homescreen-App-Domain). Es ist ein Statusabruf, kein Antrag.
4. **Größenlimits sind irrelevant** für dieses Datenvolumen — IndexedDB ist die richtige Wahl,
   localStorage (5 MiB, synchron) und SQLite-WASM (COOP/COEP-Header nötig) sind es nicht.
5. **Die einzige echte Absicherung ist ein Export, den der Nutzer regelmäßig macht** — auf iOS
   verlässlich über `<a download>` (ab iOS 13) und/oder die Web Share API (Dateien ab iOS 14),
   Import über `<input type="file">`. Die File System Access API kommt nicht: WebKit hat sie
   offiziell mit „oppose" abgelehnt.

---

## 1. Wie diese Notiz Sicherheit unterscheidet

Damit später niemand eine Spec-Zusage mit einer iOS-Realität verwechselt, ist jede Aussage einer
dieser drei Klassen zugeordnet:

| Klasse | Bedeutung |
| --- | --- |
| **[SPEC]** | In einer Spec normativ festgeschrieben. Sagt nichts darüber, ob iOS es tut. |
| **[iOS-IMPL]** | In WebKit/iOS Safari belegt implementiert (Blog, Quellcode, MDN-Compat-Daten). |
| **[UNSICHER]** | Nicht dokumentiert, nur indirekt belegt, oder widersprüchliche Quellen. Muss auf Gerät getestet werden. |

---

## 2. Speicheroptionen im Vergleich

### 2.1 Überblick

| | Limit (iOS 17+) | sync/async | iOS-Safari-Reife | Eignung hier |
| --- | --- | --- | --- | --- |
| **localStorage** | 5 MiB / Origin | **synchron**, blockiert Main Thread | seit immer, stabil | ✗ zu klein, blockierend, nur Strings |
| **IndexedDB** | ~60 % der Disk (Browser/Homescreen-App) | asynchron | reif, aber historisch bugbelastet | ✓ **Empfehlung** |
| **OPFS** | dieselbe Origin-Quota | async + `SyncAccessHandle` im Worker | ab Safari 15.2 | ○ funktioniert, aber unnötige Komplexität |
| **SQLite-WASM** | via OPFS | synchron im Worker | erst ab Safari 17 mit dem regulären OPFS-VFS | ✗ COOP/COEP-Header, viel Gewicht |

Alle vier landen im **selben Origin-Speichertopf** und werden von **derselben Eviction gemeinsam**
gelöscht — die Wahl der API ändert das Verlustrisiko fast nicht. Das ist der wichtigste Punkt des
ganzen Kapitels.

> „When an origin's data is evicted, all of its data is deleted at once (IndexedDB, Cache API, etc.
> combined) — partial deletion doesn't occur to prevent inconsistency problems."
> — MDN, *Storage quotas and eviction criteria*, zuletzt geändert **2026-01-05**
> <https://developer.mozilla.org/en-US/docs/Web/API/Storage_API/Storage_quotas_and_eviction_criteria>

### 2.2 localStorage

**[SPEC]** Die HTML-Spec nennt **kein** Größenlimit; `setItem()` wirft `QuotaExceededError`, wenn der
Wert nicht gesetzt werden kann. Die Spec erlaubt Browsern ausdrücklich, Daten einfach nach einer Zeit
zu löschen:

> „may, possibly in a manner configured by the user, automatically delete stored data after a period
> of time."
> — HTML Living Standard, §12.3.1 (Privacy), Last Updated **2026-07-20**
> <https://html.spec.whatwg.org/multipage/webstorage.html>

Das heißt: **schon auf Spec-Ebene ist localStorage kein Ort für Daten, die nicht verloren gehen
dürfen.**

**[iOS-IMPL]** Praktisches Limit laut MDN:

> „Web Storage, accessed via `localStorage` and `sessionStorage`, is limited to 10 MiB maximum on all
> browsers" — 5 MiB localStorage + 5 MiB sessionStorage pro Origin, danach `QuotaExceededError`.
> — MDN, *Storage quotas and eviction criteria*, **2026-01-05** (Link s. o.)

Dazu: localStorage ist synchron und damit ein Main-Thread-Blocker, und speichert nur Strings — jede
Änderung erfordert ein komplettes JSON-Serialisieren des Datensatzes. Bei einigen tausend Einträgen
pro Jahr wird 5 MiB zwar wahrscheinlich nicht in wenigen Jahren gesprengt, aber die Reserve ist
klein und der Fehlerfall (`QuotaExceededError` mitten im Speichern) ist genau der Fall, den wir
vermeiden wollen.

**Fazit:** localStorage taugt für Einstellungen/Flags, nicht für die Einträge.

### 2.3 IndexedDB

**[iOS-IMPL]** Quota ab iOS 17 / macOS 14:

> „For a browser app, the origin quota is up to 60% of the total disk space. For other apps, the
> origin quota is up to 15% of the total disk space."
> — WebKit, *Updates to Storage Policy*, Sihui Liu, **2023-08-10**
> <https://webkit.org/blog/14403/updates-to-storage-policy/>

Und für Homescreen-Web-Apps gilt dieselbe Quota wie im Browser, laut derselben Quelle bzw. der
MDN-Zusammenfassung (**2026-01-05**): „Web apps on Home Screen/Dock: Same as browser app (~60%)".

**[iOS-IMPL]** Vorher war es deutlich schlechter — relevant nur noch für alte Geräte:

> „Previously, an origin had a starting storage limit of 1 GB. When exceeding that limit, the
> subsequent storage operation would fail in Home Screen web apps or prompt the user to give
> permission to increase the quota in Safari. Now, the origin quota is calculated based on total
> disk space."
> — WebKit, *WebKit Features in Safari 17.0*, **2023-09-18**
> <https://webkit.org/blog/14445/webkit-features-in-safari-17-0/>

**Reife / Risiko:** IndexedDB ist auf iOS funktional reif, hatte aber wiederholt echte
Datenverlust-Bugs. Der aussagekräftigste dokumentierte Fall:

> Bug 266559 — „Safari periodically erasing LocalStorage and IndexedDB for all websites",
> gemeldet **2023-12-17** von Jeff Johnson, betroffen Safari 17.2–17.3.
> Ursache laut Charlie Wolfe (**2024-01-10**): „When web inspector is opened, there's a possibility
> that the network process will delete storage from several origins, which is clearly incorrect".
> Status **RESOLVED FIXED**, Fix **2024-01-11** (`272951@main`), laut Reporter behoben in Safari 17.4.
> <https://bugs.webkit.org/show_bug.cgi?id=266559>

Das ist kein Argument gegen IndexedDB — es ist ein Argument dafür, dass **kein** Browser-Speicher
ohne Export als sicher gelten darf. Ein Implementierungsfehler kann alles löschen, unabhängig von
Spec und Policy.

**[iOS-IMPL] Randfall Lockdown Mode:** Wenn der Nutzer Apples Lockdown Mode aktiviert, ist IndexedDB
in Safari **deaktiviert**:

> Safari 17.0 im Lockdown Mode: „Disables IndexedDB", „Disables the File API and FileReader API".
> — WebKit, *WebKit Features in Safari 17.0*, **2023-09-18** (Link s. o.);
> Lockdown Mode allgemein: <https://support.apple.com/en-us/105120>

Für eine private App ist das unwahrscheinlich, aber es lohnt ein Feature-Check beim Start statt
eines stillen Crashes. (Websites lassen sich im Lockdown Mode einzeln ausnehmen.)

### 2.4 Origin Private File System (OPFS)

**[SPEC]** OPFS ist Teil des File System Standard (<https://fs.spec.whatwg.org/>) und wird über
`navigator.storage.getDirectory()` betreten. Es ist ein Origin-privates, nicht im Dateisystem des
Nutzers sichtbares Verzeichnis — es hat **nichts** mit „Datei ins Downloads-Verzeichnis schreiben"
zu tun.

**[iOS-IMPL]** Verfügbarkeit laut MDN browser-compat-data (Stand `main`, abgerufen **2026-08-02**,
<https://github.com/mdn/browser-compat-data>):

| Feature | Safari / Safari iOS | Chrome | Firefox |
| --- | --- | --- | --- |
| `StorageManager.getDirectory()` | **15.2** | 86 | 111 |
| `FileSystemFileHandle.createSyncAccessHandle()` | **15.2** | 102 | 111 |
| `FileSystemSyncAccessHandle` (read/write/truncate/…) | **15.2** | 102 | 111 |
| dieselben Methoden in synchroner Variante | **16.4** | 108 | 111 |
| `FileSystemFileHandle.createWritable()` | **26** | 86 | 111 |

`createWritable()` erst in Safari 26 ist bemerkenswert — angekündigt als „File System WritableStream
API, enabling direct writing to files within the user's file system" in
*WebKit Features in Safari 26.0*, **2025-09-15**
(<https://webkit.org/blog/17333/webkit-features-in-safari-26-0/>). Bis dahin musste man auf iOS über
`createSyncAccessHandle()` im Worker gehen.

**Fazit:** OPFS funktioniert auf iOS seit 15.2, liegt aber in derselben Origin-Quota und unter
derselben Eviction wie IndexedDB. Es bringt hier keinen Persistenz-Vorteil, nur zusätzliche
Komplexität (Worker, Serialisierungsformat selbst bauen).

### 2.5 SQLite-WASM

**[Primärquelle sqlite.org]** Die offizielle SQLite-WASM-Doku ist bei der OPFS-Anbindung deutlich:

> „JavaScript's `SharedArrayBuffer` type is required for the OPFS VFS, and that class is only
> available if the web server includes the so-called COOP and COEP response headers."
>
> „This support is only available when `sqlite3.js` is loaded from a Worker thread".
>
> „As of July 2023 the following browsers are known to have the necessary APIs: Chromium-derived
> browsers released since approximately mid-2022; Firefox v111 (March 2023) and later;
> Safari 16.4 (March 2023) and later."
>
> „Safari versions less than version 17 are incompatible with the current OPFS VFS implementation
> because of a bug in the browser's storage handling from sub-workers for which there is no
> workaround."
>
> — sqlite.org, *Persistent Storage Options* (WASM/JS-Doku, Trunk, Bezug auf SQLite 3.53.0)
> <https://sqlite.org/wasm/doc/trunk/persistence.md>

Dieselbe Seite nennt als Safari-taugliche Alternativen den „SharedAccessHandle pool VFS" und WASMFS
ab Safari 16.4.

**Fazit:** Zwei harte Ausschlusskriterien für dieses Projekt — die **COOP/COEP-Header** (bei einer
statisch gehosteten privaten PWA unnötiger Betriebsaufwand, und sie brechen Third-Party-Einbindungen)
und die Datenmenge, die eine relationale Engine schlicht nicht rechtfertigt. Und: SQLite-WASM liegt
ebenfalls in OPFS, also **in derselben Quota und unter derselben Eviction**. Kein Persistenzgewinn.

---

## 3. Eviction: wann löscht der Browser die Daten einer Origin?

### 3.1 Was die Spec sagt

**[SPEC]** Der Storage Standard (Living Standard, Last Updated **2026-03-15**,
<https://storage.spec.whatwg.org/>) kennt zwei Modi pro „storage bucket": `"best-effort"`
(Default) und `"persistent"`.

> „A user agent that comes under storage pressure should clear network state and local storage
> buckets whose mode is `\"best-effort\"`, ideally prioritizing removal in a manner that least
> impacts the user."

> „The storage quota of a storage shelf is an implementation-defined conservative estimate of the
> total amount of bytes it can hold."

Zwei Konsequenzen: Erstens ist **jede** Zahl zur Quota Implementierungssache — es gibt keine
Spec-Garantie über „X MB sind sicher". Zweitens ist Eviction ein *should*, kein *must not* für
persistente Buckets in jeder Lage.

### 3.2 Was iOS Safari tatsächlich tut

**[iOS-IMPL]** Drei Auslöser, laut WebKit selbst:

> „Eviction can happen under a few conditions: when exceeding the overall quota, when the system is
> under storage pressure, or when the site has not been interacted with by the user for some time."
>
> „Origin might be excluded from eviction if it has active page at the time of eviction, or its
> storage is in persistent mode."
>
> — WebKit, *Updates to Storage Policy*, **2023-08-10** (Link s. o.)

Die „overall quota" ist 80 % der Disk für Browser-Apps bzw. 20 % für andere Apps (dieselbe Quelle).
Bei einer App mit wenigen MB ist das praktisch unerreichbar — **Eviction wegen Größe ist hier kein
Risiko**. Das Risiko ist Punkt drei: „has not been interacted with … for some time".

**[iOS-IMPL]** MDN formuliert das als Safari-Spezifikum:

> „Proactive eviction (Safari only): Origins with no user interaction (click/tap) in last 7 days
> have script-created data deleted."
> — MDN, *Storage quotas and eviction criteria*, **2026-01-05** (Link s. o.)

### 3.3 Die 7-Tage-Regel: aktueller Stand

**Ursprung:** eingeführt mit ITP 2.3 und in *Full Third-Party Cookie Blocking and More*
(**2020-03-24**, <https://webkit.org/blog/10218/full-third-party-cookie-blocking-and-more/>) auf alle
skriptschreibbaren Speicher ausgeweitet.

**Aktueller Stand:** Apples eigene, laufend gepflegte Doku-Seite *Tracking Prevention in WebKit*
(<https://webkit.org/tracking-prevention/>, kein Datum auf der Seite ausgewiesen — abgerufen
**2026-08-02**) enthält weiterhin den Abschnitt **„7-Day Cap on All Script-Writeable Storage"**:

> „ITP deletes all cookies created in JavaScript and all other script-writeable storage after 7 days
> of no user interaction with the website."

Betroffene Speicherarten laut derselben Seite: **IndexedDB, LocalStorage, Media keys, SessionStorage,
Service Worker registrations and cache**. „User interaction" definiert die Seite als „a user click,
tap, or keyboard entry on a website".

Die Regel ist also **nicht abgeschafft**. Ich habe die WebKit-Blog-Kategorie „Storage"
(<https://webkit.org/blog/category/storage/>) geprüft: der neueste Beitrag dort ist weiterhin
*Updates to Storage Policy* vom **2023-08-10**. Auch die Release-Notes von Safari 26.0
(**2025-09-15**) enthalten nichts zu Quota, Eviction oder einer Änderung der ITP-Frist.
**Es gibt keine Primärquelle, die eine Abschaffung oder Verlängerung belegt.**

### 3.4 Die entscheidende Ausnahme: Homescreen-Web-Apps

**[iOS-IMPL]** Ebenfalls auf *Tracking Prevention in WebKit*, wörtlich:

> „The first-party domain of home screen web applications is exempt from ITP's 7-day cap on all
> script-writeable storage, i.e. ITP always skips that domain in its website data removal algorithm."

> „the website data of home screen web applications is kept isolated from Safari and thus will not be
> affected by ITP's classification of tracking behavior in Safari."

Bestätigt von John Wilander (WebKit, ITP-Autor) im offenen Bug 209563 am **2021-08-12**:
Homescreen-Web-Apps auf iOS/iPadOS „have a carveout"; später gilt dasselbe für Web Apps im
macOS-Dock. <https://bugs.webkit.org/show_bug.cgi?id=209563>

**Zwei Folgerungen, die man leicht falsch versteht:**

1. Die Homescreen-App und die Site in Safari haben **getrennte** Datenbestände. Wer im Safari-Tab
   Einträge macht und dann die App-Ikone öffnet, sieht sie nicht. Und die Safari-Kopie **wird**
   nach 7 Tagen ohne Interaktion gelöscht. Das ist die realistischste Verlustursache dieses
   Projekts: der Nutzer benutzt versehentlich die Safari-Version.
2. Die Ausnahme gilt für die **Homescreen-App**, nicht für „PWA" im Allgemeinen. Ohne Installation
   auf dem Homescreen gibt es keine Ausnahme.

**[iOS-IMPL] Neuerung in iOS 26:** Seit Safari 26 (**2025-09-15**) braucht es kein Manifest mehr,
damit ein zum Homescreen hinzugefügtes Icon als Web App startet:

> „every site can be a web app on iOS and iPadOS"
> — WebKit, *WebKit Features in Safari 26.0*, **2025-09-15**
> <https://webkit.org/blog/17333/webkit-features-in-safari-26-0/>

Für uns ändert das wenig — wir liefern ohnehin ein Manifest mit `display: standalone`, wie es
*Web Push for Web Apps on iOS and iPadOS* (Brady Eidson, Jen Simmons, **2023-02-16**,
<https://webkit.org/blog/13878/web-push-for-web-apps-on-ios-and-ipados/>) beschreibt: „Web
developers have the option to create a manifest file (with its `display` member set to `standalone`
or `fullscreen`) … that site becomes a Home Screen web app."

### 3.5 Was Eviction nicht verhindert

**[SPEC + iOS-IMPL]** Kein Modus und keine Ausnahme schützt gegen:

- der Nutzer löscht Websitedaten in den Einstellungen (Spec: „without involvement from the origin or
  **user**");
- der Nutzer entfernt das Homescreen-Icon; **[UNSICHER]** — ich habe keine WebKit- oder
  Apple-Primärquelle gefunden, die dokumentiert, ob das die Daten der Web App löscht. Muss als
  „löscht wahrscheinlich" behandelt werden;
- Gerät verloren, kaputt, zurückgesetzt oder neu aufgesetzt (kein iCloud-Backup für Web-App-Storage
  dokumentiert — **[UNSICHER]**);
- Implementierungsfehler wie Bug 266559 (s. 2.3).

---

## 4. `navigator.storage.persist()` — was es verspricht und was es auf iOS tut

### 4.1 [SPEC] Das Versprechen

Storage Standard, Last Updated **2026-03-15** (<https://storage.spec.whatwg.org/>):

> „When granted to an origin, the persistence permission can be used to protect storage from the
> user agent's clearing policies. The user agent cannot clear storage marked as persistent without
> involvement from the origin or user. This makes it particularly useful for resources the user needs
> to have available while offline or resources the user creates locally."

Der Modus wird `"persistent"` nur, wenn die Permission für das „powerful feature"
`"persistent-storage"` erteilt ist. Wird sie widerrufen, fällt der Bucket auf `"best-effort"` zurück.

Wichtig: Der Schutz gilt gegen die **Clearing-Policies des Browsers**, nicht gegen den Nutzer.

### 4.2 [iOS-IMPL] Verfügbarkeit

MDN browser-compat-data (`main`, abgerufen **2026-08-02**):

| | Safari / Safari iOS | Chrome | Firefox |
| --- | --- | --- | --- |
| `StorageManager.persist()` | **15.2** | 55 | 57 |
| `StorageManager.persisted()` | **15.2** | 55 | 57 |

WebKit bestätigt das selbst:

> „To check the storage mode of your origin, you can use `navigator.storage.persisted()`. To request
> the mode be changed to persistent, you can use `navigator.storage.persist()`."
> — WebKit, *WebKit Features in Safari 17.0*, **2023-09-18** (Link s. o.)

MDN zur Reifegrad-Einordnung: „Baseline Widely available (available across browsers since December
2021)", Secure Context erforderlich, **nicht in Web Workers verfügbar**
(<https://developer.mozilla.org/en-US/docs/Web/API/StorageManager/persist>, zuletzt geändert
**2024-07-26**).

### 4.3 [iOS-IMPL] Wie die Erlaubnis erteilt wird — kein Prompt, keine Heuristik

WebKits eigene Formulierung ist vage:

> „An origin can request persistent mode using the Storage API. … WebKit currently grants a request
> based on heuristics like whether the website is opened as a Home Screen Web App."
> — WebKit, *Updates to Storage Policy*, **2023-08-10** (Link s. o.)

Der Quellcode ist präzise. In `NetworkStorageManager` (WebKit `main`, abgerufen **2026-08-02**,
<https://github.com/WebKit/WebKit/blob/main/Source/WebKit/NetworkProcess/storage/NetworkStorageManager.cpp>):

```cpp
bool NetworkStorageManager::persistOrigin(const WebCore::ClientOrigin& origin)
{
    if (!m_domainsExemptFromEviction->contains(origin.clientRegistrableDomain())) {
        auto persistedFile = persistedFilePath(origin);
        if (!persistedFile.isEmpty())
            FileSystem::deleteFile(persistedFile);
        return false;
    }
    return !!FileSystem::overwriteEntireFile(persistedFilePath(origin), std::span<uint8_t> { });
}
```

Und die Ausnahmeliste, in `ResourceLoadStatisticsStore`
(<https://github.com/WebKit/WebKit/blob/main/Source/WebKit/NetworkProcess/Classifier/ResourceLoadStatisticsStore.cpp>):

```cpp
HashSet<RegistrableDomain> ResourceLoadStatisticsStore::domainsExemptFromWebsiteDataDeletion() const
{
    auto result = m_appBoundDomains.unionWith(m_managedDomains);
    result = result.unionWith(m_persistedDomains);
    if (!m_standaloneApplicationDomain.isEmpty())
        result.add(m_standaloneApplicationDomain);
    return result;
}
```

Daraus folgt für iOS Safari, belegt am Code:

- **`persist()` ist kein Antrag, sondern ein Statusabruf.** Es gewährt nichts. Es gibt `true` zurück,
  wenn die Registrable Domain schon in einer der vier Mengen liegt, sonst `false` — und löscht dann
  sogar die Persistenz-Markierung.
- **Es gibt keinen Prompt und keine Engagement-Heuristik** (kein Bookmark-, Notification- oder
  Nutzungszähler-Signal wie in Chrome).
- Die einzige Menge, die eine normale Web-App erreichen kann, ist **`m_standaloneApplicationDomain`**
  — die Domain der Standalone-/Homescreen-Web-App. `m_persistedDomains` stammt aus
  `WebsiteDataStore::setPersistedSiteURLs()`, einer Embedder-API für native Apps, und ist aus
  Webinhalt nicht erreichbar. `m_appBoundDomains`/`m_managedDomains` sind App-Bound-Domains und
  MDM-verwaltete Domains.
- `persist()` liefert außerdem immer `false`, wenn `origin.topOrigin != origin.clientOrigin`, also in
  Cross-Origin-Iframes.

**Praktische Übersetzung:** In der Homescreen-App gibt `persist()` `true` — aber nicht *weil* wir
gefragt haben, sondern weil die Installation die Persistenz ohnehin schon bewirkt hat. Im
Safari-Tab gibt es `false`, und dagegen kann die App nichts tun. `persisted()` ist damit ein
**brauchbares Diagnosesignal**: „läuft diese Instanz als installierte App mit Eviction-Schutz?"

### 4.4 Der offene Bug, der die Grenze zeigt

Bug 209563 „Support longterm persistent storage (re: default ITP 7 rolling days of browser use
expiry)", gemeldet **2020-03-25**, Status **NEW / ungelöst** (Stand **2026-08-02**), Severity Major.
<https://bugs.webkit.org/show_bug.cgi?id=209563>

- John Wilander, **2020-03-25**: „I'm trying to see if there's a way to allow websites to store
  things long term while still protecting the user from cross-site tracking."
- Kommentar vom **2023-10-27**: Safari implementiere `StorageManager.persist()`, aber „ITP still
  blows away the site's data after 7 days".

Sechs Jahre offen. Das ist die belastbarste Aussage über den Zustand: **auf iOS gibt es außerhalb
der Homescreen-Installation keinen Weg, Daten dauerhaft zu schützen.**

### 4.5 Vergleich: andere Browser

| Browser | Wie die Persistenz-Permission erteilt wird |
| --- | --- |
| **Chrome / Chromium** | automatisch nach Signalen, **kein Prompt**: „How high is the level of site engagement? / Has the site been installed or bookmarked? / Has the site been granted permission to show notifications?" — web.dev, *Persistent storage*, Pete LePage, zuletzt aktualisiert **2020-05-12**, <https://web.dev/articles/persistent-storage> |
| **Firefox** | Prompt: „Firefox delegates the permission request to the user. When persistent storage is requested, it prompts the user with a UI popup." — dieselbe Quelle, **2020-05-12**; bestätigt von MDN **2026-01-05** |
| **Safari / iOS** | automatisch, kein Prompt — MDN **2026-01-05**; faktisch nur über Homescreen-Installation, s. 4.3 |

---

## 5. `navigator.storage.estimate()` — taugt es für eine Warnung?

**[SPEC]** `estimate()` liefert ein `StorageEstimate` mit `usage` und `quota` als **approximate**
Werte (Storage Standard, **2026-03-15**). Eine explizite Spec-Notiz über Padding oder
Fingerprinting-Schutz der Zahlen habe ich im `estimate()`-Abschnitt **nicht** gefunden — die
Unschärfe steckt in der Definition der Quota selbst: „an implementation-defined conservative
estimate".

**[iOS-IMPL]** Verfügbarkeit — und das ist der Haken:

| | Safari / Safari iOS | Chrome | Firefox |
| --- | --- | --- | --- |
| `StorageManager.estimate()` | **17** | 61 | 57 |

(MDN browser-compat-data, `main`, abgerufen **2026-08-02**.) Also **erst ab iOS 17** — deutlich
später als `persist()` (15.2). WebKit bestätigt: „Starting in Safari 17.0, and in WebKit apps for
iOS 17, iPadOS 17 and macOS Sonoma, the Storage API is fully supported. … You can use
`StorageManager.estimate()` to get estimated usage and quota values per origin."
(*Updates to Storage Policy*, **2023-08-10**; *WebKit Features in Safari 17.0*, **2023-09-18**.)

`usageDetails` (Aufschlüsselung pro API) ist Chromium-only.

**Bewertung für unseren Fall:** `estimate()` ist **nicht nützlich für eine Restkapazitäts-Warnung**.
Die Quota ist ein Prozentsatz der Festplatte, also typischerweise mehrere GB, während unsere Daten
im MB-Bereich liegen — die Anzeige „0,01 % genutzt" beruhigt über das falsche Risiko. Das reale
Risiko ist **Eviction/Löschung, nicht Platzmangel**. Und die Zahl sagt über Eviction gar nichts.

Sinnvoll ist `estimate()` allenfalls als Entwickler-Diagnose auf einem Debug-Screen (zusammen mit
`persisted()`), nicht als Nutzer-Warnung.

---

## 6. Export / Import auf iOS Safari

Das ist der Teil, der über den Datenverlust wirklich entscheidet — also der Teil, der auf dem
Zielgerät getestet werden muss.

### 6.1 File System Access API — kommt nicht

**[iOS-IMPL, definitiv negativ]** WebKits offizielle Standards-Position zu *File System Access*
(also `showSaveFilePicker()` / `showOpenFilePicker()` auf dem echten Dateisystem) ist **„oppose"**:

> „Colleagues and I have discussed this and don't see a way to grant write access to the end user's
> local file system in a way that safeguards the end user's interests. Quite in line with the
> conclusion Mozilla reached… We do think there might be ways that `<input type=file>`, drag & drop,
> and https://wicg.github.io/entries-api/ could be integrated better with
> https://fs.spec.whatwg.org/. Allowing usage of the new APIs for read access makes sense."
> — Anne van Kesteren, WebKit standards-positions Issue #28, **2023-02-08**; als „position: oppose"
> gelabelt und von Ted O'Connor am **2023-03-23** geschlossen
> <https://github.com/WebKit/standards-positions/issues/28> ·
> Übersicht: <https://webkit.org/standards-positions/>

caniuse (Nutzungsdaten Juni 2026, abgerufen **2026-08-02**,
<https://caniuse.com/native-filesystem-api>): globale Unterstützung ~28,6 %; Safari Desktop **nicht
unterstützt** in allen Versionen, Safari iOS **nicht unterstützt** von 3.2 bis 26.5.

**Konsequenz:** Kein „Datei am gewohnten Ort überschreiben"-Export auf iOS. Nicht jetzt und nach
Lage der Quellen auch nicht später. Wer das trotzdem baut, baut ein Desktop-Chromium-Feature.

### 6.2 Blob-URL + `<a download>` — die tragende Säule

**[iOS-IMPL]** MDN browser-compat-data (`main`, **2026-08-02**) für `html/elements/a/download`:

| Safari | **Safari iOS** | Chrome | Firefox |
| --- | --- | --- | --- |
| 10.1 | **13** (explizit gesetzt, nicht von Desktop gespiegelt) | 14 | 20 |

Der explizite iOS-Eintrag ab 13 deckt sich mit dem Download-Manager, den Safari auf iOS 13 bekam,
und mit WebKit-Bug 167341 „[iOS] Add support for the download attribute"
(<https://bugs.webkit.org/show_bug.cgi?id=167341>), wo WebKit-Mitarbeiter auf „added in iOS 13.0"
verweisen.

**[UNSICHER] Standalone-Modus:** Ob der Download-Flow in einer Homescreen-Web-App
(`display: standalone`) genauso funktioniert wie im Safari-Tab, ist **nicht dokumentiert**. Es gibt
Bugs zu Blob-Downloads in verwandten Sonderkontexten — z. B. Bug 197441 „Blob downloads not working
on pinned pages" (gemeldet **2019-04-30**, macOS, Status RESOLVED **INVALID**, Ursache laut
Kommentaren tatsächlich das Anpinnen des Tabs; <https://bugs.webkit.org/show_bug.cgi?id=197441>) und
Bug 216918 zu `blob:`-URLs im `download`-Attribut in WKWebView
(<https://bugs.webkit.org/show_bug.cgi?id=216918>). Keiner davon belegt einen Defekt in iOS-
Homescreen-Web-Apps. **Muss auf dem Zielgerät verifiziert werden**, und zwar in der installierten
App, nicht nur im Tab.

### 6.3 Web Share API mit Dateien — der iOS-freundliche Weg

**[iOS-IMPL]** MDN browser-compat-data (`main`, **2026-08-02**):

| | Safari / Safari iOS | Chrome | Firefox |
| --- | --- | --- | --- |
| `navigator.share()` | 12.1 | 128 (vorher 89, nur ChromeOS/Windows) | 71 (hinter Flag) |
| `share()` mit `files` | **14** | 89 | **nicht unterstützt** |
| `navigator.canShare()` | 14 | 128 | 96 (hinter Flag) |
| `canShare()` mit `files` | **14** | 89 | nicht unterstützt |

**[SPEC]** Zwei Einschränkungen, die den Code bestimmen (MDN, *Navigator: share() method*, zuletzt
geändert **2026-07-16**, <https://developer.mozilla.org/en-US/docs/Web/API/Navigator/share>):

> „This method requires that the current document have the web-share Permissions Policy and
> **transient activation**. (It must be triggered off a UI event like a button click and cannot be
> launched at arbitrary points by a script.)"

und:

> „However, you should always test with `navigator.canShare()` if sharing would succeed."

**Wichtig für das Exportformat:** MDNs Liste der „usually shareable" Dateitypen enthält `.txt`,
`.csv`, `.html`, `.css` und `.pdf` — **`.json` / `application/json` ist nicht darin**. Wer per Web
Share exportiert, sollte also `text/plain` (`.txt`) oder `.csv` als MIME-Typ/Endung wählen, oder
vorher `canShare({ files })` prüfen und bei `false` auf `<a download>` zurückfallen.

Der Vorteil der Web Share API auf iOS: der Nutzer landet im nativen Share-Sheet und kann direkt
„In Dateien speichern", nach iCloud Drive, in eine Mail oder eine Notiz — der natürliche
iOS-Backup-Weg.

### 6.4 `<input type="file">` — der Import

**[iOS-IMPL]** `<input type="file">` ist auf iOS seit langem verfügbar und öffnet den nativen
Picker, aus dem auch die Files-App (iCloud Drive, „Auf meinem iPhone") erreichbar ist.

**[UNSICHER]** Das `accept`-Attribut ist auf iOS historisch eigenwillig — bei ungewöhnlichen
MIME-Typen/Endungen kann der Picker Dateien ausgrauen. Ich habe **keine** WebKit-Primärquelle
gefunden, die iOS-spezifisches `accept`-Verhalten normativ dokumentiert. Praktische Konsequenz:
**`accept` weglassen oder sehr großzügig setzen** und den Dateiinhalt im Code validieren, statt sich
auf den Picker zu verlassen. Auf Gerät testen.

Zum Lesen selbst: `File`/`FileReader` bzw. `File.text()` — Standard, unproblematisch. Achtung nur auf
den Lockdown-Mode-Fall (2.3), der die File API deaktiviert.

### 6.5 Was das für den Export-Mechanismus heißt

| Weg | iOS Safari | iOS Homescreen-App | Empfehlung |
| --- | --- | --- | --- |
| File System Access API | nein | nein | nicht bauen |
| `<a download>` + Blob-URL | ab iOS 13 | **[UNSICHER]**, testen | primär, mit Test |
| Web Share API + `files` | ab iOS 14 | **[UNSICHER]**, testen | parallel anbieten, `canShare()` prüfen |
| `<input type="file">` | ja | wahrscheinlich ja | Import |

Zwei Wege parallel anbieten und mit `canShare()` / try-catch degradieren ist hier keine
Über-Ingenieurskunst, sondern die einzige Antwort auf zwei nicht dokumentierte Verhaltensweisen.

---

## 7. Empfohlene Praxis der Primärquellen für „Daten, die man nicht verlieren darf"

Die Quellenlage ist hier dünner als erhofft — es gibt keine große Herstellerempfehlung „so sichert
man lokale PWA-Daten ab". Was es gibt:

- **Storage Standard**, **2026-03-15**: Persistenz ist genau für diesen Fall gedacht — „particularly
  useful for … resources the user creates locally" — und schützt explizit nur vor den
  Clearing-Policies des Browsers, nicht vor dem Nutzer. Die Spec verspricht also bewusst *nicht*,
  dass Daten nicht verschwinden können.
- **MDN**, *Storage quotas and eviction criteria*, **2026-01-05**: benennt best-effort als Default,
  Eviction nach LRU, Löschung immer der **kompletten** Origin-Daten, und Safaris proaktive
  7-Tage-Eviction als Sonderfall. Wer das liest, kann Browser-Speicher nicht als Archiv verstehen.
- **web.dev**, *Persistent storage*, **2020-05-12**: `persist()` als Best-Effort-Maßnahme, gewährt
  nach Signalen, ohne Garantie.
- **WebKit**, *Updates to Storage Policy*, **2023-08-10**: nennt als Schutz nur „active page" und
  „persistent mode" — und für persistent mode nur die Homescreen-Heuristik.
- **WebKit Bug 209563**, offen seit **2020-03-25**: die Frage „wie speichere ich langfristig auf
  iOS?" ist von WebKit selbst als ungelöst markiert.

Es gibt **keine** Primärquelle, die Browser-Speicher allein als ausreichend für unverzichtbare
Nutzerdaten bezeichnet. Die einhellige Linie ist: **best-effort ist der Normalfall, Persistenz ist
eine Bitte, und die einzige Garantie ist eine Kopie außerhalb der Origin.**

---

## 8. Bewertung des Datenverlust-Risikos

Datenmenge (wenige MB) und Quota (Prozente einer Festplatte) sind so weit auseinander, dass
Größenlimits kein Risiko sind. Das Risiko liegt vollständig in Löschung.

| Szenario | Wahrscheinlichkeit | Schaden | Schutz durch Homescreen-Installation? | Schutz durch Export? |
| --- | --- | --- | --- | --- |
| ITP-7-Tage-Löschung, App **nur** im Safari-Tab genutzt | **hoch** | total | — (nicht installiert) | ja |
| Nutzer verwendet versehentlich die Safari-Version parallel zur App | **mittel–hoch** | Teilverlust + Verwirrung | nein (getrennte Datenbestände!) | ja |
| Eviction wegen Speicherdruck / Overall-Quota | niedrig | total | ja (persistent mode) | ja |
| Nutzer löscht Websitedaten in den iOS-Einstellungen | niedrig–mittel | total | **nein** | ja |
| Homescreen-Icon entfernt/neu installiert | mittel | total **[UNSICHER]** | **nein** | ja |
| Gerätewechsel, Reset, Verlust, Defekt | über Jahre: **hoch** | total | **nein** | ja |
| WebKit-Implementierungsbug (vgl. 266559) | niedrig, aber real belegt | total | nein | ja |
| Lockdown Mode aktiviert | sehr niedrig | App unbrauchbar | nein | teilweise |

**Gesamteinschätzung:** Ohne Export ist der Verlust über einen Zeithorizont von mehreren Jahren
**wahrscheinlich, nicht bloß möglich** — allein wegen Gerätewechsel. Mit Homescreen-Installation
sinkt das Risiko aus Browser-Automatik heraus stark, aber alle nutzer- und geräteseitigen Ursachen
bleiben vollständig unberührt. **Die Installation adressiert die häufigste Ursache, der Export
adressiert alle.**

---

## 9. Empfehlung

### 9.1 Speicher

**IndexedDB als einziger Datenspeicher für Einträge und Lebensmittel.** Begründung: asynchron,
strukturierte Objekte ohne eigene Serialisierung, Quota um Größenordnungen über dem Bedarf, überall
verfügbar, kein Build- oder Header-Aufwand. localStorage nur für kleine UI-Einstellungen (und
bewusst als „darf verloren gehen" behandelt). OPFS und SQLite-WASM bringen keinen Persistenzvorteil
— sie liegen in derselben Quota und unter derselben Eviction — kosten aber Komplexität, und
SQLite-WASM zusätzlich COOP/COEP-Header.

### 9.2 Absicherung, in dieser Reihenfolge

1. **Installation auf dem Homescreen zur Voraussetzung machen, nicht zur Option.** Sie ist der
   einzige Mechanismus, der auf iOS die ITP-7-Tage-Löschung ausschaltet und `persist()` auf `true`
   bringt. Ein Manifest mit `display: standalone` ausliefern und im Safari-Tab (erkennbar über
   `window.matchMedia('(display-mode: standalone)')`) einen deutlichen Hinweis zeigen: „Zum
   Homescreen hinzufügen — sonst löscht iOS deine Daten nach 7 Tagen ohne Nutzung."
2. **`navigator.storage.persist()` beim Start aufrufen** — kostenlos, auf Chromium/Firefox echter
   Gewinn, auf iOS zumindest die Markierung, die die Eviction überspringt. Ergebnis von
   `persisted()` **im UI sichtbar machen**, nicht verstecken: es ist der einzige verfügbare
   Indikator für „diese Instanz ist geschützt".
3. **Manuellen Export bauen, der in zwei Klicks erreichbar ist** — vollständiges JSON aller Daten,
   über `<a download>` **und** Web Share API (`canShare({files})` prüfen, `.txt`/`.csv`-Endung wenn
   JSON abgelehnt wird). Ohne diesen Export ist alles andere Kosmetik.
4. **Nutzer aktiv zum Export drängen.** Datum des letzten Exports lokal speichern und nach z. B.
   14 Tagen bzw. n neuen Einträgen einen nicht-ignorierbaren Banner zeigen. Ein Export, den niemand
   macht, schützt nichts.
5. **Import symmetrisch bauen** (`<input type="file">`, `accept` großzügig, Inhalt validieren) und
   **einmal echt durchspielen**: Daten anlegen → exportieren → App löschen → neu installieren →
   importieren. Ein nie getesteter Import ist kein Backup.
6. **Schreibfehler nicht schlucken.** `QuotaExceededError` und jeden IndexedDB-Fehler sichtbar
   melden statt still zu verwerfen — sonst merkt der Nutzer den Verlust erst, wenn er alt ist.

### 9.3 Was nicht zu bauen ist

- Keine File System Access API (WebKit: „oppose", **2023-02-08**).
- Keine Restkapazitäts-Anzeige aus `estimate()` — sie beruhigt über das falsche Risiko (Kap. 5).
- Kein SQLite-WASM/OPFS für dieses Datenvolumen.

### 9.4 Offene Punkte, die nur ein Gerätetest klärt

- Funktioniert `<a download>` mit Blob-URL in der installierten Homescreen-App? (Kap. 6.2)
- Akzeptiert das iOS-Share-Sheet unsere Exportdatei — und mit welcher Endung/MIME? (Kap. 6.3)
- Verhält sich `<input type="file">` mit/ohne `accept` in der Standalone-App wie erwartet? (Kap. 6.4)
- Überlebt der Datenbestand das Entfernen und Neu-Hinzufügen des Homescreen-Icons? (Kap. 3.5)

Diese vier sind für die Persistenz-Entscheidung nicht blockierend — IndexedDB steht fest — aber sie
sind blockierend für die Aussage „die Daten sind gesichert".

---

## 10. Quellenverzeichnis

**Specs**
- WHATWG Storage Standard, Last Updated 2026-03-15 — <https://storage.spec.whatwg.org/>
- WHATWG HTML Standard, Web Storage, Last Updated 2026-07-20 — <https://html.spec.whatwg.org/multipage/webstorage.html>
- WHATWG File System Standard — <https://fs.spec.whatwg.org/>

**WebKit / Apple**
- *Updates to Storage Policy*, Sihui Liu, 2023-08-10 — <https://webkit.org/blog/14403/updates-to-storage-policy/>
- *WebKit Features in Safari 17.0*, 2023-09-18 — <https://webkit.org/blog/14445/webkit-features-in-safari-17-0/>
- *WebKit Features in Safari 26.0*, 2025-09-15 — <https://webkit.org/blog/17333/webkit-features-in-safari-26-0/>
- *Web Push for Web Apps on iOS and iPadOS*, Brady Eidson & Jen Simmons, 2023-02-16 — <https://webkit.org/blog/13878/web-push-for-web-apps-on-ios-and-ipados/>
- *Full Third-Party Cookie Blocking and More*, John Wilander, 2020-03-24 — <https://webkit.org/blog/10218/full-third-party-cookie-blocking-and-more/>
- *Tracking Prevention in WebKit* (laufend gepflegt, kein Datum ausgewiesen; abgerufen 2026-08-02) — <https://webkit.org/tracking-prevention/>
- WebKit Blog, Kategorie Storage (neuester Beitrag: 2023-08-10) — <https://webkit.org/blog/category/storage/>
- WebKit standards-positions: *File System Access* = oppose, 2023-02-08 / 2023-03-23 — <https://github.com/WebKit/standards-positions/issues/28>, Übersicht <https://webkit.org/standards-positions/>
- Apple Support, *About Lockdown Mode* — <https://support.apple.com/en-us/105120>

**WebKit-Quellcode (Branch `main`, abgerufen 2026-08-02)**
- `NetworkStorageManager.cpp` — <https://github.com/WebKit/WebKit/blob/main/Source/WebKit/NetworkProcess/storage/NetworkStorageManager.cpp>
- `ResourceLoadStatisticsStore.cpp` — <https://github.com/WebKit/WebKit/blob/main/Source/WebKit/NetworkProcess/Classifier/ResourceLoadStatisticsStore.cpp>
- `WebsiteDataStore.{h,cpp}` — <https://github.com/WebKit/WebKit/blob/main/Source/WebKit/UIProcess/WebsiteData/WebsiteDataStore.cpp>

**WebKit Bugzilla**
- 209563 *Support longterm persistent storage*, 2020-03-25, Status NEW — <https://bugs.webkit.org/show_bug.cgi?id=209563>
- 266559 *Safari periodically erasing LocalStorage and IndexedDB for all websites*, 2023-12-17, RESOLVED FIXED 2024-01-11 — <https://bugs.webkit.org/show_bug.cgi?id=266559>
- 167341 *[iOS] Add support for the download attribute* — <https://bugs.webkit.org/show_bug.cgi?id=167341>
- 197441 *Blob downloads not working on pinned pages*, 2019-04-30, RESOLVED INVALID — <https://bugs.webkit.org/show_bug.cgi?id=197441>
- 216918 *WKWebView does not support `blob:` URLs as `href` value in anchors with `download` attribute* — <https://bugs.webkit.org/show_bug.cgi?id=216918>

**MDN**
- *Storage quotas and eviction criteria*, zuletzt geändert 2026-01-05 — <https://developer.mozilla.org/en-US/docs/Web/API/Storage_API/Storage_quotas_and_eviction_criteria>
- *StorageManager.persist()*, zuletzt geändert 2024-07-26 — <https://developer.mozilla.org/en-US/docs/Web/API/StorageManager/persist>
- *Navigator: share() method*, zuletzt geändert 2026-07-16 — <https://developer.mozilla.org/en-US/docs/Web/API/Navigator/share>
- browser-compat-data, Branch `main`, abgerufen 2026-08-02 (`api/StorageManager.json`, `api/FileSystemFileHandle.json`, `api/FileSystemSyncAccessHandle.json`, `api/Navigator.json`, `html/elements/a.json`) — <https://github.com/mdn/browser-compat-data>

**Weitere**
- sqlite.org, *Persistent Storage Options* (WASM/JS, Trunk) — <https://sqlite.org/wasm/doc/trunk/persistence.md>
- web.dev, *Persistent storage*, Pete LePage, zuletzt aktualisiert 2020-05-12 — <https://web.dev/articles/persistent-storage>
- caniuse, *File System Access API* (Nutzungsdaten Juni 2026) — <https://caniuse.com/native-filesystem-api>
