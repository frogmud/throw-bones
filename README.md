# throw bones

The design desk from [kev.studio](https://kev.studio), cut out to stand on its own.

The page is one sentence with one blank: "Can you make me a logo for ___?" Fill the blank and press Design. Claude sketches a brand, and BONES, Kevin Grzejka's design system, draws it.

## What a sketch is

One call to Claude returns the whole sketch as JSON: a name, a mark, the idea behind it, how BONES is set for this brand, the four applications it suggests, and the words every application needs. The page streams the steps as Claude writes them.

Claude never writes fonts, sizes, or CSS. It chooses the idea, draws the mark as a small SVG, and picks from settings BONES already has (ground, corners, display face, weight, button). The page does the rest.

A finished sketch waits in the list as its name and one sentence. View opens its deck in a new tab: the logo in black, in white, and in colour on its grid, then the idea, then the four applications. There are fifteen applications in all (website, motion graphic, billboard, station poster, building sign, wayfinding, water tower, livery, t-shirt, hat, tote bag, pins, stickers, work badge, visual identity). Each one in the sentence can be traded for another, and a trade costs no second call.

## Run it

```bash
pnpm install
```

```bash
ANTHROPIC_API_KEY=... pnpm dev
```

The desk opens at `localhost:4003`. Without a key the page says the desk is away.

```bash
pnpm build
```

## Settings

- `ANTHROPIC_API_KEY`: required. Set it in the shell for `pnpm dev`, or on the Vercel project.
- `DESIGN_MODEL`: optional. The default is `claude-sonnet-5-5`.
- The function may run 120 seconds (`vercel.json`). It gives the API 30 seconds to connect, with one retry, and the whole sketch 105 seconds, then answers with an error line. The page gives up at 125 seconds.
- The limiter in `api/design.ts` is a brake, not a budget. Set a spend limit on the key's workspace in the Claude Console.

## Where things are

```
api/design.ts    The Vercel function: the prompt, the call, the stream of steps, the limiter
src/screens/     Home (the desk) and Sketch (a deck)
src/design/      spec.ts is the shape of a sketch. theme.ts turns its settings into BONES values.
                 slides.tsx lays out a deck. mocks.tsx sets the brand onto the blank photographs.
                 Devices.tsx is the website on a laptop and a phone. kit.ts builds the download.
                 jobs.ts holds the sketches. Blank.tsx is the sentence's autocomplete.
src/bones/       The BONES tokens, vendored
src/theme.ts     The MUI theme built from BONES, plus the light layer
public/assets/mocks/   The blank photographs
public/fonts/ndg/      NDG Pixel
```

The last twelve sketches are kept in the browser (localStorage), which is how a deck opens in another tab. A sketch that fails keeps its row and offers Try again.

## Type

The desk speaks in NDG Pixel, Kevin's own pixel face. It is the only font file here. It is drawn on a grid of 24 pixels to the em, so it stays sharp at multiples of 12px.

On kev.studio the BONES sans and mono are licensed faces. Their files are not in this repository, so `NDG Sans` and `NDG Mono` fall through to the system faces the tokens name. A sketched brand can still choose sans, mono, or pixel for its display face.

## Rights

- The BONES tokens in `src/bones` are MIT licensed. See `src/bones/LICENSE`.
- Everything else, including the NDG Pixel font and the mockup photographs, is © Kevin Grzejka. All rights reserved.
