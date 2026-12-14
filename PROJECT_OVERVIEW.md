# TANTU - The Art of Tailoring
## Project Overview for Faculty Review

---

### 🎯 What is this?
A **bespoke tailoring e-commerce website** for "TANTU" - a custom tailoring atelier in Vadodara, Gujarat. Customers can browse garments, view details, and send enquiries directly via WhatsApp.

---

### 🏗️ Tech Stack
| Layer | Technology |
|-------|------------|
| **Frontend** | React 19 + React Router 6 + Bootstrap 5 |
| **Backend API** | Node.js + Express (port 5000) |
| **Database** | PostgreSQL (primary) / MySQL fallback / In-memory fallback |
| **Styling** | Custom CSS + Bootstrap + Google Fonts (Cormorant Garamond + Poppins) |

---

### 📁 Project Structure
```
tantu3/
├── src/                    # React frontend
│   ├── Components/         # Header, Footer, Layout
│   ├── Pages/              # Home, Products, ProductDetails, Gallery, Contact, Cart, etc.
│   ├── context/            # CartContext, AuthContext
│   └── services/api.js     # API configuration
├── backend/                # Node.js/Express API
│   ├── server.js           # Main server with 35 products in DB
│   ├── api/                # API routes
│   └── config/db.php       # Database config
└── public/                 # Static assets
```

---

### ✨ Key Features

1. **Product Catalogue** - 35 garments across 7 categories (Suits, Sherwanis, Shirts, Kurtas, Jackets, Accessories, Ethnic Wear)
2. **Product Details Page** - Size/color selection, quantity, specifications, image gallery
3. **Interactive Gallery** - Lightbox image viewer
4. **Shopping Cart** - Add/remove items, persists in localStorage
5. **Enquiry & Checkout** - Contact form saves to MySQL; Razorpay test checkout with server verification
6. **User Authentication** - Login/Register with JWT
7. **Admin Panel** - Product management
8. **Responsive Design** - Mobile-first, works on all devices

---

### 🚀 How to Run

**Terminal 1 - Backend:**
```bash
cd backend
npm install
node server.js
```
→ Runs on http://localhost:5000

**Terminal 2 - Frontend:**
```bash
npm install
npm start
```
→ Runs on http://localhost:3000

---

### 🔗 API Endpoints
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/products` | All 35 products |
| GET | `/api/products/:id` | Single product |
| POST | `/api/enquiries` | Save enquiry |
| POST | `/api/auth/register` | Register user |
| POST | `/api/auth/login` | Login user |

---

### 💡 Unique Highlights
- **Real database integration** (PostgreSQL/MySQL with fallback)
- **WhatsApp Business integration** - no email backend needed
- **Colourway image preview** - hover color swatches to see garment in that color
- **Professional tailor branding** - custom logo (measuring tape + scissors), gold/emerald theme
- **Memory fallback mode** - works even without database running

---

### 📱 Pages Included
- `/` - Home (Hero, Features, CTA)
- `/products` - Catalogue with search, filter, sort
- `/product/:id` - Detailed view with cart
- `/gallery` - Image gallery with lightbox
- `/contact` - WhatsApp enquiry form
- `/cart` - Shopping cart
- `/about`, `/services`, `/faqs`, `/testimonials` - Info pages
- `/login`, `/register` - Authentication
- `/admin` - Admin panel (protected)

---

### 👨‍💻 Developer Notes
- Frontend expects API at `http://localhost:5000/api`
- Change via `REACT_APP_API_BASE` env variable
- WhatsApp number configured in `src/Pages/Contact.jsx` line 91
- All product images served from `/public/images/products/`

---

**Built for:** TANTU Atelier, Vadodara  
**Contact:** +91 84691 31030 | tantu@gmail.com  
**Address:** 16, Vraj Complex, Near Krishna Hotel, Parivar Char Rasta, Waghodia Road, Vadodara, Gujarat – 390019