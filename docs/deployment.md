# Deployment

## Configure APNs

- If you need a key, [create an APNs key in Apple Developer](https://developer.apple.com/help/account/keys/create-a-private-key/). Download the `.p8` and note the Key ID and Team ID.
- Copy `.env.example` to `.env`. Set `APNS_KEY_FILE` to the key’s path outside the repo, then set `APNS_KEY_ID` and `APNS_TEAM_ID`. Match `APNS_TOPIC` to your app’s bundle ID. Use `APNS_PRODUCTION=false` for Sandbox or `true` for Production.
- Keep the key private but readable by the container’s `node` user (UID 1000 on standard Docker).

## Start the service

- **Fresh install:** Run `docker compose up -d --build`.
- **Migrating:** Stop the old service and back up `backend/data/devices.json` before updating the checkout. Import your backup into the empty volume before starting:

  ```sh
  docker compose build
  docker compose run --rm --no-deps -T backend sh -c 'umask 077; test ! -e "$DEVICES_FILE" && cat > "$DEVICES_FILE"' < ./data/devices.json
  docker compose up -d
  ```

  Replace `./data/devices.json` with the path to your backup if needed.

- Check the API with `curl -fsS -o /dev/null http://127.0.0.1:3006/devices`, then trigger a camera event and confirm a push arrives.
- Registrations survive container recreation. `docker compose down -v` deletes them.
- Keep port 3006 private. The API has no authentication, and `apn` has known security advisories. Use a restricted proxy or private network for remote clients.
