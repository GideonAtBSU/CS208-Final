# Downtown Donuts - CS208 Final Project

- Name: Gideon Hammond

## Project Description

A prototype website for Downtown Donuts, a family-owned donut and coffee shop
serving its community since 1992. It was built for the CS208 client prototype
project, following the client's brief and brand guidelines (dark green, saffron,
and seasalt palette; Italianno for the shop name only; Montserrat for
everything else).

The site is a full-stack Node.js application. Express serves the pages and a
small JSON API, Pug renders the page templates, and MariaDB stores customer
comments. All CSS is hand-written with no frameworks.

### Tech Stack

- Node.js and Express
- Pug (server-rendered templates, with mixins for the menu)
- MariaDB (MySQL-compatible) through the starter's `bin/db.js` connection
- Vanilla JavaScript on the front end (`fetch`, no libraries)
- Hand-written CSS (Flexbox, Grid, container queries, media queries)


## Setting up the Project

1. Install and start the database. This only needs to be done once per
   environment.

   ```bash
   ./setup_scripts/install_db.sh
   ```

2. Create the tables:

   ```bash
   sudo mysql -u root -p < ./setup_scripts/create_demo_table.sql
   ```

3. Install the dependencies and start the app:

   ```bash
   npm install
   npm start
   ```

4. Open <http://localhost:3000>. In Codespaces, forward port 3000 and open the
   forwarded address.

### Troubleshooting

- **`ECONNREFUSED` on port 3306:** the database is not running. Start the
  MariaDB service (or rerun `install_db.sh`) and restart the app.
- **Access denied:** the user and password in `bin/db.js` must match a user that
  exists in your database.



## Design Decisions

- One big design decision I made was to not use a traditional accordion for the menu.
  I felt restricted by the default HTML style (`<details>` and `<summary>`), so I built
  a custom one instead. I'm very happy with this decision because it let me create a
  menu page I'm proud of.
- Another decision was to keep images off the site. Modern sites often go for a
  chic, photo-heavy look, but I personally thought the site looked better this way.
- Including a dark mode was another decision I made. It wasn't required, but I felt
  the site would be better with one, so I went through with it. Check it out by
  changing your browser's or operating system's preferred color scheme!


## Edge Cases

**The server or API is unreachable.** `comments.js` wraps every `fetch` so a
network failure becomes a friendly message ("We can't reach the server right
now..."). On page load, the list area shows that message with a "Try again"
button. When posting, the message appears in the form status area, and the
user's text stays in the form so nothing is lost. To test: stop `npm start`,
then submit or reload.

**A comment with only whitespace.** The server trims every value before
validating, so a message of spaces becomes empty and is rejected with 400 and
"Please enter a comment." The same applies to the name field, and the browser
shows the error next to the field with `aria-invalid` set.

**Extremely long input (10,000 characters).** The form's `maxlength`
attributes stop normal typing, but the server enforces the real limits (50
characters for name, 500 for message) and returns 400 with a clear message
instead of silently cutting the text. Request bodies are also capped at 10 KB
by `express.json`; anything larger gets a 413 "too large" response in JSON. To
test: remove `maxlength` in DevTools, paste a long string, and submit.

## Challenges & Learnings

My biggest starting issue was not being able to use Codespaces. Last November I ran
out of space, which has been a pain this entire course because I have to set
everything up in WSL to get similar functionality. This project was especially
difficult because it was the first time I set up a backend on my own machine. It
definitely gave me an appreciation for how much Codespaces streamlines the process.

The other challenge I came across was writing the Express routes and JavaScript for
the comments system. I would say it was the hardest part of the project. I got about
halfway through my code and then became incredibly lost. I started using Claude to
figure things out, and it helped a lot: it let me stop getting SQL errors and switch
to an API-based approach that ended up much cleaner than what I started with.

## Citations

- Pug documentation: [<https://pugjs.org/>](https://pugjs.org/language/mixins.html) used for mixin recap to get back into pug
- Express documentation: <https://expressjs.com/> a few pages to review express use
- MDN Web Docs (CSS, JavaScript, `fetch`, `Intl.RelativeTimeFormat`, ARIA): <https://developer.mozilla.org/>
- WAI-ARIA Authoring Practices, accordion pattern: <https://www.w3.org/WAI/ARIA/apg/patterns/accordion/>
- Google Fonts (Italianno, Montserrat): <https://fonts.google.com/>
- AI assistance: Claude (Anthropic) was used for debugging help and drafting for various items 
    was used with routing, comments.js for debugging small issues, and the grammar for my README.