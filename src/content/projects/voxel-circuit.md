---
title: Voxel Circuit
tagline: An arena shooter on a wrap-around cylinder, where everything breaks back into cubes.
order: 1
status: In progress
progress: 50
engine: Unity 6 · URP · C#
platforms: [Windows]
tags: [Gameplay systems, Custom tools, Shaders, Game AI, Testing]
highlights:
  - Cylinder maths drive movement, steering, spawning and collision across the seam
  - A credit-based spawn director, with an editor timeline to debug its decisions
  - Voxel destruction, toon shading and a procedurally generated city
cover: /media/voxel-circuit/gameplay-2026-12.jpg
coverAlt: The player’s ship sets off a plasma shockwave against a swarm of Chasers above a voxel city
video: /media/voxel-circuit/gameplay-2026-12.mp4
clip: /media/voxel-circuit/gameplay-2026-12-small.mp4
links:
  - { label: Source on GitHub, url: 'https://github.com/mk55a/VoxelCircuit', kind: source }
  - { label: Windows build, url: 'https://github.com/mk55a/VoxelCircuit/releases', kind: play, locked: true } # remove `locked` to open it again
---

A side-view arena shooter on a wrap-around cylinder, made in Unity 6 (URP, C#). Ships and enemies are built from cubes, and they break back into cubes when destroyed. It is an open, in-progress project: I push each feature as I finish it, so the commit history shows how it grows.

## Why I'm making it

Arcade arena shooters like Resogun have a skill you build up over repeated plays. You can't predict exactly how enemies will move, but you can feel the intensity building. I set out to recreate that core, not the game: a mechanic you get better at through practice, with a real sense of reward when you do.

Getting there meant building my own tools for tuning movement, attacks, animation, VFX and the environment, from bare bones up.

## How it grew

<div class="clips">
<figure><video data-src="/media/voxel-circuit/progress-1-greybox.mp4" poster="/media/voxel-circuit/progress-1-greybox.jpg" muted loop playsinline></video><figcaption>1. Greybox: ship controller, wrap-around world, side-on camera, first enemies.</figcaption></figure>
<figure><video data-src="/media/voxel-circuit/progress-2-voxel-destruction.mp4" poster="/media/voxel-circuit/progress-2-voxel-destruction.jpg" muted loop playsinline></video><figcaption>2. The Kestrel, a 25-Chaser wave formation and voxel destruction.</figcaption></figure>
<figure><video data-src="/media/voxel-circuit/progress-5-shockwave.mp4" poster="/media/voxel-circuit/progress-5-shockwave.jpg" muted loop playsinline></video><figcaption>3. The look: city, glass arena, toon shading, and the shockwave special move.</figcaption></figure>
<figure><video data-src="/media/voxel-circuit/player-death.mp4" poster="/media/voxel-circuit/player-death.jpg" muted loop playsinline></video><figcaption>4. Player death: slow-mo fireball, a burst that clears nearby enemies, respawn, game over.</figcaption></figure>
</div>

## The cylinder

Every object is stored as an **angle and a height** on the cylinder, not as a world position. Wrap-around needs no teleporting at the edges, and shortest-angle maths handles steering, spawning and collision across the seam.

**Devlog:** [Cylinder maths: a world with no edges](/games/devlog/cylinder-maths/)

## Movement and feel

- The ship controller runs in a fixed timestep: thrust, drag, extra thrust when reversing, a boost with a cooldown and a gradual return to normal speed, and a short turn-around instead of an instant flip.
- The ship banks into turns, the camera leads in the direction of travel, and the field of view widens while boosting.
- The shockwave is a ring that grows from the ship and sweeps around the whole cylinder, clearing everything it passes.
- Ship, weapon, enemy and effect settings are ScriptableObject assets, so tuning happens in the Inspector.

**Devlog:** [Shader of the bomb](/games/devlog/shader-of-the-bomb/), on how the shockwave is drawn

## Enemies and the spawn director

| Enemy | Behaviour |
|---|---|
| Drifter | Slow, flies in a straight line |
| Chaser | Steers toward the player with a limited turn rate, so it can be dodged |
| Bomber | A floating mine that blows up when you get too close |

Enemies arrive in formations (lines, columns, grids, wave queues) that move as a group and break into individual AI near the player.

A **spawn director** decides what comes next. It earns credits over time and spends them on groups of enemies, so every run plays differently. Each level is a list of stages, and each stage sets the pressure, how enemies arrive and from where.

**Devlog:** [The game director](/games/devlog/game-director/)

## Tools

Because the director makes its own decisions, tuning a level means seeing *why* it does what it does. The **Level Debugger** shows a run as a timeline: credits saved, the price of the group it is saving for, enemies alive against the limit, and every group it sent, with actions to jump to a stage, give credits or spawn a group on the spot.

<figure><img src="/media/voxel-circuit/level-debugger.png" width="997" height="870" alt="Level Debugger: the director timeline during a run" loading="lazy" /><figcaption>The Level Debugger, an editor window built for tuning the spawn director.</figcaption></figure>

The city wraps all the way around the arena, so it is seen from every angle. Rather than placing hundreds of buildings by hand, a **City Generator** stacks pieces from a small voxel kit (made with a Python script) into buildings, laid out along grid streets or in noise clusters. A seed makes a layout repeatable, so I can try many skylines and keep the best.

<figure><img src="/media/voxel-circuit/city-generator.png" width="1006" height="564" alt="City Generator settings in the Unity Inspector" loading="lazy" /><figcaption>The City Generator in the Inspector.</figcaption></figure>

## Architecture

- `Game.Core` holds gameplay maths and state with no MonoBehaviours, so it is unit tested directly (200+ tests). `Game.Runtime` holds Unity components; `Game.Editor` holds tools.
- Anything destructible implements `IDestructible`. Debris and pulses listen to its event separately, so a new effect or destructible needs no changes elsewhere.
- Bullets, enemies, debris and pulses are pooled or share particle systems, so a kill creates no new GameObjects.
- Ships are authored as voxel grids and exported as a merged mesh with hidden faces removed, palette textures, an editable `.vox` file and the per-cube data the debris uses.

<figure><video data-src="/media/voxel-circuit/menu-dial.mp4" poster="/media/voxel-circuit/menu-dial.jpg" width="1080" height="608" muted loop playsinline></video><figcaption>Main menu: the words sit on a dial made in UI Toolkit, around a tunnel of cubes in real 3D. The whole tunnel is one mesh, moved by a shader. Starting a level dives into it, which hides the loading.</figcaption></figure>
