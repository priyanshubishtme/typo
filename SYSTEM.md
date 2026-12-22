# Typo and Veyra beta • Owner guide

[Play Typo](https://priyanshubishtme.github.io/typo/nightshift/) · [Open Veyra](https://priyanshubishtme.github.io/typo/nightshift/studio/) · [Windows x64 installer](https://priyanshubishtme.github.io/typo/nightshift/VeyraSetup.exe) · [Tester guide](VEYRA.md)

## Pick the right version

| Goal | How to start on the owner PC | What controls access |
|---|---|---|
| Try the latest website | Open Typo above. Choose Veyra or go directly to [Courses](https://priyanshubishtme.github.io/typo/nightshift/studio/#app/courses). Paste a tester link from `%LOCALAPPDATA%\Typo-Veyra\Invitations.html`. | The static preview uses encrypted packages and local progression. Only send a tester their own link. |
| Manage a learner’s app downloads | Open `Veyra Server.html` in the same private folder for Creator. For a learner visit [the local desktop](http://127.0.0.1:4391/) and paste their invitation. If offline, start `Start-Veyra.cmd` in the beta checkout first. | The [managed desktop](server/desktop/README.md) checks the seat, exercise outputs, sequence and UTC date before serving protected apps. |
| Run Linux programs | Open `Linux Lab.html` in the private folder. If offline run `Start-Linux.cmd` in the checkout, then reopen the file for the new secret. | A [separate VM](server/lab/README.md) allows one trusted browser connection. Select RAM and a persistent disk. Save under `~/Drive` and reopen the same disk size. |

These launchers assume the prepared owner machine. Keep each server console open and press Ctrl+C there to stop it. Never share the private folder. Saves are separate across website addresses, browser profiles and the Windows app. Use Creator for inspection and a different tester seat for a paced trial.

### First session

1. Open Academy to start your 90-day build. Use [Courses](COURSES.md) for guided side projects. Each project has its own schedule.
2. Open Devices and play a test sound. Allow camera or microphone access only when prompted by the feature you choose. Look for the live level meter, capture a picture, then stop the devices. Open Photos to view the local copy. Use localhost or HTTPS and check browser permissions if a device is unavailable.
3. Use the window switcher to return to your project. In Typo, use Typing test for programming practice. In Arcade choose the round length, frame and scanlines before starting. Use the screen control to enter or leave full screen. Unknown Typo routes offer a way back to the station or arcade.

## Browser-first beta

[Watch Typo](https://priyanshubishtme.github.io/typo/nightshift/first-flight.webm) · [Watch your first build](https://priyanshubishtme.github.io/typo/nightshift/studio/first-build.webm) · [Linux server configuration](server/README.md)

Both captioned videos are recordings of the app. In Typo open the guide on Station. In Veyra open Help in the top bar. The videos load on demand and require a connection on first use.

**Unlocks** depend on installed Academy builds. Focus unlocks after 3, Board after 10, Sketch after 20, Calculator after 30, Keys after 40 and Soundscape after 50. Already installed apps remain available. Offline preparation can cache encrypted files before their corresponding tools are usable. Creator can open every tool immediately.

**Projects** after build 20 include the guest shell, the Academy Redis lab and a Linux connection under App Store. In Redis lab implement SET, GET, INCR and DEL in sequence. Each handler has three checks. Run SET stars 9, GET stars, INCR stars and DEL stars to inspect the replies and memory. Drag command chips or click them. Your handler code persists. The example store lasts only for the lab session. This teaches command behavior in JavaScript. It does not start a Redis service.

**Server computing** needs a separate private Linux host. GitHub Pages supplies the browser client. The server supplies RAM and CPU. See [the Docker guide](server/README.md) for authentication, limits, connection, file transfers and shutdown. Veyra stores the last server address in tab session storage and removes it on Disconnect. Remote applications have their own data practices. The Linux session can outlive the connection.

## Where to start

- For a typing session, open Typo, choose 2D or 3D and try the guide. Take the placement test, practise a row and aim for 95% before advancing. The story follows Kabir and Mira. Explore the island map, restore systems, try Titan Hunt or play Arcade. Use timed tests to compare practice over time.
- In Flight Log choose **Practise** to work on a missed key. With no errors, repeated slow transitions guide the next drill. With little data you get a rhythm exercise. A drill from a result uses that attempt. Flight Log uses accumulated statistics.
- For coding, use the **Veyra OS · Beta** link on Typo’s home screen. The two experiences share navigation. Each has independent progress.
- On the owner PC, open **Veyra Creator** from Start to inspect the finished build. **Veyra Beta** starts the regular Windows application. It can resume the active invitation in its existing session. Use **Veyra → Lock workspace** before changing seats.

## What is the invitation code?

There is no shared passphrase. On the owner PC, enter `%LOCALAPPDATA%\Typo-Veyra` in File Explorer. Open `Invitations.html`. Each field contains the complete private link. The code is everything after the # including the two digits and the dot. The invitation screen accepts the whole link. To launch the hosted Creator edition directly, open `Open Veyra.html`.

| Invitation | Initial workspace | Intended use |
| --- | --- | --- |
| 01 | Creator, all 90 functions and six tools available | Inspect and edit the complete project. Keep this link private. |
| 02–06 | Learner, starting with day one | Give one complete link to each tester. Each person should use a separate browser or Windows profile. |

An invitation grants access to a compiled edition. It does not recover a save. The owner link and all five tester links are different. **All learner invitations on the same browser profile and origin share one learner save.** Changing seats is not account switching. Anyone with a link can use it. Copies already downloaded cannot be remotely revoked. Never paste keys, private invitation pages, or backup files into GitHub.

## Your first hour

1. Open Academy → Today → Lecture & quiz. Edit the JSON example, trace the result and answer a question. Each of nine ten-day tracks has one short original lecture and a badge. These are text lessons with interactive examples. Follow the linked readings and videos for deeper study.
2. In the host Terminal enter `practice`. Follow six prompts, then try `ls | grep .js | sort`. Use `man` for examples, `help` for workspace actions, and the up arrow for previous commands. The shell operates on virtual files. It accepts plain text, with no redirects, quoting, native commands or process execution.
3. Open Code. Write the body of a JavaScript function of `input`. For day one try `return "Welcome to " + input;`. Compare the three expected results, fix errors, then install the function. Passing example checks shows those examples work. They cannot prove correctness on all possible inputs.
4. Choose **My OS** to run your build. Use its Terminal to try `boot "Terra"`. Switch back with the top bar. **Preview day 90** shows the reference system without advancing your save. From day 20 use **Academy → My system → Build the shell loop** to combine your own functions.
5. Come back for the next build. Learners unlock one day per local calendar day after passing the preceding build. Missed days can be caught up. Daily supplies puzzles and suggests revision. Typical session length is 15–30 minutes for study and 15–30 minutes for coding.

### Learning path

| Days | Topic | Try this |
| --- | --- | --- |
| 1–10 | Boot and identity | Change the argument and inspect the greeting |
| 11–20 | Command line | Predict the value after each pipe |
| 21–30 | Files | Distinguish a hidden filename from a deleted file |
| 31–40 | Processes | Add a job to a ready queue |
| 41–50 | Window management | Snap a coordinate to a grid |
| 51–60 | Photos | Compare the channels of a pixel |
| 61–70 | Preferences | Apply overrides without losing defaults |
| 71–80 | Data and history | Encode a versioned snapshot |
| 81–90 | Distribution | Diagnose a missing dependency and boot the release |

Read [MDN’s JavaScript guide](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide) for language basics. Use [MIT’s shell lectures](https://missing.csail.mit.edu/2026/), [Nand2Tetris](https://www.nand2tetris.org/course) and [Operating Systems: Three Easy Pieces](https://pages.cs.wisc.edu/~remzi/OSTEP/) for the underlying systems. The [CodeCrafters shell project](https://app.codecrafters.io/courses/shell/overview) is optional. No subscription credentials are used by the beta.

### Personalize the workspace

Open Settings and search for a control. Change the name, accent, transparency, dark mode, font sample and size. Under Desktop, dim the wallpaper, use compact icons or hide the widgets. To use your own picture, import a PNG, JPEG or WebP under 8 MB in Photos, reopen Settings and choose it from Wallpaper. Ctrl+K finds files or apps. Drag window title bars or tile with Alt+Left and Alt+Right. Open the clock for calendar notes. The preferences group related controls and filter in place, drawing on [Windows settings guidance](https://learn.microsoft.com/en-us/windows/apps/design/app-settings/guidelines-for-app-settings) and [GNOME search patterns](https://developer.gnome.org/hig/patterns/nav/search.html).

## Installation and compatibility

| Environment | Available | Boundary |
| --- | --- | --- |
| Hosted web app | Typo, Veyra, six first-party tools, browser installation where supported | No direct Windows or Linux program access |
| Windows x64 app | Installed desktop window with a local copy of both experiences and a native menu | Requires .NET Framework 4.8 and [Edge WebView2](https://developer.microsoft.com/en-us/microsoft-edge/webview2/). Installer is unsigned. |
| Windows programs | Native apps → Notepad, Calculator or Choose a Windows program | Runs a trusted, local installed EXE as your Windows user in its own window. Windows must support it. No isolation from your actual files. |
| Linux | Native apps → Linux terminal opens the default WSL distribution when available | Requires separate [WSL setup](https://learn.microsoft.com/en-us/windows/wsl/install). See [Microsoft’s WSL GUI guide](https://learn.microsoft.com/en-us/windows/wsl/tutorials/gui-apps) for WSL 2 and graphical applications. |

Veyra is an educational simulation. The Windows package hosts the simulation and delegates native launches to Windows. It has no replacement kernel, Windows compatibility layer, hypervisor or Linux image. The installer leaves Docker, virtualization and WSL settings alone. The learning terminal cannot launch host programs. Only run local programs you trust.

**Install or update** by running the installer. It creates a new version in `%LOCALAPPDATA%\Programs\Veyra` and updates per-user Start shortcuts. Existing desktop data stays under `%LOCALAPPDATA%\Typo-Veyra\DesktopProfile`. The owner shortcut appears only on machines with the private launcher. The web and Windows versions have independent storage. An update to GitHub Pages does not update the installed package.

**Move Veyra data** with Settings → Backup → Export workspace. In the destination, open the same edition and restore the JSON. Restoring replaces that edition’s existing workspace and files. The backup includes personal content and executable learner code. Keep it private and restore only your own trusted files. Typo progress stays in its original browser or Windows profile.

**Offline use** on the web requires Settings → Installation → Prepare offline access while connected. Save the invitation for later. Browser cache eviction can remove offline files. The Windows build bundles both sites and add-ons. External references, online resources and some system voices may require a network.

**Remove the Windows package** after exporting your work and closing Veyra. Remove the Veyra shortcuts under Start and the version folders under `%LOCALAPPDATA%\Programs\Veyra`. Keep the separate Typo-Veyra directory to retain your profile, private keys, launcher and code backups. Removing browser site data also removes progress.

See [Engineering and deployment](RELEASE.md) for the architecture, privacy model and reproducible checks.
