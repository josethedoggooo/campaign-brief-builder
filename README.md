# Campaign Brief Builder

Helps clients write a campaign brief that a marketing or ad agency can act on.

You answer plain questions about the goal, the audience, the message, the work, the budget and the dates. As you type, you get:

- **the brief**, ready to print, save as PDF, copy or download as text
- **what is still missing**: the questions an agency would have to come back and ask, such as a success measure with no number or a launch date that is too close

Everything stays in your browser. There is no account, no server and no tracking.

## Use it

Open **https://josethedoggooo.github.io/campaign-brief-builder/**

To run your own copy, download this repository (Code → Download ZIP), unzip it and open `index.html`. There is nothing to install.

"Save file" keeps a `.json` copy that you can reopen later or send to your agency. [Media Plan Builder](https://github.com/josethedoggooo/media-plan-builder) can open the same file and start a plan from it.

## Change it

- `brief.js` holds the questions, the checks and the exports. To add a question, add a line to `SECTIONS`. If it has an `ask` text, it is listed as missing until answered.
- `index.html` is the page and `style.css` is the look.

Run the tests with Node 20 or later:

    node --test

## Contribute

Issues and pull requests are welcome, especially better questions from people who write or receive briefs, and translations.

## Licence

MIT. Made by [MADE/WIT](https://made-wit.com).
