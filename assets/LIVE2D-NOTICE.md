# Live2D companion — licensing notes

The desk companion on the homepage (`assets/pet.js`) renders the Live2D sample character
**Mao**. This file records why the code is shaped the way it is, so the constraints do not
have to be rediscovered later.

## What is loaded, and from where

| Piece | Source | Vendored into this repo? |
| --- | --- | --- |
| `oh-my-live2d@0.19.3` (MIT) | jsDelivr, pinned URL in `assets/pet.js` | no |
| Cubism 5 core (proprietary, redistributable) | inside the `oh-my-live2d` bundle above | no |
| Mao model + textures + motions + expressions | `Live2D/CubismWebSamples@5-r.6`, referenced by URL | no |

`assets/models/` and `lib/vrm/` from the earlier 3D prototype were removed. Nothing
third-party is committed here, so the repository redistributes neither the Cubism core nor
any model data — both are fetched at runtime from their canonical publishers.

## Rules that constrain the design

- **Only official sample characters.** No Live2D model on the internet ships with a
  permissive licence; every "free" model file still carries Live2D's content terms. Mao is
  one of the eight samples Live2D publishes for developers
  (`Haru, Hiyori, Mao, Mark, Natori, Ren, Rice, Wanko`).
- **One fixed model.** The core free-licence publication-fee exemption does not cover an
  *Expandable Application*, i.e. a product whose users can pick from an indeterminate set of
  models. So the `SwitchModel` and `SwitchModelClothes` menu items are deliberately absent
  from the `menus.items` list in `pet.js`, and `models` holds exactly one entry. Adding a
  second character means re-reading the licence, not just appending to an array.
- **Required notice.** The homepage footer carries:
  > This content uses sample data owned and copyrighted by Live2D Inc.

  The widget's own `About` menu item repeats the attribution in the bubble.
- **Free of charge, small scale.** Mao is used under Live2D's free licence tier: this is a
  personal homepage with no revenue attached to the character. If the site ever sells
  anything tied to the companion, re-check the tier thresholds.
- `oh-my-live2d` is MIT. The older `live2d-widget` project was rejected because it is
  GPL-3.0, which sits badly next to Live2D's proprietary core.

## Model data provenance

Expression and parameter ids used in `pet.js` were read out of the published sample files,
not guessed:

- `Mao.model3.json` → `FileReferences.Expressions` lists `exp_01` … `exp_08`; each `.exp3.json`
  was diffed to map them onto `calm / happy / neutral / sparkle / sad / blush / surprised / angry`.
- `Mao.moc3` (879,680 bytes) confirms `ParamEyeLOpen`, `ParamEyeROpen`, `ParamO`, `ParamA`,
  `ParamE`, `ParamI`, `ParamU`, `ParamMouthDown`, `ParamCheek` exist, which is what the frame
  patches in `applyPatches()` write.
- The rig has no asymmetric-eye expression, so the wink in `pet face wink` is a one-frame
  `ParamEyeROpen = 0` override rather than a shipped expression.
