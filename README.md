# Singtel AI Pass Assistant

**A static chat-interface prototype for AI Pass questions.**

The interface covers eligibility, choosing an AI tool, and Manus redemption guidance. Suggested questions and a text composer feed a small browser-side keyword matcher, which selects a prepared answer and links to the relevant external pages.

## Run locally

From the repository root, with Python 3 installed:

```bash
python3 -m http.server 8000 --bind 127.0.0.1
```

Open [localhost:8000](http://127.0.0.1:8000). No package installation, model credentials, or build step is needed.

## How it works

- [`index.html`](index.html) defines the chat window and suggested questions.
- [`app.js`](app.js) contains the prepared answers, keyword matching, and message rendering.
- [`styles.css`](styles.css) controls the chat layout and window states.
- [`assets/`](assets/) contains the mascot image.

Responses are selected locally from the `ANSWERS` object. The app does not call a language-model API or perform a voucher redemption. Product terms embedded in the answers are a content snapshot and need checking against the linked official pages when updating the demo.

## Deployment

The [GitHub Pages workflow](.github/workflows/deploy-pages.yml) packages the HTML, CSS, JavaScript, and assets on pushes to `main`, or through a manual workflow dispatch. GitHub Pages must be configured to use GitHub Actions for that workflow to publish the site.
