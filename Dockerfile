FROM node:20-alpine

WORKDIR /app

RUN apk add --no-cache openssl python3 make g++

COPY package*.json ./
COPY backend/package*.json backend/
COPY frontend/package*.json frontend/

RUN npm install

COPY . .

RUN npm run prisma:generate
RUN npm run client:build
RUN npm --prefix backend run build
RUN test -f backend/dist/main.js
RUN test -f frontend/dist/index.html

EXPOSE 3000

CMD ["sh", "-c", "until npm run prisma:deploy; do echo 'Waiting for PostgreSQL migrations...'; sleep 2; done; npm run prisma:seed; npm run start:prod"]
