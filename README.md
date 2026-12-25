# WebEntwicklungReactApp

Last Edit: 11.2023 <br>
Language: Typescript React Web App<br>
Azure Web-App: https://proud-pebble-024572f10.3.azurestaticapps.net/<br>
Azure Web App with Google Domain: https://www.webentwicklung-lernen.de/

This is a Typescript React app designed to teach the basics of web development. It runs entirely locally on the client and does not require a backend, just a server on which the web app is hosted. This is intended as a companion to my web development lecture, so students will receive an account as part of this to review the material afterwards.
<br>Please note that I use an Azure Pipline to synchronize my Azure Dev Ops repo, which is why there are a lot of commits and no different branches.

<br><br><br>

Deutsche Kurzbeschreibung:
Das ist eine Typescript React App, welche die Grundlagen der Webentwicklung vermitteln soll. Sie läuft komplett lokal auf dem Client und benötigt kein Backend, lediglich einen Server auf welchem die Web-App gehostet wird. Diese ist gedacht als Begleitmaterial zu meiner Webentwicklungsvorlesung, dementsprechend erhalten die Studenten als Teil dieser einen Account um anschließend den Stoff zu wiederholen.
<br>Bitte beachten Sie, dass ich eine Azure Pipline verwende um mein Azure Dev Ops Repo zu synchronisiere, weshalb es sehr viele Commits gibt und keine verschiedenen Branches.

## Testing
[Vitest](https://vitest.dev/) with Testing Library is used for testing. The tests are written in TypeScript.
The Monaco editor itself is not covered by the unit tests.

## Architecture
There are four different configuration files in the app_configuration folder. These allow you to configure the learning platform as you wish. 
These are mainly edited by the Learning Platform Creator. 

- `accountList`: Contains a list of the available accounts of the learning platform. (The ID is automatically generated for the user)
- `app_settings`: Contains settings such as which links must be replaced in the code preview function
- `app_texts`: Contains texts such as the title of the learning platform, the description, imprint text, data protection text etc.
- `list_lessons`: Contains the individual learning units with their quizzes, code exercises etc.

In the application, particular focus was placed on avoiding redundant code and that components are solely responsible for their own properties.

For example, categoryProgress is responsible for storing, analyzing and managing the progress of individual lessons. 
This is used for example by the dashboard (to display), the congratulations overlay (to display the XP) and the lessons (to save).

Most components are based on configurations from the configuration files such as app_texts.ts. The configuration files are marked green in the image.
This is particularly evident in the footer, imprint and data protection components.
You can also see this strongly in the lessons, as most components take them into account. Be it directly like the navbar (for the headings of the categories) and the dashboard but also indirectly like the Lesson and LessonOverview components which receive it through the LessonsRoutes.

Since the entire web application must be functional without an additional backend due to data protection requirements but also simply cost efficiency, there is no separate input validation of the data, API handler, token validation, etc. 
![Learning Platform Components Architecture](/LearnPlattformComponentsArchitecture.png)

### Learning Platform Creator
With the help of the Learnplattform Creator, it is possible to create and manage your own learning platform via a full-stack application.
 The learning platforms are then hosted using Azure as an Azure Web Static App and stored in a Dev Ops Repo. With the help of the learning platform creator, the user is not occupied with such technical things and simply sees the beautiful UI for editing and the rest happens in the background ;) 
![Platform  Creator Architecture](/PlattformCreatorArchitecture_dark.png)
This architecture diagram shows how the Creator works. Bearer tokens are used for authentication and there are numerous other security mechanisms such as escaping, restricted IP access, prepared SQL statements, maximum login attempts and so on. However, the source code of the Learning Platform Creator is not open source and this diagram is only a rough and incomplete architecture.

## Available Scripts

Node.js 24 is needed.

- `npm start` - development server (Vite) on [http://localhost:3000](http://localhost:3000)
- `npm test` - runs all tests
- `npm run build` - type check, writes the list of used libraries and builds the app into `build/`
- `npx cap sync` - copies the built app into the Android and iOS projects

## Releases

Raise `version` in `package.json` and merge into `main`. `.github/workflows/release-on-merge.yml` then creates the
tag and GitHub release, and `release-AND-playStore.yml` uploads the Android App Bundle to the internal test track of
Google Play. The needed repository secrets are listed at the top of that workflow file.

- The secrets are checked before anything is tagged. While they are missing, a merge creates neither
  tag nor release. After adding them, start "Release on merge" once by hand (Actions > Release on merge
  > Run workflow).
- "Build, Sign & Deploy to Google Play" can be started by hand with "Dry run" ticked: it checks the
  secrets and builds, but uploads nothing.
- The tag is created before the upload. If the upload fails, use "Re-run failed jobs", or start
  "Build, Sign & Deploy to Google Play" by hand. Without "Dry run" it only uploads from `main` or a
  `v*` tag, and only a version that is already tagged.
- The service account key is only checked for its form. Whether the account may upload this app shows
  at the upload itself: give it access in the Play Console under "Users and permissions".
