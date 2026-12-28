# Rue's Digitals

The company website. Plain HTML, CSS and JavaScript, so there is nothing to build.
Open `index.html` in a browser to see it. Typed questions in the assistant only work on Vercel.

| To change | Edit |
| --- | --- |
| Headings, FAQ, menu, page text | `index.html` |
| Packages, their contents and prices | `js/packages.js` |
| Contact email | `CONTACT_EMAIL` at the top of `js/app.js`, and the address in `index.html` |
| Demo websites | `js/demo.js` |
| Street drawing, colours and business categories | `js/street.js` |
| Services building, sky times, interactions | `js/app.js` |
| Arabic text | `js/ar.js` (when you change an English sentence, change it there too) |
| Assistant's suggested questions | `SUGGEST` in `js/chat.js` |
| How the assistant behaves | `api/chat.js` (it reads packages and FAQ from the site by itself) |
| Layout and styling | `css/styles.css` |

To add a price, put `price: '$000'` on a package in `js/packages.js`.

Every push to the `main` branch updates the live site on Vercel.

## Turning on the AI assistant

In the Vercel project, open Settings, then Environment Variables, and add `ANTHROPIC_API_KEY` with a key from
https://platform.claude.com. Redeploy afterwards. Never put the key in these files.
`CHAT_MODEL` is optional and picks the Claude model, for example `claude-haiku-5-5` for the lowest cost.
Set a monthly spend limit in the Claude Console. Without a key, the chat box still answers the suggested questions.
