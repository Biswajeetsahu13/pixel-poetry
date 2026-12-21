const get = id => document.getElementById(id);
const preview = document.querySelector('canvas');
const statusText = document.querySelector('small');
const ctx = preview.getContext('2d');
const artwork = document.createElement('canvas');
const ink = artwork.getContext('2d');
let photo, colourful = false, animation, request = 0;

// Sample rectangular cells matching a monospace character's proportions.
function render() {
  if (!photo) return;
  const ratio = photo.naturalWidth / photo.naturalHeight;
  const grid = document.createElement('canvas');
  grid.width = Math.max(1, Math.round(280 * Math.min(1, ratio * 1.22)));
  grid.height = Math.max(1, Math.round(grid.width / ratio * 10 / 14));
  const sampler = grid.getContext('2d');
  sampler.imageSmoothingQuality = 'high';
  sampler.drawImage(photo, 0, 0, grid.width, grid.height);
  const pixels = sampler.getImageData(0, 0, grid.width, grid.height).data;
  let saturation = 0;
  for (let j = 0; j < pixels.length; j += 4) {
    saturation += Math.abs(pixels[j] - pixels[j+1]) + Math.abs(pixels[j+1] - pixels[j+2]);
  }
  const grayscale = saturation < 9 * grid.width * grid.height;
  const chars = ' .:;i+ltxoZX%W#@';
  // Sharpen small edges on the sampling grid before choosing characters.
  const luminance = new Float32Array(grid.width * grid.height);
  for (let k = 0; k < luminance.length; k++) {
    const j = k*4;
    luminance[k] = (0.25*pixels[j] + 0.65*pixels[j+1] + 0.1*pixels[j+2]) / 255;
  }
  preview.width = artwork.width = grid.width * 10;
  preview.height = artwork.height = grid.height * 14;
  ink.fillStyle = '#090909';
  ink.fillRect(0, 0, artwork.width, artwork.height);
  ink.font = 'bold 16px monospace';
  ink.textBaseline = 'top';

  for (let y = 0; y < grid.height; y++) {
    for (let x = 0; x < grid.width; x++) {
      const j = 4 * (y * grid.width + x);
      const r = pixels[j], g = pixels[j+1], b = pixels[j+2];
      const k = j / 4;
      const centre = luminance[k];
      if (centre < .016 || !pixels[j+3]) continue;
      const neighbours = (luminance[x ? k-1 : k] +
        luminance[x+1 < grid.width ? k+1 : k] +
        luminance[k-grid.width] + luminance[k+grid.width]) / 4;
      const detail = Number.isFinite(neighbours) ? centre - neighbours : 0;
      const level = Math.pow(Math.min(1, Math.max(0, centre + .68*detail)), .77);
      const glyph = chars[Math.round(level * (chars.length-1))];
      if (!colourful) ink.fillStyle = '#ffffff';
      else if (grayscale) {
        const hue = 190 + x/grid.width*130 + y/grid.height*110;
        ink.fillStyle = 'hsl(' + hue + ',100%,' + (64+level*22) + '%)';
      } else {
        const boost = 255 / Math.max(76, r, g, b);
        ink.fillStyle = 'rgb(' + [r,g,b].map(v => Math.round(v*boost)).join(',') + ')';
      }
      // A subtle tint beneath each glyph keeps midtones visible on small screens.
      const opacity = pixels[j+3] / 255;
      ink.globalAlpha = opacity * level * .36;
      ink.fillRect(x*10, y*14, 10, 14);
      ink.globalAlpha = opacity * Math.min(1, .37 + .84 * level);
      ink.fillText(glyph, x*10, y*14 - 2);
    }
  }

  // Reveal each column once. Saving always uses the completed artwork.
  cancelAnimationFrame(animation);
  const start = performance.now();
  const instant = matchMedia('(prefers-reduced-motion: reduce)').matches;
  function reveal(now) {
    const t = instant ? 1 : Math.min(1, (now-start)/1350);
    if (t >= 1) return ctx.drawImage(artwork, 0, 0);
    ctx.clearRect(0, 0, preview.width, preview.height);
    for (let x = 0; x < grid.width; x++) {
      const h = Math.floor(preview.height * Math.max(0, Math.min(1, t*1.45 - .45*Math.abs(Math.sin(x*723)))));
      if (h) ctx.drawImage(artwork, x*10, 0, 10, h, x*10, 0, 10, h);
    }
    animation = requestAnimationFrame(reveal);
  }
  animation = requestAnimationFrame(reveal);
  get('save').disabled = false;
}

async function openPhoto(src) {
  const current = ++request;
  const image = new Image();
  try {
    image.src = src;
    await image.decode();
    if (current !== request) return;
    const ratio = image.naturalWidth/image.naturalHeight;
    if (ratio < .1 || ratio > 10) throw Error();
    photo = image;
    statusText.textContent = '';
    render();
  } catch {
    if (current === request) statusText.textContent = 'Try another JPG, PNG or WebP photo.';
  } finally {
    if (src.startsWith('blob:')) URL.revokeObjectURL(src);
  }
}

get('upload').onclick = () => get('file').click();
get('file').onchange = event => {
  const file = event.target.files[0];
  if (file) openPhoto(URL.createObjectURL(file));
  event.target.value = '';
};
for (const id of ['mono','colour']) {
  get(id).onclick = () => {
    colourful = id === 'colour';
    get('mono').setAttribute('aria-pressed', String(!colourful));
    get('colour').setAttribute('aria-pressed', String(colourful));
    render();
  };
}
get('save').onclick = () => {
  artwork.toBlob(blob => {
    if (!blob) {
      statusText.textContent = 'Could not save this image. Please try again.';
      return;
    }
    const link = document.createElement('a');
    link.href = URL.createObjectURL(blob);
    link.download = colourful ? 'pixel-poetry-colour.png' : 'pixel-poetry-mono.png';
    link.click();
    setTimeout(() => URL.revokeObjectURL(link.href), 30000);
  }, 'image/png');
};
openPhoto(samplePhoto);
