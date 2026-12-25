# Deployment

## Create or rotate the APNs key

- This service uses an APNs token-signing key (`.p8`), not an APNs TLS certificate (`.cer`).
- As an Apple Developer Account Holder or Admin, open [Certificates, Identifiers & Profiles → Keys](https://developer.apple.com/account/resources/authkeys/list) and click **+**. Name the key and enable **Apple Push Notifications service (APNs)**.
- Click **Configure**. Select the environment that issues your app’s device tokens: Sandbox for development builds or Production for TestFlight/App Store builds. For a topic-specific key, select the app’s bundle ID (`de.selch.Sprechanlage` by default).
- Continue, confirm and download the `.p8` file. Apple only lets you download it once. Record the **Key ID** and your **Team ID** from the developer account. See [Apple’s key creation guide](https://developer.apple.com/help/account/keys/create-a-private-key/).
- The old key was committed to Git. Deleting it from the checkout does not revoke it or remove it from history. [Revoke it in Apple Developer](https://developer.apple.com/help/account/keys/revoke-a-private-key/) as soon as possible. If another deployment uses it, coordinate the cutover to the replacement.

## Configure and start

- Copy `.env.example` to `.env`. Set `APNS_KEY_ID` and `APNS_TEAM_ID`, and point `APNS_KEY_FILE` at the key **outside the checkout**. Match `APNS_TOPIC` to the app’s bundle ID and set `APNS_PRODUCTION=true` only for production tokens.
- The Compose file secret is a read-only bind mount. Keep the host key private and readable by the container’s `node` user (UID 1000 on standard Docker; for example, owner UID 1000 with mode `0400`). Don’t make the key world-readable.
- If migrating, back up the old `backend/data/devices.json` before updating the checkout. The refactor moved this checkout’s local copy to `data/devices.json`; clean checkouts do not contain it. Stop the old service before taking the final copy.
- Build the image. If you have existing registrations, import them **before starting the new service**, using the path to your copy. Skip the import for a fresh deployment.

  ```sh
  docker compose build
  docker compose run --rm --no-deps -T backend sh -c 'umask 077; test ! -e "$DEVICES_FILE" && cat > "$DEVICES_FILE"' < ./data/devices.json
  docker compose up -d
  ```

- The `devices` volume persists across container recreation. Don’t use `docker compose down -v` unless you intend to delete local registrations.
- From the Docker host, check API availability without printing device tokens: `curl --fail --silent --output /dev/null http://127.0.0.1:3006/devices`. Then trigger a real event and confirm push delivery on a registered device.
- Port 3006 is published only on loopback. For a camera on another host, use a restricted proxy or private network; never expose these unauthenticated routes to the public internet.
- The legacy `apn` package still has high-severity dependency advisories. Replacing it is separate from this deployment refactor; keep the service private.
