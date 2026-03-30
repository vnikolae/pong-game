# Pong Web

This folder contains the browser version of the Pong game.

## Files

- `index.html`: page markup
- `styles.css`: page and canvas styling
- `game.js`: game loop and controls

## Run locally

You can open `index.html` directly in a browser, or serve the folder with a simple static server:

```bash
cd web
python3 -m http.server 8000
```

Then visit `http://localhost:8000`.

## Deploy

This version is static, so it can be hosted on GitHub Pages, Netlify, Vercel, Cloudflare Pages, or any basic web server.

## GitHub Pages

This repository includes a GitHub Actions workflow at `.github/workflows/deploy-pages.yml` that publishes the contents of this `web/` folder.

To use it:

1. Push the repository to GitHub on a branch named `main`.
2. In GitHub, open `Settings > Pages`.
3. Set `Source` to `GitHub Actions`.
4. Push to `main` again, or run the workflow manually from the `Actions` tab.

GitHub Pages will then deploy this folder as the live site.
