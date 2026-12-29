// Build the deployable static site using only built-in Node.js modules.
const fs = require('node:fs');
const path = require('node:path');
const { createHash } = require('node:crypto');

const root = path.resolve(__dirname, '..');
const source = path.join(root, 'public');
const output = path.join(root, 'dist');
const marker = path.join(output, '.saltflats-generated');
const read = (file) => fs.readFileSync(path.join(root, file), 'utf8');
const escapeHtml = (value) => String(value).replace(/[&<>"']/g, (character) => ({
  '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
})[character]);

function loadList(file) {
  let data;
  try { data = JSON.parse(read(file)); }
  catch (error) { throw new Error(`Could not read ${file}: ${error.message}`); }
  if (!Array.isArray(data)) throw new Error(`${file} must contain a JSON array.`);
  return data;
}

const navigation = loadList('data/navigation.json');
const videos = loadList('data/videos.json');
const photoSeasons = loadList('data/photos.json');
const header = read('templates/header.html').trimEnd();
const footer = read('templates/footer.html').trimEnd();
// A new URL after a CSS or JS edit prevents browsers from reusing an older file.
const assetVersion = (file) => createHash('sha256').update(fs.readFileSync(path.join(source, file))).digest('hex').slice(0, 12);
const styleVersion = assetVersion('css/styles.css');
const scriptVersion = assetVersion('js/main.js');

for (const item of navigation) {
  if (!item || typeof item.label !== 'string' || !item.label.trim() || typeof item.href !== 'string' || !/^\/(?!\/)[^\s"'<>]*$/.test(item.href) || typeof item.footer !== 'boolean' || (item.button !== undefined && typeof item.button !== 'boolean')) {
    throw new Error('Each navigation item needs a label, a site-relative href, and a true/false footer value.');
  }
}
if (new Set(navigation.map((item) => item.href)).size !== navigation.length) throw new Error('Navigation links must have unique href values.');
for (const video of videos) {
  if (!video || typeof video.id !== 'string' || !/^[A-Za-z0-9_-]{11}$/.test(video.id) || typeof video.title !== 'string' || !video.title.trim() || typeof video.home !== 'boolean' || typeof video.archive !== 'boolean') {
    throw new Error('Each video needs an 11-character YouTube id, a title, and true/false home and archive values.');
  }
}
if (new Set(videos.map((video) => video.id)).size !== videos.length) throw new Error('Video IDs must be unique.');

const imageFiles = new Set(fs.readdirSync(path.join(source, 'images/photos')));
for (const season of photoSeasons) {
  if (!season || !Number.isInteger(season.startYear) || season.startYear < 1900 || season.startYear > 9998 || !Array.isArray(season.photos)) {
    throw new Error('Each photo season needs a startYear and a photos array.');
  }
  for (const photo of season.photos) {
    if (!photo || typeof photo.file !== 'string' || !/^[A-Za-z0-9][A-Za-z0-9._-]*\.(?:jpe?g|png|webp)$/i.test(photo.file) || !imageFiles.has(photo.file) || typeof photo.alt !== 'string' || !photo.alt.trim() || typeof photo.caption !== 'string' || !Number.isInteger(photo.width) || photo.width <= 0 || !Number.isInteger(photo.height) || photo.height <= 0 || typeof photo.home !== 'boolean') {
      throw new Error(`Invalid photo in ${season.startYear}: check its filename, image file, alt text, caption, dimensions, and home setting.`);
    }
  }
}
if (new Set(photoSeasons.map((season) => season.startYear)).size !== photoSeasons.length) throw new Error('Photo seasons must have unique startYear values.');
photoSeasons.sort((a, b) => b.startYear - a.startYear);

function navLinks(location, current) {
  return navigation.filter((item) => location !== 'footer' || item.footer).map((item) => {
    const classes = item.button && location !== 'footer' ? ` class="btn btn--orange${location === 'desktop' ? ' btn--small' : ''}"` : '';
    const active = location !== 'footer' && item.href === current ? ' aria-current="page"' : '';
    const indent = location === 'mobile' ? '      ' : '        ';
    return `${indent}<a${classes} href="${escapeHtml(item.href)}"${active}>${escapeHtml(item.label)}</a>`;
  }).join('\n');
}

function videoGrid(section) {
  return '        <div class="video-grid">\n' + videos.filter((video) => video[section]).map((video) => {
    const id = video.id;
    const title = escapeHtml(video.title);
    return `          <figure class="video">
            <div class="video__frame" data-video-id="${id}">
              <button class="video__play" type="button" aria-label="Play ${title}">
                <img src="https://i.ytimg.com/vi/${id}/hqdefault.jpg" srcset="https://i.ytimg.com/vi/${id}/hqdefault.jpg 480w, https://i.ytimg.com/vi/${id}/maxresdefault.jpg 1280w" sizes="(min-width: 1100px) 340px, (min-width: 768px) 31vw, 100vw" alt="" width="1280" height="720" loading="lazy">
              </button>
            </div>
            <figcaption class="video__caption">
              <span class="video__title">${title}</span>
              <a class="link" href="https://www.youtube.com/watch?v=${id}" target="_blank" rel="noopener" aria-label="Watch ${title} on YouTube">Watch on YouTube</a>
            </figcaption>
          </figure>`;
  }).join('\n') + '\n        </div>';
}

function photoGallery(id, title, photos, headingLevel) {
  const label = escapeHtml(title);
  const heading = `<h${headingLevel} id="${id}-heading" class="photo-gallery__title">${label}</h${headingLevel}>`;
  if (!photos.length) return `        <section class="photo-gallery">\n          ${heading}\n          <p class="muted">Photos coming soon.</p>\n        </section>`;
  const figures = photos.map((photo) => {
    const src = `/.netlify/images?url=/images/photos/${encodeURIComponent(photo.file)}&amp;w=800`;
    return `            <figure class="photo">
              <div class="photo__frame"><img src="${src}" alt="${escapeHtml(photo.alt)}" width="${photo.width}" height="${photo.height}" loading="lazy"></div>
              ${photo.caption ? `<figcaption>${escapeHtml(photo.caption)}</figcaption>` : ''}
            </figure>`;
  }).join('\n');
  return `        <section class="photo-gallery" data-photo-gallery>
          <div class="photo-gallery__header">
            ${heading}
            <div class="photo-gallery__controls" hidden>
              <button class="btn btn--outline btn--small" type="button" data-gallery-previous aria-controls="${id}-track" aria-label="Previous photos in ${label}">Previous</button>
              <button class="btn btn--outline btn--small" type="button" data-gallery-next aria-controls="${id}-track" aria-label="Next photos in ${label}">Next</button>
            </div>
          </div>
          <div id="${id}-track" class="photo-gallery__track" role="region" aria-labelledby="${id}-heading" tabindex="0">
${figures}
          </div>
        </section>`;
}

function photoGalleries(section) {
  if (section === 'home') {
    const featured = photoSeasons.flatMap((season) => season.photos.filter((photo) => photo.home));
    return photoGallery('gallery-home', 'Photos', featured, 2);
  }
  return photoSeasons.map((season) => photoGallery(`gallery-${season.startYear}`, `Salt Flats ${season.startYear}–${season.startYear + 1}`, season.photos, 3)).join('\n');
}

function replaceOnce(text, token, value, file) {
  if (text.split(token).length !== 2) throw new Error(`${file} must contain exactly one ${token} marker.`);
  return text.replace(token, () => value);
}

function render(content, relative) {
  const url = relative === 'index.html' ? '/' : relative === 'contact/thanks/index.html' ? '/contact/' : relative.endsWith('/index.html') ? '/' + relative.slice(0, -'index.html'.length) : '';
  let pageHeader = replaceOnce(header, '{{desktop-navigation}}', navLinks('desktop', url), 'templates/header.html');
  pageHeader = replaceOnce(pageHeader, '{{mobile-navigation}}', navLinks('mobile', url), 'templates/header.html');
  const pageFooter = replaceOnce(footer, '{{footer-navigation}}', navLinks('footer', url), 'templates/footer.html');
  content = replaceOnce(content, '  <!-- include:header -->', pageHeader, relative);
  content = replaceOnce(content, '  <!-- include:footer -->', pageFooter, relative);
  content = content.replace(/        <!-- include:videos:(home|archive) -->/g, (_, section) => videoGrid(section));
  content = content.replace(/        <!-- include:photos:(home|archive) -->/g, (_, section) => photoGalleries(section));
  content = content.replaceAll('href="/css/styles.css"', `href="/css/styles.css?v=${styleVersion}"`);
  content = content.replaceAll('src="/js/main.js"', `src="/js/main.js?v=${scriptVersion}"`);
  if (/<!--\s*include:/.test(content) || /\{\{(?:desktop|mobile|footer)-navigation\}\}/.test(content)) throw new Error(`Unrecognized or unexpanded template marker in ${relative}.`);
  return content;
}

// Never remove an existing output folder unless a previous build created it.
if (fs.existsSync(output)) {
  if (fs.lstatSync(output).isSymbolicLink() || !fs.existsSync(marker)) throw new Error('dist/ already exists and is not marked as generated. Move it aside before building.');
  fs.rmSync(output, { recursive: true });
}
fs.mkdirSync(output, { recursive: true });
fs.writeFileSync(marker, 'Generated by scripts/build.cjs. Do not edit this folder.\n');

function buildDirectory(from, to, relative = '') {
  for (const entry of fs.readdirSync(from, { withFileTypes: true })) {
    const src = path.join(from, entry.name);
    const dest = path.join(to, entry.name);
    const name = relative ? `${relative}/${entry.name}` : entry.name;
    if (entry.isDirectory()) {
      fs.mkdirSync(dest, { recursive: true });
      buildDirectory(src, dest, name);
    } else if (entry.isFile() && entry.name.endsWith('.html')) {
      fs.writeFileSync(dest, render(fs.readFileSync(src, 'utf8'), name));
    } else if (entry.isFile()) {
      fs.copyFileSync(src, dest);
    } else {
      throw new Error(`Unsupported file in public/: ${name}`);
    }
  }
}

buildDirectory(source, output);
console.log('Built static site in dist/');
