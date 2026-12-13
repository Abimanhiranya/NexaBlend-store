NEXABLEND DEAL & DROP — CONNECTED WEBSITE STARTER

This folder contains the storefront and admin dashboard. It is NOT published yet.

DATABASE MATCH
The app files match the database structure created in your Supabase SQL Editor during this setup: categories; products (name, description, price, image_url, category_id, stock, active); orders (customer_name, phone, address, items, total, notes, status); admin_users. Do not run a different/older setup SQL over your current project.

1) CONNECT SUPABASE
- Open Supabase project nexablend-store.
- Go to Project Settings > API (or API Keys).
- Copy Project URL and publishable key (or legacy anon/public key).
- Replace the two PASTE_... values in config.js.
- Keep WhatsApp number 94712230413.
- Never use a service_role or secret key in browser files.

2) ENABLE PRODUCT PHOTO UPLOADS (OPTIONAL)
- Open Supabase SQL Editor and create a new query.
- Copy storage_setup.sql from this folder, paste and Run once.
- This creates a public product-images bucket; only approved admins can upload, update or delete.

3) TEST
- Open admin.html through a local test server or after publishing.
- Sign in with the email/password created in Supabase Authentication.
- Add a test product and check it appears on index.html.
- Test an order. Customer name, phone and address are required; order is saved before WhatsApp opens.

4) PUBLISH
Upload the contents of this folder to a static host such as Netlify or Cloudflare Pages. The website is not public until hosting is completed.

SECURITY
Only use the publishable/anon public key in config.js. Never put database passwords, admin passwords, service_role keys or secret keys in HTML/JS or send them in chat. RLS policies protect admin actions. Public visitors can view active products and submit orders; only approved admins can manage products/categories and view/update orders.

This starter does not process card payments, calculate delivery fees, or automatically deduct stock.
