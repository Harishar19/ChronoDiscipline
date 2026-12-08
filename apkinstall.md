# Install ChronoDiscipline on your Android phone

## Download the APK

1. Connect your phone to the same Wi-Fi network as the computer hosting the APK.
2. On your phone, open this chat and tap this link:

   [Download ChronoDiscipline.apk](http://10.0.103.102:8765/ChronoDiscipline.apk?token=d9270f6f1ac84e179ed50c4e87ed6cf0)

3. If tapping the link does not start the download, copy it into Chrome on your phone.
4. Wait for the download to finish. The file should be named `ChronoDiscipline.apk` and appear in **Downloads**.

The link is temporary. The computer hosting the APK must remain on, and your phone must stay on the same Wi-Fi. If Windows asks, allow the download server on the **Private network**.

**Emailing this link does not make it public.** The address starts with `10.` and is a private local-network address. It only works for devices that can reach this computer on the same network; it will not work over mobile data or another Wi-Fi network.

## Install the APK

1. On your phone, open **Files**, **My Files**, or **Downloads**.
2. Tap `ChronoDiscipline.apk`.
3. If Android blocks the install, tap **Settings** in the warning and enable **Allow from this source** for Files or Chrome.
4. Return to the installer and tap **Install**.
5. Tap **Open**, or find **ChronoDiscipline** in your phone's app list.

Only allow installs for the APK you downloaded from the link above. You can turn **Allow from this source** off after installing.

## If it does not download

- Check that your phone and computer are connected to the same Wi-Fi network.
- Turn off mobile data temporarily and avoid a guest Wi-Fi network; guest networks often block connections to computers.
- Keep the computer awake and the download link active.
- If the link still does not work, Windows Firewall or router isolation may be blocking the connection. Allow the download server on your Private network, and make sure the router does not isolate Wi-Fi devices.

## Send a link that works outside your Wi-Fi

To download over mobile data or a different Wi-Fi network, upload the APK to a cloud-storage account you control and email its sharing link:

1. On the computer, open File Explorer and go to the APK path shown below.
2. Upload `app-debug.apk` to your own Google Drive, OneDrive, or other cloud storage.
3. Use that service's **Share** option to create a link. Choose **Anyone with the link** only if you are comfortable with anyone who receives the link being able to download the APK. For more privacy, keep access restricted to your own account and use that same account on your phone.
4. Open the cloud-storage link on your phone, download the APK, and install it using the steps above.

## App data

The app runs independently and saves its data on this phone. It does not automatically sync with the website or transfer the website's existing data.

## Rebuild the APK after changing code

After you change the app code, run these commands in PowerShell:

```powershell
Set-Location 'D:\habit\frontend'
npm run build
npx cap sync android
$env:ANDROID_HOME = Join-Path $env:LOCALAPPDATA 'Android\Sdk'
$env:ANDROID_SDK_ROOT = $env:ANDROID_HOME
Set-Location '.\android'
.\gradlew.bat assembleDebug
```

The updated APK will be written to:

```text
D:\habit\frontend\android\app\build\outputs\apk\debug\app-debug.apk
```

The download link at the top serves this same APK file, so download it again after rebuilding. On the phone, open the new APK and choose **Update** if prompted. The Android project keeps the app identity the same so the existing app can be updated.

The APK contains the frontend app and uses on-device storage. Backend-only code changes are not included in this standalone APK.
