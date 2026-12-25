# Caxton Derick Portfolio

A responsive, static personal portfolio for **Caxton Derick** and **Caxton Technologies**, built with HTML, CSS and vanilla JavaScript.

## Files
- `index.html` — page content, SEO metadata and Person structured data
- `styles.css` — responsive styling
- `script.js` — mobile navigation and current year
- `assets/` — favicon and social sharing cover
- `robots.txt` — crawler access instructions
- `.nojekyll` — tells GitHub Pages not to run Jekyll

## Preview locally
Open `index.html` in a browser. No build tools or server are required.

## Publish free with GitHub Pages
1. Create or sign in to a GitHub account at https://github.com/.
2. Create a **public** repository named exactly `YOUR-GITHUB-USERNAME.github.io` (replace with your GitHub username).
3. Upload the contents of this folder to the repository root. Make sure `index.html` is at the root, not inside another folder.
4. Open the repository's **Settings → Pages**.
5. Under **Build and deployment**, choose **Deploy from a branch**.
6. Choose branch `main` and folder `/(root)`, then save.
7. Wait for the deployment. Your website address will be `https://YOUR-GITHUB-USERNAME.github.io/`.

GitHub Pages on GitHub Free requires a public repository. Anything in the published site is public. Never upload passwords, API keys, private documents or customer information.

## Important: personalise before publishing
Search in `index.html` for `YOUR-GITHUB-USERNAME` and replace it with your actual GitHub username in:
- canonical URL
- Open Graph URL and image URL
- JSON-LD `url`

Then add your actual:
- professional email address (if you want one displayed)
- GitHub profile and LinkedIn links
- real project repository/demo links
- profile photo and certificates (only if you want them public)

The WhatsApp and call links currently use the business contact number supplied for Caxton Data Services. The till number is displayed as a business enquiry detail. Remove it if you do not want it public.

## Google indexing
1. Publish the website first.
2. Open https://search.google.com/search-console and add your exact GitHub Pages URL as a **URL prefix** property.
3. Verify ownership using one of the methods Search Console offers. For a GitHub Pages site, the HTML tag or HTML file method may be suitable; follow the method shown in your Search Console account.
4. Use URL Inspection to test the homepage and request indexing.
5. Add a sitemap after you have your final URL. For a one-page site, a sitemap is optional; if you add one, replace the placeholder URL with the real URL.

Indexing and search ranking are not guaranteed or instant. Keep your name, role and project descriptions accurate and consistent across your website and public profiles.

## Editing
Edit the text directly in `index.html`. Edit colors and layout in `styles.css`. Commit/push changes to GitHub; GitHub Pages republishes the site automatically.


## Personalised images and contact details
- Company logo: `assets/caxton-technologies-logo.webp`
- Caxton DataPilot app icon: `assets/caxton-datapilot-icon.webp`
- Profile and work photos: `assets/caxton-technician-profile.webp`, `assets/caxton-working-laptop.webp`, `assets/caxton-technician-portrait.webp`
- Email: caxtontechnologies291@gmail.com
- Phone/WhatsApp: +254798033844
- Facebook display name: Caxton Derick (the link currently opens Facebook search for this name; replace it with the exact Page/Profile URL if available).


## Client reviews, ratings and work requests

The website now includes a Supabase-backed system:
- Visitors can submit a 1–5 star review and give permission for it to be displayed.
- New reviews are private and pending until you approve them.
- Approved reviews appear publicly on the homepage with the reviewer's name, service, date and star rating.
- The public average rating and approved-review count update from the approved reviews in the database.
- Work requests are stored privately and can be tracked in the admin dashboard.
- Admin page: `admin.html`.
- Database SQL: `supabase-setup.sql`.
- Full connection and deployment instructions: `SETUP.md`.

**Important:** Complete the Supabase setup and add your project URL and anon/public key to `supabase-config.js` before publishing. The current GitHub Pages site will not store submissions until this setup is completed. Never place a Supabase service-role or secret key in website files.

## SEO files
- `robots.txt` allows search engines to crawl the public portfolio and excludes the admin page from crawling.
- `sitemap.xml` lists the live portfolio URL: `https://caxton291.github.io/caxtonderick/`.
- Canonical and Open Graph URLs point to the project website URL.
