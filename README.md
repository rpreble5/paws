# Paws & Rewind

A party game with a video rental theme. Famous movie scenes, recreated by pets, zoom out in steps on the TV
while everybody guesses the movie on their phone.

## Play on the web

1. Open the game's web page on the computer connected to the TV, and click "Turn on sound".
2. Scan the QR code with each phone.

The game runs in the TV's browser, so keep that page open. Phones connect straight to it.
It saves as you play, so if the page is refreshed or closed by accident, open it again on the same browser.
[PeerJS](https://peerjs.com)'s free public service introduces them, so both need internet access.
To host your own copy on GitHub Pages: Settings > Pages > Deploy from a branch > `main`, `/docs`.

## Play from your own computer

This works without any outside service. The phones must be on the same wifi.

1. Install Node 18 or newer (nodejs.org).
2. In this folder, run `node server.js`.
3. Open the TV address it prints on the computer connected to the TV, and scan the QR code with each phone.

If phones can't connect, allow Node through the computer's firewall, and avoid guest wifi.

## How it plays

Pick a game in the lobby, or "Practice" to try three simple drawings. Each game always has the same movies,
in a shuffled order. Afterwards you can go on to the next game with the scores carried over, or stop there.

Each picture zooms out in five steps, worth 1000, 800, 600, 400 and 200 points.
Everyone who gets it in the same step earns the same. You get one guess per step, or you can skip.
A step lasts up to 30 seconds and ends as soon as everybody has guessed or skipped.

Then the TV shows the title and what everybody guessed, and there's a bonus for the year:
300 points for the exact year, 200 within 2 years, 100 within 5.

Press M on the TV computer to mute, or the up and down arrows to change the music volume.
The songs are in `docs/music`, listed at the top of `docs/sound.js`.
The sound effects are in `docs/sounds`. To change one, replace its mp3 and keep the name.

## Use your own pictures

Put 4:3 pictures in `docs/images`, then edit `docs/movies.json`:

- `game`: which game it belongs to. 0 saves it as an extra
- `title`, `year`, and `also` (other answers to accept)
- `image`: for example `images/titanic.jpg`
- `frames`: optional, exact frames for the first four steps, made with the zoom editor (`docs/zoom.html`)
- `still`: optional, the real movie frame to show with the year
- `x`, `y`: where the zoom starts, in percent from the left and top
- `zoom`: how close it starts (14 is very close, 6 is easier)

Phones suggest titles from `docs/titles.json`. Movies in your game are added automatically.

## Choosing the zooms

Open `docs/zoom.html` on the web page, adjust the frames and choose "Save".
The first time, it asks for a GitHub key: a fine-grained token for this one repository, with Contents set to read and write.
The key stays in that browser. "Key" then "Copy private editor link" makes a link that lets someone else edit without any setup.
Anyone with that link can change this game, so treat it like a password. To save without one, choose "Copy changes instead", put the text in a file
and run `node zooms.js that-file.txt`.

## After changing anything

Run `node stamp.js` before uploading, so browsers fetch the new files and don't mix them with old ones.

## Credits

Movie titles from [Wikidata](https://www.wikidata.org) (public domain, CC0), plus some from vega-datasets and by hand. QR codes by qrcode-generator (MIT).
Connections by PeerJS (MIT, see `docs/peerjs-LICENSE.txt`). Sound effects are public domain (CC0), from Wyzowl's [SFX Kit](https://github.com/wyzowl/sfx-kit), plus a typewriter from OpenGameArt. Fonts: Bricolage Grotesque and Archivo (SIL Open Font License, see `docs/fonts`).
The pictures are AI-made parodies for private fun. The movies belong to their owners.
