---
title: "Shader of the bomb"
date: 2026-12-27
summary: From glowing blocks to plasma, and the four steps of maths that draw it.
project: voxel-circuit
draft: false
---

<div class="clips">
<figure><video data-src="/media/voxel-circuit/shockwave-old.mp4" poster="/media/voxel-circuit/shockwave-old.jpg" muted loop playsinline></video><figcaption>Before, 3× slower.</figcaption></figure>
<figure><video data-src="/media/voxel-circuit/shockwave-new.mp4" poster="/media/voxel-circuit/shockwave-new.jpg" muted loop playsinline></video><figcaption>Now, 6× slower.</figcaption></figure>
</div>

The bomb is the player's special move: a shockwave that sweeps round the whole arena. The old one was made of white blocks and flashed the whole screen. My rule is that **models are cubes, but effects are realistic**, so it had to change.

## The design

I compared four looks, built by the AI assistant I work with (Claude), and chose the plasma.

<figure style="max-width: 760px; margin-inline: auto"><img src="/media/voxel-circuit/shockwave-looks.jpg" alt="Four looks: A pressure wave with fog, B plasma front, C storm front with lightning, D blackout with the city lights off" width="1600" height="900" loading="lazy" /></figure>

Then I asked for a thicker edge. The AI read it as *too thick* and made it thinner, so it took one more round.

<figure style="max-width: 760px; margin-inline: auto"><img src="/media/voxel-circuit/shockwave-edge.jpg" alt="The edge in three versions: 0.16 metres, 0.07 metres and 0.3 metres wide" width="1200" height="360" loading="lazy" /><figcaption>The edge: 0.16 m, 0.07 m, and 0.3 m now.</figcaption></figure>

## How it works

A shader is a small program that picks the colour of every pixel. This one asks each pixel one question: **how many metres behind the front am I?** The code below is shortened from the real shader.

### 1. Measure the distance

The front is half an ellipse. Dividing by its depth and height turns it into a circle of radius 1, so `f` is 1 exactly on the front and smaller behind it. Dividing by the steepness (how fast `f` changes) turns that into metres.

```hlsl
float f = length(float2(x / depth, y / halfHeight));
float behind = (1.0 - f) / steepness;
```

<figure style="max-width: 760px; margin-inline: auto"><img src="/media/voxel-circuit/shockwave-step1.jpg" alt="The shape of the front, with lines one and two metres behind it" width="960" height="600" loading="lazy" /><figcaption>The front, with a line at 1 m and 2 m behind it.</figcaption></figure>

### 2. Draw the edge

A bell curve: brightest at 0 m, and fading quickly on both sides.

```hlsl
float across = behind / edgeWidth;
float edge = exp(-across * across);
```

<figure style="max-width: 760px; margin-inline: auto"><img src="/media/voxel-circuit/shockwave-step2.jpg" alt="Only the glowing edge" width="960" height="600" loading="lazy" /></figure>

### 3. Tear the gas

Noise is a smooth random pattern. Bending one noise with another gives swirls. The older the gas, the higher the noise has to be to stay visible, so it tears into threads.

```hlsl
float2 p = air + swirl * 1.6;
float threads = GasTurbulence(p);
float gas = smoothstep(0.38 + 0.26 * age, 0.64 + 0.22 * age, threads);
```

`air` is measured from where the wave started, not from the front. So the gas hangs still and the front runs through it.

<figure style="max-width: 760px; margin-inline: auto"><img src="/media/voxel-circuit/shockwave-step3.jpg" alt="Only the torn threads of gas, without colour" width="960" height="600" loading="lazy" /></figure>

### 4. Cool it down

Close to the front it is hot and cyan. Further back it cools to deep blue.

```hlsl
float heat = 1.0 - behind / hotLength;
color = lerp(coolBlue, hotCyan, heat) * gas + edgeColor * edge;
```

<figure style="max-width: 760px; margin-inline: auto"><img src="/media/voxel-circuit/shockwave-step4.jpg" alt="All steps together: a glowing edge with cyan gas that cools to blue" width="960" height="600" loading="lazy" /></figure>

The game uses the same ellipse to decide which enemies are hit, so **what you see is what hits**.

## What went wrong

**Half the wave vanished** when its front left the screen. Unity skips objects outside the picture, and it only knew the size of the flat strip, not the shape the shader makes of it. Now the game tells Unity the real size.

**The shape changed near the borders.** I wanted the ship in the centre and the same **( )** everywhere:

<figure style="max-width: 760px; margin-inline: auto"><video data-src="/media/voxel-circuit/shockwave-heights.mp4" poster="/media/voxel-circuit/shockwave-heights.jpg" muted loop playsinline></video><figcaption>Fired at the top, in the middle and at the bottom, 6× slower.</figcaption></figure>

**Cost:** 0.05 to 0.25 ms per frame, 0.8 at worst. At 120 FPS a frame has 8.3 ms. Measured in the editor, not yet in a build, and without the screen copy that bending the light needs.

**Code:** [Shockwave.shader](https://github.com/mk55a/VoxelCircuit/blob/master/Assets/Art/Shaders/Shockwave.shader) · [ShockwaveCommon.hlsl](https://github.com/mk55a/VoxelCircuit/blob/master/Assets/Art/Shaders/ShockwaveCommon.hlsl) · [the full log](https://github.com/mk55a/VoxelCircuit/blob/master/Docs/DevLog/16-shockwave/log.md)
