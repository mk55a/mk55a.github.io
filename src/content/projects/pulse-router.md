---
title: Pulse Router
tagline: Draw one glowing path, light every node, reach the exit. A 3D browser puzzle, plus playable ads under 1 MB.
order: 3
status: Released
engine: JavaScript · Three.js
platforms: [Web, Playable ad]
tags: [Three.js, Web games, Playable ads, MRAID, AI-assisted workflow]
highlights:
  - Draw a route, then send the pulse racing along it
  - Three playable-ad variants from one template, testing different hooks
  - 743 KB single HTML for every MRAID network, with no audio or image files
cover: /media/pulse-router/pulse.jpg
clip: /media/pulse-router/reel.mp4
coverAlt: A glowing pulse racing along a route on a 3D circuit board
links:
  - { label: Play in browser, url: 'https://mk55a.github.io/pulse-router/', kind: play }
  - { label: itch.io, url: 'https://mk55a.itch.io/pulse-router', kind: other }
  - { label: Source on GitHub, url: 'https://github.com/mk55a/pulse-router', kind: source }
playable:
  url: 'https://mk55a.github.io/pulse-router/'
  label: Pulse Router
  orientation: portrait
---

A 3D browser puzzle built in JavaScript and Three.js through an agentic AI workflow (Claude Code), with me owning the design, architecture and review. The game build is about 2 MB.

<div class="shots">
<figure><img src="/media/pulse-router/home.jpg" alt="Home screen" loading="lazy" /><figcaption>Home</figcaption></figure>
<figure><img src="/media/pulse-router/pulse.jpg" alt="The pulse racing along a route" loading="lazy" /><figcaption>The pulse</figcaption></figure>
<figure><img src="/media/pulse-router/win.jpg" alt="Win screen with three stars" loading="lazy" /><figcaption>Win</figcaption></figure>
</div>

## Playable ads

Three variants from one template, each testing a different hook:

- [Tutorial](https://mk55a.github.io/pulse-router/playable/): a hand draws the first route for you
- [Fix it](https://mk55a.github.io/pulse-router/playable/?variant=fixit)
- [Chain reaction](https://mk55a.github.io/pulse-router/playable/?variant=chain)

Each variant plays the same on every network; only the wrapper changes (how it starts, pauses and opens the store).

| Network | Format | Limit | Delivered |
|---|---|---|---|
| AppLovin, Unity Ads, ironSource, Liftoff (MRAID), Mintegral | single HTML | 5 MB | 743 KB |
| Meta | single HTML | 2 MB | 743 KB |
| Google Ads, TikTok | ZIP | 5 MB | 190 KB |

## Keeping it small

- **No audio files:** every sound is synthesised in the page when the ad loads.
- **No image files or web fonts:** glows and node numbers are drawn in code; text uses system fonts.
- **One file:** code, Three.js and the logo are inlined, so nothing else is downloaded.

The tutorial variant was tested on a phone in Unity's Ad Testing app.

<div class="shots">
<figure><img src="/media/pulse-router/playable-tutorial.jpg" alt="Playable ad: the tutorial hand draws the route" loading="lazy" /><figcaption>Tutorial hook</figcaption></figure>
<figure><img src="/media/pulse-router/playable-end.jpg" alt="Playable ad end card" loading="lazy" /><figcaption>End card</figcaption></figure>
</div>
