# Mete Akasha website

A static site in English (`/`) and Turkish (`/tr/`), built with Astro and served by Cloudflare Workers.

## On your computer

Needs Node.js 22.23.4 or newer.

```bash
npm ci          # installs the exact versions in package-lock.json
npm run dev     # opens the site at http://localhost:4321
npm run check   # finds mistakes in the code and content
npm run build   # makes the finished site in dist/
```

## Put it on GitHub

Create an empty **private** repository called `mete-akasha`, without a README. Then, in this folder:

```bash
git init -b main
git add .
git commit -m "First version of the site"
git remote add origin https://github.com/YOUR-ACCOUNT/mete-akasha.git
git push -u origin main
```

## Put it on Cloudflare, private from the first minute

Do these in order. The login is switched on while the Worker is still empty, so the site is never public.

1. **Workers & Pages**: create a new Worker from the simplest starter ("Hello World") and name it `mete-akasha`.
   This name must match `name` in `wrangler.jsonc`. Leave the existing welcome page Worker alone.
2. **Zero Trust > Integrations > Identity providers > Add new identity provider > One-time PIN.**
   Mete can then log in with a code sent to his email.
   Cloudflare may first ask you to set up Zero Trust.
3. In Zero Trust, under **Access controls > Policies**, add a policy: action **Allow**, include **Emails**, then your address and Mete's.
4. Back in **Workers & Pages > mete-akasha > Access > Protect this Worker behind Access**:
   choose **All traffic**, select the policy from step 3, then **Apply Access**.
5. Open the workers.dev address in a private window. It must ask you to log in. **Do not continue until it does.**
6. **mete-akasha > Settings > Builds > Connect**: choose the GitHub repository and these settings.

   | Setting | Value |
   | --- | --- |
   | Git branch | `main` |
   | Build command | `npm run build` |
   | Deploy command | `npx wrangler deploy` |
   | Preview command | `npx wrangler preview` |

7. Push a commit. When the build finishes, the site is behind the same login.

After that, every push to `main` updates the link, and other branches get their own preview.

## Where things are

| To change | Open |
| --- | --- |
| Links to Spotify, Bandcamp and others, domain, launch switch | `src/site.ts` |
| One release: credits, dates, links | `src/content/works/<name>/work.yaml` |
| The text about a release | `en.md` and `tr.md` in the same folder |
| Any other page, both languages side by side | `src/pages/[...lang]/` |
| Biography | `src/lib/biography.ts` |
| Colours and type | `src/styles/global.css` |

Text in `[SQUARE BRACKETS]` is a gap and shows with a dashed outline.

### Adding a release

Copy a folder in `src/content/works`, change its files, then make the web versions of the sound and film (needs FFmpeg):

```bash
node scripts/add-media.mjs new-song --audio master.wav --start 0:27
node scripts/add-media.mjs new-song --film loop.mov
```

## Launch switch

`launched` in `src/site.ts` is `false`. When it becomes `true`:

- the instruction that keeps search engines away is removed
- releases marked `draft: true` disappear
- the build stops if any gap is left, and names it

Before launch, also remove the Cloudflare login and connect the domain.

## Protecting the work

- Keep the repository private. Masters, full songs and original films never go in it; `.gitignore` blocks the usual formats.
- Only 30 second previews and small silent films are included. Anything a browser can play can be saved by a determined visitor, so nothing longer or better should be added.
- `robots.txt` asks AI training crawlers to stay away. It is a request, not a lock.
