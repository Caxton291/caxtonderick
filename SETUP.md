# Connect the portfolio to Supabase

The website is still hosted on GitHub Pages. Supabase provides the database and admin authentication needed for public approved reviews and private project requests.

## 1. Create a Supabase project

1. Visit https://supabase.com/ and sign in or create an account.
2. Create a new project, for example `caxton-portfolio`.
3. Save the database password somewhere safe. It is not needed in the website code.
4. Wait for the project to finish provisioning.

## 2. Create the database tables and security rules

1. In your Supabase project, open **SQL Editor**.
2. Create a new query.
3. Open `supabase-setup.sql` from this project, copy all its contents and paste it into the SQL Editor.
4. Run the query. It creates the reviews table, work requests table, admin allow-list and Row Level Security policies.

The security rules are important:
- Visitors can submit reviews, but new reviews must be pending.
- Visitors can only read approved reviews.
- Visitors can submit work requests but cannot read them.
- Only the administrator you explicitly add can manage reviews and work requests.

## 3. Create your admin login

1. In Supabase, open **Authentication → Users**.
2. Add a user with your own email address and a strong password. Do not use a password you use elsewhere.
3. Open the new user and copy its **User UID**.
4. Return to **SQL Editor** and run this command, replacing the example UUID with your actual UID:

```sql
insert into public.portfolio_admins (user_id)
values ('YOUR_AUTH_USER_UUID')
on conflict (user_id) do nothing;
```

5. In **Authentication → Settings / Sign In**, turn off public sign-ups if the setting is available. You should create admin users yourself.

## 4. Add the public Supabase credentials to the website

1. In Supabase, open **Project Settings → API** (or **Connect**, depending on the dashboard layout).
2. Copy the **Project URL**.
3. Copy the **anon / public key**. A publishable key may be labelled `sb_publishable_...` in newer projects.
4. Open `supabase-config.js` in the website folder.
5. Replace:
   - `https://YOUR-PROJECT-ID.supabase.co` with your Project URL.
   - `YOUR_SUPABASE_ANON_PUBLIC_KEY` with your anon/public or publishable key.
6. Never paste a `service_role` or secret key into any website file. The anon/public key is designed for browser use and is protected by the Row Level Security policies created in step 2.

## 5. Publish to GitHub Pages

1. Upload/replace the website files in your existing repository `caxton291/caxtonderick`.
2. Keep `index.html`, `admin.html`, `script.js`, `admin.js`, `supabase-config.js`, `styles.css`, and `supabase-setup.sql` in the repository root.
3. Commit the changes to the `main` branch.
4. Wait for GitHub Pages to finish deploying.

## 6. Test the review system

1. Open `https://caxton291.github.io/caxtonderick/`.
2. Submit a test review.
3. It should be saved with status `pending` and should **not** appear publicly yet.
4. Open `https://caxton291.github.io/caxtonderick/admin.html` and sign in.
5. Approve the test review.
6. Return to the portfolio homepage and refresh. The review should now appear with its star rating. The average rating and approved review count update automatically.

## 7. Test work requests

1. Submit a test request through the website's Hire me section.
2. Sign in to the admin dashboard.
3. Find it under **Work requests**.
4. Change its status to Pending, In progress, Completed or Declined as appropriate.

## Important notes

- This project is configured for Supabase, but it will not connect until you complete steps 1–4 and publish the files.
- `admin.html` is not a secret URL. Its data is protected by Supabase login and database policies. Do not rely on hiding the page as security.
- The public site displays only approved reviews. Review names, ratings and review text become public after approval.
- Work request contact details and descriptions are private to the authorized administrator.
- The current setup stores submissions in Supabase. It does not send email notifications automatically. Check the dashboard for new requests, or add a notification service later.
- Use genuine feedback only. The reviewer must grant permission before a review is accepted.
