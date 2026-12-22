---
title: Trap the Cat
tagline: A hex-grid puzzle with a cat that plans its escape, and a solver that proves every level can be won.
order: 2
status: Released
engine: Unity 2022.3 · C#
platforms: [Web, Playable ad]
tags: [Game AI, Algorithms, Level editor, Playable ads, Architecture]
highlights:
  - The hardest cat uses max-flow to know how many blocks it would take to trap it
  - Level editor won't save a level until its solver proves it winnable
  - Shipped as a 1.6 MB single-file playable ad via Unity Playworks
cover: /media/trap-the-cat/cover.jpg
coverAlt: The cat on a hexagon board, surrounded by blocked tiles
video: /media/trap-the-cat/CatTrappedLoopGif.mp4
links:
  - { label: Play on itch.io, url: 'https://mk55a.itch.io/trap-the-cat', kind: play }
  - { label: Source on GitHub, url: 'https://github.com/mk55a/TrapTheCat', kind: source }
playable:
  url: 'https://assets.lunalabs.io/uploads/apps/build/20029179/ff604628bde0e9d60c13f4f039dce50a/031a69f9aea72bcaa723bb616c51e2b0.html'
  label: Playable ad
  orientation: portrait
---

Click an empty tile to block it; after each move the cat steps one tile towards the edge. Surround it before it escapes. Simple rules, but the cat is not simple: three difficulty levels each use a different strategy, and the level editor proves every level can be beaten before it can be saved.

<div class="clips">
<figure><video data-src="/media/trap-the-cat/CatTrappedLoopGif.mp4" poster="/media/trap-the-cat/cover.jpg" muted loop playsinline></video><figcaption>Trap the cat…</figcaption></figure>
<figure><video data-src="/media/trap-the-cat/CatEscapedLoopGif.mp4" poster="/media/trap-the-cat/CatEscapedLoopGif.jpg" muted loop playsinline></video><figcaption>…or watch it escape.</figcaption></figure>
</div>

## Cat AI

Every strategy works on a hex graph where any tile with fewer than six neighbours is an exit.

| Difficulty | Strategy | How it decides |
|---|---|---|
| Easy | Nearest exit | Picks the closest reachable exit with BFS and commits to it, switching only if it gets blocked or another becomes clearly closer. |
| Normal | Cautious | Commits to an exit while it is free. Once the player could trap it with 2 more blocks, it switches to the move that keeps the most escape routes open. |
| Hard | Escape race | Works out which tiles it can still escape from even though the player blocks one tile per turn, and takes the fastest such route. |

**"How many blocks to trap me?" is a max-flow problem.** Each tile is split into an in node and an out node with capacity 1, which turns "the fewest tiles separating the cat from every exit" (a minimum vertex cut) into max-flow. Routes that share no tiles are counted with BFS augmenting paths (Edmonds–Karp), stopping early once the count it cares about is reached.

## A solver inside the level editor

The editor won't save a level unless it can be beaten. The solver searches for a winning sequence of player moves against the *actual* cat AI for that level's difficulty:

- **Iterative deepening:** tries to win in 1 move, then 2, up to 8, so the first solution is the shortest.
- **Move ordering:** candidate blocks are ranked by how close they sit to the cat's shortest escape paths; only the top 10 are tried.
- **Zobrist hashing:** each position gets a 64-bit key, so positions already proven unwinnable at a depth are skipped.
- **Budgets:** it stops after 400,000 nodes or 4 seconds and reports "inconclusive" rather than freezing the editor.

The result doubles as a difficulty measure, for example: *"Winnable in 4 moves; 3 of 10 opening blocks work."* The same editor can generate random levels and keep only those the solver proves winnable.

<div class="clips">
<figure><video data-src="/media/trap-the-cat/RandomLevelGenerationGif.mp4" poster="/media/trap-the-cat/RandomLevelGenerationGif.jpg" muted loop playsinline></video><figcaption>Random level generation, validated by the solver.</figcaption></figure>
<figure><video data-src="/media/trap-the-cat/LevelEditorShapeGif.mp4" poster="/media/trap-the-cat/LevelEditorShapeGif.jpg" muted loop playsinline></video><figcaption>Square, rectangle, hexagon and circle boards, saved as versioned JSON.</figcaption></figure>
</div>

## Architecture

The project is split into layers, and each only depends on the ones below it, so the game rules never know about sprites, scenes or UI.

| Layer | What it does |
|---|---|
| Core (plain C#) | Board, cat AI, sessions, level validation and solving. No MonoBehaviours. |
| Presentation | Draws the board and animates the cat, listening to Core for changes. |
| Services | Save data behind `ISaveService`, level catalog, progression. |
| UI | Screens and a navigator that shows one at a time. |
| Flow | `GameManager`, the composition root: builds services and wires everything up. No singletons. |

- **Strategy pattern for difficulty:** each difficulty's logic lives in one class.
- **Data-driven content:** board shapes are ScriptableObjects, so a new shape is one small class and an asset.
- **An allocation-light board for search:** the AI and solver run thousands of times per validation, so they use a flat-array copy of the board with neighbour lists precomputed once.

## Playable ad

Exported with Unity Playworks as a single 1.6 MB HTML file, in portrait and landscape. You can play it on this page.
