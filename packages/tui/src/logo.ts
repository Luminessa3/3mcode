// "3mcode" in the same hollow block style as the original wordmark. The renderer draws `_` as a shadowed
// space, `^` as a shadowed upper half block, `~` as a shadow-only upper half block and `,` as a shadowed lower
// half block, so every glyph is an outline: thick left stroke (█), thin top and bottom (▀▀▀), hollow middle.
// The `▄` above the last stroke of the "d" is its ascender; without it the hollow "d" reads as another "o".
export const logo = {
  left: ["          ", "▀▀▀▀ █▀,▀█", " ▀▀█ █_█_█", "▀▀▀▀ ▀ ▀ ▀"],
  right: ["             ▄     ", "█▀▀▀ █▀▀█ █▀▀█ █▀▀█", "█___ █__█ █__█ █^^^", "▀▀▀▀ ▀▀▀▀ ▀▀▀▀ ▀▀▀▀"],
}

export const go = {
  left: ["    ", "█▀▀▀", "█_^█", "▀▀▀▀"],
  right: ["    ", "█▀▀█", "█__█", "▀▀▀▀"],
}
