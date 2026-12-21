# Nulo Diff

Compare two texts or JSON documents side by side, with word-level highlights.

Inspired by [Diffchecker](https://www.diffchecker.com). Written from scratch as part of the Nulo family of small tools.

**Live demo:** [nulo-diff.vercel.app](https://nulo-diff.vercel.app)

## Screenshot

Not added yet. It will go here after the first deploy.

## Features

- Text and JSON modes; JSON is parsed, pretty-printed and can have its keys sorted so key order is not reported as a change
- Split and unified views with line numbers on both sides
- Word-level highlights inside changed lines
- Ignore whitespace and ignore case options
- Clear errors when a JSON input does not parse
- Swap and clear in one click; everything stays in your browser

## Run it locally

You need Node.js 20 or newer.

```bash
npm install
npm run dev
```

Then open http://localhost:3000.

To check a production build:

```bash
npm run build
npm start
```

## Deploy

It is a static Next.js app with no environment variables, so it deploys on a free Vercel account as it is: import the repository at vercel.com/new and keep the defaults.

## Built with

Next.js, TypeScript, Tailwind CSS and [jsdiff](https://github.com/kpdecker/jsdiff).

## Limits

- Very large inputs (tens of thousands of lines) will feel slow, since the diff runs on the main thread.
- No file upload or shareable link yet; paste the text in.

## Status

Working and usable. Small improvements are planned; issues and ideas are welcome.

## License

MIT. See [LICENSE](LICENSE).
