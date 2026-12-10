# TANTU — The Art of Tailoring

## TANTU database and admin setup

The storefront reads products from the PHP + MySQL backend; it does not display
local demo products if MySQL is stopped.

1. Start **Apache** and **MySQL** in XAMPP.
2. Copy the `backend` folder into `C:\xampp\htdocs\tantu3` so the API is at
   `C:\xampp\htdocs\tantu3\backend\api`. (The React project can stay in its
   current folder.)
3. In phpMyAdmin, import `database/tantupro_db.sql` once for a fresh database,
   then run `database/assign_product_photos.sql`. For an existing TANTU
   database, run `database/migrate_user_phone.sql`,
   `database/migrate_admin_sessions.sql`, and then
   `database/assign_product_photos.sql`. The starter-catalogue migration
   refreshes descriptions, colour options, and image rows for the 35 standard
   products, and adds suggested, editable product specifications; back up
   custom edits to those products before applying it.
4. If needed, update the MySQL host, database, username, and password in
   `backend/config/db.php`, then copy the updated backend folder to XAMPP.
5. If your XAMPP folder is not named `tantu3`, create
   `.env.development.local` in the React project root:
   ```text
   REACT_APP_API_BASE=http://localhost/tantu3/backend/api
   ```
6. Run `npm install` once, then `npm start`.
7. Register a user in the app, then make that account an administrator in
   phpMyAdmin:
   ```sql
   UPDATE users SET role = 'admin' WHERE email = 'your-email@example.com';
   ```
8. Log in again; administrator accounts open `/admin`, where products, sizes,
   colours, detailed tailoring specifications, availability, pricing, and up
   to five product photos can be managed.

When XAMPP's MySQL service is stopped, the product pages show a database error
and retry control instead of stale sample data. See
[`documentation/PROJECT_DOCUMENTATION.md`](documentation/PROJECT_DOCUMENTATION.md)
for details.

Starter product descriptions, specifications, and three colour-specific
photos for each of the 35 starter products are loaded by
`database/assign_product_photos.sql`. The locally hosted Pexels stock photos
are illustrative, not exact representations of bespoke garments; see
[`public/images/products/SOURCES.md`](public/images/products/SOURCES.md) for
licensing and source details.

Button, lining, fit, care, and colourway notes begin as clearly labelled
suggestions. Confirm their exact details with the atelier in the admin panel;
only mark them verified after checking the actual garment and fabric swatches.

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