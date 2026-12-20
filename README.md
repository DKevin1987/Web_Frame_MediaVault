# MediaVault
 
MediaVault is een mobiele app (Expo / React Native) om je boekencollectie en verlanglijst te beheren. Je scant een barcode of zoekt in Google Books, bewaart je boeken offline op je toestel, synchroniseert ze met een online account en deelt je verlanglijst met vrienden.
 
Project voor het vak **Web Frameworks**.
 
## Inhoud
 
- [Functionaliteiten](#functionaliteiten)
- [Schermen en routes](#schermen-en-routes)
- [Opdrachtvereisten](#opdrachtvereisten)
- [Technologie](#technologie)
- [Architectuur](#architectuur)
- [Projectstructuur](#projectstructuur)
- [Installatie](#installatie)
- [Supabase instellen](#supabase-instellen)
- [Synchronisatie](#synchronisatie)
- [Opslag op het toestel](#opslag-op-het-toestel)
- [Roadmap (versie 2)](#roadmap-versie-2)
- [Licenties](#licenties)
 
## Functionaliteiten
 
- **Collectie en verlanglijst:** boeken met de status *Verlanglijst*, *In bezit* of *Gelezen*, met zoeken en filteren.
- **Toevoegen:** via barcode (camera, ISBN-streepjescodes EAN-13 en EAN-8), via zoeken op titel, auteur, uitgever of ISBN (Google Books), of handmatig.
- **Offline-first:** de collectie staat in een lokale SQLite-database en werkt ook zonder internet.
- **Synchronisatie:** wijzigingen worden naar Supabase gestuurd zodra er verbinding is (optioneel niet via mobiele data).
- **Vrienden:** vrienden zoeken op gebruikersnaam of toevoegen met een gedeelde link of code, verzoeken beantwoorden en elkaars verlanglijst bekijken. Een boek van een vriend kun je op je eigen verlanglijst zetten.
- **Deep link:** `mediavault://wishlist/<userId>` opent de verlanglijst van een gebruiker.
- **Beveiliging:** inloggen met e-mail en wachtwoord, en optioneel vergrendelen met vingerafdruk of Face ID.
- **Afdrukken:** de hele collectie of één boek afdrukken of opslaan als PDF.
- **Thema:** licht en donker, volgt het systeem.
- **Account:** profielfoto kiezen, wachtwoord resetten, uitloggen en account verwijderen.
 
## Schermen en routes
 
De map `src/app` gebruikt Expo Router. Namen tussen haakjes zijn routegroepen en komen niet in de URL voor.
 
| Route | Bestand | Omschrijving |
|---|---|---|
| `/` | `app/index.tsx` | Home: statistieken, recent toegevoegd, snelle acties |
| `/scan` | `app/scan.tsx` | Barcode scannen |
| `/collectie` | `app/collectie/index.tsx` | Eigen collectie met filters en zoekveld |
| `/collectie/[id]` | `app/collectie/[id].tsx` | Boekdetail (**dynamische route**) |
| `/search` | `app/(search)/search.tsx` | Zoeken in Google Books |
| `/searchList` | `app/(search)/searchList.tsx` | Zoekresultaten met oneindig scrollen |
| `/searchDetail` | `app/(search)/searchDetail.tsx` | Resultaat bekijken en toevoegen |
| `/searchResult` | `app/(search)/searchResult.tsx` | Resultaat na een scan |
| `/addSelfBook` | `app/(search)/addSelfBook.tsx` | Boek handmatig toevoegen |
| `/friends` | `app/(friend)/friends.tsx` | Vriendenlijst en verzoeken |
| `/addFriend` | `app/(friend)/addFriend.tsx` | Vriend zoeken of toevoegen |
| `/friendProfiel` | `app/(friend)/friendProfiel.tsx` | Profiel en verlanglijst van een vriend |
| `/wishlist/[userId]` | `app/wishlist/[userId].tsx` | Verlanglijst via deep link (**dynamische route**) |
| `/account` | `app/(account)/account.tsx` | Instellingen en account |
| `/license` | `app/(account)/license.tsx` | Licenties van gebruikte pakketten |
| `/login` | `app/(auth)/login.tsx` | Inloggen en biometrisch ontgrendelen |
| `/register` | `app/(auth)/register.tsx` | Account aanmaken |
 
`app/_layout.tsx` bevat de providers en de toegangscontrole: zonder sessie (of zolang de app vergrendeld is) ga je naar `/login`. Een opgevraagde deep link wordt onthouden en na het inloggen geopend.
 
## Opdrachtvereisten
 
| Eis | Waar in het project |
|---|---|
| Expo Router, minstens 4 schermen | 17 schermen met routegroepen `(auth)`, `(account)`, `(friend)` en `(search)` |
| Dynamische route of parameters | `collectie/[id]` en `wishlist/[userId]` |
| `FlatList` | `collectie/index`, `searchList`, `searchResult`, `wishlist/[userId]`, `license` en `selectAvatar` |
| State, hooks en Context | `AuthContext`, `LibraryContext`, `SettingsContext`, `FriendsContext`, `BookSearchContext`, `NavigationBarContext` en aparte hooks in `src/hooks` |
| Componenten met props en callbacks | `src/components`, ingedeeld per onderdeel |
| AsyncStorage | instellingen, gecachet profiel, laatste synchronisatiemoment en de Supabase-sessie |
| 2 à 3 Expo-features | `expo-camera` (barcode scannen), `expo-local-authentication` (biometrie) en `expo-sqlite` (lokale database). `expo-print` wordt gebruikt voor PDF-export. |
| Permissies | Camerapermissie vragen, uitleg tonen en bij permanente weigering doorverwijzen naar de instellingen. Bij ontbrekende of mislukte biometrie volgt een duidelijke melding. |
| Backend (Supabase) | Authenticatie, boeken synchroniseren, vriendschappen, profielen en een RPC om het account te verwijderen |
| Styling | Eigen thema in `src/constants/theme.ts` (licht en donker) |
| Clean code | TypeScript met interfaces in `src/types`, services, hooks en utils gescheiden van de schermen |
 
## Technologie
 
- Expo en React Native, met TypeScript
- Expo Router (bestandsgebaseerde navigatie)
- `expo-sqlite`, `@react-native-async-storage/async-storage` en `@react-native-community/netinfo`
- `expo-camera`, `expo-local-authentication`, `expo-print` en `expo-crypto`
- Supabase (`@supabase/supabase-js`) voor authenticatie en database
- Google Books API voor boekgegevens
 
De exacte versies staan in `package.json`.
 
## Architectuur
 
```
Scherm  ->  Context / hook  ->  SQLite (bron van de waarheid)
                                   |
                                   v
                              syncService  <->  Supabase
 
Scherm  ->  BookSearchContext  ->  Google Books API
```
 
- Schermen tonen data en roepen acties aan. De logica zit in contexts en hooks.
- `LibraryContext` laadt de collectie uit SQLite en biedt `addBook`, `changeBookStatus`, `removeBook` en `syncNow` aan.
- Zoekresultaten uit Google Books blijven in `BookSearchContext`. Er is één API-call per zoekopdracht en bij scrollen wordt de volgende pagina opgehaald.
- De collectie lees je dus nooit rechtstreeks uit Supabase, alleen de sync doet dat.
 
## Projectstructuur
 
```
src/
  app/            Schermen (Expo Router)
    (auth)/       login, register
    (account)/    account, license
    (friend)/     friends, addFriend, friendProfiel
    (search)/     search, searchList, searchDetail, searchResult, addSelfBook
    collectie/    index, [id]
    wishlist/     [userId]
  components/     Herbruikbare componenten per onderdeel
    account/  auth/  books/  buttons/  common/
    friends/  home/  navigation/  scan/
  constants/      theme, avatars, error-constants
  data/           licenses.json (voor het licentiescherm)
  context/        Auth, Library, Settings, Friends, BookSearch, NavigationBar
  database/       SQLite: schema en queries
  hooks/          useAddBookForm, useAddToCollection, useAddFriend, useBiometricUnlock, ...
  services/
    supabase/     client, syncBooks, friendService, accountService
    device/       biometricService, pdfExportService, mobileDataService
    googleBooks.ts, collectionService.ts
  types/          Book, Friend, User, GoogleBooksResponse
  utils/          bookMapper, error, format, json, notAvailable, share, validation
```
 
## Installatie
 
Vereisten: Node.js (LTS), npm en een toestel of emulator met de Expo Go-app, of een development build.
 
```bash
npm install
```
 
Maak in de hoofdmap een bestand `.env` met je eigen sleutels:
 
```
EXPO_PUBLIC_SUPABASE_URL=https://<jouw-project>.supabase.co
EXPO_PUBLIC_SUPABASE_KEY=<anon public key>
EXPO_PUBLIC_GOOGLE_API_BOOK_KEY=<Google Books API-sleutel>
```
 
Zet `.env` in `.gitignore`. Variabelen met het voorvoegsel `EXPO_PUBLIC_` zitten in de app zelf. Gebruik daarom alleen de **anon** sleutel van Supabase en nooit de service-role sleutel. De toegang tot de data wordt afgedwongen met Row Level Security.
 
Start de app:
 
```bash
npx expo start
```
 
Test de camera en de biometrische login op een echt toestel. Test de deep link `mediavault://` met een development build, want Expo Go gebruikt een ander schema. Voor biometrie moet er een vingerafdruk of gezicht ingesteld zijn.
 
## Supabase instellen
 
De app gebruikt de volgende tabellen en functie:
 
| Naam | Gebruik |
|---|---|
| `books` | Boeken per gebruiker. De kolommen komen overeen met de lokale tabel: `id`, `user_id`, `google_id`, `title`, `subtitle`, `authors`, `publisher`, `published_date`, `description`, `isbn`, `page_count`, `categories`, `cover_url`, `language`, `status`, `updated_at` en `deleted_at`. |
| `profiles` | `id`, `user_name`, `avatar_id`, `show_wishlist`, `show_statistics` en `show_friends`. |
| `friendships` | `id`, `user_id` (afzender), `friend_id` (ontvanger) en `status` (`pending` of `accepted`). De app haalt de profielen erbij via de foreign keys `friendships_user_id_fkey` en `friendships_friend_id_fkey`. Geef je constraints dus precies deze namen. |
| `delete_user` (RPC) | Verwijdert het account en de bijbehorende gegevens. |
 
Aanbevolen policies (Row Level Security staat aan):
 
- Een gebruiker mag alleen zijn **eigen** rijen in `books` lezen, toevoegen, wijzigen en verwijderen.
- Een bevestigde vriend mag de boeken met de status *Verlanglijst* lezen, alleen als de eigenaar zijn verlanglijst zichtbaar maakt.
- Een gebruiker mag zijn eigen profiel wijzigen, en profielen van anderen alleen lezen.
- Een gebruiker mag alleen vriendschappen zien en wijzigen waarin hij zelf voorkomt.
 
Pas deze lijst aan het schema aan dat je in Supabase hebt gemaakt.
 
## Synchronisatie
 
De lokale SQLite-tabel heeft de extra kolommen `synced`, `updated_at` en `deleted_at`.
 
1. **Wijzigen:** elke wijziging gaat eerst naar SQLite met `synced = 0` en een nieuwe `updated_at`.
2. **Verwijderen:** een boek wordt eerst zacht verwijderd (`deleted_at`) zodat de verwijdering ook naar Supabase kan. Daarna wordt de rij lokaal opgeruimd.
3. **Uploaden:** alle rijen met `synced = 0` gaan via een `upsert` naar Supabase.
4. **Downloaden:** alleen rijen die nieuwer zijn dan het bewaarde `lastSyncAt` worden opgehaald. Bij een conflict wint de rij met de nieuwste `updated_at`.
5. **Wanneer:** na het inloggen, bij het openen van de app en wanneer er weer verbinding is. De instelling *4G / 5G gebruiken* bepaalt of dit ook via mobiele data mag.
 
## Opslag op het toestel
 
| Opslag | Inhoud |
|---|---|
| SQLite (`mediavault.db`) | De collectie |
| AsyncStorage | Instellingen (thema, biometrie, mobiele data), gecachet profiel, `lastSyncAt` en de Supabase-sessie |
 
Het gecachete profiel maakt het mogelijk om de app offline te openen met de laatst bekende gebruiker.
 
## Roadmap (versie 2)
 
Deze onderdelen staan al in de instellingen. Een druk erop toont de melding dat ze nog niet beschikbaar zijn. Ze zijn gepland voor versie 2:
 
- Inloggen met pincode
- Meldingen
- Films en series naast boeken
 
## Licenties
 
Het licentiescherm (knop op het scherm **Account**) toont de licenties van de gebruikte pakketten. De lijst wordt gelezen uit `src/data/licenses.json`.
 
Boekgegevens en covers komen van de Google Books API en vallen onder de voorwaarden van Google.