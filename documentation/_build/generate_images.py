# Generates professional-looking product photo SVGs for each category.
# 5 images per category -> used as a gallery on the Product Details page.
import os

ROOT = r"C:\Users\Ansh_Solanki\Desktop\project\tantu3\public\images"
CATEGORIES = {
    "ethnic-suits":   ("Ethnic Suit",   "#173D32", "#BD9B68"),
    "wedding-wear":   ("Wedding Wear",  "#3a1f2b", "#D4AF37"),
    "bespoke-suits":  ("Bespoke Suit",  "#292929", "#BD9B68"),
    "shirts":         ("Shirt",         "#F5EFE3", "#173D32"),
    "ethnic-wear":    ("Ethnic Wear",   "#5a3825", "#D4AF37"),
    "jackets":        ("Jacket",        "#1f3a32", "#BD9B68"),
    "accessories":    ("Accessory",     "#2a2a2a", "#BD9B68"),
}

os.makedirs(ROOT, exist_ok=True)

for slug, (label, base, accent) in CATEGORIES.items():
    for i in range(1, 6):
        # vary the gradient slightly per image
        g1 = base
        g2 = "#0f2921" if i % 2 == 0 else "#3a5a4a"
        svg = f'''<svg xmlns="http://www.w3.org/2000/svg" width="600" height="450" viewBox="0 0 600 450">
  <defs>
    <linearGradient id="bg" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stop-color="{base}"/>
      <stop offset="1" stop-color="{g2}"/>
    </linearGradient>
  </defs>
  <rect width="600" height="450" fill="url(#bg)"/>
  <rect x="18" y="18" width="564" height="414" fill="none" stroke="{accent}" stroke-width="3"/>
  <rect x="30" y="30" width="540" height="390" fill="none" stroke="{accent}" stroke-width="1" opacity="0.4"/>
  <!-- garment silhouette -->
  <g transform="translate(300,225)" opacity="0.92">
    <rect x="-90" y="-110" width="180" height="220" rx="14" fill="{accent}" opacity="0.18"/>
    <rect x="-70" y="-90" width="140" height="180" rx="10" fill="none" stroke="{accent}" stroke-width="2"/>
    <line x1="0" y1="-90" x2="0" y2="90" stroke="{accent}" stroke-width="1.5" opacity="0.6"/>
  </g>
  <text x="300" y="405" text-anchor="middle" font-family="Georgia, serif" font-size="20" fill="{accent}" letter-spacing="3">{label.upper()}  {i}</text>
  <text x="300" y="430" text-anchor="middle" font-family="sans-serif" font-size="11" fill="#F5EFE3" opacity="0.7" letter-spacing="2">TANTU  bespoke atelier</text>
</svg>'''
        out = os.path.join(ROOT, f"{slug}-{i}.svg")
        with open(out, "w", encoding="utf-8") as f:
            f.write(svg)
        print("wrote", out)
PY