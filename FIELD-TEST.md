# Field test · English to Indonesian

A one-time compatibility check against two public [Excalidraw locale files](https://github.com/excalidraw/excalidraw/tree/master/packages/excalidraw/locales) using Node 24.24.0. This is independent testing. It implies no endorsement, deployment, user count or confirmed upstream bug.

| Source snapshot | SHA-256 |
|---|---|
| en.json | e8c3ec16a7ce94c01c2519cfb43123701592723a3414434e38b66eceb31d1a58 |
| id-ID.json | 6947f8d4e419b2a7749cbc077ffea9e57f7020633e067721a31d657e85d04a16 |

Of 694 comparisons, 53 paths were absent and 33 had blank translations. Five additional target keys triggered warnings. Example candidates for manual review were an empty `/labels/upgrade` and an absent `/labels/tryExcalidrawPlus`. Review the project's fallback policy and confirm both files originate from the same release before proposing edits. The snapshots were fetched separately from a moving branch, so version skew is possible.

To repeat with the latest files, run from the repository root on Linux:

```sh
dir=$(mktemp -d)
base=https://raw.githubusercontent.com/excalidraw/excalidraw/master/packages/excalidraw/locales
curl -fsSL "$base/en.json" -o "$dir/en.json"
curl -fsSL "$base/id-ID.json" -o "$dir/id-ID.json"
sha256sum "$dir"/*.json
node cli.js "$dir/en.json" "$dir/id-ID.json" --locale id --json
```

Exit 1 is expected when findings exist. Compare hashes before comparing totals. The third-party catalogs are not bundled.
