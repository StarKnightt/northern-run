![A team of six huskies crossing the tundra under the aurora](checks/round-5/hero.jpg)

# Northern Run

Drive a six-dog team along a 548-metre trail through spruce, tundra and lake ice to a lit cabin.

## Play

Use Node.js 22.19 or compatible and run `npm ci` followed by `npm run dev`. Open the local Vite URL in a WebGL 2 browser. The team starts running immediately. The first key press or tap unlocks the synthesized audio.

| Input | Action |
| --- | --- |
| A / D or ← / → | Steer the lead pair. Tap to make small corrections. |
| W or ↑ | Call “hike” and accelerate. |
| S or ↓ | Drag the brake. Slow before a sharp turn. |
| C | Switch between chase and handlebar views. |
| R | Restart from the beginning. |
| M | Toggle sound. |

The sled follows the line taken by the lead dogs. Follow the paired runner tracks and ease off when the turn warning appears. Trees and sustained high-speed turns can tip the sled. A fall costs time and the team restarts at the previous checkpoint. The timer continues through recovery. Best time is stored in the browser for the current origin. Touch controls appear on coarse-pointer devices.

## Static hosting

Run `npm run build`. Publish just the contents of `dist/` to a static host such as GitHub Pages. Vite uses relative paths. The game needs no backend or remote assets. Run `npm run preview` to play the build locally.

## Verification

- `npm test` exercises the bot, digital steering, collisions and recovery, restart, speed changes and sound generation.
- Install the Playwright Chromium browser with `npx playwright install chromium` if needed. With a current build, run `node tools/verify.mjs` for the browser drive under `/northern-run/`.
- With Vite running at port 5173, `npm run check -- work` saves six development stills under `.world-check/work/`. `node tools/benchmark.mjs` measures the live views at 1920 × 1080. The capture tools target Windows Chromium with D3D11.
- `?hud=0` hides the interface. `?bot` enables automatic driving. `?cam=hero&hud=0` opens the tracking shot. Other named views are `chase`, `handle`, `lake`, `motion` and `cabin`.

The [1080p hardware check](checks/round-5/report.md) recorded 95 FPS and a 15 ms 95th-percentile frame on an RTX 4060. The bot completed the trail in 66.84 seconds and simulated keyboard pulses took 87.67 seconds. The [contact sheet](checks/round-5/contact-sheet.png), [side view](checks/round-5/motion.jpg) and [stride sequence](checks/round-5/stride.jpg) document the fifth pass.

| Tundra tracking shot | Team reference |
| --- | --- |
| ![Game shot](checks/round-5/hero.jpg) | ![Frauenwald dog team photographed by Rainer Lippert and edited by Ritchyblack, CC0](refs/motion/01-frauenwald-hundeschlittenrennen-6.jpg) |

The visual review reached its five-round limit with three major issues. The dogs' faces, coats and harness transitions still look synthetic up close. Paw shape and foreleg recovery need refinement, and the rider remains stiff. The [round log](PROGRESS.md) records the remaining differences.

## Recording

The renderer requires `F:\snow-run\GO.txt`. After building, `npm run film -- --check` validates the bot and edit timeline without rendering. `npm run film -- --wait` checks the gate every two minutes. `npm run film` checks once and exits if the file is absent.

The 56-second edit opens with six seconds on the handlebar camera, looking over the basket at the team running through spruce beneath the aurora. The chase, lake and cabin cameras stay behind the musher. The renderer draws at 3840 × 2160, downsamples to 1920 × 1080 and targets 60 FPS, H.264 at 45 Mbps and AAC sound. After verification the MP4 goes in `media/`, outside the static build and Git history.

## Credits

The game generates its own dog surfaces, fur, animated tack, sled, rider, landscape, sky, trees, cabin, materials and sound. The “hike” call uses a formant synthesizer. There are no sampled recordings. Wind, runners, breath and paws start with player input. A chorus of howls plays at the finish.

The project uses Three.js, Vite, Playwright, the packaged FFmpeg executable and the world-taste workflow. The seeded noise helpers and browser hook come from the world-taste kit by Prasenjit Nayak. See [kit license](src/core/LICENSE).

The [photo and film-frame credits](refs/CREDITS.md) cover 20 Commons photographs and 12 consecutive frames. These include Rainer Lippert and Ritchyblack's CC0 racing photo, Vincent Guth's CC0 Lapland aurora and Lisa Hupp's public-domain Kenai cabin photograph for USFWS. See [gait notes](refs/GAIT.md) for the videos, the instrumented sled-dog study and the timing assumptions. Reference materials and review images stay outside the game build.
