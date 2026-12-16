#!/bin/sh
set -e

PORT="${PORT:-10000}"

printf "Listen %s\n" "$PORT" > /etc/apache2/ports.conf

cat > /etc/apache2/sites-available/000-default.conf <<APACHE
<VirtualHost *:${PORT}>
    DocumentRoot /var/www/html/public

    <Directory /var/www/html/public>
        AllowOverride All
        Require all granted
    </Directory>

    ErrorLog ${APACHE_LOG_DIR}/error.log
    CustomLog ${APACHE_LOG_DIR}/access.log combined
</VirtualHost>
APACHE

php artisan migrate --force

exec apache2-foreground
