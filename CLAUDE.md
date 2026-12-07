# Product Engineer — Dungeon Train Cards

Part of the **Dungeon Train** project. Follow the Dungeon Train repo's rules
(`bh679/dungeon-train-mc` CLAUDE.md): the four gates, worktrees, `dev/` branches, PRs only.

- **What it is:** a Node recorder (`playwright-core` + ffmpeg) and one scheduled workflow that
  turns dungeon.training homepage bands into image cards and deploys them to GitHub Pages
  (Pages source = GitHub Actions, so no images are ever committed).
- **Consumers:** the Dungeon Train Modrinth and CurseForge descriptions hotlink the cards.
  Changing a card's file name breaks the store pages; never rename one without a store edit,
  and store edits need Brennan's explicit, named yes (`docs/guides/editmod.md` in the DT repo).
- **Public repo on purpose:** standard GitHub-hosted runner minutes are free here.
- **Board:** GitHub Project #16 (https://github.com/users/bh679/projects/16).
