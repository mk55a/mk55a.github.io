---
title: "The game director"
date: 2026-12-29
summary: A system that watches how you play and sends whole attacks at you, so no two runs are the same.
project: voxel-circuit
draft: false
---

The game director decides which enemies come, how many, from where and when. It earns credits over time, spends them on attacks, and watches how you play while it does.

## Why I designed it this way

**I didn't want the game to be predictable.** If enemies come at fixed times, you learn the level by heart instead of getting better at the game.

**I wanted to design levels with the game's own rules.** I don't place enemies by hand. I decide how much pressure a stage has and what is allowed in it, and the director does the rest.

## How it works

The director doesn't think in enemies. It thinks in **situations**: things that should happen to the player, like *pressure from both sides*, *block space* or *bullet hell*. There are eight.

<figure style="max-width: 760px; margin-inline: auto"><img src="/media/voxel-circuit/director-situations.jpg" alt="Four moments in the game. Top: bullet hell, Gunners in a column firing green shots, from the right and from the left. Bottom left: pressure from both sides. Bottom right: a wave of Chasers." width="1600" height="900" loading="lazy" /><figcaption>Top: bullet hell, twice. Bottom: both sides, and Chasers.</figcaption></figure>

1. **Earn.** Credits come in every second. More pressure means more credits.
2. **Pick a situation.** Random but weighted, and rarely the last one again.
3. **Decide how strong.** The stage's pressure, some luck, and the credits it has.
4. **Fill it.** A situation asks for a job (chase, block or shoot), not for an enemy. The director picks enemies with that job, and their formations.
5. **Send the next one** when the last one is nearly cleared.

So the same situation looks different every time, and a new enemy joins the right ones by itself.

### When does the next attack come?

This decides the rhythm of the game. Too late is boring, and too early is a mess. The code is shortened from the real one:

```csharp
float mayBeLeft = Mathf.Lerp(handOver * pressure, 1f, 2f * walletFull - 1f);
return 1f - cleared <= mayBeLeft || age >= longestSeconds / pressure;
```

`handOver` is 0.45: the next attack comes when 45% of the last one is left. More pressure brings it sooner. So does a wallet that is more than half full, and with a full one there is no waiting at all. After 9 seconds it comes anyway.

### It watches the player

| What it sees | What it does |
|---|---|
| The height you use most | Sends more groups there, so you have to move |
| The side that has had less lately | Sends more there, so you are attacked from both |
| You destroy most of what it sends | Earns credits 1.5 times as fast |
| You lose a ship | Waits until you fly again |

It never goes easier on you because you are struggling. The game is about getting better by trying again.

### The parts

The director sees the rest of the game through four interfaces:

<figure style="max-width: 480px; margin-inline: auto"><img src="/media/voxel-circuit/director-parts.svg" alt="Class diagram. LevelManager creates SpawnDirector, which contains CreditWallet, GroupPlanner, LaneTracker, StreakMeter and SituationRunner. It sees the game through four interfaces: IPlayerWatch, IEnemySpawner, IEnemyCensus and IKillFeed." width="420" height="614" /></figure>

It never touches a Unity object. So a test can give it a fake spawner and check its decisions without starting the game. That also made the next tool possible.

## Designing a level

A level is a list of stages, and a stage is one file. These two run on the same code:

| | Hunt | Release |
|---|---|---|
| Length | 35 s | 18 s |
| Credits per second | 8 | 0.5 |
| Pressure, start to end | 1 to 1.4 | 1 |
| Most it can save | 60 | 8 |
| Most enemies alive | 120 | 10 |
| Situations | Chasers, both sides | None |

Easy, Experienced and Hard use the same stages. A mode only multiplies the numbers.

**The Level Plan window** shows what those numbers do before I play. It runs the real director 100 times per mode, with a stand-in player, and draws the *tension*: what all enemies alive cost together. Then I play, and it draws my run on top.

<figure style="max-width: 760px; margin-inline: auto"><img src="/media/voxel-circuit/director-plan-run.png" alt="Tension over waves 2 to 7. Three planned lines, Easy, Experienced and Hard, rise during the intense stages and fall in the releases. A white line, a real run, follows the same shape but mostly lower, and stops in wave 6." width="810" height="258" loading="lazy" /><figcaption>Waves 2 to 7. Green, blue and red: the plan for Easy, Experienced and Hard. White: my run on Experienced.</figcaption></figure>

The shape is right: it builds up, lets go, and builds up again. My line is mostly lower. The stand-in never loses a ship, and I do. It also showed me something I'd have missed: the release in wave 5 was still full of enemies, and more tense than the fight after it.

## What went wrong

**The director was rich and did nothing.** Its credits stood at the maximum while Peak, the hardest stage, was much emptier than planned.

<figure style="max-width: 760px; margin-inline: auto"><img src="/media/voxel-circuit/director-wallet-before.png" alt="Before: the orange credits line is flat at the maximum for long stretches, and few enemies are alive." width="926" height="231" loading="lazy" /><figcaption>Before. The flat orange lines are credits nobody spends.</figcaption></figure>

There were two reasons. When I cleared the screen fast, it still waited its turn. And at the end of Peak it stopped buying until every enemy was gone (the grey parts). Now a full wallet hurries it, as in the code above, and Peak simply ends on time.

<figure style="max-width: 760px; margin-inline: auto"><img src="/media/voxel-circuit/director-wallet-after.png" alt="After: the orange credits line goes up and down all the time and touches the maximum only for moments." width="1169" height="230" loading="lazy" /><figcaption>After. It keeps spending, and more enemies are alive (blue).</figcaption></figure>

In these two runs, the credits were at the maximum for about 36% of the time before, and about 1% after.

**Enemies came from too far away**, mostly from one side, and I had to chase them. Now the director works out the edge of the screen, and the side that has had less gets most of the next groups.

## How I got here

This is the sixth design. The first five:

- **Buy groups with points.** It measured what was bought, not what the player faces.
- **Keep the danger on screen at a target.** Two groups with the same cost can feel completely different.
- **Score each group by formation and place.** Too many numbers to tune without playtests.
- **Script every group by hand.** I built a level with it. It was too much to set up, and predictable.
- **Earn credits, buy one group at a time.** The pressure went up and down, and the groups had nothing to do with each other.

The AI assistant I work with (Claude) proposed the first three and wrote the code. I set the requirements and made the choices. Situations were my idea.

**What it can't do yet:** it has no memory of the story. It picks each attack by chance, so nothing builds up on purpose. That is for the next version.

**Read more:** [all 45 decisions](https://github.com/mk55a/VoxelCircuit/blob/master/Docs/CaseStudies/GameDirector/decision-log.md) · [SpawnDirector.cs](https://github.com/mk55a/VoxelCircuit/blob/master/Assets/Scripts/Core/Levels/Director/SpawnDirector.cs) · [SituationPlanner.cs](https://github.com/mk55a/VoxelCircuit/blob/master/Assets/Scripts/Core/Levels/Situations/SituationPlanner.cs) · [SituationRunner.cs](https://github.com/mk55a/VoxelCircuit/blob/master/Assets/Scripts/Core/Levels/Situations/SituationRunner.cs)
