# Reading diary

A personal reading tracker inspired by Goodreads and Strava: Goodreads import, reading sessions, goals, a yearly bookshelf and recaps.

## Run it

Online with GitHub Pages: https://brunacosta03.github.io/reading-diary/

Locally:

```
python -m http.server 8080
```

Then open http://localhost:8080.

## Structure

```
index.html        page markup
assets/           favicon
css/base.css      theme tokens, layout, shared components
css/room.css      reading room look
css/palettes.css  colour palettes
js/               one file per feature, loaded in order by index.html (main.js last)
```

The scripts are classic scripts that share one global scope, so there is no build step. Keep their order in `index.html`.

## Your data

Data is stored in the browser you use, not in this repository.
Use "Back up data" and "Restore backup" to move it between browsers or devices.
Do not commit backup files or your Goodreads CSV (both are in `.gitignore`).

Book covers come from Open Library, searched by ISBN and then by title and author. The first visit fills them in at about one per second; after that they are remembered in the browser.
