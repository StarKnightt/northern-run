# Northern Run progress

End state (the goal is met only when ALL are true):
- Runs from `npm run dev`, 60 fps on an RTX 4060 at 1080p, no console errors.
- `npm run build` makes a `dist/` that works when hosted on GitHub Pages under a sub-path (relative asset paths). No server needed.
- The game starts straight into the run with the team already moving (a short title over gameplay is fine, no menu screen first).
- Controls: A/D or arrows steer the lead dogs, W to call the team faster, S to drag the brake, R to restart. Clipping a tree or taking a turn too fast tips the sled over (musher tumbles, snow puff), then restart from the last checkpoint. A clean run takes skill but is fair.
- THE DOGS ARE THE MOST IMPORTANT PART. Six huskies in pairs on a gangline, the lead pair out front. They must run like real sled dogs: a proper loping gallop with the legs reaching and folding, backs flexing, heads bobbing, tails up, ears moving, paws kicking up snow, breath steaming in the cold. Harness lines pull taut and slacken with the gait. Study real videos and photos of sled dogs running and match the gait frame by frame. No stiff, sliding or robot legs.
- The musher stands on the runners in a fur-trimmed parka with a headlamp, leaning into turns. The wooden sled has a basket, a bag, runners that hiss and spray snow.
- The night looks real: a bright green aurora with pink lower edges, moving slowly in curtains and ripples, faintly lighting the snow and reflecting on the frozen lake ice; a sky full of stars; snow-loaded spruce trees; drifting snow and fine ice crystals catching the headlamp beam in the haze; deep blue shadows. The cabin windows glow warm orange at the finish.
- The route is one continuous trail, 60-90 s for a good driver: forest edge -> open tundra under the full aurora -> frozen lake crossing -> cabin finish, with a run timer and best time.
- Audio (synthesized in code): runners hissing on snow, paws, dog panting, the musher calling "hike!", wind, a howl from the team at the finish.
- Cameras: a chase camera behind and above the team, plus C for a handlebar camera mounted on the sled looking over the dogs (it should feel like a real action-camera mount: slight wide lens, a little vibration).
- A 45-60 s cinematic recording at 1080p60 in `media/`, played by a bot driving a clean run. Frame 0 is already a strong shot: the whole team running toward camera or across frame under the full aurora, no black start, no menu. Mix the chase and handlebar cameras. Rendered at 2x supersample, encoded at 40-50 Mbps.


Stop the visual loop at zero MAJOR issues or after five rounds, whichever comes first. Only render the film once F:\snow-run\GO.txt exists. No push.

## Reference pass

Collected and credited stills and motion frames. See refs/ for targets.

## Round 1

The bot drove 548 m in 66.85 s without a fall. Chromium used the RTX 4060. Six screenshots and the stride strip are in checks/round-1/. The independent image-only critic reported 7 MAJOR issues.

1. Bead eyes, jaw, tooth and visible joins, overlapping dogs.
2. Angular hocks, ball paws, excessive reach and synchronized strides.
3. Scratchy fur, stiff tails and hovering harness.
4. Floating team and sled, particles instead of tracks and spray.
5. Rigid musher, spherical hood and shiny bag.
6. Repeated, flat spruces and black grass spikes.
7. Striped aurora with a scalloped outline.

Also vary the cabin, ice, lamp and line tension. Next pass addresses all seven. HUD, sound, verification and gated capture still pending.

## Round 2

Saved the same six views and 12-frame gait strip in checks/round-2/. Improved color and light, added contact shadows, varied the snow cover and spruces, smoothed joints and changed timing, harness and jaw. The independent critic found 5 MAJOR issues remaining.

1. Visible neck, shoulder, hip and jaw joins and overlapping silhouettes.
2. Straight reach, angular hock and crowded recovery.
3. Speckled backlighting and harness clipping.
4. Rigid coat, beaded fur trim and barrel-like bag.
5. Repeated branch cards and flat bands of snow.

Next change the construction of these parts. Ice depth, lamp falloff, cabin wear and trace variation also need attention.

## Round 3

Three rounds completed. In checks/round-3/ the continuous dog torso, softer coat shader, dynamic harness and 3D foreground branches brought the count to 4 MAJOR issues.

1. Overlapping dogs, hard neck transition and rigid mouths.
2. Wide shoulder, square hock, loose paws and crowded gathering.
3. Cylindrical jacket, hood and bag detail.
4. Corrugated snow on close spruce.

Improve the joints, texture and silhouettes, then rerun the six fixed cameras. Two critique rounds remain. The synth is in src/systems/sound.js.

## Round 4

checks/round-4/ contains the six views and gait strip. A continuous surface now includes the head and feet. The lead pair are visibly separated and the trees, parka, cargo, traces and windows have been rebuilt. The critic reported 3 MAJOR issues.

1. Eye and muzzle shape, neck, tapered tail and uniform coat texture.
2. Rectangular notch at the thigh, angular hock, club paws, compressed recovery and similar lead poses.
3. Musher stance, rounded joints, smooth fabric and plastic cargo hardware.

Minor issues remain in nearby foliage, lake cracks and tracks, auroral rays and window variation. One round remains. Keyboard simulation completed in 87.67 seconds. Opening trail assistance increased the time before a hands-off fall from 1.37 seconds to 8.15 seconds. Dev build runs and the film has not been rendered.
