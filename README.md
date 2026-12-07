# Dungeon Train Cards

Daily image cards for the [Dungeon Train](https://dungeon.training/) store pages on
[Modrinth](https://modrinth.com/mod/dungeon-train) and
[CurseForge](https://www.curseforge.com/minecraft/mc-mods/dungeon-train).

Once a day a GitHub Action records the stat bands on the dungeon.training homepage
(Downloads, Echoes, Books, Carriages, Photos, Streams, Updates) as PNG and GIF cards and
publishes them to GitHub Pages:

```
https://bh679.github.io/dungeon-train-cards/<card>.png   (or .gif)
```

The store descriptions link to those fixed URLs, so the pages refresh themselves without
being edited. If a card comes out wrong the run fails and nothing is published, so the
stores keep the previous day's images.
