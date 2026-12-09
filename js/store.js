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
    classic: { colors: ['#b6a4ff','#6ea0ff','#f3c8ff'], motif: 'prism' },
    inferno: { colors: ['#ff3048','#ff7749','#f8c0c7'], motif: 'hell' },
    bloodbath: { colors: ['#ff3d34','#ff9b45','#9d1125'], motif: 'gears' },
    tidal: { colors: ['#30dfff','#167dff','#e6fcff','#ffe18a'], motif: 'waves' },
    limbo: { colors: ['#ffbd59','#e54154','#7971ff','#ffe3a1'], motif: 'keys' },
    golden: { colors: ['#b7da48','#638e36','#de7542'], motif: 'jungle' },
    'white-space': { colors: ['#a8d9ff','#efb8db','#f6fbff'], motif: 'architecture' },
    'change-of-scene': { colors: ['#f16c49','#64c58b','#62c8ee','#edbb67'], motif: 'cinema' },
    nhelv: { colors: ['#f4f4f6','#d52e42','#85858f'], motif: 'glitch' },
    'black-blizzard': { colors: ['#f5fbff','#65dff0','#ff914e'], motif: 'blizzard' },
    rust: { colors: ['#d18455','#8e9d98','#e5bd91'], motif: 'machinery' },
    clubstep: { colors: ['#f1d03b','#a8d92e','#49daeb'], motif: 'demon' },
    'stereo-madness': { colors: ['#3f8aff','#58d9f5','#83f36c'], motif: 'grid' },
    deadlocked: { colors: ['#ff58bd','#9b68ff','#27e8ed','#9bf05d'], motif: 'arcade' },
    'the-eschaton': { colors: ['#b49aff','#49d8ff','#ffb34c'], motif: 'crystal' }
};

function buildThemeArtwork(themeId, dark) {
    const config = THEME_ART_CONFIG[themeId] || THEME_ART_CONFIG.classic;
    const [a,b,c,d=c] = config.colors;
    const line = (color, width=2) => 'fill="none" stroke="' + color + '" stroke-width="' + width + '" stroke-linecap="round" stroke-linejoin="round"';
    const gear = (x,y,r,color) => {
        const points = [];
        for (let i=0;i<32;i+=1) {
            const angle = Math.PI*2*i/32-Math.PI/2, radius = r*(i%4<2?1:.83);
            points.push((Math.cos(angle)*radius).toFixed(1)+','+(Math.sin(angle)*radius).toFixed(1));
        }
        return '<g transform="translate('+x+' '+y+')"><polygon points="'+points.join(' ')+'" fill="'+color+'" fill-opacity=".09" stroke="'+color+'" stroke-width="3"/><circle r="'+(r*.56)+'" '+line(color,2)+'/><circle r="'+(r*.16)+'" fill="'+color+'" fill-opacity=".25" stroke="'+color+'" stroke-width="2"/></g>';
    };
    const key = (x,y,s,color,angle=0) => '<g transform="translate('+x+' '+y+') rotate('+angle+') scale('+s+')" '+line(color,6)+'><circle r="12"/><path d="M12 0H59V13H45V25H32V13H12"/></g>';
    const shard = (x,y,s,color,angle=0) => '<g transform="translate('+x+' '+y+') rotate('+angle+') scale('+s+')"><path d="M0-110 31-28 17 88-28 40-13-38Z" fill="'+color+'" fill-opacity=".15" stroke="'+color+'" stroke-width="2"/><path d="M0-110 0 8 17 88 M-13-38 0 8 31-28" '+line(color,1.4)+'/></g>';
    let art = '';

    switch (config.motif) {
        case 'prism':
            art = '<g opacity=".72"><path d="M-35 300 170 85 375 300 170 515Z M170 85V515 M-35 300H375 M-35 300 170 410 375 300" '+line(a,2)+'/><path d="M110 240 170 180 230 240 170 300Z" fill="'+b+'" fill-opacity=".1" stroke="'+b+'" stroke-width="2"/><path d="M1225 690 1420 485 1615 690 1420 895Z M1420 485V895 M1225 690H1615" '+line(c,2)+'/></g><g opacity=".4"><circle cx="1420" cy="190" r="82" '+line(a,2)+'/><circle cx="1420" cy="190" r="53" '+line(c,1.5)+'/><path d="M0 710 170 615 340 710 M1260 170 1435 80 1600 170" '+line(b,3)+'/></g>';
            break;
        case 'hell':
            art = '<g transform="translate(150 260)" opacity=".62"><path d="M-126-70 -58-42 -28-116 10-52 84-106 71-28 139 4 72 35 84 112 12 62 -36 122 -52 47 -130 40 -76-12Z" fill="'+a+'" fill-opacity=".12" stroke="'+a+'" stroke-width="3"/><path d="M-80-8 -30-28 0-5 38-27 91-5 54 19 15 35-28 28Z" fill="#050306" stroke="'+b+'" stroke-width="2"/><path d="M-48-2 -25-16 -7-1 M20-2 43-16 59-1" '+line(c,5)+'/></g><g opacity=".44"><path d="M0 750 80 660 142 755 205 630 273 755 345 662 414 755 M1180 220 1245 125 1310 220 1378 112 1443 220 1510 120 1580 220" '+line(a,3)+'/><path d="M120 840 210 760 295 850 M1320 850 1405 755 1490 850" '+line(b,2)+'/><circle cx="1410" cy="650" r="120" '+line(a,2)+'/></g>';
            break;
        case 'gears':
            art = gear(170,220,112,a)+gear(1435,760,145,a)+gear(1330,190,58,b)+'<g opacity=".48"><path d="M0 95 125 220 250 95 M1230 980 1370 820 1510 980 M0 500 170 420 330 500 M1280 420 1450 330 1610 420" '+line(b,2)+'/><path d="M60 0 140 95 245 20 M1280 50 1390 130 1510 25" '+line(c,1.4)+'/><circle cx="410" cy="775" r="5" fill="'+c+'"/><circle cx="1110" cy="240" r="4" fill="'+c+'"/></g>';
            break;
        case 'waves':
            art = '<g opacity=".62"><path d="M-70 680 C130 470 255 840 455 610S770 390 970 620 1310 850 1690 520" stroke="'+b+'" stroke-width="92" stroke-opacity=".14" fill="none"/><path d="M-70 680 C130 470 255 840 455 610S770 390 970 620 1310 850 1690 520" '+line(a,5)+'/><path d="M-80 760 C120 560 270 920 485 700S790 500 1000 710 1320 930 1690 635" '+line(c,4)+'/><path d="M-80 825 C130 640 290 985 510 775S810 585 1035 790 1360 1000 1690 735" '+line(b,2)+'/><path d="M900 120 C980 25 1130 25 1210 120 C1130 215 980 215 900 120Z" fill="'+d+'" fill-opacity=".12" stroke="'+c+'" stroke-width="2"/><circle cx="1055" cy="120" r="55" '+line(d,2)+'/></g><g opacity=".48"><path d="M0 130 110 40 220 130 110 220Z M260 300 335 235 410 300 335 365Z M1290 65 1395-20 1500 65 1395 150Z" fill="'+b+'" fill-opacity=".08" stroke="'+b+'" stroke-width="2"/><path d="M-30 510 35 455 100 510 M1510 450 1575 390 1640 450" '+line(c,3)+'/><circle cx="285" cy="115" r="7" fill="'+d+'"/><circle cx="1460" cy="290" r="5" fill="'+c+'"/></g>';
            break;
        case 'keys':
            art = '<g opacity=".55"><circle cx="1290" cy="495" r="190" '+line(b,2)+'/><circle cx="1290" cy="495" r="145" stroke="'+a+'" stroke-width="6" stroke-dasharray="16 18" fill="none"/><circle cx="1290" cy="495" r="92" '+line(d,2)+'/><path d="M1110 495 A180 180 0 0 1 1290 315 M1290 675 A180 180 0 0 1 1470 495" '+line(b,5)+'/><path d="M0 120 160 260 320 120 M0 880 160 740 320 880 M1080 80 1240 210 1400 80" '+line(b,2)+'/></g>'+key(190,190,.92,a,-18)+key(450,690,.7,d,22)+key(1030,190,.78,a,18)+key(1470,835,.75,d,-22)+'<g opacity=".4"><path d="M180 40V120 M180 120 205 145 230 120 255 145 280 120 M470 790 495 815 520 790 545 815 570 790" '+line(b,2)+'/></g>';
            break;
        case 'jungle':
            art = '<g opacity=".56"><path d="M80 0 C130 180 20 280 130 450S80 760 190 1000 M1520 0 C1430 180 1580 300 1460 465S1510 760 1400 1000" '+line(b,5)+'/><path d="M130 245 C-5 165-15 70 55 35 C140 75 185 165 130 245Z M125 485 C0 430-8 330 64 300 C151 340 190 420 125 485Z M151 725 C22 650 20 550 90 535 C177 570 212 650 151 725Z M1465 225 C1590 140 1600 70 1530 32 C1440 70 1400 160 1465 225Z M1450 535 C1570 480 1590 380 1515 350 C1435 390 1400 470 1450 535Z" fill="'+a+'" fill-opacity=".13" stroke="'+a+'" stroke-width="2"/><path d="M70 690H245V1000H70Z M1340 670H1515V1000H1340Z" fill="'+b+'" fill-opacity=".08" stroke="'+b+'" stroke-width="3"/><path d="M70 690 155 625 245 690 M1340 670 1425 605 1515 670" '+line(c,3)+'/></g><g opacity=".4"><path d="M0 345 C110 250 180 310 245 220 M1350 310 C1430 210 1510 260 1600 150 M0 850 C100 760 195 840 285 730 M1310 850 C1420 745 1510 825 1600 720" '+line(b,3)+'/></g>';
            break;
        case 'architecture':
            art = '<g opacity=".52"><path d="M90 125H490V430H90Z M1110 90H1510V395H1110Z M190 600H520V865H190Z M1080 610H1430V900H1080Z" '+line(a,2)+'/><path d="M90 125 290 40 490 125 M1110 90 1310 10 1510 90 M190 600 355 525 520 600 M1080 610 1255 535 1430 610" '+line(b,2)+'/><path d="M290 40V340 M1310 10V320 M355 525V800 M1255 535V830" '+line(c,1.5)+'/><path d="M650 170 800 85 950 170 950 390 800 475 650 390Z M800 85V475 M650 170 800 255 950 170 M650 390 800 255 950 390" '+line(a,2)+'/><circle cx="800" cy="255" r="9" fill="'+b+'" fill-opacity=".65"/></g><g opacity=".36"><path d="M0 520 70 450 140 520 70 590Z M1470 490 1540 420 1610 490 1540 560Z M565 825 620 770 675 825 620 880Z" fill="'+b+'" fill-opacity=".13" stroke="'+b+'" stroke-width="2"/><path d="M580 120H1020 M580 880H1020" '+line(c,1.5)+'/></g>';
            break;
        case 'cinema':
            art = '<g opacity=".48"><path d="M0 80H360V920H0Z M1240 40H1600V960H1240Z" '+line(d,2)+'/><path d="M20 80V920 M80 80V920 M140 80V920 M200 80V920 M260 80V920 M320 80V920 M1260 40V960 M1320 40V960 M1380 40V960 M1440 40V960 M1500 40V960 M1560 40V960" stroke="'+d+'" stroke-width="2" stroke-opacity=".55"/><path d="M460 0 C350 180 420 290 530 370 M1140 0 C1250 180 1180 290 1070 370" '+line(a,5)+'/><path d="M460 0 C580 180 510 290 400 370 M1140 0 C1020 180 1090 290 1200 370" '+line(b,5)+'/><rect x="620" y="270" width="360" height="245" rx="18" fill="'+c+'" fill-opacity=".08" stroke="'+c+'" stroke-width="3"/><path d="M675 325H925V455H675Z M800 515V575 M720 575H880" '+line(c,2)+'/></g><g opacity=".4"><path d="M0 700 360 540 540 700 360 860Z M1060 720 1240 550 1600 720 1240 890Z" fill="'+a+'" fill-opacity=".08" stroke="'+a+'" stroke-width="2"/><circle cx="800" cy="770" r="66" '+line(c,2)+'/><circle cx="800" cy="770" r="39" '+line(d,2)+'/></g>';
            break;
        case 'glitch':
            art = '<g opacity=".58"><path d="M100 170H580L650 240V690H170L100 620Z M940 260H1390L1500 370V820H1050L940 710Z" '+line(a,2)+'/><path d="M145 250H500 M145 285H580 M145 320H415 M145 355H560 M145 390H480 M145 425H535 M985 345H1350 M985 380H1420 M985 415H1300 M985 450H1450 M985 485H1370" stroke="'+a+'" stroke-width="3" stroke-opacity=".55"/><path d="M0 490H390L430 450H700 M850 170V420L810 460V900 M1120 0V160L1160 200H1600" '+line(b,4)+'/><path d="M0 525H340 M1260 220H1600 M280 820H650 M850 640H1180" stroke="'+b+'" stroke-width="9" stroke-opacity=".35"/><path d="M250 480H510 M1040 570H1320" stroke="'+c+'" stroke-width="13" stroke-opacity=".35"/></g><g opacity=".32"><circle cx="800" cy="500" r="250" '+line(a,1.5)+'/><circle cx="800" cy="500" r="190" '+line(c,1.5)+'/><circle cx="800" cy="500" r="130" '+line(a,1.5)+'/></g>';
            break;
        case 'blizzard':
            art = '<g opacity=".64"><path d="M-50 300 65 225 155 315 245 210 340 305 440 190 535 290 630 180 725 280 820 170 920 280 1020 180 1110 280 1210 190 1310 290 1410 200 1510 290 1660 195" stroke="'+a+'" stroke-width="8" fill="none"/><path d="M-50 700 65 775 155 685 245 790 340 695 440 810 535 710 630 825 725 720 820 830 920 720 1020 810 1110 710 1210 800 1310 700 1410 790 1510 700 1660 810" stroke="'+a+'" stroke-width="7" fill="none"/><path d="M-20 500H1620" stroke="'+b+'" stroke-width="3" stroke-dasharray="12 20" opacity=".65"/><path d="M0 130H1600 M0 145 C350 60 520 110 800 155S1280 210 1600 112" stroke="'+c+'" stroke-width="3" fill="none" opacity=".8"/></g><g opacity=".4"><path d="M190 420 270 340 350 420 270 500Z M1250 570 1330 490 1410 570 1330 650Z" fill="'+b+'" fill-opacity=".1" stroke="'+b+'" stroke-width="2"/><circle cx="390" cy="155" r="4" fill="'+c+'"/><circle cx="1110" cy="175" r="3" fill="'+c+'"/></g>';
            break;
        case 'machinery':
            art = gear(180,220,130,a)+gear(1415,775,165,b)+gear(1350,200,62,c)+'<g opacity=".5"><path d="M0 80H310L390 160V340 M1220 0V250L1300 330H1600 M0 850H320L410 760H580 M1010 1000V820L1090 740H1600" '+line(b,3)+'/><path d="M390 160 510 160V245H630 M1090 740 980 740V650H850 M800 0V135 M800 865V1000" '+line(a,2)+'/><rect x="505" y="140" width="130" height="105" fill="'+a+'" fill-opacity=".08" stroke="'+a+'" stroke-width="2"/><rect x="820" y="655" width="150" height="100" fill="'+b+'" fill-opacity=".08" stroke="'+b+'" stroke-width="2"/><circle cx="580" cy="190" r="8" fill="'+c+'"/><circle cx="895" cy="705" r="8" fill="'+c+'"/></g>';
            break;
        case 'demon':
            art = '<g transform="translate(800 475)" opacity=".6"><path d="M-245-80 -340-230 -155-165 -80-260 0-145 80-260 155-165 340-230 245-80 285 110 160 225 0 275-160 225-285 110Z" fill="#050402" fill-opacity=".7" stroke="'+a+'" stroke-width="4"/><path d="M-170-48 -85-105 0-55 85-105 170-48 110 0 0 30-110 0Z" fill="#050402" stroke="'+a+'" stroke-width="3"/><path d="M-150-42 -90-77 -45-35 M45-35 90-77 150-42" '+line(b,10)+'/><path d="M-120 110 -78 75 -40 118 0 78 40 118 78 75 120 110" '+line(a,7)+'/><path d="M-70 128 -50 184 -24 133 0 192 24 133 50 184 70 128" fill="'+a+'" fill-opacity=".35" stroke="'+a+'" stroke-width="3"/></g><g opacity=".38"><path d="M0 160H320 M1280 160H1600 M0 790H360 M1240 790H1600" '+line(b,2)+'/><path d="M120 0 180 120 240 0 M1360 0 1420 120 1480 0" '+line(a,4)+'/><circle cx="230" cy="480" r="72" '+line(c,3)+'/><circle cx="1370" cy="480" r="72" '+line(c,3)+'/></g>';
            break;
        case 'grid':
            art = '<g opacity=".6"><path d="M0 0H1600V1000H0Z M0 250H1600 M0 500H1600 M0 750H1600 M400 0V1000 M800 0V1000 M1200 0V1000" '+line(a,1)+' opacity=".36"/><path d="M-30 800 80 690 190 800 300 690 410 800 M1190 810 1300 700 1410 810 1520 700 1630 810" '+line(c,6)+'/><path d="M170 310 225 205 280 310Z M1320 430 1375 325 1430 430Z M650 850 705 745 760 850Z" fill="#050b19" stroke="'+b+'" stroke-width="4"/><path d="M80 90 120 45 160 90 120 135Z M1430 120 1470 75 1510 120 1470 165Z" fill="'+c+'" fill-opacity=".16" stroke="'+c+'" stroke-width="2"/></g>';
            break;
        case 'arcade':
            art = '<g opacity=".6"><path d="M0 295 C160 190 270 385 430 280S700 180 850 280 1130 390 1280 280 1480 175 1640 285" stroke="'+a+'" stroke-width="12" fill="none"/><path d="M0 360 C160 255 270 450 430 345S700 245 850 345 1130 455 1280 345 1480 240 1640 350" '+line(c,3)+'/><path d="M120 0V650H245V0 M1360 0V650H1485V0" stroke="'+c+'" stroke-width="5" stroke-dasharray="18 12" fill="none"/><path d="M120 250H245 M1360 250H1485" stroke="'+a+'" stroke-width="22" stroke-opacity=".24"/><path d="M0 760 100 660 200 760 300 660 400 760 M1200 770 1300 670 1400 770 1500 670 1600 770" '+line(b,4)+'/><circle cx="510" cy="640" r="45" fill="'+d+'" fill-opacity=".16" stroke="'+d+'" stroke-width="5"/><circle cx="510" cy="640" r="13" fill="'+d+'"/><circle cx="1080" cy="175" r="38" fill="'+d+'" fill-opacity=".16" stroke="'+d+'" stroke-width="5"/><circle cx="1080" cy="175" r="11" fill="'+d+'"/></g>';
            break;
        case 'crystal':
            art = '<g opacity=".58">'+shard(190,330,1.7,a,-18)+shard(1380,360,1.5,a,20)+shard(1270,790,.95,b,-28)+shard(430,820,.78,c,35)+shard(920,150,.8,b,-8)+'<path d="M625 480 800 335 975 480 975 690 800 835 625 690Z M800 335V835 M625 480 800 590 975 480 M625 690 800 590 975 690" '+line(a,2)+'/><circle cx="800" cy="590" r="118" stroke="'+b+'" stroke-width="5" stroke-dasharray="35 13" fill="none"/><circle cx="800" cy="590" r="76" '+line(c,2)+'/><circle cx="800" cy="590" r="31" fill="'+c+'" fill-opacity=".16" stroke="'+c+'" stroke-width="3"/><circle cx="1210" cy="185" r="70" '+line(c,4)+'/><circle cx="1210" cy="185" r="42" '+line(b,2)+'/><circle cx="290" cy="700" r="58" '+line(b,4)+'/></g>';
            break;
    }

    const overallOpacity = dark ? '.76' : '.52';
    const svg = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1600 1000" preserveAspectRatio="xMidYMid slice">' +
        '<defs><linearGradient id="mist" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="'+a+'" stop-opacity=".25"/><stop offset="1" stop-color="'+c+'" stop-opacity="0"/></linearGradient><radialGradient id="glow"><stop offset="0" stop-color="'+c+'" stop-opacity=".18"/><stop offset="1" stop-color="'+c+'" stop-opacity="0"/></radialGradient></defs>' +
        '<rect width="1600" height="1000" fill="url(#mist)" opacity=".16"/><ellipse cx="800" cy="500" rx="690" ry="420" fill="url(#glow)"/>' +
        '<g opacity="'+overallOpacity+'" stroke-linecap="round" stroke-linejoin="round">'+art+'</g>' +
        '<g fill="'+c+'" opacity="'+(dark?'.52':'.3')+'"><circle cx="350" cy="115" r="3"/><circle cx="515" cy="805" r="2.5"/><circle cx="1190" cy="100" r="3"/><circle cx="1270" cy="935" r="2"/><circle cx="650" cy="320" r="2"/><circle cx="1015" cy="670" r="2.5"/><circle cx="90" cy="550" r="2"/><circle cx="1510" cy="500" r="3"/><circle cx="780" cy="80" r="2"/><circle cx="830" cy="930" r="2"/></g></svg>';
    return 'url("data:image/svg+xml,' + encodeURIComponent(svg) + '")';
}

export const THEME_ARTWORK = Object.fromEntries(
    Object.keys(THEME_ART_CONFIG).map(id => [id, {
        dark: buildThemeArtwork(id, true),
        light: buildThemeArtwork(id, false),
    }])
);


const THEME_SCENES = {
    classic: { dark: 'radial-gradient(ellipse at 50% 0%,rgba(139,121,255,.30),transparent 35%),radial-gradient(ellipse at 16% 78%,rgba(53,108,225,.18),transparent 42%),linear-gradient(135deg,#060816 0%,#17172d 52%,#080a18 100%)', light: 'radial-gradient(ellipse at 18% 0%,rgba(117,100,238,.18),transparent 36%),linear-gradient(135deg,#f8f7ff,#e9ecfb 55%,#f7f8fd)' },
    inferno: { dark: 'radial-gradient(ellipse at 77% 10%,rgba(255,40,58,.46),transparent 27%),radial-gradient(ellipse at 18% 88%,rgba(150,5,28,.38),transparent 36%),linear-gradient(120deg,#030204 0%,#17050a 46%,#320914 72%,#050204 100%)', light: 'radial-gradient(ellipse at 78% 8%,rgba(255,55,76,.20),transparent 30%),linear-gradient(135deg,#fff5f6,#f4dfe5 58%,#fff8f8)' },
    bloodbath: { dark: 'radial-gradient(ellipse at 18% 18%,rgba(255,62,43,.42),transparent 25%),radial-gradient(ellipse at 88% 80%,rgba(173,26,15,.42),transparent 30%),radial-gradient(ellipse at 51% 52%,rgba(106,4,13,.27),transparent 48%),linear-gradient(145deg,#050203,#26080a 48%,#100405)', light: 'radial-gradient(ellipse at 16% 18%,rgba(255,92,62,.21),transparent 28%),linear-gradient(135deg,#fff5f1,#f3e0dc 55%,#fff8f5)' },
    tidal: { dark: 'radial-gradient(ellipse at 52% 100%,rgba(38,223,255,.38),transparent 31%),radial-gradient(ellipse at 15% 10%,rgba(16,113,235,.42),transparent 38%),radial-gradient(ellipse at 90% 28%,rgba(44,192,255,.24),transparent 30%),linear-gradient(180deg,#031329 0%,#064474 46%,#062c4b 73%,#041b31 100%)', light: 'radial-gradient(ellipse at 50% 100%,rgba(29,190,245,.28),transparent 34%),radial-gradient(ellipse at 18% 10%,rgba(79,170,248,.22),transparent 33%),radial-gradient(ellipse at 86% 26%,rgba(255,225,138,.15),transparent 24%),linear-gradient(180deg,#fafdff 0%,#d8f3ff 53%,#eefaff 100%)' },
    limbo: { dark: 'radial-gradient(ellipse at 52% 80%,rgba(224,45,61,.26),transparent 24%),radial-gradient(ellipse at 15% 13%,rgba(255,189,89,.20),transparent 22%),radial-gradient(ellipse at 85% 20%,rgba(104,92,216,.24),transparent 30%),linear-gradient(145deg,#050611,#15142d 48%,#17090f 76%,#07050d)', light: 'radial-gradient(ellipse at 50% 88%,rgba(226,53,70,.15),transparent 28%),radial-gradient(ellipse at 82% 12%,rgba(255,189,89,.16),transparent 25%),linear-gradient(145deg,#f9f7ff,#eee9f5 55%,#fff5f2)' },
    golden: { dark: 'radial-gradient(ellipse at 48% 22%,rgba(123,157,38,.30),transparent 28%),radial-gradient(ellipse at 82% 82%,rgba(178,214,45,.16),transparent 28%),radial-gradient(ellipse at 16% 70%,rgba(190,73,23,.17),transparent 23%),linear-gradient(155deg,#040804,#17220a 50%,#070a04)', light: 'radial-gradient(ellipse at 50% 18%,rgba(129,164,48,.17),transparent 29%),radial-gradient(ellipse at 84% 80%,rgba(190,119,58,.10),transparent 25%),linear-gradient(145deg,#fbfbed,#e9efd8 56%,#f8f8ef)' },
    'white-space': { dark: 'radial-gradient(ellipse at 50% 2%,rgba(220,239,255,.23),transparent 35%),radial-gradient(ellipse at 82% 72%,rgba(99,169,240,.19),transparent 28%),linear-gradient(145deg,#091725,#18334d 52%,#0a1a2a)', light: 'radial-gradient(ellipse at 40% 8%,rgba(148,199,255,.28),transparent 37%),radial-gradient(ellipse at 85% 76%,rgba(239,184,219,.20),transparent 30%),linear-gradient(145deg,#ffffff,#edf7ff 58%,#fdfaff)' },
    'change-of-scene': { dark: 'radial-gradient(ellipse at 12% 18%,rgba(223,57,43,.38),transparent 26%),radial-gradient(ellipse at 83% 18%,rgba(45,166,92,.30),transparent 29%),radial-gradient(ellipse at 53% 86%,rgba(246,179,58,.24),transparent 30%),radial-gradient(ellipse at 88% 84%,rgba(33,178,196,.22),transparent 28%),linear-gradient(135deg,#090e12,#17251f 48%,#11182a)', light: 'radial-gradient(ellipse at 8% 15%,rgba(244,99,68,.18),transparent 27%),radial-gradient(ellipse at 85% 20%,rgba(68,190,120,.17),transparent 27%),radial-gradient(ellipse at 50% 90%,rgba(248,186,62,.16),transparent 28%),linear-gradient(135deg,#fff5eb,#eaf6ed 52%,#e9f6fc)' },
    nhelv: { dark: 'radial-gradient(ellipse at 50% 50%,rgba(226,43,55,.18),transparent 28%),repeating-radial-gradient(ellipse at 52% 50%,transparent 0 62px,rgba(240,240,245,.045) 64px 67px,transparent 69px 94px),linear-gradient(135deg,#020204,#17171c 52%,#060609)', light: 'radial-gradient(ellipse at 50% 50%,rgba(220,42,52,.09),transparent 30%),repeating-radial-gradient(ellipse at 52% 50%,transparent 0 62px,rgba(30,30,35,.025) 64px 67px,transparent 69px 94px),linear-gradient(135deg,#f8f8f9,#e8e8ea 52%,#fafafa)' },
    'black-blizzard': { dark: 'radial-gradient(ellipse at 50% -8%,rgba(255,117,49,.62),transparent 28%),radial-gradient(ellipse at 48% 24%,rgba(236,75,23,.17),transparent 36%),linear-gradient(180deg,#24150f 0%,#0a090a 34%,#020304 100%)', light: 'radial-gradient(ellipse at 50% 0%,rgba(255,144,55,.23),transparent 27%),linear-gradient(180deg,#fff0df 0%,#eef1f2 36%,#fafcfd 100%)' },
    rust: { dark: 'radial-gradient(ellipse at 82% 18%,rgba(209,132,85,.31),transparent 29%),radial-gradient(ellipse at 18% 78%,rgba(104,74,52,.31),transparent 34%),radial-gradient(ellipse at 48% 52%,rgba(84,102,95,.10),transparent 46%),linear-gradient(145deg,#070605,#25160f 50%,#0b0806)', light: 'radial-gradient(ellipse at 82% 18%,rgba(212,120,74,.18),transparent 29%),linear-gradient(145deg,#fcf4ec,#ead9ca 55%,#faf3eb)' },
    clubstep: { dark: 'radial-gradient(ellipse at 72% 20%,rgba(241,207,59,.26),transparent 27%),radial-gradient(ellipse at 18% 85%,rgba(14,215,192,.17),transparent 28%),linear-gradient(145deg,#080701,#2a2108 52%,#100d03)', light: 'radial-gradient(ellipse at 72% 18%,rgba(245,205,60,.20),transparent 27%),linear-gradient(145deg,#fffbea,#f2e7bf 55%,#fffbed)' },
    'stereo-madness': { dark: 'radial-gradient(ellipse at 22% 18%,rgba(45,143,255,.38),transparent 30%),radial-gradient(ellipse at 78% 80%,rgba(88,217,245,.18),transparent 26%),linear-gradient(145deg,#030b1b,#0d2d59 55%,#05162e)', light: 'radial-gradient(ellipse at 20% 12%,rgba(76,154,255,.19),transparent 32%),linear-gradient(145deg,#f4faff,#ddecfa 56%,#f5faff)' },
    deadlocked: { dark: 'radial-gradient(ellipse at 12% 15%,rgba(255,56,166,.32),transparent 25%),radial-gradient(ellipse at 84% 23%,rgba(156,54,255,.33),transparent 27%),radial-gradient(ellipse at 65% 88%,rgba(34,211,255,.23),transparent 26%),linear-gradient(145deg,#05040f,#1b1031 55%,#09071c)', light: 'radial-gradient(ellipse at 12% 16%,rgba(255,55,151,.15),transparent 28%),radial-gradient(ellipse at 86% 22%,rgba(157,83,255,.16),transparent 28%),linear-gradient(145deg,#f9f3ff,#ebe3fa 56%,#f3f8ff)' },
    'the-eschaton': { dark: 'radial-gradient(ellipse at 50% 16%,rgba(130,112,255,.34),transparent 28%),radial-gradient(ellipse at 80% 76%,rgba(255,172,67,.27),transparent 22%),radial-gradient(ellipse at 12% 86%,rgba(46,198,255,.24),transparent 24%),linear-gradient(145deg,#070817,#1a1a3d 50%,#080a1b)', light: 'radial-gradient(ellipse at 50% 15%,rgba(113,113,245,.17),transparent 30%),radial-gradient(ellipse at 80% 80%,rgba(255,175,86,.16),transparent 23%),linear-gradient(145deg,#f8f6ff,#e9e8fc 58%,#f8fbff)' }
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
