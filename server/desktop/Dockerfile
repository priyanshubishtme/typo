FROM node:24-bookworm-slim
WORKDIR /srv/desktop
COPY *.mjs *.bin *.html *.webm policy.json ./
USER node
ENV PORT=10000 CONTAINER=1 STATE_DB=/tmp/progress.sqlite
CMD ["node","serve.mjs"]
