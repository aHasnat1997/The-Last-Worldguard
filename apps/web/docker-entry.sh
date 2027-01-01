#!/bin/sh
# Writes the addresses of the website and the game into the pages. They come
# from the environment of the container, so one image fits every domain.
set -eu

check() {
  case "$2" in
    http://*[!/] | https://*[!/]) ;;
    *)
      echo "$1 must be a full address without \"/\" at the end, such as https://example.com. It is \"$2\"." >&2
      exit 1
      ;;
  esac
  case "$2" in
    *[!A-Za-z0-9.:/_-]*)
      echo "$1 has letters that do not belong into an address." >&2
      exit 1
      ;;
  esac
}

check SITE_URL "${SITE_URL:-}"
check GAME_URL "${GAME_URL:-}"

find /usr/share/nginx/html -type f \( -name "*.html" -o -name "*.xml" -o -name "*.txt" \) -exec \
  sed -i -e "s|https://website\.invalid|$SITE_URL|g" -e "s|https://game\.invalid|$GAME_URL|g" {} +
echo "Website: $SITE_URL, game: $GAME_URL"
