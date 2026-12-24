FROM node:22-alpine AS frontend
WORKDIR /app
COPY frontend/package.json frontend/package-lock.json ./
RUN npm ci --no-audit --no-fund
COPY frontend/ ./
RUN npm run build
FROM php:8.3-apache
RUN apt-get update && apt-get install -y --no-install-recommends libonig-dev && docker-php-ext-install pdo_mysql mbstring && rm -rf /var/lib/apt/lists/*
COPY site/ /var/www/html/
COPY --from=frontend /app/dist/ /var/www/html/
RUN printf 'DirectoryIndex disabled\nDirectoryIndex index.html index.php\n' > /etc/apache2/conf-enabled/zz-directory-index.conf
