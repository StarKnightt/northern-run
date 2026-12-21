# world-check report

- URL: http://127.0.0.1:64716/northern-run/?hud=0
- Renderer: ANGLE (NVIDIA, NVIDIA GeForce RTX 4060 (0x00002808) Direct3D11 vs_5_0 ps_5_0, D3D11)
- FPS: 95 (p95 frame 15 ms)
- Cameras: hero, chase, handle, lake, cabin, motion
- References: 32

## Must fix
- Nothing.

## Look at these
- [hero] Darker than the references (0.362 vs 0.545).
- [hero] Flatter than the references (contrast 0.13 vs 0.184).
- [chase] 15.17% of pixels are near black. Shadows are crushed (check black trunks, missing fill light).
- [chase] Darker than the references (0.203 vs 0.545).
- [chase] More saturated than the references (0.635 vs 0.325).
- [handle] Darker than the references (0.366 vs 0.545).
- [lake] Darker than the references (0.317 vs 0.545).
- [lake] Flatter than the references (contrast 0.117 vs 0.184).
- [lake] More saturated than the references (0.54 vs 0.325).
- [cabin] Darker than the references (0.258 vs 0.545).
- [cabin] More saturated than the references (0.575 vs 0.325).
- [motion] Darker than the references (0.324 vs 0.545).
- [motion] Flatter than the references (contrast 0.114 vs 0.184).

## Next

Open contact-sheet.png. Put each shot next to the closest reference and go through the slop list in SKILL.md.
Write down every difference you can name (light direction, shadow color, fog density, grass color, scale), fix the biggest one, and run world-check again.
The numbers above catch broken renders. Your eyes catch slop. Use both.
