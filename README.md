# <img src="public/icon-192.png" alt="" width="36"> Mesa

Mesa helps you describe posture and movement before a visit with a care team. Check the positions of elbows and knees in a photo, or answer seven questions about what happens during everyday activities.

**[Download for Android](https://github.com/Dark-0code/mesa/releases/download/v0.1.2/Mesa-Android.apk)** · [Installation help](docs/install.md) · [Illustrated walkthrough](docs/guide.md) · [Offline guide (PDF)](https://github.com/Dark-0code/mesa/releases/download/v0.1.2/Mesa-User-Guide.pdf) · [Developer setup](docs/development.md)

![Mesa home banner with a father and son smiling at each other. The app helps people record what they notice for their care team.](docs/images/welcome.png)

> [!IMPORTANT]
> Mesa is a prototype. It cannot diagnose or rule out cerebral palsy, determine a subtype or severity, or tell when an injury occurred. Discuss concerns with a qualified clinician. [How cerebral palsy is assessed](https://www.cdc.gov/cerebral-palsy/about/index.html)

## Try Mesa without a personal photo

1. On **Home**, tap **Photo analysis**.
2. Tap **Try an example photo**, then **Analyse photo**. The example shows a person demonstrating a yoga pose. You do not need to copy it.
3. Check the coloured dots against the visible joints. In the example, one knee looks more bent and the elbow angles look similar. Nothing is saved.

<p align="center">
  <a href="docs/mesa-mobile.png"><img src="docs/mesa-mobile.png" width="30%" alt="Home screen with Photo analysis and Guided questions"></a>
  &nbsp;
  <a href="docs/images/photo-start.png"><img src="docs/images/photo-start.png" width="30%" alt="Photo analysis screen with Try an example photo below the two photo buttons"></a>
  &nbsp;
  <a href="docs/images/markers.png"><img src="docs/images/markers.png" width="30%" alt="Example result showing markers over the shoulders, elbows, wrists, hips, knees and ankles"></a>
</p>

[Home photo](https://www.pexels.com/photo/happy-black-father-looking-on-little-laughing-sun-5240498/) by Anete Lusina on Pexels. [Warrior II photo](https://commons.wikimedia.org/wiki/File:Virabhadrasana_II_-_Warrior_II_Pose.jpg) by lululemon athletica, [CC BY 2.0](https://creativecommons.org/licenses/by/2.0/). Mesa adds the joint markers to the result.

## Choose a task

| I want to… | Where to start |
| --- | --- |
| Install the app on my phone | [Android download and installation](docs/install.md#android) |
| Use a camera or a photo from my library | [Prepare a photo and check the markers](docs/guide.md#use-your-own-photo) |
| Describe a bent arm or both legs over time | [Work through a fictional check-in](docs/guide.md#answer-the-guided-questions) |
| Bring a summary to an appointment | [Save, copy or delete a check-in](docs/guide.md#save-copy-or-delete-a-check-in) |
| Explore cerebral palsy and assistive devices | [Learn and Devices](docs/guide.md#learn-and-devices) |
| Fix a camera, model or storage issue | [Troubleshooting](docs/install.md#troubleshooting) |

## Privacy and availability

The [Android prerelease](https://github.com/Dark-0code/mesa/releases/tag/v0.1.2) includes the model and works offline. No account is required. Mesa processes photos on your device and saves only text when you choose **Save check-in**. Anyone with access to the same app or browser profile may be able to read it. Keep personal information out of public GitHub issues.

The web version needs a local server or a separate HTTPS deployment. This repository does not host a live app or a native iPhone download. The Android package and web assets have been checked, but installation and camera permissions on a physical phone remain unverified.

## Run from source

With Git, Node.js 24 or newer and npm installed, run these commands in a terminal.

```sh
git clone https://github.com/Dark-0code/mesa.git
cd mesa
npm ci
npm run dev
```

Open the local address Vite prints. The [developer guide](docs/development.md) covers offline builds, Android packaging, automated tests, how the angle descriptions work and the checks still needed before real-world use.

[View the PDF on GitHub](output/pdf/Mesa-User-Guide.pdf) · [Third-party notices](public/THIRD_PARTY_NOTICES.txt) · [Photo and icon credits](docs/illustrations.md)
