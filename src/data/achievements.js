// Achievements on the Games player card: a badge and a name; the note shows on hover, focus or tap.
// icon: a sprite below. locked: not finished yet (drawn grey, with a padlock).
export const achievements = [
  { icon: 'hub', color: '#2B59C3', name: 'Backbone', note: 'Maintained one SDK running inside 50+ live games' },
  { icon: 'players', color: '#D9480F', name: 'Full Lobby', note: 'Built matchmaking and multiplayer for real-money games' },
  { icon: 'flag', color: '#1E8449', name: 'First In', note: 'First engineer at an early-stage startup' },
  { icon: 'book', color: '#7A3E9D', name: 'Engine Maker', note: 'Built a visual novel engine that runs writers’ plain-text scripts' },
  { icon: 'bubble', color: '#0B7A8A', name: 'Polyglot', note: 'Took one game into 25+ languages, Hindi included' },
  { icon: 'bug', color: '#B01E3C', name: 'Bug Hunter', note: 'Tracked down crash spikes and device-only bugs in live games' },
  { icon: 'plug', color: '#B7700B', name: 'Plugged In', note: 'Native Android and iOS plugins, shipped on 10+ games' },
  { icon: 'bag', color: '#C2337A', name: 'Shopkeeper', note: 'Built the in-app purchase flow, and fixed the purchases that failed' },
  { icon: 'bolt', color: '#4A45B5', name: 'Hot Swap', note: 'New chapters delivered without an app store update' },
  { icon: 'cat', color: '#33414F', name: 'Nine Lives', note: 'Taught a cat max-flow, so it knows how to escape you' },
  { icon: 'feather', color: '#2E8B72', name: 'Featherweight', note: 'A whole 3D game as a playable ad, in one 743 KB file' },
  { icon: 'lock', name: 'Voxel Circuit', note: 'Still locked: my own arena shooter, in progress', locked: true },
];

// 13 × 13 pixel sprites.
export const sprites = {
  hub: '.....###..... .....###..... .....###..... ......#...... ......#...... ###..###..### ######.###### ###..###..### ......#...... ......#...... .....###..... .....###..... .....###.....',
  players: '............. ..##.....##.. .####...####. .####...####. ..##.....##.. ............. .####...####. ######.###### ######.###### ######.###### ######.###### ######.###### .............',
  flag: '..##......... ..########... ..##########. ..########### ..##########. ..########... ..##......... ..##......... ..##......... ..##......... ..##......... ######....... ######.......',
  book: '............. #####...##### ######.###### #....#.#....# #.##.#.#.##.# #....#.#....# #.##.#.#.##.# #....#.#....# #.##.#.#.##.# #....#.#....# ######.###### .#####.#####. ......#......',
  bubble: '.###########. ############# #####...##### ####.###.#### ####.###.#### ####.....#### ####.###.#### ####.###.#### ############# .###########. ..###........ ..##......... ..#..........',
  bug: '...#.....#... ....#...#.... ....#####.... #..#######..# .#.###.###.#. ..####.####.. .#####.#####. #.####.####.# ..####.####.. .#####.#####. #.####.####.# ...###.###... ....##.##....',
  plug: '...##...##... ...##...##... ...##...##... .###########. .###########. .###########. ..#########.. ..#########.. ...#######... ....#####.... ......#...... ......#...... ......####...',
  bag: '....#####.... ...#.....#... ...#.....#... .###########. .###########. .###.###.###. .###.###.###. .###.....###. .###########. .###########. .###########. .###########. .............',
  bolt: '.......####.. ......####... .....####.... ....####..... ...####...... ..#########.. ..#########.. .....####.... ....####..... ...####...... ..####....... ..##......... .............',
  cat: '.#.........#. .##.......##. .###.....###. .###########. .###########. .##..###..##. .##..###..##. .###########. .#####.#####. .####.#.####. ..#########.. ...#######... .............',
  feather: '.........#### .......###### ......###.### .....###.#### ....###.##### ...###.#####. ...##.#####.. ...#.#####... ....#####.... ...#.###..... ..#.......... .#........... #............',
  lock: '....#####.... ...##...##... ..##.....##.. ..##.....##.. ..##.....##.. .###########. .###########. .####...####. .####...####. .#####.#####. .#####.#####. .###########. .###########.',
};
