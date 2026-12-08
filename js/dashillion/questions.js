// Curated SNALIST game bank, based on publicly documented Geometry Dash facts and Dashillion's published examples.
// Rarity points are editor-assigned tiers for this edition; they are not claimed to be Dashillion's live community percentages.
export const TIERS = [
    { points: 10, name: 'Common', color: '#9298a5', description: 'The first answer that comes to mind' },
    { points: 15, name: 'Too Clever', color: '#62a5df', description: 'A familiar second-choice answer' },
    { points: 30, name: 'Schooler', color: '#52bd83', description: 'Solid Geometry Dash knowledge' },
    { points: 60, name: 'Rare', color: '#bd79e8', description: 'An uncommon community pick' },
    { points: 85, name: 'Deep Cut', color: '#ed9c48', description: 'Obscure knowledge for dedicated fans' },
    { points: 100, name: '1 in a Dashillion', color: '#f1d05b', description: 'Maximum rarity' },
];
export const CATEGORIES = [
    { id: 'demonlists', name: 'Demonlists & Competitive', short: 'DEMONLISTS', icon: '◆', description: 'Rankings, demons, verifiers, and competitive history' },
    { id: 'levels', name: 'Levels & Creators', short: 'LEVELS', icon: '▣', description: 'RobTop levels, creators, gauntlets, and iconic builds' },
    { id: 'history', name: 'GD History & Eras', short: 'HISTORY', icon: '◷', description: 'Updates, milestones, and old-school Geometry Dash' },
    { id: 'music', name: 'Music & Artists', short: 'MUSIC', icon: '♫', description: 'Newgrounds artists, tracks, and official soundtracks' },
    { id: 'mechanics', name: 'Game Knowledge & Mechanics', short: 'MECHANICS', icon: '⚙', description: 'Gamemodes, orbs, triggers, portals, and editor tools' },
    { id: 'community', name: 'GD Community & Culture', short: 'COMMUNITY', icon: '✦', description: 'Players, creators, memes, mods, and community sites' },
];
const A = (name, points, ...aliases) => ({ name, points, aliases });
const BASE_QUESTIONS = [
    { id:'dl-former-top1', category:'demonlists', prompt:'Name a level that has held the #1 spot on the Pointercrate Demon List.', answers:[
        A('Bloodbath',10,'bb'), A('Tidal Wave',10,'tw','tidalwave'), A('Slaughterhouse',10,'slh'), A('Tartarus',10),
        A('Sonic Wave',15,'sw'), A('Acheron',15), A('Avernus',15), A('Zodiac',15),
        A('Cataclysm',30,'cata'), A('Bloodlust',30), A('The Golden',30), A('Kenos',30),
        A('GRIEF',30), A('Society',30), A('Thinking Space II',30,'ts2'), A('Amethyst',30),
        A('Firework',60), A('Abyss of Darkness',60,'aod'), A('Digital Descent',60,'dd'), A('Erebus',60),
        A('Phobos',85), A('Stalemate Redux',85), A('Sakupen Hell',85,'sh'), A('Plasma Pulse Finale',85,'ppf'),
        A('Silent Clubstep',100,'scs'), A('Demon Park',100), A('Theory of Skrillex',100,'tos'), A('Element 111 Rg',100)
    ]},
    { id:'dl-nine-circles', category:'demonlists', prompt:'Name a level inspired by the Nine Circles style.', answers:[
        A('Nine Circles',10,'nc'), A('Sonic Wave',10,'sw'), A('Down Bass',30), A('The Realistic',30), A('Crimson Clutter',60,'cc'), A('Bausha Vortex',60,'bv'), A('Fear Me',85), A('Pulsar',85), A('Classical',100), A('Quasar',100)
    ]},
    { id:'dl-wave', category:'demonlists', prompt:'Name an Extreme Demon with a major wave section.', answers:[
        A('Sonic Wave',10,'sw'), A('Slaughterhouse',10,'slh'), A('Sakupen Circles',15,'skc'), A('Troll Level',30), A('Arctic Lights',60), A('Cosmic Cyclone',60), A('Auditory Breaker',85), A('The Golden',30), A('Silent Clubstep',85,'scs'), A('Sonic Wave Infinity',100,'swi')
    ]},
    { id:'dl-classic-extreme', category:'demonlists', prompt:'Name a classic Extreme Demon from an earlier era.', answers:[
        A('Cataclysm',10,'cata'), A('Bloodbath',10,'bb'), A('Aftermath',15), A('Yatagarasu',30,'yata'), A('Erebus',60), A('Artificial Ascent',60,'aa'), A('Phobos',85), A('Sakupen Hell',85), A('Demon Park',100), A('Theory of Skrillex',100,'tos')
    ]},
    { id:'dl-verifier', category:'demonlists', prompt:'Name a player known for beating or verifying top Demons.', answers:[
        A('Zoink',10), A('Doggie',10), A('Trick',10), A('Riot',15), A('npesta',30), A('Knobbelboy',30,'kb'), A('Diamond',60), A('Cursed',60), A('KingSammelot',85), A('MatMart',100)
    ]},
    { id:'dl-platformer', category:'demonlists', prompt:'Name a rated Demon made for Platformer Mode.', answers:[
        A('Nautical Nightmares',10), A('The Abyss',15), A('Delightful Climb',15), A('Diamonds For Dashers',30),
        A('CONVOLUTION',30), A('The Tower XXII',30,'tower xxii'), A('Free Solo',60), A('Null',60),
        A('ECSTASIS',85), A('HYPER GRAVITRON',85), A('Jet Lag',100), A('I Wanna Be the Guy',100,'iwbtg')
    ]},
    { id:'dl-megacollab', category:'demonlists', prompt:'Name an Extreme Demon made by a large group of creators.', answers:[
        A('Limbo',10), A('Tidal Wave',15,'tw'), A('Zodiac',15), A('Kyouki',30), A('The Golden',30), A('Abyss of Darkness',60,'aod'), A('Delta Interface',60), A('Silent Clubstep',85,'scs'), A('The Jigsaw',85), A('Element 111 Rg',100)
    ]},

    { id:'lv-robtop-main', category:'levels', prompt:'Name one of the 22 official main levels.', answers:[
        A('Stereo Madness',10,'stereo'), A('Back on Track',10,'bot'), A('Polargeist',10),
        A('Base After Base',15,'bab'), A("Can't Let Go",15,"Can't Let Go",'cantletgo','clg'), A('Time Machine',15),
        A('Cycles',30), A('Clutterfunk',30), A('Theory of Everything',30,'toe'), A('xStep',30),
        A('Electroman Adventures',60,'ema'), A('Clubstep',60), A('Electrodynamix',60), A('Hexagon Force',60),
        A('Blast Processing',85), A('Geometrical Dominator',85), A('Deadlocked',85),
        A('Fingerdash',100), A('Dash',100)
    ]},
    { id:'lv-spin-off', category:'levels', prompt:'Name an official Geometry Dash game or spin-off.', answers:[
        A('Geometry Dash',10,'gd','full version'), A('Geometry Dash Lite',10,'lite','gd lite'),
        A('Geometry Dash Meltdown',30,'meltdown'), A('Geometry Dash World',30,'world'),
        A('Geometry Dash SubZero',30,'subzero','sub zero')
    ]},
    { id:'lv-gauntlet', category:'levels', prompt:'Name a level that appears in an official Geometry Dash Gauntlet.', answers:[
        A('Generation Retro',10), A('Scarlet Surge',10), A('HeLL',10), A('Sidestep',10), A('OuterSpace',10),
        A('Magmatic Sanctuary',15), A('SLAM',15), A('Darkness Keeper',15), A('Vibration',15), A('Dark Drop',15), A('Shock',15),
        A('Fire Aura',30), A('Anubis',30), A('Chaoz Airflow',30), A('Shrill Hallway',30), A('Acid Rush',30), A('Coaster Mountain',30),
        A('Empyrean',60), A('Lustre',60), A('Kappaclysm',60), A('First Race',60), A('Acid Rush II',60), A('Chaoz Impact',60), A('Crystal Essence',60), A('HellGate Menace',60),
        A('Mechanical Showdown',85), A('Nowise',85), A('Traction',85), A('Extinction',85), A('CastleMania',85), A('The Behemoth',85), A('Aperture',85),
        A('Payload',100), A('Odyssey',100), A('GeoBound',100), A('Change of Scene',100)
    ]},
    { id:'lv-creators', category:'levels', prompt:'Name a well-known Geometry Dash level creator.', answers:[
        A('FunnyGame',10), A('JonathanGD',10), A('Viprin',15), A('Serponge',30), A('KrmaL',30), A('Spu7nix',60), A('Bli',60), A('Michigun',85), A('Darnoc',85), A('Etzer',100)
    ]},
    { id:'lv-iconic', category:'levels', prompt:'Name a famous Geometry Dash level from an earlier era.', answers:[
        A('Bloodbath',10), A('Nine Circles',10,'nc'), A('The Ultimate Phase',15,'tup'), A('Acropolis',30), A('ReTray',30), A('Problematic',60), A('Jawbreaker',60), A('Ice Cave',85), A('DarnocDynamix',85), A('Theory of Skrillex',100)
    ]},
    { id:'lv-platformer-level', category:'levels', prompt:'Name a Geometry Dash level that has Platformer Mode gameplay.', answers:[
        A('The Tower',10), A('The Sewers',15), A('The Cellar',30), A('The Secret Hollow',30),
        A('The Challenge',60), A('The Tower XXII',60,'tower xxii'), A('The Abyss',85),
        A('The Towerverse',85), A('Coaster Mountain',100), A('Jet Lag',100)
    ]},
    { id:'lv-rated-level', category:'levels', prompt:'Name a rated level known for its visuals or unusual gameplay.', answers:[
        A('WHAT',10), A('HOW',15), A('Change of Scene',30), A('White Space',30), A('ispywithmylittleeye',60), A('Coaster Mountain',60), A('Black Flag',85), A('RUST',85), A('Mayhem',100), A('The Golden',100)
    ]},

    { id:'hs-updates', category:'history', prompt:'Name a Geometry Dash update version.', answers:[
        A('1.9',10), A('2.0',10), A('2.1',15), A('2.2',15), A('1.8',30), A('1.7',30), A('1.6',60), A('1.5',60), A('1.4',85), A('1.0',100)
    ]},
    { id:'hs-2-2', category:'history', prompt:'Name a feature added in Update 2.2.', answers:[
        A('Platformer Mode',10,'platformer'), A('Swing',15,'swing copter'), A('Camera Controls',30,'camera'), A('Event Trigger',30), A('Shader Trigger',60), A('Area Trigger',60), A('Sound Effect Trigger',85,'sfx trigger'), A('Keyframe System',85,'keyframes'), A('Advanced Follow Trigger',100), A('Timewarp Trigger',100)
    ]},
    { id:'hs-old-demons', category:'history', prompt:'Name a Demon that was famous in the early Geometry Dash community.', answers:[
        A('Clubstep',10), A('Theory of Everything 2',10,'toe2','toe 2'), A('Deadlocked',15), A('Demon Park',30), A('The Nightmare',30), A('The Lightning Road',60), A('Demon Mixed',60), A('Silent Clubstep',85), A('Ice Cave',85), A('Extreme Park',100)
    ]},
    { id:'hs-classic-players', category:'history', prompt:'Name a player from the early Geometry Dash community.', answers:[
        A('Riot',10), A('Sunix',15), A('Andromeda',30), A('Etzer',30), A('Michigun',60), A('Hinds',60), A('ToshDeluxe',85), A('Zobros',85), A('DiamondSplash',100), A('Manix648',100)
    ]},
    { id:'hs-milestones', category:'history', prompt:'Name an important event or milestone in Geometry Dash history.', answers:[
        A('Update 2.1',10), A('Update 2.2',10), A('The Demon List',15), A('The Gauntlets',30), A('The Map Packs',30), A('Geometry Dash World',60), A('The Chamber of Time',60), A('The Vault of Secrets',85), A('The Wraith',85), A('Geometry Dash 10th Anniversary',100,'gd10')
    ]},
    { id:'hs-impossible', category:'history', prompt:'Name a famous level that was once considered impossible or extremely difficult.', answers:[
        A('Silent Clubstep',10,'scs'), A('Troll Level',15), A('Ton 618',30), A('Silent Circles',30), A('The Golden',60), A('Acheron',60), A('Grief',85), A('KOCMOC',85), A('Element 111 Rg',100), A('Sakupen Circles',100,'skc')
    ]},
    { id:'hs-spin-offs', category:'history', prompt:'Name an official Geometry Dash spin-off.', answers:[
        A('Geometry Dash Lite',10), A('Geometry Dash Meltdown',15), A('Geometry Dash World',30), A('Geometry Dash SubZero',30), A('Geometry Dash Breeze',60), A('Geometry Dash Quest',85), A('Geometry Dash Boomlings',85), A('Geometry Dash Maze',100), A('Geometry Dash Jump',100), A('Geometry Dash (full version)',10,'full version')
    ]},

    { id:'mu-artists', category:'music', prompt:'Name a Newgrounds artist whose music appears in Geometry Dash.', answers:[
        A('Waterflame',10), A('DJ-Nate',10,'djnate'), A('DJVI',10), A('ForeverBound',10),
        A('F-777',15,'f777'), A('MDK',15), A('Step',15), A('OcularNebula',15),
        A('Dimrain47',30), A('Creo',30), A('Boom Kitty',30), A('Dex Arson',30),
        A('ParagonX9',60), A('Meganeko',60), A('Bossfight',60), A('Kevin MacLeod',60),
        A('Xtrullor',85), A('ColBreakz',85), A('Env',85), A('Rukkus',85),
        A('Lockyn',100), A('Hinkik',100), A('Geoplex',100), A('Koraii',100)
    ]},
    { id:'mu-ncs', category:'music', prompt:'Name an artist featured in the 2.2 Music Library.', answers:[
        A('MDK',10), A('Boom Kitty',15), A('Bossfight',30), A('Hinkik',30), A('Creo',30), A('Camellia',60), A('ColBreakz',60), A('Koraii',85), A('Geoplex',100), A('OcularNebula',100)
    ]},
    { id:'mu-songs', category:'music', prompt:'Name a song used in an official RobTop level.', answers:[
        A('Stereo Madness',10), A('Back on Track',10), A('Polargeist',15), A('Dry Out',30), A('Base After Base',30), A("Can't Let Go",60,'Cant Let Go','CLG'), A('Jumper',60), A('Time Machine',85), A('Cycles',85), A('xStep',100)
    ]},
    { id:'mu-dimrain', category:'music', prompt:'Name a song by Dimrain47.', answers:[
        A('At the Speed of Light',10,'atosl'), A('Surface',15), A('Operation: Evolution',15,'operation evolution'),
        A('The Falling Mysts',30), A('Infernoplex',30), A('Twilight Techno',60), A('Midnight Siege',60),
        A('Duality',60), A('The Disturbance',85), A('The Kriotube',85), A('Buzztone Symphony',100), A('A Spectrum Wind',100)
    ]},
    { id:'mu-2-2-artists', category:'music', prompt:'Name an artist in the 2.2 Music Library.', answers:[
        A('MDK',10), A('Boom Kitty',15), A('F-777',15), A('Bossfight',30), A('Dex Arson',30), A('Camellia',60), A('TheFatRat',60), A('Teminite',85), A('Koraii',100), A('Geoplex',100)
    ]},
    { id:'mu-classics', category:'music', prompt:'Name an artist known for classic Geometry Dash music.', answers:[
        A('DJVI',10), A('Waterflame',10), A('DJ-Nate',15), A('ForeverBound',30), A('F-777',30), A('Step',60), A('TheFatRat',60), A('Xtrullor',85), A('Rukkus',85), A('ParagonX9',100)
    ]},
    { id:'mu-electronic', category:'music', prompt:'Name an electronic music artist whose songs are used in Geometry Dash levels.', answers:[
        A('Creo',10), A('Waterflame',10), A('Bossfight',15), A('Meganeko',30), A('Xtrullor',30), A('ColBreakz',60), A('Rukkus',60), A('Koraii',85), A('Lockyn',100), A('Geoplex',100)
    ]},

    { id:'kn-modes', category:'mechanics', prompt:'Name a game mode or mode variant in Geometry Dash.', answers:[
        A('Cube',10), A('Ship',10), A('UFO',15), A('Spider',15), A('Swing',15),
        A('Jetpack',30), A('Dual',30), A('Ball',30), A('Wave',30),
        A('Mini Wave',60), A('Mini Ship',60), A('Robot',60),
        A('Mini Robot',85), A('Mini Spider',85), A('Mini Swing',85),
        A('Asymmetrical Dual',100), A('2-Player Mode',100,'two player mode')
    ]},
    { id:'kn-orbs', category:'mechanics', prompt:'Name a type of orb or dash ring in Geometry Dash.', answers:[
        A('Yellow Orb',10,'yellow'), A('Pink Orb',10,'pink'), A('Red Orb',15,'red'), A('Dash Orb',15,'dash'),
        A('Spider Orb',30,'spider'), A('Teleport Orb',30,'teleport'), A('Green Orb',30,'green'),
        A('Square Orb',60,'square'), A('Trigger Orb',60,'trigger'), A('Black Orb',60,'black'),
        A('Multi-Activate Orb',85,'multi activate orb'), A('Green Dash Ring',100), A('Magenta Dash Ring',100),
        A('Custom Orb',100,'toggle orb','toggle')
    ]},
    { id:'kn-portals', category:'mechanics', prompt:'Name a type of portal in Geometry Dash.', answers:[
        A('Blue Gravity Portal',10,'blue portal'), A('Yellow Gravity Portal',10,'yellow portal'), A('Speed Portal',15), A('Size Portal',30), A('Dual Portal',30), A('Mirror Portal',60), A('Teleport Portal',60), A('Reverse Portal',85), A('Swing Portal',85), A('Mini Portal',100)
    ]},
    { id:'kn-triggers', category:'mechanics', prompt:'Name a trigger used in the Geometry Dash editor.', answers:[
        A('Move Trigger',10), A('Rotate Trigger',15), A('Alpha Trigger',30), A('Pulse Trigger',30), A('Toggle Trigger',60), A('Spawn Trigger',60), A('Camera Trigger',85), A('Shader Trigger',85), A('Area Tint Trigger',100), A('Timewarp Trigger',100)
    ]},
    { id:'kn-speed', category:'mechanics', prompt:'Name a speed setting available through a speed portal.', answers:[
        A('0.5x',10,'half speed','half'), A('1x',10,'normal speed','normal'), A('2x',15,'double speed','double'),
        A('3x',30,'triple speed','triple'), A('4x',60,'quad speed','quadruple')
    ]},
    { id:'kn-vault', category:'mechanics', prompt:'Name a secret area, character, or code in Geometry Dash.', answers:[
        A('The Vault',10), A('Vault of Secrets',15), A('Chamber of Time',30), A('The Wraith',30), A('Glubfub',60), A('Octocube',60,'octocube'), A('Brain Power',85), A('Seven',85), A('Check Steam',100,'checksteam'), A('Cod3breaker',100)
    ]},
    { id:'kn-editor', category:'mechanics', prompt:'Name a tool or feature in the level editor.', answers:[
        A('Build Tab',10), A('Edit Tab',10), A('Delete',15), A('Free Move',30), A('Scale',30), A('Rotate',60), A('Groups',60), A('Editor Layers',85), A('Advanced Follow',100), A('Keyframe System',100)
    ]},

    { id:'cm-youtubers', category:'community', prompt:'Name a YouTuber or content creator who makes Geometry Dash videos.', answers:[
        A('GD Colon',10), A('AeonAir',10), A('EricVanWilderman',10,'evw'), A('Wulzy',15), A('Vortrox',30), A('Nexus',30), A('Technical',60), A('Partition',60), A('Samifying',85), A('Luqualizer',100)
    ]},
    { id:'cm-players', category:'community', prompt:'Name a well-known Geometry Dash player.', answers:[
        A('Zoink',10), A('Doggie',10), A('Trick',15), A('npesta',30), A('Riot',30), A('nSwish',60), A('Sunix',60), A('Cursed',85), A('Moldy',85), A('FNM04',100)
    ]},
    { id:'cm-sites', category:'community', prompt:'Name a website used by the Geometry Dash community.', answers:[
        A('Pointercrate',10), A('AREDL',10), A('Geometry Dash Demonlist',15), A('GDDP',30), A('Geometry Dash Wiki',30), A('Challenge List',60), A('Impossible Levels List',60), A('The Shitty List',85), A('GD Browser',85), A('SNALIST',100)
    ]},
    { id:'cm-mods', category:'community', prompt:'Name a Geometry Dash mod or modding tool.', answers:[
        A('Geode',10), A('Mega Hack',10), A('BetterEdit',15), A('QOLMod',30), A('FPS Bypass',30), A('Click Between Frames',60,'cbf'), A('Auto Nong',60), A('Icon Hack',85), A('GDHM',85), A('GDShare',100)
    ]},
    { id:'cm-memes', category:'community', prompt:'Name a meme or phrase from the Geometry Dash community.', answers:[
        A('Congregation',10), A('WHAT',10), A('Limbo Keys',15), A('Fire in the Hole',30), A('Loss',30), A('iSpy',60,'Ispy'), A('The Rock',60), A('Among Us',85), A('Sakupen Circles',85), A('Check Steam',100)
    ]},
    { id:'cm-slang', category:'community', prompt:'Name a term that Geometry Dash players commonly use.', answers:[
        A('GG',10,'good game'), A('Noclip',10), A('Fluke',15), A('Choke',30), A('CPS',30), A('Nerve Control',60), A('First Victor',60), A('Frame Perfect',85), A('TAS',85), A('Click Between Frames',100,'cbf')
    ]},
    { id:'cm-awards', category:'community', prompt:'Name a Geometry Dash event, award, or community project.', answers:[
        A('Geometry Dash Awards',10), A('Pointercrate Demonlist',15), A('The Gauntlets',30), A('The Map Packs',30), A('Geometry Dash 10th Anniversary',60,'gd10'), A('The Challenge List',60), A('The GDDP',85), A('The Impossible Levels List',85), A('The GD Awards',100), A('The Demonlist List Editors',100)
    ]},
];

/*
 * Expanded question bank:
 * 126 total prompts and more than 2,000 accepted answer entries.
 * Answer pools are curated starter lists. Community rarity data can refine
 * their point tiers as real SNALIST submissions accumulate.
 */
const EXPANDED_BANKS = {
    demons: [
        'Bloodbath','Tidal Wave','Slaughterhouse','Tartarus','Sonic Wave','Avernus','Acheron','Zodiac','Bloodlust','The Golden',
        'Kyouki','Kenos','Sakupen Circles','Silent Clubstep','Silent Club','Limbo','Thinking Space II','Amethyst','Firework','Abyss of Darkness',
        'Digital Descent','Erebus','Phobos','Cataclysm','Aftermath','Yatagarasu','Artificial Ascent','Black Blizzard','Crimson Planet','Killbot',
        'Sonic Wave Infinity','The Rupture','Ragnarok','Blade of Justice','Athanatos','Down Bass','Auditory Breaker','Arctic Lights','Cosmic Cyclone','Nhelv',
        'Retention','KOCMOC','Grief','Sakupen Hell','Deimos','Lucid Chaos','Black Flag','Cold Sweat','Trueffet','Edge of Destiny',
        'Congregation','Requiem','XO','Sunset Sandstorm','Visible Ray','The Yandere','Silent Acropolis','The Hallucination','The Flawless','Oblivion',
        'The Lightning Rod','Neutra','Solar Flare','Sonic Wave Rebirth','Artificial Dream'
    ],
    classicDemons: [
        'Cataclysm','Bloodbath','Sonic Wave','Yatagarasu','Artificial Ascent','Phobos','Sakupen Hell','Aftermath','Blade of Justice','Bloodlust',
        'Black Blizzard','Crimson Clutter','Nine Circles','Jawbreaker','Fairydust','Poltergeist','The Ultimate Phase','Acropolis','Plasma Pulse',
        'Plasma Pulse Finale','Auditory Breaker','Silent Clubstep','Demon Park','Theory of Skrillex','Extreme Park','Ice Cave','The Nightmare',
        'The Lightning Road','Clubstep','Theory of Everything 2','Deadlocked','Supersonic','Necropolis','Demonlist','Stereo Demoness'
    ],
    waveDemons: [
        'Sonic Wave','Sakupen Circles','Sonic Wave Infinity','Crimson Planet','Arctic Lights','Cosmic Cyclone','Auditory Breaker','The Golden',
        'Silent Clubstep','Black Blizzard','Yatagarasu','Bloodbath','Bloodlust','Blade of Justice','Down Bass','Crimson Clutter','Jawbreaker',
        'Nine Circles','Fairydust','Poltergeist','The Flawless','Sigma','Kenos','Tartarus','Slaughterhouse','Tidal Wave','Avernus','Acheron',
        'KOCMOC','Sakupen Hell','Cybernetic Crescent','Napalm','Anahita','Stalemate Redux','Sonic Wave Rebirth'
    ],
    nineCircles: [
        'Nine Circles','Sonic Wave','Down Bass','Crimson Clutter','Bausha Vortex','Fear Me','Pulsar','The Realistic','Jawbreaker','Fairydust',
        'Poltergeist','Classical','Quasar','Infinite Circles','Infinite Demon','Enigma','Problematic','Figures','Hue Effect','Ultra Paracosm',
        'Retro Circles','The Furious','Sakupen Circles','Crimson Clutter','Polarity','Paracosm Circles','Supersonic Circles','Cybernetic Crescent',
        'Sonic Wave Infinity','Silent Circles'
    ],
    collabDemons: [
        'Zodiac','Limbo','Tidal Wave','Kyouki','The Golden','Abyss of Darkness','Delta Interface','Silent Clubstep','The Jigsaw','Element 111 Rg',
        'Bloodlust','Bloodbath','Tartarus','Avernus','Acheron','Slaughterhouse','KOCMOC','Firework','Thinking Space II','Amethyst',
        'Nhelv','Requiem','Deimos','Artificial Ascent','Digital Descent','Crimson Planet','Trueffet','Cold Sweat','The Hallucination','Edge of Destiny',
        'Sonic Wave Infinity','Ragnarok','Cybernetic Crescent','The Yandere','Visible Ray'
    ],
    modernDemons: [
        'Tidal Wave','Slaughterhouse','Avernus','Acheron','Kyouki','Kenos','Sakupen Circles','Limbo','Thinking Space II','Amethyst',
        'Firework','Abyss of Darkness','KOCMOC','Grief','Trueffet','Cold Sweat','Edge of Destiny','The Yandere','Nhelv','Requiem',
        'The Hallucination','The Flawless','Black Flag','Oblivion','Solar Flare','Silent Acropolis','Visible Ray','Cosmic Cyclone','Arctic Lights','Sakupen Hell'
    ],
    gauntletLevels: [
        'Generation Retro','Scarlet Surge','HeLL','Sidestep','OuterSpace','Magmatic Sanctuary','SLAM','Darkness Keeper','Vibration','Dark Drop',
        'Shock','Fire Aura','Anubis','Chaoz Airflow','Shrill Hallway','Acid Rush','Coaster Mountain','Empyrean','Lustre','Kappaclysm',
        'First Race','Acid Rush II','Chaoz Impact','Crystal Essence','HellGate Menace','Mechanical Showdown','Nowise','Traction','Extinction',
        'CastleMania','The Behemoth','Aperture','Payload','Odyssey','GeoBound','Change of Scene','The Eschaton','Fear Me','High Life',
        'The Furious','Born Survivor','Scarlet Surge','Dark Drop','Fire Aura'
    ],
    mapPackLevels: [
        'The Nightmare','The Lightning Road','Demon Mixed','Insomnia','Speed Racer','Crescendo','Shiver','Impulse','YStep','Problematic',
        'Speed of Light','Retro Circles','DorabaeBasic','Dorabae','DorabaeHope','The Realistic','Demon Forest','X','A','B',
        'C','The Challenge','First Race','V01D','Sled','Stereo Demoness','ReTray','Demon Park','Electroman Adventures v2','Theory of Everything v2',
        'Jumper v2','Clubstep v2','Time Machine v2','Cycles v2','Clutterfunk v2','xStep v2','Polargeist v2','Back on Track v2','Stereo Madness v2','Base After Base v2'
    ],
    platformerLevels: [
        'The Tower','The Sewers','The Cellar','The Secret Hollow','The Challenge','The Tower XXII','The Towerverse','Nautical Nightmares','The Abyss',
        'Delightful Climb','Diamonds For Dashers','CONVOLUTION','Free Solo','Null','ECSTASIS','HYPER GRAVITRON','Jet Lag','I Wanna Be the Guy',
        'Coaster Mountain','The Towerverse','The Lost Gauntlet','A Pretty Easy Demon','Flipswap Factory','Coaster Mountain','Dream Flower','Flamewall',
        'The Abyss','Nautical Nightmares','The Cellar','The Sewers','The Secret Hollow'
    ],
    modernLevels: [
        'Change of Scene','White Space','ispywithmylittleeye','Coaster Mountain','WHAT','HOW','Black Flag','RUST','Mayhem','The Golden',
        'Empyrean','Lustre','Kappaclysm','CastleMania','The Behemoth','Aperture','Payload','Odyssey','GeoBound','Generation Retro',
        'Acheron','Kyouki','Tidal Wave','Limbo','Nhelv','Sakupen Circles','Thinking Space II','Amethyst','Firework','Abyss of Darkness',
        'The Eschaton','The Towerverse','Jet Lag','Flamewall','Coaster Mountain'
    ],
    creatorLevels: [
        'Change of Scene','White Space','ispywithmylittleeye','WHAT','HOW','Coaster Mountain','The Golden','Nhelv','Limbo','Zodiac',
        'Bloodbath','Nine Circles','The Ultimate Phase','Acropolis','ReTray','Problematic','Jawbreaker','Ice Cave','DarnocDynamix','Sonic Wave',
        'Sakupen Hell','Artificial Ascent','Black Blizzard','Phobos','Yatagarasu','Killbot','The Lightning Road','Demon Park','Theory of Skrillex','Stereo Demoness',
        'The Sewers','The Cellar','The Challenge','The Tower XXII','The Abyss'
    ],
    classicLevels: [
        'Stereo Madness','Back on Track','Polargeist','Dry Out','Base After Base',"Can't Let Go",'Jumper','Time Machine','Cycles','xStep',
        'Clutterfunk','Theory of Everything','Electroman Adventures','Clubstep','Electrodynamix','Hexagon Force','Blast Processing','Theory of Everything 2',
        'Geometrical Dominator','Deadlocked','Fingerdash','The Nightmare','The Lightning Road','Demon Mixed','Nine Circles','Bloodbath','Acropolis',
        'ReTray','Problematic','Jawbreaker','Fairydust','The Ultimate Phase','DarnocDynamix','Ice Cave','Stereo Demoness'
    ],
    update22Features: [
        'Platformer Mode','Swing Gamemode','Camera Controls','Event Trigger','Shader Trigger','Area Trigger','Sound Effect Trigger',
        'Keyframe System','Advanced Follow Trigger','Timewarp Trigger','2.2 Music Library','Platformer Checkpoints','Custom Camera Zoom',
        'Camera Offset','Camera Rotation','Camera Edge Control','Camera Guide','Camera Mode','Camera Static','Screen Shake',
        'Bloom Shader','Chromatic Shader','Pixelate Shader','Motion Blur Shader','Glitch Shader','Lens Circle Shader','Lens Blur Shader',
        'Split Screen Shader','Grayscale Shader','Invert Shader','VHS Shader','Posterize Shader','Area Move','Area Rotate','Area Scale',
        'Area Fade','Area Tint','Area Stop','Area Pause','Area Animation','Camera Zoom Trigger','Camera Offset Trigger',
        'Camera Rotate Trigger','Camera Edge Trigger','Camera Mode Trigger','Camera Static Trigger','Song Trigger','SFX Trigger'
    ],
    historyFeatures: [
        'Platformer Mode','Swing gamemode','Camera Controls','Event Trigger','Shader Trigger','Area Trigger','Sound Effect Trigger','Keyframe System',
        'Advanced Follow Trigger','Timewarp Trigger','2.2 Music Library','Platformer Checkpoints','Custom camera zoom','Camera offset','Camera rotation',
        'Camera edge control','Camera guide','Camera mode','Camera static','Screen shake','Bloom effect','Chromatic effect','Pixelate effect','Motion blur',
        'Glitch effect','Lens circle effect','Lens blur effect','Split screen effect','Grayscale effect','Invert effect','VHS effect',
        'Daily Chests','Weekly Demons','Gauntlets','Map Packs','The Vault','Vault of Secrets','Chamber of Time','Treasure Room','Demon difficulty','User Coins',
        'Practice Mode','Level Editor','Online Levels','Creator Points','Featured Levels'
    ],
    historyMilestones: [
        'Geometry Dash launch','Update 1.9','Update 2.0','Update 2.1','Update 2.2','The 2.2 release','The first Gauntlets','The first Map Packs',
        'The Demon List','The Pointercrate Demon List','The 10th Anniversary','The Geometry Dash Awards','The first Daily Level','Weekly Demons',
        'The Treasure Room','The Vault of Secrets','The Chamber of Time','The Wraith','The Platformer update','The NCS Music Library',
        'The first Mythic rating','The first Legendary ratings','The 2.2 level editor changes','The first rated Platformer Demons',
        'The GD Awards','The GDDP','The Challenge List','The Impossible Levels List','The 2.1 release','The 1.9 release',
        'The Geometry Dash World release','The Meltdown release','The SubZero release','The 10-year community anniversary'
    ],
    earlyPlayers: [
        'Riot','Sunix','Andromeda','Etzer','Michigun','Hinds','ToshDeluxe','Zobros','DiamondSplash','Manix648',
        'Knobbelboy','npesta','Diamond','Rori','Guitar','FunnyGame','Viprin','LazerBlitz','Cygnus','Sunix',
        'Jax','Serponge','Darnoc','ZenthicAlpha','Riot','Trusta','Nexus','AeonAir','EVW','Sunix',
        'Sunix','Girly','Mefewe','Rori','Pennutoh'
    ],
    vaultSecrets: [
        'The Vault','Vault of Secrets','Chamber of Time','The Wraith','Glubfub','Octocube','Brain Power','Seven','Check Steam','Cod3breaker',
        'Lenny','Sparky','Spooky','Robotop','Gatekeeper','Scratch','The Challenge','Master Emblem','Demon Guardian','Keymaster',
        'The Vault Keeper','Treasure Room','Demon Keys','Mana Orbs','User Coins','Diamonds','Fire Shards','Ice Shards','Poison Shards','Shadow Shards',
        'Lava Shards','Demon Chest','Daily Chest','Weekly Demon','Secret Shop'
    ],
    competitivePlayers: [
        'Zoink','Doggie','Trick','Riot','npesta','nSwish','Sunix','Cursed','Moldy','FNM04','Knobbelboy','Diamond','DiamondSplash',
        'ToshDeluxe','Michigun','SpaceUK','Bo','Achou','WPopoff','Wasureta','Thunder','Flub','Girly','Rori','Hinds','Etzer',
        'Andromeda','Zobros','Manix648','Pennutoh','Presta','Jeyzor','Technical','Trusta','Mefewe','Sary'
    ],
    musicArtists: [
        'Waterflame','DJ-Nate','DJVI','ForeverBound','F-777','MDK','Step','OcularNebula','Dimrain47','Creo','Boom Kitty','Dex Arson',
        'ParagonX9','Meganeko','Bossfight','Kevin MacLeod','Xtrullor','ColBreakz','Env','Rukkus','Lockyn','Hinkik','Geoplex','Koraii',
        'Camellia','TheFatRat','Teminite','Creo','Nightkilla','EnV','Goukisan','K-391','DJStriden','Steampianist','Panda Eyes',
        'Creo','Shirobon','Chime','Dex Arson','Tobu','Nitro Fun','Darren Styles','Stonebank','Virtual Riot','Pegboard Nerds','Tristam','Feint'
    ],
    libraryArtists: [
        'MDK','Boom Kitty','F-777','Bossfight','Hinkik','Creo','Camellia','ColBreakz','Koraii','Geoplex','TheFatRat','Teminite',
        'Dex Arson','DJ-Nate','Waterflame','DJVI','ForeverBound','Xtrullor','Meganeko','ParagonX9','OcularNebula','Step','Rukkus',
        'Lockyn','Nightkilla','Env','Panda Eyes','Chime','Tobu','Nitro Fun','Stonebank','Feint','Tristam','Virtual Riot','Pegboard Nerds'
    ],
    classicArtists: [
        'DJVI','Waterflame','DJ-Nate','ForeverBound','F-777','Step','TheFatRat','Xtrullor','Rukkus','ParagonX9',
        'Dimrain47','Meganeko','OcularNebula','Lockyn','Hinkik','Boom Kitty','MDK','Creo','Dex Arson','Bossfight',
        'Kevin MacLeod','Goukisan','Nightkilla','Tobu','Panda Eyes','Chime','Shirobon','Nitro Fun','Tristam','Feint'
    ],
    musicTracks: [
        'At the Speed of Light','Sonic Blaster','Surface','Operation: Evolution','The Falling Mysts','Infernoplex','Twilight Techno',
        'Midnight Siege','Duality','The Disturbance','Buzztone Symphony','A Spectrum Wind','Dimension','Aura','Carnivores','Nautilus',
        'Octane','Outlaw','Red Haze','Exosphere','Epilogue','Glorious Morning','Jumper','Time Machine','Clutterfunk','Blast Processing',
        'Geometrical Dominator','Electroman Adventures','Stereo Madness','Back on Track','Polargeist','Dry Out','Base After Base',
        "Can't Let Go",'Cycles','xStep','Theory of Everything','Electrodynamix','Hexagon Force','Deadlocked','Fingerdash','Dash'
    ],
    officialTracks: [
        'Stereo Madness','Back on Track','Polargeist','Dry Out','Base After Base',"Can't Let Go",'Jumper','Time Machine','Cycles','xStep',
        'Clutterfunk','Theory of Everything','Electroman Adventures','Clubstep','Electrodynamix','Hexagon Force','Blast Processing',
        'Theory of Everything 2','Geometrical Dominator','Deadlocked','Fingerdash','Dash','The Tower','The Sewers','The Cellar','The Secret Hollow'
    ],
    cameraEffects: [
        'Camera Trigger','Camera Zoom Trigger','Camera Offset Trigger','Camera Rotate Trigger','Camera Edge Trigger','Camera Mode Trigger',
        'Camera Static Trigger','Camera Guide','Camera Zoom','Camera Offset','Camera Rotation','Camera Edge Control','Camera Mode',
        'Camera Static','Shader Trigger','Area Trigger','Area Move Trigger','Area Rotate Trigger','Area Scale Trigger','Area Fade Trigger',
        'Area Tint Trigger','Area Stop Trigger','Area Pause Trigger','Area Animation Trigger','Bloom Shader','Chromatic Shader',
        'Pixelate Shader','Motion Blur Shader','Glitch Shader','Lens Circle Shader','Lens Blur Shader','Split Screen Shader',
        'Grayscale Shader','Invert Shader','VHS Shader','Posterize Shader'
    ],
    mechanics: [
        'Cube','Ship','Ball','UFO','Wave','Robot','Spider','Swing','Jetpack','Dual Mode','Mini Mode','Platformer Mode',
        'Yellow Orb','Pink Orb','Red Orb','Green Orb','Blue Orb','Black Orb','Dash Orb','Spider Orb','Teleport Orb','Yellow Dash Ring',
        'Green Dash Ring','Magenta Dash Ring','Blue Gravity Portal','Yellow Gravity Portal','Speed Portal','Size Portal','Dual Portal',
        'Mirror Portal','Teleport Portal','Reverse Portal','Swing Portal','Mini Portal','Move Trigger','Rotate Trigger','Alpha Trigger',
        'Pulse Trigger','Toggle Trigger','Spawn Trigger','Follow Trigger','Animate Trigger','Touch Trigger','Count Trigger','Pickup Trigger',
        'Collision Trigger','Camera Trigger','Shader Trigger','Area Trigger','Event Trigger','Timewarp Trigger','Keyframe System'
    ],
    triggers: [
        'Move Trigger','Rotate Trigger','Alpha Trigger','Pulse Trigger','Toggle Trigger','Spawn Trigger','Follow Trigger','Animate Trigger',
        'Touch Trigger','Count Trigger','Pickup Trigger','Collision Trigger','Instant Count Trigger','Item Edit Trigger','Item Compare Trigger',
        'Random Trigger','Sequence Trigger','Advanced Follow Trigger','Keyframe Trigger','Event Trigger','Sound Effect Trigger','Song Trigger',
        'Timewarp Trigger','Camera Zoom Trigger','Camera Offset Trigger','Camera Rotate Trigger','Camera Edge Trigger','Camera Mode Trigger',
        'Camera Static Trigger','Shader Trigger','Area Move Trigger','Area Rotate Trigger','Area Scale Trigger','Area Fade Trigger',
        'Area Tint Trigger','Area Stop Trigger','Area Pause Trigger','Area Animation Trigger','Spawn Loop','Gradient Trigger'
    ],
    orbsPortals: [
        'Yellow Orb','Pink Orb','Red Orb','Green Orb','Blue Orb','Black Orb','Dash Orb','Spider Orb','Teleport Orb','Multi-Activate Orb',
        'Yellow Dash Ring','Green Dash Ring','Magenta Dash Ring','Blue Gravity Portal','Yellow Gravity Portal','Speed Portal','Size Portal',
        'Dual Portal','Mirror Portal','Teleport Portal','Reverse Portal','Swing Portal','Mini Portal','Cube Portal','Ship Portal',
        'Ball Portal','UFO Portal','Wave Portal','Robot Portal','Spider Portal','Platformer Portal','Dash Ring'
    ],
    editorTools: [
        'Build Tab','Edit Tab','Delete Tab','Free Move','Scale','Rotate','Groups','Editor Layers','Copy and Paste','Copy Values',
        'Select Filter','Edit Group','Edit Object','Snap to Grid','Swipe','Build Helper','Color Channels','Group IDs','Z Layers',
        'Z Order','Lock to Player X','Lock to Player Y','Follow Player Y','Editor Preview','Level Settings','Song Settings','Guidelines',
        'Start Positions','Object History','Smart Objects','Custom Objects','Prefab System','Keyframe System','Free Move Mode'
    ],
    communityPlayers: [
        'Zoink','Doggie','Trick','Riot','npesta','nSwish','Sunix','Cursed','Moldy','FNM04','Knobbelboy','Diamond','DiamondSplash',
        'ToshDeluxe','Michigun','SpaceUK','Bo','Achou','WPopoff','Wasureta','Thunder','Flub','Girly','Rori','Hinds','Etzer',
        'Andromeda','Zobros','Manix648','Pennutoh','Technical','Guitar','Nexus','AeonAir','Trusta','Presta','Jeyzor','Wulzy','Jax','Evw','Evans'
    ],
    communityCreators: [
        'FunnyGame','JonathanGD','Viprin','Serponge','KrmaL','Spu7nix','Bli','Michigun','Darnoc','Etzer','ZenthicAlpha','Experience D',
        'Usermatt18','GDSheriff','Neigefeu','MoreRME','Optical','Crohn44','2003Dev','XenderGame','Voxicat','Moffe','Danzmen','Partition',
        'Darwin','Guitar','Nock Em','Jax','Rukkus','Sunix','Pennutoh','LazerBlitz','LIMBO','GDSheriff','Krazyman50','Lemons','Rustam'
    ],
    youtubers: [
        'GD Colon','AeonAir','EricVanWilderman','Wulzy','Vortrox','Nexus','Technical','Partition','Samifying','Luqualizer',
        'Juniper','GuitarHeroStyles','GD News','LordVaderCraft','EVW','Npesta','Bgram','Viprin','Riot','Knobbelboy',
        'ToshDeluxe','DanZmen','Cvolton','Wasureta','Jeyzor','GD Max','GDSheriff','Wulzy','AeonAir','Nexus','GD Colon','Technical'
    ],
    modsTools: [
        'Geode','Mega Hack','BetterEdit','QOLMod','FPS Bypass','Click Between Frames','Auto Nong','Icon Hack','GDHM','GDShare',
        'Prism Menu','Texture Loader','Jukebox','BetterInfo','Better Progression','GDMO','Mega Overlay','Creator Search','Level Thumbnails',
        'Song Bypass','NONG','Editor Extension','Better Pause','Practice Music Hack','Globed','Replay Mod','ZBot','OpenHack','Eclipse Menu','GDMegaOverlay'
    ],
    communitySites: [
        'Pointercrate','AREDL','GDDP','Geometry Dash Wiki','Challenge List','Impossible Levels List','The Shitty List','GD Browser','SNALIST',
        'GD Stats Viewer','Pointercrate Stats Viewer','GDBrowser','GD Ladder','GDShare','GDPS Hub','Geode SDK',
        'Newgrounds','The GD Awards','The Demonlist','The GDDP','The Challenge List','The Impossible Levels List','The Map Pack List',
        'The Gauntlet List','Geometry Dash Lite','GD Colon'
    ],
    communityTerms: [
        'GG','Noclip','Fluke','Choke','CPS','Nerve Control','First Victor','Frame Perfect','TAS','Click Between Frames','1-attempt',
        '0-100','100%','Demon','Extreme Demon','Layout','Verifier','Victor','Showcase','Copyable','High Refresh Rate','60 Hz',
        'Progress','Run','Raw Footage','Macro','Startpos','Practice Run','NONG','FPS Bypass','Flick','Wave Spam','Straight Fly'
    ],
    communityMemes: [
        'Congregation','WHAT','Limbo Keys','Fire in the Hole','Loss','Ispy','The Rock','Among Us','Sakupen Circles','Check Steam',
        'Dash Spider','Back on Track',"Can't Let Go",'Deadlocked','Theory of Everything 2','Slaughterhouse','Stereo Madness',
        'Fire in the Hole','The Tower','Congregation Jumpscare','GD Colon','The Wulzy Effect','Dash Coin','Demon Face',
        'Among Us Cube','The Rock Face','Limbo Keys','Check Steam','The Nightmare','The Lightning Road'
    ]
};

const EXPANDED_SPECS = [
    // Demonlists & competitive
    ['dl-extra-01','demonlists','Name a Demon that has appeared on a major Geometry Dash Demon List.','demons',0],
    ['dl-extra-02','demonlists','Name a well-known Extreme Demon.','demons',8],
    ['dl-extra-03','demonlists','Name a classic Demon from an earlier era of Geometry Dash.','classicDemons',0],
    ['dl-extra-04','demonlists','Name an Extreme Demon known for a difficult wave section.','waveDemons',0],
    ['dl-extra-05','demonlists','Name a level inspired by the Nine Circles style.','nineCircles',0],
    ['dl-extra-06','demonlists','Name a large Geometry Dash Demon collaboration.','collabDemons',0],
    ['dl-extra-07','demonlists','Name a Demon known for a difficult verification.','demons',16],
    ['dl-extra-08','demonlists','Name a Demon that has been ranked highly by the community.','modernDemons',0],
    ['dl-extra-09','demonlists','Name an Extreme Demon that competitive players often talk about.','demons',24],
    ['dl-extra-10','demonlists','Name a famous Demon from the modern Geometry Dash era.','modernDemons',4],
    ['dl-extra-11','demonlists','Name another Extreme Demon with a major wave section.','waveDemons',4],
    ['dl-extra-12','demonlists','Name an iconic Demon from Geometry Dash history.','classicDemons',5],
    ['dl-extra-13','demonlists','Name a Demon made by a group of creators.','collabDemons',5],
    ['dl-extra-14','demonlists','Name a player known for beating or verifying very hard Demons.','competitivePlayers',0],

    // Levels & creators
    ['lv-extra-01','levels','Name a level from an official Geometry Dash Gauntlet.','gauntletLevels',0],
    ['lv-extra-02','levels','Name a classic community-made Geometry Dash level.','mapPackLevels',0],
    ['lv-extra-03','levels','Name a level made for Platformer Mode.','platformerLevels',0],
    ['lv-extra-04','levels','Name a well-known level from the 2.2 era.','modernLevels',0],
    ['lv-extra-05','levels','Name a level by a recognizable Geometry Dash creator.','creatorLevels',0],
    ['lv-extra-06','levels','Name an iconic community-made Geometry Dash level.','classicLevels',0],
    ['lv-extra-07','levels','Name another level from an official Gauntlet.','gauntletLevels',8],
    ['lv-extra-08','levels','Name another classic community-made Geometry Dash level.','mapPackLevels',7],
    ['lv-extra-09','levels','Name a rated level known for its visuals or effects.','modernLevels',6],
    ['lv-extra-10','levels','Name a level by a creator known for unusual gameplay.','creatorLevels',7],
    ['lv-extra-11','levels','Name a classic level that many Geometry Dash players recognize.','classicLevels',6],
    ['lv-extra-12','levels','Name another level with Platformer Mode gameplay.','platformerLevels',4],
    ['lv-extra-13','levels','Name a popular level released in the modern 2.2 era.','modernLevels',8],
    ['lv-extra-14','levels','Name another level from a Geometry Dash Gauntlet.','gauntletLevels',15],

    // GD history & eras
    ['hs-extra-01','history','Name a feature introduced in Geometry Dash 2.2.','update22Features',0],
    ['hs-extra-02','history','Name a feature from a major Geometry Dash update.','historyFeatures',7],
    ['hs-extra-03','history','Name another feature introduced in Geometry Dash 2.2.','update22Features',9],
    ['hs-extra-04','history','Name an important event or milestone in Geometry Dash history.','historyMilestones',0],
    ['hs-extra-05','history','Name a well-known player or creator from the early Geometry Dash community.','earlyPlayers',0],
    ['hs-extra-06','history','Name a level that helped define an earlier era of Geometry Dash.','classicLevels',0],
    ['hs-extra-07','history','Name a secret, collectible, or hidden feature in Geometry Dash.','vaultSecrets',0],
    ['hs-extra-08','history','Name an important Geometry Dash community milestone.','historyMilestones',6],
    ['hs-extra-09','history','Name a gameplay or editor change from a major update.','historyFeatures',19],
    ['hs-extra-10','history','Name a moment or project from Geometry Dash history.','historyMilestones',12],
    ['hs-extra-11','history','Name a feature that changed how Geometry Dash levels are built.','historyFeatures',3],
    ['hs-extra-12','history','Name an early Geometry Dash player who became well known.','earlyPlayers',6],
    ['hs-extra-13','history','Name a secret or collectible feature in Geometry Dash.','vaultSecrets',5],
    ['hs-extra-14','history','Name a very difficult Demon that became part of Geometry Dash history.','demons',0],

    // Music & artists
    ['mu-extra-01','music','Name a Newgrounds artist whose music is used in Geometry Dash.','musicArtists',0],
    ['mu-extra-02','music','Name an artist whose music can be played in Geometry Dash.','libraryArtists',0],
    ['mu-extra-03','music','Name an artist known for classic Geometry Dash music.','classicArtists',0],
    ['mu-extra-04','music','Name a song that is used in a Geometry Dash level.','musicTracks',0],
    ['mu-extra-05','music','Name a music artist whose songs are popular in Geometry Dash levels.','musicArtists',9],
    ['mu-extra-06','music','Name another artist whose music can be played in Geometry Dash.','libraryArtists',5],
    ['mu-extra-07','music','Name a composer associated with older Geometry Dash levels.','classicArtists',6],
    ['mu-extra-08','music','Name a track that Geometry Dash players may recognize.','musicTracks',7],
    ['mu-extra-09','music','Name an electronic music artist used in Geometry Dash.','musicArtists',17],
    ['mu-extra-10','music','Name an artist whose music appears in Geometry Dash.','libraryArtists',9],
    ['mu-extra-11','music','Name a track used in a well-known Geometry Dash level.','musicTracks',13],
    ['mu-extra-12','music','Name a Newgrounds artist linked to classic GD levels.','classicArtists',12],
    ['mu-extra-13','music','Name a composer whose music appears in rated Demons.','musicArtists',22],
    ['mu-extra-14','music','Name a song or soundtrack used by Geometry Dash creators.','musicTracks',19],

    // Game knowledge & mechanics
    ['kn-extra-01','mechanics','Name a gameplay mode, orb, portal, or mechanic in Geometry Dash.','mechanics',0],
    ['kn-extra-02','mechanics','Name a trigger in the Geometry Dash level editor.','triggers',0],
    ['kn-extra-03','mechanics','Name an orb, dash ring, or portal interaction in Geometry Dash.','orbsPortals',0],
    ['kn-extra-04','mechanics','Name a tool or feature in the Geometry Dash editor.','editorTools',0],
    ['kn-extra-05','mechanics','Name a gameplay or editor feature introduced in Update 2.2.','update22Features',0],
    ['kn-extra-06','mechanics','Name a trigger used to control objects in a level.','triggers',7],
    ['kn-extra-07','mechanics','Name a portal type or orb used during gameplay.','orbsPortals',5],
    ['kn-extra-08','mechanics','Name a feature that level creators can use in the editor.','editorTools',6],
    ['kn-extra-09','mechanics','Name a mechanic that changes how a level plays.','mechanics',10],
    ['kn-extra-10','mechanics','Name a 2.2 trigger or camera control.','triggers',12],
    ['kn-extra-11','mechanics','Name another orb, ring, or portal in Geometry Dash.','orbsPortals',8],
    ['kn-extra-12','mechanics','Name an editor tool or object-setting feature.','editorTools',12],
    ['kn-extra-13','mechanics','Name a camera, area, or shader effect trigger in Geometry Dash 2.2.','cameraEffects',0],
    ['kn-extra-14','mechanics','Name another trigger available in the Geometry Dash editor.','triggers',16],

    // Community & culture
    ['cm-extra-01','community','Name a well-known Geometry Dash player.','communityPlayers',0],
    ['cm-extra-02','community','Name a Geometry Dash level creator.','communityCreators',0],
    ['cm-extra-03','community','Name a YouTuber who makes Geometry Dash videos.','youtubers',0],
    ['cm-extra-04','community','Name a mod or modding tool used by Geometry Dash players.','modsTools',0],
    ['cm-extra-05','community','Name a website or online resource used by the GD community.','communitySites',0],
    ['cm-extra-06','community','Name a term commonly used by Geometry Dash players.','communityTerms',0],
    ['cm-extra-07','community','Name a meme or running joke from the Geometry Dash community.','communityMemes',0],
    ['cm-extra-08','community','Name a Geometry Dash event, award, or community project.','historyMilestones',0],
    ['cm-extra-09','community','Name another well-known Geometry Dash player.','communityPlayers',8],
    ['cm-extra-10','community','Name a creator known for making memorable GD levels.','communityCreators',7],
    ['cm-extra-11','community','Name a Geometry Dash content creator or video maker.','youtubers',6],
    ['cm-extra-12','community','Name another tool or mod used by the GD community.','modsTools',5],
    ['cm-extra-13','community','Name a community website, list, or statistics resource.','communitySites',4],
    ['cm-extra-14','community','Name another phrase or term used by Geometry Dash players.','communityTerms',7]
];

const EXTRA_TIER_PATTERN = [10,10,15,15,30,30,30,60,60,85,85,100];
function extraAnswers(bankName, offset, seed) {
    const pool = EXPANDED_BANKS[bankName] || [];
    const seen = new Set();
    const uniquePool = pool.filter(name => {
        const key = String(name).trim().toLowerCase();
        if (!key || seen.has(key)) return false;
        seen.add(key);
        return true;
    });
    const count = Math.min(36, uniquePool.length);
    const selected = Array.from({ length: count }, (_, index) => uniquePool[(offset + index) % uniquePool.length]);
    return selected.map((name, index) => A(name, EXTRA_TIER_PATTERN[(index * 5 + seed) % EXTRA_TIER_PATTERN.length], ...(EXTRA_ALIASES[name] || [])));
}
const EXTRA_ALIASES = {
    'Bloodbath':['BB'],
    'Tidal Wave':['TW','Tidalwave'],
    'Slaughterhouse':['SLH'],
    'Sonic Wave':['SW'],
    'Sonic Wave Infinity':['SWI'],
    'Nine Circles':['NC'],
    'Sakupen Circles':['SKC'],
    'Silent Clubstep':['SCS'],
    'Thinking Space II':['TS2','Thinking Space 2'],
    'Abyss of Darkness':['AOD'],
    'Theory of Everything 2':['ToE2','ToE 2'],
    "Can't Let Go":["Can't Let Go",'CLG'],
    'Back on Track':['BOT'],
    'EricVanWilderman':['EVW'],
    'Click Between Frames':['CBF'],
    'At the Speed of Light':['ATOSL'],
    'Among Us':['Amongus'],
    'Check Steam':['Checksteam']
};
export const QUESTIONS = [
    ...BASE_QUESTIONS,
    ...EXPANDED_SPECS.map(([id, category, prompt, bank, offset], index) => ({
        id, category, prompt, answers: extraAnswers(bank, offset, index)
    }))
];

export const PACKS = [
    { id:'dl-01', category:'demonlists', name:'Former #1s & Demonlist Legends', description:'The old and new rulers of the Demonlist.' },
    { id:'dl-02', category:'demonlists', name:'Wave Demons & Nine Circles', description:'Wave-heavy demons, circles, and their lineage.' },
    { id:'dl-03', category:'demonlists', name:'Verifiers & Modern Extremes', description:'Players, platformers, megacollabs, and 2.2 demons.' },
    { id:'lv-01', category:'levels', name:'RobTop Levels & Spin-Offs', description:'Official main levels, Meltdown, World, and SubZero.' },
    { id:'lv-02', category:'levels', name:'Creators & Classic Levels', description:'Famous creators and community-defining levels.' },
    { id:'lv-03', category:'levels', name:'Gauntlets & Platformers', description:'Curated official gauntlet and platformer knowledge.' },
    { id:'hs-01', category:'history', name:'The Early Eras', description:'Classic updates, early demons, and veteran players.' },
    { id:'hs-02', category:'history', name:'Update 2.2 & Beyond', description:'Modern features, milestones, and spin-offs.' },
    { id:'hs-03', category:'history', name:'Impossible & Legendary', description:'Impossible levels, community sagas, and milestones.' },
    { id:'mu-01', category:'music', name:'Classic Newgrounds', description:'The artists who shaped classic Geometry Dash.' },
    { id:'mu-02', category:'music', name:'Official Soundtracks', description:'Main levels, 2.2 library artists, and songs.' },
    { id:'mu-03', category:'music', name:'Electronic Deep Cuts', description:'Classic electronic artists and less obvious picks.' },
    { id:'kn-01', category:'mechanics', name:'Gamemodes & Orbs', description:'Movement, vehicles, orbs, and portals.' },
    { id:'kn-02', category:'mechanics', name:'Triggers & Editor', description:'Classic editor tools and modern triggers.' },
    { id:'kn-03', category:'mechanics', name:'Secrets & Speed', description:'Vaults, codes, speed portals, and hidden mechanics.' },
    { id:'cm-01', category:'community', name:'Creators & Top Players', description:'The faces behind the hardest completions and videos.' },
    { id:'cm-02', category:'community', name:'Mods & Community Tools', description:'The software and sites GD players use.' },
    { id:'cm-03', category:'community', name:'Memes & Community History', description:'The language, jokes, and events of Geometry Dash.' },
];
export function getQuestion(id) { return QUESTIONS.find(q => q.id === id) || null; }
export function getCategory(id) { return CATEGORIES.find(c => c.id === id) || CATEGORIES[0]; }
export function getPackQuestions(packId) {
    const pack = PACKS.find(p => p.id === packId);
    if (!pack) return [];
    const secondary = {
        'dl-01':'history','dl-02':'levels','dl-03':'community',
        'lv-01':'music','lv-02':'history','lv-03':'mechanics',
        'hs-01':'demonlists','hs-02':'mechanics','hs-03':'community',
        'mu-01':'levels','mu-02':'history','mu-03':'community',
        'kn-01':'levels','kn-02':'history','kn-03':'music',
        'cm-01':'demonlists','cm-02':'music','cm-03':'mechanics',
    }[packId];
    const stableSort = list => [...list].sort((a, b) => {
        const hash = value => Array.from((packId + ':' + value).toLowerCase()).reduce((sum, char) => (sum * 31 + char.charCodeAt(0)) >>> 0, 7);
        return hash(a.id) - hash(b.id);
    });
    const primary = stableSort(QUESTIONS.filter(q => q.category === pack.category)).slice(0, 5);
    const extras = stableSort(QUESTIONS.filter(q => q.category === secondary)).slice(0, 2);
    return [...primary, ...extras].map(q => q.id);
}
