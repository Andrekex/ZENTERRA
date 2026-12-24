#!/usr/bin/env bash
# Runs on the Hostiq server from the repo checkout: installs theme/ as wp-content/themes/theme (the folder
# WordPress has active: theme settings are stored per folder, and the demos are built for it).
# Only the theme folder is touched; WordPress core, plugins, uploads and the database are left alone.
set -euo pipefail

wp_root="${1:?usage: deploy.sh <WordPress folder, e.g. ~/public_html>}"
themes="$wp_root/wp-content/themes"
cd "$(dirname "$0")"

if [ ! -d "$themes" ]; then
  echo "No $themes here. Is $wp_root the folder with wp-config.php?" >&2
  exit 1
fi

# Copy next to the live theme, then swap, so visitors never see a half-copied theme.
rm -rf "$themes/theme.new" "$themes/theme.old"
cp -R theme "$themes/theme.new"
[ -d "$themes/theme" ] && mv "$themes/theme" "$themes/theme.old"
mv "$themes/theme.new" "$themes/theme"
rm -rf "$themes/theme.old"

# Purge the page cache when WP-CLI and LiteSpeed Cache are available, so changes show right away.
if command -v wp >/dev/null 2>&1; then
  wp --path="$wp_root" litespeed-purge all >/dev/null 2>&1 || wp --path="$wp_root" cache flush >/dev/null 2>&1 || true
fi

echo "Deployed Zenterra theme $(git rev-parse --short HEAD) to $themes/theme"
