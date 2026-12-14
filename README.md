# TANTU — The Art of Tailoring

Premium bespoke tailoring storefront (React 19 + React Router + Bootstrap 5) with a
Node.js/Express + MySQL API and Razorpay test checkout.

## Run the project

### 1. Database (MySQL)

1. Start MySQL (XAMPP or a local MySQL server).
2. The API connects to the database named in `backend/.env` (default
   `tantu_tailoring`). The server adds any missing columns/tables it needs on
   startup and never deletes existing rows.
3. For a brand-new database, import `database/tantupro_db.sql`, then run
   `database/assign_product_photos.sql` once so all 35 products have their photo
   rows.

### 2. Backend API

```text
cd backend
npm install
node server.js
```

The API runs at `http://localhost:5000`. Configuration lives in `backend/.env`:

```text
PORT=5000
DB_HOST=127.0.0.1
DB_PORT=3306
DB_USER=root
DB_PASSWORD=
DB_NAME=tantu_tailoring
RAZORPAY_KEY_ID=your_test_key_id
RAZORPAY_KEY_SECRET=your_test_key_secret
CORS_ORIGIN=http://localhost:3000
```

`RAZORPAY_KEY_SECRET` must be a real Razorpay **test** secret for live test
payments. While it is left as `your_test_secret_here`, checkout runs in a clearly
labelled demo mode: the server still prices, saves and verifies the order, but no
real Razorpay window opens.

### 3. Frontend

```text
npm install
npm start
```

Open `http://localhost:3000`. To point the UI at a different API host, create
`.env.development.local`:

```text
REACT_APP_API_BASE=http://localhost:5000/api
```

### 4. Tests and production build

```text
$env:CI="true"; npx react-scripts test --watchAll=false
npm run build
```

### Admin access

Register a user in the app, then promote that account in MySQL:

```sql
UPDATE users SET role = 'admin' WHERE email = 'your-email@example.com';
```

Log in again and open `/admin`.

Product cards, the product page, the cart and the checkout summary show the
list price from MySQL. The checkout server re-prices every line before payment,
so the amount charged never depends on a value sent by the browser.

### About the product photos

The locally hosted Pexels stock photos are illustrative, not exact
representations of bespoke garments; see
[`public/images/products/SOURCES.md`](public/images/products/SOURCES.md) for
licensing and source details. Each product folder holds `front.jpg`,
`back.jpg`, `left-shoulder.jpg`, and `right-shoulder.jpg`; replace those files
with real photographs when they are available (no code changes needed).

This project was bootstrapped with [Create React App](https://github.com/facebook/create-react-app).

## Available Scripts

In the project directory, you can run:

### `npm start`

Runs the app in the development mode.\
Open [http://localhost:3000](http://localhost:3000) to view it in your browser.

The page will reload when you make changes.\
You may also see any lint errors in the console.

### `npm test`

Launches the test runner in the interactive watch mode.\
See the section about [running tests](https://facebook.github.io/create-react-app/docs/running-tests) for more information.

### `npm run build`

Builds the app for production to the `build` folder.\
It correctly bundles React in production mode and optimizes the build for the best performance.

The build is minified and the filenames include the hashes.\
Your app is ready to be deployed!

See the section about [deployment](https://facebook.github.io/create-react-app/docs/deployment) for more information.

### `npm run eject`

**Note: this is a one-way operation. Once you `eject`, you can't go back!**

If you aren't satisfied with the build tool and configuration choices, you can `eject` at any time. This command will remove the single build dependency from your project.

Instead, it will copy all the configuration files and the transitive dependencies (webpack, Babel, ESLint, etc) right into your project so you have full control over them. All of the commands except `eject` will still work, but they will point to the copied scripts so you can tweak them. At this point you're on your own.

You don't have to ever use `eject`. The curated feature set is suitable for small and middle deployments, and you shouldn't feel obligated to use this feature. However we understand that this tool wouldn't be useful if you couldn't customize it when you are ready for it.

## Learn More

You can learn more in the [Create React App documentation](https://facebook.github.io/create-react-app/docs/getting-started).

To learn React, check out the [React documentation](https://reactjs.org/).

### Code Splitting

This section has moved here: [https://facebook.github.io/create-react-app/docs/code-splitting](https://facebook.github.io/create-react-app/docs/code-splitting)

### Analyzing the Bundle Size

This section has moved here: [https://facebook.github.io/create-react-app/docs/analyzing-the-bundle-size](https://facebook.github.io/create-react-app/docs/analyzing-the-bundle-size)

### Making a Progressive Web App

This section has moved here: [https://facebook.github.io/create-react-app/docs/making-a-progressive-web-app](https://facebook.github.io/create-react-app/docs/making-a-progressive-web-app)

### Advanced Configuration

This section has moved here: [https://facebook.github.io/create-react-app/docs/advanced-configuration](https://facebook.github.io/create-react-app/docs/advanced-configuration)

### Deployment

This section has moved here: [https://facebook.github.io/create-react-app/docs/deployment](https://facebook.github.io/create-react-app/docs/deployment)

### `npm run build` fails to minify

This section has moved here: [https://facebook.github.io/create-react-app/docs/troubleshooting#npm-run-build-fails-to-minify](https://facebook.github.io/create-react-app/docs/troubleshooting#npm-run-build-fails-to-minify)