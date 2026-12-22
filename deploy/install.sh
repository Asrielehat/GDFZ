#!/usr/bin/env bash
set -euo pipefail

# Run on the Aliyun ECS as root, from the project directory.
# Usage: DOMAIN=gdfz.asrielehat.cn bash deploy/install.sh

DOMAIN="${DOMAIN:-gdfz.asrielehat.cn}"
if [[ -z "$DOMAIN" ]]; then
  echo "Set DOMAIN to the full subdomain, for example DOMAIN=gdfz.asrielehat.cn"
  exit 1
fi

if ! command -v node >/dev/null; then
  echo "Node.js 20+ is required on the server."
  exit 1
fi

id -u www-data >/dev/null 2>&1 || useradd --system --home /opt/gdfz --shell /usr/sbin/nologin www-data

mkdir -p /opt/gdfz
rsync -a --delete \
  --exclude .git --exclude .reference --exclude .work --exclude node_modules \
  --exclude '*.blend' --exclude '*.blend1' \
  ./ /opt/gdfz/

cd /opt/gdfz
npm ci --omit=dev --ignore-scripts
chown -R www-data:www-data /opt/gdfz

install -m 644 deploy/gdfz.service /etc/systemd/system/gdfz.service
systemctl daemon-reload
systemctl enable --now gdfz.service

if command -v nginx >/dev/null; then
  sed "s/gdfz.asrielehat.cn/${DOMAIN}/g" deploy/nginx.conf > /etc/nginx/conf.d/gdfz.conf
  nginx -t
  systemctl reload nginx
fi

systemctl --no-pager --full status gdfz.service
echo "Campus service is on 127.0.0.1:8787. Point ${DOMAIN} to this server and enable HTTPS next."
