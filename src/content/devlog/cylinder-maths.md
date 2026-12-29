---
title: "Cylinder maths: a world with no edges"
date: 2026-12-27
summary: How Voxel Circuit stores every position as an angle and a height, and the one function that makes it work.
project: voxel-circuit
draft: false
---

The arena is a ring, 377 metres all the way round, and you can fly round it forever.

## How it works

### 1. A position is an angle and a height

Not a place in the 3D world. That is worked out only when it is needed:

```csharp
return new Vector3(radius * Mathf.Sin(angle), height, radius * Mathf.Cos(angle));
```

A ring has no end, so nothing ever has to be teleported from one side to the other.

### 2. Always take the short way

After 360° comes 0° again. That spot is the seam, and it breaks simple maths: from 350° to 10° looks like 340°, but it is only 20°.

<figure style="max-width: 480px; margin-inline: auto"><img src="/media/voxel-circuit/seam.svg" alt="The ring from above. Going from the ship at 350° to the enemy at 10° across the seam is 20°. The long way round is 340°." width="420" height="500" /></figure>

One function fixes it. If the way there is more than half a turn (`PI`), go the other way:

```csharp
float delta = WrapAngle(to - from);
if (delta > Mathf.PI) delta -= TwoPi;
```

Aiming, formations, enemy spacing, spawning and the shockwave all use it.

### 3. Check the whole path

A bullet can be in front of an enemy in one frame and behind it in the next. So the game finds the point on its path that is closest to the enemy, and checks that:

```csharp
float t = Mathf.Clamp01(Vector3.Dot(center - start, segment) / lengthSq);
return (start + segment * t - center).sqrMagnitude <= r * r;
```

## What went wrong

**"Off-screen" was hard to find.** Boosting widened the camera's view so much that almost the whole ring fitted inside it. The spawner found no hidden place nearby and put enemies about 95 metres away. I noticed because I had to chase them. The fix is in [the game director](/games/devlog/game-director/).

**Code:** [CylinderSpace.cs](https://github.com/mk55a/VoxelCircuit/blob/master/Assets/Scripts/Core/Cylinder/CylinderSpace.cs) · [Overlap.cs](https://github.com/mk55a/VoxelCircuit/blob/master/Assets/Scripts/Core/Cylinder/Overlap.cs) · [CylinderSpaceTests.cs](https://github.com/mk55a/VoxelCircuit/blob/master/Assets/Tests/EditMode/CylinderSpaceTests.cs)
