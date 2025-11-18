FROM node:18-alpine
WORKDIR /app

COPY package*.json ./
COPY *.config.js ./
COPY *.config.ts ./
COPY *.html ./
COPY tsconfig*.json ./

# Instala dependências
RUN npm install

# Copia o código fonte
COPY src/ ./src/

EXPOSE 3000
CMD ["npm", "run", "dev", "--", "--host", "0.0.0.0"]