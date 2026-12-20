# Publish the simulator

This is a static PWA and does not need a build command.

## GitHub Pages

The included GitHub Actions workflow deploys the root app files when `main` is updated. Set **Settings → Pages → Build and deployment → Source** to **GitHub Actions** in the public GitHub repository.

## Cloudflare Pages Direct Upload

1. Sign in to a Cloudflare account (or create one) and open **Workers & Pages**.
2. Choose **Create application → Get started → Drag and drop your files**.
3. Name the project `yt-studio-simulator` (or another available name).
4. Upload the contents of this project's `dist/` folder and choose **Deploy site**.
5. Cloudflare will provide a public `*.pages.dev` URL to share.

To publish a later update, replace `dist/` with the latest app files and create a new deployment. Direct Upload's current dashboard flow and limits are documented at https://developers.cloudflare.com/pages/get-started/direct-upload/.

Dashboard edits are stored in each visitor's browser LocalStorage. They are not shared between visitors. The deployed site itself is public.
