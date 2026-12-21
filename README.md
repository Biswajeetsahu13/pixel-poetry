# Pixel Poetry

A two-style ASCII portrait maker built with HTML, CSS and JavaScript. Designed by BS.

## Try it
Open index.html in a browser. Choose Upload photo, select Black & White or Colourful, then press Save PNG. The short animated reveal ends with the image you download. Colourful uses the original colours or a rainbow gradient for grayscale photos.

Photos are processed in your browser. No server, account, installation or API key is needed.

## Publish on GitHub Pages
1. Create a public repository named pixel-poetry on GitHub.
2. Extract the ZIP. Upload index.html, style.css, script.js, README.md and the assets folder together. Keep index.html at the repository root. Commit to main.
3. In Settings → Pages, choose Deploy from a branch. Select main and / (root), then Save.
4. Open the published link shown under Pages after deployment.

## Files
- index.html contains the page and the two style buttons.
- style.css handles the desktop and mobile layout.
- script.js converts photos to characters with the Canvas API.
- assets contains local fonts, their licenses, a pixel heart and a generated demo portrait embedded for offline use.

Only the demo image is bundled. Do not upload private photos to the repository.
