# Club Manager

Club Manager helps students find clubs at their school and keep up with announcements and Tasks. Staff advisers and student officers manage club activity, and school administrators manage clubs and school roles. Each school is intended to have its own users, clubs, and permissions.

## Implemented in the app

These features are wired into the current routes and data calls. This list describes the client and does not certify the hosted database's access controls.

| Area | What you can do |
| --- | --- |
| Accounts and onboarding | Sign up with email, password, and a school selection. Sign in, personalize a profile with an optional avatar and accent color, respond to a notification permission prompt, and sign out. |
| Club directory | Browse clubs filtered by the signed-in user's school, join or leave a club, and view its roster. |
| Club workspace | Read announcements, view the People roster, and open Tasks to see their details. Members can mark a Task complete or undo their own completion. The app records completion separately for each member. |
| Club management | Advisers and officers can manage announcements. Only advisers currently have Task management controls. |
| School administration | The Admin dashboard shows club and membership counts and provides controls to create clubs and change user roles. The Clubs screen also includes admin controls to edit and delete clubs. |

## Planned functionality

The product decisions call for confirmation before leaving a club, a club calendar with events and reminders, an in-app notification inbox, and per-club notification preferences. The current leave action takes effect immediately. Onboarding requests notification permission, but the inbox and activity delivery are still planned. Restricted enrollment, waitlists, and school directory or SSO integration are deferred.

## Stack and repository

The app uses Expo SDK 58, Expo Router, React 19, React Native 0.88, and strict TypeScript. The Supabase JavaScript client handles email/password authentication, Postgres data access, and avatar storage. AsyncStorage persists the client session.

| Path | Contents |
| --- | --- |
| `app/` | File-based routes. The root layout installs providers. The `(auth)`, `(onboarding)`, and `(app)` groups cover the account flow and signed-in tabs. Club and Task detail routes under `(app)/clubs/[clubId]/` contain their own UI and queries. |
| `src/screens/` | Screen implementations for accounts, onboarding, Home, Clubs, and Admin. |
| `src/components/` | Club workspace sections and shared UI such as the onboarding progress bar. |
| `src/lib/`, `src/types/` | Supabase client, auth context, theme, alerts, and shared domain types. The `@/*` alias resolves to `src/*`. |
| `assets/` | App icons and splash artwork. |
| `.eas/`, `eas.json` | Build and simulator workflows, smoke-check instructions, and EAS profiles. |

## Run locally

1. Install Node.js and npm (Node 22.13 or newer in the 22.x line meets the React Native dependency's requirement). From the repository root, run `npm ci` to install the locked dependencies.
2. Get access to a configured development Supabase project with synthetic school data. The repository has no tracked database migrations or seed data to initialize a blank project. Ask a maintainer for the development project URL and public client key.
3. Create a file named `.env` in the repository root with the following two entries. Replace the placeholders locally. Expo bundles `EXPO_PUBLIC_*` values into the client, so use only the public anon key here.

   ```dotenv
   EXPO_PUBLIC_SUPABASE_URL=https://your-project-ref.supabase.co
   EXPO_PUBLIC_SUPABASE_ANON_KEY=your-public-anon-key
   ```

4. Run `npm start` to start the Expo development server. For native development, open the project in a compatible development build on your device or simulator. Restart the server after editing `.env`.

You can also start Expo for a specific platform:

| Command | Target |
| --- | --- |
| `npm run android` | Android emulator or connected Android device |
| `npm run ios` | Local iOS Simulator on macOS with Xcode |
| `npm run web` | Browser |

## Verification

From the repository root, run the TypeScript check after installing dependencies:

```sh
node ./node_modules/typescript/bin/tsc --noEmit --incremental false --pretty false
```

`npm run` lists the package scripts. The project currently defines no unit-test or lint script.

For the hosted iOS Clubs smoke check, run `eas workflow:run check-clubs.yml` with an authenticated EAS CLI and the project's preview environment configured. The workflow can start a simulator build. A pass requires at least one visible club or an explicit empty state. A blank screen, persistent spinner, or error fails. Sign-in or onboarding that prevents reaching Clubs is recorded as blocked. See the [workflow](.eas/workflows/check-clubs.yml) and [evidence requirements](.eas/agents/check-clubs.md).

## Project documentation

- [AGENTS.md](AGENTS.md) covers project conventions, database safety, and verification commands.
- `docs/product-decisions.md` is the local source of truth for product scope, school boundaries, roles, and privacy.
- `docs/ai-assisted-improvement-plan.md` is a private, dated audit and proposed work list. Verify findings against the current checkout before acting on them.

Git currently ignores `docs/`, so the two local documents are absent from a fresh clone. Ask a maintainer for the relevant decisions when a change depends on them.
