FROM node:22-alpine AS frontend
WORKDIR /app
COPY frontend/package.json ./
RUN npm install --no-audit --no-fund
COPY frontend/ ./
RUN npm run build
FROM php:8.3-apache
RUN apt-get update && apt-get install -y --no-install-recommends libonig-dev && docker-php-ext-install pdo_mysql mbstring && rm -rf /var/lib/apt/lists/*
COPY site/ /var/www/html/
COPY --from=frontend /app/dist/ /var/www/html/
RUN echo 'DirectoryIndex index.html index.php' > /etc/apache2/conf-enabled/directory-index.conf
