# Zenterra WordPress theme

One-page WordPress theme for Zenterra, a studio of experienced developers building websites, apps and AI solutions. It is hosted on Hostiq's WordPress plan.

This repo holds only the theme. WordPress core, plugins, uploads and the database live on the server and are managed from wp-admin.

## Layout

```
theme/                    → deployed to wp-content/themes/theme
  style.css               theme header (name, version)
  functions.php           setup, scripts and styles, meta tags
  header.php, footer.php  site header and footer
  front-page.php          the homepage (all sections)
  index.php               posts, pages, archives, 404
  inc/contact.php         contact form handler (sends via wp_mail)
  inc/i18n.php            English / Ukrainian routing, switcher, hreflang, SEO tags
  inc/check.php           free website check: fetches the visitor's address safely and reads it
  inc/pages.php           landing pages: addresses, structured data, sitemap, verification codes
  inc/pages/en.php, uk.php  texts of the landing pages
  inc/blog.php            blog: list of articles, addresses, dates; texts in inc/blog/en and uk
  inc/stats.php           visit counting without cookies, report in wp-admin → Dashboard → Visits
  tpl-blog.php, tpl-post.php  list of articles and article templates
  inc/demos.php           the 13 concept projects (kind, problem, scope, price)
  inc/rank-math-sitemap.php  adds the theme's pages to Rank Math's sitemap
  tpl-page.php            landing page template
  parts/contact.php       contact section; parts/calculator.php: price calculator
  inc/prices.php          prices per language (USD / UAH), used by the pricing cards
  inc/privacy/en.html, uk.html  privacy policy text (/privacy-policy/, /uk/privacy-policy/)
  tpl-privacy.php         privacy policy page template
  assets/fonts/           self-hosted fonts (no requests to Google)
  languages/uk.po         Ukrainian translation (edit this)
  languages/uk.mo, .l10n.php  compiled by bin/build-translations.py
  assets/                 styles.css, main.js, calculator.js, favicon.svg
bin/build-translations.py compiles languages/*.po
bin/build-assets.py       minifies assets/styles.css into styles.min.css
bin/og-image.html         source of the link-preview images (assets/og-image-*.png)
deploy.sh                 runs on the server, installs theme/
.github/workflows/        CI: PHP lint on every push and PR; deploy on main
```

## Editing content

Homepage text, prices and FAQ are in `theme/front-page.php`. Edit the file, push to `main`, and CI deploys it. Contact form options are at the top of `theme/inc/contact.php`.

Contact details (email default, Telegram, Calendly booking link, LinkedIn page) are constants at the top of `theme/inc/contact.php`.

Set these in wp-admin:
- **Settings → General:** site title and tagline, which make up the browser tab title.
- **Appearance → Customize → Contact form:** where requests are sent (the default is the admin email) and the booking link.
- **Appearance → Customize → Who leads the project:** first name, title and photo for the homepage and articles. Hidden while the name is empty.
- **Appearance → Customize → Site Identity:** Site Icon. If none is set, the theme's favicon is used.

On shared hosting, `wp_mail` delivery is more reliable with an SMTP plugin such as WP Mail SMTP.

## Landing pages and search engines

Fifteen pages per language live at their own addresses: services, trades, the price calculator, the website check and the concept projects. The list with both slugs is `zenterra_pages()` in `theme/inc/pages.php`; the texts are in `theme/inc/pages/en.php` and `uk.php` under the same keys. The two languages are written separately, not translated line by line, but must keep the same sections.

To add a page: add a line to `zenterra_pages()`, an entry to both text files, and it appears in the footer, the sitemap and the language switch by itself. Never type a price into the texts: write `{landing}`, `{company}` and so on, and it is filled in from `inc/prices.php`. The addresses are registered automatically after a deploy.

- Sitemap: `/sitemap_index.xml` (Rank Math), with the theme's pages in `/zenterra-sitemap.xml`.
- Search Console and Bing: paste the verification code in **Appearance → Customize → Search engines**.
- The price calculator only adds up `inc/prices.php`; its rules are at the top of `assets/calculator.js`.

## Blog

To add an article: add a line to `zenterra_posts()` in `theme/inc/blog.php` and a file with the same key to `theme/inc/blog/en/` and `theme/inc/blog/uk/`. It appears in the list, the sitemap and on its related landing pages by itself. With a date in the future it stays hidden until that day (logged-in editors can open it), so several articles can go out from one upload. The blocks available in the text are described at the top of `inc/blog.php`.

## Visit counting

`assets/main.js` reports page views and clicks to `/wp-json/zenterra/v1/seen`; `inc/stats.php` stores daily totals only. The report is in wp-admin → Dashboard → Visits. Mark links in ads and posts with `?utm_source=linkedin&utm_campaign=january` to see them as separate sources. Changing what is counted means updating the privacy policy too.

## Styles and performance

After editing `theme/assets/styles.css`, run `python3 bin/build-assets.py` and commit `styles.min.css` too. The theme serves the minified file only when it is at least as new as `styles.css`; if you forget, it falls back to the readable file.

What keeps the page fast (Lighthouse mobile: Performance 90+, SEO 100):
- Fonts are self-hosted variable fonts, one file per family and alphabet. Their `@font-face` CSS is inlined and the two fonts used at the top of the page are preloaded.
- The hero's intro paragraph is the largest element on screen (LCP), so it is never animated from invisible.
- The animated background starts only after the page has loaded and the browser is idle.
- `theme/assets/.htaccess` sets long browser-cache lifetimes for fonts, CSS, JS and images.

## Prices and privacy policy

Prices for both languages are in `theme/inc/prices.php`: one line per service, English (USD) and Ukrainian (UAH). Other price mentions in sentences (comparison table, FAQ, "from …" lines) are translated in `theme/languages/uk.po`.

The privacy policy text is plain HTML in `theme/inc/privacy/en.html` and `uk.html`. Update the "Last updated" date when you change it. It is a template; have a lawyer review it.

## Ukrainian version

English is at `/`, Ukrainian at `/uk/` (or `/?zt_lang=uk` if permalinks are set to "Plain"). The header has an EN | UA switch, and both pages carry `hreflang` tags for search engines.

Text in the templates is written in English and wrapped in `esc_html_e( '…', 'zenterra' )`. The Ukrainian translation is `theme/languages/uk.po`.

To change a translation, or add one after adding new text:
1. Edit `theme/languages/uk.po`. `msgid` must match the English text in the template exactly.
2. Run `python3 bin/build-translations.py`, which regenerates `uk.mo` and `uk.l10n.php`.
3. Commit all three files.

English text changed in a template without updating `uk.po` shows in English on the Ukrainian page until the translation is added.

## How deploys work

Every push to `main` runs these steps:
1. GitHub Actions checks PHP syntax.
2. It connects to Hostiq over SSH.
3. It updates the repo copy in `~/repositories/ZENTERRA`.
4. It runs `deploy.sh`, which swaps in `wp-content/themes/theme` in one step.

The page cache is purged when WP-CLI is available.

Deploys never activate the theme. Activate it once, in **Appearance → Themes**.

### GitHub secrets

| Secret | Value |
|---|---|
| `HOSTIQ_SSH_KEY` | private key GitHub Actions uses to log into the server |
| `HOSTIQ_HOST` | SSH host |
| `HOSTIQ_USER` | SSH user |
| `HOSTIQ_WP_ROOT` | WordPress folder (the one with `wp-config.php`), full path |
| `HOSTIQ_PORT` | optional, default `22` |
| `HOSTIQ_REPO_DIR` | optional, default `~/repositories/ZENTERRA` |

### Manual deploy (on the server)

```sh
cd ~/repositories/ZENTERRA && git pull && bash deploy.sh /full/path/to/wordpress
```
