(function () {
  window.NorthPole = window.NorthPole || {};

  // Three.js r128-compatible capsule builder (no CapsuleGeometry in r128)
  function makeCapsule(radius, length, material, radialSegments = 10) {
    const group = new THREE.Group();
    const cylGeo = new THREE.CylinderGeometry(radius, radius, length, radialSegments);
    const cyl = new THREE.Mesh(cylGeo, material);
    cyl.castShadow = true;
    cyl.receiveShadow = true;
    group.add(cyl);

    const sphereGeo = new THREE.SphereGeometry(radius, radialSegments, 8);
    const top = new THREE.Mesh(sphereGeo, material);
    top.position.y = length / 2;
    top.castShadow = true;
    group.add(top);

    const bottom = new THREE.Mesh(sphereGeo, material);
    bottom.position.y = -length / 2;
    bottom.castShadow = true;
    group.add(bottom);
    return group;
  }

  function makeShadowDisc(radius) {
    const geo = new THREE.CircleGeometry(radius, 20);
    const mat = new THREE.MeshBasicMaterial({
      color: 0x050c1d,
      transparent: true,
      opacity: 0.38,
      depthWrite: false,
    });
    const disc = new THREE.Mesh(geo, mat);
    disc.rotation.x = -Math.PI / 2;
    disc.position.y = 0.03;
    return disc;
  }

  function stdMat(color, roughness = 0.65, metalness = 0.05, emissive = 0x000000, emissiveIntensity = 0) {
    return new THREE.MeshStandardMaterial({
      color,
      roughness,
      metalness,
      emissive,
      emissiveIntensity,
    });
  }

  function addEyes(parent, y, z, spacing = 0.14, size = 0.048, cheekColor = 0xf29cb8) {
    const eyeMat = stdMat(0x111827, 0.25, 0.1);
    const glintMat = new THREE.MeshBasicMaterial({ color: 0xffffff });
    const cheekMat = stdMat(cheekColor, 0.8);

    [-1, 1].forEach((side) => {
      const eye = new THREE.Mesh(new THREE.SphereGeometry(size, 8, 8), eyeMat);
      eye.position.set(side * spacing, y, z);
      parent.add(eye);

      const glint = new THREE.Mesh(new THREE.SphereGeometry(size * 0.35, 6, 6), glintMat);
      glint.position.set(side * spacing + size * 0.22, y + size * 0.28, z + size * 0.85);
      parent.add(glint);

      const cheek = new THREE.Mesh(new THREE.SphereGeometry(size * 1.05, 8, 8), cheekMat);
      cheek.scale.set(1.2, 0.7, 0.5);
      cheek.position.set(side * (spacing + 0.12), y - 0.08, z - 0.03);
      parent.add(cheek);
    });
  }

  function buildSanta() {
    const root = new THREE.Group();
    root.add(makeShadowDisc(0.75));
    const rig = new THREE.Group();
    root.add(rig);

    const redMat = stdMat(0xd62839, 0.68);
    const whiteMat = stdMat(0xf8fafc, 0.85);
    const skinMat = stdMat(0xf8c9a8, 0.6);
    const beltMat = stdMat(0x1f2937, 0.45, 0.15);
    const goldMat = stdMat(0xffd700, 0.3, 0.75, 0xaa7700, 0.2);

    // Legs
    const leftLeg = new THREE.Group();
    leftLeg.position.set(-0.22, 0.62, 0);
    const lLegMesh = makeCapsule(0.14, 0.36, redMat);
    lLegMesh.position.y = -0.18;
    leftLeg.add(lLegMesh);
    const lBoot = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.2, 0.4), beltMat);
    lBoot.position.set(0, -0.48, 0.08);
    lBoot.castShadow = true;
    leftLeg.add(lBoot);
    rig.add(leftLeg);

    const rightLeg = new THREE.Group();
    rightLeg.position.set(0.22, 0.62, 0);
    const rLegMesh = makeCapsule(0.14, 0.36, redMat);
    rLegMesh.position.y = -0.18;
    rightLeg.add(rLegMesh);
    const rBoot = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.2, 0.4), beltMat);
    rBoot.position.set(0, -0.48, 0.08);
    rBoot.castShadow = true;
    rightLeg.add(rBoot);
    rig.add(rightLeg);

    // Belly & coat
    const torso = new THREE.Mesh(new THREE.SphereGeometry(0.56, 16, 14), redMat);
    torso.scale.set(1.02, 1.08, 0.96);
    torso.position.y = 1.05;
    torso.castShadow = true;
    rig.add(torso);

    const skirt = new THREE.Mesh(new THREE.CylinderGeometry(0.52, 0.64, 0.34, 16), redMat);
    skirt.position.y = 0.68;
    skirt.castShadow = true;
    rig.add(skirt);

    const furTrim = new THREE.Mesh(new THREE.TorusGeometry(0.62, 0.09, 10, 20), whiteMat);
    furTrim.rotation.x = Math.PI / 2;
    furTrim.position.y = 0.54;
    furTrim.castShadow = true;
    rig.add(furTrim);

    const belt = new THREE.Mesh(new THREE.TorusGeometry(0.55, 0.06, 8, 20), beltMat);
    belt.rotation.x = Math.PI / 2;
    belt.position.y = 0.95;
    rig.add(belt);

    const buckle = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.18, 0.09), goldMat);
    buckle.position.set(0, 0.95, 0.54);
    rig.add(buckle);

    // Arms
    const leftArm = new THREE.Group();
    leftArm.position.set(-0.56, 1.38, 0);
    const lArmMesh = makeCapsule(0.13, 0.38, redMat);
    lArmMesh.position.y = -0.22;
    lArmMesh.rotation.z = 0.18;
    leftArm.add(lArmMesh);
    const lCuff = new THREE.Mesh(new THREE.TorusGeometry(0.14, 0.045, 8, 12), whiteMat);
    lCuff.rotation.x = Math.PI / 2;
    lCuff.position.set(-0.06, -0.4, 0);
    leftArm.add(lCuff);
    const lMitten = new THREE.Mesh(new THREE.SphereGeometry(0.13, 10, 10), beltMat);
    lMitten.position.set(-0.08, -0.5, 0.02);
    leftArm.add(lMitten);
    rig.add(leftArm);

    const rightArm = new THREE.Group();
    rightArm.position.set(0.56, 1.38, 0);
    const rArmMesh = makeCapsule(0.13, 0.38, redMat);
    rArmMesh.position.y = -0.22;
    rArmMesh.rotation.z = -0.18;
    rightArm.add(rArmMesh);
    const rCuff = new THREE.Mesh(new THREE.TorusGeometry(0.14, 0.045, 8, 12), whiteMat);
    rCuff.rotation.x = Math.PI / 2;
    rCuff.position.set(0.06, -0.4, 0);
    rightArm.add(rCuff);
    const rMitten = new THREE.Mesh(new THREE.SphereGeometry(0.13, 10, 10), beltMat);
    rMitten.position.set(0.08, -0.5, 0.02);
    rightArm.add(rMitten);
    rig.add(rightArm);

    // Head
    const head = new THREE.Group();
    head.position.set(0, 1.78, 0);
    const face = new THREE.Mesh(new THREE.SphereGeometry(0.37, 16, 14), skinMat);
    face.castShadow = true;
    head.add(face);

    const nose = new THREE.Mesh(new THREE.SphereGeometry(0.075, 10, 10), stdMat(0xea8078, 0.5));
    nose.position.set(0, -0.02, 0.36);
    head.add(nose);

    addEyes(head, 0.06, 0.32, 0.13, 0.045);

    // Fluffy beard + mustache
    const beard = new THREE.Mesh(new THREE.SphereGeometry(0.34, 12, 12), whiteMat);
    beard.scale.set(1.05, 1.15, 0.8);
    beard.position.set(0, -0.24, 0.14);
    beard.castShadow = true;
    head.add(beard);

    const beardTip = new THREE.Mesh(new THREE.ConeGeometry(0.24, 0.36, 12), whiteMat);
    beardTip.rotation.x = Math.PI - 0.15;
    beardTip.position.set(0, -0.5, 0.18);
    head.add(beardTip);

    [-1, 1].forEach((side) => {
      const stache = new THREE.Mesh(new THREE.SphereGeometry(0.12, 8, 8), whiteMat);
      stache.scale.set(1.4, 0.7, 0.7);
      stache.position.set(side * 0.12, -0.1, 0.32);
      stache.rotation.z = side * -0.25;
      head.add(stache);
    });

    // Hat
    const hatBrim = new THREE.Mesh(new THREE.TorusGeometry(0.36, 0.085, 10, 18), whiteMat);
    hatBrim.rotation.x = Math.PI / 2;
    hatBrim.position.y = 0.22;
    hatBrim.castShadow = true;
    head.add(hatBrim);

    const hatCone = new THREE.Mesh(new THREE.ConeGeometry(0.34, 0.72, 14), redMat);
    hatCone.position.set(-0.08, 0.56, -0.05);
    hatCone.rotation.z = 0.24;
    hatCone.rotation.x = -0.12;
    hatCone.castShadow = true;
    head.add(hatCone);

    const pom = new THREE.Mesh(new THREE.SphereGeometry(0.1, 10, 10), whiteMat);
    pom.position.set(-0.18, 0.9, -0.12);
    head.add(pom);

    rig.add(head);

    root.userData.rig = { rig, head, leftArm, rightArm, leftLeg, rightLeg, style: "biped" };
    return root;
  }

  function buildReindeer() {
    const root = new THREE.Group();
    root.add(makeShadowDisc(0.88));
    const rig = new THREE.Group();
    root.add(rig);

    const brownMat = stdMat(0x8d5b34, 0.78);
    const creamMat = stdMat(0xe8d3b5, 0.85);
    const hoofMat = stdMat(0x27201b, 0.5);
    const antlerMat = stdMat(0xd9c2a3, 0.72);
    const collarMat = stdMat(0xd62839, 0.55);
    const goldMat = stdMat(0xffd700, 0.25, 0.85, 0xaa7700, 0.3);
    const noseMat = stdMat(0xff2a2a, 0.2, 0.1, 0xff2222, 1.4);

    // Body
    const body = makeCapsule(0.38, 0.82, brownMat, 14);
    body.rotation.x = Math.PI / 2;
    body.position.set(0, 0.95, 0);
    rig.add(body);

    const belly = new THREE.Mesh(new THREE.SphereGeometry(0.32, 12, 10), creamMat);
    belly.scale.set(0.85, 0.7, 1.35);
    belly.position.set(0, 0.84, 0.04);
    rig.add(belly);

    // Cute tail
    const tail = new THREE.Mesh(new THREE.SphereGeometry(0.14, 10, 10), creamMat);
    tail.position.set(0, 1.08, -0.68);
    rig.add(tail);

    // 4 articulated legs
    const makeLeg = (x, z) => {
      const leg = new THREE.Group();
      leg.position.set(x, 0.78, z);
      const shaft = makeCapsule(0.095, 0.56, brownMat, 10);
      shaft.position.y = -0.3;
      leg.add(shaft);
      const hoof = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.115, 0.14, 10), hoofMat);
      hoof.position.y = -0.68;
      hoof.castShadow = true;
      leg.add(hoof);
      return leg;
    };

    const frontLeft = makeLeg(-0.22, 0.42);
    const frontRight = makeLeg(0.22, 0.42);
    const backLeft = makeLeg(-0.22, -0.4);
    const backRight = makeLeg(0.22, -0.4);
    rig.add(frontLeft, frontRight, backLeft, backRight);

    // Neck & collar
    const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.28, 0.65, 12), brownMat);
    neck.position.set(0, 1.35, 0.56);
    neck.rotation.x = 0.28;
    neck.castShadow = true;
    rig.add(neck);

    const collar = new THREE.Mesh(new THREE.TorusGeometry(0.25, 0.06, 8, 16), collarMat);
    collar.rotation.x = Math.PI / 2 + 0.28;
    collar.position.set(0, 1.24, 0.53);
    rig.add(collar);

    const bell = new THREE.Mesh(new THREE.SphereGeometry(0.085, 10, 10), goldMat);
    bell.position.set(0, 1.12, 0.76);
    rig.add(bell);

    // Head
    const head = new THREE.Group();
    head.position.set(0, 1.66, 0.72);
    const skull = new THREE.Mesh(new THREE.SphereGeometry(0.29, 14, 12), brownMat);
    skull.scale.set(0.95, 0.92, 1.15);
    skull.castShadow = true;
    head.add(skull);

    const snout = new THREE.Mesh(new THREE.SphereGeometry(0.18, 12, 10), creamMat);
    snout.scale.set(0.95, 0.8, 1.15);
    snout.position.set(0, -0.05, 0.3);
    head.add(snout);

    const redNose = new THREE.Mesh(new THREE.SphereGeometry(0.095, 12, 12), noseMat);
    redNose.position.set(0, -0.02, 0.49);
    head.add(redNose);

    const noseGlow = new THREE.PointLight(0xff3333, 0.75, 5.5);
    noseGlow.position.set(0, 0.0, 0.62);
    head.add(noseGlow);

    addEyes(head, 0.07, 0.24, 0.14, 0.044);

    // Ears
    [-1, 1].forEach((side) => {
      const ear = new THREE.Mesh(new THREE.ConeGeometry(0.085, 0.26, 8), brownMat);
      ear.position.set(side * 0.26, 0.16, -0.02);
      ear.rotation.z = side * -1.05;
      head.add(ear);
    });

    // Antlers
    [-1, 1].forEach((side) => {
      const antler = new THREE.Group();
      antler.position.set(side * 0.16, 0.24, -0.04);
      antler.rotation.z = side * -0.28;
      antler.rotation.x = -0.15;

      const main = makeCapsule(0.032, 0.56, antlerMat, 8);
      main.position.y = 0.28;
      antler.add(main);

      const branch1 = makeCapsule(0.024, 0.28, antlerMat, 6);
      branch1.position.set(side * 0.09, 0.3, 0.08);
      branch1.rotation.z = side * -0.7;
      branch1.rotation.x = 0.35;
      antler.add(branch1);

      const branch2 = makeCapsule(0.022, 0.24, antlerMat, 6);
      branch2.position.set(side * 0.1, 0.5, -0.04);
      branch2.rotation.z = side * -0.8;
      antler.add(branch2);

      head.add(antler);
    });

    rig.add(head);

    root.userData.rig = {
      rig,
      head,
      frontLeft,
      frontRight,
      backLeft,
      backRight,
      tail,
      style: "quadruped",
    };
    return root;
  }

  function buildPenguin() {
    const root = new THREE.Group();
    root.add(makeShadowDisc(0.66));
    const rig = new THREE.Group();
    root.add(rig);

    const navyMat = stdMat(0x1b263b, 0.6);
    const whiteMat = stdMat(0xf8fafc, 0.8);
    const orangeMat = stdMat(0xf97316, 0.55);
    const redMat = stdMat(0xe63946, 0.72);
    const greenMat = stdMat(0x2a9d8f, 0.72);

    // Webbed feet
    const leftLeg = new THREE.Group();
    leftLeg.position.set(-0.22, 0.16, 0.08);
    const lFoot = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.09, 0.34), orangeMat);
    lFoot.position.set(0, -0.08, 0.08);
    lFoot.castShadow = true;
    leftLeg.add(lFoot);
    rig.add(leftLeg);

    const rightLeg = new THREE.Group();
    rightLeg.position.set(0.22, 0.16, 0.08);
    const rFoot = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.09, 0.34), orangeMat);
    rFoot.position.set(0, -0.08, 0.08);
    rFoot.castShadow = true;
    rightLeg.add(rFoot);
    rig.add(rightLeg);

    // Plump oval body
    const body = new THREE.Mesh(new THREE.SphereGeometry(0.54, 16, 14), navyMat);
    body.scale.set(0.95, 1.24, 0.88);
    body.position.y = 0.76;
    body.castShadow = true;
    rig.add(body);

    const belly = new THREE.Mesh(new THREE.SphereGeometry(0.43, 14, 12), whiteMat);
    belly.scale.set(0.88, 1.18, 0.62);
    belly.position.set(0, 0.72, 0.25);
    rig.add(belly);

    // Flippers
    const leftArm = new THREE.Group();
    leftArm.position.set(-0.48, 0.96, 0);
    const lFlipper = new THREE.Mesh(new THREE.SphereGeometry(0.16, 10, 10), navyMat);
    lFlipper.scale.set(0.45, 1.9, 0.85);
    lFlipper.position.set(-0.08, -0.22, 0);
    lFlipper.rotation.z = 0.28;
    lFlipper.castShadow = true;
    leftArm.add(lFlipper);
    rig.add(leftArm);

    const rightArm = new THREE.Group();
    rightArm.position.set(0.48, 0.96, 0);
    const rFlipper = new THREE.Mesh(new THREE.SphereGeometry(0.16, 10, 10), navyMat);
    rFlipper.scale.set(0.45, 1.9, 0.85);
    rFlipper.position.set(0.08, -0.22, 0);
    rFlipper.rotation.z = -0.28;
    rFlipper.castShadow = true;
    rightArm.add(rFlipper);
    rig.add(rightArm);

    // Scarf
    const scarfRing = new THREE.Mesh(new THREE.TorusGeometry(0.37, 0.08, 10, 18), redMat);
    scarfRing.rotation.x = Math.PI / 2;
    scarfRing.position.y = 1.24;
    rig.add(scarfRing);

    const scarfTail = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.42, 0.06), greenMat);
    scarfTail.position.set(0.24, 1.02, 0.34);
    scarfTail.rotation.z = -0.22;
    scarfTail.rotation.x = -0.15;
    rig.add(scarfTail);

    // Head
    const head = new THREE.Group();
    head.position.set(0, 1.48, 0);
    const skull = new THREE.Mesh(new THREE.SphereGeometry(0.37, 16, 14), navyMat);
    skull.castShadow = true;
    head.add(skull);

    const facePatch = new THREE.Mesh(new THREE.SphereGeometry(0.28, 12, 12), whiteMat);
    facePatch.scale.set(1.0, 0.86, 0.6);
    facePatch.position.set(0, -0.02, 0.22);
    head.add(facePatch);

    const beak = new THREE.Mesh(new THREE.ConeGeometry(0.11, 0.24, 10), orangeMat);
    beak.rotation.x = Math.PI / 2;
    beak.position.set(0, -0.04, 0.42);
    head.add(beak);

    addEyes(head, 0.06, 0.31, 0.13, 0.045);

    // Cozy beanie
    const beanie = new THREE.Mesh(new THREE.SphereGeometry(0.35, 14, 10, 0, Math.PI * 2, 0, Math.PI * 0.55), redMat);
    beanie.position.y = 0.08;
    beanie.castShadow = true;
    head.add(beanie);

    const beanieTrim = new THREE.Mesh(new THREE.TorusGeometry(0.34, 0.075, 8, 16), whiteMat);
    beanieTrim.rotation.x = Math.PI / 2;
    beanieTrim.position.y = 0.18;
    head.add(beanieTrim);

    const pom = new THREE.Mesh(new THREE.SphereGeometry(0.11, 10, 10), whiteMat);
    pom.position.set(0, 0.47, 0);
    head.add(pom);

    rig.add(head);

    root.userData.rig = { rig, head, leftArm, rightArm, leftLeg, rightLeg, style: "penguin" };
    return root;
  }

  function buildElf() {
    const root = new THREE.Group();
    root.add(makeShadowDisc(0.66));
    const rig = new THREE.Group();
    root.add(rig);

    const greenMat = stdMat(0x1f8a70, 0.65);
    const brightRedMat = stdMat(0xe63946, 0.65);
    const whiteMat = stdMat(0xf8fafc, 0.85);
    const skinMat = stdMat(0xf8c9a8, 0.6);
    const goldMat = stdMat(0xffd700, 0.3, 0.8, 0xaa7700, 0.25);
    const bootMat = stdMat(0x2d6a4f, 0.55);

    // Striped legs
    const makeElfLeg = (x) => {
      const leg = new THREE.Group();
      leg.position.set(x, 0.62, 0);
      const upper = new THREE.Mesh(new THREE.CylinderGeometry(0.105, 0.1, 0.2, 10), brightRedMat);
      upper.position.y = -0.1;
      upper.castShadow = true;
      leg.add(upper);

      const mid = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.095, 0.18, 10), whiteMat);
      mid.position.y = -0.28;
      mid.castShadow = true;
      leg.add(mid);

      const lower = new THREE.Mesh(new THREE.CylinderGeometry(0.095, 0.09, 0.16, 10), brightRedMat);
      lower.position.y = -0.44;
      lower.castShadow = true;
      leg.add(lower);

      const shoe = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.15, 0.32), bootMat);
      shoe.position.set(0, -0.54, 0.06);
      shoe.castShadow = true;
      leg.add(shoe);

      const curl = new THREE.Mesh(new THREE.ConeGeometry(0.075, 0.2, 8), bootMat);
      curl.rotation.x = 0.65;
      curl.position.set(0, -0.48, 0.24);
      leg.add(curl);
      return leg;
    };

    const leftLeg = makeElfLeg(-0.18);
    const rightLeg = makeElfLeg(0.18);
    rig.add(leftLeg, rightLeg);

    // Tunic
    const tunic = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.44, 0.78, 12), greenMat);
    tunic.position.y = 0.98;
    tunic.castShadow = true;
    rig.add(tunic);

    const collar = new THREE.Mesh(new THREE.ConeGeometry(0.4, 0.22, 8), brightRedMat);
    collar.rotation.x = Math.PI;
    collar.position.y = 1.29;
    rig.add(collar);

    const belt = new THREE.Mesh(new THREE.TorusGeometry(0.35, 0.045, 8, 16), stdMat(0x1f2937, 0.5));
    belt.rotation.x = Math.PI / 2;
    belt.position.y = 0.88;
    rig.add(belt);

    const buckle = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.13, 0.07), goldMat);
    buckle.position.set(0, 0.88, 0.35);
    rig.add(buckle);

    [1.14, 1.0].forEach((yPos) => {
      const btn = new THREE.Mesh(new THREE.SphereGeometry(0.045, 8, 8), goldMat);
      btn.position.set(0, yPos, 0.31);
      rig.add(btn);
    });

    // Arms
    const leftArm = new THREE.Group();
    leftArm.position.set(-0.34, 1.28, 0);
    const lArmMesh = makeCapsule(0.095, 0.34, greenMat, 8);
    lArmMesh.position.y = -0.2;
    lArmMesh.rotation.z = 0.22;
    leftArm.add(lArmMesh);
    const lHand = new THREE.Mesh(new THREE.SphereGeometry(0.09, 8, 8), skinMat);
    lHand.position.set(-0.08, -0.4, 0);
    leftArm.add(lHand);
    rig.add(leftArm);

    const rightArm = new THREE.Group();
    rightArm.position.set(0.34, 1.28, 0);
    const rArmMesh = makeCapsule(0.095, 0.34, greenMat, 8);
    rArmMesh.position.y = -0.2;
    rArmMesh.rotation.z = -0.22;
    rightArm.add(rArmMesh);
    const rHand = new THREE.Mesh(new THREE.SphereGeometry(0.09, 8, 8), skinMat);
    rHand.position.set(0.08, -0.4, 0);
    rightArm.add(rHand);
    rig.add(rightArm);

    // Head
    const head = new THREE.Group();
    head.position.set(0, 1.66, 0);
    const face = new THREE.Mesh(new THREE.SphereGeometry(0.33, 16, 14), skinMat);
    face.castShadow = true;
    head.add(face);

    const nose = new THREE.Mesh(new THREE.SphereGeometry(0.06, 8, 8), stdMat(0xf09286, 0.55));
    nose.position.set(0, -0.02, 0.32);
    head.add(nose);

    addEyes(head, 0.05, 0.29, 0.12, 0.042);

    // Pointed ears
    [-1, 1].forEach((side) => {
      const ear = new THREE.Mesh(new THREE.ConeGeometry(0.075, 0.24, 8), skinMat);
      ear.position.set(side * 0.36, 0.03, -0.02);
      ear.rotation.z = side * -1.35;
      head.add(ear);
    });

    // Tall crooked elf hat
    const brim = new THREE.Mesh(new THREE.TorusGeometry(0.32, 0.07, 8, 16), brightRedMat);
    brim.rotation.x = Math.PI / 2;
    brim.position.y = 0.2;
    head.add(brim);

    const hat = new THREE.Mesh(new THREE.ConeGeometry(0.3, 0.78, 12), greenMat);
    hat.position.set(0.07, 0.56, -0.05);
    hat.rotation.z = -0.22;
    hat.castShadow = true;
    head.add(hat);

    const bell = new THREE.Mesh(new THREE.SphereGeometry(0.085, 10, 10), goldMat);
    bell.position.set(0.18, 0.94, -0.08);
    head.add(bell);

    rig.add(head);

    root.userData.rig = { rig, head, leftArm, rightArm, leftLeg, rightLeg, style: "biped" };
    return root;
  }

  function createCharacter(type) {
    let model;
    switch (type) {
      case "reindeer":
        model = buildReindeer();
        break;
      case "penguin":
        model = buildPenguin();
        break;
      case "elf":
        model = buildElf();
        break;
      case "santa":
      default:
        model = buildSanta();
        break;
    }

    model.animate = function (_dt, elapsed, isMoving, joyTimer) {
      const r = model.userData.rig;
      if (!r) return;

      const moveFreq = r.style === "quadruped" ? 11.5 : r.style === "penguin" ? 9.5 : 8.5;
      const stride = isMoving ? 1 : 0;

      if (r.style === "quadruped") {
        const swing = isMoving ? Math.sin(elapsed * moveFreq) * 0.52 : 0;
        r.frontLeft.rotation.x = swing;
        r.backRight.rotation.x = swing;
        r.frontRight.rotation.x = -swing;
        r.backLeft.rotation.x = -swing;
        r.rig.position.y = isMoving ? Math.abs(Math.sin(elapsed * moveFreq)) * 0.14 : Math.sin(elapsed * 2.2) * 0.03;
        r.head.rotation.x = isMoving ? Math.sin(elapsed * moveFreq * 0.5) * 0.08 : Math.sin(elapsed * 1.8) * 0.05;
        r.tail.rotation.z = Math.sin(elapsed * (isMoving ? 12 : 4)) * 0.35;
      } else if (r.style === "penguin") {
        r.rig.rotation.z = isMoving ? Math.sin(elapsed * moveFreq) * 0.16 : Math.sin(elapsed * 2.0) * 0.02;
        r.rig.position.y = isMoving ? Math.abs(Math.sin(elapsed * moveFreq)) * 0.11 : Math.sin(elapsed * 2.4) * 0.025;
        r.leftLeg.rotation.x = isMoving ? Math.sin(elapsed * moveFreq) * 0.45 : 0;
        r.rightLeg.rotation.x = isMoving ? -Math.sin(elapsed * moveFreq) * 0.45 : 0;
        r.leftArm.rotation.z = isMoving ? 0.4 + Math.sin(elapsed * moveFreq * 1.4) * 0.28 : 0.1 + Math.sin(elapsed * 2.5) * 0.05;
        r.rightArm.rotation.z = isMoving ? -0.4 - Math.sin(elapsed * moveFreq * 1.4) * 0.28 : -0.1 - Math.sin(elapsed * 2.5) * 0.05;
        r.head.rotation.y = isMoving ? Math.sin(elapsed * moveFreq * 0.5) * 0.08 : Math.sin(elapsed * 1.4) * 0.1;
      } else {
        const swing = isMoving ? Math.sin(elapsed * moveFreq) * 0.58 : 0;
        r.leftLeg.rotation.x = swing;
        r.rightLeg.rotation.x = -swing;
        r.leftArm.rotation.x = -swing * 0.8;
        r.rightArm.rotation.x = swing * 0.8;
        r.leftArm.rotation.z = stride ? 0.08 : 0.06 + Math.sin(elapsed * 2.0) * 0.03;
        r.rightArm.rotation.z = stride ? -0.08 : -0.06 - Math.sin(elapsed * 2.0) * 0.03;
        r.rig.position.y = isMoving ? Math.abs(Math.sin(elapsed * moveFreq)) * 0.14 : Math.sin(elapsed * 2.2) * 0.025;
        r.rig.rotation.z = isMoving ? Math.sin(elapsed * moveFreq) * 0.04 : 0;
        r.head.rotation.y = Math.sin(elapsed * 1.3) * 0.06;
      }

      if (joyTimer > 0) {
        const p = Math.min(1, joyTimer / 1.1);
        const hop = Math.abs(Math.sin(p * Math.PI * 2.0)) * 0.72 * p;
        r.rig.position.y += hop;
        r.rig.rotation.y = (1 - p) * Math.PI * 2;
        if (r.leftArm && r.rightArm) {
          r.leftArm.rotation.z = 0.85 * p + 0.15;
          r.rightArm.rotation.z = -0.85 * p - 0.15;
        }
      } else {
        r.rig.rotation.y = 0;
      }
    };

    return model;
  }

  window.NorthPole.createCharacter = createCharacter;
})();
