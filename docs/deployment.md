# Deployment

## Configure APNs

- If you need a key, [create an APNs key in Apple Developer](https://developer.apple.com/help/account/keys/create-a-private-key/). Download the `.p8` and note the Key ID and Team ID.
- Copy `.env.example` to `.env`. Set `APNS_KEY_FILE` to the key’s path outside the repo, then set `APNS_KEY_ID` and `APNS_TEAM_ID`. Match `APNS_TOPIC` to your app’s bundle ID. Use `APNS_PRODUCTION=false` for Sandbox or `true` for Production.
- Keep the key private but readable by the container’s `node` user (UID 1000 on standard Docker).

## Build locally or deploy a published image

- For a local build, run `docker build -t camera-notify:local .` and use `CAMERA_NOTIFY_IMAGE=camera-notify:local`.
- For a managed deployment, build and publish the image from the reviewed source revision. Set `CAMERA_NOTIFY_IMAGE` to the published `repository@sha256:digest`, not a mutable tag. The Compose file uses that image without building on the guest.
- Leave `CAMERA_NOTIFY_BIND_IP` at `127.0.0.1` for local access. For a reverse proxy on another machine, set it to the Docker host's LAN IP and point the proxy at that address on port 3006. Restrict access to the proxy and trusted callers; the API has no authentication, and `apn` has known security advisories.

## Start and verify

- Run `docker compose up -d` for a standalone deployment, or use your deployment runner.
- Check the API at `http://<bind-ip>:3006/devices`, then trigger a camera event and confirm a push arrives.
- Registrations survive container recreation. `docker compose down -v` deletes them.

## Homelab guest `113-cameras`

1. Before the first deployment, run `ansible/guest prepare camera-notify` on the homelab runner. It stages Compose and creates `/srv/apps/camera-notify/secrets/` without building an image or starting containers.
2. Install `/srv/apps/camera-notify/secrets/apns-key.p8` with mode `0400`, readable by the container's `node` user (UID 1000 on standard Docker).
3. Create `/srv/apps/camera-notify/.env` from [the example](../.env.example), owned by root with mode `0600`. Set the APNs settings, `APNS_KEY_FILE=./secrets/apns-key.p8`, and `CAMERA_NOTIFY_BIND_IP=192.168.178.113`. Omit `CAMERA_NOTIFY_IMAGE`; keep the key and live `.env` out of Git.
4. Run `ansible/guest deploy camera-notify`. Ansible builds the pinned source on the guest and starts the resulting local image. No manual build or application registry is needed. The guest needs Docker Buildx and access to the base image and npm dependencies.
5. Use `http://192.168.178.113:3006` as the reverse proxy upstream and restrict direct access to the proxy and trusted callers. Verify access through the proxy, then trigger a camera event to confirm APNs delivery.
