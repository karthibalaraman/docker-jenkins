FROM node:alpine

WORKDIR /employee

COPY package*.json  ./

RUN npm ci

COPY --chown=node:node . .

USER node

HEALTHCHECK --interval=30s --timeout=30s --start-period=5s --retries=3 CMD node -e "fetch('http://127.0.0.1:5000/api/health').then(r => process.exit(r.ok ? 0 : 1)).catch(() => process.exit(1))"

EXPOSE 5000

CMD [ "npm", "start" ]