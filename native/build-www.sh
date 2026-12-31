#!/bin/sh
# Copies the web app into native/www so Capacitor can wrap it.
set -e
cd "$(dirname "$0")"
rm -rf www && mkdir www
cp -R ../index.html ../privacy.html ../manifest.webmanifest ../css ../js ../icons ../fonts ../videos www/
mkdir www/hardwood
for f in index.html privacy.html manifest.webmanifest css js icons fonts videos; do cp -R "../hardwood/$f" www/hardwood/; done
# The service worker is for the website only; the native app already bundles every file.
echo "Copied app into native/www"
