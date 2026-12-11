# Coolify deployment preparation

This repository is prepared to build a production container; it has **not** been deployed.

## Coolify settings

1. Connect the GitHub repository after the application source has been pushed to the selected branch. The initial README-only commit is not the application.
2. Use the repository root as the build context and select the Dockerfile build method.
3. Set the container's exposed port to `3000` and the health-check path to `/` if Coolify requires an explicit check.
4. Property pages and hotel teasers still render when no environment variables are set. Dossier lead capture needs two server-only variables, never prefixed with `NEXT_PUBLIC_`: `SUPABASE_URL` and `SUPABASE_SECRET_KEY`. If they are missing, `POST /api/leads` returns 503 and the teaser form keeps the WhatsApp fallback.

## Dossier leads keep-alive

Supabase free projects pause after about a week without traffic. On this same Coolify application, add a Scheduled Task that runs inside the container:

```sh
curl -fsS http://localhost:3000/api/leads/health
```

Suggested cron: `0 9 * * *` (09:00 in the container timezone). The endpoint returns `{ "ok": true }` or 503 and does not include row data.
5. Do not configure a domain or DNS as part of this preparation.
6. Hotel Amarte (`/teaser-amarte`, `/teaser-amarte/en`) and Hotel Zen-Sual (`/teaser-zensual`, `/teaser-zensual/en`) are part of this same image. Do not create a second application from `teasers-hoteles/Dockerfile`.

The Docker image runs Next.js standalone output as a non-root user. The server is configured with `HOSTNAME=0.0.0.0` and `PORT=3000` for container networking.

## Local container check

After Docker Engine is available:

```sh
docker build -t smart-hunter-real-estate:local .
docker run --rm -p 3000:3000 smart-hunter-real-estate:local
```

Then open `http://localhost:3000/casa-ricaurte-1`. Remove the local image when no longer needed with `docker image rm smart-hunter-real-estate:local`.
