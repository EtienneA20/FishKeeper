# FishKeeper — contexte de développement

Application web de gestion d'aquariums (SAE IUT d'Orléans, équipe de 5). Interface, messages d'erreur, commentaires et documentation sont **en français** ; le code (identifiants, noms de fichiers, champs en base) est **en anglais**.

Ce fichier est la source unique des conventions pour tous les agents (Claude, Codex, Gemini, Copilot). `CLAUDE.md`, `GEMINI.md` et `.github/copilot-instructions.md` y renvoient : c'est **ce fichier** qu'il faut mettre à jour.

## Organisation du dépôt

```
FishKeeper/
├── fishkeeper/          ← l'application Next.js (toutes les commandes se lancent ici)
├── doc/                 ← cahier des charges, spécifications, Gantt, guide utilisateur (HTML/PDF)
├── scripts/             ← pipeline Python d'extraction FishBase (01_… → 03_…) qui produit fishkeeper/data/*.json
└── .github/workflows/ci.yml
```

## Stack

- **Next.js 16 (App Router)**, React 19, TypeScript strict. Cette version de Next a des changements cassants : lire le guide concerné dans `fishkeeper/node_modules/next/dist/docs/` avant d'utiliser une API Next (cf. `fishkeeper/AGENTS.md`).
- **MUI 9** (`@mui/material`, `@mui/x-data-grid`, `@mui/icons-material`) + Emotion ; icônes complémentaires `lucide-react`.
- **Prisma 7** avec adaptateur `better-sqlite3` (SQLite en local). Client généré dans `fishkeeper/generated/prisma/` (gitignoré), importé via `@/generated/prisma/client`.
- **NextAuth v4** (Credentials, session JWT, mots de passe `bcryptjs`).
- Formulaires : **react-hook-form + yup** côté client, **class-validator** côté serveur.
- Tests : **Vitest** (unit / models / integration) et **Playwright** (e2e).
- npm `12.2.2` (champ `packageManager`), Node 22 en CI.

## Commandes (depuis `fishkeeper/`)

| Besoin | Commande |
|---|---|
| Dev | `npm run dev` (http://localhost:3000) |
| Lint | `npm run lint` |
| Types | `npm run typecheck` |
| Tous les tests Vitest | `npm test` |
| Couverture (seuil 75 % exigé par la CI) | `npm run test:coverage` |
| Un sous-ensemble | `npm run test:unit`, `npm run test:models`, `npm run test:integration` |
| Un seul fichier | `npx vitest run tests/integration/aquarium.controller.test.ts` |
| E2E | `npm run test:e2e` (lance son propre `next dev` sur le port 3100 avec `e2e.db`) |
| Client Prisma | `npm run db:generate` (à relancer après toute modif de `schema.prisma`) |
| Nouvelle migration | `npm run db:migrate` (nomme-la en snake_case : `add_aquarium_image_url`) |
| Réinitialiser la base | `npm run db:reset` |
| Seeds | `npm run db:seed` (catalogue espèces/catégories), `npm run db:seed:dev` (comptes et données fictives) |

Comptes de dev (`db:seed:dev`) : `demo@fishkeeper.fr` (USER) et `admin@fishkeeper.fr` (ADMIN), mot de passe `Test1234!`.

Avant de rendre la main : `npm run lint`, `npm run typecheck`, `npm test` doivent passer. Le hook Husky `pre-commit` lance `npm test`, et `commit-msg` lance commitlint.

## Architecture de `fishkeeper/`

```
app/                    Routes (App Router). Segments d'URL en français : aquariums, faune, materiel, eau,
                        maintenance, data/{espece,categorie,individu,user,equipement,consomable}, login, cgu…
actions/                Server actions, un fichier par domaine : <domaine>.controller.ts
lib/                    Logique pure et utilitaires serveur (db, auth-guard, action-result, validate-dto, format…)
interface/dto/          Classes d'entrée validées par class-validator : <entite>.dto.ts → class I<Entite>Dto
interface/entity/       Interfaces de sortie (ce que renvoient les actions) : <entite>.entity.ts → interface I<Entite>
constants/enum/         Enums + libellés FR : <nom>.enum.ts
constants/              Constantes métier par domaine (<domaine>.constant.ts) et bornes partagées (form-limits.ts)
form/schema/            Schémas yup + type des valeurs : <entite>.schema.ts
form/form/              Formulaire react-hook-form : <Entite>Form.tsx
form/dialog/            Dialogue MUI qui enveloppe le formulaire : <Entite>FormDialog.tsx
hooks/table/            Colonnes DataGrid : use<Entite>Table.tsx
hooks/                  Hooks génériques (useCrudDisclosure dans useCrudDiclosure.tsx)
contexts/               UserContext, AquariumSelectionContext (aquarium courant, mémorisé en localStorage)
components/             Composants partagés (AppLayout, PageHeaderCard, DialogButton, ViewModeToggle, StatusChip…)
components/utils/       ConfirmDialog, RowActions, NumberField, ExportJsonButton…
components/form/        Champs réutilisables (FormAutocomplete)
prisma/                 schema.prisma, migrations/, seed.ts, seed.dev.ts, seeds/<nom>.seed.ts
tests/                  unit/, models/, integration/, e2e/, helpers/, setup/
data/                   JSON du catalogue d'espèces (sortie du pipeline scripts/)
```

Alias d'import : `@/` = racine de `fishkeeper/`. L'utiliser pour tout import hors du dossier courant.

## Nomenclature

| Élément | Convention | Exemple |
|---|---|---|
| Composant React, fichier | PascalCase, `export default function` | `EquipmentCard.tsx` |
| Fichier non composant | kebab-case | `aquarium-volume.ts`, `water-type.enum.ts` |
| Enum | préfixe `E` | `EWaterType`, `EEquipmentStatus` (anciens : `EROLE`, `EERROR_MESSAGE`) |
| Libellés d'enum | `Record<EEnum, string>` nommé `<NOM>_LABEL(S)` | `WATER_TYPE_LABEL`, `EQUIPMENT_STATUS_LABELS` |
| Valeurs d'enum | `SCREAMING_SNAKE_CASE`, valeur = clé | `TO_MAINTAIN = 'TO_MAINTAIN'` |
| Interface / DTO | préfixe `I` | `IAquariumSummary`, `ISpeciesDetails`, `IEquipmentDto` |
| Props d'un composant | `<Composant>Props`, interface locale | `EquipmentFormProps` |
| Valeurs de formulaire | `<Entite>FormValues` | `EquipmentFormValues` |
| Schéma yup | `<entite>Schema` | `equipmentSchema` |
| Constantes | `SCREAMING_SNAKE_CASE` | `ALERT_THRESHOLD_DAYS`, `SPECIES_LIMITS` |
| Server actions | `get…`, `getMy…` (données de l'utilisateur connecté), `create…`, `update…`, `delete…`, `search…Options` | `getMyEquipments`, `searchSpeciesOptions` |
| Composants d'une page | préfixés par le domaine, à côté de `page.tsx` | `app/faune/FaunaCard.tsx`, `FaunaFilters.tsx` |
| Tests | `<sujet>.test.ts` (Vitest), `<sujet>.spec.ts` (Playwright) | `equipment.controller.test.ts` |

Vocabulaire du domaine : *population / individu* = `AquariumPopulation` ; *espèce* = `Species` ; *catégorie* = `SpeciesCategory` ; *matériel / équipement* = `Equipment` ; *consommable* = `Consumable`.

Quelques noms contiennent des fautes historiques (`useCrudDiclosure.tsx`, `aqurarium-cycle.enum.ts`, route `data/consomable`) : les garder tels quels sauf demande de renommage, d'autres fichiers les importent.

## Style de code

- Prettier : 4 espaces, guillemets simples, point-virgule, `trailingComma: es5` (`npm run prettier-fix`).
- Types de retour explicites sur les fonctions exportées et les composants : `(): React.JSX.Element`, `Promise<ActionResult>`.
- `'use client'` en tête des composants interactifs ; `'use server'` en tête des fichiers `actions/`.
- Pas de `any`. Préférer `import type` pour les imports de types.
- Commentaires en français, courts, qui expliquent le **pourquoi** ; JSDoc `/** … */` sur les helpers exportés.
- Styles via la prop `sx` de MUI et les couleurs du thème (`app/ThemeRegistry.tsx`), pas de CSS séparé : `card.background`, `card.borderColor`, `card.colorTitle`, `card.colorText`, `card.backgroundInput`, `darkBlueButton.background/colorText`, `page.background`, `primary.main` (#0288d1). Ajouter une couleur = étendre la palette et sa déclaration de module dans `ThemeRegistry.tsx`.

## Base de données (Prisma)

- IDs `String @id @default(uuid())` (sauf `WaterMeasurement` en autoincrement).
- SQLite n'a pas d'enums : les champs « enum » (`role`, `waterType`, `status`, `type`…) sont des `String` en base et castés à la lecture (`equipment.status as EEquipmentStatus`). Les valeurs autorisées vivent dans `constants/enum/`.
- Les structures composées sont sérialisées en JSON dans un `String` (ex. `Aquarium.dimension`, cf. `lib/aquarium-dimensions.ts`).
- Toutes les données d'un aquarium sont en `onDelete: Cascade` ; supprimer un `User` supprime ses aquariums et tout leur contenu.
- Toujours passer par une migration (`npm run db:migrate`) ; ne pas éditer une migration déjà commitée. Les tests reconstruisent leur base à partir de `prisma/migrations`.
- Client unique : `import prisma from '@/lib/db'`.

## Server actions (`actions/*.controller.ts`)

Patron actuel (référence : `equipment.controller.ts`, `aquarium.controller.ts`, `species.controller.ts`, `population.controller.ts`) :

```ts
'use server';

export async function createEquipment(equipmentDto: IEquipmentDto): Promise<ActionResult> {
    const session = await requireRole();                 // 1. authentification hors du try
    return runAction(async () => {
        const dto = await validateEquipmentDto(equipmentDto);           // 2. nettoyage + validation
        await assertOwnedAquarium(dto.aquariumId, session.user.id);    // 3. propriété / règles métier
        await prisma.equipment.create({ data: toEquipmentData(dto) }); // 4. écriture
        revalidatePath('/materiel');                                   // 5. invalidation des pages
    });
}
```

Règles :

1. **Autorisation en premier** : `requireRole()` (connecté) ou `requireRole(...DATA_ADMIN_ROLES)` (ADMIN/SUDO) au début de **chaque** action, lectures comprises. Le rôle est relu en base à chaque appel.
2. **Isolation par propriétaire** : toute requête sur des données utilisateur filtre par `ownerId: session.user.id` (ou `aquarium: { ownerId }`). Pour update/delete, `findFirst({ where: { id, aquarium: { ownerId } } })` ou `deleteMany` puis vérifier `count`, et répondre « introuvable » plutôt que « interdit ».
3. **Mutations** : renvoyer `Promise<ActionResult>` via `runAction` (`lib/action-result.ts`). En production, Next masque le message des erreurs levées : les erreurs métier sont **renvoyées**, pas levées. Lever `ActionError` pour un message destiné à l'utilisateur ; `runAction` transforme le reste en « Une erreur est survenue. » et accepte `{ uniqueViolation: '…' }` pour les erreurs P2002.
4. **Lectures** (`get…`) : renvoient directement les données typées par une interface de `interface/entity/`, en ne sélectionnant que les champs utiles (`select` partagé en constante `…_SELECT`).
5. **Validation** : une fonction `validate<Entite>Dto` par contrôleur : `Object.assign(new IXxxDto(), input)`, `trim()` des chaînes, `emptyToUndefined()` pour les champs facultatifs, puis `assertValidDto(dto, EERROR_MESSAGE.XXX_VALIDATION)`, puis les règles croisées (dates, dimensions…) qui lèvent `ActionError`.
6. **Mapping vers Prisma** dans une fonction `to<Entite>Data(dto)` : `undefined` → `null`, chaînes ISO → `new Date()`.
7. Écritures multiples → `prisma.$transaction`.
8. `revalidatePath` sur chaque page qui affiche la donnée modifiée.
9. Messages d'erreur dans `EERROR_MESSAGE` (`constants/enum/error-message.enum.ts`), clés `<DOMAINE>_<CAS>` (`EQUIPMENT_NOT_FOUND`, `AQUARIUM_VALIDATION`).

`category.controller.ts`, `user.controller.ts` et `auth.controller.ts` utilisent encore l'ancien style (`throw new Error`, retour `void`). Ne pas recopier ce style dans du nouveau code ; une migration vers `ActionResult` doit mettre à jour leurs appelants et leurs tests.

## Rôles et accès

- `EROLE` : `USER`, `ADMIN`, `SUDO`. Helpers dans `constants/enum/role.enum.ts` : `canManageData`, `canManageUser`, `getAssignableRoles`, `DATA_ADMIN_ROLES`.
- Pages utilisateur (`/aquariums`, `/faune`, `/materiel`…) : `getServerSession(authOptions)` puis `redirect('/login')` si absent.
- Pages `/data/**` : `await requireDataAdminPage()` dans **chaque** `page.tsx` (un layout ne se ré-exécute pas à la navigation).
- Côté client, `useSession()` sert uniquement à l'affichage (ex. menu admin de la sidebar) ; la sécurité est toujours dans l'action.

## Formulaires (schema → form → dialog)

Chaque entité éditable a trois fichiers. Référence : `Equipment*`, `Species*`, `Aquarium*`.

1. **`form/schema/<entite>.schema.ts`** : `export interface XxxFormValues` + `export const xxxSchema: yup.ObjectSchema<XxxFormValues>`. Messages en français. Utiliser les helpers de `common.schema.ts` (`optionalBoundedNumber`, `optionalText`, `optionalUrl`) et les bornes de `constants/form-limits.ts` (`SPECIES_LIMITS`, `AQUARIUM_LIMITS`, `TEXT_LIMITS`…), **les mêmes que celles du DTO serveur**. Les champs numériques vides deviennent `undefined` via `.transform`.
2. **`form/form/<Entite>Form.tsx`** : props `initialValues?`, `isLoading?`, `onSubmit`, `onCancel`, `submitLabel?` (+ options de sélection). `useForm({ resolver: yupResolver(schema), defaultValues })`, `reset(getDefaultValues())` quand `initialValues` change. `register` pour les `TextField` simples, `Controller` pour les `select` / autocomplete. Chaque champ : `error={Boolean(errors.x)}`, `helperText={errors.x?.message}`, `disabled={isLoading}`, `fullWidth`. Mise en page en grille 2 colonnes (`gridTemplateColumns: { xs: '1fr', sm: '1fr 1fr' }`), les champs longs en `gridColumn: '1 / -1'`. Dates : `type="date"` + `slotProps={{ inputLabel: { shrink: true } }}`. Boutons en bas à droite : `DialogButton` « Annuler » (`grey.700`) et bouton submit (`darkBlueButton`, `CircularProgress` pendant le chargement). `<Box component="form" noValidate>`.
3. **`form/dialog/<Entite>FormDialog.tsx`** : props `open`, `data?` (null = création), `isLoading`, `onClose`, `onSave(values, data)`. Convertit l'entité en valeurs de formulaire (`null` → `''`, dates → `AAAA-MM-JJ`), affiche l'erreur de `onSave` dans une `<Alert severity="error">` et **reste ouvert** en cas d'échec. Titre « Ajouter un … » / « Modifier un … », bouton « Ajouter » / « Modifier ». Paper stylé avec `card.background`, bordure `card.borderColor`, `borderRadius: 4`.

Sélection d'entités liées (catégories, espèces…) : `components/form/FormAutocomplete.tsx`. Saisie numérique décimale : `components/utils/NumberField.tsx` + `lib/decimal-input.ts`.

## Pages et listes CRUD

- `page.tsx` = composant serveur `async` : garde d'accès, chargement des données par les actions (`Promise.all` si plusieurs), rendu d'un composant client (`<Domaine>ListPage.tsx`, `<Domaine>Content.tsx`…).
- Conteneur de page : `<Box sx={{ m: -3, p: 6, boxSizing: 'border-box', height: 'calc(100% + 48px)', overflowY: 'auto', scrollbarGutter: 'stable', backgroundColor: 'page.background' }}>`, puis `PageHeaderCard` (titre, description, `statusSlot`, `actionsSlot`).
- Bascule grille/liste : `ViewModeToggle`, état dans l'URL `?viewmode=grid|list` (lu avec `useSearchParams`). Sur mobile, vue tableau forcée.
- Vue tableau : `DataGrid` avec les colonnes de `hooks/table/use<Entite>Table.tsx` (reçoit `handleOpenEdit` / `handleDelete`, valeurs vides affichées `—`, formatage via `lib/format.ts`). Vue grille : `<Entite>Card.tsx` avec `RowActions` (Modifier / Supprimer).
- État des dialogues : `useCrudDisclosure<T>()` (`openCreate`, `openUpdate(item)`, `onClose`, `data`, `mode`).
- Enregistrement côté client : `unwrapActionResult(data ? await updateX(data.id, values) : await createX(values))` dans un `try/finally` qui gère `isSaving` ; l'exception remonte au dialogue, qui l'affiche.
- Suppression : `ConfirmDialog` avec état `toDelete` + `deleteError`.
- Grosse volumétrie (espèces) : pagination, tri et recherche côté serveur (`ISpeciesQuery`, recherche différée de 300 ms). Recherche insensible aux accents : `lib/search-text.ts`.
- Aquarium courant : `AquariumSelectionContext` (sélecteur dans l'en-tête).

## Tests

- **Vitest** (`tests/{unit,models,integration}/**/*.test.ts`) : chaque fichier reçoit sa propre copie d'une base SQLite construite depuis les migrations (`tests/setup/`), sans dépendre de `dev.db`.
- Tests d'intégration des actions (référence : `tests/integration/aquarium.controller.test.ts`) : mocker `next-auth` (`getServerSession`), `@/auth` et `next/cache` avec `vi.hoisted` + `vi.mock` **avant** d'importer le contrôleur ; helper `signInAs(user | null)` ; `resetDatabase()` + factories (`createTestUser`, `createTestAquarium`… dans `tests/helpers/factories.ts`) en `beforeEach`. Couvrir : cas nominal, non connecté, mauvais rôle, données d'un autre utilisateur, validation.
- Noms de `describe` = nom de la fonction, `it(...)` en anglais.
- Couverture mesurée sur `actions/`, `lib/` et `auth.ts`, avec un seuil de 75 % (lignes, branches, fonctions) qui fait échouer la CI. Toute nouvelle action ou fonction de `lib/` doit avoir ses tests.
- Logique pure (calculs, compatibilité, regroupements) : à placer dans `lib/` et à tester en unitaire.
- **Playwright** (`tests/e2e/*.spec.ts`) : seulement ce qui demande la vraie page. Comptes créés par `scripts/seed-e2e-users.ts`, connexion via `logIn(page, email)` de `tests/e2e/login.ts`. Sélecteurs par rôle et libellé accessibles (`getByRole`, `getByLabel`), d'où l'importance des `aria-label` en français sur les boutons-icônes.

## Git et CI

- Branches : partir de `dev`, PR vers `dev` (`main` = release). Nommage : `feature/<Prénom>/<sujet>` (ou `feat/`, `fix/`).
- Commits : **Conventional Commits** imposés par commitlint : `type(scope): description` (`feat(faune): …`, `fix(species,population): …`, `test(faune): …`, `refactor: …`, `docs: …`).
- CI (`.github/workflows/ci.yml`, sur PR et push sur `dev`) : lint, types, tests avec couverture, e2e Playwright, build.
- Ne jamais committer : `.env`, `*.db`, `generated/prisma/`, `coverage/`, `.next/`.

## État fonctionnel

Implémentés : authentification et rôles, aquariums, faune (populations, compatibilité dans `lib/compatibility.ts`), matériel, gestion des données admin (espèces, catégories, individus, utilisateurs, export JSON).
Ébauches à compléter : `/eau` (mesures, plages cibles, alertes), `/maintenance` (tâches, journaux, modèles), `/data/consomable`, `/data/equipement`, notifications. Les modèles Prisma correspondants existent déjà.
