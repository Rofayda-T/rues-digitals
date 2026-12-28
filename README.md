# Rue's Digitals

The company website. Plain HTML, CSS and JavaScript, so there is nothing to install or build.
Open `index.html` in a browser to see it.

| To change | Edit |
| --- | --- |
| Headings, FAQ, menu, page text | `index.html` |
| Packages, their contents and prices | `js/packages.js` |
| Contact email | `CONTACT_EMAIL` at the top of `js/app.js`, and the address in `index.html` |
| Demo websites | `js/demo.js` |
| Street drawing, colours and business categories | `js/street.js` |
| Services building, sky times, interactions | `js/app.js` |
| Arabic text | `js/ar.js` (when you change an English sentence, change it there too) |
| Layout and styling | `css/styles.css` |

To add a price, put `price: '$000'` on a package in `js/packages.js`.

Every push to the `main` branch updates the live site on Vercel.
