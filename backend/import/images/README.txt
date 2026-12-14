Put the product photo files here, then list each file name in
../products.json under "images".

Rules:
- One folder of images for all 19 products is enough.
- File names must be plain, for example: sherwani-white-front.jpg
- Allowed types: JPG, PNG, WebP. Maximum 5 MB each.
- Use the photo of that exact garment. Do not reuse one photo for two products.

Then run, from the backend folder:
  node scripts/import-products.js --dry-run
  node scripts/import-products.js

The importer copies each photo to backend/uploads/products and saves the
product in MySQL. It skips any product that has no photo or misses a required
field, and it never makes up a value.
