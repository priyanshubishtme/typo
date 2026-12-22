# Private Linux workspace for Veyra

For the **working terminal VM** and Render instructions, start with [Veyra Linux lab](lab/README.md). The rest of this page covers the optional graphical desktop.

**Status** — The hosted beta supplies a connection screen. A separate, trusted Linux server with Docker Engine and Compose v2 supplies the actual desktop and memory. No public compute endpoint comes with an invitation. The Windows installer and WSL are optional and unrelated to this path.

The [Compose file](compose.yaml) uses [LinuxServer Webtop](https://github.com/linuxserver/docker-webtop#application-setup) with Debian XFCE. This is a single-user container sharing its Linux host kernel. Your browser streams the display and sends keyboard and pointer events. Veyra never receives your server password. Server files and apps stay separate from Veyra backups. Never enter your Veyra invitation at a remote desktop prompt.

## Start a trusted session

Use a dedicated, private Linux host. From the beta checkout on that host, run these commands in Bash. Set the password to a unique long value. The server operator can read container environment variables.

```bash
cd server
read -rsp "Desktop password " VEYRA_PASSWORD
echo
export VEYRA_PASSWORD
export VEYRA_RAM=2g VEYRA_PORT=3243
docker compose config --quiet
docker compose up -d
docker compose ps
docker stats --no-stream
```

The default is two CPUs, 2 GiB memory and a 512 MiB shared-memory limit. Choose a RAM limit that fits your host. See [Docker memory limits](https://docs.docker.com/engine/containers/resource_constraints/). Recreate the service to change limits. Each additional trusted learner needs a separate project, port, volume and password. Use a separate machine or VM for untrusted users. The desktop includes a terminal with administrative rights inside its container.

## Connect from a browser

1. The service listens on the host’s loopback interface. For a remote host, use a private SSH tunnel on your client, substituting your account and hostname. Keep the session open.

   ```bash
   ssh -N -L 3243:127.0.0.1:3243 user@your-server
   ```

2. Open `https://localhost:3243/` and authenticate with user `learner` and your server password. Webtop uses a self-signed certificate by default. For regular use, provide a trusted HTTPS certificate through a private reverse proxy with WebSocket support and appropriate user authentication. Verify the server identity before signing in. Keep the raw service off the public Internet.
3. In [Veyra](https://priyanshubishtme.github.io/typo/nightshift/studio/), open App Store → Linux workspace after completing build 20, or use Creator. Enter the HTTPS address without credentials. Choose Open desktop. A browser may restrict third-party authentication, local network access or embedding. Use Sign in separately to open the desktop in its own tab if necessary.
4. In the Linux desktop, open Terminal. Try `whoami`, `pwd` and `free -h`. Use the desktop’s supported file transfer controls for documents. To try an application inside the container, run `sudo apt update`, then `sudo apt install -y xterm` and `xterm`. Only use trusted packages. The persistent volume preserves the desktop profile under `/config`. System packages installed interactively can disappear when a container is recreated. For repeatable installations extend the image with a reviewed Dockerfile.
5. Disconnect closes the embedded view. On the server use `docker compose stop` to release compute resources, or `docker compose down` to remove the container and keep the named profile volume. Keep the same environment and project name for Compose commands.

This path supports compatible Linux graphical apps. It does not execute arbitrary Windows installers, provide a multitenant cloud, or guarantee compatibility with every browser. Live deployment of this configuration needs a Docker host. The beta was built on a Windows machine without Docker or WSL, so server startup and remote app streaming still need verification.
