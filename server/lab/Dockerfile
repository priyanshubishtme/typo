FROM alpine:3.23 AS guest
RUN apk add --no-cache python3 linux-virt cpio zstd
COPY init /init
COPY lesson /lesson
RUN set -o pipefail && sed -i 's/\r$//' /init && chmod 755 /init && mkdir -p /rootfs && \
    cp /boot/vmlinuz-virt /rootfs/vmlinuz-virt && \
    mkdir /drivers && for d in virtio_blk nls_cp437 nls_iso8859-1 fat vfat; do \
      f=$(find /lib/modules -name "$d.ko*" | head -1); case "$f" in \
      *.zst) zstd -dfc "$f" > /drivers/$d.ko ;; *.gz) gzip -dc "$f" > /drivers/$d.ko ;; \
      *.ko) cp "$f" /drivers/ ;; *) exit 1 ;; esac || exit 1; done && \
    find bin etc home lib root run sbin tmp usr var init lesson drivers \
    -path '*/modules' -prune -o -path '*/firmware' -prune -o -print > /files && \
    printf 'dev\nproc\nsys\n' >> /files && cpio -o -H newc < /files | gzip -1 > /rootfs/root.gz

FROM node:24-bookworm-slim
RUN apt-get update && apt-get install -y --no-install-recommends qemu-system-x86 seabios && rm -rf /var/lib/apt/lists/*
WORKDIR /srv/lab
COPY package*.json ./
RUN npm ci --ignore-scripts --omit=dev
COPY server.mjs machine.mjs ui.js index.html style.css ./
COPY --from=guest /rootfs ./image
USER node
ENV CONTAINER=1 PORT=10000
EXPOSE 10000
CMD ["node","server.mjs"]
