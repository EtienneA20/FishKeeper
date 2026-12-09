# Instructions GitHub Copilot — FishKeeper

La référence complète des conventions est `AGENTS.md` à la racine du dépôt : la lire avant toute modification importante. Ce fichier n'en reprend que l'essentiel.

- Application Next.js 16 (App Router) dans `fishkeeper/` : React 19, TypeScript strict, MUI 9, Prisma 7 (SQLite), NextAuth v4, react-hook-form + yup, class-validator, Vitest, Playwright. Commandes npm lancées depuis `fishkeeper/`.
- Interface, messages et commentaires en français ; identifiants et noms de fichiers en anglais. Alias `@/` = `fishkeeper/`.
- Prettier : 4 espaces, guillemets simples, point-virgule. Types de retour explicites, pas de `any`.
- Nommage : enums `EXxx` (fichier `xxx.enum.ts`) avec libellés `XXX_LABEL(S)` ; interfaces `IXxx` (`interface/entity/`) ; DTO `IXxxDto` (`interface/dto/`) ; composants en PascalCase ; autres fichiers en kebab-case.
- Server actions dans `actions/<domaine>.controller.ts` : `requireRole()` en premier, filtre par `ownerId` de la session, mutations qui renvoient `ActionResult` via `runAction()`, erreurs métier en `ActionError` avec un message de `EERROR_MESSAGE`, validation DTO via `assertValidDto`, puis `revalidatePath`.
- Formulaires en trois fichiers : `form/schema/<entite>.schema.ts` (yup + `XxxFormValues`), `form/form/<Entite>Form.tsx`, `form/dialog/<Entite>FormDialog.tsx`. Les bornes viennent de `constants/form-limits.ts` et sont partagées avec le DTO.
- Pages `/data/**` : `await requireDataAdminPage()` dans chaque `page.tsx`.
- Champs « enum » stockés en `String` dans SQLite ; toute modification du schéma passe par `npm run db:migrate`.
- Tests obligatoires pour toute action ou fonction de `lib/` (seuil de couverture de 75 % en CI) ; tests d'intégration sur le modèle de `tests/integration/aquarium.controller.test.ts`.
- Commits au format Conventional Commits (`feat(faune): …`), PR vers `dev`.
