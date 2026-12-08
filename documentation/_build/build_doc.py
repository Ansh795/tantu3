# Builds a nicely formatted Word document for the TANTU project.
from docx import Document
from docx.shared import Pt, RGBColor, Inches
from docx.enum.text import WD_ALIGN_PARAGRAPH
from docx.enum.table import WD_TABLE_ALIGNMENT
from docx.oxml.ns import qn
from docx.oxml import OxmlElement
import os

GREEN = RGBColor(0x17, 0x3D, 0x32)
GOLD = RGBColor(0xBD, 0x9B, 0x68)
CHARCOAL = RGBColor(0x29, 0x29, 0x29)
WHITE = RGBColor(0xFF, 0xFF, 0xFF)

OUT = os.path.join(os.path.dirname(__file__), "..", "TANTU_Project_Documentation.docx")

doc = Document()

# Base style
style = doc.styles["Normal"]
style.font.name = "Calibri"
style.font.size = Pt(11)
style.font.color.rgb = CHARCOAL

def shade(cell, hex_color):
    tcPr = cell._tc.get_or_add_tcPr()
    shd = OxmlElement("w:shd")
    shd.set(qn("w:val"), "clear")
    shd.set(qn("w:fill"), hex_color)
    tcPr.append(shd)

def heading(text, level=1):
    h = doc.add_heading(text, level=level)
    for run in h.runs:
        run.font.color.rgb = GREEN
        run.font.name = "Calibri"
    return h

def para(text, bold=False, italic=False, size=11, color=CHARCOAL, align=None, space_after=6):
    p = doc.add_paragraph()
    r = p.add_run(text)
    r.bold = bold
    r.italic = italic
    r.font.size = Pt(size)
    r.font.color.rgb = color
    if align:
        p.alignment = align
    p.paragraph_format.space_after = Pt(space_after)
    return p

def bullets(items):
    for it in items:
        p = doc.add_paragraph(style="List Bullet")
        r = p.add_run(it)
        r.font.size = Pt(11)

def table(headers, rows, widths=None):
    t = doc.add_table(rows=1, cols=len(headers))
    t.alignment = WD_TABLE_ALIGNMENT.CENTER
    t.style = "Table Grid"
    hdr = t.rows[0].cells
    for i, h in enumerate(headers):
        hdr[i].text = ""
        run = hdr[i].paragraphs[0].add_run(h)
        run.bold = True
        run.font.color.rgb = WHITE
        run.font.size = Pt(11)
        shade(hdr[i], "173D32")
    for row in rows:
        cells = t.add_row().cells
        for i, val in enumerate(row):
            cells[i].text = ""
            run = cells[i].paragraphs[0].add_run(str(val))
            run.font.size = Pt(10.5)
    if widths:
        for row in t.rows:
            for i, w in enumerate(widths):
                row.cells[i].width = Inches(w)
    doc.add_paragraph().paragraph_format.space_after = Pt(4)
    return t

# ----------------------------- COVER PAGE -----------------------------
for _ in range(5):
    doc.add_paragraph()
para("TANTU", bold=True, size=54, color=GREEN, align=WD_ALIGN_PARAGRAPH.CENTER, space_after=2)
para("The Art of Tailoring", italic=True, size=24, color=GOLD, align=WD_ALIGN_PARAGRAPH.CENTER, space_after=30)
para("Full Stack Web Development Project", bold=True, size=18, color=CHARCOAL, align=WD_ALIGN_PARAGRAPH.CENTER, space_after=6)
para("Project Documentation", size=15, color=GOLD, align=WD_ALIGN_PARAGRAPH.CENTER, space_after=60)
para("Submitted by:  Ansh Solanki", bold=True, size=14, align=WD_ALIGN_PARAGRAPH.CENTER, space_after=4)
para("College Project Presentation", size=13, color=CHARCOAL, align=WD_ALIGN_PARAGRAPH.CENTER)
doc.add_page_break()

# ----------------------------- 1. INTRO -----------------------------
heading("1. Project Introduction", 1)
para("TANTU is a professional website for an Indian tailoring shop. The name \"Tantu\" is a Sanskrit word that means thread.", space_after=8)
para("The website shows the shop's tailoring services and products online. Customers can:", space_after=4)
bullets([
    "Browse suits, sherwanis, kurtas, shirts and jackets.",
    "Read about the shop and its history.",
    "See a gallery of the tailoring work.",
    "Read customer reviews.",
    "Book an appointment or send an enquiry through the contact form.",
])
para("Problem it solves: A small/local tailor shop usually has no online presence, so customers cannot see the designs or contact the shop easily. TANTU gives the shop a professional online identity and makes communication easy.", bold=False, space_after=10)

# ----------------------------- 2. OBJECTIVES -----------------------------
heading("2. Project Objectives", 1)
bullets([
    "Give the tailoring shop an online presence.",
    "Display products and designs clearly.",
    "Improve customer communication (the contact form saves enquiries).",
    "Provide an easy browsing experience with separate pages and smooth navigation.",
])

# ----------------------------- 3. TECHNOLOGIES -----------------------------
heading("3. Technologies Used", 1)
table(["Layer", "Technology"], [
    ["Frontend structure", "HTML"],
    ["Styling & animations", "CSS"],
    ["Logic", "JavaScript"],
    ["Frontend library", "React.js"],
    ["Responsive design", "Bootstrap 5"],
    ["Page navigation", "React Router DOM"],
    ["Backend runtime", "Node.js"],
    ["Backend framework", "Express.js"],
    ["Database", "MongoDB (with Mongoose)"],
], widths=[2.6, 3.4])

# ----------------------------- 4. FOLDER STRUCTURE -----------------------------
heading("4. Folder Structure (Important Files)", 1)
mono = doc.add_paragraph()
mono_run = mono.add_run(
    "tantu3/\n"
    "  public/images/        -> all website images\n"
    "  src/\n"
    "    App.js              -> React Router routes (all pages)\n"
    "    Components/         -> Layout, Header, Footer, ScrollToTop\n"
    "    Pages/              -> one file per module (Home ... FAQs)\n"
    "  backend/\n"
    "    server.js           -> Express API (port 5000)\n"
    "    models/             -> Product.js and Enquiry.js\n"
    "  documentation/        -> PPT, screenshots, this document"
)
mono_run.font.name = "Consolas"
mono_run.font.size = Pt(10)
mono_run.font.color.rgb = GREEN

# ----------------------------- 5. PAGES -----------------------------
heading("5. Website Pages (Modules)", 1)
para("Every module has its own separate page (route) using React Router DOM.", space_after=6)
table(["#", "Page", "URL", "Purpose (easy English)"], [
    ["1", "Home", "/", "Welcoming hero, brand intro, key numbers, buttons."],
    ["2", "About", "/about", "Story and heritage of the shop (since 1989)."],
    ["3", "Services", "/services", "4 tailoring services with delivery time."],
    ["4", "Products", "/products", "Products loaded live from the backend, with filter."],
    ["5", "Gallery", "/gallery", "Photo lookbook with hover zoom."],
    ["6", "Testimonials", "/testimonials", "Customer reviews with 5-star ratings."],
    ["7", "Contact", "/contact", "Address + enquiry form with validation; saves to DB."],
    ["8", "FAQs", "/faqs", "Common questions in a Bootstrap accordion."],
], widths=[0.4, 1.2, 1.3, 3.6])
para("Reusable parts: Header and Footer appear once in Layout.jsx (not duplicated). The CTA section is reused on the Contact page.", italic=True, size=10.5)

# ----------------------------- 6. BACKEND -----------------------------
heading("6. Backend Architecture", 1)
para("React Frontend  ->  Express API (Node.js)  ->  MongoDB Database", bold=True, color=GREEN, size=12, align=WD_ALIGN_PARAGRAPH.CENTER, space_after=8)
bullets([
    "server.js runs the Express server on port 5000.",
    "CORS is enabled so React (port 3000) can call the API.",
    "Mongoose models define the data: Product and Enquiry.",
    "If the database is empty, 6 sample products are added automatically.",
    "If MongoDB is not installed, the server runs in memory mode so the demo still works (data lasts for that session only).",
])
para("API Endpoints (all tested):", bold=True, space_after=4)
table(["Method", "Endpoint", "What it does"], [
    ["GET", "/api/health", "Checks server + database status"],
    ["GET", "/api/products", "Returns all products"],
    ["POST", "/api/enquiries", "Validates and saves the contact form"],
], widths=[1.0, 1.8, 3.2])

# ----------------------------- 7. DATABASE -----------------------------
heading("7. Database Design (MongoDB)", 1)
para("Collection: products", bold=True, color=GREEN, space_after=2)
bullets(["name, description, price, image, category"])
para("Collection: enquiries", bold=True, color=GREEN, space_after=2)
bullets(["name, email, phone, service, message, createdAt"])

# ----------------------------- 8. RUN -----------------------------
heading("8. How to Run the Project", 1)
para("1. Backend (keep this terminal open):", bold=True, space_after=2)
r = doc.add_paragraph(); rr = r.add_run("cd backend\nnode server.js   # http://localhost:5000"); rr.font.name="Consolas"; rr.font.size=Pt(10); rr.font.color.rgb=GREEN
para("2. Frontend (second terminal, from the project root):", bold=True, space_after=2)
r = doc.add_paragraph(); rr = r.add_run("npm start          # http://localhost:3000"); rr.font.name="Consolas"; rr.font.size=Pt(10); rr.font.color.rgb=GREEN
para("If MongoDB is installed, data is stored permanently. If not, the backend uses memory mode automatically.", italic=True, size=10.5)

# ----------------------------- 9. TESTING -----------------------------
heading("9. Testing Done", 1)
bullets([
    "Backend health check -> status ok; database connected / memory-mode.",
    "Products API -> returned all 6 products.",
    "Contact form -> enquiry saved successfully (real id returned).",
    "All 8 page routes open and navigate correctly.",
    "Direct URL access, page refresh, and back/forward -> work.",
    "Active page highlight in the menu -> works.",
    "Browser console -> no errors on any page.",
    "Responsive layout -> works on mobile (hamburger menu) and desktop.",
])

# ----------------------------- 10. PRESENTATION GUIDE -----------------------------
heading("10. Easy Presentation Guide (What to Say)", 1)
para("Open TANTU_Project_Presentation.pptx, press F5, and use Presenter View to see the notes.", space_after=6)
table(["Slide", "What to say"], [
    ["Cover", "Good morning. I am Ansh Solanki. This is my Full Stack project, TANTU."],
    ["Introduction", "TANTU is a website for a tailoring shop. It solves the problem of no online presence."],
    ["Objectives", "My goals: online presence, show products, better communication, easy browsing."],
    ["Technologies", "Frontend is React and Bootstrap. Backend is Node, Express and MongoDB."],
    ["Each module", "This is the [page] page. [One line purpose]. The URL is [path]."],
    ["Backend", "React calls the Express API, which reads and writes to MongoDB."],
    ["Testing", "I tested all pages, APIs, the contact form and database - everything works."],
    ["Thank You", "Thank you. I am happy to answer questions."],
], widths=[1.4, 4.6])

# ----------------------------- 11. VIVA -----------------------------
heading("11. Possible Viva Questions & Answers", 1)
bullets([
    "Why React? It is component-based, so pages are reusable and easy to manage.",
    "Why separate pages? React Router gives each module its own URL that can be opened or refreshed directly.",
    "Where is data stored? In MongoDB (products and enquiries). Memory mode is only a fallback for demos.",
    "How does the contact form work? It validates inputs, sends a POST to /api/enquiries, Express saves it, and a success message is shown.",
    "Is it responsive? Yes, Bootstrap grid + media queries; the menu collapses on mobile.",
])

# ----------------------------- 12. FUTURE SCOPE -----------------------------
heading("12. Future Scope", 1)
bullets([
    "Admin login to manage products.",
    "Online payment / order booking.",
    "Email notifications on new enquiries.",
    "A real map and more customer photos on the Contact page.",
])

# ----------------------------- FOOTER PAGE NUMBERS -----------------------------
section = doc.sections[0]
footer = section.footer
fp = footer.paragraphs[0]
fp.alignment = WD_ALIGN_PARAGRAPH.CENTER
run = fp.add_run("TANTU - The Art of Tailoring  |  Ansh Solanki  |  Page ")
run.font.size = Pt(9); run.font.color.rgb = GOLD
fld1 = OxmlElement('w:fldSimple'); fld1.set(qn('w:instr'), 'PAGE')
fp._p.append(fld1)

doc.save(OUT)
print("Saved:", OUT)