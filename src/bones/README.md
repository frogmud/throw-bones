# BONES tokens

`tokens.ts` is a byte copy of `packages/tokens/src/index.ts` from the
NEVERDIEGUY26 monorepo (`@neverdieguy/tokens` 1.0.0, commit `1f838e2`), the
canonical values behind the BONES v2 Figma file. The package is not on npm
yet, so it is vendored; once it is published, delete this folder and import
`@neverdieguy/tokens` instead.

Do not edit `tokens.ts` here. To pick up a change, copy the file again.
Values the desk adds (the light colour layer) live in `src/theme.ts`, the way
the NDG apps keep theirs outside the package.

The `NDG Sans` and `NDG Mono` aliases have no font files in this repository,
so they fall through to the system faces the tokens name. `NDG Pixel` is in
`public/fonts/ndg/` and declared in `src/styles/fonts.css`.
