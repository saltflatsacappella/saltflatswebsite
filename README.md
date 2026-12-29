# Salt Flats website: maintainer's guide

This guide is for the person updating the Salt Flats website after the previous maintainer has left. Most updates are made by editing HTML or a small data file and publishing through GitHub and Netlify. Netlify runs a small Node.js build to combine the shared pieces; no third-party packages are required. You do not need Node.js on your computer if you edit through GitHub and use a Netlify preview.

**Before relying on the publishing instructions, a current administrator must confirm the Netlify settings and fill in the handoff checklist below.** The files in this repository cannot tell us which account owns the live site, which branch publishes it, who receives form notifications, or whether the services are working.

## Quick reference

| What you want to change | File or service |
| --- | --- |
| Home page text or upcoming events | `public/index.html` |
| Board members, About text or About photos | `public/about/index.html` |
| Home and archive photo galleries | `data/photos.json` and `public/images/photos/` |
| YouTube videos on the home page and archive | `data/videos.json` |
| Navigation links and labels | `data/navigation.json` |
| Footer contact details and social links | `templates/footer.html` (also search page content and metadata for repeated details) |
| Header layout or logo | `templates/header.html` |
| Contact and booking form | `public/contact/index.html`; submissions and notifications are managed in Netlify |
| Donation page and widget | `public/donate/index.html`; the campaign and payments are managed in Givebutter |
| Photo files | `public/images/photos/` |
| Colors, fonts, spacing and layouts | `public/css/styles.css` |
| Mobile menu, video players and booking form behavior | `public/js/main.js` |
| Redirects, headers and publish folder | `netlify.toml` |

The repository is [saltflatsacappella/saltflatswebsite](https://github.com/saltflatsacappella/saltflatswebsite). The public site is configured for [saltflatsacappella.org](https://saltflatsacappella.org/).

## How the site works

The site is a set of static files: HTML contains the page content, CSS controls its appearance, and JavaScript adds interactive behavior. The page sources and assets live in `public/`; for example, `public/about/index.html` is the source for `/about/`. During a build, `scripts/build.cjs` combines the pages with shared files in `templates/` and `data/`, then writes the finished website to `dist/`. Netlify runs `node scripts/build.cjs` and publishes `dist/`. The build automatically updates the CSS and JavaScript URLs when those files change, helping visitors receive the latest styling and behavior after a deploy.

Netlify also handles the contact form and resizes many photos through its Image CDN. YouTube hosts the videos, Givebutter handles donations, and Google Fonts supplies the main fonts. These outside services can affect the site even when the files here have not changed.

Do not edit `dist/`: it is generated again on each build. The `<!-- include:... -->` comments in page source files are placeholders for shared sections; leave them in place. Navigation links, the footer, videos, and the home and archive galleries are maintained centrally. The About page has separate photos, and some organization details appear in multiple places, so search the source when changing them.

## Handoff checklist for an administrator

Complete this with someone who currently has access. Store account credentials and recovery codes in the group's approved password manager, **never in this repository**.

- [ ] At least two appropriate members have access to the GitHub repository and the correct Netlify site.
- [ ] In Netlify, confirm the connected GitHub repository, production branch, automatic publishing setting, preview availability, and the site name. A local branch named `main` exists, but that alone does not prove Netlify publishes it.
- [ ] Confirm the deployed build uses `node scripts/build.cjs`, publishes `dist`, and uses Node.js 24 as specified in `.nvmrc`. Verify the first Netlify preview and deploy after this build change; dashboard settings or deploy contexts may need administrator attention.
- [ ] Confirm who owns the domain, where DNS is managed, how renewal is paid, and who receives renewal notices.
- [ ] Confirm access to the group's email inbox, Givebutter account, YouTube channel, and other linked social accounts.
- [ ] In Netlify Forms, verify that the `contact` form is detected, who receives notifications, and that the recipient can access the inbox. Submit a test as described below.
- [ ] Record the usual review and publishing process, the relevant account owners, and where recovery information is kept in an appropriate private handoff document.
- [ ] Check Netlify and Givebutter usage, billing, and renewal arrangements with the account owners.

## Make and publish a change

These steps describe a recommended GitHub web workflow. A **branch** is a separate copy of the code for your changes; a **pull request** asks the group to review and merge those changes into the production branch. A Netlify **deploy** is a published version of the site. Dashboard names can change, and the group's permissions or settings may differ.

1. Sign in to GitHub, open the repository, and select the branch confirmed by the Netlify administrator as the production branch. First check that nobody else is already making a conflicting edit.
2. Create a new branch from that branch using GitHub's branch selector. Give it a descriptive name such as `update-spring-concert`.
3. Select your new branch. Open the file you want to change and choose the pencil/edit button. Make the edits, review the changed lines, and commit them to your new branch. A commit records a version of the change; use a descriptive message such as `Update spring concert date`.
4. If adding files such as photos, select your branch and use **Add file > Upload files** in the appropriate folder, then commit the upload to that same branch. Double-check that the uploaded filename matches its data or HTML reference exactly, including capitalization.
5. Open a pull request from your branch into the confirmed production branch. Describe what changed and ask an appropriate group member to review it. If the group does not have permission to create a branch or pull request, ask a repository administrator for the approved workflow.
6. If Netlify creates a Deploy Preview, open its link from the pull request or Netlify deploy list and test the changes. A preview is not guaranteed unless it is enabled for the connected repository. Preview submissions and payments can reach real services; follow the testing guidance below.
7. After review, merge the pull request. If the site is connected to Git and automatic production publishing is enabled, Netlify should start a production deploy. Check the Netlify **Deploys** page for success. If there is no deploy, check the branch, connection, publishing settings, and deploy log with an administrator.
8. Visit the live page and test the changed content on a phone and computer. Check links and images. If the change affects a form or donation, use the relevant test checklist below.

**An edit is not complete just because it was saved on GitHub.** Check that the right deploy succeeded and that the live site shows the expected change. Netlify can also have auto-publishing locked, which prevents new deploys from automatically becoming live.

### Basic HTML tips

- Text between tags is what visitors see: `<h2>Coming up</h2>` displays “Coming up.” Change the words without removing the surrounding tags.
- Tags usually have an opening and closing pair, such as `<figure>` and `</figure>`. Copy or remove a whole matching block.
- Text inside quotes after an attribute such as `href="..."` or `alt="..."` is a value. Keep the quotes.
- Use `&amp;` for an ampersand in HTML text or an HTML URL. Avoid pasting untrusted HTML into a page.
- Search within a file with Ctrl+F or Command+F. In an editor, use search across files to find repeated text, video IDs, email addresses, or image filenames.

## Common content edits

### Change upcoming events

1. Open `public/index.html` and search for `Coming up` or `class="upcoming"`.
2. Each event is one `<li>...</li>` line. Change its name and date, copy a complete line to add an event, or remove a complete line to remove one.
3. Include the **year** and verify the information with the group's event organizer. Remove past events promptly. For example:

```html
<li><span class="upcoming__name">Spring Concert</span><span class="upcoming__when">April 18, 2027</span></li>
```

The example is illustrative; replace it with an actual confirmed event. Publish and check the home page.

### Change board members

Open `public/about/index.html` and search for `The board`. Each member has a complete `<li>...</li>` block with a photo, name, and role. Edit the text, copy a whole block to add someone, or remove a whole block to remove someone. Check names and titles with the board before publishing.

To replace a portrait, upload the new image to `public/images/photos/` and change the filename in every `url=/images/photos/...` reference in that member's `<img>` tag, including `src` and `srcset`. Update the `width` and `height` to the image's actual pixel dimensions. Keep `alt=""` when the photo simply repeats the person's adjacent name. JPEG, PNG, and WebP can be used; the file extension and capitalization must match the uploaded file. The images are cropped to a portrait shape, so check that the person's face is visible on the Netlify preview. The About board photos are separate from `data/photos.json`.

### Add, replace, or remove a YouTube video

Videos are listed once in `data/videos.json`. The build adds each video to the home page, archive, or both based on its settings.

1. Open the video on YouTube. Confirm that the group is allowed to share it and that it can be embedded on another website. Copy its video ID: in `https://www.youtube.com/watch?v=ABC123xyz89`, the ID is `ABC123xyz89`. For a `youtu.be/ABC123xyz89` link, it is the part after the slash. Do not include extra query parameters.
2. Open `data/videos.json`. Each entry has an ID, title, and two true/false settings. Add an entry like the example below between the `[` and `]`, or edit an existing entry. `home: true` displays it on the home page; `archive: true` displays it in the archive. Use `false` to hide it from a page.
3. Replace `VIDEO_ID` with the actual 11-character ID and replace the title. Keep double quotes around text and commas between entries, but do not put a comma after the last entry. Each video ID must appear only once. Entries display in their file order.
4. To remove a video entirely, delete its complete `{ ... }` entry and adjust the surrounding comma. To remove it from just one page, change that page's setting to `false`.
5. Publish and check both affected pages. Confirm that the thumbnail displays, the player starts after clicking it, and **Watch on YouTube** opens the intended video. Check the mobile layout too. If the build fails, check the deploy log for a JSON syntax or video data error.

```json
{ "id": "VIDEO_ID", "title": "Spring Concert", "home": true, "archive": true }
```

YouTube videos can stop working if they become private, are removed, or do not allow embedding. Check the video on YouTube and its settings if the player fails.

### Add a photo

The home page and archive use the same photo list. Uploading an image alone does not add it to a gallery; also add its details to `data/photos.json`.

1. Obtain permission to publish the photo. Choose a reasonably sized, compressed image and upload it to `public/images/photos/` on your working branch. JPEG (`.jpg` or `.jpeg`), PNG, and WebP are supported. Use a descriptive filename with letters, numbers, hyphens, or underscores and no spaces, such as `spring-2027.jpg`. The extension must match the actual image format; renaming a file does not convert it.
2. Open `data/photos.json` and find the correct group year. For example, `"startYear": 2026` means **Salt Flats 2026–2027**. Add a photo entry inside that season's `"photos": [ ... ]` list:

```json
{
  "file": "spring-2027.jpg",
  "alt": "Salt Flats members performing at the spring concert",
  "caption": "Spring concert 2027",
  "width": 1600,
  "height": 1200,
  "home": true
}
```

3. Replace all example values with the actual photo's details. `file` must match the uploaded filename exactly, including capitalization. `alt` briefly describes the image for someone who cannot see it; `caption` is displayed below it; `width` and `height` are its actual pixel dimensions. Set `home` to `true` to show it on the home page as well as in its archive year, or `false` to show it only in the archive.
4. JSON requires double quotes around text, commas between entries, and no comma after the last entry in a list. An empty `"photos": []` can be changed to `"photos": [ { ... } ]` using the complete entry above. Keep all brackets and braces. The build reports an error for malformed JSON, missing files, or invalid photo details.
5. Publish and inspect the home page and archive on a phone and computer. Use the previous/next buttons and try scrolling or swiping. Gallery images have a shared-height display area and retain their proportions; very wide photos may have space above and below on narrow screens so they fit completely. Without JavaScript, the gallery still supports scrolling and swiping.

### Add another group year

In `data/photos.json`, add a new season as another entry in the outer list. For example, a future season can begin with:

```json
{ "startYear": 2027, "photos": [] }
```

Add commas between season entries, never after the final one. Each starting year must be unique. The archive displays seasons from newest to oldest automatically, even if the entries are not in that order. Empty seasons show “Photos coming soon.” Add photos to their `photos` list as described above. On the home page, featured photos appear newest season first and in their listed order within a season.

The About page's introductory group photo is separate from the galleries. To replace it, edit the `about-intro__photo` image in `public/about/index.html`: update the filename in `src` and every `srcset` entry, along with the alt text and image dimensions. Changes to `data/photos.json` do not automatically change this photo.

### Replace or remove a photo

To replace a gallery photo, upload the new image and update its entry in `data/photos.json`. A new filename makes it easier to distinguish the old and new images and avoid stale browser caches. To remove it from the home page only, set `home` to `false`; to remove it from both the home page and archive, delete the entire photo entry and adjust the surrounding comma. Update the About page separately if needed.

**Before deleting an image file from the repository**, search `data`, `public`, and `templates` for its filename. The same image may be used in a gallery, a shared template, or a page's large background image. Remove or replace every reference first; otherwise, the build may fail or other pages may show broken images. Removing an entry does not itself delete the underlying file.

### Update text, links, and shared details

Open the relevant page and search for the exact visible text. Change the text between tags. To change a link, edit its `href` and, when necessary, its visible label. Check that the new link works.

For navigation labels and destinations, edit `data/navigation.json`: `footer` controls whether a link is also in the footer, and `button: true` gives a link the donate-button styling in the main menus. Keep valid JSON and unique site-relative paths. A new link also needs a corresponding page; adding a link does not create one. The build fills the desktop menu, mobile menu, and footer links from this file.

For footer contact information or social links, edit `templates/footer.html`. The logo and header structure are in `templates/header.html`. Keep the `{{...navigation}}` markers in those templates. Search `public` as well for contact details or social URLs that appear in page content or search-engine metadata; for example, the home page has organization data near the top. Check the desktop menu, mobile menu, and footer after publishing.

## Test the contact and booking form

Use a deployed Netlify site for an end-to-end test; a basic local server cannot process Netlify Forms. Coordinate with whoever monitors the inbox so they recognize the tests. Preview forms may use real services and send real notifications, so do not assume a preview is isolated.

1. Open `/contact/` on the intended deployed site. Send a clearly labeled test message using a real email address you can access and a full sentence. Do not enter sensitive information.
2. Confirm that the thank-you page appears. In Netlify, open the site's **Forms** area, select `contact`, and verify that the submission and its details appear. Also confirm that the expected notification reaches the correct inbox. A thank-you page alone does not confirm receipt.
3. Open a **Book Us** link and confirm that booking fields appear. Submit a second clearly labeled test with an event type and realistic placeholder details; verify that the booking details arrive. Also check that selecting “Other” reveals its extra field and that required fields show errors when left empty.
4. If a submission is missing, check Netlify's spam submissions as well as verified submissions. Check that form detection is enabled, that `contact` is detected, and that the current site was redeployed after enabling detection. Check notification recipients and any confirmation required by Netlify. Use the [form troubleshooting guide](https://docs.netlify.com/manage/forms/troubleshooting-tips/) and [notification guide](https://docs.netlify.com/manage/forms/notifications/).

With JavaScript enabled, the form shows booking fields when requested and provides custom validation messages. With JavaScript disabled or unavailable before the form initializes, booking fields remain visible and optional, and the browser validates the required name, email, and message. Test both modes on a Netlify deploy, including actual receipt in Netlify and the notification inbox. A local test alone cannot prove delivery.

## Test donations

1. Open `/donate/` on the deployed site and confirm the Givebutter widget loads and identifies the intended campaign or organization. Check it on a phone as well as a computer.
2. Ask the Givebutter account administrator to verify the campaign, payment account, notification settings, and any current provider-supported test procedure. This repository cannot establish how that account is configured.
3. A preview can load the real Givebutter widget and may accept real payments. **Do not enter payment details or submit a donation just to test unless the treasurer has approved the method.** If the group uses an approved real transaction, coordinate the amount, fees, receipt, reconciliation, and any refund with the treasurer.
4. Check that the direct Givebutter link beneath the widget opens the correct campaign, including when JavaScript is disabled or the widget is unavailable. If the widget does not load, check the network/browser, whether the Givebutter campaign is active, and the widget configuration in `public/donate/index.html`. Contact the Givebutter account administrator.

## Restore a working deployment

If a new deployment breaks the live site, an authorized Netlify administrator can restore an earlier successful deployment:

1. Open the correct site in Netlify and go to **Deploys**. Identify a previous successful production deployment from before the problem; open it and inspect its details or preview where available.
2. Select **Publish deploy** on that deployment's details page. Confirm the action if prompted. This makes the selected available deployment live. See [Netlify's deployment management guide](https://docs.netlify.com/deploy/manage-deploys/manage-deploys-overview/).
3. Visit the live site and verify the affected pages and any critical workflows. Tell the person responsible for the site what was restored.
4. **Fix the repository too.** Publishing an old deployment does not undo the broken changes in GitHub. A later Git-triggered production deployment can overwrite the rollback if auto-publishing is enabled. Coordinate with the repository administrator to revert or correct the offending change in a reviewed pull request, then verify the resulting production deployment. If a temporary publishing lock is necessary, an authorized administrator should manage it and remember to unlock it after the fix.

If you cannot identify a known-good deployment or lack access, contact the group's Netlify administrator. Do not delete the site or repository to resolve a broken page.

## Preview on your own computer

For a basic preview, install Node.js 24 and Python if necessary, open a terminal at the repository root, and run:

```sh
node scripts/build.cjs
python -m http.server 8000 --directory dist
```

Open `http://localhost:8000/` and stop the server with Ctrl+C. Some computers use `python3` instead of `python`. Re-run the build after changing source files, then refresh the browser. The build replaces its generated `dist/` folder; it refuses to overwrite an existing `dist/` without its generated-folder marker. This preview checks basic HTML and CSS, but image URLs beginning `/.netlify/images` will not be processed by this simple server and Netlify Forms will not work end to end. A Netlify Deploy Preview can provide a more representative image preview; verify form notifications on the deployed site. See [Netlify Image CDN documentation](https://docs.netlify.com/build/image-cdn/overview/).

To run the automated checks, use `node --test` from the repository root. These checks use temporary files and simulated gallery behavior; they do not submit the contact form or make a donation.

## Other files worth knowing

- `public/404.html`: the page-not-found page.
- `scripts/build.cjs` and `tests/`: the Node.js build and automated checks. `.nvmrc` specifies the Node.js major version for Netlify.
- `public/contact/thanks/index.html`: the form's thank-you page.
- `public/sitemap.xml` and `public/robots.txt`: instructions and URLs for search engines. Update the sitemap when adding or removing public pages.
- `public/site.webmanifest`, favicons, and `public/images/brand/`: browser and brand assets.
- `public/images/og-image.jpg`: the image used when pages are shared on many social platforms.
- Each page's `<head>` includes its title, description, canonical URL, and social-sharing metadata. If the domain or a page's purpose changes, review those values, the sitemap, and other hard-coded domain references.

The `.gitignore` file tells Git to ignore generated and local files such as `dist/` and `.netlify/`. The `.editorconfig` file gives compatible editors consistent formatting settings, such as two-space indentation and Unix-style line endings. Some editors need an EditorConfig extension to use it.
