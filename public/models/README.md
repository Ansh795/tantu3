# TANTU 3D model files

Put real product models in this folder (or in `backend/uploads/models/`).

Supported formats: `.glb` (recommended) and `.gltf` with its textures.

## Steps

1. Export the garment from your 3D tool as a single `.glb` file, centred at the
   origin, facing the viewer. Metres or millimetres are both fine: the viewer
   scales each model to the same size.
2. Copy the file here, for example `public/models/royal-heritage-bandhgala.glb`.
3. Set the URL on the product row in MySQL:

   ```sql
   UPDATE products
      SET model_3d_url = '/models/royal-heritage-bandhgala.glb'
    WHERE id = 1;
   ```

   A file in `backend/uploads/models/` uses `/uploads/models/<file>.glb`.
4. Reload the product page. The viewer shows an "Interactive 3D model" tab.
   Products with an empty `model_3d_url` show the four-photo 360° view instead.

## Notes

- The viewer library (Three.js) is loaded from unpkg.com the first time a 3D
  model is opened, so that first view needs internet access. The photo view
  works without internet.
- Use one model per colourway. The page does not recolour a model, because that
  would not be the real garment.
- Draco-compressed models also load their decoder from unpkg.com. Uncompressed
  `.glb` files only need the Three.js library.
- If a model is missing or broken, the page shows a clear message and offers
  the four-photo view. It never pretends the photos are a 3D model.
- Keep the file small (under about 8 MB) for fast mobile loading.
