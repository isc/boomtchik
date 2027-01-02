# Boomtchik — iOS wrapper

Safari has no Web MIDI, so on an iPad the game in a browser only plays by
touch — and an iPad on the music stand is the device it is meant for. This
directory is a small native app that closes the gap, ported from
[Arabesque](https://github.com/isc/arabesque)'s:

- a full-screen **WKWebView** loads the game as it is online, unchanged;
- **CoreMIDI** collects MIDI on the native side, from a kit on USB or on
  Bluetooth;
- an injected script (`Boomtchik/Resources/webmidi-shim.js`) emulates
  `navigator.requestMIDIAccess`, so `public/js/midi/input.js` works as it is;
- the game's settings open the system **Bluetooth MIDI pairing** sheet
  (`CABTMIDICentralViewController`) through that same bridge — needed because
  iOS pairs Bluetooth MIDI devices per app, not in Settings;
- a second script (`wakelock-shim.js`) does for `navigator.wakeLock` what the
  first does for MIDI, so the screen stays on while the hands are on the
  sticks.

**Status: it builds and launches on an iPad simulator** (the `iOS` workflow,
on every pull request that touches this directory), and the two shims are
tested with the game's own MIDI module on top (`test/webmidiShim.test.js`,
`test/wakeLockShim.test.js`). **Nothing here has met a real iPad or a real kit
yet**: see [Not verified yet](#not-verified-yet).

## Where the game comes from

The app loads <https://isc.github.io/boomtchik/>; it does not carry a copy of
`public/`.

- **The game changes far more often than the wrapper will.** Loaded from the
  site, every merge to `main` is on the iPad within minutes, without closing the
  app (`public/js/update.js`). Bundled, every
  new level would be an Xcode build and an install, cable in hand.
- **One game, not two.** The iPad plays the very files Chrome on Android
  plays, the ones the tests ran on.
- **A bundle is not simply `public/` copied.** A WKWebView refuses ES modules
  and `fetch` from `file://`, so a bundled game needs a custom URL scheme and a
  handler to serve it — native code that only exists to imitate a web server.
- **Timing is not at stake.** Once loaded, the game runs on the device either
  way; nothing a hit goes through touches the network.

The price is the network: a launch needs it, and an offline one lands on the
retry screen (`ViewController`), which reloads by itself when the app comes
back to the foreground. That is the right price for a kit that lives at home.
When the game gets its service worker (`docs/conception.md` §8), the wrapper
gets offline launches with it, at the cost of one opt-in: `WKAppBoundDomains`
in `project.yml` plus `limitsNavigationsToAppBoundDomains` in
`ViewController`, as Arabesque's wrapper has them.

Progress is kept in the webview's `localStorage`, under the site's origin: it
survives app updates, and is lost if the app is deleted — or if the game moves
to another domain, which is a reason to settle the domain before the first
long-lived save.

For development against a local server, point `BoomtchikWebAppURL`
(`project.yml`) at your machine, e.g. `http://<your-mac>.local:4780` —
`NSAllowsLocalNetworking` is already on.

## How the bridge works

```
kit ──CoreMIDI──▶ MIDIBridge.swift ──evaluateJavaScript──▶ webmidi-shim.js ──▶ midi/input.js (unchanged)
                                    ◀──messageHandlers────  pairBluetooth(), output.send()
```

- Native → JS: `window.__boomtchikMIDI.setPorts([...])` pushes the current
  device list, again every time it changes — a Bluetooth kit always arrives
  after the page — and `window.__boomtchikMIDI.receiveMIDI(id, bytes, playedAt)`
  delivers a message to its input port.
- JS → native: `webkit.messageHandlers.midiBridge` carries `{type: 'ready'}`
  (asks for the port list), `{type: 'pair'}` (open the pairing sheet) and
  `{type: 'send', id, data}` (MIDI output: the game has the module play the
  elements to recognise and the sequences to repeat).
- The shim exposes the pairing as `window.__boomtchikMIDI.pairBluetooth()`,
  and its presence is the one thing the game knows about the app
  (`bluetoothPairing` in `public/js/midi/input.js`): it shows « Appairer en
  Bluetooth » in the settings, in place of « Chercher ». The user
  agent could not say — an iPad claims to be a Macintosh.

### When a hit happened

The game dates a hit by its message's `timeStamp`, on the clock of
`performance.now()`. Stamped on arrival in the page, a hit would be dated late
by however long the page took to hear of it: a hop between threads, a call
into the web process, and a main thread that may be busy drawing.

So native sends the time **CoreMIDI** gives each message, and the shim brings
it onto the page's clock. Neither side can read the other's clock — host ticks
there, `performance.now()` here — but both can read the time of day: native
sends `playedAt` in milliseconds since 1970, and the shim takes how long ago
that is (`Date.now() - playedAt`) off `performance.now()`. Nothing is learnt
and nothing is kept: a hit delivered late is still dated when it was played,
and never after its arrival. The page's time of day counts in whole
milliseconds, which is the precision of the result.

## Keeping the screen on

The game asks for a screen wake lock on its first tap. WebKit grants none in a
`WKWebView` (webkit.org/b/254545), silently. `wakelock-shim.js` replaces
`navigator.wakeLock` with one that records what the page holds, and
`ViewController` sets `isIdleTimerDisabled` from it.

Native **follows the page** rather than switching the idle timer off for good,
so that the day the game lets go of its lock — on a menu left open — the iPad
sleeps here as it does in Chrome, with no code of its own. And it **polls**
`window.__boomtchikWakeLock.held` (every ten seconds, and on every return to
the foreground) rather than being told: a document replaced by a reload never
gets to give its lock back.

The shim **defines** `navigator.wakeLock` rather than assigning it: the
attribute is readonly, an assignment throws in strict mode, and the page would
keep talking to the implementation that grants nothing.

## Building

A Mac with Xcode 15 or later and [XcodeGen](https://github.com/yonaskolb/XcodeGen)
(`brew install xcodegen`). The Xcode project is generated, not committed:

```bash
cd ios
xcodegen generate
```

For a simulator, unsigned — what the `iOS` workflow does before it launches
the app on an iPad simulator and keeps a screenshot:

```bash
xcodebuild -project Boomtchik.xcodeproj -target Boomtchik -sdk iphonesimulator -configuration Debug build CODE_SIGNING_ALLOWED=NO SYMROOT="$PWD/build"
```

If `xcodebuild` answers that it "requires Xcode", the command line tools are
selected instead of Xcode: prefix the command with
`DEVELOPER_DIR=/Applications/Xcode.app/Contents/Developer`.

A simulator has no MIDI device: it shows that the app builds, launches and
loads the game, nothing about the kit.

## Installing with TestFlight

No cable, no Mac, no Developer Mode: the `TestFlight` workflow archives, signs
and uploads the app, and the iPad installs it from Apple's TestFlight app. It
runs by hand (*Actions → TestFlight → Run workflow*, once it is on `main`), and
is only needed when `ios/` changes or a build nears its end: the game itself is
loaded from the site.

**Once, to set it up** (a paid Apple Developer membership is needed):

1. Register the bundle identifier `app.boomtchik.Boomtchik` (*Certificates,
   Identifiers & Profiles*, or the API).
2. Create the app in App Store Connect (*Apps → +*) with that identifier.
   Apple's API cannot do this one. The name has to be free on the App Store.
3. Give the repository three secrets: `APPSTORE_KEY_ID`, `APPSTORE_ISSUER_ID`
   and `APPSTORE_PRIVATE_KEY` (the whole `.p8`), from an App Store Connect API
   key with the **Admin** role — a lesser one cannot sign in the cloud. The key
   is the team's: the one that ships another app does for this one.
4. After the first upload, add the testers in the app's *TestFlight* tab. An
   **internal** tester is a user of the App Store Connect account and gets each
   build as soon as Apple has processed it; anyone else is **external**, and
   waits for a beta review.

**A build stops opening 90 days after its upload.** Run the workflow again
before that, with nothing changed; installed over the old one, the new build
keeps the progress.

`PrivacyInfo.xcprivacy` is there for the upload: App Store Connect refuses an
app that reads the system's boot clock, as `MIDIBridge` does to date a hit,
without a declared reason.

**Not tried yet**: the workflow is Arabesque's, trimmed, and its first run for
Boomtchik is still to come.

## Installing by cable

1. **Signing.** The team in `project.yml` (`DEVELOPMENT_TEAM`) is the
   author's; a fork puts its own. With a paid Apple Developer membership an
   install lasts a year; with a free Apple ID, seven days.
2. **The iPad.** Plug it into the Mac and trust the computer. On iPadOS 16 and
   later, switch on *Settings → Privacy & Security → Developer Mode* (the entry
   appears once the iPad has been seen by Xcode; it asks for a restart).
3. **Run.** `open Boomtchik.xcodeproj`, pick the iPad as the destination, and
   Run (⌘R). Xcode registers the device and the bundle identifier
   (`app.boomtchik.Boomtchik`) and makes the provisioning profile on the way.

Without opening Xcode:

```bash
xcodebuild -project Boomtchik.xcodeproj -scheme Boomtchik -destination 'generic/platform=iOS' -allowProvisioningUpdates build SYMROOT="$PWD/build"
```

```bash
xcrun devicectl device install app --device <name or identifier, from `xcrun devicectl list devices`> build/Debug-iphoneos/Boomtchik.app
```

## Connecting the kit

- **USB**: plug the module into the iPad. It is picked up by itself, also when
  plugged in after launch.
- **Bluetooth** (the Boss BT-DUAL on a Roland module): in the game, the gear,
  then « Appairer en Bluetooth », and choose « TD-02 MIDI » in the system sheet.
  The adapter is only listed in pairing mode: hold its button until the light
  blinks fast. The sheet closes by itself the moment the kit turns up as a MIDI
  source; the app remembers the pairing.
- **The app's sound into the module** is another link: Bluetooth *audio*,
  paired in iOS Settings like headphones. The pairing sheet above is for MIDI
  alone.

## Not verified yet

Everything below needs the iPad and the kit; none of it could be tried on a
simulator.

- **A hit reaches the game**, on USB and on Bluetooth: the right character
  jumps, and the settings show the module's name and the last note.
- **Pairing**: the sheet opens from the settings, lists the BT-DUAL, closes by
  itself once paired, and the kit comes back by itself at the next launch.
- **MIDI and audio through the BT-DUAL at the same time** — the open question
  of `docs/conception.md` §12 — and how late the app's sound is in the
  headphones.
- **Latency and the timestamps**: that the time CoreMIDI gives a Bluetooth hit
  is the time it was played, and how late a hit is seen and heard.
- **MIDI output**: that the module plays the notes it is sent. In the settings,
  the speaker button of each pad sends one.
- **The sound with the iPad on silent.** WebKit plays Web Audio — the voice,
  the chimes — as ambient sound, which silent mode mutes. If the game is mute
  with the bell crossed out, that is why; the fix is on the page
  (`navigator.audioSession.type = 'playback'`), and waits for a device to be
  heard on.
- **The screen stays on** through minutes of playing without a touch, and
  sleeps again once the app is left.
- **The safe areas**: nothing of the game under the status bar or the home
  indicator, in both orientations.

## Icon

`Boomtchik/Assets.xcassets/AppIcon.appiconset/icon-1024.png` is Boom, from
`public/favicon.svg`, with what Apple asks of an icon: a background to the
edges (iOS rounds the corners itself) and no alpha channel. To make it again
after the favicon has changed, wrap the favicon's shapes in

```svg
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64">
  <rect width="64" height="64" fill="#FFF3D9"/>
  <g transform="translate(32.5 33) scale(0.8) translate(-32.5 -33)">…</g>
</svg>
```

render it at 1024 px (`rsvg-convert -w 1024`, or a browser screenshot), and
drop the alpha channel (`convert icon.png -alpha off`).

## Later

- **Offline launches**, with the service worker (see above).
