# syntax=docker/dockerfile:1
FROM node:24-bookworm-slim@sha256:dc26ae92c9fb15cf6b1d63e20f0944b2efe0f115b20e00be48fb23fceb061c54 AS dependencies

WORKDIR /app/code

COPY code/ ./

RUN node .yarn/releases/yarn-4.18.0.cjs install --immutable

FROM dependencies AS builder
RUN node .yarn/releases/yarn-4.18.0.cjs build:desktop_ui

FROM dependencies AS tests
RUN node .yarn/releases/yarn-4.18.0.cjs test:storefront \
    && node .yarn/releases/yarn-4.18.0.cjs workspace @sellgar/app test:next

FROM node:24-bookworm-slim@sha256:dc26ae92c9fb15cf6b1d63e20f0944b2efe0f115b20e00be48fb23fceb061c54 AS application
LABEL io.sellgar.image-role=application

ENV NODE_ENV=production \
    NEXT_TELEMETRY_DISABLED=1 \
    HOSTNAME=0.0.0.0 \
    PORT=8080

WORKDIR /app/clients/desktop

COPY --from=builder --chown=node:node /app/code/clients/desktop/.next/standalone/ /app/
COPY --from=builder --chown=node:node /app/code/clients/desktop/.next/static/ ./.next/static/
COPY --from=builder --chown=node:node /app/code/clients/desktop/public/ ./public/

USER node

EXPOSE 8080

CMD ["node", "--env-file=.env", "server.js"]
