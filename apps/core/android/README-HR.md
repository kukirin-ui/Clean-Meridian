# Meridian Core — instalacija i test (HR)

**Paket:** `com.meridian.core` · **Min. Android:** 11 (API 30) · Wireless debugging

## Instalacija

1. Instaliraj `MeridianCore.apk` (potpisan Meridian ključem, isti kao Gaming/Parallel/Chat).
2. Po želji instaliraj i obiteljske appove (Gaming, Parallel, Chat, NullCloud) — dijele postavke i modele preko Corea.
3. Otvori **Meridian Core**.

## Uparivanje (elevation)

1. U Coreu dodirni **Pokreni Core** → vodič.
2. Odaberi tip telefona (Samsung / Honor / Stock) radi slika vodiča.
3. Uključi **Opcije za programere** (O telefonu → Broj verzije ×7).
4. Uključi **Bežično otklanjanje pogrešaka**.
5. Dodirni **Upari uređaj kodom za uparivanje** i ostavi taj zaslon otvoren.
6. U Core upiši **6 znamenki**. Core sam pronalazi uređaj (mDNS) — nema IP/porta.
7. Kad piše da je povezan, family appovi mogu tražiti povišeni pristup.

### Nakon ponovnog pokretanja

Android **isključuje** bežično otklanjanje pogrešaka. To ne možemo zaobići.
Ponovo uključi Wireless debugging, pa u Coreu **Pokreni Core** / reconnect.
Uparivanje obično ostaje pouzdano na istoj Wi‑Fi mreži (Android 11+).

## Modeli (GGUF)

- **Dodaj iz pohrane** — biraš `.gguf` datoteku (SAF); kopira se samo na uređaj.
- **Preuzmi preporučeni** — tek nakon potvrde; skida Qwen2.5 1.5B Instruct Q4_K_M.
- Family appovi čitaju modele preko `content://com.meridian.core.models/…` (potpisana dozvola).

## Postavke

Jezik, tema, smanji pokret, haptički odziv dijele se s obitelji (`content://com.meridian.core.familyprefs/prefs`).
Boja (accent) ostaje po aplikaciji.

## Test po uređaju

### Samsung S10 (Android 12)

1. Postavke → O telefonu → Informacije o softveru → Broj verzije ×7.
2. Opcije za programere → Bežično otklanjanje pogrešaka → Upari kodom.
3. Provjeri da Core upari i da se u dnevniku pojavi radnja iz family appa (npr. Gaming force-stop uz elevation).

### Honor 70 (MagicOS 8)

1. Postavke → O telefonu → verzija ×7 (putanja može biti „Sustav i ažuriranja”).
2. Bežično otklanjanje pogrešaka često je dublje u izborniku — koristi gumb „Otvori opcije za programere” u Coreu.
3. Ista 6-znamenkasta procedura; MagicOS ponekad traži potvrdu na sustavnom dijalogu.

### Samsung S26 (Android 17)

1. Isti tok kao S10; One UI može drugačije zvati stavke — odaberi „Samsung One UI” u vodiču.
2. Nakon reboota: Wireless debugging ON → reconnect u Coreu.

## Što elevation radi / ne radi

**Radi (uz uspješno uparivanje):** `runCommand`, `forceStop`, `dumpsys`, `cmd game mode`, `settings put` — sve pokreće family app korisnikovom radnjom, sve se logira lokalno.

**Ne radi bez korisnika:** ništa u pozadini; nema tihog uključivanja Wireless debugginga nakon reboota; nema roota.

## Licence (kratko)

libadb-android pod **Apache-2.0** opcijom; BoringSSL SPAKE2; Conscrypt; Bouncy Castle (MIT); AndroidX/Compose/Kotlin (Apache-2.0). Detalji u `third_party/NOTICE` i zaslonu O aplikaciji.
