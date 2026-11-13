# Poveži svoje telefone: jedan Meridian, više telefona

*English: [connect-phones.md](connect-phones.md)*

## Zašto povezati telefone

Stari telefon u ladici i dalje ima procesor, memoriju i bateriju. Meridian mu može dati posao. Na jednom telefonu radi Chat, gdje razgovaraš. Na drugom radi Parallel sa svojim modelom, za buildove i duži rad. Treći s NullCloudom čuva i čita tvoje stranice i datoteke. Svaki telefon radi ono u čemu je dobar, a telefon u ruci ostaje rasterećen.

Radi bilo koji telefon: S20, S24 FE, Xiaomi ili telefon koji si prestao koristiti prošle godine. Marka i model nisu važni. Ime koje upišeš je samo oznaka za tebe. **Ti** odlučuješ koji telefon radi što.

Isto vrijedi i za tvrtku s policom telefona. Popis u Meridianu je klaster: telefoni koje dodaš su telefoni koji sudjeluju.

## Što ti treba

- **Meridian Chat** na telefonu koji će biti **glavni**, s **povezanim Termuxom** (otvori Termux jednom iz Chata).
- **Fabric daemon** (`meridian_fabric`, iz Meridian cluster paketa) koji radi u Termuxu na glavnom telefonu. On čita tvoj popis telefona, provjerava svaki telefon svake 2 sekunde i uključuje ili isključuje klaster.
- Svi ostali telefoni na **istoj mreži** kao glavni (Wi-Fi ili hotspot), uz njihovu **IPv4 adresu** (npr. `192.168.1.20`) i **port** na kojem sluša njihov Meridian node servis.
- Meridian Core nije obavezan za sam klaster. Ipak, na svakom telefonu Core je ono što aplikacijama daje sistemski pristup i zajedničke podatke.

Prozor Klaster čita i piše datoteke u Termuxu telefona na kojem ga otvoriš. Koristi ga na glavnom telefonu ili na telefonu koji dijeli Termux home glavnog.

## Korak po korak

1. Otvori **Meridian Chat** na glavnom telefonu i dodirni **Klaster** u zaglavlju (izbornik ima i stavku **Cluster**).
2. Dodirni **Telefoni**, zatim **Dodaj telefon**.
3. Upiši:
   - **Ime**: što god želiš ("Kuhinja", "S20", "Telefon 2").
   - **IPv4 adresu**: adresu telefona na tvojoj mreži. Fabric provjerava samo IPv4 adrese, ne imena poput `mojtelefon.local`.
   - **Port**: port na kojem sluša node servis tog telefona (obrazac kreće s 9001; promijeni ga ako tvoj node koristi drugi).
   - **Ulogu** (neobavezno, slobodan tekst): npr. `chat`, `parallel`, `data` ili `gaming`, ili bilo koju riječ koja tebi nešto znači.
   - **Suite aplikacije na tom telefonu**: označi Meridian aplikacije instalirane na njemu (Core, Chat, Gaming, Parallel, NullCloud).
4. Dodirni **Spremi**. Ponovi za svaki telefon. Dodaj i glavni telefon, s njegovom adresom.
5. **Odaberi glavni.** Prvi dodani telefon je u početku glavni. Za promjenu dodirni **Postavi kao glavni** na telefonu na kojem radi fabric. Glavni je točno jedan telefon.
6. Vrati se **Natrag** i dodirni **Uključi**.

Meridian sprema popis u dvije datoteke u Termuxu glavnog telefona:
- `~/.meridian/nodes.json`: cijeli popis (imena, uloge, aplikacije, koji je glavni).
- `~/.meridian/nodes.txt`: jedan redak `id adresa port` po telefonu. Ovu datoteku čita fabric i ponovo je čita unutar 2 sekunde.

Svaki telefon dobije kratku internu oznaku iz imena (`Kuhinja Š` postaje `kuhinja-s`, a drugi telefon s istim imenom dobije `-2`). Kad kasnije promijeniš ime, oznaka ostaje ista, pa stanje fabrica i dalje odgovara.

Ako već imaš ručno napisan `nodes.txt`, a nemaš `nodes.json`, prozor ga uveze. Neispravni redci se izostave i prozor kaže koliko ih je. Glavni telefon se ne pogađa, pa ga odaberi prije uključivanja.

## Kako rade uloge

Uloga je tvoja uputa, a ne svojstvo telefona. Pod **Tko radi što** prozor pokazuje koji bi telefon preuzeo koju vrstu posla:

- Prvo dolazi telefon čija **uloga** odgovara poslu (`data` znači i NullCloud).
- Zatim telefon koji ima označenu odgovarajuću aplikaciju.
- Telefon koji **ne radi** se preskače.
- Ako nijedan telefon s popisa ne može preuzeti posao, odgovor je **ovaj telefon** kad je aplikacija instalirana ovdje, a inače **nitko**.

U Chatu upiši `family: cluster` (ili `obitelj: klaster`) da vidiš isti plan kao tekst.

**Iskreno stanje:** ovo usmjeravanje je podešeno i prikazano, ali Chat **još ne šalje poslove** drugim telefonima. Prijenos između telefona je sljedeći dio. Danas klaster daje popis, glavni telefon, prekidač, živi prikaz koji telefoni odgovaraju i plan usmjeravanja.

## Kako Chat koristi aplikacije na jednom telefonu

Chat provjerava koje su od pet Meridian aplikacija instalirane na ovom telefonu svaki put kad mu to treba. Ne pretpostavlja da su sve tu. Isti popis daje svom modelu, pa model nudi samo aplikacije koje stvarno imaš.

| Upiši u Chat | Što se dogodi |
| --- | --- |
| `family: apps`, `obitelj: aplikacije` ili "koje aplikacije su instalirane?" | Pokaže koje su od pet aplikacija na ovom telefonu |
| `family: commands` | Pokaže sve naredbe koje Chat zna i zašto neka sada nije spremna |
| `family: cluster` | Popis telefona u klasteru, koji rade i tko bi preuzeo koji posao |
| `core: status` | Je li Core instaliran, dijeli li podatke i radi li njegov pomoćnik |
| `gaming: list` | Gamingove naredbe (Gaming ih objavljuje kroz Core) |
| `gaming: <naredba> <opcija>` | Pokreće tu Gaming naredbu kroz Core i pokaže rezultat |
| `nullcloud: <radnja> <url>` | Ostavlja zadatak u NullCloudovom inboxu ili otvara NullCloud. Rezultat ostaje u NullCloudu. |
| `parallel: …` | Još nije dostupno: Parallel ne objavljuje naredbe. Chat to kaže i ništa ne pokreće. Parallel i dalje možeš otvoriti gumbom Otvori ili iz izbornika aplikacija. |

Kad model predloži naredbu, ispod odgovora se pojavi gumb **Pokreni**. Ništa se ne pokreće dok ga ne dodirneš i potvrdiš. Kad te model uputi na drugu aplikaciju, gumb **Otvori** dobiješ samo ako je ta aplikacija instalirana. Inače Chat kaže da nije instalirana.

## Ako nešto nedostaje ili je isključeno

| Situacija | Što vidiš | Što napraviti |
| --- | --- | --- |
| Popis telefona je prazan | "Ništa nije uključeno: popis telefona je prazan." Ništa se ne zapisuje. | Dodaj telefone pod **Telefoni** |
| Glavni nije odabran | "Ništa nije uključeno: glavni telefon nije odabran." | Dodirni **Postavi kao glavni** na telefonu na kojem radi fabric |
| Telefon je krivo upisan (adresa, port, duplikat) | Razlog, uz taj telefon | Uredi ga. Uključivanje je odbijeno dok popis nije ispravan. |
| Fabric ne radi | "Ništa nije uključeno: fabric ne odgovara." Ako je ostala stara datoteka stanja, piše koliko je stara. | Pokreni `meridian_fabric` u Termuxu na glavnom pa ponovo Uključi |
| Telefon je ugašen ili izvan dometa | Klaster javlja "neki telefon ne odgovara" i navodi koji. Njegovi poslovi idu sljedećem prikladnom telefonu ili ovom telefonu. | Vrati ga. Fabric ga vidi pri sljedećoj provjeri. |
| Isključivanje dok fabric ne odgovara | "ISKLJUČI je spremljen … primijenit će ga kad se pokrene." | Ništa više. Isključenje vrijedi čim se fabric pokrene. |
| Termux nije povezan | "Termux nije povezan." | Otvori Termux jednom iz Chata |
| Aplikacija nije instalirana | Chat to jasno kaže i ništa ne pokreće | Instaliraj je ili nastavi bez nje |
| Core nedostaje ili mu pomoćnik ne radi | Chat objasni da Gaming naredbe trebaju Core | Instaliraj ili otvori Meridian Core i spoji ga |
| Core ne odgovori na naredbu | Nakon 60 sekundi: "Meridian Core nije odgovorio…" | Otvori Core i pokušaj ponovo |

U svim ovim slučajevima Chat i ostale aplikacije na ovom telefonu rade dalje. Prekidač klastera ne dira tvoje razgovore, modele ni postavke.

## Sigurnost, jednostavno rečeno

- **Ti potvrđuješ promjene.** Sve što mijenja sustav (Gaming naredba kroz Core, Termux naredba) pokreće se tek kad je sam pošalješ ili dodirneš **Pokreni** i potvrdiš.
- **Ključevi ostaju gdje jesu.** API ključevi iz **Online modeli** spremaju se u Termux glavnog telefona (`~/.meridian/keys.env`), a ovaj ih prozor nikad ne šalje drugim telefonima.
- **Popis ne radi iznenađenja.** Uključivanje je odbijeno kad je popis prazan ili neispravan, kad glavni nije odabran ili kad fabric ne odgovara. Telefon koji ispadne prikazuje se kao neaktivan i ne zaustavlja ostale.
- **Provjera telefona je lagana.** Fabric samo provjerava prima li port telefona vezu. "Radi" znači dostupan, a ne "sve na tom telefonu radi".

## Puno telefona (10, 50 …)

Dizajn je isti za 3 ili 50 telefona: telefoni s popisa su klaster. Prozor prima do 64 telefona. Fabric provjerava telefone jedan za drugim i čeka do 0,3 sekunde na svaki telefon koji ne odgovara. Kad je istodobno ugašeno puno telefona, cijeli krug provjera traje duže (npr. oko 15 sekundi uz 50 ugašenih). Odgovor na Uključi/Isključi i otkucaj (heartbeat) to ne usporava.

Mreža od 50 stvarnih telefona **nije testirana**. Kreni s dva ili tri telefona pa dodaj još.

## Što je provjereno, a što još treba na stvarnim telefonima

Provjereno na stolnom računalu (Chromium u veličini telefona, sa zamjenama za mostove telefona i simuliranim fabricom):
- `tests/familytest.js`: Chat s 1, 3 i 5 instaliranih aplikacija, bez Corea, s Core pomoćnikom koji ne radi, s Core pozivom koji nikad ne odgovori, Parallel koji se ne može voditi, gumbi Pokreni koji čekaju potvrdu, gumbi Otvori samo za instalirane aplikacije.
- `tests/clustertest.js`: dodavanje, uređivanje i brisanje telefona, odabir glavnog, hrvatska imena, odbijene krive adrese i portovi, odbijeno uključivanje uz prazan popis, bez glavnog, s fabricom koji ne radi ili je zastario, ili s nepovezanim Termuxom, telefon koji ne radi, plan usmjeravanja i Chat koji cijelo vrijeme odgovara.
- Postojeći testovi stranica i dalje prolaze (datatest, shelltest, chatflow, chatactions, chatsheets, contracttest, prompttest, meshroles, learntest, learnapps, knowledgeapps, knowledgetest, agenttest, layerstest, settingstest, touchtest, layouttest).

Još nije provjereno, a treba na tvojim telefonima:
- Stvarni mostovi: `appInstalled` na svakom telefonu, čitanje i pisanje Termux datoteka kroz Chat i prozor Klaster na stvarnom ekranu.
- Fabric daemon koji čita novi `nodes.txt` na glavnom telefonu, Uključi/Isključi u oba smjera i stanje DEGRADED kad se stvarni telefon ugasi.
- Dva ili više stvarnih telefona na jednoj mreži, a zatim veći broj.
- Kotlin i C++ u cluster paketu su izmijenjeni (komentari, i bez fiksne hotspot adrese u `ClusterClient.findMaster`), ali ovdje nisu kompajlirani ni pokrenuti.
