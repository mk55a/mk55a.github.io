// The About page's visual novel, one scene per question. The words are Anudeep's own, from his old site.
// go: a button on to that page.
// Mark the phrase to pick out in red with *asterisks*. shelf: covers shown behind the answer. scores: numbers.
const art = (file, title) => ({ src: `/media/about/${file}.webp`, title });

export const scenes = [
  {
    id: 'who', ask: 'Who are you?', title: 'Who I am',
    say: 'I write, read and make fiction, for I find reality wearisome. I don’t choose an idea, *it chooses me*, and I decide how it’s conveyed: a film, a game or a VR experience.',
  },
  {
    id: 'games', ask: 'Why games?', title: 'Why games',
    say: 'Sweating over the enemy AI in *Project IGI*. Strategising raids on villages in *Age of Empires*. Then I opened Unity and realised that creating games wasn’t beyond my reach.',
    go: ['/games', 'See my games'],
    shelf: [art('igi', 'Project IGI'), art('aoe', 'Age of Empires II'), art('tlou', 'The Last of Us Part II'), art('ittakestwo', 'It Takes Two')],
  },
  {
    id: 'films', ask: 'Why films?', title: 'Why films',
    say: 'I’ve been a *relentless daydreamer* since I was a child, and cinema became my sanctuary. So I tell stories that are unconventional yet profoundly human, the kind that make people feel *seen and understood*.',
    go: ['/films', 'Watch my films'],
    shelf: [art('akira', 'Akira'), art('wick', 'John Wick 4'), art('cure', 'Cure'), art('lotr', 'The Lord of the Rings')],
  },
  {
    id: 'team', ask: 'What do you bring to a team?', title: 'What I bring',
    say: 'What excites me is collaborating with other creatives to craft experiences that *leave a lasting impact*. Shall we?',
    scores: [
      ['50+', 'live games on the SDK I maintained'], ['~30M', 'monthly players reached'], ['25+', 'languages in Airport Security'],
      ['10+', 'games shipped with my native plugins'], ['1st', 'engineer at an early-stage startup'], ['5+', 'years in Unity and C#'],
    ],
    contact: true,
  },
];

export const achievements = [
  { mark: '1st', name: 'First engineer', note: 'at an early-stage startup' },
  { mark: '✎', name: 'Engine maker', note: 'visual novels from plain-text scripts' },
  { mark: 'अ', name: 'Polyglot', note: 'Devanagari in TextMeshPro' },
  { mark: '▶', name: 'Final cut', note: 'short films, from UDAAN to CURE' },
];
