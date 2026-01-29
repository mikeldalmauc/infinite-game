FROM node:20-alpine

WORKDIR /app

# Copiar archivos de dependencias
COPY package*.json ./

# Instalar dependencias
RUN npm install

# Copiar el resto del código fuente
COPY . .

# Exponer el puerto para Vite dev server
EXPOSE 3000

# Comando por defecto para desarrollo (puede ser sobrescrito en docker-compose)
CMD ["npm", "run", "dev"]
