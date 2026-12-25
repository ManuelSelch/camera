# Camera notifications

- This backend turns camera events into Apple Push Notification service (APNs) notifications. There is no frontend.
- Deploy with Docker Engine and Docker Compose; no host Node.js installation is needed.
- Follow the [deployment guide](docs/deployment.md) to configure APNs and start the service.
- The API listens on host loopback port 3006 by default. Keep it private: its notification and device registration routes do not authenticate callers.
