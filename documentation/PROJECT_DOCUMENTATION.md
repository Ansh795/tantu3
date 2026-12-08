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
| Backend runtime | Node.js |
| Backend framework | Express.js |
| Database | MongoDB (with Mongoose) |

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
│   └── Pages/             # one file per module (Home, About, ... FAQs)
├── backend/
│   ├── server.js          # Express API (port 5000)
│   └── models/            # Product.js and Enquiry.js (MongoDB schemas)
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

**Reusable parts:** Header and Footer appear once in `Layout.jsx` (not duplicated). The CTA section is reused on the Contact page.

---

## 6. Backend Architecture
```
React Frontend  →  Express API (Node.js)  →  MongoDB Database
 (port 3000)        (port 5000)               (products, enquiries)
```
- `server.js` runs the Express server on **port 5000**.
- **CORS** is enabled so React (port 3000) can call the API.
- Mongoose models define the data: `Product` and `Enquiry`.
- If the database is empty, 6 sample products are added automatically.
- If MongoDB is not installed, the server runs in **memory mode** so the website still works for the demo (data lasts for that session only).

### API Endpoints (all tested)
| Method | Endpoint | What it does |
|--------|----------|--------------|
| GET | `/api/health` | Checks server + database status |
| GET | `/api/products` | Returns all products |
| POST | `/api/enquiries` | Validates and saves the contact form |

---

## 7. Database Design (MongoDB)
**Collection: `products`**
- name, description, price, image, category

**Collection: `enquiries`**
- name, email, phone, service, message, createdAt

---

## 8. How to Run the Project
**1. Backend (keep this terminal open):**
```bash
cd backend
node server.js
# runs on http://localhost:5000
```
**2. Frontend (second terminal, from the project root):**
```bash
npm start
# opens http://localhost:3000
```
> If MongoDB is installed, data is stored permanently. If not, the backend uses memory mode automatically.

---

## 9. Testing Done
- Backend health check → `status ok`, database connected / memory-mode.
- Products API → returned all **6 products**.
- Contact form → enquiry **saved successfully** (real id returned).
- All **8 page routes** open and navigate correctly.
- Direct URL access, page refresh, and browser back/forward → **work**.
- Active page highlight in the menu → **works**.
- Browser console → **no errors** on any page.
- Responsive layout → works on mobile (hamburger menu) and desktop.

---

## 10. Easy Presentation Guide (What to Say)
Open `TANTU_Project_Presentation.pptx`, press **F5**, and use **Presenter View** to see the notes. Simple script:

1. **Cover:** "Good morning. I am Ansh Solanki. This is my Full Stack project, TANTU – The Art of Tailoring."
2. **Introduction:** "TANTU is a website for a tailoring shop. 'Tantu' means thread in Sanskrit. It solves the problem of a local shop having no online presence."
3. **Objectives:** "My goals were an online presence, showing products, better communication, and easy browsing."
4. **Technologies:** "Frontend is React and Bootstrap. Backend is Node, Express and MongoDB."
5. **Each module slide:** "This is the [Home/About/...] page. [One line purpose]. The URL is [path]."
6. **Backend slide:** "React calls the Express API, which reads and writes to MongoDB."
7. **Testing slide:** "I tested all pages, the APIs, the contact form and the database – everything works with no console errors."
8. **Thank You:** "Thank you. I am happy to answer questions."

**Tip:** If asked to show the live site, run the two commands in Section 8 and click through the menu.

---

## 11. Possible Viva Questions & Answers
- **Why React?** It is component-based, so pages are reusable and easy to manage.
- **Why separate pages?** Using React Router so each module has its own URL and can be opened/ refreshed directly.
- **Where is data stored?** In MongoDB (products and enquiries). Memory mode is only a fallback for demos.
- **How does the contact form work?** It validates inputs, sends a POST to `/api/enquiries`, Express saves it, and a success message is shown.
- **Is it responsive?** Yes, Bootstrap grid + media queries; the menu collapses on mobile.

---

## 12. Future Scope
- Admin login to manage products.
- Online payment / order booking.
- Email notifications on new enquiries.
- More customer photos and a real map on the Contact page.