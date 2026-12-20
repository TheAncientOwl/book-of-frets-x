---
name: song-authoring
description: Work on BookOfFrets-X song content and add or update songs, including their configuration, chord diagrams, cover assets, Astro pages, song index, and optional PDFs.
---

# BookOfFrets-X song authoring

Use this skill when adding or changing songs, or when investigating how song content is rendered. Work from the repository root and inspect the current files before editing; existing user changes take precedence.

## How the project fits together

- Astro builds the static site. Song data and assets are under `public/songs/<slug>/`; every published song also has `src/pages/songs/<slug>.astro` and an entry in `public/songs/index.json`.
- A song page imports its `config.json` and passes it and the same slug to `SongLayout` and `Song`. Copy the structure of `src/pages/songs/riptide.astro` for a new page. `src/components/song/Song.astro` selects the chord index and renders the header, chord list, and ordered sections.
- `project/schemas/song.schema.json`, `songs-index.schema.json`, and `lyrics.schema.json` define the JSON shapes. VS Code associates them with the relevant files in `.vscode/settings.json`. `src/types/song.d.ts` and the renderer components describe the runtime behavior.
- `public/chords/index.json` contains guitar chord diagrams; `public/chords/ukulele/index.json` contains ukulele diagrams. Missing `instrument` means guitar. Song-list metadata is consumed separately from the song config, so keep both consistent.
- `public/songs/riptide/config.json` is a compact example of chords and guitar tabs. `public/songs/_proto/config.json` demonstrates older renderer variants. Consult the current renderer and schema when the format is unclear.

## Add a song

1. Establish the title, artists, arrangement, instrument, capo, chord/strumming or tab data, and an appropriately licensed cover from the user or a permitted source. Ask for missing musical facts rather than inventing an arrangement. Do not copy copyrighted lyrics, tabs, or artwork without the necessary rights.
2. Choose a unique lowercase, hyphenated slug; check the song directory, index, and page do not already exist. Preserve existing arrangements and files. Use `public/songs/<slug>/cover.webp` plus `cover-64x64.webp`, `cover-128x128.webp`, and `cover-192x192.webp`; the page and list preload these sizes. Use the existing image tools or the scaffolder below when appropriate.
3. Create `config.json` following the schema and a comparable existing song. Include the required metadata, meaningful `contributors`, `notes`, nonnegative `capo`, `chordIDs`, `strumms`, `sections`, `order`, `lyrics`, and `res`. Use `res: []` instead of empty placeholder links. Set `pdf: false` unless the corresponding PDF assets are provided or generated. Do not assume the boilerplate's placeholder values are finished content.
4. Define sections with `name`, `times`, and `entries`; every item in `order` must name an existing section. Repeated keys in `order` repeat that section. Each entry selects a renderer and its renderer-specific data. Prefer `chords-v4` for comparable new chord arrangements, or `gtab-v1` / `ukulele-tabs-v1` for the appropriate tablature; use the schema and existing songs for exact syntax.
5. For `chords-v4`, `pattern` is a zero-based index into `strumms`; `lines` contain space-separated chord IDs and bars separated by ` | `. Optional `repeat` entries such as `x2 0` or `x2| 0 1` reference consecutive zero-based line indices. A chord token can carry a numeric superscript, e.g. `G^2`. Strumming patterns are strings of space-separated tokens from `D U - Dx Ux X De Ue Dc Uc |`. Verify every chord ID used in chord lines and `chordIDs` exists in the selected instrument's index; add a valid diagram only if the arrangement actually needs one.
6. Add the Astro page and exactly one index entry. Its `directory` must equal the slug, and its `title`, `artists`, `type`, `instrument`, and `chordIDs` must match the config. `type` is an array of `acoustic` and/or `electric`; set `instrument` to `guitar` or `ukulele`. Run the index sorter from the root after editing:

   ```sh
   ./project/tools/index/sort_and_update_songs.sh
   ```

   It rewrites the song index and updates the first 12 cover preloads in `src/layouts/SongsListLayout.astro`; review both changes.
7. Lyrics are optional. If explicitly requested and authorized, follow `project/schemas/lyrics.schema.json`: its array corresponds to occurrences in `order`, not unique section keys. Check the current implementation before promising lyrics display: `Song.astro` currently passes `showLyrics={false}` and `lyrics={[]}`. Do not claim a `lyrics.json` file alone makes the feature work.
8. For PDFs, `python3 project/tools/pdf/render.py public/songs/<slug>/config.json --all-themes` generates themed files under the song's `pdf/` directory. Only set `pdf: true` when the theme variants needed by the PDF button are present. See `project/tools/pdf/README.md` for dependencies and options.

## Scaffolder precautions

The interactive `project/tools/song/create.sh` creates the directory, **moves and deletes the supplied source cover**, converts/resizes it, writes a config and Astro page, appends the index, and sorts the index/preloads. It can overwrite files and leave partial results on failure. Its generated config has placeholder resources, empty sections/order and default contributor/type/instrument/chords: finish and validate them. It requires `jq`, Python with Pillow, and macOS-compatible `sed`.

The wrapper's default root points to `project/tools`, not the repository root. If using it, explicitly set the root, run from the repository root, and pass a disposable copy of the cover:

```sh
BOOK_OF_FRETS_X_ROOT="$PWD" ./project/tools/booky.sh --song <slug> <disposable-cover-path>
```

Inspect the scripts first, confirm all destinations are new, and avoid paths containing spaces because some internal commands are unquoted. For titles/artists containing JSON-sensitive characters, or when interaction is unsuitable, prefer creating the files manually. The bulk page generator can rewrite existing pages; do not run it casually for a single song.

## Verify

- Validate changed JSON against the associated schemas and check cross-file references manually: schema validation alone cannot verify section keys, chord IDs, pattern indices, matching index metadata, cover paths, or PDF files.
- Run `npm run build` (Node version per `package.json`) and inspect errors and warnings relevant to the song. A successful build alone does not validate the music or every asset.
- When feasible, preview the song and song list: check cover sizes, metadata, chord diagrams/popovers, section order, strumming, tabs, and any enabled PDF or lyrics controls. Report checks not performed and unresolved missing information or dependencies.
- Review `git diff` and `git status` for unintended generated or unrelated changes.
