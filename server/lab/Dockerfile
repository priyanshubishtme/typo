FROM alpine:3.23 AS guest
RUN apk add --no-cache python3 linux-virt cpio
COPY init /init
COPY lesson /lesson
RUN set -o pipefail && sed -i 's/\r$//' /init && chmod 755 /init && mkdir -p /rootfs && \
    cp /boot/vmlinuz-virt /rootfs/vmlinuz-virt && \
    find bin etc home lib root run sbin tmp usr var init lesson \
    -path lib/modules -prune -o -path lib/firmware -prune -o -print > /files && \
    printf 'dev\nproc\nsys\n' >> /files && cpio -o -H newc < /files | gzip -1 > /rootfs/root.gz

FROM node:24-bookworm-slim
RUN apt-get update && apt-get install -y --no-install-recommends qemu-system-x86 seabios && rm -rf /var/lib/apt/lists/*
WORKDIR /srv/lab
COPY package*.json ./
RUN npm ci --ignore-scripts --omit=dev
COPY server.mjs ui.js index.html style.css ./
COPY --from=guest /rootfs ./image
USER node
ENV CONTAINER=1 PORT=10000
EXPOSE 10000
CMD ["node","server.mjs"]
