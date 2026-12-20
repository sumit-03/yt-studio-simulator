# YouTube Studio Simulator

An unofficial, static YouTube Studio dashboard simulator. It runs entirely in the browser, uses LocalStorage for visitor edits, and does not connect to YouTube or send dashboard data to a server.

## Run locally

From the repository root, run:

```sh
python3 -m http.server 8000
```

Then open <http://localhost:8000>. The local web server allows the PWA service worker to run.

## Edit demo content

Open the editor with the avatar button or `Ctrl+Shift+E` (`Cmd+Shift+E` on macOS). The editor supports JSON import and export, and saves changes in the current browser.

## GitHub Pages

The included GitHub Actions workflow publishes the static app when `main` is updated. In the repository settings, open **Pages** and set **Build and deployment → Source** to **GitHub Actions**. After the workflow finishes, GitHub lists the public site URL in the Pages settings and deployment environment.

The repository and deployed website are public. Each visitor's dashboard edits stay in that visitor's browser.

## License

No license is included. All rights are reserved unless the owner adds a license.
