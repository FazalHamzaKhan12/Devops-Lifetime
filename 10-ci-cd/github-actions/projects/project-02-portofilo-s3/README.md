# Static Portfolio (AWS S3 + CI/CD)

A lightweight, zero-dependency static portfolio website built with pure **HTML**, **CSS**, and **JavaScript**. Designed for hosting on **Amazon S3** and testing automated **CI/CD deployment pipelines** with GitHub Actions.

## CI/CD Architecture

![AWS S3 Static Portfolio CI/CD Pipeline Architecture](./cicd-architecture.jpg)

## Live Preview (Hosted on Amazon S3)

![Live Portfolio Hosted on Amazon S3](./s3bukent.png)

## Features

- **100% Static** — No frameworks, bundlers, or build steps required.
- **Responsive Layout** — Adapts cleanly across desktop and mobile screens.
- **Dark / Light Theme** — Persisted in `localStorage` with system preference fallback.
- **Interactive UI** — Project category filters, scroll-reveal animations, copy-to-clipboard email button, and client-side contact form validation.
- **CI/CD Friendly** — Includes a visible build version badge (`v1.1.0`) in `index.html` to verify pipeline deployments at a glance, plus a custom `error.html` for S3 404 handling.

## Project Structure

```text
.
├── .github/
│   └── workflows/
│       └── ci-cd.yml        # GitHub Actions CI/CD workflow for S3 sync
├── index.html               # Main portfolio page
├── error.html               # Custom 404 error document for S3 static hosting
├── styles.css               # Styling, themes, and responsive layout
├── script.js                # Theme toggle, filtering, and interactive behavior
├── cicd-architecture.jpg    # CI/CD pipeline architecture diagram
├── s3bukent.png             # Live S3 hosted site screenshot
└── README.md                # Project documentation
```

## Local Preview

Open `index.html` directly in your browser, or run a quick local static server:

```bash
# Using Python
python -m http.server 8000

# Or using Node.js
npx serve .
```

## Deploying to Amazon S3

1. Create an S3 bucket (`amz-portfolio-host`) and enable **Static website hosting**.
2. Set:
   - **Index document:** `index.html`
   - **Error document:** `error.html`
3. Configure a bucket policy allowing public `s3:GetObject` (or use CloudFront OAC) to serve the files.
4. Sync files manually or via GitHub Actions (`.github/workflows/ci-cd.yml`):

```bash
aws s3 sync . s3://amz-portfolio-host --delete \
  --exclude ".git/*" \
  --exclude ".github/*" \
  --exclude "README.md" \
  --exclude "cicd-architecture.jpg" \
  --exclude "s3bukent.png"
```

## Testing CI/CD Changes

To quickly confirm a pipeline run deployed successfully, bump the version badge in `index.html`:

```html
<code id="build-version">v1.1.0</code>
```

Commit and push to `main` to trigger your workflow, then refresh the S3 website URL to verify the updated version.
