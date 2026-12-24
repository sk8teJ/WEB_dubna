#!/bin/sh
set -eu
cd /var/www/html
if [ ! -f wp-includes/version.php ]; then
    cp -a /usr/src/wordpress/. .
fi
mkdir -p wp-content/themes/dubna-workshop/photos
cp -R /opt/dubna/theme/. wp-content/themes/dubna-workshop/
cp /opt/dubna/landscape.jpg wp-content/themes/dubna-workshop/photos/landscape.jpg
if [ ! -f wp-config.php ]; then
    php -r '$config=file_get_contents("/opt/dubna/wp-config-template.php"); $config=str_replace("__SALTS__",implode(PHP_EOL,array_map(fn($name)=>"define(".var_export($name,true).", ".var_export(bin2hex(random_bytes(32)),true).");",["AUTH_KEY","SECURE_AUTH_KEY","LOGGED_IN_KEY","NONCE_KEY","AUTH_SALT","SECURE_AUTH_SALT","LOGGED_IN_SALT","NONCE_SALT"])), $config); file_put_contents("wp-config.php",$config);'
fi
chown -R www-data:www-data /var/www/html
php /opt/dubna/bootstrap.php
exec docker-php-entrypoint "$@"
