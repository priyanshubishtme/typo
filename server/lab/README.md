# Veyra Linux • one trusted learner

This service boots a real, disposable Alpine Linux VM for a single connected browser. It uses QEMU software emulation, one virtual CPU, 192 MiB of guest RAM, a non-root student account and an xterm.js terminal. Python and a loopback HTTP exercise are included. No guest network interface, host filesystem share or Docker socket is exposed. It is a terminal lab. The separate [graphical desktop](../README.md) needs a private Webtop host.

## Use on the development PC

1. Open `%LOCALAPPDATA%\Typo-Veyra\Linux Lab.html` in a browser. The file contains a local session secret. Keep it private. The local service binds only to 127.0.0.1 on port 4389.
2. If the service has stopped, run `node server/lab/local.mjs` from the beta checkout. Leave that terminal open. Restarting rotates the secret and regenerates the launcher.
3. After boot try `uname -a`, `id`, `python3 hello.py` and `python3 server.py`. The last program starts an HTTP server in the guest, makes one request and exits. Save a transcript before disconnecting. The transcript includes any visible commands and output.
4. Close the tab to discard the guest. Use Ctrl+C in the server terminal to stop accepting connections.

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

Only the first authenticated connection gets a VM. There is no public sign-up. Do not share the password with untrusted people or operate this as a public shell service. The server limits connection attempts, frame sizes and buffered output. Guest memory and learner files are lost on disconnect, service restart or 20 minutes without input. The service does not save terminal history. It stores the password in process memory. The local launcher also contains a copy. The Linux account is independent of Veyra profile storage. No Windows VM or proprietary system image is included.

The local Windows-hosted VM passed an actual browser login, Python execution and HTTP exercise. The Docker build path uses Alpine packages at build time and needs deployment verification. [QEMU documentation](https://www.qemu.org/docs/master/system/introduction.html) explains software emulation. [Linux initramfs](https://docs.kernel.org/filesystems/ramfs-rootfs-initramfs.html) describes booting the guest filesystem. xterm.js and ws license notices are served at /license and /ws-license. Guest and emulator binaries are built or fetched locally and excluded from Git.
