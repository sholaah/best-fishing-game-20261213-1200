# BAGAN — One Night on the Stilts

![make.fun competition](https://make.fun/badge/best-fishing-game-20261213-1200.svg)
![rank](https://make.fun/badge/best-fishing-game-20261213-1200/sholaah/best-fishing-game-20261213-1200/rank.svg)
![reward](https://make.fun/badge/best-fishing-game-20261213-1200/sholaah/best-fishing-game-20261213-1200/reward.svg)

Entry for the [make.fun best fishing game bounty](https://make.fun/c/best-fishing-game-20261213-1200).

You fish one whole night from a **bagan** — an Indonesian offshore stilt
platform — under a hanging lantern that draws fish to the light. The clock
runs dusk to dawn; species, bites and prices shift with the hour, the tide
and the moon. At sunrise Bu Sari weighs your catch at the harbour market.

## The night

- **Five spots** — lantern edge, dark side, reef drop-off, current channel,
  and a boat trip to the outer reef — each with its own species table.
- **15 species** of Indonesian waters, each drawn to look like itself:
  kembung, cumi-cumi, tongkol, kakap merah, kerapu, baronang, layur,
  belanak, tembang, pari, kerong-kerong, tenggiri, hiu sirip hitam, and
  two dawn legends.
- **Read the bite**: nibbles tease, one true dip means strike. Too early
  spooks the fish; too late feeds it.
- **Fight with tension**: keep the line in the green band, ease off in the
  red, lean A/D against surges, spend the fish's stamina before yours.
- **Gear that changes the cast**: four rods, three lines (strength vs
  stealth), five baits, three lanterns — bought at the hut shop.
- **A counted catch**: HUD counter, a log book of species/best weights,
  five villagers with requests, 18 feats, and a dawn market summary.
- Seeded nights (`?seed=`), synthesised WebAudio (waves, creaks, reel
  clicks, distant gamelan), no network, no image files.

## Run it

```sh
node serve.ts          # then open http://localhost:8080
node test/simulate.mjs # headless nights with a simple policy
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts   # build the dossier
```

Controls: hold/release click to cast · click to strike · hold to reel ·
A/D lean against surges · 1–5 spots · B bait · W/S depth.

MIT licensed. All art, names and sounds are original.
