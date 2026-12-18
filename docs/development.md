# Build and test Mesa

[README](../README.md) · [Install a released build](install.md) · [User guide](guide.md)

## Start a local development server

Use Git, Node.js 24 or newer and npm. The pose model is committed in the repository. Dependencies include the inference runtime, fonts and browser test tools. No API key, database or account is required.

```sh
git clone https://github.com/Dark-0code/mesa.git
cd mesa
node --version
npm ci
npm run dev
```

Open the local URL printed by Vite. Confirm that **Photo analysis → Try an example photo → Analyse photo** produces joint markers. Use the bundled yoga photo for testing and screenshots. Stop the server with Ctrl+C.

![The Mesa home page shows a parent and child and the heading Understand posture and movement.](images/welcome.png)

## Build and serve the web app

Run the following from the project root.

```sh
npm run build
npm run preview -- --host 127.0.0.1 --port 4173 --strictPort
```

Open [http://127.0.0.1:4173](http://127.0.0.1:4173) on the **same computer**. If the port is busy, stop the existing preview or choose another port. Running the development server alone does not enable the service worker.

1. `npm run build` checks TypeScript, builds the interface and generates `dist/sw.js`. The Vite configuration copies WebAssembly files from the installed MediaPipe package to `public/wasm/`.
2. For a phone, deploy the **contents** of `dist/` to the root of a dedicated HTTPS origin. Paths such as `/assets/`, `/models/`, `/wasm/` and `/sw.js` are absolute. A host serving only a `/mesa/` subdirectory needs path changes first. The repository URL is not an app deployment.
3. Serve JavaScript and WebAssembly with the appropriate content types, including `application/wasm` for `.wasm`. The host must return the actual model and runtime files for their URLs. An HTML fallback for a missing asset will break inference.
4. Open the site online. Wait for the service worker to activate and cache all files. Reload offline, run the sample again, and try a fictional questionnaire. External reference links still need internet access.

## Build the Android APK

The native wrapper is a small Java activity. The [packaging script](../scripts/package-android.mjs) invokes Android SDK tools directly. It does not use Gradle.

| Requirement | What to check |
| --- | --- |
| JDK 21 | Set `JAVA_HOME` to the JDK root. Check its `bin` folder for `java`, `javac`, `jar` and `keytool`. |
| Android SDK | Set `ANDROID_HOME` to the SDK root. `ANDROID_SDK_ROOT` is a fallback. |
| SDK Platform 35 | Confirm `platforms/android-35/android.jar` exists under the SDK root. |
| Build Tools 35.0.0 | Confirm `build-tools/35.0.0` contains `aapt2`, `zipalign` and the D8 and APK signer JARs in `lib/`. |

Use the [Android SDK Manager](https://developer.android.com/studio/intro/update#sdk-manager) to select the platform and tools. Open a new terminal after changing environment variables.

```sh
npm run android
```

This builds the web app, compiles the Java activity and resources, packages the assets, aligns the APK, then signs it. Successful output ends with **Development APK ready at** and the path to `Mesa-Android.apk`. The script verifies the signature, alignment and every packaged web asset path.

The build creates a local development key at `.tools/mesa-debug.jks`. Keep keys out of Git. This development key is unsuitable for a production release. A fresh checkout generates its own key, so its APK may not install over a build signed elsewhere. Preserve any needed summaries before uninstalling. The application ID `app.mova.posture` and original storage key were retained when the visible name changed to Mesa for continuity with existing installs.

<details>
<summary>Portable build tools</summary>

If the environment variables are unset, the script looks for a JDK under `.tools/jdk/<jdk>/`, a platform folder containing `android.jar` under `.tools/platform/`, and a build-tools folder under `.tools/tools/`. Use one matching subfolder in each location. These binaries are not part of the repository.

</details>

## Run the checks

Run the first two commands after `npm run build`. The third requires the APK from `npm run android`. Browser tests default to Microsoft Edge. To use an installed copy of Chrome instead, set `BROWSER_CHANNEL=chrome` in your shell, for example `$env:BROWSER_CHANNEL = 'chrome'` in PowerShell.

```sh
npm test
npm run test:ui
npm run test:apk
```

| Command | What it exercises |
| --- | --- |
| `npm test` | Joint geometry, visibility checks, multiple poses, body areas, timing choices and loss-of-skill guidance. |
| `npm run test:ui` | Production preview on port 4181, responsive widths, offline reload, emergency messaging, real model inference, consent, simulated camera, local storage, deletion and network requests. |
| `npm run test:apk` | Extracts APK assets with `tar`, runs them at the Android virtual origin in Chromium and checks the example. It also refreshes the home and result screenshots under `docs/`. |

**Physical device checks still matter.** The browser harness does not run Android permission callbacks. On a test device, verify installation, camera allow and deny, file selection, cancellation, rotation, enlarged text, screen reader navigation, offline restart, save and deletion. Use the bundled demonstration photo and fictional check-in notes. Verify that a photo does not appear in History. Clinical, privacy, regulatory and accessibility review would be needed before a pilot with real participants.

### Refresh the illustrated walkthrough

After `npm run build`, run `node docs/capture.mjs`. This uses a fresh Playwright browser context on port 4192 and disconnects it from the network after the app is cached. It exercises the sample, upload, recovery, questionnaire and deletion paths with the licensed yoga photo and fictional notes. Review the updated screenshots in `docs/images/` before committing. The release QR code and downloadable PDF are separate assets. Check their links and version whenever publishing another release.

## How a check-in works

| Location | Responsibility |
| --- | --- |
| [src/main.tsx](../src/main.tsx) | Navigation and explicitly saved text summaries in local storage. |
| [src/photo.tsx](../src/photo.tsx) | Camera and image picker, permission confirmation, local preview and joint overlay. |
| [src/pose.ts](../src/pose.ts) | Pose estimation and descriptive comparisons of image angles. |
| [src/observations.ts](../src/observations.ts) and [src/checkin.tsx](../src/checkin.tsx) | Guided questions, alert text, summaries, copying and deletion. |
| [src/library.tsx](../src/library.tsx) | Learning resources, privacy information and future device concepts. |
| [android/MainActivity.java](../android/MainActivity.java) | Local WebView origin, camera requests, photo picker and external reading links. |
| [scripts/cache.mjs](../scripts/cache.mjs) | Web app asset cache for offline use. |

The [Android manifest](../android/AndroidManifest.xml) requests camera access and omits the internet permission. The web app fetches its own files when served online. Photo analysis runs in memory on the device. Saved entries contain text, timestamps and entry metadata, without the source image or landmark coordinates. Local history has no separate password or app-level encryption. Clipboard copies are outside the app.

### Interpreting the model output

Mesa uses [MediaPipe Pose Landmarker](https://ai.google.dev/edge/mediapipe/solutions/vision/pose_landmarker/web_js) in image mode with the bundled [Lite float16 model](https://storage.googleapis.com/mediapipe-models/pose_landmarker/pose_landmarker_lite/float16/1/pose_landmarker_lite.task). The model SHA-256 is `59929e1d1ee95287735ddd833b19cf4ac46d29bc7afddbbf6753c459690d574a`.

1. The app checks the shoulder, elbow and wrist for each arm and the hip, knee and ankle for each leg. It excludes low-visibility, off-frame or very short segments. It declines a result if it detects multiple people or cannot use any joint. It can miss additional people.
2. It computes the included angle in image pixels and rounds the displayed values to the nearest five degrees. Positions are sorted by horizontal position in the image. The questionnaire instead uses the person’s own left and right.
3. A difference of at least 25 degrees yields a description of one side appearing more bent. Otherwise, if both angles are below 145 degrees, it describes both as bent. The remaining paired angles are described as similar. A single usable side gets a partial reading.

These thresholds control wording only. They have no established clinical significance. A 2D image cannot measure muscle tone, diagnose cerebral palsy or determine the timing of an injury. Performance in infants, children and people with atypical postures or mobility aids is unestablished. Review the [model card](https://storage.googleapis.com/mediapipe-assets/Model%20Card%20BlazePose%20GHUM%203D.pdf) for additional limitations.

[Third-party notices](../public/THIRD_PARTY_NOTICES.txt) · [Photo and icon credits](illustrations.md) · [Back to the README](../README.md)
