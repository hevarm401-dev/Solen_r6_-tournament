SØLEN TOURNAMENTS — SETUP GUIDE
================================

WHAT'S INCLUDED
- index.html: the website
- style.css: black/red esports styling
- app.js: teams, matches, scores, standings and login
- config.js: your Supabase connection settings
- supabase-setup.sql: database tables and security rules

IMPORTANT
This website is designed for GitHub Pages + Supabase.
Visitors can view teams, matches and standings.
Only the owner account can add/edit/delete tournament data.
There is no public team registration and no separate admin page:
owner tools appear on the same website after you sign in.

STEP 1 — CREATE A SUPABASE PROJECT
1. Go to https://supabase.com and create a free project.
2. Save the database password somewhere safe.
3. Open Project Settings > API (or API Keys).
4. Copy the Project URL.
5. Copy the anon/public key (NOT the service_role or secret key).

STEP 2 — CREATE THE DATABASE
1. In Supabase, open SQL Editor.
2. Open the file supabase-setup.sql from this folder.
3. Replace BOTH instances of OWNER_EMAIL with your own email address.
4. Paste the SQL into the SQL Editor and click Run.

STEP 3 — CREATE YOUR OWNER LOGIN
1. In Supabase, open Authentication > Users.
2. Choose Add user / Create new user.
3. Enter your email and a strong password.
4. Create the user. Use the same email you placed in the SQL policies.
5. Do not share this login with anyone.

STEP 4 — CONNECT THE WEBSITE
1. Open config.js in a text editor.
2. Replace YOUR_SUPABASE_PROJECT_URL with your Project URL.
3. Replace YOUR_SUPABASE_ANON_PUBLIC_KEY with the anon/public key.
4. Save config.js.

The anon/public key is intended to be used in a browser. The database is protected
by Row Level Security policies in the SQL file. NEVER put a service_role key in
config.js or upload it to GitHub.

STEP 5 — PUBLISH WITH GITHUB PAGES
1. Create a NEW GitHub repository for this tournament website.
2. Upload index.html, style.css, app.js and config.js to the repository root.
3. You may also upload README.txt and supabase-setup.sql, but they are not needed
   for the live site.
4. Open repository Settings > Pages.
5. Under Build and deployment, choose Deploy from a branch.
6. Select branch main and folder /(root), then Save.
7. Wait for GitHub Pages to publish your website.

HOW TO USE IT
1. Open your published website.
2. Click Owner login and sign in.
3. The management tools appear on the same page.
4. Add teams, create matches and save match results.
5. Sign out when finished. Visitors can still view the tournament.

STANDINGS
Completed matches award 3 points for a win and 1 point each for a draw.
The table sorts by points, then wins, then team name.

NOTES
- This starter version uses logo image URLs. Uploading logo files directly needs
  Supabase Storage setup; you can paste a public image URL for now.
- Prize pool display and bracket visualization are not included in this first
  working version yet; they can be added after the site is connected.
- Do not delete your old repository until you have checked the new site works.
