#!/usr/bin/env bash
# Checks the repository secrets for the Play upload before anything is tagged or
# built. It signs a throwaway file the same way the release is signed, so a wrong
# password or alias shows up here. No secret is printed.
#
# Exit code: 0 = usable, 1 = set but unusable, 2 = not all set.
# MISSING_LEVEL=notice turns the message for missing secrets into a note.
set -u

report() { # <error|warning|notice> <message>
  echo "::$1 title=Google Play upload::$2"
  [ -z "${GITHUB_STEP_SUMMARY:-}" ] || echo "- $2" >> "$GITHUB_STEP_SUMMARY"
}

missing=""
for name in KEYSTORE_BASE64 KEYSTORE_PASSWORD KEY_ALIAS KEY_PASSWORD PLAY_SERVICE_ACCOUNT_JSON; do
  [ -n "${!name:-}" ] || missing="${missing} ${name}"
done
if [ -n "${missing}" ]; then
  report "${MISSING_LEVEL:-error}" "Missing repository secrets:${missing} (Settings > Secrets and variables > Actions)"
  exit 2
fi

work=$(mktemp -d)
trap 'rm -rf "${work}"' EXIT
status=0

# --ignore-garbage: a stray character from copy and paste must not break the keystore
printf '%s' "${KEYSTORE_BASE64}" | base64 --decode --ignore-garbage > "${work}/keystore" 2>/dev/null
store=(-storetype PKCS12 -keystore "${work}/keystore" -storepass:env KEYSTORE_PASSWORD)

if ! keytool -list "${store[@]}" > /dev/null 2>&1; then
  report error "The keystore cannot be opened: check KEYSTORE_BASE64 and KEYSTORE_PASSWORD."
  status=1
elif ! keytool -list "${store[@]}" -alias "${KEY_ALIAS}" > /dev/null 2>&1; then
  report error "KEY_ALIAS is not in the keystore."
  status=1
else
  echo check > "${work}/probe.txt"
  (cd "${work}" && zip -q probe.jar probe.txt)
  if ! jarsigner -sigalg SHA256withRSA -digestalg SHA-256 "${store[@]}" -keypass:env KEY_PASSWORD \
      "${work}/probe.jar" "${KEY_ALIAS}" > /dev/null 2>&1; then
    report error "The key cannot sign: check KEY_PASSWORD."
    status=1
  fi
  if ! keytool -list -v "${store[@]}" -alias "${KEY_ALIAS}" 2>/dev/null | grep -q 'SHA1: 33:20:DA:36:'; then
    report warning "The certificate does not start with SHA-1 33:20:DA:36, the upload key Google Play knows for this app."
  fi
fi

if ! printf '%s' "${PLAY_SERVICE_ACCOUNT_JSON}" | node -e \
    'const k = JSON.parse(require("fs").readFileSync(0, "utf8")); process.exit(k.client_email && k.private_key ? 0 : 1)' \
    > /dev/null 2>&1; then
  report error "PLAY_SERVICE_ACCOUNT_JSON is not a service account key: paste the whole JSON file."
  status=1
fi

[ "${status}" != 0 ] || echo "All secrets are set and the key can sign."
exit "${status}"
