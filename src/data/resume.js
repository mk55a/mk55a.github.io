// Everything on the Games page that comes from the resume lives here, so updating the
// site after a resume change is one file. Keep it in step with public/Anudeep-Mareedu-Resume.pdf.

export const profile = {
  name: 'Anudeep Mareedu',
  roles: ['Software engineer', 'Game developer', 'SDK engineer', 'Unity developer', 'Web game developer'],
  summary:
    "I grew up sweating over the enemy AI in Project IGI and planning raids in Age of Empires. Then I opened Unity and found that making worlds like those wasn't beyond my reach. Today I'm a software engineer with 5+ years in Unity and C#, across real-money multiplayer games and an SDK behind 50+ live games played by millions. I like taking features from prototype to live with design and product, and I own the architecture, code quality and review. I'm adept with agentic AI workflows too.",
  resumePdf: '/Anudeep-Mareedu-Resume.pdf',
  links: {
    email: 'mailto:mkssanudeep@gmail.com',
    github: 'https://github.com/mk55a',
    linkedin: 'https://www.linkedin.com/in/mk55a',
    itch: 'https://mk55a.itch.io',
  },
};

export const stats = [
  { value: '5+', label: 'years in Unity & C#' },
  { value: '50+', label: 'live games on the SDK I maintained' },
  { value: '~30M', label: 'monthly players reached' },
  { value: '20+', label: 'live games supported in two-week sprints' },
  { value: '10+', label: 'games shipped with my native plugins' },
  { value: '25+', label: 'languages in Airport Security' },
];

// Notes only where the resume says what I did on that game. play and appStore are the ids in each store;
// art is the game's own Google Play banner.
export const shippedGames = [
  { title: 'Teacher Simulator', art: '/media/shipped/teacher-simulator.webp', play: 'com.syubestgames.teachersimulator', appStore: '1523627747' },
  {
    title: 'Airport Security', art: '/media/shipped/airport-security.webp', play: 'com.sunsetgames.bordersecurity', appStore: '1588094496',
    note: 'Localised into 25+ languages, including Hindi (Devanagari) in TextMeshPro',
  },
  {
    title: 'Text and Fly', art: '/media/shipped/text-and-fly.webp', play: 'com.cheddarbox.slingshotquiz', appStore: '1670392605',
    note: 'Native keyboard plugin; localised into 10+ languages',
  },
  { title: 'Hunt and Seek', art: '/media/shipped/hunt-and-seek.webp', play: 'com.kwalee.transformhunt', appStore: '1638904079' },
  { title: "Let's Be Cops", art: '/media/shipped/lets-be-cops.webp', play: 'com.kwalee.letsbecops', appStore: '1533666452' },
  { title: 'Draw It', art: '/media/shipped/draw-it.webp', play: 'com.kwalee.drawit', appStore: '1451505313' },
  { title: 'Queens Master', art: '/media/shipped/queens-master.webp', play: 'com.kwalee.queenspuzzle', appStore: '6741799909' },
  // These two came out as APKs on their own websites, so there is no store page to link to.
  { title: 'RummyLegit', drawn: 'cards', note: 'Real-money rummy; fixed live client issues at ~700 concurrent players' },
  { title: 'Hyper Rush', drawn: 'rush', note: 'Real-money skill games; Socket.IO matchmaking and multiplayer' },
];

export const experience = [
  {
    role: 'Software Engineer — SDK & Tools',
    company: 'Kwalee Ltd',
    place: 'Bengaluru, India',
    dates: 'Aug 2024 – Oct 2026',
    points: [
      "Developed and maintained Kwalee's modular, semantically versioned in-house SDK (ads, analytics, attribution, in-game store) powering 50+ live games (~30M monthly players), with validated studio-wide releases and documentation.",
      'Supported 20+ live games across two-week sprints with Jenkins CI/CD; diagnosed crash spikes with QA and fixed device-specific crashes, memory issues, rendering bugs and race conditions.',
      'Built a native keyboard plugin for Text and Fly; localised Text and Fly (10+ languages) and Airport Security (25+) with a Python and OpenAI translation tool, adding Hindi (Devanagari) support in TextMeshPro for Airport Security.',
      'Implemented the Unity IAP 5.x purchase flow and timed consumables, and fixed customer-facing purchase issues that varied across OS and IAP package versions.',
      'Developed native Android and iOS plugins for Android app actions, iOS quick actions and deep links across both platforms, shipped on 10+ games.',
      'Engineered dynamic AppLovin MAX waterfall selection (eCPM, country bid floors) for A/B tests, profiling and managing memory while loading ads across multiple ad units; some variants lifted live revenue.',
      'Integrated Google AdMob mediation from scratch and updated ironSource; implemented and upgraded partner SDKs (AppHarbr, Balancy, AppsFlyer, Voodoo) with the UA team and external engineers.',
    ],
  },
  {
    role: 'Unity Developer',
    company: 'Hanuvel Consultant India Pvt. Ltd',
    place: 'Bengaluru, India',
    dates: 'Jan 2023 – Jul 2024',
    points: [
      'Built the Unity client for Wild West Rummy, a real-money multiplayer rummy game, covering gameplay, UI and real-time player communication over WebSockets, and integrated backend REST APIs after verifying them in Postman.',
      'Implemented Socket.IO matchmaking and multiplayer interactions for Hyper Rush, a real-money skill gaming platform with multiple mini-games.',
      'Restructured client data models to improve matchmaking responsiveness and error handling, and fixed live client-side issues for RummyLegit at a peak of ~700 concurrent players.',
      'Integrated the Hyperverge SDK for identity verification and payments in real-money games, and built a STOMP-based customer-support plugin.',
    ],
  },
  {
    role: 'Unity Programmer',
    company: 'Buffbaer Pvt. Ltd',
    place: 'Bengaluru, India',
    dates: 'Sep 2021 – Dec 2022',
    points: [
      'Joined as the first engineer at an early-stage startup, working directly with the founders to turn product ideas into features and building the app’s foundations end to end.',
      'Built a data-driven visual novel engine for Muses: Choose Your Tale, where a parser turned writers’ plain-text scripts into command objects run by a script player, with branching dialogue, premium currency choices and extensible C# commands for animation, sound, cinematics and inventory.',
      'Integrated PlayFab for player profiles, virtual currency, inventory and purchasables, with visual novels as unlockables, and implemented JSON save/load for branching storylines.',
      'Set up a remote content pipeline with Addressables and a CDN, so new chapters and visual novels could be delivered without app store updates.',
      'Worked across roles beyond engineering: wrote story content and prototyped branching storylines in ink, shaped game and engine design, and helped set up the content workflow for artists and writers.',
    ],
  },
];

export const education = {
  degree: 'B.Tech, Computer Science and Engineering',
  school: 'National Institute of Technology Delhi',
  dates: '2016 – 2020',
};

// Skills with a recognisable logo: [name in logos.json, label]. The rest go in otherSkills, as text.
export const skills = [
  { group: 'Languages', items: [['csharp', 'C#'], ['cplusplus', 'C++'], ['python', 'Python'], ['javascript', 'JavaScript'], ['java', 'Java'], ['html5', 'HTML5'], ['css', 'CSS']] },
  { group: 'Game client', items: [['unity', 'Unity'], ['webgl', 'WebGL'], ['threedotjs', 'Three.js']] },
  { group: 'Online & ads', items: [['firebase', 'Firebase'], ['azure', 'Azure PlayFab'], ['aws', 'AWS'], ['photonengine', 'Photon'], ['socketdotio', 'Socket.IO'], ['googleadmob', 'Google AdMob']] },
  { group: 'Tools', items: [['git', 'Git'], ['rider', 'Rider'], ['vscode', 'VS Code'], ['jenkins', 'Jenkins'], ['jira', 'Jira'], ['postman', 'Postman'], ['androidstudio', 'Android Studio'], ['xcode', 'Xcode']] },
  { group: 'AI workflow', items: [['claude', 'Claude'], ['cursor', 'Cursor'], ['githubcopilot', 'GitHub Copilot']] },
];

export const otherSkills = ['HLSL', 'Objective-C', 'Phaser', 'Addressables', 'Netcode', 'Profiling', 'UI Toolkit', 'WebSockets', 'REST APIs', 'AppLovin MAX', 'ironSource', 'AppsFlyer', 'HTML5 playable ads', 'SOLID', 'Design patterns', 'UML'];
