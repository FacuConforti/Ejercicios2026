(function () {
  const STORAGE_KEY = 'gym_gacha_state_v1';
  const EARNED_KEY = 'gym_earned_log_v1';
  const PULL_COST = 100;
  const RECYCLE_VALUE = 35;
  const DAILY_MAX_POINTS = 100;

  const BODY_SHAPES = [
    { id: 'chibi', label: '' },
    { id: 'buff', label: 'Fornido' },
    { id: 'chonk', label: 'Robusto' },
    { id: 'tall', label: 'Esbelto' },
    { id: 'quadruped', label: 'Bestia' },
    { id: 'floating', label: 'Místico' }
  ];

  const SPECIES = [
    { id: 'cat', name: 'Gato', muzzle: 'cat' },
    { id: 'dog', name: 'Perro', muzzle: 'snout' },
    { id: 'bear', name: 'Oso', muzzle: 'snout' },
    { id: 'fox', name: 'Zorro', muzzle: 'cat' },
    { id: 'bunny', name: 'Conejo', muzzle: 'cat' },
    { id: 'frog', name: 'Rana', muzzle: 'wide' },
    { id: 'bull', name: 'Toro', muzzle: 'bovine' },
    { id: 'dino', name: 'Dino', muzzle: 'snout' },
    { id: 'penguin', name: 'Pingüino', muzzle: 'beak' },
    { id: 'axolotl', name: 'Ajolote', muzzle: 'wide' }
  ];

  const PALETTES = [
    { name: 'Tóxico', primary: '#8b5cf6', secondary: '#22c55e', eye: '#a3e635' },
    { name: 'Neón', primary: '#06b6d4', secondary: '#ec4899', eye: '#fef08a' },
    { name: 'Volcánico', primary: '#ef4444', secondary: '#f59e0b', eye: '#fde047' },
    { name: 'Galáctico', primary: '#3b82f6', secondary: '#c084fc', eye: '#38bdf8' },
    { name: 'Selva', primary: '#10b981', secondary: '#fde047', eye: '#ffffff' },
    { name: 'Sakura', primary: '#f472b6', secondary: '#f8fafc', eye: '#fb7185' },
    { name: 'Obsidiana', primary: '#334155', secondary: '#c8ff00', eye: '#c8ff00' },
    { name: 'Mandarina', primary: '#f97316', secondary: '#38bdf8', eye: '#ffffff' },
    { name: 'Real', primary: '#eab308', secondary: '#7e22ce', eye: '#fef08a' },
    { name: 'Ártico', primary: '#e2e8f0', secondary: '#0ea5e9', eye: '#38bdf8' },
    { name: 'Lava', primary: '#1e293b', secondary: '#ef4444', eye: '#f97316' },
    { name: 'Menta', primary: '#34d399', secondary: '#78350f', eye: '#fef08a' }
  ];

  const PATTERNS = [
    { id: 'solid', label: '' },
    { id: 'spots', label: 'Manchado' },
    { id: 'stripes', label: 'Atigrado' },
    { id: 'split', label: 'Bicolor' },
    { id: 'mask', label: 'Enmascarado' },
    { id: 'tuxedo', label: 'Pechera' }
  ];

  const HORNS = [
    { id: 'none', label: '' },
    { id: 'bull', label: 'con Cuernos de Toro' },
    { id: 'devil', label: 'Endiablado' },
    { id: 'unicorn', label: 'Unicornio' },
    { id: 'crown', label: 'Coronado' },
    { id: 'headband', label: 'Atleta' },
    { id: 'cap', label: 'con Gorra' },
    { id: 'mohawk', label: 'Punk' }
  ];

  const BACKS = [
    { id: 'none', label: '' },
    { id: 'bat', label: 'Alado' },
    { id: 'angel', label: 'Celestial' },
    { id: 'spikes', label: 'Dracónico' },
    { id: 'tail', label: 'Ígneo' },
    { id: 'jetpack', label: 'Propulsor' },
    { id: 'shell', label: 'Acorazado' }
  ];

  const EYES = [
    { id: 'cute', label: '' },
    { id: 'fierce', label: 'Furioso' },
    { id: 'star', label: 'Estelar' },
    { id: 'visor', label: 'Cyber' },
    { id: 'shades', label: 'Fachero' }
  ];

  const GEAR = [
    { id: 'none', label: '' },
    { id: 'dumbbell', label: 'Mamado' },
    { id: 'kettlebell', label: 'Halterófilo' },
    { id: 'chain', label: 'de Oro' },
    { id: 'barbell', label: 'Hércules' },
    { id: 'shaker', label: 'Proteico' }
  ];

  const RARITIES = {
    comun: { key: 'comun', name: 'Común', color: '#94a3b8', bg: 'rgba(148, 163, 184, 0.14)' },
    raro: { key: 'raro', name: 'Raro', color: '#38bdf8', bg: 'rgba(56, 189, 248, 0.15)' },
    epico: { key: 'epico', name: 'Épico', color: '#c084fc', bg: 'rgba(192, 132, 252, 0.16)' },
    legendario: { key: 'legendario', name: 'Legendario', color: '#facc15', bg: 'rgba(250, 204, 21, 0.18)' }
  };

  function inferBodyType(pet) {
    if (pet.bodyType) return pet.bodyType;
    const fallbacks = ['buff', 'chonk', 'tall', 'quadruped', 'floating', 'chibi'];
    let hash = 0;
    const str = String(pet.id || pet.species || '');
    for (let i = 0; i < str.length; i++) {
      hash = (hash * 31 + str.charCodeAt(i)) | 0;
    }
    return fallbacks[Math.abs(hash) % fallbacks.length];
  }

  function loadState() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (!Array.isArray(parsed.loungeIds)) {
          parsed.loungeIds = (parsed.pets || []).slice(0, 3).map((p) => p.id);
        }
        return parsed;
      }
    } catch (_) {}
    return {
      points: 100,
      pets: [],
      equippedId: null,
      loungeIds: []
    };
  }

  function saveState(state) {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    updateAllUI();
    if (window.Lounge3D) window.Lounge3D.refresh();
  }

  function loadEarnedLog() {
    try {
      return JSON.parse(localStorage.getItem(EARNED_KEY) || '{}');
    } catch (_) {
      return {};
    }
  }

  function saveEarnedLog(log) {
    localStorage.setItem(EARNED_KEY, JSON.stringify(log));
  }

  function todayKey() {
    const d = new Date();
    return `${d.getFullYear()}-${d.getMonth() + 1}-${d.getDate()}`;
  }

  function getEarnedToday(log = loadEarnedLog()) {
    const prefix = todayKey();
    const totalKey = `${prefix}_TOTAL_EARNED`;
    if (typeof log[totalKey] === 'number' && !Number.isNaN(log[totalKey])) {
      return Math.max(0, Math.min(DAILY_MAX_POINTS, log[totalKey]));
    }
    let inferred = 0;
    Object.keys(log).forEach((k) => {
      if (!k.startsWith(`${prefix}_`) || k === totalKey) return;
      if (log[k]) {
        inferred += k.startsWith(`${prefix}_FULL_`) ? 50 : 25;
      }
    });
    return Math.min(DAILY_MAX_POINTS, inferred);
  }

  const pick = (arr) => arr[Math.floor(Math.random() * arr.length)];
  const pickNonEmpty = (arr) => pick(arr.filter((i) => i.id !== 'none'));

  function generateChimera() {
    const roll = Math.random() * 100;
    let rarityKey = 'comun';
    if (roll < 6) rarityKey = 'legendario';
    else if (roll < 22) rarityKey = 'epico';
    else if (roll < 52) rarityKey = 'raro';

    const species = pick(SPECIES);
    const bodyShape = pick(BODY_SHAPES);
    const palette = pick(PALETTES);
    let pattern = PATTERNS[0];
    let horn = HORNS[0];
    let back = BACKS[0];
    let eye = EYES[0];
    let gear = GEAR[0];

    if (rarityKey === 'comun') {
      pattern = Math.random() < 0.5 ? pickNonEmpty(PATTERNS) : PATTERNS[0];
      eye = Math.random() < 0.35 ? pickNonEmpty(EYES) : EYES[0];
    } else if (rarityKey === 'raro') {
      pattern = pickNonEmpty(PATTERNS);
      horn = pickNonEmpty(HORNS);
      eye = pick(EYES);
    } else if (rarityKey === 'epico') {
      pattern = pickNonEmpty(PATTERNS);
      horn = pickNonEmpty(HORNS);
      back = pickNonEmpty(BACKS);
      eye = pickNonEmpty(EYES);
    } else if (rarityKey === 'legendario') {
      pattern = pickNonEmpty(PATTERNS);
      horn = pickNonEmpty(HORNS);
      back = pickNonEmpty(BACKS);
      eye = pickNonEmpty(EYES);
      gear = pickNonEmpty(GEAR);
    }

    const parts = [
      species.name,
      bodyShape.label,
      palette.name,
      pattern.label,
      back.label,
      eye.label,
      gear.label,
      horn.label
    ].filter(Boolean);

    return {
      id: 'pet_' + Date.now().toString(36) + Math.random().toString(36).slice(2, 6),
      name: parts.join(' '),
      rarity: rarityKey,
      bodyType: bodyShape.id,
      species: species.id,
      muzzle: species.muzzle,
      palette,
      pattern: pattern.id,
      horn: horn.id,
      back: back.id,
      eye: eye.id,
      gear: gear.id,
      createdAt: new Date().toLocaleDateString('es-AR')
    };
  }

  function renderPetSVG(pet, size = 120) {
    const { primary, secondary, eye: eyeColor } = pet.palette;
    const bodyType = inferBodyType(pet);
    const clipId = `clip_${pet.id}_${Math.random().toString(36).slice(2, 5)}`;

    // Silueta corporal según bodyType
    let bodySVG = `
      <path d="M44 132 C44 103, 96 103, 96 132 Z" fill="${primary}" stroke="#090a0f" stroke-width="2.5"/>
      <ellipse cx="70" cy="124" rx="14" ry="10" fill="${secondary}"/>
    `;
    if (bodyType === 'buff') {
      bodySVG = `
        <path d="M32 132 L38 104 L102 104 L108 132 Z" fill="${primary}" stroke="#090a0f" stroke-width="2.5" stroke-linejoin="round"/>
        <polygon points="52,106 88,106 78,128 62,128" fill="${secondary}"/>
      `;
    } else if (bodyType === 'chonk') {
      bodySVG = `
        <ellipse cx="70" cy="118" rx="34" ry="20" fill="${primary}" stroke="#090a0f" stroke-width="2.5"/>
        <ellipse cx="70" cy="120" rx="20" ry="12" fill="${secondary}"/>
      `;
    } else if (bodyType === 'tall') {
      bodySVG = `
        <rect x="52" y="100" width="36" height="34" rx="14" fill="${primary}" stroke="#090a0f" stroke-width="2.5"/>
        <rect x="60" y="108" width="20" height="22" rx="8" fill="${secondary}"/>
      `;
    } else if (bodyType === 'quadruped') {
      bodySVG = `
        <rect x="36" y="104" width="68" height="22" rx="11" fill="${primary}" stroke="#090a0f" stroke-width="2.5"/>
        <rect x="44" y="122" width="10" height="12" rx="4" fill="${secondary}" stroke="#090a0f" stroke-width="2"/>
        <rect x="86" y="122" width="10" height="12" rx="4" fill="${secondary}" stroke="#090a0f" stroke-width="2"/>
      `;
    } else if (bodyType === 'floating') {
      bodySVG = `
        <path d="M46 102 Q70 142 94 102 Z" fill="${primary}" stroke="#090a0f" stroke-width="2.5"/>
        <ellipse cx="70" cy="133" rx="16" ry="3.5" fill="none" stroke="${secondary}" stroke-width="2.2"/>
      `;
    }

    let backSVG = '';
    if (pet.back === 'bat') {
      backSVG = `
        <path d="M40 76 Q10 52 14 84 Q24 80 28 92 Q36 86 44 94 Z" fill="${secondary}" stroke="#090a0f" stroke-width="2.5"/>
        <path d="M100 76 Q130 52 126 84 Q116 80 112 92 Q104 86 96 94 Z" fill="${secondary}" stroke="#090a0f" stroke-width="2.5"/>
      `;
    } else if (pet.back === 'angel') {
      backSVG = `
        <path d="M42 74 C12 56, 12 88, 38 94 C26 98, 34 106, 46 100 Z" fill="#f8fafc" stroke="#94a3b8" stroke-width="2"/>
        <path d="M98 74 C128 56, 128 88, 102 94 C114 98, 106 106, 94 100 Z" fill="#f8fafc" stroke="#94a3b8" stroke-width="2"/>
      `;
    } else if (pet.back === 'spikes') {
      backSVG = `
        <polygon points="70,30 62,48 78,48" fill="${secondary}" stroke="#090a0f" stroke-width="2"/>
        <polygon points="34,76 20,70 32,88" fill="${secondary}" stroke="#090a0f" stroke-width="2"/>
        <polygon points="106,76 120,70 108,88" fill="${secondary}" stroke="#090a0f" stroke-width="2"/>
      `;
    } else if (pet.back === 'tail') {
      backSVG = `
        <path d="M94 114 Q124 106 118 82 Q110 92 104 84 Q108 102 90 106 Z" fill="${secondary}" stroke="#090a0f" stroke-width="2.5"/>
      `;
    } else if (pet.back === 'jetpack') {
      backSVG = `
        <rect x="28" y="84" width="12" height="26" rx="5" fill="#cbd5e1" stroke="#090a0f" stroke-width="2"/>
        <rect x="100" y="84" width="12" height="26" rx="5" fill="#cbd5e1" stroke="#090a0f" stroke-width="2"/>
        <polygon points="30,110 38,110 34,122" fill="#f97316"/>
        <polygon points="102,110 110,110 106,122" fill="#f97316"/>
      `;
    } else if (pet.back === 'shell') {
      backSVG = `
        <circle cx="70" cy="96" r="36" fill="${secondary}" stroke="#090a0f" stroke-width="2.5"/>
      `;
    }

    let earsSVG = '';
    if (pet.species === 'cat' || pet.species === 'fox') {
      const w = pet.species === 'fox' ? 16 : 12;
      earsSVG = `
        <polygon points="40,62 36,34 ${46 + w},52" fill="${primary}" stroke="#090a0f" stroke-width="2.5" stroke-linejoin="round"/>
        <polygon points="42,57 40,41 ${44 + w * 0.6},52" fill="${secondary}"/>
        <polygon points="100,62 104,34 ${94 - w},52" fill="${primary}" stroke="#090a0f" stroke-width="2.5" stroke-linejoin="round"/>
        <polygon points="98,57 100,41 ${96 - w * 0.6},52" fill="${secondary}"/>
      `;
    } else if (pet.species === 'dog') {
      earsSVG = `
        <ellipse cx="34" cy="74" rx="10" ry="20" transform="rotate(14 34 74)" fill="${secondary}" stroke="#090a0f" stroke-width="2.5"/>
        <ellipse cx="106" cy="74" rx="10" ry="20" transform="rotate(-14 106 74)" fill="${secondary}" stroke="#090a0f" stroke-width="2.5"/>
      `;
    } else if (pet.species === 'bunny') {
      earsSVG = `
        <ellipse cx="52" cy="34" rx="8" ry="22" transform="rotate(-8 52 34)" fill="${primary}" stroke="#090a0f" stroke-width="2.5"/>
        <ellipse cx="52" cy="35" rx="4" ry="15" transform="rotate(-8 52 35)" fill="${secondary}"/>
        <ellipse cx="88" cy="34" rx="8" ry="22" transform="rotate(8 88 34)" fill="${primary}" stroke="#090a0f" stroke-width="2.5"/>
        <ellipse cx="88" cy="35" rx="4" ry="15" transform="rotate(8 88 35)" fill="${secondary}"/>
      `;
    } else if (pet.species === 'bear' || pet.species === 'bull') {
      earsSVG = `
        <circle cx="42" cy="52" r="12" fill="${primary}" stroke="#090a0f" stroke-width="2.5"/>
        <circle cx="42" cy="52" r="6" fill="${secondary}"/>
        <circle cx="98" cy="52" r="12" fill="${primary}" stroke="#090a0f" stroke-width="2.5"/>
        <circle cx="98" cy="52" r="6" fill="${secondary}"/>
      `;
    } else if (pet.species === 'frog') {
      earsSVG = `
        <circle cx="50" cy="48" r="11" fill="${primary}" stroke="#090a0f" stroke-width="2.5"/>
        <circle cx="90" cy="48" r="11" fill="${primary}" stroke="#090a0f" stroke-width="2.5"/>
      `;
    } else if (pet.species === 'dino') {
      earsSVG = `
        <polygon points="70,32 61,48 79,48" fill="${secondary}" stroke="#090a0f" stroke-width="2.2"/>
      `;
    } else if (pet.species === 'axolotl') {
      earsSVG = `
        <ellipse cx="32" cy="60" rx="11" ry="5" transform="rotate(-20 32 60)" fill="${secondary}" stroke="#090a0f" stroke-width="2"/>
        <ellipse cx="30" cy="74" rx="11" ry="5" fill="${secondary}" stroke="#090a0f" stroke-width="2"/>
        <ellipse cx="108" cy="60" rx="11" ry="5" transform="rotate(20 108 60)" fill="${secondary}" stroke="#090a0f" stroke-width="2"/>
        <ellipse cx="110" cy="74" rx="11" ry="5" fill="${secondary}" stroke="#090a0f" stroke-width="2"/>
      `;
    }

    let patternSVG = '';
    if (pet.pattern === 'spots') {
      patternSVG = `
        <circle cx="48" cy="66" r="9" fill="${secondary}" opacity="0.85"/>
        <circle cx="94" cy="84" r="11" fill="${secondary}" opacity="0.85"/>
        <circle cx="72" cy="54" r="7" fill="${secondary}" opacity="0.85"/>
      `;
    } else if (pet.pattern === 'stripes') {
      patternSVG = `
        <path d="M64 46 L67 57 L70 46 L73 57 L76 46" fill="none" stroke="${secondary}" stroke-width="3.5" stroke-linecap="round"/>
        <path d="M35 74 L46 76 M35 81 L45 81" stroke="${secondary}" stroke-width="3.5" stroke-linecap="round"/>
        <path d="M105 74 L94 76 M105 81 L95 81" stroke="${secondary}" stroke-width="3.5" stroke-linecap="round"/>
      `;
    } else if (pet.pattern === 'split') {
      patternSVG = `<rect x="70" y="40" width="45" height="75" fill="${secondary}" opacity="0.9"/>`;
    } else if (pet.pattern === 'mask') {
      patternSVG = `<rect x="34" y="65" width="72" height="19" rx="9" fill="${secondary}" opacity="0.88"/>`;
    } else if (pet.pattern === 'tuxedo') {
      patternSVG = `<ellipse cx="70" cy="96" rx="22" ry="14" fill="${secondary}" opacity="0.9"/>`;
    }

    let hornsSVG = '';
    if (pet.horn === 'bull' || pet.species === 'bull') {
      hornsSVG = `
        <path d="M47 54 Q20 48 25 23 Q34 40 53 48 Z" fill="#f8fafc" stroke="#090a0f" stroke-width="2.5" stroke-linejoin="round"/>
        <path d="M93 54 Q120 48 115 23 Q106 40 87 48 Z" fill="#f8fafc" stroke="#090a0f" stroke-width="2.5" stroke-linejoin="round"/>
      `;
    } else if (pet.horn === 'devil') {
      hornsSVG = `
        <path d="M50 51 Q38 35 45 25 Q54 37 57 48 Z" fill="#ef4444" stroke="#090a0f" stroke-width="2.5"/>
        <path d="M90 51 Q102 35 95 25 Q86 37 83 48 Z" fill="#ef4444" stroke="#090a0f" stroke-width="2.5"/>
      `;
    } else if (pet.horn === 'unicorn') {
      hornsSVG = `
        <polygon points="70,18 62,48 78,48" fill="#fde047" stroke="#090a0f" stroke-width="2.5" stroke-linejoin="round"/>
      `;
    } else if (pet.horn === 'crown') {
      hornsSVG = `
        <polygon points="52,48 55,30 63,40 70,26 77,40 85,30 88,48" fill="#facc15" stroke="#090a0f" stroke-width="2.3" stroke-linejoin="round"/>
      `;
    } else if (pet.horn === 'headband') {
      hornsSVG = `
        <path d="M38 61 Q70 55 102 61 L101 67 Q70 61 39 67 Z" fill="${secondary}" stroke="#090a0f" stroke-width="2"/>
      `;
    } else if (pet.horn === 'cap') {
      hornsSVG = `
        <path d="M44 54 Q70 34 96 54 Z" fill="${secondary}" stroke="#090a0f" stroke-width="2.3"/>
        <rect x="68" y="49" width="38" height="6" rx="3" fill="#090a0f"/>
      `;
    } else if (pet.horn === 'mohawk') {
      hornsSVG = `
        <polygon points="62,49 70,24 78,49" fill="${secondary}" stroke="#090a0f" stroke-width="2.2"/>
      `;
    }

    let eyesSVG = '';
    if (pet.eye === 'cute') {
      eyesSVG = `
        <circle cx="56" cy="75" r="5.5" fill="#090a0f"/>
        <circle cx="54" cy="73" r="2" fill="#ffffff"/>
        <circle cx="84" cy="75" r="5.5" fill="#090a0f"/>
        <circle cx="82" cy="73" r="2" fill="#ffffff"/>
      `;
    } else if (pet.eye === 'fierce') {
      eyesSVG = `
        <circle cx="56" cy="76" r="5" fill="${eyeColor}" stroke="#090a0f" stroke-width="2"/>
        <circle cx="84" cy="76" r="5" fill="${eyeColor}" stroke="#090a0f" stroke-width="2"/>
        <path d="M48 68 L63 73" stroke="#090a0f" stroke-width="3" stroke-linecap="round"/>
        <path d="M92 68 L77 73" stroke="#090a0f" stroke-width="3" stroke-linecap="round"/>
      `;
    } else if (pet.eye === 'star') {
      eyesSVG = `
        <polygon points="56,68 58,73 63,75 58,77 56,82 54,77 49,75 54,73" fill="#fde047" stroke="#090a0f" stroke-width="1.5"/>
        <polygon points="84,68 86,73 91,75 86,77 84,82 82,77 77,75 82,73" fill="#fde047" stroke="#090a0f" stroke-width="1.5"/>
      `;
    } else if (pet.eye === 'visor') {
      eyesSVG = `
        <rect x="44" y="68" width="52" height="13" rx="6" fill="#090a0f" stroke="${secondary}" stroke-width="2.2"/>
        <line x1="50" y1="74" x2="90" y2="74" stroke="${eyeColor}" stroke-width="3" stroke-linecap="round"/>
      `;
    } else if (pet.eye === 'shades') {
      eyesSVG = `
        <polygon points="44,69 67,69 64,81 47,81" fill="#090a0f"/>
        <polygon points="73,69 96,69 93,81 76,81" fill="#090a0f"/>
        <line x1="67" y1="72" x2="73" y2="72" stroke="#090a0f" stroke-width="3"/>
      `;
    }

    let muzzleSVG = '';
    if (pet.muzzle === 'cat') {
      muzzleSVG = `
        <polygon points="67,84 73,84 70,88" fill="#fb7185"/>
        <path d="M63 90 Q66.5 94 70 89 Q73.5 94 77 90" fill="none" stroke="#090a0f" stroke-width="2.2" stroke-linecap="round"/>
      `;
    } else if (pet.muzzle === 'snout' || pet.muzzle === 'bovine') {
      muzzleSVG = `
        <ellipse cx="70" cy="89" rx="13" ry="8.5" fill="${secondary}" stroke="#090a0f" stroke-width="2"/>
        <ellipse cx="70" cy="86" rx="4.5" ry="3" fill="#090a0f"/>
        ${pet.muzzle === 'bovine' ? '<circle cx="70" cy="95" r="4.5" fill="none" stroke="#facc15" stroke-width="2"/>' : ''}
      `;
    } else if (pet.muzzle === 'beak') {
      muzzleSVG = `
        <polygon points="62,84 78,84 70,96" fill="#f59e0b" stroke="#090a0f" stroke-width="2" stroke-linejoin="round"/>
      `;
    } else {
      muzzleSVG = `
        <path d="M58 88 Q70 98 82 88" fill="none" stroke="#090a0f" stroke-width="2.5" stroke-linecap="round"/>
      `;
    }

    let gearSVG = '';
    if (pet.gear === 'dumbbell' || pet.gear === 'barbell') {
      gearSVG = `
        <rect x="44" y="117" width="52" height="5" rx="2" fill="#cbd5e1" stroke="#090a0f" stroke-width="2"/>
        <rect x="38" y="111" width="8" height="17" rx="3" fill="#334155" stroke="#090a0f" stroke-width="2"/>
        <rect x="94" y="111" width="8" height="17" rx="3" fill="#334155" stroke="#090a0f" stroke-width="2"/>
      `;
    } else if (pet.gear === 'kettlebell') {
      gearSVG = `
        <path d="M96 111 A6 6 0 0 1 108 111" fill="none" stroke="#090a0f" stroke-width="3"/>
        <circle cx="102" cy="121" r="10" fill="#1e293b" stroke="#090a0f" stroke-width="2.5"/>
      `;
    } else if (pet.gear === 'chain') {
      gearSVG = `
        <path d="M53 106 L70 119 L87 106" fill="none" stroke="#facc15" stroke-width="3.5" stroke-linecap="round"/>
        <circle cx="70" cy="120" r="4.5" fill="#fde047" stroke="#090a0f" stroke-width="1.8"/>
      `;
    } else if (pet.gear === 'shaker') {
      gearSVG = `
        <rect x="96" y="104" width="12" height="20" rx="3" fill="#38bdf8" stroke="#090a0f" stroke-width="2"/>
        <rect x="95" y="100" width="14" height="5" rx="2" fill="#090a0f"/>
      `;
    }

    return `
      <svg width="${size}" height="${size}" viewBox="0 0 140 140" xmlns="http://www.w3.org/2000/svg">
        <defs>
          <clipPath id="${clipId}">
            <ellipse cx="70" cy="77" rx="34" ry="30"/>
          </clipPath>
        </defs>
        ${backSVG}
        ${earsSVG}
        ${bodySVG}
        <ellipse cx="70" cy="77" rx="34" ry="30" fill="${primary}" stroke="#090a0f" stroke-width="2.5"/>
        <g clip-path="url(#${clipId})">${patternSVG}</g>
        <ellipse cx="70" cy="77" rx="34" ry="30" fill="none" stroke="#090a0f" stroke-width="2.5"/>
        ${hornsSVG}
        ${eyesSVG}
        ${muzzleSVG}
        ${gearSVG}
      </svg>
    `;
  }

  function showToast(text, isBonus = false) {
    let container = document.getElementById('gacha-toast-container');
    if (!container) {
      container = document.createElement('div');
      container.id = 'gacha-toast-container';
      document.body.appendChild(container);
    }
    const toast = document.createElement('div');
    toast.className = `gacha-toast ${isBonus ? 'bonus' : ''}`;
    toast.textContent = text;
    container.appendChild(toast);
    setTimeout(() => toast.classList.add('show'), 20);
    setTimeout(() => {
      toast.classList.remove('show');
      setTimeout(() => toast.remove(), 300);
    }, 2800);
  }

  function ensureModal() {
    if (document.getElementById('gacha-modal')) return;

    const modalHTML = `
      <div id="gacha-modal" class="gacha-backdrop" aria-hidden="true">
        <div class="gacha-dialog" role="dialog" aria-modal="true">
          <div class="gacha-top">
            <div class="gacha-wallet">
              <span class="coin-icon">🪙</span>
              <strong id="modal-points">0</strong>
              <span>pts</span>
            </div>
            <button id="gacha-close" class="gacha-close" type="button" aria-label="Cerrar">✕</button>
          </div>

          <div class="gacha-tabs">
            <button class="gacha-tab active" data-tab="machine" type="button">Gachapón</button>
            <button class="gacha-tab" data-tab="collection" type="button">Mascotas (<span id="pet-count">0</span>)</button>
            <button class="gacha-tab" data-tab="backup" type="button">Respaldo</button>
          </div>

          <div id="tab-machine" class="gacha-pane active">
            <div id="capsule-stage" class="capsule-stage">
              <div id="capsule-orb" class="capsule-orb">
                <div class="capsule-top"></div>
                <div class="capsule-band">?</div>
                <div class="capsule-bottom"></div>
              </div>
              <div id="reveal-card" class="reveal-card hidden"></div>
            </div>

            <p class="gacha-hint">Completá ejercicios (+25 pts) y sesiones (+50 pts) para abrir cápsulas de quimeras. Límite: <strong>100 pts por día</strong> (<span id="daily-earned-status">Hoy: 0 / 100 pts</span>).</p>

            <button id="btn-pull-gacha" class="btn-pull" type="button">
              Abrir Cápsula · 100 pts
            </button>
          </div>

          <div id="tab-collection" class="gacha-pane">
            <p class="gacha-hint">Elegí hasta 3 mascotas para mostrar en el Salón 3D del inicio.</p>
            <div id="pets-gallery" class="pets-gallery"></div>
          </div>

          <div id="tab-backup" class="gacha-pane">
            <p class="gacha-hint">Copiá este código para guardar tus puntos y mascotas si cambiás de celular o borrás el historial.</p>
            <textarea id="backup-code" class="backup-textarea" rows="4" placeholder="Pegá acá tu código de respaldo..."></textarea>
            <div class="backup-actions">
              <button id="btn-copy-backup" class="btn-outline" type="button">Copiar mi código</button>
              <button id="btn-import-backup" class="btn-outline" type="button">Cargar código</button>
            </div>
          </div>
        </div>
      </div>
    `;

    document.body.insertAdjacentHTML('beforeend', modalHTML);

    const modal = document.getElementById('gacha-modal');
    const closeBtn = document.getElementById('gacha-close');
    const pullBtn = document.getElementById('btn-pull-gacha');

    closeBtn.addEventListener('click', () => modal.classList.remove('open'));
    modal.addEventListener('click', (e) => {
      if (e.target === modal) modal.classList.remove('open');
    });

    modal.querySelectorAll('.gacha-tab').forEach((tab) => {
      tab.addEventListener('click', () => {
        modal.querySelectorAll('.gacha-tab').forEach((t) => t.classList.remove('active'));
        modal.querySelectorAll('.gacha-pane').forEach((p) => p.classList.remove('active'));
        tab.classList.add('active');
        document.getElementById(`tab-${tab.dataset.tab}`).classList.add('active');
        if (tab.dataset.tab === 'backup') {
          document.getElementById('backup-code').value = btoa(unescape(encodeURIComponent(JSON.stringify(loadState()))));
        }
      });
    });

    pullBtn.addEventListener('click', () => {
      const state = loadState();
      if (state.points < PULL_COST) {
        showToast('Necesitás 100 pts para abrir una cápsula');
        return;
      }

      pullBtn.disabled = true;
      const orb = document.getElementById('capsule-orb');
      const reveal = document.getElementById('reveal-card');

      reveal.classList.add('hidden');
      orb.classList.remove('hidden');
      orb.classList.add('shaking');

      setTimeout(() => {
        orb.classList.remove('shaking');
        orb.classList.add('hidden');

        const newPet = generateChimera();
        state.points -= PULL_COST;
        state.pets.unshift(newPet);
        if (!state.equippedId) state.equippedId = newPet.id;
        if (!Array.isArray(state.loungeIds)) state.loungeIds = [];
        if (state.loungeIds.length < 3) state.loungeIds.push(newPet.id);
        saveState(state);

        const r = RARITIES[newPet.rarity];
        reveal.innerHTML = `
          <span class="rarity-pill" style="color:${r.color}; background:${r.bg}; border-color:${r.color}44">${r.name}</span>
          <div class="reveal-svg">${renderPetSVG(newPet, 136)}</div>
          <h3>${newPet.name}</h3>
          <button id="btn-equip-new" class="btn-outline" type="button">Equipar en barra</button>
        `;
        reveal.classList.remove('hidden');

        document.getElementById('btn-equip-new').addEventListener('click', () => {
          const st = loadState();
          st.equippedId = newPet.id;
          saveState(st);
          showToast(`¡${newPet.name} equipado!`);
        });

        pullBtn.disabled = false;
      }, 650);
    });

    document.getElementById('btn-copy-backup').addEventListener('click', () => {
      const box = document.getElementById('backup-code');
      box.value = btoa(unescape(encodeURIComponent(JSON.stringify(loadState()))));
      box.select();
      navigator.clipboard?.writeText(box.value);
      showToast('Código copiado al portapapeles');
    });

    document.getElementById('btn-import-backup').addEventListener('click', () => {
      try {
        const raw = document.getElementById('backup-code').value.trim();
        const decoded = JSON.parse(decodeURIComponent(escape(atob(raw))));
        if (typeof decoded.points === 'number' && Array.isArray(decoded.pets)) {
          saveState(decoded);
          showToast('Progreso restaurado correctamente', true);
        } else {
          showToast('Código inválido');
        }
      } catch (_) {
        showToast('No se pudo leer el código');
      }
    });
  }

  function renderCollection() {
    const gallery = document.getElementById('pets-gallery');
    if (!gallery) return;

    const state = loadState();
    if (state.pets.length === 0) {
      gallery.innerHTML = `<p class="empty-pets">Todavía no tenés mascotas. ¡Abrí tu primera cápsula en la pestaña Gachapón!</p>`;
      return;
    }

    gallery.innerHTML = state.pets
      .map((pet) => {
        const r = RARITIES[pet.rarity] || RARITIES.comun;
        const isEquipped = state.equippedId === pet.id;
        const inLounge = (state.loungeIds || []).includes(pet.id);
        return `
          <div class="pet-item ${inLounge ? 'equipped' : ''}">
            <span class="rarity-mini" style="color:${r.color}; background:${r.bg}">${r.name}</span>
            <div class="pet-art">${renderPetSVG(pet, 96)}</div>
            <strong class="pet-title">${pet.name}</strong>
            <div class="pet-actions">
              <button class="pet-btn ${inLounge ? 'active' : ''}" data-lounge="${pet.id}" type="button" title="Mostrar en el Salón 3D">
                ${inLounge ? '✓ Salón' : '+ Salón'}
              </button>
              <button class="pet-btn ${isEquipped ? 'active' : ''}" data-equip="${pet.id}" type="button" title="Avatar en barra superior">
                ${isEquipped ? '★' : '☆'}
              </button>
              <button class="pet-btn recycle" data-recycle="${pet.id}" type="button" title="Liberar por +${RECYCLE_VALUE} pts">
                +${RECYCLE_VALUE}🪙
              </button>
            </div>
          </div>
        `;
      })
      .join('');

    gallery.querySelectorAll('[data-lounge]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const st = loadState();
        const id = btn.dataset.lounge;
        st.loungeIds = st.loungeIds || [];

        if (st.loungeIds.includes(id)) {
          st.loungeIds = st.loungeIds.filter((item) => item !== id);
          saveState(st);
          showToast('Mascota quitada del salón');
        } else {
          if (st.loungeIds.length >= 3) {
            showToast('Ya tenés 3 en el salón. Sacá una primero.');
            return;
          }
          st.loungeIds.push(id);
          saveState(st);
          showToast('¡Mascota agregada al Salón 3D!');
        }
      });
    });

    gallery.querySelectorAll('[data-equip]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const st = loadState();
        st.equippedId = btn.dataset.equip;
        saveState(st);
        showToast('Avatar de barra actualizado');
      });
    });

    gallery.querySelectorAll('[data-recycle]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const st = loadState();
        const id = btn.dataset.recycle;
        st.pets = st.pets.filter((p) => p.id !== id);
        st.loungeIds = (st.loungeIds || []).filter((item) => item !== id);
        st.points += RECYCLE_VALUE;
        if (st.equippedId === id) {
          st.equippedId = st.pets[0] ? st.pets[0].id : null;
        }
        saveState(st);
        showToast(`Mascota liberada (+${RECYCLE_VALUE} pts)`);
      });
    });
  }

  function updateAllUI() {
    const state = loadState();
    const equippedPet = state.pets.find((p) => p.id === state.equippedId) || null;

    const navBtn = document.getElementById('nav-gacha-btn');
    if (navBtn) {
      const miniAvatar = equippedPet ? `<span class="nav-pet-mini">${renderPetSVG(equippedPet, 26)}</span>` : '<span>🪙</span>';
      navBtn.innerHTML = `${miniAvatar}<span>${state.points} pts</span>`;
    }

    const modalPts = document.getElementById('modal-points');
    const petCount = document.getElementById('pet-count');
    const pullBtn = document.getElementById('btn-pull-gacha');

    const dailyStatus = document.getElementById('daily-earned-status');
    if (modalPts) modalPts.textContent = state.points;
    if (petCount) petCount.textContent = state.pets.length;
    if (dailyStatus) {
      dailyStatus.textContent = `Hoy: ${getEarnedToday()} / ${DAILY_MAX_POINTS} pts`;
    }
    if (pullBtn) {
      pullBtn.disabled = state.points < PULL_COST;
      pullBtn.textContent = state.points >= PULL_COST
        ? `Abrir Cápsula · ${PULL_COST} pts`
        : `Faltan ${PULL_COST - state.points} pts para tirar`;
    }

    renderCollection();
  }

  function openModal() {
    ensureModal();
    updateAllUI();
    document.getElementById('gacha-modal').classList.add('open');
  }

  window.GachaSystem = {
    rewardExercise(exerciseId) {
      const log = loadEarnedLog();
      const prefix = todayKey();
      const key = `${prefix}_${exerciseId}`;
      if (log[key]) return;

      const earnedToday = getEarnedToday(log);
      const remaining = Math.max(0, DAILY_MAX_POINTS - earnedToday);

      log[key] = true;
      if (remaining <= 0) {
        saveEarnedLog(log);
        showToast(`Límite diario alcanzado (${DAILY_MAX_POINTS}/${DAILY_MAX_POINTS} pts hoy)`);
        return;
      }

      const gain = Math.min(25, remaining);
      const newTotal = earnedToday + gain;
      log[`${prefix}_TOTAL_EARNED`] = newTotal;
      saveEarnedLog(log);

      const state = loadState();
      state.points += gain;
      saveState(state);

      if (newTotal >= DAILY_MAX_POINTS) {
        showToast(`+${gain} pts · ¡Alcanzaste los ${DAILY_MAX_POINTS} pts máximos de hoy!`, true);
      } else {
        showToast(`+${gain} pts · Ejercicio completado (${newTotal}/${DAILY_MAX_POINTS} hoy)`);
      }
    },

    rewardFullSession(dayKey) {
      const log = loadEarnedLog();
      const prefix = todayKey();
      const key = `${prefix}_FULL_${dayKey}`;
      if (log[key]) return;

      const earnedToday = getEarnedToday(log);
      const remaining = Math.max(0, DAILY_MAX_POINTS - earnedToday);

      log[key] = true;
      if (remaining <= 0) {
        saveEarnedLog(log);
        return;
      }

      const gain = Math.min(50, remaining);
      const newTotal = earnedToday + gain;
      log[`${prefix}_TOTAL_EARNED`] = newTotal;
      saveEarnedLog(log);

      const state = loadState();
      state.points += gain;
      saveState(state);

      if (newTotal >= DAILY_MAX_POINTS) {
        showToast(`🔥 +${gain} pts · ¡Sesión completa! (${DAILY_MAX_POINTS}/${DAILY_MAX_POINTS} pts hoy)`, true);
      } else {
        showToast(`🔥 +${gain} pts · ¡Sesión completa! (${newTotal}/${DAILY_MAX_POINTS} hoy)`, true);
      }
    },

    resetDayLog(dayKey, exerciseIds = []) {
      const log = loadEarnedLog();
      const prefix = todayKey();
      const earnedToday = getEarnedToday(log);
      delete log[`${prefix}_FULL_${dayKey}`];

      exerciseIds.forEach((exId) => {
        delete log[`${prefix}_${exId}`];
      });

      const dayMatch = String(dayKey || '').match(/(\d+)/);
      if (dayMatch) {
        const dayPrefix = `${prefix}_d${dayMatch[1]}-`;
        Object.keys(log).forEach((k) => {
          if (k.startsWith(dayPrefix)) delete log[k];
        });
      }

      log[`${prefix}_TOTAL_EARNED`] = earnedToday;
      saveEarnedLog(log);
      updateAllUI();

      if (earnedToday >= DAILY_MAX_POINTS) {
        showToast(`Checks reiniciados · Ya alcanzaste los ${DAILY_MAX_POINTS} pts de hoy`);
      } else {
        showToast(`Checks reiniciados · Te quedan ${DAILY_MAX_POINTS - earnedToday} pts disponibles hoy`);
      }
    },

    open: openModal
  };

  document.addEventListener('DOMContentLoaded', () => {
    const navBtn = document.getElementById('nav-gacha-btn');
    if (navBtn) navBtn.addEventListener('click', openModal);
    updateAllUI();
  });
})();
