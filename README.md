Experiment and implementation of the board game Cosmic Encounter.
Built with React and Vite.

See [Architecture](ARCHITECTURE.md) for the application design and
[Документация](docs/) for Russian-language project documentation.

## Local development

Use Node.js 24 LTS, version 24.22.3 or later within the 24.x release line.

```sh
nvm use
npm ci
npm run dev
```

Keep the existing `NEXT_PUBLIC_*` Firebase settings in `.env.local`. Vite exposes
these settings to the browser.

Run `npm run build` to generate the static site in `dist/` and `npm start` to
preview it locally. Deploy `dist/` to a static host.
