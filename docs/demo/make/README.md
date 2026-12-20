# How the demo video is made

The 65-second demo (`../shop-builder-demo.mp4`, and the GIF in the main README) is built from **real screen recordings** of the site, not mock-ups. Everything used is free and open source.

1. **Record** (`rec.mjs`, `desk.mjs`, `phone.mjs`): Playwright drives Chrome through the real site. A laptop window (1440 x 900) picks a type, types a shop name, adds a product with photos, tries starter looks, switches Phone / Laptop, opens the dashboard and downloads the shop. A phone window (390 x 844) opens the downloaded watch shop, swipes photos, saves a favourite, adds to the cart and sends the WhatsApp order. Frames come from Chrome's screencast at 2x / 3x pixel density, so text stays sharp when the video zooms in. A drawn cursor (laptop) or finger dot (phone) shows each click. The WhatsApp link is stopped before it opens, and the exact message text is shown in the video.
2. **Cut** (`cut.py`): ffmpeg trims each recording and speeds up the slow parts (typing is shown at 2x to 4x).
3. **Compose** (`build_comp.py`, `comp.css`, `comp.js`): writes a [HyperFrames](https://hyperframes.heygen.com) composition (HTML + GSAP): captions on the left, the recording in a browser or phone frame, camera zooms on the part that changes, the order message as a chat bubble, and a strip of 5 other shop types.
4. **Render**: `npx hyperframes@0.10.54 render` makes the 1920 x 1080 MP4; ffmpeg makes the smaller MP4 and the 720 px GIF.

The scripts use the paths of the container they ran in (`/home/user/...`, system Chrome, `/opt/node-tools` for Playwright). Change those paths to run them on another computer.

All shops, products and names in the video are the made-up demo shops from the site.
