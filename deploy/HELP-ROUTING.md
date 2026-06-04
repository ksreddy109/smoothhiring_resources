# Help center routing (`smoothhiring.com/help/`)

## Problem

`https://smoothhiring.com/help/` was **301 redirecting** to `https://help.smoothhiring.com/help`, then to `/help/getting-started/tasks`. That breaks the expectation that the apex domain is the canonical help URL.

**Root cause:** Frappe treats `/help/` (trailing slash) differently from `/help` and issues an absolute redirect to the wiki’s primary host (`help.smoothhiring.com`). `/help` without the slash already worked on apex when the origin Lambda sets `Host: help.smoothhiring.com`.

Marketing **Help Center** (`/help-center/`) stays on **WordPress** (Flywheel). Product docs/wiki live on **Frappe** (Frappe Cloud) under `/help/*`.

## Current architecture (verified)

| URL | Origin | Notes |
|-----|--------|-------|
| `smoothhiring.com/*` (default) | WordPress Flywheel | Blog, marketing, `/help-center/`, etc. |
| `smoothhiring.com/resources/*` | S3 static Next app | See `cloudfront-redirect-resources-host.js` |
| `smoothhiring.com/help/*` | Frappe (`help.smoothhiring.com`) | Already routed in prod; Host header was wrong |
| `smoothhiring.com/assets/wiki/*`, `/assets/frappe/*`, `/files/*` | Frappe | Required for help page CSS/JS |

DNS:

- **Apex / www** → CloudFront `d2bdluyam2rf0m.cloudfront.net` (see `route53-apex-ipv6.json`)
- **help.smoothhiring.com** → Frappe Cloud (`n1.smoothhrms.com`)

## Fix (code in this repo)

**CloudFront Function** `smoothhiring-redirect-resources-host` (viewer-request on default + help behaviors):

1. **`help.smoothhiring.com/help…` → `smoothhiring.com/help…`** — same pattern as `resources.smoothhiring.com`.
2. **`smoothhiring.com/help/` → `smoothhiring.com/help`** — avoids Frappe’s subdomain redirect on the trailing-slash URL.

**Lambda@Edge** `help-wiki-origin-host-edge` (origin-request on `/help`, `/help/*`, wiki assets):

1. Set **`Host: help.smoothhiring.com`** for the Frappe origin (`n1.smoothhrms.com`).
2. Normalize **`/help/` → `/help`** on the origin URI (belt-and-suspenders).

WordPress is untouched; only `/help*` and Frappe asset paths use the Frappe origin. Marketing **`/help-center/`** stays on Flywheel.

## Deploy steps (AWS console or CLI)

### 1. Publish Lambda@Edge

**Important:** `help-wiki-origin-host-edge` uses handler `index.handler`. The zip must contain **`index.js`**, not `help-wiki-origin-host-edge.js` (wrong name causes CloudFront 503 `LambdaExecutionError`).

```bash
cd deploy
./package-help-wiki-lambda.sh
aws lambda update-function-code \
  --region us-east-1 \
  --function-name help-wiki-origin-host-edge \
  --zip-file fileb://help-wiki-origin-host-edge.zip
aws lambda publish-version --region us-east-1 --function-name help-wiki-origin-host-edge
# Update CloudFront associations to the new :N version ARN

zip -j cloudfront-apex-viewer-request.zip cloudfront-redirect-resources-host.js

# Update the function that is already associated with the apex distribution
# (name may differ in your account — check CloudFront → Behaviors → Lambda associations)
aws lambda update-function-code \
  --region us-east-1 \
  --function-name smoothhiring-apex-viewer-request \
  --zip-file fileb://cloudfront-apex-viewer-request.zip

# Publish a new version (required for Lambda@Edge)
aws lambda publish-version \
  --region us-east-1 \
  --function-name smoothhiring-apex-viewer-request
```

### 2. CloudFront (distribution `d2bdluyam2rf0m`)

Ensure cache behaviors match `create-www-cloudfront-distribution.json`:

- **Origin** `frappe-help-origin` → `help.smoothhiring.com` (HTTPS)
- **Path patterns** → Frappe origin: `/help*`, `/assets/frappe*`, `/assets/wiki*`, `/files*`
- **Viewer-request Lambda** on **default** behavior and **`/help*`** behavior (use the new published version ARN)

Invalidate after deploy:

```bash
aws cloudfront create-invalidation \
  --distribution-id EXXXXXXXXX \
  --paths "/help/*" "/help" "/assets/wiki/*" "/assets/frappe/*"
```

### 3. Route 53

No change required for apex if it already aliases CloudFront. Keep **help.smoothhiring.com** pointing at Frappe (used as origin hostname and for direct admin access).

### 4. Frappe Cloud (recommended)

In the Frappe site settings, set the public site URL / custom domain to prefer **`https://smoothhiring.com/help`** so generated links in wiki content use the apex path instead of `help.smoothhiring.com`. Without this, pages may still work but internal links can point at the subdomain.

## Verify

```bash
# Should NOT redirect to help.smoothhiring.com
curl -I "https://smoothhiring.com/help/"
# Expect: 301 Location: /help/getting-started/tasks (relative) or 200

# Subdomain help URLs should consolidate to apex
curl -I "https://help.smoothhiring.com/help/getting-started/tasks"
# Expect: 301 Location: https://smoothhiring.com/help/getting-started/tasks

# WordPress marketing page unchanged
curl -I "https://smoothhiring.com/help-center/"
# Expect: 200, server Flywheel
```

## App links

Use **`https://smoothhiring.com/help/`** in nav/menus (not `help.smoothhiring.com`). `/help-center/` remains the marketing landing page on the main site.
