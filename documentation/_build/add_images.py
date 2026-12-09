import re, os
SLUG = {
  "Ethnic Suits": "ethnic-suits",
  "Wedding Wear": "wedding-wear",
  "Bespoke Suits": "bespoke-suits",
  "Shirts": "shirts",
  "Ethnic Wear": "ethnic-wear",
  "Jackets": "jackets",
  "Accessories": "accessories",
}

def transform(path):
    lines = open(path, encoding="utf-8").read().splitlines(keepends=True)
    out = []
    for line in lines:
        out.append(line)
        m = re.search(r'category:\s*"([^"]+)"', line)
        if m:
            cat = m.group(1)
            slug = SLUG.get(cat)
            if slug:
                indent = line[:len(line)-len(line.lstrip())]
                imgs = ", ".join(f'"/images/{slug}-{i}.svg"' for i in range(1,6))
                out.append(f'{indent}images: [{imgs}],\n')
    open(path, "w", encoding="utf-8").write("".join(out))
    print("updated", path)

transform(r"C:\Users\Ansh_Solanki\Desktop\project\tantu3\src\data\products.js")
transform(r"C:\Users\Ansh_Solanki\Desktop\project\tantu3\backend\server.js")