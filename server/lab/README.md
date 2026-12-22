# Veyra Linux • one trusted learner

This service boots an Alpine Linux VM for one trusted learner. It uses [QEMU](https://www.qemu.org/docs/master/system/invocation.html), one emulated CPU, a non-root account and an xterm.js terminal. Python and loopback exercises are included. No external guest network, host folder share or Docker socket is exposed. The separate [graphical desktop](../README.md) needs a private Webtop host.

## Resources and applications

- On the owner PC select 192, 256, 384 or 512 MiB of RAM and either a temporary session or a 128, 512 or 1024 MiB project disk. Each size opens a different file. Changing sizes does not resize or copy an existing drive. The boot image is fixed. The memory budget is for the guest, with extra overhead on the host.
- Wait for **Saved disk online** and the shell prompt before using a disk. Test with `echo hello > Drive/day1.txt; sync`. Disconnect, select the same disk and run `cat Drive/day1.txt`. Copy projects into Drive and run `sync` before leaving. Temporary home files are discarded. If the disk fails to mount, stop and inspect a backup. No existing disk is reformatted automatically.
- Import one trusted program at boot, up to 8 MiB. It travels to the lab server, is added to a temporary guest image under a fixed filename, and is never launched by the host. Review it before selecting Run import. Install on drive copies it under a sanitized name and shows the command to run next session. Try a plain Python file containing `print(6 * 7)`. Output should be 42. Shell scripts should use LF line endings. Compatible static Linux x86-64 command-line programs can also run, subject to memory and runtime dependencies. No general package repository, GUI or Windows runtime is bundled.
- Local disks live in `%LOCALAPPDATA%\Typo-Veyra\drives`. Back up the raw files when QEMU has stopped. Files are unencrypted. Use one private host and storage directory per trusted user. Anyone with that lab password has access to those drives. Changing the password does not remove saved files. A crash may leave a temporary import in the system temp directory.
- Hosting defaults to temporary storage and at most 256 MiB RAM. Set LAB_MAX_RAM and point LAB_STORAGE to a writable, persistent private volume to enable disks. The server checks a fixed allowlist of sizes before provisioning. Leave space for up to 1664 MiB of disks plus the image and temporary imports. A free ephemeral instance cannot guarantee data retention for 90 days.

## Use on the development PC

1. Open `%LOCALAPPDATA%\Typo-Veyra\Linux Lab.html` in a browser. The file contains a local session secret. Keep it private. The local service binds only to 127.0.0.1 on port 4389.
2. If the service has stopped, run `node server/lab/local.mjs` from the beta checkout. Leave that terminal open. Restarting rotates the secret and regenerates the launcher.
3. After boot try `uname -a`, `id`, `python3 hello.py` and `python3 server.py`. The last program starts an HTTP server in the guest, makes one request and exits. Save a transcript before disconnecting. The transcript includes any visible commands and output.
4. Disconnect to discard the guest. Only mounted Drive contents persist. Use Ctrl+C in the server terminal to stop accepting connections.

To rebuild locally, use Node 24+, Python 3.11+ and QEMU with the x86_64 system emulator. Run `npm ci --prefix server/lab`, then `python server/lab/image.py .tmp/linux`. The image builder verifies a pinned Alpine kernel, minirootfs and Python packages. Alpine mirrors rotate packages. Review upstream artifacts and refresh the manifest if any pins go stale. Point QEMU and QEMU_SHARE at the executable and its firmware directory if necessary. The local launcher recognizes the portable tools in .tmp/linux/qemu on this machine.

## Deploy with Render

Use the [Render Blueprint](https://dashboard.render.com/blueprint/new?repo=https://github.com/priyanshubishtme/typo&branch=beta). Select branch **beta**, path **render.yaml** and inspect the service before applying. The Blueprint requests one free Docker service and a generated private LAB_PASSWORD. Do not use a Veyra invitation as this password. Keep the generated password private. There is no payment authorization in this project.

For manual setup, choose the beta branch, Docker context `server/lab`, Dockerfile `server/lab/Dockerfile`, health route `/healthz`, a random 32-byte password for LAB_PASSWORD and a single instance. Render sets PORT and RENDER. The service listens on the public [web service port](https://render.com/docs/web-services) and upgrades the same origin to [WebSockets](https://render.com/docs/websocket). Open the assigned HTTPS URL, or enter it in Veyra → App Store → Linux workspace and supply the lab password only inside the lab. A healthy HTTP route indicates a live gateway. Verify the VM separately by running the exercises above. [Free services](https://render.com/docs/free) can sleep and restart. Expect a cold boot. The provider can interrupt sessions. Software emulation can be slow on shared CPUs.

Docker alternative from this folder, with LAB_PASSWORD already set in your environment:

```sh
docker build -t veyra-linux .
docker run --rm --memory 512m --cpus 1 -e LAB_PASSWORD -p 127.0.0.1:4389:10000 veyra-linux
```

## Boundaries

Only the first authenticated connection gets a VM. Do not share the password with untrusted people or operate this as a public shell service. The server limits connection attempts, frame sizes and buffered output. Guest memory is lost on disconnect, service restart or 20 minutes without input. The service does not save terminal history. It stores the password in process memory. The local launcher also contains a copy. The Linux account is independent of Veyra profile storage. No Windows VM or proprietary system image is included.

The local Windows-hosted VM passed an actual browser login, Python execution and HTTP exercise. The Docker build path uses Alpine packages at build time and needs deployment verification. [QEMU documentation](https://www.qemu.org/docs/master/system/introduction.html) explains software emulation. [Linux initramfs](https://docs.kernel.org/filesystems/ramfs-rootfs-initramfs.html) describes booting the guest filesystem. xterm.js and ws license notices are served at /license and /ws-license. Guest and emulator binaries are built or fetched locally and excluded from Git.

## Starter apps

Select a preset or import one file before boot. After the shell shows its $ prompt, choose Run import. Field notebook saves a line per run, Drive explorer lists files and System monitor prints memory, uptime and disk usage. For a persistent copy, pick a nonzero drive before boot and use Install on drive. Save the launch command shown in the terminal panel. Reuse that same drive size on the same host. The notebook stores its data in Drive only when mounted.

In Academy, select a Python project and export your draft as a .py file. Review the code, import it here and run it to print the example outputs in a real Linux process. The browser project runner and guest are independent. Importing sends the selected program to this private host. Never import secrets or untrusted executables.

For licensed Windows software, see the [separate host setup](../windows/README.md).
