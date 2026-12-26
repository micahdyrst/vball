# Putting Courtside on the App Store

Courtside is a complete web app. The App Store only accepts native apps, so the web app is wrapped with Capacitor, a free tool that puts it inside an iPad and iPhone app.

## What you need
- A Mac with Xcode (free from the Mac App Store).
- An Apple Developer account: $99 per year, at developer.apple.com/programs.
- Node.js installed on the Mac.

## Steps
1. Open `native/capacitor.config.json` and change `appId` to something unique you own, such as `com.yourname.courtside`.
2. In Terminal: `cd native`, then `npm install`, then `npm run ios:add`, then `npm run ios:sync`, then `npm run ios:open`.
3. In Xcode: choose your Team under Signing, set the app icon to `icons/icon-1024.png` (Assets > AppIcon), and set both iPhone and iPad as targets.
4. Run it on your iPad and test everything, especially drag and drop, the photo picker, Back up now (share sheet) and printing.
5. In App Store Connect (appstoreconnect.apple.com): create the app, add screenshots from the iPad, and fill in the listing.
6. In Xcode choose Product > Archive, then Distribute App to upload. Submit for review.

## Listing details to prepare
- **Privacy:** answer "Data not collected". Courtside has no accounts, no analytics and no network requests with your data. Use the privacy policy at `privacy.html`, hosted at a public web address (your GitHub Pages link works). Add your support email to that page first.
- **Age rating:** the app has no objectionable content. It stores information about players, so mention in the description that data stays on the device.
- **Screenshots:** iPad 13" and iPhone 6.9" sizes are required. Use the demo season (Season analytics > Load simulated season) so the screens have data.
- **Support URL:** a page with your contact details.

## The main review risk
Apple can reject apps that are only a website in a frame (guideline 4.2, "minimum functionality"). Courtside has a good case: it works fully offline, stores data on the device, uses the camera and photo library, shares and prints files, and is a purpose-built tool, not a view of a website. To strengthen it:
- Write review notes saying it is an offline-first coaching tool with local data, and give the reviewer the demo season steps.
- Consider adding native Share and Filesystem plugins in Capacitor for backups, and a native haptic tap on scoring.

## Not done yet
This folder is set up but has not been built in Xcode, because that needs a Mac. Expect small fixes when you first run it on a real iPad.

## If you turn accounts on
The App Store privacy answers change: the app then collects names, email addresses and user content linked to a person. Account deletion is already in the app, on the Account tab.
