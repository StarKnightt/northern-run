Before you start: install the skill this prompt uses with `npx -y skills add StarKnightt/world-taste -y`, then read its SKILL.md and follow it.

﻿# Northern Run — goal

Build a photoreal, playable browser game in three.js: you drive a husky dog sled across a frozen wilderness at night under a living aurora, from the edge of a spruce forest, over a frozen lake, to a small log cabin with warm lit windows.

The folder `_old-snowboard/` is an abandoned earlier project. Ignore it completely; do not read or reuse it. `node_modules/` and `package.json` may be reused (rename the package to northern-run).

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

Method:
1. Use the world-taste skill. Download real reference photos (sled dog teams running, husky gait close-ups, mushers on sleds, aurora over snowy forest and frozen lakes, log cabins in snow at night) into `refs/` before building, 15-20 photos with a credits file. Also find real reference videos of sled dogs running and note the gait timing in `refs/GAIT.md`.
2. Keep the scope to this one run. Spend effort on the dogs, the aurora and the light, not on more content.
3. After each major pass, take screenshots from 6 fixed viewpoints into `checks/round-N/`, including a close side view of the running dogs mid-stride.
4. Critic: a separate sub-agent compares each screenshot against the reference photos and lists what reads fake, as MAJOR or minor. Fake-looking dogs or dog legs are always MAJOR. It never edits code.
5. Fix every MAJOR, then repeat. Stop when the critic finds 0 MAJOR issues or after 5 rounds, whichever comes first.
6. Write README.md (with credits for any CC0 textures or photos used) and PROMPT.md (this goal, verbatim). Commit with the repo's existing git config; never change the commit author. Do not push.

Write progress to PROGRESS.md after each round so the work can resume if the PC shuts down.

## Render gate
Do NOT render the final film until the file `F:\snow-run\GO.txt` exists. Check for it every 2 minutes once everything else is done. Screenshots and checks are fine meanwhile.
