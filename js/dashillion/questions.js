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
export const QUESTIONS = [
    { id:'dl-former-top1', category:'demonlists', prompt:'Name a current or former classic Pointercrate Demonlist Top 1 level.', answers:[
        A('Bloodbath',10,'bb'), A('Tidal Wave',10,'tw','tidalwave'), A('Slaughterhouse',10,'slh'), A('Tartarus',10),
        A('Sonic Wave',15,'sw'), A('Acheron',15), A('Avernus',15), A('Zodiac',15),
        A('Cataclysm',30,'cata'), A('Bloodlust',30), A('The Golden',30), A('Kenos',30),
        A('GRIEF',30), A('Society',30), A('Thinking Space II',30,'ts2'), A('Amethyst',30),
        A('Firework',60), A('Abyss of Darkness',60,'aod'), A('Digital Descent',60,'dd'), A('Erebus',60),
        A('Phobos',85), A('Stalemate Redux',85), A('Sakupen Hell',85,'sh'), A('Plasma Pulse Finale',85,'ppf'),
        A('Silent Clubstep',100,'scs'), A('Demon Park',100), A('Theory of Skrillex',100,'tos'), A('Element 111 Rg',100)
    ]},
    { id:'dl-nine-circles', category:'demonlists', prompt:'Name a Nine Circles-themed Demon.', answers:[
        A('Nine Circles',10,'nc'), A('Sonic Wave',10,'sw'), A('Down Bass',30), A('The Realistic',30), A('Crimson Clutter',60,'cc'), A('Bausha Vortex',60,'bv'), A('Fear Me',85), A('Pulsar',85), A('Classical',100), A('Quasar',100)
    ]},
    { id:'dl-wave', category:'demonlists', prompt:'Name an Extreme Demon known for its wave gameplay.', answers:[
        A('Sonic Wave',10,'sw'), A('Slaughterhouse',10,'slh'), A('Sakupen Circles',15,'skc'), A('Troll Level',30), A('Arctic Lights',60), A('Cosmic Cyclone',60), A('Auditory Breaker',85), A('The Golden',30), A('Silent Clubstep',85,'scs'), A('Sonic Wave Infinity',100,'swi')
    ]},
    { id:'dl-classic-extreme', category:'demonlists', prompt:'Name a classic or historically significant Extreme Demon.', answers:[
        A('Cataclysm',10,'cata'), A('Bloodbath',10,'bb'), A('Aftermath',15), A('Yatagarasu',30,'yata'), A('Erebus',60), A('Artificial Ascent',60,'aa'), A('Phobos',85), A('Sakupen Hell',85), A('Demon Park',100), A('Theory of Skrillex',100,'tos')
    ]},
    { id:'dl-verifier', category:'demonlists', prompt:'Name a well-known Geometry Dash Demonlist player or verifier.', answers:[
        A('Zoink',10), A('Doggie',10), A('Trick',10), A('Riot',15), A('npesta',30), A('Knobbelboy',30,'kb'), A('Diamond',60), A('Cursed',60), A('KingSammelot',85), A('MatMart',100)
    ]},
    { id:'dl-platformer', category:'demonlists', prompt:'Name a notable Geometry Dash Platformer Demon.', answers:[
        A('Nautical Nightmares',10), A('The Abyss',15), A('delightful climb',15), A('Diamonds For Dashers',30),
        A('CONVOLUTION',30), A('The Tower XXII',30,'tower xxii'), A('Free Solo',60), A('Null',60),
        A('ECSTASIS',85), A('HYPER GRAVITRON',85), A('Jet Lag',100), A('i wanna be the guy',100,'iwbtg')
    ]},
    { id:'dl-megacollab', category:'demonlists', prompt:'Name an Extreme Demon known as a major collaboration or megacollab.', answers:[
        A('Limbo',10), A('Tidal Wave',15,'tw'), A('Zodiac',15), A('Kyouki',30), A('The Golden',30), A('Abyss of Darkness',60,'aod'), A('Delta Interface',60), A('Silent Clubstep',85,'scs'), A('The Jigsaw',85), A('Element 111 Rg',100)
    ]},

    { id:'lv-robtop-main', category:'levels', prompt:'Name an official RobTop main level.', answers:[
        A('Stereo Madness',10,'stereo'), A('Back on Track',10,'bot'), A('Polargeist',10),
        A('Base After Base',15,'bab'), A('Cant Let Go',15,'clg'), A('Time Machine',15),
        A('Cycles',30), A('Clutterfunk',30), A('Theory of Everything',30,'toe'), A('xStep',30),
        A('Electroman Adventures',60,'ema'), A('Clubstep',60), A('Electrodynamix',60), A('Hexagon Force',60),
        A('Blast Processing',85), A('Geometrical Dominator',85), A('Deadlocked',85),
        A('Fingerdash',100), A('Dash',100)
    ]},
    { id:'lv-spin-off', category:'levels', prompt:'Name a version of Geometry Dash released by RobTop.', answers:[
        A('Geometry Dash',10,'gd','full version'), A('Geometry Dash Lite',10,'lite','gd lite'),
        A('Geometry Dash Meltdown',30,'meltdown'), A('Geometry Dash World',30,'world'),
        A('Geometry Dash SubZero',30,'subzero','sub zero')
    ]},
    { id:'lv-gauntlet', category:'levels', prompt:'Name a level featured in an official Geometry Dash Gauntlet.', answers:[
        A('Generation Retro',10), A('Scarlet Surge',10), A('HeLL',10), A('Sidestep',10), A('OuterSpace',10),
        A('Magmatic Sanctuary',15), A('SLAM',15), A('Darkness Keeper',15), A('Vibration',15), A('Dark Drop',15), A('Shock',15),
        A('Fire Aura',30), A('Anubis',30), A('Chaoz Airflow',30), A('Shrill Hallway',30), A('Acid Rush',30), A('Coaster Mountain',30),
        A('Empyrean',60), A('Lustre',60), A('Kappaclysm',60), A('First Race',60), A('Acid Rush II',60), A('Chaoz Impact',60), A('Crystal Essence',60), A('HellGate Menace',60),
        A('Mechanical Showdown',85), A('Nowise',85), A('Traction',85), A('Extinction',85), A('CastleMania',85), A('The Behemoth',85), A('Aperture',85),
        A('Payload',100), A('Odyssey',100), A('GeoBound',100), A('Change of Scene',100)
    ]},
    { id:'lv-creators', category:'levels', prompt:'Name a recognizable Geometry Dash level creator.', answers:[
        A('FunnyGame',10), A('JonathanGD',10), A('Viprin',15), A('Serponge',30), A('KrmaL',30), A('Spu7nix',60), A('Bli',60), A('Michigun',85), A('Darnoc',85), A('Etzer',100)
    ]},
    { id:'lv-iconic', category:'levels', prompt:'Name an iconic classic Geometry Dash level.', answers:[
        A('Bloodbath',10), A('Nine Circles',10,'nc'), A('The Ultimate Phase',15,'tup'), A('Acropolis',30), A('ReTray',30), A('Problematic',60), A('Jawbreaker',60), A('Ice Cave',85), A('DarnocDynamix',85), A('Theory of Skrillex',100)
    ]},
    { id:'lv-platformer-level', category:'levels', prompt:'Name an official or notable Geometry Dash platformer level.', answers:[
        A('The Tower',10), A('The Sewers',15), A('The Cellar',30), A('The Secret Hollow',30),
        A('The Challenge',60), A('The Tower XXII',60,'tower xxii'), A('The Abyss',85),
        A('The Towerverse',85), A('Coaster Mountain',100), A('Jet Lag',100)
    ]},
    { id:'lv-rated-level', category:'levels', prompt:'Name a rated Geometry Dash level by a creator known for distinctive effects or gameplay.', answers:[
        A('WHAT',10), A('HOW',15), A('Change of Scene',30), A('White Space',30), A('ispywithmylittleeye',60), A('Coaster Mountain',60), A('Black Flag',85), A('RUST',85), A('Mayhem',100), A('The Golden',100)
    ]},

    { id:'hs-updates', category:'history', prompt:'Name a major Geometry Dash update version.', answers:[
        A('1.9',10), A('2.0',10), A('2.1',15), A('2.2',15), A('1.8',30), A('1.7',30), A('1.6',60), A('1.5',60), A('1.4',85), A('1.0',100)
    ]},
    { id:'hs-2-2', category:'history', prompt:'Name a feature introduced in Geometry Dash 2.2.', answers:[
        A('Platformer Mode',10,'platformer'), A('Swing',15,'swing copter'), A('Camera Controls',30,'camera'), A('Event Trigger',30), A('Shader Trigger',60), A('Area Trigger',60), A('Sound Effect Trigger',85,'sfx trigger'), A('Keyframe System',85,'keyframes'), A('Advanced Follow Trigger',100), A('Timewarp Trigger',100)
    ]},
    { id:'hs-old-demons', category:'history', prompt:'Name a famous early-era Geometry Dash Demon.', answers:[
        A('Clubstep',10), A('Theory of Everything 2',10,'toe2','toe 2'), A('Deadlocked',15), A('Demon Park',30), A('The Nightmare',30), A('The Lightning Road',60), A('Demon Mixed',60), A('Silent Clubstep',85), A('Ice Cave',85), A('Extreme Park',100)
    ]},
    { id:'hs-classic-players', category:'history', prompt:'Name a Geometry Dash player associated with the early community.', answers:[
        A('Riot',10), A('Sunix',15), A('Andromeda',30), A('Etzer',30), A('Michigun',60), A('Hinds',60), A('ToshDeluxe',85), A('Zobros',85), A('DiamondSplash',100), A('Manix648',100)
    ]},
    { id:'hs-milestones', category:'history', prompt:'Name a major milestone or iconic event in Geometry Dash history.', answers:[
        A('Update 2.1',10), A('Update 2.2',10), A('The Demon List',15), A('The Gauntlets',30), A('The Map Packs',30), A('Geometry Dash World',60), A('The Chamber of Time',60), A('The Vault of Secrets',85), A('The Wraith',85), A('Geometry Dash 10th Anniversary',100,'gd10')
    ]},
    { id:'hs-impossible', category:'history', prompt:'Name a famous impossible or formerly impossible Geometry Dash level.', answers:[
        A('Silent Clubstep',10,'scs'), A('Troll Level',15), A('Ton 618',30), A('Silent Circles',30), A('The Golden',60), A('Acheron',60), A('Grief',85), A('KOCMOC',85), A('Element 111 Rg',100), A('Sakupen Circles',100,'skc')
    ]},
    { id:'hs-spin-offs', category:'history', prompt:'Name an official Geometry Dash spin-off game.', answers:[
        A('Geometry Dash Lite',10), A('Geometry Dash Meltdown',15), A('Geometry Dash World',30), A('Geometry Dash SubZero',30), A('Geometry Dash Breeze',60), A('Geometry Dash Quest',85), A('Geometry Dash Boomlings',85), A('Geometry Dash Maze',100), A('Geometry Dash Jump',100), A('Geometry Dash (full version)',10,'full version')
    ]},

    { id:'mu-artists', category:'music', prompt:'Name a Newgrounds artist with music used in Geometry Dash.', answers:[
        A('Waterflame',10), A('DJ-Nate',10,'djnate'), A('DJVI',10), A('ForeverBound',10),
        A('F-777',15,'f777'), A('MDK',15), A('Step',15), A('OcularNebula',15),
        A('Dimrain47',30), A('Creo',30), A('Boom Kitty',30), A('Dex Arson',30),
        A('ParagonX9',60), A('Meganeko',60), A('Bossfight',60), A('Kevin MacLeod',60),
        A('Xtrullor',85), A('ColBreakz',85), A('Env',85), A('Rukkus',85),
        A('Lockyn',100), A('Hinkik',100), A('Geoplex',100), A('Koraii',100)
    ]},
    { id:'mu-ncs', category:'music', prompt:'Name an artist whose music appears in the Geometry Dash 2.2 music library.', answers:[
        A('MDK',10), A('Boom Kitty',15), A('Bossfight',30), A('Hinkik',30), A('Creo',30), A('Camellia',60), A('ColBreakz',60), A('Koraii',85), A('Geoplex',100), A('OcularNebula',100)
    ]},
    { id:'mu-songs', category:'music', prompt:'Name a song or track associated with an official RobTop level.', answers:[
        A('Stereo Madness',10), A('Back on Track',10), A('Polargeist',15), A('Dry Out',30), A('Base After Base',30), A('Cant Let Go',60), A('Jumper',60), A('Time Machine',85), A('Cycles',85), A('xStep',100)
    ]},
    { id:'mu-dimrain', category:'music', prompt:'Name a track by Dimrain47.', answers:[
        A('At the Speed of Light',10,'atosl'), A('Surface',15), A('Operation: Evolution',15,'operation evolution'),
        A('The Falling Mysts',30), A('Infernoplex',30), A('Twilight Techno',60), A('Midnight Siege',60),
        A('Duality',60), A('The Disturbance',85), A('The Kriotube',85), A('Buzztone Symphony',100), A('A Spectrum Wind',100)
    ]},
    { id:'mu-2-2-artists', category:'music', prompt:'Name an artist featured in the Geometry Dash 2.2 official music library.', answers:[
        A('MDK',10), A('Boom Kitty',15), A('F-777',15), A('Bossfight',30), A('Dex Arson',30), A('Camellia',60), A('TheFatRat',60), A('Teminite',85), A('Koraii',100), A('Geoplex',100)
    ]},
    { id:'mu-classics', category:'music', prompt:'Name an artist strongly associated with classic Geometry Dash music.', answers:[
        A('DJVI',10), A('Waterflame',10), A('DJ-Nate',15), A('ForeverBound',30), A('F-777',30), A('Step',60), A('TheFatRat',60), A('Xtrullor',85), A('Rukkus',85), A('ParagonX9',100)
    ]},
    { id:'mu-electronic', category:'music', prompt:'Name an electronic music artist whose songs are popular in Geometry Dash levels.', answers:[
        A('Creo',10), A('Waterflame',10), A('Bossfight',15), A('Meganeko',30), A('Xtrullor',30), A('ColBreakz',60), A('Rukkus',60), A('Koraii',85), A('Lockyn',100), A('Geoplex',100)
    ]},

    { id:'kn-modes', category:'mechanics', prompt:'Name a playable gamemode or mode variant in Geometry Dash.', answers:[
        A('Cube',10), A('Ship',10), A('UFO',15), A('Spider',15), A('Swing',15),
        A('Jetpack',30), A('Dual',30), A('Ball',30), A('Wave',30),
        A('Mini Wave',60), A('Mini Ship',60), A('Robot',60),
        A('Mini Robot',85), A('Mini Spider',85), A('Mini Swing',85),
        A('Asymmetrical Dual',100), A('2-Player Mode',100,'two player mode')
    ]},
    { id:'kn-orbs', category:'mechanics', prompt:'Name a jump orb or dash ring in Geometry Dash.', answers:[
        A('Yellow Orb',10,'yellow'), A('Pink Orb',10,'pink'), A('Red Orb',15,'red'), A('Dash Orb',15,'dash'),
        A('Spider Orb',30,'spider'), A('Teleport Orb',30,'teleport'), A('Green Orb',30,'green'),
        A('Square Orb',60,'square'), A('Trigger Orb',60,'trigger'), A('Black Orb',60,'black'),
        A('Multi-Activate Orb',85,'multi activate orb'), A('Green Dash Ring',100), A('Magenta Dash Ring',100),
        A('Custom Orb',100,'toggle orb','toggle')
    ]},
    { id:'kn-portals', category:'mechanics', prompt:'Name a portal type or portal effect in Geometry Dash.', answers:[
        A('Blue Gravity Portal',10,'blue portal'), A('Yellow Gravity Portal',10,'yellow portal'), A('Speed Portal',15), A('Size Portal',30), A('Dual Portal',30), A('Mirror Portal',60), A('Teleport Portal',60), A('Reverse Portal',85), A('Swing Portal',85), A('Mini Portal',100)
    ]},
    { id:'kn-triggers', category:'mechanics', prompt:'Name a trigger in the Geometry Dash level editor.', answers:[
        A('Move Trigger',10), A('Rotate Trigger',15), A('Alpha Trigger',30), A('Pulse Trigger',30), A('Toggle Trigger',60), A('Spawn Trigger',60), A('Camera Trigger',85), A('Shader Trigger',85), A('Area Tint Trigger',100), A('Timewarp Trigger',100)
    ]},
    { id:'kn-speed', category:'mechanics', prompt:'Name an official speed portal multiplier in Geometry Dash.', answers:[
        A('0.5x',10,'half speed','half'), A('1x',10,'normal speed','normal'), A('2x',15,'double speed','double'),
        A('3x',30,'triple speed','triple'), A('4x',60,'quad speed','quadruple')
    ]},
    { id:'kn-vault', category:'mechanics', prompt:'Name a secret code or secret-room feature in Geometry Dash.', answers:[
        A('The Vault',10), A('Vault of Secrets',15), A('Chamber of Time',30), A('The Wraith',30), A('Glubfub',60), A('Octocube',60,'octocube'), A('Brain Power',85), A('Seven',85), A('Check Steam',100,'checksteam'), A('Cod3breaker',100)
    ]},
    { id:'kn-editor', category:'mechanics', prompt:'Name a tool or editor feature used to build Geometry Dash levels.', answers:[
        A('Build Tab',10), A('Edit Tab',10), A('Delete',15), A('Free Move',30), A('Scale',30), A('Rotate',60), A('Groups',60), A('Editor Layers',85), A('Advanced Follow',100), A('Keyframe System',100)
    ]},

    { id:'cm-youtubers', category:'community', prompt:'Name a Geometry Dash YouTuber or content creator.', answers:[
        A('GD Colon',10), A('AeonAir',10), A('EricVanWilderman',10,'evw'), A('Wulzy',15), A('Vortrox',30), A('Nexus',30), A('Technical',60), A('Partition',60), A('Samifying',85), A('Luqualizer',100)
    ]},
    { id:'cm-players', category:'community', prompt:'Name a well-known Geometry Dash player.', answers:[
        A('Zoink',10), A('Doggie',10), A('Trick',15), A('npesta',30), A('Riot',30), A('nSwish',60), A('Sunix',60), A('Cursed',85), A('Moldy',85), A('FNM04',100)
    ]},
    { id:'cm-sites', category:'community', prompt:'Name a Geometry Dash community website or level-ranking resource.', answers:[
        A('Pointercrate',10), A('AREDL',10), A('Geometry Dash Demonlist',15), A('GDDP',30), A('Geometry Dash Wiki',30), A('Challenge List',60), A('Impossible Levels List',60), A('The Shitty List',85), A('GD Browser',85), A('SNALIST',100)
    ]},
    { id:'cm-mods', category:'community', prompt:'Name a Geometry Dash mod, mod loader, or popular mod tool.', answers:[
        A('Geode',10), A('Mega Hack',10), A('BetterEdit',15), A('QOLMod',30), A('FPS Bypass',30), A('Click Between Frames',60,'cbf'), A('Auto Nong',60), A('Icon Hack',85), A('GDHM',85), A('GDShare',100)
    ]},
    { id:'cm-memes', category:'community', prompt:'Name a well-known Geometry Dash meme or community phrase.', answers:[
        A('Congregation',10), A('WHAT',10), A('Limbo Keys',15), A('Fire in the hole',30), A('Loss',30), A('Ispy',60), A('The Rock',60), A('among us',85), A('Sakupen circles',85), A('check steam',100)
    ]},
    { id:'cm-slang', category:'community', prompt:'Name a term used by the Geometry Dash community.', answers:[
        A('GG',10,'good game'), A('Noclip',10), A('Fluke',15), A('Choke',30), A('CPS',30), A('Nerve Control',60), A('First Victor',60), A('Frame Perfect',85), A('TAS',85), A('Click Between Frames',100,'cbf')
    ]},
    { id:'cm-awards', category:'community', prompt:'Name a Geometry Dash community event, award, or competitive project.', answers:[
        A('Geometry Dash Awards',10), A('Pointercrate Demonlist',15), A('The Gauntlets',30), A('The Map Packs',30), A('Geometry Dash 10th Anniversary',60,'gd10'), A('The Challenge List',60), A('The GDDP',85), A('The Impossible Levels List',85), A('The GD Awards',100), A('The Demonlist List Editors',100)
    ]},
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
