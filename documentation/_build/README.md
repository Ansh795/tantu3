# TANTU Presentation – Build Tooling

This folder contains the scripts used to generate `../TANTU_Project_Presentation.pptx`
from **real** screenshots of the running website. Nothing here is required to run the
website itself; it is only for regenerating the deck.

## What each script does

- `start-backend.js` – Starts a real in-memory MongoDB on port 27017, then runs the
  existing `backend/server.js` unchanged (so Products + Contact actually work).
- `screenshot.js` – Captures full-page desktop screenshots of every page + mobile shots.
- `capture2.js` – Captures header, footer and CTA close-ups.
- `nav-test.js` – Click-through test of all navigation links, active highlight, back/forward.
- `generate.js` – Builds the PowerPoint from the screenshots in `../screenshots`.

## How to regenerate

```bash
# 1. Install the tooling (node_modules was removed to keep the repo small)
npm install

# 2. Start the backend (needs the React app running separately on :3000)
node start-backend.js

# 3. In the project root, start the frontend in another terminal
#    (from C:\Users\Ansh_Solanki\Desktop\project\tantu3)
#    $env:BROWSER="none"; npm start

# 4. Capture screenshots and build the deck
node screenshot.js
node capture2.js
node generate.js
```

Output: `../TANTU_Project_Presentation.pptx` and `../screenshots/*.png`.