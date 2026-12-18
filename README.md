# Mesa

Mesa is a mobile prototype for people and families who want to describe posture and movement to a care team. It includes an offline Android build and an installable web app.

[Android development APK](https://github.com/Dark-0code/mesa/releases/download/v0.1.1/Mesa-Android.apk) · [Home preview](docs/mesa-mobile.png) · [Example results](docs/mesa-photo.png)

## Try the app

On an Android phone, open the APK to install the development build. The minimum is Android 8. Use a current Android System WebView with WebAssembly and WebGL 2 support. The app requests camera access only when you choose the camera. If the camera is unavailable, try the system image picker or guided questions.

1. Choose **Photo analysis**, then **Try an example photo** and **Analyse photo**. The example is a generated photograph of an adult. The app runs the same pose estimator on this example and the user's photos.
2. Check whether the marker dots match the visible joints. The example should show one elbow as more bent, with similar knee angles. The side names describe the viewer's image, which may be mirrored. The example isn't saved.
3. Choose **Guided questions**. Describe the side, movement, first observation, frequency and impact on everyday life. Review the summary, then save it or copy the text if useful.
4. Open **History** to read or remove saved summaries. **Learn** covers movement patterns, developmental timing and asking for an assessment. **Devices** describes potential future work on arm support, seating and mobility.

## Clinical scope

Mesa has no clinical validation. It does not diagnose or exclude cerebral palsy (CP), assign a CP subtype, estimate risk, grade severity, determine cause, date an injury or prescribe a device. The questions are observation prompts with no medical scoring. A side or joint position by itself does not identify a condition. Developmental assessment requires professional evaluation. The app distinguishes the first time a pattern was noticed from the possible timing of changes to the developing brain.

For sudden weakness, facial drooping or speech difficulty, seek emergency care immediately, including if symptoms stop. Seek prompt clinical assessment for loss of previously acquired skills. Contact a clinician for concerns regardless of any app result.

The educational material draws on the [CDC overview of CP](https://www.cdc.gov/cerebral-palsy/about/index.html), [NICE assessment guidance](https://www.nice.org.uk/guidance/ng62/chapter/Recommendations), [AACPDM early detection pathway](https://www.aacpdm.org/publications/care-pathways/early-detection-of-cerebral-palsy), [NIH information on CP](https://www.ninds.nih.gov/health-information/disorders/cerebral-palsy) and [NHS guidance on sudden stroke symptoms](https://www.nhs.uk/conditions/stroke/symptoms/).

## On-device estimation and privacy

- React, TypeScript and Vite run locally in a browser or Android WebView. The Android shell serves bundled resources under a virtual HTTPS origin. It has no INTERNET permission and opens external reading links in the system browser.
- Mesa uses [MediaPipe Pose Landmarker](https://ai.google.dev/edge/mediapipe/solutions/vision/pose_landmarker/web_js) in image mode with the [Lite float16 model](https://storage.googleapis.com/mediapipe-models/pose_landmarker/pose_landmarker_lite/float16/1/pose_landmarker_lite.task). The model file has SHA-256 `59929e1d1ee95287735ddd833b19cf4ac46d29bc7afddbbf6753c459690d574a`. The runtime and model are included in the app. [Model card](https://storage.googleapis.com/mediapipe-assets/Model%20Card%20BlazePose%20GHUM%203D.pdf) and [third-party notices](public/THIRD_PARTY_NOTICES.txt).
- Photo analysis uses shoulder–elbow–wrist and hip–knee–ankle coordinates. It omits incomplete, low-visibility, very short or off-frame segments. It declines to interpret an image when no reliable joint is visible or when multiple people are detected. Detection can miss extra people. Use a photo of just one consenting person.
- The included angle is computed in image pixels and rounded to the nearest five degrees. A difference of at least 25 degrees produces an asymmetry description. Otherwise, two angles below 145 degrees are described as bent. These are unvalidated interface heuristics. They carry no clinical significance. A 2D projection cannot measure muscle tone or explain why a limb is held in a particular way.
- The estimator can be wrong even with high model visibility. Camera angle, clothing, supports, occlusion and limb proportions can distort estimates. Performance in infants, children and people with atypical postures or mobility aids is unestablished. Use guided questions if markers are misplaced. Never remove necessary supports or force a pose.
- User photos and joint coordinates remain in memory during the workflow. No user photos are saved to history or sent to a server. Selecting an existing photo leaves the original in the user's library. Users must confirm permission before analysis. Use appropriate guardian consent for children.
- Only explicit saves write summaries to the app's local storage. History has no separate password or app-level encryption. Others using the same device profile may see it. Avoid identifying information. Clearing site data, uninstalling or deleting entries may remove history permanently. Copies in the clipboard or shared elsewhere are outside Mesa's control.

## Run from source

Use Node 24 or newer and npm. Run the following in the project folder.

```sh
npm ci
npm run dev
```

For the offline production web app, run `npm run build` and then `npm run preview -- --host 127.0.0.1 --port 4173`. Open [the preview on this computer](http://127.0.0.1:4173). The development server does not enable the offline service worker. For a mobile browser, serve the contents of `dist/` at the root of a secure HTTPS origin. Give the service worker time to cache the model and runtime before going offline. Use the browser's install option or Add to Home Screen. No iOS native package or public hosting is included.

### Android build

Run `npm run android`. The build script expects JDK 21 through JAVA_HOME and an Android SDK with platform 35 and Build Tools 35.0.0 through ANDROID_HOME. It also supports portable tools under `.tools/jdk/<jdk>/`, `.tools/platform/android-35/` and `.tools/tools/<build-tools>/`, which are available in the original workspace. It compiles the web app, Java and resources, packages all assets, aligns the APK, signs with a local development key and verifies the signature and asset paths. Preserve the local key in `.tools/mesa-debug.jks` if testing in-place updates. Do not use the development key for distribution.

### Checks

```sh
npm test
npm run test:ui
npm run test:apk
```

Build the APK first. Browser tests use Playwright with Edge by default. Set BROWSER_CHANNEL to another installed Chromium channel if needed. The UI checks cover phone and tablet widths, safety prompts, offline reload, model inference, invalid images, simulated camera capture, saving, deleting and network isolation. The APK test uses tar to extract the signed package's assets and exercises them in Chromium at the same virtual origin. It does not execute the native Android wrapper.

Before a pilot, test installation, runtime permissions, including denial, the gallery and camera, large fonts, device rotation, offline restarts, data deletion and assistive technologies on actual devices. Arrange clinical, accessibility, privacy and regulatory review for the intended use. Evaluate model failure rates on appropriately consented representative images. Future hardware work would begin with user-defined goals and supervised design and safety evaluation. No assistive device is bundled or controlled.

[Image generation notes and prompts](docs/illustrations.md)
