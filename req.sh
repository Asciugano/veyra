#!/bin/bash

METHOD="$1"
URL="$2"

shift 2

BODY_FILE=$(mktemp)

curl -sS \
  --connect-timeout 5 \
  --max-time 15 \
  -D /dev/stderr \
  -o "$BODY_FILE" \
  -X "$METHOD" "$URL" \
  "$@"

if jq empty "$BODY_FILE" >/dev/null 2>&1; then
  jq . "$BODY_FILE"
else
  cat "$BODY_FILE"
  echo
fi

rm -f "$BODY_FILE"
