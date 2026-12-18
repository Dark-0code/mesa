# Install Mesa

[Back to the README](../README.md) · [Using Mesa](guide.md) · [Offline guide (PDF)](https://github.com/Dark-0code/mesa/releases/download/v0.1.2/Mesa-User-Guide.pdf) · [Troubleshooting](#troubleshooting)

## Android

Use an Android 8 or newer phone with an up-to-date Android System WebView. The Android package (APK) contains Mesa and its pose model, so you can run a check-in offline. This is a development build for testing. Physical phone installation and camera permissions still need verification.

<p align="center">
  <a href="https://github.com/Dark-0code/mesa/releases/tag/v0.1.2"><img src="images/download.png" alt="Scan to open the Mesa 0.1.2 release page on GitHub" width="164"></a><br>
  <em>Scan with an Android phone to open the release page.</em>
</p>

1. **Open the release.** On your phone, open [Mesa 0.1.2 on GitHub](https://github.com/Dark-0code/mesa/releases/tag/v0.1.2). If you’re reading this on another screen, scan the QR code with your phone. It opens that same release page.
2. **Choose the app file.** Under **Assets**, tap [Mesa-Android.apk](https://github.com/Dark-0code/mesa/releases/download/v0.1.2/Mesa-Android.apk) (13.3 MB). The ZIP and tar.gz links contain source code for developers.
3. **Install.** Open the completed download. If you trust this release and Android asks for permission, follow the prompt to allow this source for the installation. Tap **Install**, then **Open**. If your phone blocks the app or displays a security warning, stop and check the source. Keep Play Protect enabled.
4. **Review permissions.** If you temporarily allowed installation from your browser or file manager, turn that permission off again. On a Pixel, open **Settings → Apps → Special app access → Install unknown apps**, choose the app you used, then switch off **Allow from this source**. Names vary by phone. See [Google’s Android safety guidance](https://support.google.com/android/answer/9457058?hl=en) and [Pixel installation steps](https://support.google.com/pixelphone/answer/7391672?hl=en-GB).

<details>
<summary>Optional file check for the 0.1.2 APK</summary>

On Windows, run this in PowerShell from the folder containing the APK.

```powershell
Get-FileHash -Algorithm SHA256 -LiteralPath .\Mesa-Android.apk
```

Compare all 64 characters with the digest on the release page. Uppercase and lowercase letters are equivalent. Stop if they differ.

```text
23ff04ba18dcdf44c3ea82d31f0a5b81fe03a33f3feee879cecf3862e458c82c
```

</details>

## Check your installation

Open Mesa and tap **Photo analysis → Try an example photo → Analyse photo**. You can do this without granting camera permission or selecting a personal photo. Expect a picture with coloured joint markers and a short description. The example stays out of History.

<p align="center">
  <a href="mesa-mobile.png"><img src="mesa-mobile.png" width="30%" alt="Home screen. Photo analysis is the first purple card."></a>
  &nbsp;
  <a href="images/photo-start.png"><img src="images/photo-start.png" width="30%" alt="Try an example photo appears below Choose photo."></a>
  &nbsp;
  <a href="images/markers.png"><img src="images/markers.png" width="30%" alt="A successful example places yellow markers on the elbows and knees."></a>
</p>

[Photo and icon credits](illustrations.md) · [Warrior II photo](https://commons.wikimedia.org/wiki/File:Virabhadrasana_II_-_Warrior_II_Pose.jpg) by lululemon athletica, [CC BY 2.0](https://creativecommons.org/licenses/by/2.0/). Mesa adds the joint markers to the result.

To check offline use, close Mesa, disconnect from the internet and try the example again. Reconnect when you need external reading links.

## Web app and iPhone

This project includes the code for a web app. It has no public web deployment or native iPhone package. You need an HTTPS address from someone who has [deployed the web build](development.md#build-and-serve-the-web-app). Opening the repository itself shows project files.

- **Android with Chrome.** Open the deployed site. In Chrome’s menu choose **Install and create shortcut → Install**, or use the install option your version offers. [Chrome instructions](https://support.google.com/chrome/answer/9658361?co=GENIE.Platform%3DAndroid&hl=en)
- **iPhone with Safari.** Open the deployed site, tap **Share → Add to Home Screen**, enable **Open as Web App** if available, then tap **Add**. [Apple instructions](https://support.apple.com/guide/iphone/open-as-web-app-iphea86e5236/ios)

Keep the first visit online until the app has cached its files. Then reopen it offline to check. Browser storage is separate from the Android installation. Check-ins do not sync between them.

## Troubleshooting

| What you see | What to try |
| --- | --- |
| A ZIP file or a folder of code | Return to the [release](https://github.com/Dark-0code/mesa/releases/tag/v0.1.2) and select **Mesa-Android.apk**. |
| Android refuses an update | Check the source and version. Independently built packages may use different signing keys. Copy any summaries you need before considering removal. Uninstalling can erase local history. |
| The camera won’t open | Check the camera permission for Mesa or the website. Try **Choose photo** or **Guided questions**. |
| The image won’t open | Try a JPEG or PNG up to 25 MB. Some phones cannot decode every photo format. |
| **Analyse photo** is grey | For your own photo, confirm permission only if you have it. Otherwise tap **Discard photo** and use questions. |
| The joint markers are missing or misplaced | Use one well-lit person, with the relevant joints in view. Keep usual supports in place. Skip the photo if framing is difficult. |
| The model cannot run | Try the built-in example. Update Android System WebView or your browser, reopen Mesa and try again. Guided questions work without the model. |
| The web app fails offline | Reconnect, open the production site and allow it to finish caching. The development server does not offer offline installation. |
| A check-in is missing | Use the same device and app or browser profile. Only **Save check-in** creates a history entry. The built-in example cannot be saved. |

<img src="images/retry.png" width="350" alt="No clear pose was found. The message includes a Use guided questions link.">

If you report a problem in [GitHub Issues](https://github.com/Dark-0code/mesa/issues), include the device model, Android or browser version, steps to reproduce and what happened with the **built-in example**. Issues are public. Leave out names, personal photos, private summaries and medical details.

[Continue to the illustrated walkthrough →](guide.md)
