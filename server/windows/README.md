# Optional Windows desktop for Veyra

This is a separate single-user VM on a trusted Linux machine. It does not replace the Veyra learning desktop or run inside its Alpine terminal. It needs Docker Compose, KVM, TUN, free disk space and a Windows ISO you are entitled to install. No Windows binaries, product keys or automatic access are provided by Typo.

The [upstream Windows container project](https://github.com/dockur/windows) documents the custom ISO mount, hardware settings and browser console. Review its requirements first. Use a dedicated host. The image receives device access and NET_ADMIN. You can set WINDOWS_IMAGE to a reviewed digest. Do not use this compose file on a shared public lab. Anyone with local access to the viewer can control the machine. Docker administrators can read the guest password.

In Bash from this folder, with the ISO stored outside the repository, run

```bash
export WINDOWS_ISO=/absolute/path/to/your/windows.iso
export WINDOWS_RAM=6G WINDOWS_CPU=2 WINDOWS_DISK=80G
read -rsp 'New Windows guest password: ' WINDOWS_PASSWORD
export WINDOWS_PASSWORD
test -s "$WINDOWS_ISO" && test -c /dev/kvm && test -c /dev/net/tun && docker compose config --quiet && docker compose up -d
```

Open [the loopback viewer](http://127.0.0.1:8006/) on that host. For a private remote host, forward only this port with `ssh -N -L 8006:127.0.0.1:8006 user@host`. Keep the viewer off the public internet. Complete setup and activation where required, then install compatible apps in the guest. Hardware and application requirements still apply. No shared Veyra files or app unlocks are implied. This operator-managed environment is separate from the daily learning gate.

Shut down inside Windows first, then use `docker compose stop` from the same environment. Keep the volume and back it up offline. Reuse the same project folder, installer and disk settings for later boots. No automatic backups or 90-day durability guarantee.

The template was prepared without an installer or Docker runtime on the development machine. Verify the image, ISO, login and a cold restart on the intended private host before giving anyone access.
