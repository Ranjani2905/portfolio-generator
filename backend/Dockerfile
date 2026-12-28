FROM node:20-alpine
WORKDIR /app

COPY package*.json ./
RUN npm ci

COPY . .
RUN npm run build

RUN mkdir -p /app/storage/uploads/resumes /app/storage/uploads/assets
EXPOSE 4000

CMD ["npm", "run", "start:prod"]
