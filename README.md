# PalPanel

Desktop editor for Palworld server settings — a friendly UI over
`PalWorldSettings.ini` (dedicated servers) and `WorldOption.sav` (co-op worlds).

Every one of the 119 settings gets a card with a slider/toggle/dropdown, a
plain-English tooltip (the ⓘ icon), and warnings on the settings that can
genuinely ruin someone's week (hardcore, permanent Pal death, guild auto-delete…).

## Features

- **Import** by pasting text (whole file, the `OptionSettings=(…)` line, or bare
  `Key=Value` pairs) or by uploading a `.ini` / `WorldOption.sav`
- **Export** as `PalWorldSettings.ini`, as a copy-paste text wall, or written
  back into a `WorldOption.sav`
- **Byte-safe output** — untouched settings are re-emitted exactly as the
  official default file has them; a no-changes export is byte-identical to the
  default `PalWorldSettings.ini` from the 1.0 server build (2026-07-10)
- **Unknown keys are never dropped.** If a future game patch adds settings this
  app doesn't know, they're preserved verbatim in both ini and sav output
- **Sav safety**: `.sav` export only works by round-tripping a loaded
  `WorldOption.sav` — the original file's engine-version header is preserved
  byte-for-byte, and a timestamped `.bak` is created when overwriting
- **Remember settings** checkbox persists your values between app restarts
  (stored in `%LOCALAPPDATA%\PalPanel\state.json`, never in game folders)
- Validation before export: hard errors (port collisions, empty crossplay list)
  block export; soft warnings (out-of-range values, RCON without a password)
  just tell you what you're getting into

## Development

```bash
npm install
npm start        # Vite dev server + Electron
npm test         # ini + sav round-trip self-tests
```

## Building the Windows installer

```bash
npm run build    # outputs dist/PalPanel-Setup-<version>.exe
```

## Where do the files go?

| File | Typical location |
|---|---|
| `PalWorldSettings.ini` (dedicated server) | `<server>/Pal/Saved/Config/WindowsServer/PalWorldSettings.ini` |
| `WorldOption.sav` (co-op world) | `%LOCALAPPDATA%\Pal\Saved\SaveGames\<SteamID>\<WorldID>\WorldOption.sav` |

Restart the server (or reload the world) after replacing either file.
PalPanel never touches game files on its own — it only reads/writes files you
explicitly pick in the dialogs.

## Safety design notes

- The serializer always emits **all 119 keys in official order**; missing keys
  in an import are reset to defaults, matching how the game itself treats them.
- The GVAS writer refuses to guess: unrecognized save containers or property
  types produce a clear error instead of a silently corrupted file.
- `Difficulty=None` is the "custom" preset — the app leaves it alone unless you
  change it, because presets can override individual values.

## Tech

Electron 41 · Vite 7 · React 18. No native modules, no telemetry, no network
access at all. Template lineage: the ReptiLogic app scaffold (frameless title
bar, dark token system) reskinned in Palworld blue.

## License

GPL-3.0 — see [LICENSE](LICENSE). Not affiliated with Pocketpair; Palworld is a
trademark of Pocketpair, Inc.
