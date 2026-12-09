const DEFAULT_ACCENT = '#6654d9';

function surfaces(background, foreground, panel, panelSoft, header, border, muted, controlBg, controlBorder, controlHover) {
    return { background, foreground, panel, panelSoft, header, border, muted, controlBg, controlBorder, controlHover };
}

const CLASSIC_DARK = surfaces('#07090f', '#edf0f8', '#10131c', '#151a25', '#080a11', '#252b3a', '#a6aec2', '#0d1018', '#282e3d', '#181d29');
const CLASSIC_LIGHT = surfaces('#f5f6fa', '#202638', '#ffffff', '#f0f2f8', '#191d2d', '#e5e7ef', '#737b8e', '#ffffff', '#dfe2eb', '#f7f7fc');


const makeThemePreset = (id, name, inspiredBy, description, accent, dark, light) => ({ id, name, inspiredBy, description, accent, dark, light });

export const THEME_PRESETS = [
    makeThemePreset('classic', 'SNALIST Classic', 'Original SNALIST identity', 'Clean indigo geometry, violet light and a precise, understated grid.', '#8b79ff',
        surfaces('#070914','#edf0ff','#101321','#171b2d','#070a15','#2d3450','#aab2ce','#0c1020','#303855','#1c2340'),
        surfaces('#f6f6ff','#20263d','#ffffff','#eff0ff','#25213f','#e1e2f1','#727a98','#ffffff','#dedff0','#f4f3ff')),
    makeThemePreset('inferno', 'Inferno', 'Slaughterhouse', 'A near-black hellscape with blood-red cuts, serrated silhouettes and a harsh crimson glow.', '#ff3048',
        surfaces('#070306','#fff0f2','#16070b','#230c12','#050204','#501725','#d19aa5','#100509','#652032','#301018'),
        surfaces('#fff2f4','#37121d','#ffffff','#ffe4e9','#350d18','#edc0ca','#93616d','#ffffff','#e7b4c0','#ffe9ed')),
    makeThemePreset('bloodbath', 'Bloodbath', 'Bloodbath', 'A furnace-like red-and-black world of ember light, hot metal, rotating gears and scorched edges.', '#ff603d',
        surfaces('#090405','#fff0eb','#1a0809','#2a100f','#060203','#60251f','#d7a096','#110607','#743129','#391613'),
        surfaces('#fff4f0','#3a1713','#ffffff','#ffe5dd','#3a100c','#edc5b8','#92635b','#ffffff','#e5b3a6','#ffebe5')),
    makeThemePreset('tidal', 'Tidal', 'Tidal Wave', 'A sunlit tropical ocean: cobalt water, bright cyan surf, white foam, glassy blues and sharp beach-like geometry.', '#30dfff',
        surfaces('#031525','#eafcff','#08243d','#103650','#02101e','#1d6587','#9ed4e6','#061a2c','#2b7396','#114563'),
        surfaces('#effbff','#12384f','#ffffff','#e1f6ff','#082d43','#c4e2ee','#5b879a','#ffffff','#c2e1ed','#d8f4ff')),
    makeThemePreset('limbo', 'LIMBO', 'LIMBO', 'A memory maze caught between indigo darkness and hellish red, marked by eight golden keys, chains and portals.', '#ffbd59',
        surfaces('#070816','#f1efff','#111328','#1d1b39','#050610','#49416c','#aaa4ca','#0c0d22','#5d527e','#29264b'),
        surfaces('#f7f5ff','#2d2846','#ffffff','#eeeafb','#28213f','#d9d2eb','#766e98','#ffffff','#d4cbe7','#e9e4f7')),
    makeThemePreset('golden', 'The Golden', 'The Golden', 'A dim, overgrown jungle of layered leaves, mossy green structures, shadowed ruins and restrained gold light.', '#b7da48',
        surfaces('#070b05','#eff6d9','#111b0b','#1d2b12','#050803','#43592a','#afc28d','#0c1308','#526c34','#253719'),
        surfaces('#f5f7eb','#2d3a1a','#ffffff','#edf2dc','#273313','#d9e3bd','#74844f','#ffffff','#d3dfb4','#edf3dd')),
    makeThemePreset('white-space', 'White Space', 'White Space', 'An airy memory-space of white architecture, pale sky blues, soft blush highlights and delicate fine-line detail.', '#8dbff1',
        surfaces('#0b1927','#f4f9ff','#13283b','#1d354a','#071321','#3b5c77','#adc4d9','#0e2031','#4d6e89','#203d55'),
        surfaces('#fbfdff','#263d54','#ffffff','#eef7ff','#243c55','#dbe9f6','#7a91a7','#ffffff','#d2e4f2','#e9f4fc')),
    makeThemePreset('change-of-scene', 'Change of Scene', 'Change of Scene', 'A living stage that moves between theatre red, storybook green, vintage sepia, ocean blue and game-like neon.', '#f1a94e',
        surfaces('#0b1015','#f8f5eb','#151f25','#202f32','#070c11','#435d5b','#b6c0ad','#10191e','#526c68','#263b3a'),
        surfaces('#f7f8f1','#293e3c','#ffffff','#edf2e9','#203d3a','#d7e3d7','#738a80','#ffffff','#cddfd6','#e9f3e9')),
    makeThemePreset('nhelv', 'Nhelv', 'Nhelv', 'A monochrome audiovisual tunnel: graphite, paper-white flashes, broken scanlines, hard cuts and sudden signal-red interference.', '#f04452',
        surfaces('#050507','#f4f4f6','#111115','#1d1d23','#030305','#45454e','#b5b5bd','#0b0b0f','#5c5c67','#292930'),
        surfaces('#f7f7f8','#1b1b20','#ffffff','#eeeeef','#1a1a20','#d9d9df','#777780','#ffffff','#d3d3d9','#f0f0f2')),
    makeThemePreset('black-blizzard', 'Black Blizzard', 'Black Blizzard', 'Severe black negative space, razor-white zigzags, cyan movement trails and a thin burnt-orange horizon.', '#65dff0',
        surfaces('#030507','#f5fbff','#0d1319','#171f26','#010305','#46535d','#b0c1ca','#080c10','#566a76','#202c35'),
        surfaces('#f4f7f8','#1b2b35','#ffffff','#eaf0f3','#182934','#d1dde2','#657d89','#ffffff','#cad8de','#e8f0f3')),
    makeThemePreset('rust', 'RUST', 'RUST', 'Broken, decaying technology: oxidised copper, dirty steel, smoke, worn industrial plates and damaged circuitry.', '#d18455',
        surfaces('#0c0907','#f3e8dc','#1b120e','#2a1d17','#070504','#624632','#c3a18b','#130c08','#76543d','#39271d'),
        surfaces('#faf3ec','#38281f','#ffffff','#f1e4d9','#352116','#e6d0c0','#8c705f','#ffffff','#ddc4b1','#f4e8dd')),
    makeThemePreset('clubstep', 'Clubstep', 'Clubstep', 'RobTop-era demon geometry: hard black cut-outs, gold-yellow blocks, hungry monster faces, teeth and acid-green eyes.', '#f1d03b',
        surfaces('#100d03','#fff8dc','#211907','#30240a','#080601','#66521e','#c8ba80','#171103','#80672c','#3d300f'),
        surfaces('#fffbee','#3a2e0d','#ffffff','#fbf1cb','#302508','#e8d9a8','#8a7842','#ffffff','#e2d29c','#f8edc7')),
    makeThemePreset('stereo-madness', 'Stereo Madness', 'Stereo Madness', 'The original bright cobalt-and-indigo grid with crisp black platforms, white spike edges and cyan star-like accents.', '#58d9f5',
        surfaces('#06142e','#f0f8ff','#0e2850','#173863','#030d20','#28598b','#a0c6e7','#091b3b','#3674a7','#1b4772'),
        surfaces('#f2f8ff','#1b3a5a','#ffffff','#e3f0fc','#183a60','#cbdff1','#6485a1','#ffffff','#c7deef','#e4f2fc')),
    makeThemePreset('deadlocked', 'Deadlocked', 'Deadlocked', 'A saturated arcade arena of electric magenta, violet and cyan, with toxic-green orbs, striped gates and monster silhouettes.', '#ff58bd',
        surfaces('#0b0614','#fbf4ff','#190f29','#27163b','#06030d','#58346f','#bda6d2','#100a1d','#694185','#302044'),
        surfaces('#f8f3ff','#302047','#ffffff','#eee6fa','#2a163c','#ded0ec','#806b9a','#ffffff','#d9c9e9','#eee4f7')),
    makeThemePreset('the-eschaton', 'The Eschaton', 'The Eschaton', 'A dark crystalline dimension: faceted violet structures, deep-space shadows, luminous cyan portals and molten amber rings.', '#b49aff',
        surfaces('#090b1d','#f2f3ff','#141831','#202644','#050713','#424d83','#aeb7dd','#0c1025','#56659b','#262e53'),
        surfaces('#f7f6ff','#292e50','#ffffff','#ececff','#29294e','#d9d9f0','#777da2','#ffffff','#d3d4ec','#e9e9fb'))
];


const THEME_PATTERNS = {
    classic: { dark: 'linear-gradient(rgba(150,139,255,.09) 1px,transparent 1px),linear-gradient(90deg,rgba(150,139,255,.09) 1px,transparent 1px),linear-gradient(45deg,transparent 49.5%,rgba(150,139,255,.035) 50%,transparent 50.5%)', light: 'linear-gradient(rgba(117,100,238,.075) 1px,transparent 1px),linear-gradient(90deg,rgba(117,100,238,.075) 1px,transparent 1px)' },
    inferno: { dark: 'repeating-linear-gradient(128deg,transparent 0 42px,rgba(255,46,69,.14) 43px 45px,transparent 46px 82px),repeating-linear-gradient(0deg,transparent 0 90px,rgba(255,46,69,.05) 91px 92px,transparent 93px 130px)', light: 'repeating-linear-gradient(128deg,transparent 0 42px,rgba(190,35,54,.09) 43px 45px,transparent 46px 82px)' },
    bloodbath: { dark: 'radial-gradient(circle at 50% 50%,transparent 0 18px,rgba(255,78,50,.10) 19px 20px,transparent 21px 37px),repeating-linear-gradient(135deg,transparent 0 30px,rgba(255,65,45,.075) 31px 33px,transparent 34px 65px)', light: 'radial-gradient(circle at 50% 50%,transparent 0 18px,rgba(217,62,42,.08) 19px 20px,transparent 21px 37px),repeating-linear-gradient(135deg,transparent 0 30px,rgba(217,62,42,.05) 31px 33px,transparent 34px 65px)' },
    tidal: { dark: 'repeating-radial-gradient(ellipse at 50% 110%,transparent 0 33px,rgba(48,223,255,.105) 34px 35px,transparent 36px 61px),repeating-linear-gradient(168deg,transparent 0 68px,rgba(22,125,255,.075) 69px 71px,transparent 72px 112px)', light: 'repeating-radial-gradient(ellipse at 50% 110%,transparent 0 33px,rgba(25,158,215,.09) 34px 35px,transparent 36px 61px),repeating-linear-gradient(168deg,transparent 0 68px,rgba(25,158,215,.05) 69px 71px,transparent 72px 112px)' },
    limbo: { dark: 'linear-gradient(90deg,transparent 49.5%,rgba(123,112,255,.07) 50%,transparent 50.5%),repeating-linear-gradient(45deg,transparent 0 40px,rgba(229,60,72,.085) 41px 42px,transparent 43px 82px),radial-gradient(circle,transparent 0 21px,rgba(255,189,89,.08) 22px 23px,transparent 24px 52px)', light: 'repeating-linear-gradient(45deg,transparent 0 40px,rgba(153,83,122,.065) 41px 42px,transparent 43px 82px),radial-gradient(circle,transparent 0 21px,rgba(193,137,60,.07) 22px 23px,transparent 24px 52px)' },
    golden: { dark: 'radial-gradient(ellipse at 25% 20%,rgba(183,218,72,.12) 0 2px,transparent 3px 34px),repeating-linear-gradient(90deg,transparent 0 58px,rgba(122,164,55,.055) 59px 60px,transparent 61px 98px),repeating-linear-gradient(145deg,transparent 0 90px,rgba(61,108,40,.07) 91px 92px,transparent 93px 140px)', light: 'radial-gradient(ellipse at 25% 20%,rgba(129,164,48,.09) 0 2px,transparent 3px 34px),repeating-linear-gradient(90deg,transparent 0 58px,rgba(102,140,34,.06) 59px 60px,transparent 61px 98px)' },
    'white-space': { dark: 'linear-gradient(rgba(165,210,255,.09) 1px,transparent 1px),linear-gradient(90deg,rgba(165,210,255,.09) 1px,transparent 1px),linear-gradient(135deg,transparent 48%,rgba(236,194,224,.07) 49%,transparent 50%)', light: 'linear-gradient(rgba(111,172,228,.075) 1px,transparent 1px),linear-gradient(90deg,rgba(111,172,228,.075) 1px,transparent 1px),radial-gradient(circle,rgba(207,158,203,.16) 1px,transparent 2px)' },
    'change-of-scene': { dark: 'repeating-linear-gradient(115deg,transparent 0 52px,rgba(241,169,78,.06) 53px 54px,transparent 55px 110px),linear-gradient(90deg,rgba(241,108,73,.035) 0 25%,transparent 25% 50%,rgba(100,197,139,.035) 50% 75%,transparent 75%)', light: 'repeating-linear-gradient(115deg,transparent 0 52px,rgba(90,138,117,.06) 53px 54px,transparent 55px 110px),linear-gradient(90deg,rgba(241,108,73,.045) 0 25%,transparent 25% 50%,rgba(100,197,139,.045) 50% 75%,transparent 75%)' },
    nhelv: { dark: 'repeating-linear-gradient(0deg,transparent 0 5px,rgba(255,255,255,.055) 6px 7px,transparent 8px 12px),repeating-radial-gradient(ellipse at 52% 48%,transparent 0 44px,rgba(244,244,246,.035) 45px 46px,transparent 47px 74px)', light: 'repeating-linear-gradient(0deg,transparent 0 5px,rgba(30,30,35,.045) 6px 7px,transparent 8px 12px),repeating-radial-gradient(ellipse at 52% 48%,transparent 0 44px,rgba(30,30,35,.025) 45px 46px,transparent 47px 74px)' },
    'black-blizzard': { dark: 'repeating-linear-gradient(164deg,transparent 0 48px,rgba(245,251,255,.10) 49px 50px,transparent 51px 96px),linear-gradient(180deg,transparent 0 19%,rgba(255,145,78,.10) 20%,transparent 22%)', light: 'repeating-linear-gradient(164deg,transparent 0 48px,rgba(35,52,63,.075) 49px 50px,transparent 51px 96px),linear-gradient(180deg,transparent 0 19%,rgba(255,145,78,.12) 20%,transparent 22%)' },
    rust: { dark: 'repeating-linear-gradient(0deg,transparent 0 44px,rgba(209,132,85,.085) 45px 47px,transparent 48px 90px),repeating-linear-gradient(90deg,transparent 0 76px,rgba(142,159,156,.055) 77px 78px,transparent 79px 122px),radial-gradient(circle,transparent 0 15px,rgba(209,132,85,.06) 16px 17px,transparent 18px 40px)', light: 'repeating-linear-gradient(0deg,transparent 0 44px,rgba(153,89,52,.07) 45px 47px,transparent 48px 90px),repeating-linear-gradient(90deg,transparent 0 76px,rgba(120,140,135,.05) 77px 78px,transparent 79px 122px)' },
    clubstep: { dark: 'linear-gradient(rgba(241,208,59,.09) 1px,transparent 1px),linear-gradient(90deg,rgba(241,208,59,.09) 1px,transparent 1px),repeating-linear-gradient(135deg,transparent 0 42px,rgba(168,217,46,.04) 43px 44px,transparent 45px 85px)', light: 'linear-gradient(rgba(182,143,27,.075) 1px,transparent 1px),linear-gradient(90deg,rgba(182,143,27,.075) 1px,transparent 1px)' },
    'stereo-madness': { dark: 'linear-gradient(rgba(80,154,255,.12) 1px,transparent 1px),linear-gradient(90deg,rgba(80,154,255,.12) 1px,transparent 1px),radial-gradient(circle,rgba(87,217,245,.17) 1px,transparent 2px)', light: 'linear-gradient(rgba(54,123,191,.09) 1px,transparent 1px),linear-gradient(90deg,rgba(54,123,191,.09) 1px,transparent 1px)' },
    deadlocked: { dark: 'repeating-linear-gradient(118deg,transparent 0 34px,rgba(255,88,189,.105) 35px 37px,transparent 38px 70px),repeating-linear-gradient(62deg,transparent 0 61px,rgba(39,232,237,.085) 62px 64px,transparent 65px 122px),linear-gradient(90deg,transparent 0 47%,rgba(155,104,255,.055) 48%,transparent 49%)', light: 'repeating-linear-gradient(118deg,transparent 0 34px,rgba(209,40,113,.075) 35px 37px,transparent 38px 70px),repeating-linear-gradient(62deg,transparent 0 61px,rgba(39,180,205,.06) 62px 64px,transparent 65px 122px)' },
    'the-eschaton': { dark: 'repeating-conic-gradient(from 24deg at 50% 50%,rgba(180,154,255,.06) 0deg 8deg,transparent 8deg 22deg),linear-gradient(135deg,transparent 48%,rgba(73,216,255,.055) 49%,transparent 50%)', light: 'repeating-conic-gradient(from 24deg at 50% 50%,rgba(91,95,191,.045) 0deg 8deg,transparent 8deg 22deg),linear-gradient(135deg,transparent 48%,rgba(73,160,220,.045) 49%,transparent 50%)' }
};

const THEME_ART_CONFIG = {
    classic: { motif: 'prism', colors: ['#b9a8ff','#7095ff','#f2c3ff'] },
    inferno: { motif: 'fracture', colors: ['#ff314d','#ff8950','#ffc0c8'] },
    bloodbath: { motif: 'fracture', colors: ['#ff4a34','#ffad55','#b81725'] },
    tidal: { motif: 'waves', colors: ['#37dfff','#3d9fff','#c8f8ff'] },
    limbo: { motif: 'portal', colors: ['#ffb944','#ff4d47','#ffe5a1'] },
    golden: { motif: 'foliage', colors: ['#b7e34a','#719d35','#df6942'] },
    'white-space': { motif: 'minimal', colors: ['#a8d7ff','#e3f5ff','#729ed8'] },
    'change-of-scene': { motif: 'cinematic', colors: ['#ff7951','#67cf91','#55c9ee'] },
    nhelv: { motif: 'scan', colors: ['#f4f4f7','#f04452','#a7a7b2'] },
    'black-blizzard': { motif: 'ice', colors: ['#e8f8ff','#55d9ed','#ff9b58'] },
    rust: { motif: 'metal', colors: ['#d88c5a','#8da6a4','#efc49b'] },
    clubstep: { motif: 'spikes', colors: ['#f6d54c','#39d9e8','#fff0a0'] },
    'stereo-madness': { motif: 'grid', colors: ['#72e85d','#53aaff','#8af3ed'] },
    deadlocked: { motif: 'neon', colors: ['#fb4b84','#9b69ff','#35ddff'] },
    'the-eschaton': { motif: 'crystal', colors: ['#a78cff','#48d8ff','#ffb25c'] }
};

function buildThemeArtwork(themeId, dark) {
    const config = THEME_ART_CONFIG[themeId] || THEME_ART_CONFIG.classic;
    const a = config.colors[0], b = config.colors[1], c = config.colors[2];
    const motif = config.motif;
    let geometry = '';
    if (motif === 'fracture') {
        geometry = '<path d="M0-104 18-34 86-82 43-8 113 34 31 25 4 112-13 34-105 67-39-5-79-82-8-37Z" fill="' + a + '" fill-opacity=".10" stroke="' + a + '" stroke-width="2"/><path d="M-92-68 -26-18 -8 43 42 5 102 34 M-40-104 -17-34 20-4 8 68 M-108 22 -38 8 0-22 64-10" stroke="' + b + '" stroke-width="2" stroke-linecap="round"/><path d="M-68 78 -25 16 4 30 45-48 81-68" stroke="' + c + '" stroke-width="1.5" stroke-dasharray="3 10"/>';
    } else if (motif === 'waves') {
        geometry = '<path d="M-126-38 C-78-99-28 18 20-37S91-82 132-28 M-132 2 C-78-60-28 58 20 3S91-42 132 12 M-132 42 C-78-20-28 98 20 43S91-2 132 52" stroke="' + a + '" stroke-width="2.4"/><path d="M-104-76 C-44-120 42-112 106-62 M-110 83 C-44 40 44 50 110 91" stroke="' + b + '" stroke-width="1.4" stroke-dasharray="5 9"/><circle cx="-76" cy="-72" r="5" fill="' + c + '"/><circle cx="82" cy="68" r="3" fill="' + c + '"/><circle cx="110" cy="-54" r="2.5" fill="' + a + '"/>';
    } else if (motif === 'portal') {
        geometry = '<circle r="76" stroke="' + a + '" stroke-width="2.6" stroke-dasharray="230 34 68 34"/><circle r="55" stroke="' + b + '" stroke-width="1.8" stroke-dasharray="7 8"/><circle r="34" stroke="' + c + '" stroke-width="1.2"/><path d="M-88-18 A90 90 0 0 1 33-91 M35 92 A90 90 0 0 1-90 30" stroke="' + a + '" stroke-width="5" stroke-linecap="round"/><path d="M-4-8 V62 M-4 42 H34 M20 42 V59 M-4 62 H13" stroke="' + c + '" stroke-width="7" stroke-linecap="round" stroke-linejoin="round"/><circle cx="-4" cy="-8" r="12" stroke="' + c + '" stroke-width="5"/>';
    } else if (motif === 'foliage') {
        geometry = '<path d="M-104 86 C-65 44-66-16-8-94 M-61 52 C-3 49 29 10 41-30 M-35 3 C-83-18-92-48-87-72 M-9-39 C39-57 71-47 94-83" stroke="' + b + '" stroke-width="3" stroke-linecap="round"/><path d="M-76 21 C-123-2-123-46-88-67 C-61-44-52-4-76 21Z M-12-57 C-42-101-16-125 16-112 C28-83 15-58-12-57Z M28-27 C37-72 81-80 102-51 C91-18 58-8 28-27Z M-38 41 C-19 4 19 8 28 39 C9 68-18 68-38 41Z" fill="' + a + '" fill-opacity=".16" stroke="' + a + '" stroke-width="2"/><circle cx="-76" cy="21" r="3" fill="' + c + '"/><circle cx="28" cy="-27" r="3" fill="' + c + '"/>';
    } else if (motif === 'minimal') {
        geometry = '<path d="M0-100 86-50 86 49 0 100-86 49-86-50Z M0-100V0 M-86-50 0 0 86-50 M0 0V100 M-86 49 0 0 86 49" stroke="' + a + '" stroke-width="2"/><path d="M-50-28 -2-57 48-28 48 28 -2 57 -50 28Z" stroke="' + b + '" stroke-width="1.5" stroke-dasharray="4 7"/><circle r="9" fill="' + c + '" fill-opacity=".5"/><path d="M-120 0H-89 M90 0H120 M0-126V-92 M0 94V126" stroke="' + c + '" stroke-width="2"/>';
    } else if (motif === 'cinematic') {
        geometry = '<path d="M-130-65 0-12 130-80 69 2 145 80 5 37-112 98-51 12Z" fill="' + a + '" fill-opacity=".12" stroke="' + a + '" stroke-width="2"/><path d="M-125-18 C-50-70 40 65 128 12 M-126 32 C-48-20 39 111 126 62" stroke="' + b + '" stroke-width="2"/><path d="M-95-104 0-58 94-111 M-105 108 0 62 105 105" stroke="' + c + '" stroke-width="1.5" stroke-dasharray="6 8"/><circle cx="0" cy="0" r="22" stroke="' + a + '" stroke-width="2"/>';
    } else if (motif === 'scan') {
        geometry = '<path d="M-108-82H70L108-44V82H-70L-108 44Z" stroke="' + a + '" stroke-width="2"/><path d="M-80-52H80 M-80-34H35 M-80-16H95 M-80 2H54 M-80 20H88 M-80 38H14" stroke="' + b + '" stroke-width="2"/><path d="M-110-8H-38L-16 14H82 M20-108V-46L-1-25V84" stroke="' + c + '" stroke-width="3"/><rect x="55" y="-76" width="55" height="7" fill="' + b + '"/><rect x="-105" y="63" width="36" height="7" fill="' + c + '"/>';
    } else if (motif === 'ice') {
        geometry = '<path d="M0-112 30-34 97-86 58-6 118 28 36 27 0 112-28 36-111 72-48-4-84-86-9-39Z" fill="' + a + '" fill-opacity=".12" stroke="' + a + '" stroke-width="2"/><path d="M-84-72 -14-21 5 42 42-15 95 45 M-35-100 -10-34 14 4 4 72" stroke="' + b + '" stroke-width="2"/><path d="M-120 0H-56 M58-96 88-58 117-50" stroke="' + c + '" stroke-width="4" stroke-linecap="round"/><circle cx="80" cy="82" r="4" fill="' + c + '"/>';
    } else if (motif === 'metal') {
        geometry = '<path d="M-78-44 -26-75 26-75 78-44 78 44 26 75-26 75-78 44Z" stroke="' + a + '" stroke-width="3"/><path d="M-54-30 -18-52 18-52 54-30 54 30 18 52-18 52-54 30Z" stroke="' + b + '" stroke-width="2"/><circle r="23" stroke="' + c + '" stroke-width="7"/><circle cx="-64" cy="-50" r="7" stroke="' + a + '" stroke-width="3"/><circle cx="64" cy="-50" r="7" stroke="' + a + '" stroke-width="3"/><circle cx="-64" cy="50" r="7" stroke="' + a + '" stroke-width="3"/><circle cx="64" cy="50" r="7" stroke="' + a + '" stroke-width="3"/><path d="M-110 0H-87 M88 0H111 M0-100V-78 M0 78V100" stroke="' + c + '" stroke-width="5"/>';
    } else if (motif === 'spikes') {
        geometry = '<path d="M-115 68 -76-42 -37 68 2-74 42 68 80-42 116 68" fill="' + a + '" fill-opacity=".12" stroke="' + a + '" stroke-width="3" stroke-linejoin="round"/><path d="M-118-38H-82 M82-38H118 M-40-96H40" stroke="' + c + '" stroke-width="5"/><rect x="-22" y="-18" width="44" height="44" rx="3" transform="rotate(45)" stroke="' + b + '" stroke-width="3"/><circle cx="0" cy="0" r="15" stroke="' + c + '" stroke-width="2"/>';
    } else if (motif === 'grid') {
        geometry = '<path d="M-112-66 0-112 112-66 112 66 0 112-112 66Z M-112-66 0 0 112-66 M0-112V0 M-112 66 0 0 112 66 M0 0V112" stroke="' + b + '" stroke-width="2"/><circle r="65" stroke="' + a + '" stroke-width="2.5" stroke-dasharray="12 12"/><circle r="36" stroke="' + c + '" stroke-width="3"/><path d="M-128 0H-76 M76 0H128 M0-128V-76 M0 76V128" stroke="' + a + '" stroke-width="2"/>';
    } else if (motif === 'neon') {
        geometry = '<circle r="92" stroke="' + a + '" stroke-width="3" stroke-dasharray="150 32 70 28"/><circle r="62" stroke="' + b + '" stroke-width="2" stroke-dasharray="6 9"/><path d="M-110-72 0-18 110-86 62 8 124 78 6 38-112 94-52 8Z" fill="' + c + '" fill-opacity=".08" stroke="' + c + '" stroke-width="2"/><path d="M-118 0H-78 M78 0H118 M0-118V-78 M0 78V118" stroke="' + b + '" stroke-width="4"/>';
    } else {
        geometry = '<path d="M0-112 32-34 110-64 55 0 112 52 30 34 0 112-32 34-110 64-55 0-112-52-30-34Z" fill="' + a + '" fill-opacity=".12" stroke="' + a + '" stroke-width="2"/><path d="M0-112V112 M-110-52 110 52 M-110 64 110-64 M-112 0H112" stroke="' + b + '" stroke-width="1.6"/><circle r="43" stroke="' + c + '" stroke-width="2" stroke-dasharray="7 9"/><circle r="11" fill="' + c + '" fill-opacity=".45"/>';
    }

    const anchors = [
        [145,170,.82,-16], [1455,165,.72,19], [155,835,.78,12],
        [1440,825,.86,-11], [805,110,.48,9], [805,900,.52,-14], [800,505,.36,5]
    ];
    const clusters = anchors.map((point,index) => {
        const opacity = index === 6 ? '.24' : (index === 4 || index === 5 ? '.43' : '.62');
        return '<g transform="translate(' + point[0] + ' ' + point[1] + ') rotate(' + point[3] + ') scale(' + point[2] + ')" opacity="' + opacity + '">' + geometry + '</g>';
    }).join('');
    const lightOpacity = dark ? '.82' : '.48';
    const svg = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1600 1000" preserveAspectRatio="xMidYMid slice">' +
        '<defs><linearGradient id="shine" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="' + a + '" stop-opacity=".5"/><stop offset="1" stop-color="' + c + '" stop-opacity=".08"/></linearGradient></defs>' +
        '<g fill="none" stroke-linecap="round" stroke-linejoin="round" opacity="' + lightOpacity + '">' +
        '<path d="M-40 310 C180 170 255 270 380 170 S610 95 690 160 M915 850 C1060 740 1210 880 1390 720 S1580 690 1660 760" stroke="' + b + '" stroke-width="1.6" stroke-dasharray="3 12"/>' +
        '<path d="M0 510 C220 410 280 590 470 475 M1130 245 C1300 120 1440 300 1640 155" stroke="' + c + '" stroke-width="1.3"/>' +
        '</g><g>' + clusters + '</g>' +
        '<g fill="' + c + '" opacity="' + (dark ? '.7' : '.38') + '">' +
        '<circle cx="350" cy="115" r="3"/><circle cx="515" cy="805" r="2.5"/><circle cx="1190" cy="100" r="3"/><circle cx="1270" cy="935" r="2"/><circle cx="650" cy="320" r="2"/><circle cx="1015" cy="670" r="2.5"/><circle cx="90" cy="550" r="2"/><circle cx="1510" cy="500" r="3"/>' +
        '</g><g stroke="url(#shine)" stroke-width="2" fill="none" opacity="' + (dark ? '.36' : '.22') + '">' +
        '<path d="M0 70 180 0 M0 115 280 0 M1600 850 1420 1000 M1600 900 1320 1000 M580 0 680 80 M1020 1000 1130 920"/>' +
        '</g></svg>';
    return 'url("data:image/svg+xml,' + encodeURIComponent(svg) + '")';
}

export const THEME_ARTWORK = Object.fromEntries(
    Object.keys(THEME_ART_CONFIG).map(id => [id, {
        dark: buildThemeArtwork(id, true),
        light: buildThemeArtwork(id, false),
    }])
);

const THEME_PRESET_IDS = [...THEME_PRESETS.map(theme => theme.id), 'custom'];

const THEME_SCENES = {
    "classic": {
        "dark": "radial-gradient(ellipse at 50% 0%,rgba(117,100,238,.30),transparent 35%),radial-gradient(ellipse at 16% 78%,rgba(53,82,190,.18),transparent 42%),linear-gradient(135deg,#070914 0%,#17162b 52%,#080a17 100%)",
        "light": "radial-gradient(ellipse at 18% 0%,rgba(117,100,238,.17),transparent 36%),linear-gradient(135deg,#f7f6ff,#e8ebfa 55%,#f6f7fc)"
    },
    "inferno": {
        "dark": "radial-gradient(ellipse at 78% 10%,rgba(255,42,62,.44),transparent 27%),radial-gradient(ellipse at 18% 88%,rgba(146,9,32,.34),transparent 36%),linear-gradient(120deg,#050305 0%,#1b070d 46%,#310b16 68%,#070305 100%)",
        "light": "radial-gradient(ellipse at 78% 8%,rgba(255,79,92,.19),transparent 30%),linear-gradient(135deg,#fff5f5,#f5dfe4 58%,#fff7f6)"
    },
    "bloodbath": {
        "dark": "radial-gradient(ellipse at 18% 18%,rgba(255,67,45,.38),transparent 25%),radial-gradient(ellipse at 88% 80%,rgba(163,22,15,.40),transparent 30%),radial-gradient(ellipse at 51% 52%,rgba(102,8,13,.23),transparent 48%),linear-gradient(145deg,#070304,#24090b 48%,#120607)",
        "light": "radial-gradient(ellipse at 16% 18%,rgba(255,92,62,.20),transparent 28%),linear-gradient(135deg,#fff5f1,#f5e1dd 55%,#fff7f4)"
    },
    "tidal": {
        "dark": "radial-gradient(ellipse at 50% 100%,rgba(29,216,255,.36),transparent 26%),radial-gradient(ellipse at 20% 16%,rgba(18,112,231,.38),transparent 34%),radial-gradient(ellipse at 82% 42%,rgba(0,201,255,.22),transparent 30%),linear-gradient(180deg,#020916 0%,#06234a 55%,#04172c 100%)",
        "light": "radial-gradient(ellipse at 50% 100%,rgba(29,190,245,.24),transparent 31%),radial-gradient(ellipse at 18% 12%,rgba(79,170,248,.16),transparent 30%),linear-gradient(180deg,#f9fdff,#dff4ff 60%,#f5fbff)"
    },
    "limbo": {
        "dark": "radial-gradient(ellipse at 52% 82%,rgba(255,48,35,.30),transparent 24%),radial-gradient(ellipse at 15% 13%,rgba(255,177,57,.23),transparent 22%),linear-gradient(145deg,#050304,#21090d 52%,#0b0508)",
        "light": "radial-gradient(ellipse at 50% 88%,rgba(226,53,49,.16),transparent 28%),linear-gradient(145deg,#fff8f4,#f1e0df 55%,#fff7f3)"
    },
    "golden": {
        "dark": "radial-gradient(ellipse at 48% 22%,rgba(117,154,27,.27),transparent 28%),radial-gradient(ellipse at 82% 82%,rgba(178,214,45,.16),transparent 28%),radial-gradient(ellipse at 16% 70%,rgba(190,53,23,.18),transparent 23%),linear-gradient(155deg,#050903,#16220a 50%,#080b04)",
        "light": "radial-gradient(ellipse at 50% 18%,rgba(129,164,48,.18),transparent 29%),linear-gradient(145deg,#fbfbed,#e9efd5 56%,#f8f8ed)"
    },
    "white-space": {
        "dark": "radial-gradient(ellipse at 50% 2%,rgba(220,239,255,.24),transparent 35%),radial-gradient(ellipse at 82% 72%,rgba(99,169,240,.20),transparent 28%),linear-gradient(145deg,#071321,#102b43 52%,#081827)",
        "light": "radial-gradient(ellipse at 40% 8%,rgba(148,199,255,.25),transparent 37%),radial-gradient(ellipse at 85% 76%,rgba(228,240,255,.45),transparent 30%),linear-gradient(145deg,#ffffff,#eaf5ff 58%,#fafdff)"
    },
    "change-of-scene": {
        "dark": "radial-gradient(ellipse at 12% 18%,rgba(223,57,43,.40),transparent 26%),radial-gradient(ellipse at 83% 18%,rgba(45,166,92,.33),transparent 29%),radial-gradient(ellipse at 53% 86%,rgba(246,179,58,.27),transparent 30%),radial-gradient(ellipse at 88% 84%,rgba(33,178,196,.24),transparent 28%),linear-gradient(135deg,#0b1012,#172620 48%,#10172a)",
        "light": "radial-gradient(ellipse at 8% 15%,rgba(244,99,68,.18),transparent 27%),radial-gradient(ellipse at 85% 20%,rgba(68,190,120,.18),transparent 27%),radial-gradient(ellipse at 50% 90%,rgba(248,186,62,.16),transparent 28%),linear-gradient(135deg,#fff5eb,#e9f6ec 52%,#e9f6fc)"
    },
    "nhelv": {
        "dark": "radial-gradient(ellipse at 50% 50%,rgba(226,43,55,.20),transparent 28%),repeating-radial-gradient(ellipse at 52% 50%,transparent 0 62px,rgba(240,240,245,.035) 64px 67px,transparent 69px 94px),linear-gradient(135deg,#020204,#17171c 52%,#060609)",
        "light": "radial-gradient(ellipse at 50% 50%,rgba(220,42,52,.09),transparent 30%),linear-gradient(135deg,#f8f8f9,#e8e8ea 52%,#fafafa)"
    },
    "black-blizzard": {
        "dark": "radial-gradient(ellipse at 50% -10%,rgba(255,111,35,.72),transparent 27%),radial-gradient(ellipse at 48% 23%,rgba(245,74,23,.18),transparent 36%),linear-gradient(180deg,#21140f 0%,#09090b 34%,#020304 100%)",
        "light": "radial-gradient(ellipse at 50% 0%,rgba(255,144,55,.24),transparent 27%),linear-gradient(180deg,#fff0dd 0%,#eef1f2 36%,#f8fafb 100%)"
    },
    "rust": {
        "dark": "radial-gradient(ellipse at 82% 18%,rgba(213,107,53,.32),transparent 29%),radial-gradient(ellipse at 18% 78%,rgba(106,61,39,.32),transparent 34%),linear-gradient(145deg,#080605,#24150f 50%,#0c0806)",
        "light": "radial-gradient(ellipse at 82% 18%,rgba(212,120,74,.18),transparent 29%),linear-gradient(145deg,#fcf4ec,#ead9ca 55%,#faf3eb)"
    },
    "clubstep": {
        "dark": "radial-gradient(ellipse at 72% 20%,rgba(241,207,59,.30),transparent 27%),radial-gradient(ellipse at 18% 85%,rgba(14,215,192,.18),transparent 28%),linear-gradient(145deg,#080701,#282009 52%,#100d03)",
        "light": "radial-gradient(ellipse at 72% 18%,rgba(245,205,60,.22),transparent 27%),linear-gradient(145deg,#fffbea,#f2e7bf 55%,#fffbed)"
    },
    "stereo-madness": {
        "dark": "radial-gradient(ellipse at 22% 18%,rgba(45,143,255,.35),transparent 30%),radial-gradient(ellipse at 78% 80%,rgba(111,232,93,.20),transparent 26%),linear-gradient(145deg,#030b1b,#0c2d55 55%,#06162d)",
        "light": "radial-gradient(ellipse at 20% 12%,rgba(76,154,255,.18),transparent 32%),linear-gradient(145deg,#f4faff,#ddecfa 56%,#f5faff)"
    },
    "deadlocked": {
        "dark": "radial-gradient(ellipse at 12% 15%,rgba(255,36,75,.34),transparent 25%),radial-gradient(ellipse at 84% 23%,rgba(156,54,255,.34),transparent 27%),radial-gradient(ellipse at 65% 88%,rgba(34,211,255,.24),transparent 26%),linear-gradient(145deg,#05040f,#18102e 55%,#070819)",
        "light": "radial-gradient(ellipse at 12% 16%,rgba(255,55,97,.16),transparent 28%),radial-gradient(ellipse at 86% 22%,rgba(157,83,255,.17),transparent 28%),linear-gradient(145deg,#f8f3ff,#e9e3fa 56%,#f3f8ff)"
    },
    "the-eschaton": {
        "dark": "radial-gradient(ellipse at 50% 16%,rgba(104,97,255,.35),transparent 28%),radial-gradient(ellipse at 80% 76%,rgba(255,172,67,.30),transparent 22%),radial-gradient(ellipse at 12% 86%,rgba(46,198,255,.26),transparent 24%),linear-gradient(145deg,#070817,#1a1a3a 50%,#080a19)",
        "light": "radial-gradient(ellipse at 50% 15%,rgba(113,113,245,.17),transparent 30%),radial-gradient(ellipse at 80% 80%,rgba(255,175,86,.18),transparent 23%),linear-gradient(145deg,#f8f6ff,#e9e8fc 58%,#f8fbff)"
    }
};

const BACKGROUND_DATABASE_NAME = 'snalist-browser-preferences';
const BACKGROUND_DATABASE_VERSION = 1;
const BACKGROUND_OBJECT_STORE = 'assets';

function openBackgroundDatabase() {
    if (!('indexedDB' in window)) return Promise.reject(new Error('IndexedDB is not available in this browser.'));
    return new Promise((resolve, reject) => {
        const request = window.indexedDB.open(BACKGROUND_DATABASE_NAME, BACKGROUND_DATABASE_VERSION);
        request.onupgradeneeded = () => {
            const db = request.result;
            if (!db.objectStoreNames.contains(BACKGROUND_OBJECT_STORE)) {
                db.createObjectStore(BACKGROUND_OBJECT_STORE);
            }
        };
        request.onsuccess = () => resolve(request.result);
        request.onerror = () => reject(request.error || new Error('Could not open browser image storage.'));
        request.onblocked = () => reject(new Error('Browser image storage is blocked by another tab.'));
    });
}

async function readBackgroundFromDatabase() {
    const db = await openBackgroundDatabase();
    return new Promise((resolve, reject) => {
        const transaction = db.transaction(BACKGROUND_OBJECT_STORE, 'readonly');
        const request = transaction.objectStore(BACKGROUND_OBJECT_STORE).get('page-background');
        let value = '';
        request.onsuccess = () => { value = typeof request.result === 'string' ? request.result : ''; };
        request.onerror = () => reject(request.error || new Error('Could not read the saved background image.'));
        transaction.oncomplete = () => { db.close(); resolve(value); };
        transaction.onerror = () => { db.close(); reject(transaction.error || new Error('Could not read the saved background image.')); };
        transaction.onabort = () => { db.close(); reject(transaction.error || new Error('Background image storage was interrupted.')); };
    });
}

async function writeBackgroundToDatabase(value) {
    const db = await openBackgroundDatabase();
    return new Promise((resolve, reject) => {
        const transaction = db.transaction(BACKGROUND_OBJECT_STORE, 'readwrite');
        transaction.objectStore(BACKGROUND_OBJECT_STORE).put(value, 'page-background');
        transaction.oncomplete = () => { db.close(); resolve(true); };
        transaction.onerror = () => { db.close(); reject(transaction.error || new Error('Could not save the background image.')); };
        transaction.onabort = () => { db.close(); reject(transaction.error || new Error('Background image saving was interrupted.')); };
    });
}

async function deleteBackgroundFromDatabase() {
    const db = await openBackgroundDatabase();
    return new Promise((resolve, reject) => {
        const transaction = db.transaction(BACKGROUND_OBJECT_STORE, 'readwrite');
        transaction.objectStore(BACKGROUND_OBJECT_STORE).delete('page-background');
        transaction.oncomplete = () => { db.close(); resolve(true); };
        transaction.onerror = () => { db.close(); reject(transaction.error || new Error('Could not remove the saved background image.')); };
        transaction.onabort = () => { db.close(); reject(transaction.error || new Error('Background image removal was interrupted.')); };
    });
}

function storedBackgroundImage() {
    try {
        const value = localStorage.getItem('snalist-background-image') || '';
        return value.length <= 2600000 ? value : '';
    } catch {
        return '';
    }
}
function storedBackgroundOverlay() {
    try {
        const value = Number(localStorage.getItem('snalist-background-overlay') || 42);
        return Number.isFinite(value) ? Math.max(0, Math.min(75, value)) : 42;
    } catch {
        return 42;
    }
}
function storedUiOpacity() {
    try {
        const raw = localStorage.getItem('snalist-ui-opacity');
        const value = Number(raw === null ? 88 : raw);
        return Number.isFinite(value) ? Math.round(Math.max(0.1, Math.min(100, value)) * 10) / 10 : 88;
    } catch {
        return 88;
    }
}

function storedBoolean(key, fallback = false) {
    try {
        const value = localStorage.getItem(key);
        return value === null ? fallback : value === 'true';
    } catch {
        return fallback;
    }
}

function storedFontScale() {
    try {
        const value = Number(localStorage.getItem('snalist-font-scale') || 100);
        return [90, 100, 110].includes(value) ? value : 100;
    } catch {
        return 100;
    }
}

function storedChoice(key, allowed, fallback) { try { const value = localStorage.getItem(key); return allowed.includes(value) ? value : fallback; } catch { return fallback; } }
function storedThemePreset() {
    try {
        const saved = localStorage.getItem('snalist-theme-preset');
        if (THEME_PRESET_IDS.includes(saved)) return saved;
        return localStorage.getItem('snalist-accent-color') ? 'custom' : 'classic';
    } catch {
        return 'classic';
    }
}
function storedAccent() {
    try {
        const value = localStorage.getItem('snalist-accent-color') || DEFAULT_ACCENT;
        return /^#[0-9a-f]{6}$/i.test(value) ? value : DEFAULT_ACCENT;
    } catch {
        return DEFAULT_ACCENT;
    }
}

function accentForeground(hex) {
    const value = String(hex || DEFAULT_ACCENT).replace('#', '');
    const red = parseInt(value.slice(0, 2), 16);
    const green = parseInt(value.slice(2, 4), 16);
    const blue = parseInt(value.slice(4, 6), 16);
    const luminance = (0.299 * red + 0.587 * green + 0.114 * blue);
    return luminance > 160 ? '#171923' : '#ffffff';
}

function syncPreferenceClasses() {
    if (!document.body) return;
    document.body.classList.toggle('snalist-compact', store.compactMode);
    document.body.classList.toggle('snalist-reduced-motion', store.reduceMotion);
    document.body.classList.toggle('snalist-wide-layout', store.wideLayout);
    document.body.classList.toggle('snalist-sticky-headers', store.stickyHeaders);
    document.body.classList.toggle('snalist-hide-avatars', store.hideAvatars);
    document.body.classList.toggle('snalist-simplified-visuals', store.simplifiedVisuals);
    document.body.classList.toggle('snalist-high-contrast', store.highContrast);
    document.body.classList.toggle('snalist-hide-flags', !store.showFlags);
    document.body.classList.toggle('snalist-hide-leaderboard-points', !store.showLeaderboardPoints);
    document.body.classList.toggle('snalist-nav-compact', store.navDensity === 'compact');
    document.body.classList.toggle('snalist-hide-record-dates', !store.showRecordDates);
    document.documentElement.style.setProperty('--snalist-corner-radius', store.cornerRoundness + 'px');
    document.documentElement.style.setProperty('--snalist-avatar-scale', store.avatarSize === 'small' ? '.82' : (store.avatarSize === 'large' ? '1.2' : '1'));
    document.documentElement.style.setProperty('--snalist-font-scale', String(store.fontScale / 100));
}

export const store = Vue.reactive({
    dark: storedBoolean('dark', false),
    accentColor: storedAccent(),
    themePreset: storedThemePreset(),
    backgroundImage: storedBackgroundImage(),
    backgroundImageStatus: storedBackgroundImage() ? 'loading' : 'idle',
    backgroundOverlay: storedBackgroundOverlay(),
    uiOpacity: storedUiOpacity(),
    compactMode: storedBoolean('snalist-compact-mode', false),
    reduceMotion: storedBoolean('snalist-reduce-motion', false),
    fontScale: storedFontScale(),
    wideLayout: storedBoolean('snalist-wide-layout', false),
    stickyHeaders: storedBoolean('snalist-sticky-headers', false),
    hideAvatars: storedBoolean('snalist-hide-avatars', false),
    simplifiedVisuals: storedBoolean('snalist-simplified-visuals', false),
    cornerRoundness: Number(storedChoice('snalist-corner-roundness', ['4','8','14'], '8')),
    highContrast: storedBoolean('snalist-high-contrast', false),
    showFlags: storedBoolean('snalist-show-flags', true),
    showLeaderboardPoints: storedBoolean('snalist-show-points', true),
    avatarSize: storedChoice('snalist-avatar-size', ['small','normal','large'], 'normal'),
    navDensity: storedChoice('snalist-nav-density', ['normal','compact'], 'normal'),
    defaultListCategory: storedChoice('snalist-default-list-category', ['all','main','legacy'], 'all'),
    rememberListFilters: storedBoolean('snalist-remember-list-filters', true),
    showRecordDates: storedBoolean('snalist-show-record-dates', true),
    currentUserAvatar: '',
    currentUserDisplayName: 'Guest',
    currentUserSignedIn: false,
    staff: false,
    get themeStyle() {
        const selected = THEME_PRESETS.find(theme => theme.id === this.themePreset);
        const palette = selected ? selected[this.dark ? 'dark' : 'light'] : (this.dark ? CLASSIC_DARK : CLASSIC_LIGHT);
        return {
            '--color-primary': this.accentColor,
            '--color-on-primary': accentForeground(this.accentColor),
            '--snagd-accent-soft': `color-mix(in srgb, ${this.accentColor} 12%, transparent)`,
            '--snagd-accent-border': `color-mix(in srgb, ${this.accentColor} 38%, transparent)`,
            '--snagd-focus-ring': `color-mix(in srgb, ${this.accentColor} 20%, transparent)`,
            '--snalist-theme-glow': `color-mix(in srgb, ${this.accentColor} 30%, transparent)`,
            '--snalist-theme-edge': `color-mix(in srgb, ${this.accentColor} 42%, ${palette.border})`,
            '--snagd-shadow': `0 16px 48px color-mix(in srgb, ${this.accentColor} 9%, rgba(0,0,0,.19))`,
            '--color-background': palette.background,
            '--color-on-background': palette.foreground,
            '--snagd-panel': `color-mix(in srgb, ${palette.panel} ${this.uiOpacity}%, transparent)`,
            '--snagd-panel-soft': `color-mix(in srgb, ${palette.panelSoft} ${this.uiOpacity}%, transparent)`,
            '--snalist-theme-scene': (THEME_SCENES[this.themePreset] || THEME_SCENES.classic)[this.dark ? 'dark' : 'light'],
            '--snalist-theme-pattern': (THEME_PATTERNS[this.themePreset] || THEME_PATTERNS.classic)[this.dark ? 'dark' : 'light'],
            '--snalist-theme-art': (THEME_ARTWORK[this.themePreset] || THEME_ARTWORK.classic)[this.dark ? 'dark' : 'light'],
            '--snalist-theme-art-blend': this.dark ? 'screen' : 'multiply',
            '--snalist-theme-art-opacity': this.backgroundImage ? '.17' : (this.dark ? '.78' : '.54'),
            '--snalist-wallpaper-tint': this.dark ? `rgba(5, 7, 12, ${this.backgroundOverlay / 100})` : `rgba(248, 250, 255, ${Math.max(0.12, this.backgroundOverlay / 140)})`,
            '--snagd-header': `color-mix(in srgb, ${palette.header} ${this.uiOpacity}%, transparent)`,
            '--snagd-border': palette.border,
            '--snagd-muted': palette.muted,
            '--snagd-control-bg': `color-mix(in srgb, ${palette.controlBg} ${this.uiOpacity}%, transparent)`,
            '--snagd-control-border': palette.controlBorder,
            '--snagd-control-hover': `color-mix(in srgb, ${palette.controlHover} ${this.uiOpacity}%, transparent)`,
            'color-scheme': this.dark ? 'dark' : 'light',
        };
    },
    setDark(value) {
        const next = Boolean(value);
        if (next === this.dark) return;
        this.dark = next;
        localStorage.setItem('dark', JSON.stringify(next));
        document.body.classList.add('theme-transitioning');
        window.clearTimeout(this.themeTransitionTimer);
        this.themeTransitionTimer = window.setTimeout(() => {
            document.body.classList.remove('theme-transitioning');
        }, 520);
    },
    toggleDark() {
        this.setDark(!this.dark);
    },
    setThemePreset(id) {
        const selected = THEME_PRESETS.find(theme => theme.id === id);
        if (!selected) return false;
        this.themePreset = selected.id;
        this.accentColor = selected.accent;
        localStorage.setItem('snalist-theme-preset', selected.id);
        localStorage.setItem('snalist-accent-color', selected.accent);
        document.body.classList.add('theme-transitioning');
        window.clearTimeout(this.themeTransitionTimer);
        this.themeTransitionTimer = window.setTimeout(() => document.body.classList.remove('theme-transitioning'), 520);
        return true;
    },
    async hydrateBackgroundImage() {
        const legacyImage = this.backgroundImage;
        try {
            const savedImage = await readBackgroundFromDatabase();
            if (this.backgroundImage !== legacyImage) return;
            if (savedImage) {
                this.backgroundImage = savedImage;
                this.backgroundImageStatus = 'loading';
                try { localStorage.removeItem('snalist-background-image'); } catch {}
                return;
            }
            if (legacyImage) {
                try {
                    await writeBackgroundToDatabase(legacyImage);
                    try { localStorage.removeItem('snalist-background-image'); } catch {}
                } catch (error) {
                    console.warn('Keeping the older locally saved background because IndexedDB is unavailable:', error.message);
                }
            }
        } catch (error) {
            console.warn('Could not load the saved wallpaper from IndexedDB:', error.message);
        }
    },
    setBackgroundImageStatus(status) {
        if (!['idle', 'loading', 'loaded', 'error'].includes(status)) return;
        this.backgroundImageStatus = status;
    },
    async setBackgroundImage(value) {
        const next = String(value || '').trim();
        if (!next) {
            this.clearBackgroundImage();
            return true;
        }
        const isDataImage = /^data:image\/(?:webp|jpeg|png|avif);base64,[a-z0-9+/=]+$/i.test(next) && next.length <= 18000000;
        let safeUrl = '';
        if (!isDataImage) {
            try {
                const parsed = new URL(next, window.location.href);
                if (parsed.protocol !== 'https:') return false;
                safeUrl = parsed.href;
            } catch {
                return false;
            }
        }
        const stored = isDataImage ? next : safeUrl;
        try {
            await writeBackgroundToDatabase(stored);
            try { localStorage.removeItem('snalist-background-image'); } catch {}
            this.backgroundImage = stored;
            this.backgroundImageStatus = 'loading';
            return true;
        } catch (error) {
            // Keep compatibility with browsers where IndexedDB is blocked, but only
            // fall back to localStorage for small image payloads or normal HTTPS URLs.
            if (stored.length > 1800000) {
                console.warn('Could not save this wallpaper in browser storage:', error.message);
                return false;
            }
            try {
                localStorage.setItem('snalist-background-image', stored);
                this.backgroundImage = stored;
                this.backgroundImageStatus = 'loading';
                return true;
            } catch (fallbackError) {
                console.warn('Could not save this background image on this device:', fallbackError.message);
                return false;
            }
        }
    },
    clearBackgroundImage() {
        try { localStorage.removeItem('snalist-background-image'); } catch {}
        this.backgroundImage = '';
        this.backgroundImageStatus = 'idle';
        deleteBackgroundFromDatabase().catch(error => console.warn('Could not remove the saved wallpaper:', error.message));
        return true;
    },
    setBackgroundOverlay(value) {
        const next = Number(value);
        if (!Number.isFinite(next) || next < 0 || next > 75) return false;
        this.backgroundOverlay = Math.round(next);
        try { localStorage.setItem('snalist-background-overlay', String(this.backgroundOverlay)); } catch {}
        return true;
    },
    setUiOpacity(value) {
        const next = Number(value);
        if (!Number.isFinite(next) || next < 0.1 || next > 100) return false;
        this.uiOpacity = Math.round(next * 10) / 10;
        try { localStorage.setItem('snalist-ui-opacity', this.uiOpacity.toFixed(1)); } catch {}
        return true;
    },
    setAccentColor(value) {
        const next = String(value || '').trim();
        if (!/^#[0-9a-f]{6}$/i.test(next)) return false;
        this.accentColor = next.toLowerCase();
        this.themePreset = 'custom';
        localStorage.setItem('snalist-accent-color', this.accentColor);
        localStorage.setItem('snalist-theme-preset', 'custom');
        return true;
    },
    setCompactMode(value) {
        this.compactMode = Boolean(value);
        localStorage.setItem('snalist-compact-mode', JSON.stringify(this.compactMode));
        syncPreferenceClasses();
    },
    setReduceMotion(value) {
        this.reduceMotion = Boolean(value);
        localStorage.setItem('snalist-reduce-motion', JSON.stringify(this.reduceMotion));
        syncPreferenceClasses();
    },
    setFontScale(value) {
        const next = Number(value);
        if (![90, 100, 110].includes(next)) return false;
        this.fontScale = next;
        localStorage.setItem('snalist-font-scale', String(next));
        syncPreferenceClasses();
        return true;
    },
    setWideLayout(value) {
        this.wideLayout = Boolean(value);
        localStorage.setItem('snalist-wide-layout', JSON.stringify(this.wideLayout));
        syncPreferenceClasses();
    },
    setStickyHeaders(value) {
        this.stickyHeaders = Boolean(value);
        localStorage.setItem('snalist-sticky-headers', JSON.stringify(this.stickyHeaders));
        syncPreferenceClasses();
    },
    setHideAvatars(value) {
        this.hideAvatars = Boolean(value);
        localStorage.setItem('snalist-hide-avatars', JSON.stringify(this.hideAvatars));
        syncPreferenceClasses();
    },
    setSimplifiedVisuals(value) {
        this.simplifiedVisuals = Boolean(value);
        localStorage.setItem('snalist-simplified-visuals', JSON.stringify(this.simplifiedVisuals));
        syncPreferenceClasses();
    },
    setCornerRoundness(value) { const n = Number(value); if (![4,8,14].includes(n)) return; this.cornerRoundness=n; localStorage.setItem('snalist-corner-roundness',String(n)); syncPreferenceClasses(); },
    setHighContrast(value) { this.highContrast=Boolean(value); localStorage.setItem('snalist-high-contrast',String(this.highContrast)); syncPreferenceClasses(); },
    setShowFlags(value) { this.showFlags=Boolean(value); localStorage.setItem('snalist-show-flags',String(this.showFlags)); syncPreferenceClasses(); },
    setShowLeaderboardPoints(value) { this.showLeaderboardPoints=Boolean(value); localStorage.setItem('snalist-show-points',String(this.showLeaderboardPoints)); syncPreferenceClasses(); },
    setAvatarSize(value) { if (!['small','normal','large'].includes(value)) return; this.avatarSize=value; localStorage.setItem('snalist-avatar-size',value); syncPreferenceClasses(); },
    setNavDensity(value) { if (!['normal','compact'].includes(value)) return; this.navDensity=value; localStorage.setItem('snalist-nav-density',value); syncPreferenceClasses(); },
    setDefaultListCategory(value) { if (!['all','main','legacy'].includes(value)) return; this.defaultListCategory=value; localStorage.setItem('snalist-default-list-category',value); },
    setRememberListFilters(value) { this.rememberListFilters=Boolean(value); localStorage.setItem('snalist-remember-list-filters',String(this.rememberListFilters)); },
    setShowRecordDates(value) { this.showRecordDates=Boolean(value); localStorage.setItem('snalist-show-record-dates',String(this.showRecordDates)); syncPreferenceClasses(); },
    resetAppearance() {
        try { localStorage.removeItem('snalist-list-filters'); } catch {}
        this.setDark(false);
        this.setThemePreset('classic');
        this.clearBackgroundImage();
        this.setBackgroundOverlay(42);
        this.setUiOpacity(88);
        this.setCompactMode(false);
        this.setReduceMotion(false);
        this.setFontScale(100);
        this.setWideLayout(false);
        this.setStickyHeaders(false);
        this.setHideAvatars(false);
        this.setSimplifiedVisuals(false);
        this.setCornerRoundness(8);
        this.setHighContrast(false);
        this.setShowFlags(true);
        this.setShowLeaderboardPoints(true);
        this.setAvatarSize('normal');
        this.setNavDensity('normal');
        this.setDefaultListCategory('all');
        this.setRememberListFilters(true);
        this.setShowRecordDates(true);
    },
});

store.hydrateBackgroundImage();

if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', syncPreferenceClasses, { once: true });
} else {
    syncPreferenceClasses();
}
