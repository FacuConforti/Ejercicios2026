(function () {
  const ARENA_RADIUS = 3.45;

  const SOLO_PHRASES = [
    '¡3×8 al fallo, bestia!',
    '¡No te saltees el descanso de 60s!',
    '¡Controlá esa bajada!',
    '¡Hoy se sube de peso!',
    '¡Casi no completo mi serie, vi la luz!',
    '¡Me quedan 2 series más y después al Mc!',
    '¡Casi se me cae una pesa en la cabeza!',
    '¡Esa última repe salió con alma y vida!'
  ];

  const DIALOGUES = [
    ['Casi se me cae una pesa en la cabeza...', '¡Ponéle los seguros a la barra, animal!'],
    ['Me quedan 2 series más y después al Mc.', '¿McFlurry de postre? Yo te acompaño.'],
    ['Casi no completo mi serie, vi la luz.', '¡Eso es hipertrofia pura, seguí así!'],
    ['Descansé 60 segundos... hace 10 minutos.', '¡Soltá el celu y tirá la serie!'],
    ['¿Vos contás la barra vacía como 20 kg?', 'Obvio, cada gramo suma para el ego.'],
    ['Hoy tocaba pierna y me tiemblan las patas.', 'Mañana no bajamos ni una escalera.'],
    ['Creo que tomé demasiada creatina hoy.', 'Con razón estás re acelerado.'],
    ['¿Me cuidás en esta por si fallo?', 'Tranqui, yo levanto la barra con un dedo.'],
    ['¿Esa mancuerna pesa o está pegada al piso?', 'Probá levantarla con las piernas, no con el ego.'],
    ['Vine por 45 min y ya llevo hora y media.', 'El chisme entre series cuenta como cardio.']
  ];

  const STATION_PHRASES = {
    bench: [
      '¡Dale que sale otra repe en press plano!',
      '¡Casi me quedo abajo de la barra!',
      '¡Pecho de acero con esta barra!'
    ],
    treadmill: [
      '¡5 min de cardio y directo a los fierros!',
      '¿Quién puso esta cinta en velocidad 15?!',
      '¡Subiendo pulsaciones antes de las pesas!'
    ],
    punchbag: [
      '¡Tomá, estrés del lunes!',
      '¡Jab, cross y 60s de descanso!',
      '¡Derechazo al fallo!'
    ],
    rack: [
      '¡Curl con mancuernas hasta que queme!',
      '¡Bíceps bombeados al 100 %!',
      '¿Estas mancuernas son de plomo o qué?'
    ],
    cooler: [
      'Hidratación táctica antes de la última serie.',
      '¡Aguante el agua fresca entre series!'
    ]
  };

  let scene, camera, renderer, container, bubblesLayer;
  let petActors = [];
  let particles = [];
  let mysteryCapsule = null;

  // Referencias interactivas de las máquinas del gimnasio
  let punchingBagPivot = null;
  let bagSwingVel = 0;
  let bagSwingAngle = 0;
  let bagHitCooldown = 0;

  let benchBarGroup = null;
  let benchBarRestY = 0.72;

  let treadSlats = [];
  let rackDumbbells = [];

  let lastTime = 0;
  let mapColliders = [];
  let gymStations = [];

  let camAngle = 0.55;
  let camPitch = 0.52;
  let camDist = 7.3;
  let isDragging = false;
  let dragMoved = false;
  let prevPointer = { x: 0, y: 0 };

  function hexToInt(hex) {
    return parseInt(hex.replace('#', ''), 16);
  }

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

  function createHandDumbbellMesh() {
    const g = new THREE.Group();
    const handle = new THREE.Mesh(
      new THREE.CylinderGeometry(0.018, 0.018, 0.22, 8),
      new THREE.MeshStandardMaterial({ color: 0xcbd5e1, roughness: 0.3, metalness: 0.7 })
    );
    handle.rotation.x = Math.PI / 2;

    const plateMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.4 });
    const trimMat = new THREE.MeshBasicMaterial({ color: 0xc8ff00 });

    [-0.085, 0.085].forEach((pz) => {
      const plate = new THREE.Mesh(new THREE.CylinderGeometry(0.068, 0.068, 0.042, 12), plateMat);
      plate.rotation.x = Math.PI / 2;
      plate.position.z = pz;

      const trim = new THREE.Mesh(new THREE.TorusGeometry(0.05, 0.008, 6, 12), trimMat);
      trim.position.z = pz + (pz > 0 ? 0.022 : -0.022);
      g.add(plate, trim);
    });

    g.add(handle);
    return g;
  }

  /* ================= CONSTRUCCIÓN DE MASCOTA 3D CON FORMAS VARIADAS ================= */
  function buildPet3D(pet) {
    const root = new THREE.Group();
    root.rotation.order = 'YXZ';

    const bodyGroup = new THREE.Group();
    const headGroup = new THREE.Group();
    root.add(bodyGroup);
    root.add(headGroup);

    const bodyType = inferBodyType(pet);
    const primaryColor = hexToInt(pet.palette.primary);
    const secondaryColor = hexToInt(pet.palette.secondary);
    const eyeHex = hexToInt(pet.palette.eye);

    const matPrimary = new THREE.MeshStandardMaterial({ color: primaryColor, roughness: 0.45 });
    const matSecondary = new THREE.MeshStandardMaterial({ color: secondaryColor, roughness: 0.45 });
    const matDark = new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.35 });
    const matWhite = new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.3 });
    const matGold = new THREE.MeshStandardMaterial({ color: 0xfacc15, metalness: 0.65, roughness: 0.25 });

    let radius = 0.44;
    let headY = 0.98;
    let headZ = 0.03;
    let headScale = [1.06, 0.96, 1.0];
    let bodyBaseY = 0;
    let armSpreadX = 0.4;
    let armY = 0.46;
    let footSpreadX = 0.18;
    let footBaseZ = 0.05;
    let backZ = -0.26;
    let backY = 0.56;

    const feet = [];

    if (bodyType === 'buff') {
      radius = 0.52;
      headY = 1.08;
      headScale = [0.92, 0.88, 0.92];
      armSpreadX = 0.54;
      armY = 0.58;
      footSpreadX = 0.22;

      const chest = new THREE.Mesh(new THREE.CylinderGeometry(0.48, 0.28, 0.62, 16), matPrimary);
      chest.scale.set(1.15, 1.0, 0.78);
      chest.position.y = 0.48;
      chest.castShadow = true;
      bodyGroup.add(chest);

      const pecs = new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.24, 0.18), matSecondary);
      pecs.position.set(0, 0.6, 0.25);
      bodyGroup.add(pecs);

      const shoulderGeo = new THREE.SphereGeometry(0.17, 12, 10);
      const shL = new THREE.Mesh(shoulderGeo, matPrimary);
      shL.position.set(-0.52, 0.68, 0);
      const shR = new THREE.Mesh(shoulderGeo, matPrimary);
      shR.position.set(0.52, 0.68, 0);
      bodyGroup.add(shL, shR);
    } else if (bodyType === 'chonk') {
      radius = 0.54;
      headY = 0.94;
      headZ = 0.04;
      headScale = [1.14, 0.9, 1.08];
      armSpreadX = 0.52;
      armY = 0.44;
      footSpreadX = 0.24;

      const chonkTorso = new THREE.Mesh(new THREE.SphereGeometry(0.52, 20, 16), matPrimary);
      chonkTorso.scale.set(1.12, 0.92, 1.06);
      chonkTorso.position.y = 0.42;
      chonkTorso.castShadow = true;
      bodyGroup.add(chonkTorso);

      const bigBelly = new THREE.Mesh(new THREE.SphereGeometry(0.38, 16, 14), matSecondary);
      bigBelly.scale.set(1.05, 0.92, 0.65);
      bigBelly.position.set(0, 0.4, 0.32);
      bodyGroup.add(bigBelly);
    } else if (bodyType === 'tall') {
      radius = 0.42;
      headY = 1.24;
      headScale = [0.96, 1.02, 0.96];
      armSpreadX = 0.34;
      armY = 0.66;
      footSpreadX = 0.16;
      backY = 0.72;

      const tallTorso = new THREE.Mesh(new THREE.CylinderGeometry(0.27, 0.3, 0.72, 16), matPrimary);
      tallTorso.position.y = 0.58;
      tallTorso.castShadow = true;
      bodyGroup.add(tallTorso);

      const stripeBelly = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.31, 0.42, 16, 1, true, -0.7, 1.4), matSecondary);
      stripeBelly.position.y = 0.56;
      bodyGroup.add(stripeBelly);
    } else if (bodyType === 'quadruped') {
      radius = 0.52;
      headY = 0.74;
      headZ = 0.46;
      headScale = [1.0, 0.95, 1.02];
      armSpreadX = 0.24;
      armY = 0.22;
      footSpreadX = 0.24;
      footBaseZ = -0.26;
      backZ = -0.35;
      backY = 0.52;

      const quadBody = new THREE.Mesh(new THREE.SphereGeometry(0.38, 18, 14), matPrimary);
      quadBody.scale.set(0.95, 0.85, 1.45);
      quadBody.position.set(0, 0.42, -0.05);
      quadBody.castShadow = true;
      bodyGroup.add(quadBody);

      const backStripe = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.1, 0.62), matSecondary);
      backStripe.position.set(0, 0.72, -0.08);
      bodyGroup.add(backStripe);

      const wagTail = new THREE.Mesh(new THREE.ConeGeometry(0.09, 0.34, 8), matSecondary);
      wagTail.position.set(0, 0.56, -0.58);
      wagTail.rotation.x = -0.65;
      bodyGroup.add(wagTail);
    } else if (bodyType === 'floating') {
      radius = 0.43;
      headY = 1.15;
      bodyBaseY = 0.18;
      armY = 0.62;
      backY = 0.72;

      const ghostBody = new THREE.Mesh(new THREE.ConeGeometry(0.38, 0.72, 18), matPrimary);
      ghostBody.rotation.x = Math.PI;
      ghostBody.position.y = 0.56;
      ghostBody.castShadow = true;
      bodyGroup.add(ghostBody);

      const hoverRing = new THREE.Mesh(
        new THREE.TorusGeometry(0.24, 0.028, 8, 24),
        new THREE.MeshBasicMaterial({ color: secondaryColor })
      );
      hoverRing.rotation.x = Math.PI / 2;
      hoverRing.position.y = 0.14;
      bodyGroup.add(hoverRing);
    } else {
      const torso = new THREE.Mesh(new THREE.SphereGeometry(0.38, 18, 16), matPrimary);
      torso.scale.set(1.0, 1.12, 0.92);
      torso.position.y = 0.42;
      torso.castShadow = true;
      bodyGroup.add(torso);

      const belly = new THREE.Mesh(new THREE.SphereGeometry(0.27, 14, 12), matSecondary);
      belly.scale.set(0.95, 1.05, 0.65);
      belly.position.set(0, 0.4, 0.22);
      bodyGroup.add(belly);
    }

    // Patas
    let leftFoot = null;
    let rightFoot = null;
    if (bodyType === 'quadruped') {
      const legGeo = new THREE.CylinderGeometry(0.08, 0.08, 0.26, 10);
      [
        [-0.22, 0.24],
        [0.22, 0.24],
        [-0.22, -0.32],
        [0.22, -0.32]
      ].forEach(([lx, lz]) => {
        const leg = new THREE.Mesh(legGeo, matSecondary);
        leg.position.set(lx, 0.13, lz);
        leg.castShadow = true;
        root.add(leg);
        feet.push(leg);
      });
      leftFoot = feet[0];
      rightFoot = feet[1];
    } else if (bodyType !== 'floating') {
      const footGeo = new THREE.SphereGeometry(bodyType === 'chonk' ? 0.15 : 0.13, 12, 10);
      leftFoot = new THREE.Mesh(footGeo, matSecondary);
      leftFoot.scale.set(0.95, 0.7, 1.25);
      leftFoot.position.set(-footSpreadX, 0.09, footBaseZ);
      leftFoot.castShadow = true;
      root.add(leftFoot);

      rightFoot = new THREE.Mesh(footGeo, matSecondary);
      rightFoot.scale.set(0.95, 0.7, 1.25);
      rightFoot.position.set(footSpreadX, 0.09, footBaseZ);
      rightFoot.castShadow = true;
      root.add(rightFoot);
      feet.push(leftFoot, rightFoot);
    }

    // Brazos con pivote en el hombro para que al levantar pesas o pegar roten desde arriba
    let leftArm = null;
    let rightArm = null;
    let handDumbbellL = null;
    let handDumbbellR = null;

    if (bodyType !== 'quadruped') {
      const armGeo = new THREE.SphereGeometry(bodyType === 'buff' ? 0.13 : 0.1, 10, 10);

      leftArm = new THREE.Group();
      leftArm.position.set(-armSpreadX, armY + 0.12, 0.05);
      leftArm.rotation.z = 0.28;
      const leftArmMesh = new THREE.Mesh(armGeo, matPrimary);
      leftArmMesh.scale.set(0.85, bodyType === 'buff' ? 1.65 : 1.45, 0.85);
      leftArmMesh.position.y = -0.12;
      leftArmMesh.castShadow = true;
      leftArm.add(leftArmMesh);

      handDumbbellL = createHandDumbbellMesh();
      handDumbbellL.position.set(0, -0.22, 0.08);
      handDumbbellL.visible = false;
      leftArm.add(handDumbbellL);
      bodyGroup.add(leftArm);

      rightArm = new THREE.Group();
      rightArm.position.set(armSpreadX, armY + 0.12, 0.05);
      rightArm.rotation.z = -0.28;
      const rightArmMesh = new THREE.Mesh(armGeo, matPrimary);
      rightArmMesh.scale.set(0.85, bodyType === 'buff' ? 1.65 : 1.45, 0.85);
      rightArmMesh.position.y = -0.12;
      rightArmMesh.castShadow = true;
      rightArm.add(rightArmMesh);

      handDumbbellR = createHandDumbbellMesh();
      handDumbbellR.position.set(0, -0.22, 0.08);
      handDumbbellR.visible = false;
      rightArm.add(handDumbbellR);
      bodyGroup.add(rightArm);
    } else {
      // Para cuadrúpedos: par de mancuernas frontales cuando entrenan en el rack
      handDumbbellL = createHandDumbbellMesh();
      handDumbbellL.position.set(-0.26, 0.34, 0.56);
      handDumbbellL.visible = false;
      bodyGroup.add(handDumbbellL);

      handDumbbellR = createHandDumbbellMesh();
      handDumbbellR.position.set(0.26, 0.34, 0.56);
      handDumbbellR.visible = false;
      bodyGroup.add(handDumbbellR);
    }

    // Espalda / Alas / Jetpack / Caparazón
    const backGroup = new THREE.Group();
    bodyGroup.add(backGroup);

    if (pet.back === 'bat' || pet.back === 'angel') {
      const wingMat = pet.back === 'angel' ? matWhite : matSecondary;
      const wingGeo = new THREE.BoxGeometry(0.44, 0.24, 0.04);
      const wingL = new THREE.Mesh(wingGeo, wingMat);
      wingL.position.set(-armSpreadX - 0.04, backY, backZ);
      wingL.rotation.set(0, 0.45, 0.25);
      backGroup.add(wingL);

      const wingR = new THREE.Mesh(wingGeo, wingMat);
      wingR.position.set(armSpreadX + 0.04, backY, backZ);
      wingR.rotation.set(0, -0.45, -0.25);
      backGroup.add(wingR);

      if (pet.back === 'angel') {
        const halo = new THREE.Mesh(new THREE.TorusGeometry(0.22, 0.03, 8, 24), matGold);
        halo.rotation.x = Math.PI / 2;
        halo.position.set(0, 0.58, 0);
        headGroup.add(halo);
      }
    } else if (pet.back === 'spikes') {
      for (let i = 0; i < 3; i++) {
        const spike = new THREE.Mesh(new THREE.ConeGeometry(0.09, 0.24, 6), matSecondary);
        spike.position.set(0, backY + 0.1 - i * 0.16, backZ - 0.08);
        spike.rotation.x = -0.8;
        backGroup.add(spike);
      }
    } else if (pet.back === 'tail') {
      const tail = new THREE.Mesh(new THREE.ConeGeometry(0.13, 0.42, 8), matSecondary);
      tail.position.set(0, 0.34, backZ - 0.16);
      tail.rotation.x = -0.7;
      backGroup.add(tail);
    } else if (pet.back === 'jetpack') {
      [-0.14, 0.14].forEach((jx) => {
        const tank = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.08, 0.36, 12), matWhite);
        tank.position.set(jx, backY, backZ - 0.08);
        const flame = new THREE.Mesh(
          new THREE.ConeGeometry(0.06, 0.16, 8),
          new THREE.MeshBasicMaterial({ color: 0xf97316 })
        );
        flame.rotation.x = Math.PI;
        flame.position.set(jx, backY - 0.24, backZ - 0.08);
        backGroup.add(tank, flame);
      });
    } else if (pet.back === 'shell') {
      const shell = new THREE.Mesh(new THREE.SphereGeometry(0.4, 16, 14), matSecondary);
      shell.scale.set(1.05, 1.05, 0.65);
      shell.position.set(0, backY - 0.08, backZ - 0.04);
      backGroup.add(shell);
    }

    // Cabeza
    headGroup.position.set(0, headY, headZ);
    const head = new THREE.Mesh(new THREE.SphereGeometry(0.42, 20, 18), matPrimary);
    head.scale.set(headScale[0], headScale[1], headScale[2]);
    head.castShadow = true;
    headGroup.add(head);

    if (pet.pattern === 'spots') {
      const s1 = new THREE.Mesh(new THREE.SphereGeometry(0.13, 12, 10), matSecondary);
      s1.position.set(-0.26, 0.18, 0.26);
      const s2 = new THREE.Mesh(new THREE.SphereGeometry(0.14, 12, 10), matSecondary);
      s2.position.set(0.28, -0.05, 0.28);
      headGroup.add(s1, s2);
    } else if (pet.pattern === 'mask') {
      const mask = new THREE.Mesh(new THREE.CylinderGeometry(0.445, 0.445, 0.15, 20, 1, true), matSecondary);
      mask.position.y = 0.02;
      headGroup.add(mask);
    } else if (pet.pattern === 'stripes') {
      const stripe = new THREE.Mesh(new THREE.BoxGeometry(0.07, 0.22, 0.1), matSecondary);
      stripe.position.set(0, 0.28, 0.32);
      headGroup.add(stripe);
    } else if (pet.pattern === 'tuxedo') {
      const bib = new THREE.Mesh(new THREE.SphereGeometry(0.24, 14, 12), matWhite);
      bib.position.set(0, -0.22, 0.26);
      headGroup.add(bib);
    }

    // Orejas / Branquias según especie
    if (pet.species === 'cat' || pet.species === 'fox') {
      const h = pet.species === 'fox' ? 0.38 : 0.3;
      const earGeo = new THREE.ConeGeometry(0.14, h, 4);
      const earL = new THREE.Mesh(earGeo, matPrimary);
      earL.position.set(-0.26, 0.42, 0);
      earL.rotation.z = 0.28;
      const earR = new THREE.Mesh(earGeo, matPrimary);
      earR.position.set(0.26, 0.42, 0);
      earR.rotation.z = -0.28;
      headGroup.add(earL, earR);
    } else if (pet.species === 'dog') {
      const earGeo = new THREE.SphereGeometry(0.11, 10, 10);
      const earL = new THREE.Mesh(earGeo, matSecondary);
      earL.scale.set(0.65, 1.9, 0.9);
      earL.position.set(-0.44, 0.02, 0);
      earL.rotation.z = 0.2;
      const earR = new THREE.Mesh(earGeo, matSecondary);
      earR.scale.set(0.65, 1.9, 0.9);
      earR.position.set(0.44, 0.02, 0);
      earR.rotation.z = -0.2;
      headGroup.add(earL, earR);
    } else if (pet.species === 'bunny') {
      const earGeo = new THREE.SphereGeometry(0.09, 10, 12);
      const earL = new THREE.Mesh(earGeo, matPrimary);
      earL.scale.set(0.85, 2.7, 0.55);
      earL.position.set(-0.16, 0.56, -0.04);
      const earR = new THREE.Mesh(earGeo, matPrimary);
      earR.scale.set(0.85, 2.7, 0.55);
      earR.position.set(0.16, 0.56, -0.04);
      headGroup.add(earL, earR);
    } else if (pet.species === 'bear' || pet.species === 'bull') {
      const earGeo = new THREE.SphereGeometry(0.14, 12, 10);
      const earL = new THREE.Mesh(earGeo, matPrimary);
      earL.position.set(-0.32, 0.34, 0);
      const earR = new THREE.Mesh(earGeo, matPrimary);
      earR.position.set(0.32, 0.34, 0);
      headGroup.add(earL, earR);
    } else if (pet.species === 'frog') {
      const stalkGeo = new THREE.SphereGeometry(0.13, 12, 10);
      const sL = new THREE.Mesh(stalkGeo, matPrimary);
      sL.position.set(-0.2, 0.36, 0.14);
      const sR = new THREE.Mesh(stalkGeo, matPrimary);
      sR.position.set(0.2, 0.36, 0.14);
      headGroup.add(sL, sR);
    } else if (pet.species === 'dino') {
      for (let i = 0; i < 3; i++) {
        const plate = new THREE.Mesh(new THREE.ConeGeometry(0.08, 0.2, 4), matSecondary);
        plate.position.set(0, 0.42 - i * 0.12, -0.08 - i * 0.16);
        plate.rotation.x = -0.35 * i;
        headGroup.add(plate);
      }
    } else if (pet.species === 'axolotl') {
      [-1, 1].forEach((side) => {
        [0.18, 0.02, -0.14].forEach((gy, gi) => {
          const gill = new THREE.Mesh(new THREE.ConeGeometry(0.05, 0.22, 6), matSecondary);
          gill.position.set(side * 0.44, gy, -0.02);
          gill.rotation.z = side * (-1.3 + gi * 0.2);
          headGroup.add(gill);
        });
      });
    }

    // Cuernos / Corona / Gorra / Cresta
    if (pet.horn === 'bull' || pet.species === 'bull') {
      [-1, 1].forEach((side) => {
        const hornGroup = new THREE.Group();
        const base = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.08, 0.24, 10), matWhite);
        base.rotation.z = side * -1.15;
        base.position.set(side * 0.1, 0, 0);
        const tip = new THREE.Mesh(new THREE.ConeGeometry(0.055, 0.24, 10), matWhite);
        tip.position.set(side * 0.22, 0.12, 0.04);
        tip.rotation.z = side * -0.25;
        hornGroup.add(base, tip);
        hornGroup.position.set(side * 0.34, 0.25, 0.05);
        headGroup.add(hornGroup);
      });
    } else if (pet.horn === 'devil') {
      const matRed = new THREE.MeshStandardMaterial({ color: 0xef4444, roughness: 0.35 });
      [-1, 1].forEach((side) => {
        const h = new THREE.Mesh(new THREE.ConeGeometry(0.07, 0.25, 8), matRed);
        h.position.set(side * 0.2, 0.42, 0.06);
        h.rotation.z = side * -0.3;
        headGroup.add(h);
      });
    } else if (pet.horn === 'unicorn') {
      const uni = new THREE.Mesh(new THREE.ConeGeometry(0.07, 0.38, 12), matGold);
      uni.position.set(0, 0.46, 0.18);
      uni.rotation.x = 0.35;
      headGroup.add(uni);
    } else if (pet.horn === 'crown') {
      const crown = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.14, 0.14, 6), matGold);
      crown.position.set(0, 0.45, 0);
      headGroup.add(crown);
    } else if (pet.horn === 'headband') {
      const band = new THREE.Mesh(new THREE.TorusGeometry(0.41, 0.04, 8, 24), matSecondary);
      band.rotation.x = Math.PI / 2;
      band.position.set(0, 0.16, 0);
      headGroup.add(band);
    } else if (pet.horn === 'cap') {
      const dome = new THREE.Mesh(
        new THREE.SphereGeometry(0.34, 16, 12, 0, Math.PI * 2, 0, Math.PI / 2),
        matSecondary
      );
      dome.position.set(0, 0.22, 0);
      const brim = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.24, 0.03, 14), matDark);
      brim.position.set(0, 0.24, -0.28);
      brim.rotation.x = -0.2;
      headGroup.add(dome, brim);
    } else if (pet.horn === 'mohawk') {
      for (let i = 0; i < 4; i++) {
        const spike = new THREE.Mesh(new THREE.ConeGeometry(0.07, 0.24, 5), matSecondary);
        spike.position.set(0, 0.44 - i * 0.04, 0.16 - i * 0.13);
        spike.rotation.x = -0.25 * i;
        headGroup.add(spike);
      }
    }

    // Ojos
    if (pet.eye === 'visor' || pet.eye === 'shades') {
      const visor = new THREE.Mesh(new THREE.BoxGeometry(0.54, 0.13, 0.16), matDark);
      visor.position.set(0, 0.03, 0.36);
      headGroup.add(visor);
      if (pet.eye === 'visor') {
        const glow = new THREE.Mesh(
          new THREE.BoxGeometry(0.46, 0.04, 0.17),
          new THREE.MeshBasicMaterial({ color: eyeHex })
        );
        glow.position.set(0, 0.03, 0.365);
        headGroup.add(glow);
      }
    } else {
      const eyeMat =
        pet.eye === 'star'
          ? matGold
          : pet.eye === 'fierce'
          ? new THREE.MeshStandardMaterial({ color: eyeHex, emissive: eyeHex, emissiveIntensity: 0.35 })
          : matDark;

      const eyeGeo = pet.eye === 'star' ? new THREE.OctahedronGeometry(0.075) : new THREE.SphereGeometry(0.065, 12, 10);
      const eyeY = pet.species === 'frog' ? 0.36 : 0.04;
      const eyeZ = pet.species === 'frog' ? 0.25 : 0.39;

      const eyeL = new THREE.Mesh(eyeGeo, eyeMat);
      eyeL.position.set(-0.17, eyeY, eyeZ);
      const eyeR = new THREE.Mesh(eyeGeo, eyeMat);
      eyeR.position.set(0.17, eyeY, eyeZ);
      headGroup.add(eyeL, eyeR);

      if (pet.eye === 'cute') {
        const dotGeo = new THREE.SphereGeometry(0.022, 8, 8);
        const dotL = new THREE.Mesh(dotGeo, matWhite);
        dotL.position.set(-0.15, eyeY + 0.02, eyeZ + 0.055);
        const dotR = new THREE.Mesh(dotGeo, matWhite);
        dotR.position.set(0.19, eyeY + 0.02, eyeZ + 0.055);
        headGroup.add(dotL, dotR);
      }
    }

    // Hocico / Pico
    if (pet.muzzle === 'snout' || pet.muzzle === 'bovine') {
      const snout = new THREE.Mesh(new THREE.SphereGeometry(0.15, 12, 10), matSecondary);
      snout.scale.set(1.25, 0.85, 0.85);
      snout.position.set(0, -0.09, 0.39);
      const nose = new THREE.Mesh(new THREE.SphereGeometry(0.05, 8, 8), matDark);
      nose.position.set(0, -0.05, 0.49);
      headGroup.add(snout, nose);
      if (pet.muzzle === 'bovine') {
        const ring = new THREE.Mesh(new THREE.TorusGeometry(0.055, 0.015, 8, 16), matGold);
        ring.position.set(0, -0.14, 0.5);
        headGroup.add(ring);
      }
    } else if (pet.muzzle === 'beak') {
      const beak = new THREE.Mesh(
        new THREE.ConeGeometry(0.11, 0.22, 4),
        new THREE.MeshStandardMaterial({ color: 0xf59e0b, roughness: 0.4 })
      );
      beak.rotation.x = Math.PI / 2;
      beak.position.set(0, -0.06, 0.46);
      headGroup.add(beak);
    } else {
      const nose = new THREE.Mesh(
        new THREE.ConeGeometry(0.05, 0.06, 4),
        new THREE.MeshStandardMaterial({ color: 0xfb7185 })
      );
      nose.rotation.x = Math.PI;
      nose.position.set(0, -0.06, 0.42);
      headGroup.add(nose);
    }

    // Equipo propio de la mascota (si tiene rareza Legendario)
    let propMesh = null;
    if (pet.gear === 'dumbbell' || pet.gear === 'barbell') {
      const dbGroup = new THREE.Group();
      const barLen = pet.gear === 'barbell' ? 0.85 : 0.56;
      const bar = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, barLen, 8), matWhite);
      bar.rotation.z = Math.PI / 2;
      const plateGeo = new THREE.CylinderGeometry(
        pet.gear === 'barbell' ? 0.15 : 0.11,
        pet.gear === 'barbell' ? 0.15 : 0.11,
        0.06,
        14
      );
      const offset = barLen * 0.4;
      const p1 = new THREE.Mesh(plateGeo, matDark);
      p1.rotation.z = Math.PI / 2;
      p1.position.x = -offset;
      const p2 = new THREE.Mesh(plateGeo, matDark);
      p2.rotation.z = Math.PI / 2;
      p2.position.x = offset;
      dbGroup.add(bar, p1, p2);
      dbGroup.position.set(0, armY + 0.1, 0.46);
      bodyGroup.add(dbGroup);
      propMesh = dbGroup;
    } else if (pet.gear === 'kettlebell') {
      const kbGroup = new THREE.Group();
      const ball = new THREE.Mesh(new THREE.SphereGeometry(0.13, 12, 10), matDark);
      const handle = new THREE.Mesh(new THREE.TorusGeometry(0.08, 0.022, 8, 16, Math.PI), matDark);
      handle.position.y = 0.11;
      kbGroup.add(ball, handle);
      kbGroup.position.set(armSpreadX + 0.06, 0.24, 0.28);
      bodyGroup.add(kbGroup);
      propMesh = kbGroup;
    } else if (pet.gear === 'chain') {
      const chain = new THREE.Mesh(new THREE.TorusGeometry(0.32, 0.032, 8, 20), matGold);
      chain.rotation.x = Math.PI / 2 + 0.35;
      chain.position.set(0, headY - 0.28, headZ + 0.06);
      bodyGroup.add(chain);
    } else if (pet.gear === 'shaker') {
      const shaker = new THREE.Group();
      const cup = new THREE.Mesh(
        new THREE.CylinderGeometry(0.075, 0.06, 0.22, 12),
        new THREE.MeshStandardMaterial({ color: 0x38bdf8, roughness: 0.3 })
      );
      const lid = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.08, 0.05, 12), matDark);
      lid.position.y = 0.13;
      shaker.add(cup, lid);
      shaker.position.set(armSpreadX + 0.06, armY, 0.24);
      bodyGroup.add(shaker);
      propMesh = shaker;
    }

    // Sombra de contacto
    const shadow = new THREE.Mesh(
      new THREE.CircleGeometry(radius * 0.95, 20),
      new THREE.MeshBasicMaterial({ color: 0x000000, transparent: true, opacity: 0.28 })
    );
    shadow.rotation.x = -Math.PI / 2;
    shadow.position.y = 0.01;
    root.add(shadow);

    const actor = {
      pet,
      bodyType,
      radius,
      headY,
      bodyBaseY,
      footBaseZ,
      root,
      shadow,
      bodyGroup,
      headGroup,
      leftFoot,
      rightFoot,
      feet,
      leftArm,
      rightArm,
      handDumbbellL,
      handDumbbellR,
      backGroup,
      propMesh,
      state: 'idle',
      timer: 1 + Math.random() * 2,
      target: new THREE.Vector3(0, 0, 0),
      activeStation: null,
      phase: Math.random() * Math.PI * 2,
      prevPunch: 0,
      jumpVel: 0,
      spinTimer: 0,
      chatCooldown: 2 + Math.random() * 3,
      bubbleEl: null,
      bubbleTimer: 0
    };

    root.traverse((obj) => {
      if (obj.isMesh) obj.userData.actor = actor;
    });

    return actor;
  }

  /* ================= ESCENARIO MINI-GYM 3D CON MÁQUINAS Y COLLIDERS ================= */
  function buildGymArena() {
    mapColliders = [];
    gymStations = [];
    treadSlats = [];
    rackDumbbells = [];
    benchBarGroup = null;
    punchingBagPivot = null;

    const matFloor = new THREE.MeshStandardMaterial({ color: 0x161b26, roughness: 0.85 });
    const floor = new THREE.Mesh(new THREE.CylinderGeometry(3.55, 3.7, 0.24, 48), matFloor);
    floor.position.y = -0.12;
    floor.receiveShadow = true;
    scene.add(floor);

    const rim = new THREE.Mesh(
      new THREE.TorusGeometry(3.56, 0.04, 10, 56),
      new THREE.MeshBasicMaterial({ color: 0xc8ff00 })
    );
    rim.rotation.x = Math.PI / 2;
    rim.position.y = 0.01;
    scene.add(rim);

    const innerRing = new THREE.Mesh(
      new THREE.RingGeometry(1.75, 1.8, 44),
      new THREE.MeshBasicMaterial({ color: 0x263042, side: THREE.DoubleSide })
    );
    innerRing.rotation.x = -Math.PI / 2;
    innerRing.position.y = 0.005;
    scene.add(innerRing);

    const metalDark = new THREE.MeshStandardMaterial({ color: 0x262d3d, roughness: 0.45, metalness: 0.4 });
    const metalSteel = new THREE.MeshStandardMaterial({ color: 0xcbd5e1, roughness: 0.3, metalness: 0.7 });
    const padMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.65 });
    const neonMat = new THREE.MeshBasicMaterial({ color: 0xc8ff00 });
    const cyanMat = new THREE.MeshBasicMaterial({ color: 0x38bdf8 });

    // 1. ESTACIÓN: BANCO PLANO CON BARRA OLÍMPICA INTERACTIVA (-2.15, -1.35)
    {
      const g = new THREE.Group();
      const bx = -2.15, bz = -1.35, rot = 0.55;
      g.position.set(bx, 0, bz);
      g.rotation.y = rot;

      const pad = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.12, 1.08), padMat);
      pad.position.set(0, 0.3, 0);
      pad.castShadow = true;
      g.add(pad);

      [-0.38, 0.38].forEach((lz) => {
        const leg = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.3, 0.08), metalDark);
        leg.position.set(0, 0.15, lz);
        g.add(leg);
      });

      // Soportes de barra (J-hooks)
      [-0.34, 0.34].forEach((ux) => {
        const post = new THREE.Mesh(new THREE.BoxGeometry(0.07, 0.76, 0.07), metalDark);
        post.position.set(ux, 0.38, -0.44);
        post.castShadow = true;
        g.add(post);
      });

      // Grupo móvil de la barra olímpica + discos para press plano
      benchBarGroup = new THREE.Group();
      benchBarRestY = 0.72;
      benchBarGroup.position.set(0, benchBarRestY, -0.36);

      const bar = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.022, 1.15, 8), metalSteel);
      bar.rotation.z = Math.PI / 2;
      benchBarGroup.add(bar);

      [-0.48, 0.48].forEach((px) => {
        const plate = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.18, 0.05, 16), metalDark);
        plate.rotation.z = Math.PI / 2;
        plate.position.set(px, 0, 0);
        const rimStripe = new THREE.Mesh(new THREE.TorusGeometry(0.14, 0.015, 6, 16), neonMat);
        rimStripe.rotation.y = Math.PI / 2;
        rimStripe.position.set(px + (px > 0 ? 0.028 : -0.028), 0, 0);
        benchBarGroup.add(plate, rimStripe);
      });

      g.add(benchBarGroup);
      scene.add(g);

      mapColliders.push({ id: 'bench', type: 'box', x: bx, z: bz, hx: 0.56, hz: 0.64, rotY: rot });

      // Punto de acceso al costado del banco + coordenadas exactas sobre el banco
      const entryX = bx + Math.cos(rot) * 0.85;
      const entryZ = bz - Math.sin(rot) * 0.85;
      const lieX = bx + 0.06 * Math.sin(rot);
      const lieZ = bz + 0.06 * Math.cos(rot);

      gymStations.push({
        id: 'bench',
        x: entryX,
        z: entryZ,
        exitX: entryX,
        exitZ: entryZ,
        lieX,
        lieZ,
        lieY: 0.46,
        rot,
        lookX: bx,
        lookZ: bz,
        occupiedBy: null
      });
    }

    // 2. ESTACIÓN: CINTA DE CORRER CON BANDA ANIMADA (2.15, -1.3)
    {
      const g = new THREE.Group();
      const tx = 2.15, tz = -1.3, rot = -0.55;
      g.position.set(tx, 0, tz);
      g.rotation.y = rot;

      const deck = new THREE.Mesh(new THREE.BoxGeometry(0.66, 0.14, 1.18), metalDark);
      deck.position.set(0, 0.07, 0);
      deck.castShadow = true;
      deck.receiveShadow = true;
      g.add(deck);

      const belt = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.02, 0.98), padMat);
      belt.position.set(0, 0.145, 0.05);
      g.add(belt);

      // Franjas móviles sobre la cinta para visualizar el desplazamiento al correr
      for (let i = 0; i < 5; i++) {
        const slat = new THREE.Mesh(
          new THREE.BoxGeometry(0.44, 0.006, 0.035),
          new THREE.MeshBasicMaterial({ color: 0x334155 })
        );
        const zPos = -0.38 + i * 0.21;
        slat.position.set(0, 0.158, zPos);
        g.add(slat);
        treadSlats.push(slat);
      }

      [-0.3, 0.3].forEach((hx) => {
        const rail = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.85, 0.06), metalDark);
        rail.position.set(hx, 0.45, -0.46);
        rail.rotation.x = 0.15;
        g.add(rail);
      });

      const consoleBox = new THREE.Mesh(new THREE.BoxGeometry(0.66, 0.24, 0.22), metalDark);
      consoleBox.position.set(0, 0.88, -0.5);
      consoleBox.rotation.x = -0.45;
      const screen = new THREE.Mesh(new THREE.PlaneGeometry(0.46, 0.14), neonMat);
      screen.position.set(0, 0.91, -0.39);
      screen.rotation.x = -0.45;
      g.add(consoleBox, screen);

      scene.add(g);
      mapColliders.push({ id: 'treadmill', type: 'box', x: tx, z: tz, hx: 0.44, hz: 0.66, rotY: rot });

      // Entrada trasera de la cinta y posición exacta ENCIMA de la banda
      const entryX = tx + Math.sin(rot) * 0.95;
      const entryZ = tz + Math.cos(rot) * 0.95;
      const beltX = tx + Math.sin(rot) * 0.12;
      const beltZ = tz + Math.cos(rot) * 0.12;
      const consoleLookX = tx - Math.sin(rot) * 0.5;
      const consoleLookZ = tz - Math.cos(rot) * 0.5;

      gymStations.push({
        id: 'treadmill',
        x: entryX,
        z: entryZ,
        exitX: entryX,
        exitZ: entryZ,
        beltX,
        beltZ,
        beltY: 0.165,
        lookX: consoleLookX,
        lookZ: consoleLookZ,
        occupiedBy: null
      });
    }

    // 3. ESTACIÓN: SACO DE BOXEO COLGANTE CON PÉNDULO FÍSICO (2.25, 1.35)
    {
      const g = new THREE.Group();
      const px = 2.25, pz = 1.35;
      g.position.set(px, 0, pz);

      // Poste lateral (-0.34, +0.34) para dejar libre toda la trayectoria frontal-trasera del saco
      const base = new THREE.Mesh(new THREE.CylinderGeometry(0.36, 0.4, 0.1, 20), metalDark);
      base.position.set(-0.34, 0.05, 0.34);
      base.castShadow = true;
      g.add(base);

      const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.055, 1.85, 10), metalDark);
      pole.position.set(-0.34, 0.92, 0.34);
      pole.castShadow = true;
      g.add(pole);

      const arm = new THREE.Mesh(new THREE.BoxGeometry(0.52, 0.06, 0.06), metalDark);
      arm.position.set(-0.16, 1.82, 0.16);
      arm.rotation.y = -Math.PI / 4;
      g.add(arm);

      punchingBagPivot = new THREE.Group();
      punchingBagPivot.position.set(0, 1.78, 0);

      const chain = new THREE.Mesh(new THREE.CylinderGeometry(0.015, 0.015, 0.28, 6), metalSteel);
      chain.position.y = -0.14;
      const bag = new THREE.Mesh(
        new THREE.CylinderGeometry(0.2, 0.2, 0.85, 16),
        new THREE.MeshStandardMaterial({ color: 0xef4444, roughness: 0.5 })
      );
      bag.position.y = -0.68;
      bag.castShadow = true;
      const stripe = new THREE.Mesh(new THREE.CylinderGeometry(0.205, 0.205, 0.12, 16), neonMat);
      stripe.position.y = -0.68;

      punchingBagPivot.add(chain, bag, stripe);
      g.add(punchingBagPivot);

      scene.add(g);
      mapColliders.push({ id: 'punchbag', type: 'circle', x: px, z: pz, r: 0.55 });
      gymStations.push({
        id: 'punchbag',
        x: px - 0.72,
        z: pz - 0.72,
        exitX: px - 0.72,
        exitZ: pz - 0.72,
        lookX: px,
        lookZ: pz,
        occupiedBy: null
      });
    }

    // 4. ESTACIÓN: RACK DE MANCUERNAS INTERACTIVAS + DISCOS (-2.15, 1.45)
    {
      const g = new THREE.Group();
      const rx = -2.15, rz = 1.45, rot = -0.65;
      g.position.set(rx, 0, rz);
      g.rotation.y = rot;

      [-0.42, 0.42].forEach((sx) => {
        const leg = new THREE.Mesh(new THREE.BoxGeometry(0.07, 0.62, 0.34), metalDark);
        leg.position.set(sx, 0.31, 0);
        g.add(leg);
      });

      [0.34, 0.58].forEach((sy, tier) => {
        const shelf = new THREE.Mesh(new THREE.BoxGeometry(0.95, 0.05, 0.26), metalDark);
        shelf.position.set(0, sy, 0);
        g.add(shelf);

        [-0.28, 0, 0.28].forEach((dx, di) => {
          const db = new THREE.Mesh(
            new THREE.CylinderGeometry(0.06, 0.06, 0.2, 10),
            (tier + di) % 2 === 0 ? neonMat : metalSteel
          );
          db.rotation.x = Math.PI / 2;
          db.position.set(dx, sy + 0.06, 0);
          g.add(db);
          rackDumbbells.push(db);
        });
      });

      // Discos apilados al costado
      [0, 0.07, 0.14].forEach((h, idx) => {
        const p = new THREE.Mesh(
          new THREE.CylinderGeometry(0.28 - idx * 0.03, 0.28 - idx * 0.03, 0.06, 18),
          idx === 1 ? new THREE.MeshStandardMaterial({ color: 0xc8ff00, roughness: 0.4 }) : metalDark
        );
        p.position.set(-0.68, 0.03 + h, 0.15);
        p.castShadow = true;
        g.add(p);
      });

      scene.add(g);
      mapColliders.push({ id: 'rack', type: 'box', x: rx, z: rz, hx: 0.72, hz: 0.36, rotY: rot });
      const frontX = rx - Math.sin(rot) * 0.85;
      const frontZ = rz - Math.cos(rot) * 0.85;
      gymStations.push({
        id: 'rack',
        x: frontX,
        z: frontZ,
        exitX: frontX,
        exitZ: frontZ,
        lookX: rx,
        lookZ: rz,
        occupiedBy: null
      });
    }

    // 5. ESTACIÓN: DISPENSER DE AGUA / BATIDOS (0, -2.65)
    {
      const g = new THREE.Group();
      const wx = 0, wz = -2.65;
      g.position.set(wx, 0, wz);

      const cabinet = new THREE.Mesh(new THREE.BoxGeometry(0.44, 0.75, 0.44), metalDark);
      cabinet.position.y = 0.375;
      cabinet.castShadow = true;
      g.add(cabinet);

      const jug = new THREE.Mesh(
        new THREE.CylinderGeometry(0.17, 0.17, 0.42, 16),
        new THREE.MeshStandardMaterial({ color: 0x38bdf8, transparent: true, opacity: 0.78, roughness: 0.2 })
      );
      jug.position.y = 0.96;
      g.add(jug);

      const glowStrip = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.05, 0.02), cyanMat);
      glowStrip.position.set(0, 0.62, 0.225);
      g.add(glowStrip);

      scene.add(g);
      mapColliders.push({ id: 'cooler', type: 'circle', x: wx, z: wz, r: 0.42 });
      gymStations.push({
        id: 'cooler',
        x: wx,
        z: wz + 0.82,
        exitX: wx,
        exitZ: wz + 0.82,
        lookX: wx,
        lookZ: wz,
        occupiedBy: null
      });
    }
  }

  /* ================= LIBERACIÓN LIMPIA DE ESTACIONES ================= */
  function releaseStation(actor) {
    const st = actor.activeStation;
    if (!st) return;

    if (st.occupiedBy === actor) {
      st.occupiedBy = null;
    }

    if (st.id === 'treadmill') {
      actor.root.position.set(st.exitX, 0, st.exitZ);
    } else if (st.id === 'bench') {
      actor.root.rotation.set(0, st.rot + Math.PI / 2, 0);
      actor.root.position.set(st.exitX, 0, st.exitZ);
      if (actor.shadow) actor.shadow.visible = true;
      if (benchBarGroup) benchBarGroup.position.y = benchBarRestY;
    } else if (st.id === 'rack') {
      if (actor.handDumbbellL) actor.handDumbbellL.visible = false;
      if (actor.handDumbbellR) actor.handDumbbellR.visible = false;
      rackDumbbells.forEach((db) => {
        db.visible = true;
      });
    }

    if (actor.leftArm) {
      actor.leftArm.rotation.x = 0;
      actor.leftArm.rotation.z = 0.28;
    }
    if (actor.rightArm) {
      actor.rightArm.rotation.x = 0;
      actor.rightArm.rotation.z = -0.28;
    }

    actor.activeStation = null;
  }

  /* ================= FÍSICA Y COLISIONES (MASCOTAS + OBJETOS DEL MAPA) ================= */
  function resolveCircleCircle(px, pz, pr, cx, cz, cr) {
    const dx = px - cx;
    const dz = pz - cz;
    const dist = Math.hypot(dx, dz);
    const minDist = pr + cr;
    if (dist < minDist) {
      const nx = dist > 0.0001 ? dx / dist : 1;
      const nz = dist > 0.0001 ? dz / dist : 0;
      const overlap = minDist - dist;
      return { x: px + nx * overlap, z: pz + nz * overlap, hit: true, nx, nz };
    }
    return { x: px, z: pz, hit: false, nx: 0, nz: 0 };
  }

  function resolveCircleOBB(px, pz, pr, box) {
    const cos = Math.cos(-box.rotY);
    const sin = Math.sin(-box.rotY);
    const relX = px - box.x;
    const relZ = pz - box.z;
    const localX = relX * cos - relZ * sin;
    const localZ = relX * sin + relZ * cos;

    const closestX = Math.max(-box.hx, Math.min(box.hx, localX));
    const closestZ = Math.max(-box.hz, Math.min(box.hz, localZ));

    const dx = localX - closestX;
    const dz = localZ - closestZ;
    const dist = Math.hypot(dx, dz);

    if (dist < pr) {
      let lnx = 0, lnz = 0, overlap = 0;
      if (dist > 0.0001) {
        lnx = dx / dist;
        lnz = dz / dist;
        overlap = pr - dist;
      } else {
        const penX = box.hx - Math.abs(localX);
        const penZ = box.hz - Math.abs(localZ);
        if (penX < penZ) {
          lnx = localX >= 0 ? 1 : -1;
          overlap = penX + pr;
        } else {
          lnz = localZ >= 0 ? 1 : -1;
          overlap = penZ + pr;
        }
      }

      const wCos = Math.cos(box.rotY);
      const wSin = Math.sin(box.rotY);
      const nx = lnx * wCos - lnz * wSin;
      const nz = lnx * wSin + lnz * wCos;

      return { x: px + nx * overlap, z: pz + nz * overlap, hit: true, nx, nz };
    }
    return { x: px, z: pz, hit: false, nx: 0, nz: 0 };
  }

  function isPositionClear(x, z, r) {
    if (Math.hypot(x, z) > ARENA_RADIUS - r) return false;
    for (const col of mapColliders) {
      const res =
        col.type === 'circle'
          ? resolveCircleCircle(x, z, r, col.x, col.z, col.r)
          : resolveCircleOBB(x, z, r, col);
      if (res.hit) return false;
    }
    return true;
  }

  function findFreeSpawnPoint(radius, existingActors) {
    for (let attempt = 0; attempt < 40; attempt++) {
      const ang = Math.random() * Math.PI * 2;
      const rad = 0.25 + Math.random() * 1.45;
      const x = Math.cos(ang) * rad;
      const z = Math.sin(ang) * rad;
      if (!isPositionClear(x, z, radius)) continue;

      const overlapsPet = existingActors.some(
        (other) => Math.hypot(x - other.root.position.x, z - other.root.position.z) < radius + other.radius + 0.25
      );
      if (!overlapsPet) return { x, z };
    }
    return { x: 0, z: 0.4 };
  }

  function resolveAllCollisions() {
    // 1. Colisiones entre mascotas en el piso
    for (let i = 0; i < petActors.length; i++) {
      for (let j = i + 1; j < petActors.length; j++) {
        const a = petActors[i];
        const b = petActors[j];

        // Si alguna está montada arriba de la cinta o acostada en el banco, no colisiona en el piso
        const aOnMachine =
          a.state === 'use_station' &&
          a.activeStation &&
          (a.activeStation.id === 'treadmill' || a.activeStation.id === 'bench');
        const bOnMachine =
          b.state === 'use_station' &&
          b.activeStation &&
          (b.activeStation.id === 'treadmill' || b.activeStation.id === 'bench');
        if (aOnMachine || bOnMachine) continue;

        const dx = b.root.position.x - a.root.position.x;
        const dz = b.root.position.z - a.root.position.z;
        const dist = Math.hypot(dx, dz);
        const minDist = a.radius + b.radius + 0.08;

        if (dist < minDist) {
          const nx = dist > 0.0001 ? dx / dist : 1;
          const nz = dist > 0.0001 ? dz / dist : 0;
          const push = (minDist - dist) * 0.5;

          a.root.position.x -= nx * push;
          a.root.position.z -= nz * push;
          b.root.position.x += nx * push;
          b.root.position.z += nz * push;

          if (a.state === 'wander') {
            a.target.set(a.root.position.x - nx * 1.1, 0, a.root.position.z - nz * 1.1);
          }
          if (b.state === 'wander') {
            b.target.set(b.root.position.x + nx * 1.1, 0, b.root.position.z + nz * 1.1);
          }

          if (a.chatCooldown <= 0 && b.chatCooldown <= 0 && a.state !== 'chat' && b.state !== 'chat') {
            triggerConversation(a, b);
          }
        }
      }
    }

    // 2. Colisiones contra máquinas/objetos del gimnasio y borde circular
    petActors.forEach((actor) => {
      const usingMountableStation =
        actor.state === 'use_station' &&
        actor.activeStation &&
        (actor.activeStation.id === 'treadmill' || actor.activeStation.id === 'bench');

      if (usingMountableStation) return;

      let px = actor.root.position.x;
      let pz = actor.root.position.z;
      let bumpedObstacle = false;

      mapColliders.forEach((col) => {
        const res =
          col.type === 'circle'
            ? resolveCircleCircle(px, pz, actor.radius, col.x, col.z, col.r)
            : resolveCircleOBB(px, pz, actor.radius, col);
        if (res.hit) {
          px = res.x;
          pz = res.z;
          bumpedObstacle = true;
        }
      });

      const radialDist = Math.hypot(px, pz);
      const maxRadial = ARENA_RADIUS - actor.radius;
      if (radialDist > maxRadial && radialDist > 0.0001) {
        px = (px / radialDist) * maxRadial;
        pz = (pz / radialDist) * maxRadial;
        bumpedObstacle = true;
      }

      actor.root.position.x = px;
      actor.root.position.z = pz;

      if (bumpedObstacle && actor.state === 'wander') {
        const toCenterAngle = Math.atan2(-pz, -px) + (Math.random() - 0.5) * 1.4;
        actor.target.set(px + Math.cos(toCenterAngle) * 1.3, 0, pz + Math.sin(toCenterAngle) * 1.3);
      }
    });
  }

  /* ================= PARTÍCULAS Y BURBUJAS FLOTANTES EN 3D ================= */
  function spawnBurst(pos, colorHex) {
    const geo = new THREE.OctahedronGeometry(0.08);
    const mat = new THREE.MeshBasicMaterial({ color: colorHex });
    for (let i = 0; i < 8; i++) {
      const mesh = new THREE.Mesh(geo, mat);
      mesh.position.copy(pos).add(new THREE.Vector3(0, 1.1, 0));
      const ang = (i / 8) * Math.PI * 2;
      scene.add(mesh);
      particles.push({
        mesh,
        vel: new THREE.Vector3(Math.cos(ang) * 1.4, 2.2 + Math.random(), Math.sin(ang) * 1.4),
        life: 0.75
      });
    }
  }

  function showActorBubble(actor, text, duration = 2.8, isReply = false) {
    if (!bubblesLayer) return;
    if (!actor.bubbleEl) {
      const el = document.createElement('div');
      el.className = 'pet-speech-bubble';
      bubblesLayer.appendChild(el);
      actor.bubbleEl = el;
    }
    actor.bubbleEl.textContent = text;
    actor.bubbleEl.classList.toggle('reply', isReply);
    actor.bubbleEl.classList.add('visible');
    actor.bubbleTimer = duration;
  }

  function updateBubblesProjection(dt) {
    if (!bubblesLayer || !camera || !renderer) return;
    const w = container.clientWidth || 600;
    const h = container.clientHeight || 360;
    const proj = new THREE.Vector3();

    petActors.forEach((actor) => {
      if (!actor.bubbleEl) return;

      if (actor.bubbleTimer > 0) {
        actor.bubbleTimer -= dt;
        if (actor.bubbleTimer <= 0) {
          actor.bubbleEl.classList.remove('visible');
          return;
        }
      } else {
        return;
      }

      const isLyingOnBench =
        actor.state === 'use_station' && actor.activeStation && actor.activeStation.id === 'bench';
      const offsetY = isLyingOnBench ? 0.95 : actor.headY + 0.62;

      proj.set(actor.root.position.x, actor.root.position.y + offsetY, actor.root.position.z);
      proj.project(camera);

      const sx = Math.max(108, Math.min(w - 108, (proj.x * 0.5 + 0.5) * w));
      const sy = Math.max(46, Math.min(h - 32, (-proj.y * 0.5 + 0.5) * h));

      actor.bubbleEl.style.left = `${sx}px`;
      actor.bubbleEl.style.top = `${sy}px`;
    });
  }

  function triggerConversation(actorA, actorB) {
    releaseStation(actorA);
    releaseStation(actorB);

    const pair = DIALOGUES[Math.floor(Math.random() * DIALOGUES.length)];
    actorA.state = 'chat';
    actorB.state = 'chat';
    actorA.timer = 3.8;
    actorB.timer = 3.8;
    actorA.chatCooldown = 11 + Math.random() * 6;
    actorB.chatCooldown = 11 + Math.random() * 6;

    showActorBubble(actorA, pair[0], 3.4, false);
    setTimeout(() => {
      if (petActors.includes(actorB)) {
        showActorBubble(actorB, pair[1], 3.2, true);
      }
    }, 1250);
  }

  /* ================= SELECCIÓN DE LAS 3 MASCOTAS DEL SALÓN ================= */
  function getChosenLoungePets(state) {
    if (!state || !Array.isArray(state.pets) || state.pets.length === 0) return [];

    if (Array.isArray(state.loungeIds)) {
      return state.loungeIds
        .map((id) => state.pets.find((p) => p.id === id))
        .filter(Boolean)
        .slice(0, 3);
    }

    return state.pets.slice(0, 3);
  }

  function syncActors() {
    if (!scene) return;

    petActors.forEach((a) => {
      releaseStation(a);
      scene.remove(a.root);
      if (a.bubbleEl) a.bubbleEl.remove();
    });
    petActors = [];

    gymStations.forEach((st) => {
      st.occupiedBy = null;
    });
    if (benchBarGroup) benchBarGroup.position.y = benchBarRestY;
    rackDumbbells.forEach((db) => {
      db.visible = true;
    });

    if (mysteryCapsule) {
      scene.remove(mysteryCapsule);
      mysteryCapsule = null;
    }

    let state = null;
    try {
      state = JSON.parse(localStorage.getItem('gym_gacha_state_v1') || 'null');
    } catch (_) {}

    const activePets = getChosenLoungePets(state);

    const countEl = document.getElementById('lounge-count');
    if (countEl) countEl.textContent = `${activePets.length}/3 en salón`;

    const rosterEl = document.getElementById('lounge-roster');
    if (rosterEl) {
      if (activePets.length === 0) {
        rosterEl.innerHTML = `<span class="lounge-chip empty">Sin mascotas en el salón · Elegí hasta 3 en tu colección</span>`;
      } else {
        rosterEl.innerHTML = activePets
          .map(
            (p) =>
              `<span class="lounge-chip" style="border-color:${p.palette.primary}88">
                <i style="background:${p.palette.primary}"></i>${p.name}
              </span>`
          )
          .join('');
      }
    }

    if (activePets.length === 0) {
      const capGroup = new THREE.Group();
      const topHalf = new THREE.Mesh(
        new THREE.SphereGeometry(0.65, 24, 16, 0, Math.PI * 2, 0, Math.PI / 2),
        new THREE.MeshStandardMaterial({ color: 0xc8ff00, roughness: 0.3 })
      );
      const botHalf = new THREE.Mesh(
        new THREE.SphereGeometry(0.65, 24, 16, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2),
        new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.4 })
      );
      const ring = new THREE.Mesh(
        new THREE.TorusGeometry(0.66, 0.05, 10, 32),
        new THREE.MeshBasicMaterial({ color: 0xffffff })
      );
      ring.rotation.x = Math.PI / 2;
      capGroup.add(topHalf, botHalf, ring);
      capGroup.position.set(0, 0.9, 0);
      scene.add(capGroup);
      mysteryCapsule = capGroup;
      return;
    }

    activePets.forEach((pet) => {
      const actor = buildPet3D(pet);
      const pos = findFreeSpawnPoint(actor.radius, petActors);
      actor.root.position.set(pos.x, 0, pos.z);
      actor.target.set(pos.x, 0, pos.z);
      scene.add(actor.root);
      petActors.push(actor);
    });
  }

  /* ================= BUCLE DE ANIMACIÓN E IA ================= */
  function animate(now) {
    requestAnimationFrame(animate);
    const dt = Math.min((now - lastTime) / 1000, 0.05) || 0.016;
    lastTime = now;

    camera.position.x = Math.sin(camAngle) * Math.cos(camPitch) * camDist;
    camera.position.z = Math.cos(camAngle) * Math.cos(camPitch) * camDist;
    camera.position.y = Math.sin(camPitch) * camDist + 0.55;
    camera.lookAt(0, 0.55, 0);

    if (mysteryCapsule) {
      mysteryCapsule.rotation.y += dt * 1.1;
      mysteryCapsule.position.y = 0.9 + Math.sin(now * 0.003) * 0.14;
    }

    // Péndulo amortiguado real del saco de boxeo (oscila ida y vuelta y se frena solo)
    if (bagHitCooldown > 0) bagHitCooldown -= dt;
    if (punchingBagPivot) {
      const restoringTorque = -17.0 * Math.sin(bagSwingAngle);
      bagSwingVel += restoringTorque * dt;
      bagSwingVel *= Math.exp(-2.5 * dt);
      bagSwingAngle += bagSwingVel * dt;

      if (bagSwingAngle > 0.52) {
        bagSwingAngle = 0.52;
        if (bagSwingVel > 0) bagSwingVel *= -0.35;
      } else if (bagSwingAngle < -0.52) {
        bagSwingAngle = -0.52;
        if (bagSwingVel < 0) bagSwingVel *= -0.35;
      }

      // El boxeador pega desde (-0.72, -0.72) hacia (+0.72, +0.72)
      punchingBagPivot.rotation.z = bagSwingAngle * 0.707;
      punchingBagPivot.rotation.x = -bagSwingAngle * 0.707;
    }

    // Si nadie usa el banco, aseguramos que la barra descanse en los soportes
    const benchSt = gymStations.find((s) => s.id === 'bench');
    if (benchBarGroup && (!benchSt || !benchSt.occupiedBy)) {
      benchBarGroup.position.y += (benchBarRestY - benchBarGroup.position.y) * Math.min(1, dt * 8);
    }

    petActors.forEach((actor, idx) => {
      actor.phase += dt * 4.5;
      actor.timer -= dt;
      if (actor.chatCooldown > 0) actor.chatCooldown -= dt;

      const isOnTreadmill =
        actor.state === 'use_station' && actor.activeStation && actor.activeStation.id === 'treadmill';
      const isOnBench =
        actor.state === 'use_station' && actor.activeStation && actor.activeStation.id === 'bench';

      if (!isOnTreadmill && !isOnBench && (actor.jumpVel !== 0 || actor.root.position.y > 0)) {
        actor.root.position.y += actor.jumpVel * dt;
        actor.jumpVel -= 14 * dt;
        if (actor.root.position.y <= 0) {
          actor.root.position.y = 0;
          actor.jumpVel = 0;
        }
      }

      if (actor.spinTimer > 0 && !isOnBench) {
        actor.spinTimer -= dt;
        actor.root.rotation.y += dt * 10;
      }

      // Decisión de siguiente actividad cuando vence el temporizador
      if (actor.timer <= 0) {
        releaseStation(actor);

        const freeStations = gymStations.filter((st) => !st.occupiedBy);
        const roll = Math.random();

        if (roll < 0.48 && freeStations.length > 0) {
          const st = freeStations[Math.floor(Math.random() * freeStations.length)];
          st.occupiedBy = actor;
          actor.state = 'go_station';
          actor.activeStation = st;
          actor.target.set(st.x, 0, st.z);
          actor.timer = 5.0;
        } else if (roll < 0.8) {
          actor.state = 'wander';
          const ang = Math.random() * Math.PI * 2;
          const rad = 0.3 + Math.random() * 2.2;
          actor.target.set(Math.cos(ang) * rad, 0, Math.sin(ang) * rad);
          actor.timer = 2.4 + Math.random() * 2.2;
        } else if (roll < 0.92 && actor.propMesh) {
          actor.state = 'train';
          actor.timer = 2.6 + Math.random() * 1.4;
        } else {
          actor.state = 'idle';
          actor.timer = 1.6 + Math.random() * 1.8;
          if (Math.random() < 0.35 && actor.bubbleTimer <= 0) {
            const msg = SOLO_PHRASES[Math.floor(Math.random() * SOLO_PHRASES.length)];
            showActorBubble(actor, msg, 2.7, false);
          }
        }
      }

      // Ejecución según estado
      if (actor.state === 'wander' || actor.state === 'go_station') {
        const dir = new THREE.Vector3().subVectors(actor.target, actor.root.position);
        dir.y = 0;
        const dist = dir.length();

        if (dist > 0.16) {
          dir.normalize();
          actor.root.position.addScaledVector(dir, dt * 1.15);

          const targetRot = Math.atan2(dir.x, dir.z);
          let diff = targetRot - actor.root.rotation.y;
          while (diff < -Math.PI) diff += Math.PI * 2;
          while (diff > Math.PI) diff -= Math.PI * 2;
          actor.root.rotation.y += diff * Math.min(1, dt * 8);

          const stride = Math.sin(actor.phase * 2.4);
          if (actor.leftFoot) actor.leftFoot.position.z = actor.footBaseZ + stride * 0.12;
          if (actor.rightFoot) actor.rightFoot.position.z = actor.footBaseZ - stride * 0.12;
          actor.bodyGroup.position.y = actor.bodyBaseY + Math.abs(stride) * 0.05;
          actor.headGroup.position.y = actor.headY + Math.abs(stride) * 0.06;
          actor.bodyGroup.rotation.z = stride * 0.08;
        } else if (actor.state === 'go_station' && actor.activeStation) {
          const st = actor.activeStation;
          actor.state = 'use_station';
          actor.timer = 3.8 + Math.random() * 1.6;
          actor.prevPunch = 0;

          if (st.id === 'treadmill') {
            // Subir encima de la cinta de correr
            actor.root.position.set(st.beltX, st.beltY, st.beltZ);
          } else if (st.id === 'bench') {
            // Acostarse boca arriba en el banco plano debajo de la barra olímpica
            actor.root.position.set(st.lieX, st.lieY, st.lieZ);
            actor.root.rotation.set(-Math.PI / 2, st.rot, 0);
            if (actor.shadow) actor.shadow.visible = false;
          } else if (st.id === 'rack') {
            // Agarrar 2 mancuernas reales del rack
            if (rackDumbbells[3]) rackDumbbells[3].visible = false;
            if (rackDumbbells[5]) rackDumbbells[5].visible = false;
            if (actor.handDumbbellL) actor.handDumbbellL.visible = true;
            if (actor.handDumbbellR) actor.handDumbbellR.visible = true;
          }

          const lines = STATION_PHRASES[st.id];
          if (lines && actor.bubbleTimer <= 0) {
            showActorBubble(actor, lines[Math.floor(Math.random() * lines.length)], 3.1, false);
          }
        } else {
          releaseStation(actor);
          actor.state = 'idle';
          actor.timer = 1.2;
        }
      } else if (actor.state === 'use_station' && actor.activeStation) {
        const st = actor.activeStation;

        if (st.id === 'treadmill') {
          // Mantenerse arriba de la banda mirando el tablero y corriendo
          actor.root.position.set(st.beltX, st.beltY, st.beltZ);
          const lookRot = Math.atan2(st.lookX - st.beltX, st.lookZ - st.beltZ);
          actor.root.rotation.set(0, lookRot, 0);

          const run = Math.sin(actor.phase * 4.5);
          if (actor.leftFoot) actor.leftFoot.position.z = actor.footBaseZ + run * 0.16;
          if (actor.rightFoot) actor.rightFoot.position.z = actor.footBaseZ - run * 0.16;
          if (actor.leftArm) actor.leftArm.rotation.x = -run * 0.75;
          if (actor.rightArm) actor.rightArm.rotation.x = run * 0.75;
          actor.bodyGroup.position.y = actor.bodyBaseY + Math.abs(run) * 0.06;
          actor.headGroup.position.y = actor.headY + Math.abs(run) * 0.07;

          // Mover las franjas de la cinta hacia atrás bajo sus pies
          treadSlats.forEach((slat) => {
            slat.position.z += dt * 1.45;
            if (slat.position.z > 0.48) slat.position.z -= 0.96;
          });
        } else if (st.id === 'bench') {
          // Acostado en el banco levantando la barra olímpica
          actor.root.position.set(st.lieX, st.lieY, st.lieZ);
          actor.root.rotation.set(-Math.PI / 2, st.rot, 0);
          actor.bodyGroup.position.y = actor.bodyBaseY;
          actor.headGroup.position.y = actor.headY;

          const press = (Math.sin(actor.phase * 2.2) + 1) * 0.5;
          if (benchBarGroup) {
            benchBarGroup.position.y = 0.55 + press * 0.34;
          }
          if (actor.leftArm) {
            actor.leftArm.rotation.x = -1.55;
            actor.leftArm.rotation.z = 0.12;
          }
          if (actor.rightArm) {
            actor.rightArm.rotation.x = -1.55;
            actor.rightArm.rotation.z = -0.12;
          }
        } else if (st.id === 'punchbag') {
          const lookRot = Math.atan2(st.lookX - actor.root.position.x, st.lookZ - actor.root.position.z);
          actor.root.rotation.y += (lookRot - actor.root.rotation.y) * Math.min(1, dt * 8);

          const punch = Math.sin(actor.phase * 3.1);
          if (actor.leftArm) actor.leftArm.rotation.x = punch > 0 ? -1.45 : -0.25;
          if (actor.rightArm) actor.rightArm.rotation.x = punch < 0 ? -1.45 : -0.25;

          // Impulso único por cada golpe (cruce de umbral en el pico del jab/cross)
          const hitJab = actor.prevPunch < 0.92 && punch >= 0.92;
          const hitCross = actor.prevPunch > -0.92 && punch <= -0.92;
          if ((hitJab || hitCross) && punchingBagPivot && bagHitCooldown <= 0) {
            bagSwingVel = Math.min(bagSwingVel + 1.55, 2.35);
            bagHitCooldown = 0.28;
          }
          actor.prevPunch = punch;
        } else if (st.id === 'rack') {
          // Frente al rack haciendo curls alternados con las mancuernas en mano
          const lookRot = Math.atan2(st.lookX - actor.root.position.x, st.lookZ - actor.root.position.z);
          actor.root.rotation.y += (lookRot - actor.root.rotation.y) * Math.min(1, dt * 8);

          const curlL = (Math.sin(actor.phase * 2.5) + 1) * 0.5;
          const curlR = (Math.sin(actor.phase * 2.5 + Math.PI) + 1) * 0.5;
          if (actor.leftArm) {
            actor.leftArm.rotation.x = -0.25 - curlL * 1.35;
            actor.leftArm.rotation.z = 0.15;
          }
          if (actor.rightArm) {
            actor.rightArm.rotation.x = -0.25 - curlR * 1.35;
            actor.rightArm.rotation.z = -0.15;
          }
          if (actor.bodyType === 'quadruped' && actor.handDumbbellL && actor.handDumbbellR) {
            actor.handDumbbellL.position.y = 0.34 + curlL * 0.25;
            actor.handDumbbellR.position.y = 0.34 + curlR * 0.25;
          }
          actor.bodyGroup.position.y = actor.bodyBaseY + (curlL + curlR) * 0.02;
        } else {
          // Dispenser de agua
          const lookRot = Math.atan2(st.lookX - actor.root.position.x, st.lookZ - actor.root.position.z);
          actor.root.rotation.y += (lookRot - actor.root.rotation.y) * Math.min(1, dt * 8);
          const sip = (Math.sin(actor.phase * 2.0) + 1) * 0.5;
          if (actor.rightArm) actor.rightArm.rotation.x = -0.5 - sip * 0.85;
          actor.bodyGroup.position.y = actor.bodyBaseY + sip * 0.03;
        }
      } else if (actor.state === 'train' && actor.propMesh) {
        const lift = (Math.sin(actor.phase * 1.8) + 1) * 0.5;
        actor.propMesh.position.y = 0.48 + lift * 0.28;
        if (actor.leftArm) actor.leftArm.rotation.x = -lift * 1.2;
        if (actor.rightArm) actor.rightArm.rotation.x = -lift * 1.2;
        actor.bodyGroup.position.y = actor.bodyBaseY - lift * 0.04;
      } else {
        if (actor.leftFoot) actor.leftFoot.position.z = actor.footBaseZ;
        if (actor.rightFoot) actor.rightFoot.position.z = actor.footBaseZ;
        if (actor.leftArm) {
          actor.leftArm.rotation.x = 0;
          actor.leftArm.rotation.z = 0.28;
        }
        if (actor.rightArm) {
          actor.rightArm.rotation.x = 0;
          actor.rightArm.rotation.z = -0.28;
        }
        actor.bodyGroup.rotation.z = 0;

        const floatAmp = actor.bodyType === 'floating' ? 0.09 : 0.025;
        actor.bodyGroup.position.y = actor.bodyBaseY + Math.sin(actor.phase) * floatAmp;
        actor.headGroup.position.y = actor.headY + Math.sin(actor.phase - 0.5) * floatAmp;

        const other = petActors[(idx + 1) % petActors.length];
        if (other && other !== actor) {
          const toOther = new THREE.Vector3().subVectors(other.root.position, actor.root.position);
          if (toOther.length() < 2.2) {
            const lookRot = Math.atan2(toOther.x, toOther.z);
            actor.root.rotation.y += (lookRot - actor.root.rotation.y) * dt * 3.0;
          }
        }
      }

      if (actor.pet.back === 'bat' || actor.pet.back === 'angel') {
        actor.backGroup.rotation.y = Math.sin(actor.phase * 2.5) * 0.16;
      }
    });

    resolveAllCollisions();

    // Partículas 3D
    for (let i = particles.length - 1; i >= 0; i--) {
      const p = particles[i];
      p.life -= dt;
      p.mesh.position.addScaledVector(p.vel, dt);
      p.vel.y -= 5 * dt;
      p.mesh.scale.setScalar(Math.max(0.01, p.life));
      if (p.life <= 0) {
        scene.remove(p.mesh);
        particles.splice(i, 1);
      }
    }

    renderer.render(scene, camera);
    updateBubblesProjection(dt);
  }

  /* ================= INICIALIZACIÓN Y CONTROLES ================= */
  function initLounge3D() {
    container = document.getElementById('pet-lounge-canvas');
    if (!container || typeof THREE === 'undefined') return;

    bubblesLayer = document.getElementById('lounge-bubbles-layer');
    if (!bubblesLayer) {
      bubblesLayer = document.createElement('div');
      bubblesLayer.id = 'lounge-bubbles-layer';
      bubblesLayer.className = 'lounge-bubbles-layer';
      container.appendChild(bubblesLayer);
    }

    scene = new THREE.Scene();

    const w = container.clientWidth || 600;
    const h = container.clientHeight || 360;
    camera = new THREE.PerspectiveCamera(42, w / h, 0.1, 50);

    renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    renderer.setSize(w, h);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    container.appendChild(renderer.domElement);

    const hemi = new THREE.HemisphereLight(0xffffff, 0x1e293b, 0.88);
    scene.add(hemi);

    const keyLight = new THREE.DirectionalLight(0xffffff, 1.15);
    keyLight.position.set(4, 7, 5);
    keyLight.castShadow = true;
    keyLight.shadow.mapSize.width = 1024;
    keyLight.shadow.mapSize.height = 1024;
    scene.add(keyLight);

    const rimLight = new THREE.PointLight(0xc8ff00, 0.85, 12);
    rimLight.position.set(-3, 2.5, -3);
    scene.add(rimLight);

    buildGymArena();
    syncActors();

    const raycaster = new THREE.Raycaster();
    const pointer = new THREE.Vector2();

    const onDown = (clientX, clientY) => {
      isDragging = true;
      dragMoved = false;
      prevPointer = { x: clientX, y: clientY };
    };

    const onMove = (clientX, clientY) => {
      if (!isDragging) return;
      const dx = clientX - prevPointer.x;
      const dy = clientY - prevPointer.y;
      if (Math.abs(dx) > 3 || Math.abs(dy) > 3) dragMoved = true;
      camAngle -= dx * 0.01;
      camPitch = Math.max(0.18, Math.min(1.15, camPitch + dy * 0.008));
      prevPointer = { x: clientX, y: clientY };
    };

    const onUp = (clientX, clientY) => {
      if (!isDragging) return;
      isDragging = false;

      if (!dragMoved) {
        const rect = renderer.domElement.getBoundingClientRect();
        pointer.x = ((clientX - rect.left) / rect.width) * 2 - 1;
        pointer.y = -((clientY - rect.top) / rect.height) * 2 + 1;
        raycaster.setFromCamera(pointer, camera);

        if (mysteryCapsule) {
          const hitCap = raycaster.intersectObjects(mysteryCapsule.children, true);
          if (hitCap.length > 0 && window.GachaSystem) {
            window.GachaSystem.open();
            return;
          }
        }

        const meshes = [];
        petActors.forEach((a) =>
          a.root.traverse((o) => {
            if (o.isMesh) meshes.push(o);
          })
        );
        const hits = raycaster.intersectObjects(meshes, false);
        if (hits.length > 0 && hits[0].object.userData.actor) {
          const actor = hits[0].object.userData.actor;
          const isLockedOnMachine =
            actor.state === 'use_station' &&
            actor.activeStation &&
            (actor.activeStation.id === 'treadmill' || actor.activeStation.id === 'bench');

          if (!isLockedOnMachine) {
            actor.jumpVel = 4.6;
            actor.spinTimer = 0.62;
          }
          spawnBurst(actor.root.position, hexToInt(actor.pet.palette.secondary));
          const msg = SOLO_PHRASES[Math.floor(Math.random() * SOLO_PHRASES.length)];
          showActorBubble(actor, msg, 3.0, false);
        }
      }
    };

    const dom = renderer.domElement;
    dom.addEventListener('mousedown', (e) => onDown(e.clientX, e.clientY));
    window.addEventListener('mousemove', (e) => onMove(e.clientX, e.clientY));
    window.addEventListener('mouseup', (e) => onUp(e.clientX, e.clientY));

    dom.addEventListener(
      'touchstart',
      (e) => {
        if (e.touches.length === 1) onDown(e.touches[0].clientX, e.touches[0].clientY);
      },
      { passive: true }
    );

    dom.addEventListener(
      'touchmove',
      (e) => {
        if (e.touches.length === 1) onMove(e.touches[0].clientX, e.touches[0].clientY);
      },
      { passive: true }
    );

    dom.addEventListener('touchend', (e) => {
      if (e.changedTouches.length === 1) {
        onUp(e.changedTouches[0].clientX, e.changedTouches[0].clientY);
      }
    });

    window.addEventListener('resize', () => {
      if (!container || !renderer || !camera) return;
      const nw = container.clientWidth || 600;
      const nh = container.clientHeight || 360;
      camera.aspect = nw / nh;
      camera.updateProjectionMatrix();
      renderer.setSize(nw, nh);
    });

    requestAnimationFrame(animate);
  }

  window.Lounge3D = {
    refresh: syncActors
  };

  document.addEventListener('DOMContentLoaded', initLounge3D);
})();
