# Dungeon Train Cards

Daily image cards for the [Dungeon Train](https://dungeon.training/) store pages on
[Modrinth](https://modrinth.com/mod/dungeon-train) and
[CurseForge](https://www.curseforge.com/minecraft/mc-mods/dungeon-train).

Once a day a GitHub Action records the stat bands on the dungeon.training homepage
(Downloads, Echoes, Books, Carriages, Photos, Streams, Updates) as PNG and GIF cards, plus
five it builds itself, and publishes them to GitHub Pages:

- **Hero:** the homepage title over one of the site's ride photos, a different one each UTC day
  (`dungeon.training/support/backdrops/manifest.json`).
- **Dimensions** and **Worlds:** header cards (1200x300), a title and subtitle over one of the
  site's ride photos (`ride-12.webp`, `ride-05.webp` in `src/headers.js`; change the file name to
  swap one). The store description puts a line of text under each.
- **Players:** Books, Carriages and Photos as three slanted panels on one card (`src/players.js`),
  each keeping its homepage backdrop. Rendered at 2x so the enlarged train stays sharp.
- **Mods:** how many of the modpack's mods are ours, with their icons. Read from
  `modpack/modpack.config.json` and `build.gradle` in the public
  [dungeon-train-mc](https://github.com/bh679/dungeon-train-mc) repo; icons from Modrinth, or
  CurseForge via cfwidget.

The big numbers alternate left, middle, right, middle like the homepage (`src/layouts.js`).
Most cards are 1200x480; Dimensions and Worlds are 1200x300, Mods 1200x240.

```
https://bh679.github.io/dungeon-train-cards/<card>.png   (or .gif)
```

The store descriptions link to those fixed URLs, so the pages refresh themselves without
being edited. If a card comes out wrong the run fails and nothing is published, so the
stores keep the previous day's images.
