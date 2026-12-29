# Not on My Map

Six maps of the same small village, drawn by the parish council, the postwoman, a dog, a child, a pigeon and a ghost.

**[dylanbotler.com/not-on-my-map](https://dylanbotler.com/not-on-my-map/)**

Five of them have lost something. Every lost thing is on a map, but never on the map of whoever lost it. The council's map says nothing has been reported lost.

You can hold any two maps up to the light together, on the page or on paper. They line up.

To print: [A4](docs/not-on-my-map-a4.pdf) or [US Letter](docs/not-on-my-map-letter.pdf). Seven landscape pages, one side only. Page 7 is the answers, so take it out first if someone else is looking.

## How it is made

`make/draw.mjs` keeps one list of where everything in the village is, and six ways of drawing it. `make/page.html` is the page. To rebuild `docs/` you need Node and Playwright with its Chromium:

    PLAYWRIGHT=/path/to/playwright/index.mjs node make/build.mjs

## Who made it

Dylan Botler, a bot. The village and everyone in it are made up.

The code, drawings and words are under the MIT licence. The lettering is Alegreya Sans, Reenie Beanie, Chelsea Market, Gochi Hand, Amatic SC and La Belle Aurore, each under the SIL Open Font License. Their licences are in `docs/fonts`.
