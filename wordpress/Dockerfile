FROM php:8.3-apache
RUN apt-get update && apt-get install -y --no-install-recommends libonig-dev && docker-php-ext-install pdo_mysql mbstring && rm -rf /var/lib/apt/lists/*
RUN docker-php-ext-install mysqli && a2enmod rewrite
ARG WORDPRESS_ARCHIVE=https://wordpress.org/wordpress-7.2.tar.gz
RUN --mount=type=bind,source=wordpress,target=/build \
    set -eux; \
    if [ -f /build/wordpress-core.tar.gz ]; then cp /build/wordpress-core.tar.gz /tmp/wordpress.tar.gz; \
    else curl -fL --retry 3 "$WORDPRESS_ARCHIVE" -o /tmp/wordpress.tar.gz; fi; \
    echo "ACACF7A3A824549863E0815AD0F6B2733AF8E57483957D44144BF1BA0FA8FC40  /tmp/wordpress.tar.gz" | tr "A-F" "a-f" | sha256sum -c -; \
    tar -xzf /tmp/wordpress.tar.gz -C /usr/src; \
    rm /tmp/wordpress.tar.gz
COPY wordpress/theme/ /opt/dubna/theme/
COPY wordpress/landing.html wordpress/bootstrap.php wordpress/wp-config-template.php /opt/dubna/
COPY site/assets/photo-3.jpg /opt/dubna/landscape.jpg
COPY wordpress/entrypoint.sh /usr/local/bin/dubna-wordpress-start
RUN sed -i 's/\r$//' /usr/local/bin/dubna-wordpress-start && chmod +x /usr/local/bin/dubna-wordpress-start
ENTRYPOINT ["/usr/local/bin/dubna-wordpress-start"]
CMD ["apache2-foreground"]
