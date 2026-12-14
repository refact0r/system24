# system24 for discord phoenix

system24 for [sunbird](https://github.com/sunbird-tools/sunbird), the client mod for discord phoenix (discord's native desktop client). phoenix has no css, so this is a separate, standalone file written in sunbird's theme syntax, not built from `src/` and not layered on midnight.

this is the working version for sunbird 0.8.2 and discord 2.0.100825. it has been checked on macos (apple silicon) only.

## install

1. in sunbird's themes tab, import this link:
   `https://raw.githubusercontent.com/refact0r/system24/main/phoenix/system24.theme.css`
2. for the fonts, copy the `.ttf` files in [`fonts`](fonts) into a `fonts` folder inside sunbird's themes folder ("open folder" in the themes tab), then restart discord. without them the theme uses discord's own font.

the colors and the panel labels can be changed from the gear on the theme's card.

there are no automatic updates. to update, import the link again.

dm mono is licensed under the sil open font license ([`fonts/OFL-DMMono.txt`](fonts/OFL-DMMono.txt)).
