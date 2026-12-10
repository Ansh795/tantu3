# TANTU – The Art of Tailoring
### Full Stack Web Development Project – Project Documentation
**Student:** Ansh Solanki
**Type:** College Project Presentation

---

## 1. What is TANTU? (Project Introduction)
TANTU is a professional website for an Indian tailoring shop. The name **"Tantu"** is a Sanskrit word that means **thread**.

The website shows the shop's tailoring services and products online. Customers can:
- Browse suits, sherwanis, kurtas, shirts and jackets.
- Read about the shop and its history.
- See a gallery of the tailoring work.
- Read customer reviews.
- Book an appointment / send an enquiry through a contact form.

**Problem it solves:** A small/local tailor shop usually has no online presence. Customers cannot see the designs or contact the shop easily. TANTU gives the shop a professional online identity and makes communication easy.

---

## 2. Project Objectives
1. Give the tailoring shop an **online presence**.
2. **Display products and designs** clearly.
3. **Improve customer communication** (contact form saves enquiries).
4. Provide an **easy browsing experience** with separate pages and smooth navigation.

---

## 3. Technologies Used
| Layer | Technology |
|-------|-----------|
| Frontend structure | HTML |
| Styling & animations | CSS |
| Logic | JavaScript |
| Frontend library | React.js |
| Responsive design | Bootstrap 5 |
| Page navigation | React Router DOM |
| Backend | PHP with PDO |
| Database | MySQL / MariaDB (XAMPP) |

---

## 4. Folder Structure (Important Files)
```
tantu3/
├── public/
│   └── images/            # all website images (hero, products, atelier)
├── src/
│   ├── App.js             # React Router routes (all pages)
│   ├── Components/
│   │   ├── Layout.jsx     # Header + Footer wrapper (shown on every page)
│   │   ├── Header.jsx     # navigation menu (active page highlight)
│   │   ├── Footer.jsx
│   │   └── ScrollToTop.jsx
│   └── Pages/             # storefront and admin pages
├── backend/
│   ├── api/                # PHP endpoints (catalogue, auth, admin)
│   ├── config/db.php       # PDO connection for XAMPP MySQL
│   └── uploads/products/   # product photos uploaded by admins
├── database/
│   └── tantupro_db.sql     # MySQL schema and starter catalogue
└── documentation/
    ├── TANTU_Project_Presentation.pptx   # the presentation
    ├── screenshots/         # real page screenshots
    └── PROJECT_DOCUMENTATION.md          # this file
```

---

## 5. Website Pages (Modules)
Every module has its **own separate page (route)** using React Router DOM.

| # | Page | URL | Purpose (easy English) |
|---|------|-----|------------------------|
| 1 | Home | `/` | Welcoming hero, brand intro, key numbers, buttons to Products & Contact. |
| 2 | About | `/about` | Story and heritage of the shop (since 1989), fabrics and craft values. |
| 3 | Services | `/services` | The 4 tailoring services with delivery time (suits, shirts, wedding, alterations). |
| 4 | Products | `/products` | Products loaded live from the backend, with category filter and price. |
| 5 | Gallery | `/gallery` | Photo lookbook of garments and the atelier with hover zoom. |
| 6 | Testimonials | `/testimonials` | Customer reviews with 5-star ratings (social proof). |
| 7 | Contact | `/contact` | Address/phone/email + enquiry form with validation; saves to database. |
| 8 | FAQs | `/faqs` | Common questions in a Bootstrap accordion (click to expand). |
| 9 | Admin | `/admin` | Role-protected product catalogue, image gallery, and availability management. |

**Reusable parts:** Header and Footer appear once in `Layout.jsx` (not duplicated). The CTA section is reused on the Contact page.

---

## 6. Backend Architecture
```
React Frontend  →  PHP API (XAMPP / Apache)  →  MySQL / MariaDB
 (port 3000)         (backend/api)              (products, users, orders)
```
- PHP connects to the `tantu_tailoring` database using PDO.
- Product and admin changes are stored in MySQL; uploaded photos are stored in `backend/uploads/products/`.
- Starter catalogue photos are hosted locally in `public/images/products/`; colour selections use their assigned product photos. These licensed stock images are illustrative and are not exact representations of bespoke garments.
- The public catalogue intentionally shows a database connection error instead of demo products when MySQL or the PHP API is unavailable.
- Admin requests require an unexpired server-stored login token and a database user with the `admin` role.

### Main API Endpoints
| Method | Endpoint | What it does |
|--------|----------|--------------|
| GET | `/backend/api/products.php` | Reads the live catalogue |
| POST | `/backend/api/auth/login.php` | Signs in a customer or administrator |
| GET / POST / DELETE | `/backend/api/admin/products.php` | Admin-only product management and image upload |

---

## 7. Database Design (MySQL)
The SQL schema includes `users`, `user_sessions`, `categories`, `products`, `product_images`, `cart`, `orders`, `order_items`, `contact_messages`, `testimonials`, and `faqs`.

---

## 8. How to Run the Project
1. In XAMPP Control Panel, start **Apache** and **MySQL**.
2. Copy the `backend` folder into `C:\xampp\htdocs\tantu3` so Apache can serve
   `C:\xampp\htdocs\tantu3\backend\api` (adjust the folder name as needed).
3. Open phpMyAdmin and import `database/tantupro_db.sql` once for a fresh
   database, then run `database/assign_product_photos.sql`. On an existing
   TANTU database, run `database/migrate_admin_sessions.sql` and then
   `database/assign_product_photos.sql`. The starter-catalogue migration
   refreshes descriptions, colour options, and image rows for the 35 standard
   products, and adds suggested, editable product specifications; back up
   custom edits to those products before applying it.
4. If your MySQL credentials differ from the XAMPP defaults, update
   `backend/config/db.php` and copy the updated backend folder into XAMPP.
5. If your XAMPP folder name differs from `tantu3`, create
   `.env.development.local` in the React project root:
   ```text
   REACT_APP_API_BASE=http://localhost/<folder-name>/backend/api
   ```
6. From the React project root, run `npm install` once and `npm start`.
7. Promote a registered user to administrator in phpMyAdmin:
   ```sql
   UPDATE users SET role = 'admin' WHERE email = 'your-email@example.com';
   ```
8. Log in using the promoted account. Admins are sent to `/admin`; customers can open the same login page and shop as usual.

On an existing database, run `database/migrate_admin_sessions.sql` in phpMyAdmin before signing in again.

---

## 9. Product administration
The admin page supports creating, editing, and deleting catalogue products; setting category, description, fabric, sizes, colours, detailed tailoring specifications, price, and availability; uploading up to five JPG/PNG/WebP images (5 MB each); and selecting a primary image. Products referenced by existing orders cannot be deleted; mark them Out of Stock instead.

Admins can also edit product descriptions and detailed specs for materials,
colourways, buttons/hardware, collar and closure, lining, fit, craftsmanship,
and care. Starter technical details are labelled as suggestions until verified
by the atelier. Admins can assign one uploaded or existing image to each
declared colour; the storefront switches to that image when a shopper selects
the colour. Existing databases need
`database/assign_product_photos.sql` applied to refresh starter product copy,
colour mappings, catalogue photos, and suggested specifications. See
[`../public/images/products/SOURCES.md`](../public/images/products/SOURCES.md)
for the stock-photo license and source notes.

---

## 10. Easy Presentation Guide (What to Say)
Open `TANTU_Project_Presentation.pptx`, press **F5**, and use **Presenter View** to see the notes. Simple script:

1. **Cover:** "Good morning. I am Ansh Solanki. This is my Full Stack project, TANTU – The Art of Tailoring."
2. **Introduction:** "TANTU is a website for a tailoring shop. 'Tantu' means thread in Sanskrit. It solves the problem of a local shop having no online presence."
3. **Objectives:** "My goals were an online presence, showing products, better communication, and easy browsing."
4. **Technologies:** "Frontend is React and Bootstrap. The backend is PHP and the data is stored in MySQL."
5. **Each module slide:** "This is the [Home/About/...] page. [One line purpose]. The URL is [path]."
6. **Backend slide:** "React calls the PHP API, which reads and writes to the MySQL database."
7. **Testing slide:** "I tested all pages, the APIs, the contact form and the database – everything works with no console errors."
8. **Thank You:** "Thank you. I am happy to answer questions."

**Tip:** If asked to show the live site, run the two commands in Section 8 and click through the menu.

---

## 11. Possible Viva Questions & Answers
- **Why React?** It is component-based, so pages are reusable and easy to manage.
- **Why separate pages?** Using React Router so each module has its own URL and can be opened/ refreshed directly.
- **Where is data stored?** In the MySQL database `tantu_tailoring`.
- **How are products managed?** An administrator signs in and uses `/admin`; the PHP API checks their database role and saves changes in MySQL.
- **Is it responsive?** Yes, Bootstrap grid + media queries; the menu collapses on mobile.

---

## 12. Future Scope
- Online payment / order booking.
- Email notifications on new enquiries.
- More customer photos and a real map on the Contact page.