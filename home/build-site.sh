#!/usr/bin/env bash
# Assembles the published site:
#   /        the learning-paths landing page (this directory)
#   /app/    the Simspace app (prebuilt runtime image) with this repo's labs
#
# Used by .github/workflows/deploy.yml and for a local preview:
#   home/build-site.sh            # builds into ./_site
#   python3 -m http.server -d _site 8080
#
# Env: RUNTIME_TAG (default latest), SITE_TITLE, PULSE_ENDPOINT (optional).
set -euo pipefail

root="$(cd "$(dirname "$0")/.." && pwd)"
out="${1:-$root/_site}"
labs="$root/simspace/labs"
tag="${RUNTIME_TAG:-latest}"
runtime="dockersamples/simspace:$tag"
authoring="dockersamples/simspace-authoring:$tag"

rm -rf "$out"
mkdir -p "$out/app"

# 1. The app: the runtime image's static payload, with these labs swapped in.
docker pull -q "$runtime" >/dev/null
cid="$(docker create "$runtime")"
docker cp "$cid":/usr/share/nginx/html/. "$out/app/"
docker rm "$cid" >/dev/null
rm -rf "$out/app/labs" "$out/app/labs.json"
mkdir -p "$out/app/labs"
cp -R "$labs/." "$out/app/labs/"

# 2. The catalog (labs.json), generated from each labspace.yaml.
docker run --rm -v "$root:/work" -v "$out:/out" "$authoring" \
  npm run --silent generate-catalog -- /work/simspace/labs /out/app/labs.json

# 3. Deployment settings for the app (config.json): title and optional tracking.
json='{}'
if [ -n "${PULSE_ENDPOINT:-}" ]; then
  json=$(jq -n --argjson b "$json" --arg e "$PULSE_ENDPOINT" \
    '$b + {tracking: {endpoint: $e, presence: true, identity: "optional-name"}}')
fi
if [ -n "${SITE_TITLE:-}" ]; then
  json=$(jq -n --argjson b "$json" --arg t "$SITE_TITLE" '$b + {title: $t}')
fi
if [ "$json" != '{}' ]; then echo "$json" > "$out/app/config.json"; else rm -f "$out/app/config.json"; fi

# 4. The landing page at the root, including the sw.js that retires the
#    service worker the app used to register at "/".
cp "$root/home/index.html" "$root/home/home.css" "$root/home/home.js" \
   "$root/home/paths.json" "$root/home/sw.js" "$out/"

# 5. Every level in paths.json must exist in the catalog.
jq -r '.paths[].levels[] | .slides, .lab' "$root/home/paths.json" | while read -r id; do
  jq -e --arg id "$id" '.labs[] | select(.id == $id)' "$out/app/labs.json" >/dev/null \
    || { echo "paths.json names '$id', which isn't in labs.json" >&2; exit 1; }
done

echo "Site assembled in $out"
