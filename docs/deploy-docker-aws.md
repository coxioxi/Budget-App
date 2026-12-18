# Deploying Budget App with Docker and AWS

A learn-by-doing path: each phase teaches a few concepts, has you build one
piece, and ends with a check that it works. Do them in order; each builds on
the last. Budget a weekend for phases 1–3 and another for 4–7.

## Where you're headed

```
                         ┌──────────────── AWS ────────────────────────────────┐
 Browser ──HTTPS──► CloudFront ──/*──────► S3 bucket (built React app)        │
                         │                                                     │
                         └──/api/*──► Load balancer ──► ECS Fargate task       │
                                       (ALB)            (backend container)   │
                         └─────────────────────────────────────┬──────────────┘
                                                               │ Postgres
                                                               ▼
                                              Supabase (database + sign-in, unchanged)
```

- **Frontend**: the Vite build is just static files, served from S3 through
  CloudFront (AWS's CDN), which also gives you HTTPS for free.
- **Backend**: your Spring Boot app in a Docker container, run by ECS Fargate
  (containers without managing servers), behind an Application Load Balancer.
- **One address for both**: CloudFront sends `/api/*` to the backend and
  everything else to S3. Same origin means no CORS trouble and no custom
  domain needed (you can add one at the end).
- **Supabase stays** for the database and sign-in. Only your code moves.

**What it costs** (approximate; check the AWS pricing pages for your region):
load balancer ~$16–20/month, Fargate task (0.5 vCPU, 1 GB) ~$15–20/month,
Secrets Manager ~$0.40 per secret, S3/CloudFront/ECR/logs cents at this
scale. **Roughly $35–45/month while it runs.** Phase 8 shows how to tear it
down, and Phase 2 sets an alert so nothing surprises you.

**Two routes after Phase 1.** Everyone starts with Phase 1 (Docker on your
machine). From there:
- **[Home server route](#home-server-route-the-0-option)**: run the same
  backend container on a server at home, reachable through a Cloudflare
  Tunnel, with the frontend on Cloudflare (Workers or Pages, both free).
  About $10/year for a domain.
  Good for a pre-alpha.
- **AWS route (Phases 2–8)**: the same container on ECS Fargate, for learning
  AWS or once you need it to stay up reliably.

The container and the app's settings are the same on both, so moving from
home to AWS later only changes where it runs.

---

## Phase 1 — Docker on your machine

**You'll learn:** images vs. containers, Dockerfiles, layers and caching,
multi-stage builds, build arguments vs. runtime environment variables, Docker
Compose.

**Install:** Docker Desktop for Windows (uses WSL 2). Check with
`docker run hello-world`.

**Concepts first (read before writing anything):**
- An **image** is a packaged filesystem plus a start command; a **container**
  is a running copy of it. Images are built from a `Dockerfile`, one layer per
  instruction; unchanged layers are reused from cache, so copy the files that
  change least (dependency lists) before the ones that change most (source).
- A **multi-stage build** uses a big image with build tools (JDK, Node) to
  compile, then copies only the result into a small runtime image.
- **Build-time vs. run-time config.** The backend reads its settings
  (`SUPABASE_DB_URL`, `CORS_ALLOWED_ORIGINS`, `PORT`…) when it *starts*, so
  you pass them when running the container. The frontend's `VITE_*` values are
  baked into the JavaScript *when it's built*, so they're build arguments, and
  changing them means rebuilding.

### 1a. Backend image — `backend/Dockerfile`

```dockerfile
# ---- Build stage: compile the jar with Maven and JDK 25 ----
FROM maven:3.9-eclipse-temurin-25 AS build
WORKDIR /app

# Dependencies first: this layer is cached until pom.xml changes.
COPY pom.xml .
RUN mvn -q dependency:go-offline

COPY src ./src
RUN mvn -q package -DskipTests

# ---- Run stage: just a JRE and the jar ----
FROM eclipse-temurin:25-jre
WORKDIR /app

# Don't run as root inside the container.
RUN useradd --system --uid 1001 app
USER app

COPY --from=build /app/target/*.jar app.jar

EXPOSE 8080
ENTRYPOINT ["java", "-XX:MaxRAMPercentage=75", "-jar", "app.jar"]
```

Notes:
- If a tag doesn't exist when you read this, pick the current one for Java 25
  from Docker Hub (`maven`, `eclipse-temurin`).
- This uses `mvn` from the image instead of `./mvnw`: on Windows, Git can
  check `mvnw` out with Windows line endings, which breaks it inside Linux.
- `-DskipTests` keeps image builds fast; run the tests separately (Phase 7's
  pipeline does).
- `MaxRAMPercentage` lets Java size its memory from the container's limit.
- The file must be named exactly `Dockerfile` (no extension). Compose's
  `build: ./backend` looks for that name; `Dockerfile.docker` fails with
  "failed to read dockerfile". A different name needs `dockerfile:` under
  `build:` in the compose file.
- `COPY pom.xml .`: the `.` is the destination, the current folder inside the
  image (`/app`, set by `WORKDIR`). `-q` is Maven's quiet mode; remove it (or
  use `-X`) when a build fails and you want more detail.

Add `backend/.dockerignore` so the build doesn't upload junk:

```
target/
.idea/
*.iml
```

### 1b. Frontend image — `frontend/Dockerfile`

You won't run this in AWS (S3 serves the frontend), but building it teaches
the other half of Docker and lets you run the whole app locally in containers.

```dockerfile
# ---- Build stage ----
FROM node:22-alpine AS build
WORKDIR /app

COPY package.json package-lock.json ./
RUN npm ci

COPY . .

# Baked into the JavaScript at build time.
ARG VITE_API_BASE
ARG VITE_SUPABASE_URL
ARG VITE_SUPABASE_PUBLISHABLE_KEY
RUN npm run build

# ---- Serve the static files with nginx ----
FROM nginx:1.27-alpine
COPY nginx.conf /etc/nginx/conf.d/default.conf
COPY --from=build /app/dist /usr/share/nginx/html
```

`frontend/nginx.conf` — the app uses browser routing (`/dashboard`,
`/reset-password`…), so unknown paths must return `index.html`:

```nginx
server {
    listen 80;
    root /usr/share/nginx/html;

    location / {
        try_files $uri /index.html;
    }
}
```

`frontend/.dockerignore`:

```
node_modules/
dist/
.env
```

(Ignoring `.env` makes the image depend only on the build arguments you pass.)

Check the names match exactly: the file must be `nginx.conf` because the
Dockerfile copies `nginx.conf`, and each `ARG` must be spelled like the
variable the code reads. A misspelled `ARG` (say `VITE_SUPABASE_PLUBISHABLE_KEY`)
doesn't fail the build: the value is just empty, and the site opens to a blank
page with a Supabase "key is required" error in the browser console.

### 1c. Run both with Docker Compose — `docker-compose.yml` at the repo root

```yaml
services:
  backend:
    build: ./backend
    ports:
      - "8080:8080"
    environment:
      SUPABASE_DB_URL: ${SUPABASE_DB_URL}
      SUPABASE_DB_USERNAME: ${SUPABASE_DB_USERNAME}
      SUPABASE_DB_PASSWORD: ${SUPABASE_DB_PASSWORD}
      CORS_ALLOWED_ORIGINS: http://localhost:3000

  frontend:
    build:
      context: ./frontend
      args:
        VITE_API_BASE: http://localhost:8080
        VITE_SUPABASE_URL: ${VITE_SUPABASE_URL}
        VITE_SUPABASE_PUBLISHABLE_KEY: ${VITE_SUPABASE_PUBLISHABLE_KEY}
    ports:
      - "3000:80"
```

Compose fills `${…}` from a `.env` file next to it. The repo's root
`.gitignore` ignores `.env` files in every folder, and `.env.example` lists
the variables. Make your own copy and fill in the real values:

```powershell
Copy-Item .env.example .env
```

`git check-ignore .env` should print `.env`. Ignore rules don't apply to files
git already tracks: if a `.env` was committed before, untrack it with
`git rm --cached <path>` (the file stays on disk) and commit.

`docker compose config --quiet` checks the compose file and that every `${…}`
resolves, without building anything. Then:

```powershell
docker compose up --build
```

Stop the backend in IntelliJ first, or the container can't use port 8080.

**Check:** open http://localhost:3000, sign in, and see your data. Also add
`http://localhost:3000/**` to Supabase → Auth → URL Configuration → Redirect
URLs if you try the email flows here.

**Try while you're here:** `docker images` (note the sizes: the run stage is
much smaller than the build stage), `docker compose logs backend`,
`docker exec -it <container> sh`, rebuild after editing only a `.java` file
and notice the dependency layer comes from cache.

**Linux is case-sensitive, Windows isn't.** Docker builds, Cloudflare and AWS
all build on Linux, where `Income.tsx` and `income.tsx` are different files.
If you rename a file only by changing its case on Windows, git doesn't notice
(`core.ignorecase` is on), so the repo keeps the old name and a Linux build
fails with "Cannot find module". Rename it through git instead:

```powershell
git mv -f src/types/Income.tsx src/types/income.tsx
```

---

## Home server route (the $0 option)

Use this **instead of Phases 2–8** to run the backend on a computer at home.
Your data stays in Supabase, so the home server only runs code: if it dies,
nobody loses anything.

**You'll learn:** running containers as a long-lived service, reverse tunnels,
DNS, static hosting with a Git-connected build, and the basics of keeping an
internet-facing server safe.

```
 Browser ──HTTPS──► Cloudflare Workers (React app as static files, free)
    │
    └──HTTPS──► api.yourdomain.com ──► Cloudflare ══ tunnel ══► cloudflared ──► backend container
                                                     (outbound from        (both on your home server)
                                                      your home)
                                                                                │ Postgres
                                                                                ▼
                                                                    Supabase (unchanged)
```

**Why a Cloudflare Tunnel instead of opening ports on your router:** the
`cloudflared` program on your server makes an *outgoing* connection to
Cloudflare, and requests come back through it. Nothing on your router is
opened, your home IP address stays hidden, HTTPS comes free, and it works even
if your provider doesn't give you a public IP of your own.

**What you need:** a domain (~$10/year; buy it at Cloudflare or move an
existing one's DNS to Cloudflare) and a free Cloudflare account. Phase 1
working on your own machine.

### H1. Prepare the server

**Use Linux** (Ubuntu Server LTS or Debian) if you can. Docker Desktop on
Windows works, but it doesn't start until someone signs in, so the API would
stay down after a reboot until you log in.

1. Install **Docker Engine** and the **Compose plugin** (Docker's install
   instructions for your distribution), then `sudo systemctl enable docker` so
   it starts on boot. To use `docker` without `sudo`, add yourself to the
   `docker` group and log out and back in:
   ```bash
   sudo usermod -aG docker $USER
   ```
   Being in that group is effectively root on the server, so add only your
   own account. Never fix "permission denied … docker.sock" with
   `chmod 666` on the socket.
2. **Automatic security updates:** on Ubuntu/Debian,
   `sudo apt install unattended-upgrades` and
   `sudo dpkg-reconfigure --priority=low unattended-upgrades`.
3. **Firewall:** allow SSH only from your home network and nothing else
   inbound (the tunnel needs no inbound ports):
   ```bash
   sudo ufw default deny incoming
   sudo ufw allow from 192.168.1.0/24 to any port 22 proto tcp   # use your home network's range
   sudo ufw enable
   ```
4. **Keep it apart from your personal devices** if your router can: a guest
   network or separate VLAN for the server. If something ever gets in, it
   can't reach your laptop or phone.
5. **Clone the repo with a deploy key.** GitHub doesn't accept account
   passwords for git, so cloning a private repo over HTTPS fails with
   "Password authentication is not supported". A deploy key is an SSH key
   that can only read this one repo:
   ```bash
   ssh-keygen -t ed25519 -C "olympus deploy key" -f ~/.ssh/budget_app_deploy -N ""
   cat ~/.ssh/budget_app_deploy.pub
   ```
   On GitHub: repo → **Settings → Deploy keys → Add deploy key**, paste the
   `.pub` line, leave **Allow write access** off. Then on the server:
   ```bash
   cat >> ~/.ssh/config <<'EOF'
   Host github.com
       IdentityFile ~/.ssh/budget_app_deploy
       IdentitiesOnly yes
   EOF
   chmod 600 ~/.ssh/config
   cd ~
   git clone git@github.com:coxioxi/Budget-App.git
   ```
   Run it from your home folder, not from inside an existing `Budget-App`
   folder, or you get `Budget-App/Budget-App`. Afterwards `git pull` needs no
   password.
6. **Check that containers can look up names.** If the server uses
   `systemd-resolved` (`nameserver 127.0.0.53` in `/etc/resolv.conf`) or only
   gets IPv6 DNS servers from the router, builds can fail with "Temporary
   failure in name resolution" even though the server itself resolves fine.
   Test, and if it fails give Docker its own DNS servers:
   ```bash
   docker run --rm busybox nslookup repo.maven.apache.org
   cat /etc/docker/daemon.json 2>/dev/null   # if it exists, add "dns" to it instead
   echo '{ "dns": ["1.1.1.1", "8.8.8.8"] }' | sudo tee /etc/docker/daemon.json
   sudo systemctl restart docker
   ```
   If that's not enough (for example, the server has no IPv4 route), let the
   build use the server's own network by adding `network: host` under the
   backend's `build:` in the compose file (shown in H3).

### H2. Create the tunnel

1. In the Cloudflare dashboard, go to **Zero Trust → Networks → Tunnels →
   Create a tunnel**, type **Cloudflared**, name it `budget-home`.

   Tunnels are free, and so is the Zero Trust Free plan (up to 50 seats). A
   seat is someone signing in to Cloudflare Access or WARP, not your app's
   users, so this setup uses none. Pick the **Free** plan if asked, add no
   paid add-ons, and don't put Cloudflare Access in front of the API (its
   login page would break the app's requests).
2. Choose **Docker** as the environment. It shows a command like
   `docker run cloudflare/cloudflared:latest tunnel --no-autoupdate run --token eyJ…`.
   **Don't run it** (the compose file in H3 starts `cloudflared` for you, and
   a second one outside the compose network can't reach the backend). Copy
   only the token after `--token`. It's a secret (anyone with it can attach
   to your tunnel), so it goes in `.env`, never in git.
3. In the tunnel's **Routes** tab, **Add route → Published application**
   (older dashboards: **Public hostname**): subdomain `api`, your domain,
   service type **HTTP**, URL `backend:8080`.
   - `backend` is the backend container's name inside the Compose network
     from H3, so requests reach it without any port being published on the
     server. `localhost` would mean the `cloudflared` container itself.
   - **HTTP, not HTTPS.** The backend speaks plain HTTP. Visitors still get
     HTTPS from Cloudflare, and the tunnel is encrypted; only the hop inside
     your server is HTTP. With HTTPS here, the backend logs
     `Invalid character found in method name [0x160x030x01…]` (the start of
     an HTTPS handshake) and Cloudflare shows 502.

### H3. Run the backend and the tunnel — `docker-compose.home.yml`

At the repo root on the server:

```yaml
services:
  backend:
    build: ./backend
    restart: unless-stopped
    environment:
      SUPABASE_DB_URL: ${SUPABASE_DB_URL}
      SUPABASE_DB_USERNAME: ${SUPABASE_DB_USERNAME}
      SUPABASE_DB_PASSWORD: ${SUPABASE_DB_PASSWORD}
      CORS_ALLOWED_ORIGINS: ${CORS_ALLOWED_ORIGINS}
    # No "ports:" on purpose: only the tunnel container can reach it.

  tunnel:
    image: cloudflare/cloudflared:latest
    restart: unless-stopped
    command: tunnel --no-autoupdate run
    environment:
      TUNNEL_TOKEN: ${CLOUDFLARE_TUNNEL_TOKEN}
    depends_on:
      - backend
```

`.env` next to it (check `git check-ignore .env` prints `.env` before saving):

```
SUPABASE_DB_URL=jdbc:postgresql://<pooler host>:5432/postgres
SUPABASE_DB_USERNAME=postgres.<project-ref>
SUPABASE_DB_PASSWORD=...
CORS_ALLOWED_ORIGINS=https://budget-app.<your-subdomain>.workers.dev
CLOUDFLARE_TUNNEL_TOKEN=...
```

Use the Supabase **Session pooler** connection string (Phase 4b explains why);
it works on any home connection. The value starts with `jdbc:` exactly once:
a JDBC-format string copied from Supabase already includes it, so don't add
another. With
`jdbc:jdbc:postgresql://…` the backend stops at startup with "Driver
org.postgresql.Driver claims to not accept jdbcUrl". Set
`CORS_ALLOWED_ORIGINS` to your frontend's address once you have it in H4; a
placeholder is fine for now.

If builds can't resolve names (H1 step 6), use this for the backend's
`build:` instead. It only affects building the image:

```yaml
    build:
      context: ./backend
      network: host
```

Then:

```bash
sudo chmod 600 .env
docker compose -f docker-compose.home.yml up -d --build
```

`restart: unless-stopped` plus Docker starting on boot means both containers
come back by themselves after a reboot or power cut. After changing `.env`,
run `up -d` again; `restart` doesn't reload it.

If image downloads fail with `connection reset by peer` between two IPv6
addresses, the home network's IPv6 is dropping large transfers. Retry first;
if it keeps happening, turn IPv6 off just for the download (it comes back on
at the next reboot, or with the same commands set to `0`):

```bash
sudo sysctl -w net.ipv6.conf.all.disable_ipv6=1
sudo sysctl -w net.ipv6.conf.default.disable_ipv6=1
docker compose -f docker-compose.home.yml up -d --build
sudo sysctl -w net.ipv6.conf.all.disable_ipv6=0
sudo sysctl -w net.ipv6.conf.default.disable_ipv6=0
```

Turn it back on afterwards: if the router only hands out IPv6 DNS servers,
the server can't look anything up without it.

**Check:**
- `docker compose -f docker-compose.home.yml ps` shows both running.
- The tunnel shows **Healthy** in the Cloudflare dashboard.
- From any network (try your phone on mobile data):
  `https://api.yourdomain.com/api/expense` returns **401**, meaning the
  request reached your backend and it wants a token.

### H4. Frontend on Cloudflare Workers

Cloudflare's dashboard now creates a **Worker** when you import a repo. A
Worker can serve the built site as static files; `frontend/wrangler.jsonc`
tells it where they are:

```jsonc
{
  "name": "budget-app",
  "compatibility_date": "2026-12-01",
  "assets": {
    "directory": "./dist",
    "not_found_handling": "single-page-application"
  }
}
```

- `"name"` must match the Worker's name in the dashboard (it's the first part
  of its `*.workers.dev` address). If they differ, a deploy can create or
  update a different Worker.
- `"directory": "./dist"` publishes the **built** site. Without this file,
  Cloudflare publishes the source folder: the page stays white and the console
  says `Failed to load module script … MIME type of ""` for `main.tsx`.
- `"not_found_handling"` sends `/dashboard`, `/reset-password` and other app
  routes to `index.html`, so opening or reloading them works instead of 404.

Steps:

1. Cloudflare dashboard → **Workers & Pages → Create → Import a repository**,
   pick the repo. It starts a first build straight away, before you can
   change anything; let it fail and fix the settings next.
2. Project → **Settings → Build**:
   - Root directory / Path: `frontend` (otherwise npm can't find
     `package.json`: `ENOENT … /opt/buildhome/repo/package.json`)
   - Build command: `npm run build`
   - Deploy command: `npx wrangler deploy`
   - Branch: `master`
   - **Build** variables (not the runtime ones): `VITE_API_BASE` =
     `https://api.yourdomain.com`, `VITE_SUPABASE_URL`,
     `VITE_SUPABASE_PUBLISHABLE_KEY` (public by design), `NODE_VERSION` =
     `22`. Never put the `SUPABASE_DB_*` values here. If these are missing,
     the build succeeds but the site is a white page with "supabaseUrl is
     required" in the console.
3. Start a new build by pushing a commit. A build can't always be retried
   after its settings change ("cannot retry a build that was created with a
   seed_repo override"); an empty commit works:
   ```powershell
   git commit --allow-empty -m "Rebuild frontend"
   git push
   ```
   A good log shows `vite build`, `✓ built in …`, then `wrangler deploy`
   uploading files. You get an address like
   `https://budget-app.<your-subdomain>.workers.dev`; you can add
   `app.yourdomain.com` under the Worker's **Domains & Routes**.
4. Put that address in the server's `.env` as `CORS_ALLOWED_ORIGINS` (exactly,
   no trailing `/`; comma-separate it with a custom domain if you added one),
   then `docker compose -f docker-compose.home.yml up -d` to restart with it.
5. Supabase → **Auth → URL Configuration**: Site URL = the frontend address;
   add `<frontend address>/**` to Redirect URLs.

Every push to `master` now rebuilds the frontend automatically.

**Using Pages instead** works the same way: Root directory `frontend`, build
command `npm run build`, output directory `dist`, the same variables under
**Settings → Variables and Secrets**. Pages needs no `wrangler.jsonc` (it
may warn about the file and ignore it) and serves `index.html` for unknown
paths on its own.

**Check:** open the frontend address, sign in, add an expense, reload
`/dashboard` directly, try a password reset email.

### H5. Updating the backend

```bash
cd Budget-App
git pull
docker compose -f docker-compose.home.yml up -d --build
docker image prune -f      # removes the old image layers
```

The API is down for the ~20–60 seconds the new container takes to start.
Fine for a pre-alpha; Phase 7's ideas apply here too if you want to automate
it later.

**Logs:** `docker compose -f docker-compose.home.yml logs -f backend`

### H6. Keeping it safe

- **Only the API goes through the tunnel.** Never add public hostnames for
  SSH, Docker, your router or other services at home. To manage the server
  away from home, use Tailscale or Cloudflare Access with a login, not an open
  hostname.
- **Rate limiting:** Cloudflare → your domain → **Security → WAF → Rate
  limiting rules** has a free rule; e.g. block an IP that makes more than 100
  requests to `api.yourdomain.com` in 10 seconds.
- **Updates:** `unattended-upgrades` covers the OS. Rebuild the backend image
  every few weeks (`--build --pull`) to pick up Java and base image fixes, and
  restart the tunnel container to update `cloudflared`.
- **Secrets:** `.env` stays on the server with `chmod 600`. If the tunnel
  token ever leaks, delete and recreate the tunnel in the dashboard.
- **Your internet plan:** some home plans forbid running servers. A tunnel
  is outgoing traffic and rarely a problem in practice, but check if unsure.

### When something doesn't work (home server)

| Symptom | Usual cause |
|---|---|
| `git clone`: "Password authentication is not supported" | GitHub needs a key or token, not your password; use a deploy key (H1 step 5) |
| "permission denied … /var/run/docker.sock" | Your user isn't in the `docker` group; `sudo usermod -aG docker $USER`, then log out and back in |
| Build: "Temporary failure in name resolution" | Containers can't reach the server's DNS; give Docker DNS servers or build with `network: host` (H1 step 6) |
| Image download: "connection reset by peer" between IPv6 addresses | Flaky home IPv6; retry, or turn IPv6 off just for the download (H3) |
| Tunnel "Down" or "Inactive" in the dashboard | `tunnel` container not running, or a wrong token; check `docker compose ... logs tunnel` |
| `api.yourdomain.com` gives Cloudflare error 502 | Check the backend's logs first. Crashed at startup (see the next rows), still starting, or the route is wrong: it must be **HTTP** with URL `backend:8080` |
| Backend logs: `Invalid character found in method name [0x160x030x01…]` | The route's service type is HTTPS; change it to HTTP |
| Backend logs: "claims to not accept jdbcUrl, jdbc:jdbc:…" | `SUPABASE_DB_URL` has `jdbc:` twice; keep one |
| Error 1033 | The tunnel has no running connector; start the `tunnel` container |
| Browser CORS error | `CORS_ALLOWED_ORIGINS` doesn't exactly match the frontend's address (no trailing `/`), or the backend wasn't recreated with `up -d` after changing it |
| Backend logs: connection timeout to Supabase | Using the direct database host; use the Session pooler |
| Everything down after a power cut | Docker isn't enabled at boot (`sudo systemctl enable docker`), or the server didn't power back on (set "power on after AC loss" in its BIOS if available) |
| Frontend build: `ENOENT … package.json` | Root directory isn't `frontend` |
| Frontend build: "Cannot find module" that exists on your PC | The file's case differs in git (Windows ignores case, Linux doesn't); fix with `git mv -f` (Phase 1) |
| White page, console: `main.tsx` … `MIME type of ""` | The source folder is published instead of `dist`: missing `wrangler.jsonc`, or (Pages) output directory isn't `dist` |
| White page, console: "supabaseUrl is required" | The `VITE_*` build variables are missing; add them and rebuild |
| "There is nothing here yet" (404) on `*.workers.dev` | No Worker deployed under that name; check the name in the dashboard and in `wrangler.jsonc` |
| Old version still showing after a push | The build is still running or failed; check the build log before assuming a cache problem |

**Moving to AWS later:** the backend image and its settings stay the same. Go
through Phases 2–8, point `VITE_API_BASE` at the new address (or keep
`api.yourdomain.com` and point its DNS there), and stop the home containers.

---

## Phase 2 — AWS account, safely

**You'll learn:** the root user vs. IAM, MFA, regions, billing alarms, the
AWS CLI.

1. Create an AWS account. Turn on **MFA for the root user** immediately, then
   stop using root for daily work.
2. **IAM Identity Center** → create a user for yourself with the
   `AdministratorAccess` permission set (fine while learning; in a team you'd
   narrow it). Sign in through its portal from now on.
3. **Billing → Budgets → Create budget**: a monthly cost budget of e.g. $50
   with email alerts at 50% and 100%. Also enable Free Tier usage alerts.
4. **Pick one region and stay in it** — ideally the same region as your
   Supabase project (Supabase → Project Settings shows it) so database calls
   are fast. Everything below assumes that region.
5. Install the **AWS CLI v2**, then `aws configure sso` and sign in. Check:
   `aws sts get-caller-identity` prints your account.

---

## Phase 3 — Push the backend image to ECR

**You'll learn:** container registries, image tags, authenticating Docker to
AWS.

ECR (Elastic Container Registry) is AWS's private Docker Hub.

```powershell
aws ecr create-repository --repository-name budget-backend
```

Note the `repositoryUri` it prints (`<account>.dkr.ecr.<region>.amazonaws.com/budget-backend`).

```powershell
aws ecr get-login-password | docker login --username AWS --password-stdin <account>.dkr.ecr.<region>.amazonaws.com
docker build -t budget-backend ./backend
docker tag budget-backend <repositoryUri>:v1
docker push <repositoryUri>:v1
```

Use real version tags (`v1`, `v2`, or the git commit hash) rather than only
`latest`: it's how you know exactly what's running and how you roll back.

**Check:** the image shows under ECR → Repositories → budget-backend.

---

## Phase 4 — Prepare the backend for the cloud

Two small code changes, plus the database connection.

### 4a. A health check endpoint

The load balancer needs a URL that returns 200 when the app is up, but every
endpoint currently requires sign-in (401). Add Spring Boot Actuator:

- `pom.xml`: add `spring-boot-starter-actuator`.
- `application.properties`: `management.endpoints.web.exposure.include=health`
- `SecurityConfig`: permit `GET /actuator/health` before `.anyRequest().authenticated()`.
- `ApiSecurityTests` will need a test that `/actuator/health` is reachable
  without a token (and the rest still aren't).

### 4b. Database connection from AWS

Supabase's **direct** connection (`db.<project>.supabase.co`) is IPv6-only on
most plans, and Fargate tasks in a default VPC only have IPv4, so it would
time out. In Supabase → **Connect**, copy the **Session pooler** connection
string instead (host like `aws-0-<region>.pooler.supabase.com`, port 5432,
user `postgres.<project-ref>`). Turn it into
`SUPABASE_DB_URL=jdbc:postgresql://<host>:5432/postgres` with the matching
username. Test it locally first: put those values in your root `.env` and run
`docker compose up` again.

Rebuild and push as `v2` after these changes.

---

## Phase 5 — Run the backend on ECS Fargate

**You'll learn:** clusters, task definitions, services, security groups,
load balancers and target groups, IAM roles for tasks, Secrets Manager,
CloudWatch Logs.

Do this phase in the **AWS Console** the first time so you see every piece;
Phase 7 suggests automating it afterwards.

1. **Secrets Manager → Store a new secret** ("Other type of secret") named
   `budget/backend` with keys `SUPABASE_DB_URL`, `SUPABASE_DB_USERNAME`,
   `SUPABASE_DB_PASSWORD`. Secrets never go in task definitions, images or
   git.
2. **Security groups (VPC → Security groups)**, in the default VPC:
   - `budget-alb-sg`: inbound HTTP 80 from anywhere.
   - `budget-task-sg`: inbound TCP 8080 **only from `budget-alb-sg`**. The
     container is then unreachable except through the load balancer.
3. **ECS → Clusters → Create**: `budget`, infrastructure AWS Fargate.
4. **ECS → Task definitions → Create**:
   - Launch type Fargate, OS Linux/X86_64 (or ARM64 if you build for it),
     CPU 0.5 vCPU, memory 1 GB.
   - Task execution role: let it create `ecsTaskExecutionRole`, then in IAM
     give that role permission to read the `budget/backend` secret
     (`secretsmanager:GetSecretValue` on its ARN).
   - Container: image `<repositoryUri>:v2`, port 8080.
   - Environment variables: `CORS_ALLOWED_ORIGINS` = set in Phase 6 (put a
     placeholder for now).
   - Secrets ("ValueFrom"): the three keys from `budget/backend`.
   - Logging: CloudWatch (default) — this is where your Spring logs go.
5. **EC2 → Load balancers → Create Application Load Balancer**:
   internet-facing, default VPC with at least two subnets, security group
   `budget-alb-sg`, listener HTTP:80 forwarding to a new **target group**
   (type IP, HTTP:8080, health check path `/actuator/health`).
6. **ECS → budget cluster → Create service**: the task definition, 1 task,
   security group `budget-task-sg`, public IP **on** (the task needs internet
   to pull the image and reach Supabase without a NAT gateway, which would add
   ~$30/month), attached to the load balancer's target group.

**Check:**
- The service shows 1 running task, and the target group shows it
  **healthy**. If not: ECS → task → Logs, and the target group's health
  status reason.
- `curl http://<alb-dns-name>/actuator/health` returns `{"status":"UP"}`.
- `curl http://<alb-dns-name>/api/expense` returns 401 (auth is working).

**Debugging habits to build here:** read the task's stopped reason when a task
dies, read CloudWatch logs, and remember that "timeout" usually means a
security group or network path, while "connection refused" means nothing is
listening.

---

## Phase 6 — Frontend on S3 + CloudFront, one address for both

**You'll learn:** S3 static hosting, CDNs and caching, origins and behaviors,
Origin Access Control, CloudFront Functions, cache invalidation.

1. **S3 → Create bucket** `budget-frontend-<something-unique>`, keep **Block
   all public access on** (CloudFront will read it privately).
2. **CloudFront → Create distribution**:
   - Origin: the S3 bucket, with **Origin Access Control** (let it update the
     bucket policy).
   - Default root object: `index.html`. Viewer protocol: redirect HTTP to
     HTTPS.
3. Add a second **origin**: the load balancer's DNS name, protocol HTTP only.
4. Add a **behavior**: path pattern `/api/*` → the load balancer origin,
   caching **disabled** (managed policy *CachingDisabled*), origin request
   policy *AllViewerExceptHostHeader* (forwards the `Authorization` header),
   allowed methods GET, HEAD, OPTIONS, PUT, POST, PATCH, DELETE.
5. **Browser routing:** create a **CloudFront Function** (viewer request) and
   attach it to the *default* behavior only:

   ```js
   function handler(event) {
       var request = event.request;
       // Paths without a file extension are app pages: serve index.html.
       if (!request.uri.includes('.')) {
           request.uri = '/index.html';
       }
       return request;
   }
   ```

   (Don't use CloudFront "custom error pages" for this: they'd also turn the
   API's 401/403/404 responses into `index.html`.)
6. Note the distribution's domain, `https://dxxxxxxxx.cloudfront.net`. Then:
   - **Backend:** set `CORS_ALLOWED_ORIGINS` to that domain in the task
     definition (create a new revision) and update the service.
   - **Supabase → Auth → URL Configuration:** Site URL = that domain; add
     `https://dxxxxxxxx.cloudfront.net/**` to Redirect URLs.
7. **Build and upload the frontend** with the API on the same address:

   ```powershell
   cd frontend
   $env:VITE_API_BASE = "https://dxxxxxxxx.cloudfront.net"
   npm run build
   aws s3 sync dist s3://budget-frontend-<something-unique> --delete
   aws cloudfront create-invalidation --distribution-id <id> --paths "/*"
   ```

   The invalidation clears CloudFront's cached copies so users get the new
   files.

**Check:** open the CloudFront address, sign up or sign in, add an expense,
reload `/dashboard` directly (tests the routing function), try the password
reset email (tests the Supabase redirect).

---

## Phase 7 — Make it repeatable (when the manual version works)

Pick one at a time:

- **Deploy script:** a PowerShell script that builds, tags with the git commit
  hash, pushes to ECR and runs
  `aws ecs update-service --cluster budget --service <name> --force-new-deployment`
  after registering the new task definition revision.
- **GitHub Actions:** on push to `master`, run the backend tests, build and
  push the image, deploy to ECS, build the frontend, sync to S3 and
  invalidate CloudFront. Use **OIDC** (GitHub's identity federated into an IAM
  role) instead of storing AWS keys in GitHub.
- **Infrastructure as code:** recreate everything from Phases 3–6 with AWS
  CDK (TypeScript or Java) or Terraform. Tear the manual version down and
  bring it back with one command — the best test that you understand it.
- **Custom domain:** register it in Route 53, request a certificate in
  **ACM in us-east-1** (CloudFront requires that region), add it to the
  distribution as an alternate domain name, then update `CORS_ALLOWED_ORIGINS`,
  `VITE_API_BASE` and Supabase's URLs to the new domain.
- **Lock down the load balancer** so only CloudFront can reach it: in
  `budget-alb-sg`, replace "HTTP from anywhere" with the AWS-managed prefix
  list `com.amazonaws.global.cloudfront.origin-facing`.

---

## Phase 8 — Turning it off

To stop paying, delete in this order: the ECS **service** (set tasks to 0
first), the **load balancer** and **target group**, the ECS cluster, the
CloudFront distribution (disable, wait, then delete), the S3 bucket, the ECR
images, the secret (Secrets Manager waits 7+ days before deleting), and the
CloudWatch log group. Check **Billing → Bills** a day later. The load balancer
and the running task are the main costs, so scaling the service to 0 tasks
and deleting the load balancer stops most of it.

---

## Reference: every setting and where it lives

| Setting | Used by | Local | AWS |
|---|---|---|---|
| `SUPABASE_DB_URL`, `SUPABASE_DB_USERNAME`, `SUPABASE_DB_PASSWORD` | backend, at start | root `.env` (Compose) | Secrets Manager → task definition secrets |
| `CORS_ALLOWED_ORIGINS` | backend, at start | `http://localhost:3000` | the CloudFront domain |
| `PORT` | backend, at start | default 8080 | default 8080 |
| `VITE_API_BASE` | frontend, at build | `http://localhost:8080` | the CloudFront domain |
| `VITE_SUPABASE_URL`, `VITE_SUPABASE_PUBLISHABLE_KEY` | frontend, at build | `frontend/.env` | same values at build time (public by design) |
| Site URL, Redirect URLs | Supabase dashboard | `http://localhost:5173/**`, `http://localhost:3000/**` | the CloudFront domain `/**` |

## When something doesn't work

| Symptom | Usual cause |
|---|---|
| Task keeps stopping, "CannotPullContainerError" | No public IP on the task, or the execution role can't read ECR |
| Task stops, "ResourceInitializationError … secrets" | Execution role can't read the secret |
| Target group "unhealthy" | Health check path wrong, `/actuator/health` not permitted in `SecurityConfig`, or the task security group doesn't allow 8080 from the ALB group |
| Backend logs: connection timeout to Supabase | Using the IPv6-only direct host; use the Session pooler |
| Browser: CORS error | `CORS_ALLOWED_ORIGINS` doesn't exactly match the site's origin (scheme, no trailing slash) |
| API calls get HTML back | `/api/*` behavior missing, or the routing function attached to it |
| Reloading `/dashboard` gives 403 from S3 | Routing function not attached to the default behavior |
| Old version still showing after deploy | Forgot the CloudFront invalidation |
