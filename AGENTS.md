# Club Manager agent instructions

## Project overview

Club Manager is a multi-school app for students, staff advisers, and school administrators. Each school is a separate tenant. The club workspace includes announcements, members, and Tasks. Product decisions define intended behavior. Check the relevant route and data flow before describing a feature as implemented.

## Technology stack

When modifying Expo-specific functionality, consult the relevant [Expo SDK 58 documentation](https://docs.expo.dev/versions/v58.0.0/). When introducing an unfamiliar API, consult its documentation for the version used by the project.

The app uses Expo Router, React 19, React Native 0.88, and Supabase for authentication and data. TypeScript extends Expo’s base configuration with strict checking. The `@/*` import alias resolves to `src/*`.

## Project structure

- `app/` contains file-based routes. The root layout installs providers. The `(auth)`, `(onboarding)`, and `(app)` groups cover sign-in and signup, onboarding, and the signed-in app. The signed-in layout checks the session and onboarding status.
- `src/screens/` holds screen components. Many routes delegate to a screen, while the dynamic club and task detail routes under `app/(app)/clubs/[clubId]/` contain their own UI and data calls.
- `src/components/` holds components such as `TasksSection.tsx`. `src/lib/` contains the shared Supabase client, auth context, alert helpers, and theme tokens. Shared domain types live in `src/types/types.ts`.

## Development and code quality standards

- Limit edits to the assigned files and functionality. Ask before expanding scope. For complex or high-risk work, investigate and propose a plan before implementation.
- Follow existing architecture, styling, and naming unless a change is approved. Match neighboring route names, use PascalCase for screen and component filenames, and reuse the shared theme tokens.
- Favor readable, maintainable code. Reuse existing helpers when they fit and avoid abstractions that add complexity.
- Explain important decisions, data flow, and unfamiliar concepts so the maintainer can follow the change.

## Database safety, security, and privacy

- Obtain explicit approval before modifying the hosted Supabase database. Check the current repository for existing migrations before preparing a database change. Use reviewed migrations and test them in an isolated environment with synthetic data.
- Preserve authentication, school isolation, club membership, and role-based authorization. Enforce access at the database boundary as well as in the UI. Check both allowed and denied behavior when permissions change.
- Never expose secrets in source, logs, screenshots, or reports. Avoid unnecessary access to real student records. Keep student contact details private by default.

## Development, testing, and Git workflows

- Start the Expo dev server with `npm start`. The platform scripts are `npm run android`, `npm run ios`, and `npm run web`.
- From the repository root with dependencies installed, type-check with `node ./node_modules/typescript/bin/tsc --noEmit --incremental false --pretty false`. Check the current `package.json` for available test and lint scripts.
- Run checks relevant to the change and report commands and actual outcomes. For the iOS Clubs smoke check, see `.eas/workflows/check-clubs.yml` and its pass, fail, and blocked criteria in `.eas/agents/check-clubs.md`.
- Check Git status before and after editing. Preserve existing work. Obtain explicit approval before committing, pushing, merging, or deploying.
- Report remaining issues, assumptions, uncertainties, and anything you could not verify.

## Relevant project documentation

- `docs/product-decisions.md` is the source of truth for product scope, tenancy, roles, and privacy until a later decision explicitly supersedes it.
- `docs/ai-assisted-improvement-plan.md` records a dated audit and proposed work. Verify findings against the current checkout and implement recommendations only when assigned.

Both documents are local and Git ignores `docs/`. If either is missing in a fresh checkout, flag the gap and request the relevant document before making decisions that depend on it.
