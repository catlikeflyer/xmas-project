(function () {
  window.NorthPole = window.NorthPole || {};

  function stdMat(color, roughness = 0.72, metalness = 0.05, emissive = 0x000000, emissiveIntensity = 0) {
    return new THREE.MeshStandardMaterial({
      color,
      roughness,
      metalness,
      emissive,
      emissiveIntensity,
    });
  }

  function makeSnowflakeTexture() {
    const canvas = document.createElement("canvas");
    canvas.width = 64;
    canvas.height = 64;
    const ctx = canvas.getContext("2d");
    const grad = ctx.createRadialGradient(32, 32, 2, 32, 32, 30);
    grad.addColorStop(0, "rgba(255,255,255,1)");
    grad.addColorStop(0.45, "rgba(230,245,255,0.85)");
    grad.addColorStop(1, "rgba(200,225,255,0)");
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 64, 64);
    const tex = new THREE.CanvasTexture(canvas);
    return tex;
  }

  function addSnowCap(group, radius, height, y, scaleX = 1, scaleZ = 1) {
    const snowMat = stdMat(0xeff6ff, 0.88, 0.02);
    const cap = new THREE.Mesh(new THREE.SphereGeometry(radius, 12, 8, 0, Math.PI * 2, 0, Math.PI * 0.52), snowMat);
    cap.scale.set(scaleX, height / radius, scaleZ);
    cap.position.y = y;
    cap.receiveShadow = true;
    group.add(cap);
    return cap;
  }

  function buildPineTree(scale = 1, withLights = false) {
    const tree = new THREE.Group();
    const trunkMat = stdMat(0x5c3d2e, 0.9);
    const greenMat = stdMat(0x164e3b, 0.82);
    const snowMat = stdMat(0xeaf4ff, 0.88);

    const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.2 * scale, 0.28 * scale, 1.2 * scale, 8), trunkMat);
    trunk.position.y = 0.6 * scale;
    trunk.castShadow = true;
    tree.add(trunk);

    const layers = [
      { r: 1.45, h: 2.0, y: 1.85 },
      { r: 1.15, h: 1.8, y: 2.95 },
      { r: 0.82, h: 1.6, y: 3.95 },
    ];
    layers.forEach((l) => {
      const cone = new THREE.Mesh(new THREE.ConeGeometry(l.r * scale, l.h * scale, 9), greenMat);
      cone.position.y = l.y * scale;
      cone.castShadow = true;
      cone.receiveShadow = true;
      tree.add(cone);

      const cap = new THREE.Mesh(new THREE.ConeGeometry(l.r * 0.78 * scale, l.h * 0.38 * scale, 9), snowMat);
      cap.position.y = (l.y + l.h * 0.32) * scale;
      tree.add(cap);
    });

    if (withLights) {
      const palette = [0xffd700, 0xff6b6b, 0x38bdf8, 0x2ef2b8];
      for (let i = 0; i < 6; i += 1) {
        const angle = (i / 6) * Math.PI * 2;
        const b = new THREE.Mesh(
          new THREE.SphereGeometry(0.08 * scale, 6, 6),
          new THREE.MeshBasicMaterial({ color: palette[i % palette.length] })
        );
        const tier = i % 2 === 0 ? 1.8 : 2.9;
        const rad = i % 2 === 0 ? 1.1 * scale : 0.82 * scale;
        b.position.set(Math.cos(angle) * rad, tier * scale, Math.sin(angle) * rad);
        tree.add(b);
      }
    }
    return tree;
  }

  function buildStreetLamp() {
    const g = new THREE.Group();
    const poleMat = stdMat(0x1f2937, 0.45, 0.6);
    const goldMat = stdMat(0xd4a017, 0.35, 0.7);
    const glowMat = new THREE.MeshBasicMaterial({ color: 0xffeba8 });

    const base = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.28, 0.35, 8), poleMat);
    base.position.y = 0.175;
    base.castShadow = true;
    g.add(base);

    const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.075, 0.1, 3.2, 8), poleMat);
    pole.position.y = 1.9;
    pole.castShadow = true;
    g.add(pole);

    const arm = new THREE.Mesh(new THREE.BoxGeometry(0.6, 0.08, 0.08), poleMat);
    arm.position.set(0.25, 3.35, 0);
    g.add(arm);

    const cap = new THREE.Mesh(new THREE.ConeGeometry(0.24, 0.22, 6), goldMat);
    cap.position.set(0.45, 3.55, 0);
    g.add(cap);

    const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.18, 10, 10), glowMat);
    bulb.position.set(0.45, 3.28, 0);
    g.add(bulb);

    const wreath = new THREE.Mesh(new THREE.TorusGeometry(0.16, 0.045, 6, 12), stdMat(0x1b6b45, 0.75));
    wreath.position.set(0, 2.7, 0.1);
    g.add(wreath);

    return g;
  }

  function buildCandyCane(scale = 1) {
    const g = new THREE.Group();
    const redMat = stdMat(0xd62839, 0.4);
    const whiteMat = stdMat(0xf8fafc, 0.5);

    const segs = 7;
    for (let i = 0; i < segs; i += 1) {
      const seg = new THREE.Mesh(
        new THREE.CylinderGeometry(0.09 * scale, 0.09 * scale, 0.24 * scale, 8),
        i % 2 === 0 ? redMat : whiteMat
      );
      seg.position.y = (0.12 + i * 0.24) * scale;
      seg.castShadow = true;
      g.add(seg);
    }
    const crook = new THREE.Mesh(new THREE.TorusGeometry(0.22 * scale, 0.09 * scale, 8, 12, Math.PI), redMat);
    crook.position.set(0.22 * scale, segs * 0.24 * scale, 0);
    g.add(crook);
    return g;
  }

  function buildGiftBox(w, h, d, boxColor, ribbonColor) {
    const g = new THREE.Group();
    const box = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), stdMat(boxColor, 0.55));
    box.position.y = h / 2;
    box.castShadow = true;
    box.receiveShadow = true;
    g.add(box);

    const rMat = stdMat(ribbonColor, 0.35, 0.45);
    const r1 = new THREE.Mesh(new THREE.BoxGeometry(w + 0.04, h + 0.04, d * 0.18), rMat);
    r1.position.y = h / 2;
    g.add(r1);
    const r2 = new THREE.Mesh(new THREE.BoxGeometry(w * 0.18, h + 0.04, d + 0.04), rMat);
    r2.position.y = h / 2;
    g.add(r2);

    const bow = new THREE.Mesh(new THREE.SphereGeometry(Math.min(w, d) * 0.16, 8, 8), rMat);
    bow.scale.set(1.4, 0.7, 1.0);
    bow.position.y = h + 0.05;
    g.add(bow);
    return g;
  }

  function buildGlowingWindow(w, h, frameColor = 0x5c3a21) {
    const g = new THREE.Group();
    const pane = new THREE.Mesh(
      new THREE.PlaneGeometry(w, h),
      new THREE.MeshBasicMaterial({ color: 0xffd27a })
    );
    g.add(pane);

    const fMat = stdMat(frameColor, 0.7);
    const hBar = new THREE.Mesh(new THREE.BoxGeometry(w + 0.08, 0.07, 0.08), fMat);
    g.add(hBar);
    const vBar = new THREE.Mesh(new THREE.BoxGeometry(0.07, h + 0.08, 0.08), fMat);
    g.add(vBar);
    const sill = new THREE.Mesh(new THREE.BoxGeometry(w + 0.22, 0.1, 0.18), stdMat(0xeef6ff, 0.85));
    sill.position.set(0, -h / 2 - 0.04, 0.06);
    g.add(sill);
    return g;
  }

  function buildBackgroundCottage(wallColor, roofColor) {
    const g = new THREE.Group();
    const body = new THREE.Mesh(new THREE.BoxGeometry(4.4, 3.0, 3.8), stdMat(wallColor, 0.8));
    body.position.y = 1.5;
    body.castShadow = true;
    body.receiveShadow = true;
    g.add(body);

    const roof = new THREE.Mesh(new THREE.ConeGeometry(3.7, 2.5, 4), stdMat(roofColor, 0.75));
    roof.rotation.y = Math.PI / 4;
    roof.position.y = 4.15;
    roof.castShadow = true;
    g.add(roof);

    const snowRoof = new THREE.Mesh(new THREE.ConeGeometry(3.2, 1.1, 4), stdMat(0xeef6ff, 0.9));
    snowRoof.rotation.y = Math.PI / 4;
    snowRoof.position.y = 4.92;
    g.add(snowRoof);

    [-1.1, 1.1].forEach((x) => {
      const win = buildGlowingWindow(0.8, 0.85);
      win.position.set(x, 1.65, 1.92);
      g.add(win);
    });

    const door = new THREE.Mesh(new THREE.BoxGeometry(0.85, 1.45, 0.12), stdMat(0x5b3421, 0.8));
    door.position.set(0, 0.72, 1.91);
    g.add(door);

    const chimney = new THREE.Mesh(new THREE.BoxGeometry(0.65, 1.7, 0.65), stdMat(0x64748b, 0.85));
    chimney.position.set(1.3, 4.4, -0.5);
    g.add(chimney);
    return g;
  }

  function buildAurora(scene) {
    const uniforms = {
      uTime: { value: 0 },
      uIntensity: { value: 1.0 },
    };

    const vertexShader = `
      varying vec2 vUv;
      uniform float uTime;
      void main() {
        vUv = uv;
        vec3 pos = position;
        float wave = sin(uv.x * 8.0 + uTime * 0.45) * 2.2 + cos(uv.x * 13.0 - uTime * 0.3) * 1.1;
        pos.z += wave;
        pos.y += sin(uv.x * 6.0 + uTime * 0.35) * 1.4;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(pos, 1.0);
      }
    `;

    const fragmentShader = `
      varying vec2 vUv;
      uniform float uTime;
      uniform float uIntensity;
      void main() {
        float edgeX = smoothstep(0.0, 0.18, vUv.x) * smoothstep(1.0, 0.82, vUv.x);
        float edgeY = smoothstep(0.0, 0.25, vUv.y) * smoothstep(1.0, 0.28, vUv.y);
        float curtains = 0.55 + 0.45 * sin(vUv.x * 32.0 + uTime * 0.7 + sin(vUv.x * 10.0 - uTime * 0.4) * 2.5);
        float shimmer = 0.7 + 0.3 * sin(vUv.x * 65.0 - uTime * 1.3);
        vec3 green = vec3(0.14, 0.96, 0.68);
        vec3 cyan = vec3(0.18, 0.76, 1.0);
        vec3 violet = vec3(0.62, 0.32, 0.98);
        vec3 col = mix(green, cyan, smoothstep(0.15, 0.65, vUv.y));
        col = mix(col, violet, smoothstep(0.55, 0.98, vUv.y));
        float alpha = edgeX * edgeY * curtains * shimmer * 0.48 * uIntensity;
        gl_FragColor = vec4(col, clamp(alpha, 0.0, 0.82));
      }
    `;

    const mat = new THREE.ShaderMaterial({
      uniforms,
      vertexShader,
      fragmentShader,
      transparent: true,
      depthWrite: false,
      side: THREE.DoubleSide,
      blending: THREE.AdditiveBlending,
    });

    const configs = [
      { w: 96, h: 16, x: 0, y: 24, z: -38, ry: 0, rx: 0.12 },
      { w: 88, h: 14, x: -16, y: 27, z: -32, ry: 0.42, rx: 0.16 },
      { w: 88, h: 14, x: 18, y: 26, z: -34, ry: -0.38, rx: 0.14 },
    ];

    configs.forEach((c) => {
      const geo = new THREE.PlaneGeometry(c.w, c.h, 48, 8);
      const mesh = new THREE.Mesh(geo, mat);
      mesh.position.set(c.x, c.y, c.z);
      mesh.rotation.set(c.rx, c.ry, 0);
      scene.add(mesh);
    });

    return uniforms;
  }

  function buildLandmarkModel(def) {
    const group = new THREE.Group();
    const anim = {};

    if (def.id === "tree") {
      const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.58, 1.8, 10), stdMat(0x5a3825, 0.9));
      trunk.position.y = 0.9;
      trunk.castShadow = true;
      group.add(trunk);

      const foliageMat = stdMat(0x145a3d, 0.78);
      const tiers = [
        { r: 2.9, h: 2.8, y: 2.6 },
        { r: 2.35, h: 2.6, y: 4.35 },
        { r: 1.75, h: 2.4, y: 6.0 },
        { r: 1.15, h: 2.1, y: 7.45 },
      ];
      tiers.forEach((t) => {
        const cone = new THREE.Mesh(new THREE.ConeGeometry(t.r, t.h, 14), foliageMat);
        cone.position.y = t.y;
        cone.castShadow = true;
        cone.receiveShadow = true;
        group.add(cone);

        const trim = new THREE.Mesh(new THREE.TorusGeometry(t.r * 0.76, 0.09, 6, 18), stdMat(0xf0f8ff, 0.9));
        trim.rotation.x = Math.PI / 2;
        trim.position.y = t.y - t.h * 0.25;
        group.add(trim);
      });

      const star = new THREE.Mesh(
        new THREE.OctahedronGeometry(0.55, 0),
        stdMat(0xffdf40, 0.2, 0.7, 0xffc800, 1.2)
      );
      star.position.y = 8.95;
      group.add(star);
      anim.star = star;

      const ornamentColors = [0xff4d6d, 0xffd700, 0x38bdf8, 0x2ef2b8, 0xc084fc];
      anim.bulbs = [];
      for (let i = 0; i < 28; i += 1) {
        const t = i / 28;
        const angle = t * Math.PI * 10;
        const y = 1.9 + t * 5.6;
        const r = 2.6 * (1 - t * 0.72) + 0.1;
        const color = ornamentColors[i % ornamentColors.length];
        const bMat = new THREE.MeshStandardMaterial({
          color,
          emissive: color,
          emissiveIntensity: 0.7,
          roughness: 0.25,
        });
        const orb = new THREE.Mesh(new THREE.SphereGeometry(0.14, 8, 8), bMat);
        orb.position.set(Math.cos(angle) * r, y, Math.sin(angle) * r);
        group.add(orb);
        anim.bulbs.push(orb);
      }

      const gifts = [
        { x: 1.5, z: 1.2, w: 0.9, h: 0.75, d: 0.9, c: 0xd62839, r: 0xffd700 },
        { x: -1.4, z: 1.3, w: 1.0, h: 0.65, d: 0.8, c: 0x2a9d8f, r: 0xf8fafc },
        { x: 0.3, z: 1.95, w: 0.75, h: 0.95, d: 0.75, c: 0x3b82f6, r: 0xffd700 },
        { x: -1.65, z: -0.9, w: 0.85, h: 0.7, d: 0.85, c: 0x9333ea, r: 0xfde047 },
        { x: 1.7, z: -0.8, w: 0.95, h: 0.65, d: 0.85, c: 0xf59e0b, r: 0xd62839 },
      ];
      gifts.forEach((gf) => {
        const box = buildGiftBox(gf.w, gf.h, gf.d, gf.c, gf.r);
        box.position.set(gf.x, 0, gf.z);
        box.rotation.y = gf.x * 0.4;
        group.add(box);
      });
    } else if (def.id === "workshop") {
      const foundation = new THREE.Mesh(new THREE.BoxGeometry(7.2, 0.35, 5.4), stdMat(0x64748b, 0.9));
      foundation.position.y = 0.175;
      foundation.receiveShadow = true;
      group.add(foundation);

      const walls = new THREE.Mesh(new THREE.BoxGeometry(6.6, 3.6, 4.8), stdMat(0xb52b3b, 0.72));
      walls.position.y = 2.0;
      walls.castShadow = true;
      walls.receiveShadow = true;
      group.add(walls);

      // Timber trim corners
      const woodMat = stdMat(0x5c3823, 0.82);
      [-3.3, 3.3].forEach((x) => {
        [-2.4, 2.4].forEach((z) => {
          const post = new THREE.Mesh(new THREE.BoxGeometry(0.28, 3.7, 0.28), woodMat);
          post.position.set(x, 2.0, z);
          group.add(post);
        });
      });

      // Roof
      const roof = new THREE.Mesh(new THREE.ConeGeometry(5.6, 2.8, 4), stdMat(0x1e3a34, 0.75));
      roof.rotation.y = Math.PI / 4;
      roof.scale.set(1.18, 1.0, 0.92);
      roof.position.y = 5.1;
      roof.castShadow = true;
      group.add(roof);

      const roofSnow = new THREE.Mesh(new THREE.ConeGeometry(4.9, 1.25, 4), stdMat(0xeff6ff, 0.9));
      roofSnow.rotation.y = Math.PI / 4;
      roofSnow.scale.set(1.15, 1.0, 0.9);
      roofSnow.position.y = 5.95;
      group.add(roofSnow);

      // Glowing windows
      [-2.0, 2.0].forEach((x) => {
        const w = buildGlowingWindow(1.15, 1.05);
        w.position.set(x, 2.2, 2.43);
        group.add(w);
      });

      // Front door & wreath
      const door = new THREE.Mesh(new THREE.BoxGeometry(1.3, 2.25, 0.16), woodMat);
      door.position.set(0, 1.25, 2.42);
      group.add(door);

      const wreath = new THREE.Mesh(new THREE.TorusGeometry(0.32, 0.08, 8, 14), stdMat(0x1f7a4e, 0.78));
      wreath.position.set(0, 1.65, 2.54);
      group.add(wreath);

      const bow = new THREE.Mesh(new THREE.SphereGeometry(0.09, 8, 8), stdMat(0xff4d6d, 0.5));
      bow.position.set(0, 1.97, 2.57);
      group.add(bow);

      // Porch candy cane pillars
      [-1.05, 1.05].forEach((x) => {
        const pillar = buildCandyCane(0.95);
        pillar.position.set(x, 0.35, 3.05);
        group.add(pillar);
      });

      // Signboard
      const sign = new THREE.Mesh(new THREE.BoxGeometry(2.6, 0.55, 0.14), stdMat(0xffd700, 0.35, 0.5));
      sign.position.set(0, 3.35, 2.55);
      group.add(sign);

      // Chimney with rising smoke puffs
      const chimney = new THREE.Mesh(new THREE.BoxGeometry(0.95, 2.3, 0.95), stdMat(0x64748b, 0.85));
      chimney.position.set(1.9, 5.2, -0.8);
      chimney.castShadow = true;
      group.add(chimney);

      anim.smoke = [];
      for (let i = 0; i < 6; i += 1) {
        const puff = new THREE.Mesh(
          new THREE.SphereGeometry(0.28, 8, 8),
          new THREE.MeshBasicMaterial({ color: 0xe2e8f0, transparent: true, opacity: 0.45 })
        );
        puff.position.set(1.9, 6.4 + i * 0.55, -0.8);
        puff.userData.phase = i / 6;
        group.add(puff);
        anim.smoke.push(puff);
      }
    } else if (def.id === "signpost") {
      const base = new THREE.Mesh(new THREE.CylinderGeometry(0.7, 0.85, 0.3, 12), stdMat(0xeff6ff, 0.9));
      base.position.y = 0.15;
      group.add(base);

      const postGroup = new THREE.Group();
      group.add(postGroup);
      anim.spinGroup = postGroup;

      const poleMat1 = stdMat(0xd62839, 0.45);
      const poleMat2 = stdMat(0xf8fafc, 0.55);
      for (let i = 0; i < 8; i += 1) {
        const seg = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.14, 0.48, 10), i % 2 === 0 ? poleMat1 : poleMat2);
        seg.position.y = 0.52 + i * 0.48;
        seg.castShadow = true;
        postGroup.add(seg);
      }

      const boards = [
        { y: 3.45, ry: 0.35, color: 0xf59e0b },
        { y: 2.95, ry: -1.1, color: 0x2a9d8f },
        { y: 2.45, ry: 1.9, color: 0xd62839 },
        { y: 1.95, ry: -2.4, color: 0x3b82f6 },
      ];
      boards.forEach((b) => {
        const arm = new THREE.Group();
        arm.position.y = b.y;
        arm.rotation.y = b.ry;
        const plank = new THREE.Mesh(new THREE.BoxGeometry(1.75, 0.34, 0.1), stdMat(b.color, 0.65));
        plank.position.x = 0.72;
        plank.castShadow = true;
        arm.add(plank);
        const tip = new THREE.Mesh(new THREE.ConeGeometry(0.24, 0.38, 4), stdMat(b.color, 0.65));
        tip.rotation.z = -Math.PI / 2;
        tip.position.x = 1.75;
        arm.add(tip);
        postGroup.add(arm);
      });

      const orb = new THREE.Mesh(
        new THREE.SphereGeometry(0.32, 14, 14),
        new THREE.MeshStandardMaterial({
          color: 0xfff3b0,
          emissive: 0xffc83d,
          emissiveIntensity: 1.0,
          roughness: 0.15,
        })
      );
      orb.position.y = 4.35;
      postGroup.add(orb);
      anim.orb = orb;
    } else if (def.id === "cocoa") {
      const counter = new THREE.Mesh(new THREE.BoxGeometry(4.0, 1.35, 2.2), stdMat(0x7c4a2d, 0.8));
      counter.position.y = 0.675;
      counter.castShadow = true;
      counter.receiveShadow = true;
      group.add(counter);

      const top = new THREE.Mesh(new THREE.BoxGeometry(4.3, 0.2, 2.5), stdMat(0x5a321d, 0.7));
      top.position.y = 1.42;
      group.add(top);

      // Canopy posts
      [-1.85, 1.85].forEach((x) => {
        [-0.95, 0.95].forEach((z) => {
          const p = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.09, 2.3, 8), stdMat(0x4a2917, 0.85));
          p.position.set(x, 2.45, z);
          p.castShadow = true;
          group.add(p);
        });
      });

      // Striped awning
      for (let i = -3; i <= 3; i += 1) {
        const stripe = new THREE.Mesh(
          new THREE.BoxGeometry(0.64, 0.18, 2.8),
          stdMat(i % 2 === 0 ? 0xd62839 : 0xf8fafc, 0.6)
        );
        stripe.position.set(i * 0.62, 3.65, 0);
        stripe.rotation.x = 0.18;
        stripe.castShadow = true;
        group.add(stripe);
      }

      // Giant red cocoa mug on top
      const mug = new THREE.Mesh(new THREE.CylinderGeometry(0.62, 0.56, 1.0, 16), stdMat(0xd62839, 0.35));
      mug.position.set(0, 4.25, 0);
      mug.castShadow = true;
      group.add(mug);

      const handle = new THREE.Mesh(new THREE.TorusGeometry(0.3, 0.09, 8, 12, Math.PI), stdMat(0xd62839, 0.35));
      handle.rotation.z = -Math.PI / 2;
      handle.position.set(0.58, 4.25, 0);
      group.add(handle);

      const foam = new THREE.Mesh(new THREE.CylinderGeometry(0.56, 0.56, 0.12, 14), stdMat(0xfff8eb, 0.9));
      foam.position.set(0, 4.72, 0);
      group.add(foam);

      // Small mugs on counter
      [-1.0, 0.2, 1.1].forEach((x, idx) => {
        const sm = new THREE.Mesh(
          new THREE.CylinderGeometry(0.18, 0.16, 0.34, 10),
          stdMat(idx === 1 ? 0x2a9d8f : 0xf8fafc, 0.4)
        );
        sm.position.set(x, 1.68, 0.45);
        group.add(sm);
      });

      anim.steam = [];
      for (let i = 0; i < 6; i += 1) {
        const puff = new THREE.Mesh(
          new THREE.SphereGeometry(0.22, 8, 8),
          new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.5 })
        );
        puff.position.set(0, 4.95 + i * 0.42, 0);
        puff.userData.phase = i / 6;
        group.add(puff);
        anim.steam.push(puff);
      }
    } else if (def.id === "pond") {
      const ice = new THREE.Mesh(
        new THREE.CylinderGeometry(3.8, 3.9, 0.18, 28),
        stdMat(0x7dd3fc, 0.12, 0.45, 0x0ea5e9, 0.28)
      );
      ice.scale.set(1.08, 1, 0.88);
      ice.position.y = 0.08;
      ice.receiveShadow = true;
      group.add(ice);

      const rim = new THREE.Mesh(new THREE.TorusGeometry(3.85, 0.45, 8, 28), stdMat(0xeef6ff, 0.9));
      rim.rotation.x = Math.PI / 2;
      rim.scale.set(1.08, 0.88, 0.5);
      rim.position.y = 0.12;
      group.add(rim);

      // Fairy light posts around pond
      for (let i = 0; i < 6; i += 1) {
        const angle = (i / 6) * Math.PI * 2;
        const px = Math.cos(angle) * 4.15;
        const pz = Math.sin(angle) * 3.45;
        const post = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.1, 2.2, 8), stdMat(0x4a3525, 0.85));
        post.position.set(px, 1.1, pz);
        group.add(post);
        const light = new THREE.Mesh(
          new THREE.SphereGeometry(0.18, 8, 8),
          new THREE.MeshBasicMaterial({ color: i % 2 === 0 ? 0x7dd3fc : 0xfff3b0 })
        );
        light.position.set(px, 2.25, pz);
        group.add(light);
      }

      // Orbiting ice crystals
      const swirlGroup = new THREE.Group();
      swirlGroup.position.y = 0.55;
      group.add(swirlGroup);
      anim.swirlGroup = swirlGroup;
      for (let i = 0; i < 6; i += 1) {
        const a = (i / 6) * Math.PI * 2;
        const crystal = new THREE.Mesh(
          new THREE.OctahedronGeometry(0.24, 0),
          new THREE.MeshStandardMaterial({
            color: 0xe0f2fe,
            emissive: 0x38bdf8,
            emissiveIntensity: 0.9,
            roughness: 0.1,
          })
        );
        crystal.position.set(Math.cos(a) * 1.9, (i % 2) * 0.25, Math.sin(a) * 1.6);
        swirlGroup.add(crystal);
      }
    } else if (def.id === "sleigh") {
      // Timber stable arch behind sleigh
      const woodMat = stdMat(0x6b3f24, 0.82);
      [-3.1, 3.1].forEach((x) => {
        const post = new THREE.Mesh(new THREE.BoxGeometry(0.35, 3.8, 0.35), woodMat);
        post.position.set(x, 1.9, -1.6);
        post.castShadow = true;
        group.add(post);
      });
      const beam = new THREE.Mesh(new THREE.BoxGeometry(7.0, 0.42, 0.45), woodMat);
      beam.position.set(0, 3.8, -1.6);
      group.add(beam);

      const roof = new THREE.Mesh(new THREE.BoxGeometry(7.4, 0.28, 2.2), stdMat(0xeff6ff, 0.88));
      roof.position.set(0, 4.15, -1.6);
      roof.rotation.x = 0.14;
      group.add(roof);

      // Ornate sleigh
      const sleighGroup = new THREE.Group();
      sleighGroup.position.set(0, 0.1, 0.5);
      group.add(sleighGroup);
      anim.sleighGroup = sleighGroup;

      const goldMat = stdMat(0xffd700, 0.28, 0.8);
      const redMat = stdMat(0xd62839, 0.42, 0.12);

      [-0.95, 0.95].forEach((x) => {
        const runner = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.14, 4.2), goldMat);
        runner.position.set(x, 0.22, 0);
        runner.castShadow = true;
        sleighGroup.add(runner);

        const curl = new THREE.Mesh(new THREE.TorusGeometry(0.36, 0.08, 8, 12, Math.PI), goldMat);
        curl.rotation.y = Math.PI / 2;
        curl.position.set(x, 0.56, 2.05);
        sleighGroup.add(curl);

        const strut1 = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.55, 0.12), goldMat);
        strut1.position.set(x, 0.5, 1.0);
        sleighGroup.add(strut1);
        const strut2 = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.55, 0.12), goldMat);
        strut2.position.set(x, 0.5, -1.0);
        sleighGroup.add(strut2);
      });

      const base = new THREE.Mesh(new THREE.BoxGeometry(2.1, 0.55, 3.2), redMat);
      base.position.set(0, 0.95, 0);
      base.castShadow = true;
      sleighGroup.add(base);

      const back = new THREE.Mesh(new THREE.BoxGeometry(2.1, 1.25, 0.42), redMat);
      back.position.set(0, 1.62, -1.4);
      back.rotation.x = -0.25;
      back.castShadow = true;
      sleighGroup.add(back);

      const front = new THREE.Mesh(new THREE.BoxGeometry(2.1, 0.85, 0.3), redMat);
      front.position.set(0, 1.35, 1.5);
      front.rotation.x = 0.28;
      sleighGroup.add(front);

      const trim = new THREE.Mesh(new THREE.BoxGeometry(2.2, 0.12, 3.3), goldMat);
      trim.position.set(0, 1.24, 0);
      sleighGroup.add(trim);

      // Present sack in the sleigh
      const sleighGifts = [
        { w: 0.8, h: 0.7, d: 0.7, c: 0x2a9d8f, r: 0xffd700, x: -0.4, y: 1.25, z: -0.3 },
        { w: 0.7, h: 0.85, d: 0.7, c: 0x3b82f6, r: 0xf8fafc, x: 0.42, y: 1.25, z: -0.5 },
        { w: 0.65, h: 0.55, d: 0.65, c: 0xf59e0b, r: 0xd62839, x: 0.05, y: 1.25, z: 0.45 },
      ];
      sleighGifts.forEach((gf) => {
        const box = buildGiftBox(gf.w, gf.h, gf.d, gf.c, gf.r);
        box.position.set(gf.x, gf.y, gf.z);
        sleighGroup.add(box);
      });
    } else if (def.id === "postoffice") {
      const body = new THREE.Mesh(new THREE.BoxGeometry(4.8, 3.1, 3.8), stdMat(0x36558f, 0.78));
      body.position.y = 1.55;
      body.castShadow = true;
      body.receiveShadow = true;
      group.add(body);

      const roof = new THREE.Mesh(new THREE.ConeGeometry(4.2, 2.3, 4), stdMat(0x1e293b, 0.75));
      roof.rotation.y = Math.PI / 4;
      roof.scale.set(1.12, 1.0, 0.92);
      roof.position.y = 4.18;
      roof.castShadow = true;
      group.add(roof);

      const snow = new THREE.Mesh(new THREE.ConeGeometry(3.6, 1.05, 4), stdMat(0xeff6ff, 0.9));
      snow.rotation.y = Math.PI / 4;
      snow.scale.set(1.1, 1.0, 0.9);
      snow.position.y = 4.88;
      group.add(snow);

      [-1.3, 1.3].forEach((x) => {
        const w = buildGlowingWindow(0.95, 0.9, 0xe2e8f0);
        w.position.set(x, 1.8, 1.93);
        group.add(w);
      });

      const door = new THREE.Mesh(new THREE.BoxGeometry(1.05, 1.9, 0.14), stdMat(0xd62839, 0.6));
      door.position.set(0, 0.95, 1.92);
      group.add(door);

      // Oversized North Pole mailbox out front
      const mPost = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.11, 1.2, 8), stdMat(0x334155, 0.5));
      mPost.position.set(2.1, 0.6, 2.25);
      group.add(mPost);

      const mBox = new THREE.Mesh(new THREE.BoxGeometry(0.68, 0.52, 0.92), stdMat(0xd62839, 0.4));
      mBox.position.set(2.1, 1.35, 2.25);
      mBox.castShadow = true;
      group.add(mBox);

      const mTop = new THREE.Mesh(new THREE.CylinderGeometry(0.34, 0.34, 0.92, 12, 1, false, 0, Math.PI), stdMat(0xd62839, 0.4));
      mTop.rotation.z = Math.PI / 2;
      mTop.rotation.y = Math.PI / 2;
      mTop.position.set(2.1, 1.61, 2.25);
      group.add(mTop);

      // Fluttering golden envelopes
      anim.letters = [];
      for (let i = 0; i < 4; i += 1) {
        const env = new THREE.Mesh(
          new THREE.BoxGeometry(0.5, 0.32, 0.05),
          stdMat(0xfffbeb, 0.4, 0.1, 0xffd700, 0.35)
        );
        env.position.set(2.1, 2.1 + i * 0.42, 2.25);
        env.userData.phase = i / 4;
        group.add(env);
        anim.letters.push(env);
      }
    } else if (def.id === "snowman") {
      const snowMat = stdMat(0xf4f8ff, 0.88);
      const smGroup = new THREE.Group();
      group.add(smGroup);
      anim.snowmanGroup = smGroup;

      const s1 = new THREE.Mesh(new THREE.SphereGeometry(1.15, 16, 14), snowMat);
      s1.position.y = 0.95;
      s1.castShadow = true;
      smGroup.add(s1);

      const s2 = new THREE.Mesh(new THREE.SphereGeometry(0.85, 16, 14), snowMat);
      s2.position.y = 2.35;
      s2.castShadow = true;
      smGroup.add(s2);

      const s3 = new THREE.Mesh(new THREE.SphereGeometry(0.6, 16, 14), snowMat);
      s3.position.y = 3.45;
      s3.castShadow = true;
      smGroup.add(s3);

      // Carrot nose & coal eyes/buttons
      const carrot = new THREE.Mesh(new THREE.ConeGeometry(0.11, 0.62, 10), stdMat(0xf97316, 0.55));
      carrot.rotation.x = Math.PI / 2;
      carrot.position.set(0, 3.44, 0.72);
      smGroup.add(carrot);

      const coalMat = stdMat(0x111827, 0.6);
      [-0.2, 0.2].forEach((x) => {
        const eye = new THREE.Mesh(new THREE.SphereGeometry(0.08, 8, 8), coalMat);
        eye.position.set(x, 3.62, 0.52);
        smGroup.add(eye);
      });
      [2.65, 2.25, 1.85].forEach((y) => {
        const btn = new THREE.Mesh(new THREE.SphereGeometry(0.09, 8, 8), coalMat);
        btn.position.set(0, y, y > 2.0 ? 0.8 : 0.95);
        smGroup.add(btn);
      });

      // Scarf
      const scarf = new THREE.Mesh(new THREE.TorusGeometry(0.6, 0.14, 10, 18), stdMat(0xd62839, 0.7));
      scarf.rotation.x = Math.PI / 2;
      scarf.position.y = 2.98;
      smGroup.add(scarf);

      const tail = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.75, 0.1), stdMat(0xd62839, 0.7));
      tail.position.set(0.45, 2.6, 0.48);
      tail.rotation.z = -0.25;
      smGroup.add(tail);

      // Hat
      const hat = new THREE.Group();
      hat.position.y = 3.92;
      const brim = new THREE.Mesh(new THREE.CylinderGeometry(0.68, 0.68, 0.1, 16), coalMat);
      hat.add(brim);
      const top = new THREE.Mesh(new THREE.CylinderGeometry(0.44, 0.44, 0.78, 16), coalMat);
      top.position.y = 0.42;
      top.castShadow = true;
      hat.add(top);
      const band = new THREE.Mesh(new THREE.CylinderGeometry(0.46, 0.46, 0.16, 16), stdMat(0xd62839, 0.6));
      band.position.y = 0.15;
      hat.add(band);
      smGroup.add(hat);
      anim.hat = hat;

      // Stick arms
      const stickMat = stdMat(0x5c3823, 0.9);
      [-1, 1].forEach((side) => {
        const arm = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.04, 1.35, 6), stickMat);
        arm.position.set(side * 1.15, 2.65, 0);
        arm.rotation.z = side * -1.05;
        smGroup.add(arm);
      });
    } else if (def.id === "bell") {
      const deck = new THREE.Mesh(new THREE.CylinderGeometry(2.85, 3.05, 0.42, 6), stdMat(0x6b4226, 0.85));
      deck.position.y = 0.21;
      deck.receiveShadow = true;
      group.add(deck);

      const postMat = stdMat(0xf1f5f9, 0.65);
      for (let i = 0; i < 6; i += 1) {
        const a = (i / 6) * Math.PI * 2;
        const p = new THREE.Mesh(new THREE.CylinderGeometry(0.13, 0.15, 3.6, 8), postMat);
        p.position.set(Math.cos(a) * 2.45, 2.15, Math.sin(a) * 2.45);
        p.castShadow = true;
        group.add(p);

        const lantern = new THREE.Mesh(
          new THREE.SphereGeometry(0.16, 8, 8),
          new THREE.MeshBasicMaterial({ color: 0xffe08a })
        );
        lantern.position.set(Math.cos(a) * 2.45, 3.7, Math.sin(a) * 2.45);
        group.add(lantern);
      }

      const roof = new THREE.Mesh(new THREE.ConeGeometry(3.5, 2.2, 6), stdMat(0xd62839, 0.65));
      roof.position.y = 5.0;
      roof.castShadow = true;
      group.add(roof);

      const roofSnow = new THREE.Mesh(new THREE.ConeGeometry(3.0, 0.95, 6), stdMat(0xeff6ff, 0.9));
      roofSnow.position.y = 5.65;
      group.add(roofSnow);

      // Swinging golden bell
      const bellPivot = new THREE.Group();
      bellPivot.position.y = 3.9;
      group.add(bellPivot);
      anim.bellPivot = bellPivot;

      const goldMat = stdMat(0xffd700, 0.22, 0.85, 0xaa7700, 0.35);
      const bellBody = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.82, 1.15, 16), goldMat);
      bellBody.position.y = -1.1;
      bellBody.castShadow = true;
      bellPivot.add(bellBody);

      const clapper = new THREE.Mesh(new THREE.SphereGeometry(0.18, 10, 10), stdMat(0xb45309, 0.4, 0.6));
      clapper.position.y = -1.72;
      bellPivot.add(clapper);

      // Expanding chime ring
      const chimeRing = new THREE.Mesh(
        new THREE.TorusGeometry(1.1, 0.06, 8, 32),
        new THREE.MeshBasicMaterial({ color: 0xfde047, transparent: true, opacity: 0.0 })
      );
      chimeRing.rotation.x = Math.PI / 2;
      chimeRing.position.y = 2.4;
      group.add(chimeRing);
      anim.chimeRing = chimeRing;
    }

    // Floating beacon crystal above landmark
    const beaconY = def.id === "tree" ? 10.35 : def.id === "workshop" ? 7.6 : def.id === "bell" ? 7.1 : def.id === "cocoa" ? 6.0 : 5.4;
    const beaconMat = new THREE.MeshStandardMaterial({
      color: 0xffd700,
      emissive: 0xffb703,
      emissiveIntensity: 1.0,
      roughness: 0.15,
    });
    const beacon = new THREE.Mesh(new THREE.OctahedronGeometry(0.34, 0), beaconMat);
    beacon.position.y = beaconY;
    group.add(beacon);

    // Subtle ground glow halo
    const ringMat = new THREE.MeshBasicMaterial({
      color: 0xffd700,
      transparent: true,
      opacity: 0.42,
      side: THREE.DoubleSide,
      depthWrite: false,
    });
    const groundRing = new THREE.Mesh(new THREE.RingGeometry(def.colliderRadius + 0.35, def.colliderRadius + 0.65, 32), ringMat);
    groundRing.rotation.x = -Math.PI / 2;
    groundRing.position.y = 0.06;
    group.add(groundRing);

    // Generous invisible hit cylinder for raycasting
    const hitGeo = new THREE.CylinderGeometry(def.colliderRadius + 0.85, def.colliderRadius + 0.85, Math.max(5.5, beaconY), 12);
    const hitMat = new THREE.MeshBasicMaterial({ visible: false });
    const hitMesh = new THREE.Mesh(hitGeo, hitMat);
    hitMesh.position.y = Math.max(5.5, beaconY) / 2;
    hitMesh.userData.landmarkId = def.id;
    group.add(hitMesh);

    group.position.set(def.x, 0, def.z);
    if (def.id === "workshop") {
      // Faces south toward central plaza
      group.rotation.y = 0;
    } else if (def.id === "postoffice") {
      group.rotation.y = -0.35;
    } else if (def.id === "sleigh") {
      group.rotation.y = 1.1;
    } else if (def.id === "cocoa") {
      group.rotation.y = 0.55;
    }

    return {
      def,
      group,
      hitMesh,
      beacon,
      beaconY,
      groundRing,
      anim,
      discovered: false,
      effectTimer: 0,
    };
  }

  function buildTown(scene) {
    scene.background = new THREE.Color(0x071226);
    scene.fog = new THREE.FogExp2(0x09162e, 0.0112);

    // Stars
    const starGeo = new THREE.BufferGeometry();
    const starCount = 700;
    const starPos = new Float32Array(starCount * 3);
    for (let i = 0; i < starCount; i += 1) {
      const r = 65 + Math.random() * 45;
      const theta = Math.random() * Math.PI * 2;
      const phi = Math.random() * Math.PI * 0.44;
      starPos[i * 3] = r * Math.sin(phi) * Math.cos(theta);
      starPos[i * 3 + 1] = 10 + r * Math.cos(phi);
      starPos[i * 3 + 2] = r * Math.sin(phi) * Math.sin(theta);
    }
    starGeo.setAttribute("position", new THREE.BufferAttribute(starPos, 3));
    const starMat = new THREE.PointsMaterial({ color: 0xffffff, size: 0.65, transparent: true, opacity: 0.9 });
    scene.add(new THREE.Points(starGeo, starMat));

    // Glowing moon
    const moon = new THREE.Mesh(
      new THREE.SphereGeometry(4.2, 24, 24),
      new THREE.MeshBasicMaterial({ color: 0xfff5d6 })
    );
    moon.position.set(28, 34, -46);
    scene.add(moon);

    // Aurora Borealis
    const auroraUniforms = buildAurora(scene);

    // Lighting
    const hemi = new THREE.HemisphereLight(0x5280b8, 0x1a2842, 0.85);
    scene.add(hemi);

    const moonLight = new THREE.DirectionalLight(0xaad0ff, 0.9);
    moonLight.position.set(24, 34, 18);
    moonLight.castShadow = true;
    moonLight.shadow.mapSize.width = 2048;
    moonLight.shadow.mapSize.height = 2048;
    moonLight.shadow.camera.near = 5;
    moonLight.shadow.camera.far = 95;
    const d = 34;
    moonLight.shadow.camera.left = -d;
    moonLight.shadow.camera.right = d;
    moonLight.shadow.camera.top = d;
    moonLight.shadow.camera.bottom = -d;
    moonLight.shadow.bias = -0.0005;
    scene.add(moonLight);

    // Warm golden village lights (kept compact for smooth frame rate)
    const warmSpots = [
      { x: 0, y: 5.5, z: 0, color: 0xffd27a, intensity: 1.4, dist: 24 },
      { x: 0, y: 3.5, z: -12, color: 0xffaa55, intensity: 1.2, dist: 16 },
      { x: -11, y: 3.2, z: -6, color: 0xffb366, intensity: 0.95, dist: 14 },
      { x: 14, y: 3.0, z: 4, color: 0x7dd3fc, intensity: 0.95, dist: 14 },
      { x: 10, y: 3.2, z: 13, color: 0xffc87a, intensity: 0.95, dist: 14 },
      { x: 0, y: 4.0, z: 17, color: 0xffe08a, intensity: 1.1, dist: 14 },
    ];
    warmSpots.forEach((p) => {
      const pl = new THREE.PointLight(p.color, p.intensity, p.dist, 1.5);
      pl.position.set(p.x, p.y, p.z);
      scene.add(pl);
    });

    // Snowy ground terrain
    const groundGeo = new THREE.CircleGeometry(64, 64, 0, Math.PI * 2);
    groundGeo.rotateX(-Math.PI / 2);
    const posAttr = groundGeo.attributes.position;
    for (let i = 0; i < posAttr.count; i += 1) {
      const vx = posAttr.getX(i);
      const vz = posAttr.getZ(i);
      const dist = Math.hypot(vx, vz);
      if (dist > 26) {
        const ridge = Math.min(1, (dist - 26) / 28);
        const h = (Math.sin(vx * 0.14) * Math.cos(vz * 0.14) * 3.5 + 3.2) * ridge * ridge;
        posAttr.setY(i, h);
      }
    }
    groundGeo.computeVertexNormals();
    const groundMesh = new THREE.Mesh(groundGeo, stdMat(0xdce8f7, 0.92, 0.02));
    groundMesh.receiveShadow = true;
    groundMesh.userData.isGround = true;
    scene.add(groundMesh);

    // Central cobblestone plaza
    const plaza = new THREE.Mesh(
      new THREE.CylinderGeometry(6.2, 6.6, 0.09, 32),
      stdMat(0x8899ad, 0.88, 0.05)
    );
    plaza.position.y = 0.02;
    plaza.receiveShadow = true;
    scene.add(plaza);

    // Connecting snowy paths from center to each landmark
    const pathMat = stdMat(0xb6c7dc, 0.92);
    const landmarkDefs = window.NorthPole.LANDMARKS;
    landmarkDefs.forEach((def) => {
      if (def.id === "tree") return;
      const len = Math.hypot(def.x, def.z);
      const angle = Math.atan2(def.x, def.z);
      const path = new THREE.Mesh(new THREE.BoxGeometry(2.15, 0.05, len), pathMat);
      path.position.set(def.x / 2, 0.015, def.z / 2);
      path.rotation.y = angle;
      path.receiveShadow = true;
      scene.add(path);
    });

    // Overhead festive string lights circling the plaza
    const stringPostRadius = 7.4;
    const postCount = 6;
    const stringColors = [0xffd700, 0xff5e78, 0x38bdf8, 0x2ef2b8];
    const posts = [];
    for (let i = 0; i < postCount; i += 1) {
      const a = (i / postCount) * Math.PI * 2 + 0.35;
      const px = Math.cos(a) * stringPostRadius;
      const pz = Math.sin(a) * stringPostRadius;
      const lamp = buildStreetLamp();
      lamp.position.set(px, 0, pz);
      lamp.rotation.y = -a + Math.PI / 2;
      scene.add(lamp);
      posts.push(new THREE.Vector3(px, 3.45, pz));
    }
    for (let i = 0; i < postCount; i += 1) {
      const p1 = posts[i];
      const p2 = posts[(i + 1) % postCount];
      const mid = new THREE.Vector3().addVectors(p1, p2).multiplyScalar(0.5);
      mid.y -= 0.72;
      const curve = new THREE.QuadraticBezierCurve3(p1, mid, p2);
      const wireGeo = new THREE.BufferGeometry().setFromPoints(curve.getPoints(16));
      const wire = new THREE.Line(wireGeo, new THREE.LineBasicMaterial({ color: 0x334155 }));
      scene.add(wire);

      for (let b = 1; b < 8; b += 1) {
        const pt = curve.getPoint(b / 8);
        const bulb = new THREE.Mesh(
          new THREE.SphereGeometry(0.11, 6, 6),
          new THREE.MeshBasicMaterial({ color: stringColors[(i + b) % stringColors.length] })
        );
        bulb.position.copy(pt);
        scene.add(bulb);
      }
    }

    // Build all 9 interactive landmarks
    const landmarks = landmarkDefs.map((def) => {
      const lm = buildLandmarkModel(def);
      scene.add(lm.group);
      return lm;
    });

    const colliders = landmarks.map((lm) => ({
      x: lm.def.x,
      z: lm.def.z,
      radius: lm.def.colliderRadius,
    }));

    // Background hillside cottages for cozy town depth
    const bgCottages = [
      { x: -24, z: -20, ry: 0.65, wall: 0x9c3d48, roof: 0x264653 },
      { x: 24, z: -18, ry: -0.6, wall: 0x3d5a80, roof: 0x1b4332 },
      { x: -27, z: 18, ry: 2.35, wall: 0x6c584c, roof: 0x7f1d1d },
      { x: 27, z: 17, ry: -2.4, wall: 0x457b9d, roof: 0x1e3a34 },
    ];
    bgCottages.forEach((c) => {
      const cottage = buildBackgroundCottage(c.wall, c.roof);
      cottage.position.set(c.x, 0.2, c.z);
      cottage.rotation.y = c.ry;
      scene.add(cottage);
    });

    // Perimeter snow-dusted pine forest
    const treeCount = 46;
    for (let i = 0; i < treeCount; i += 1) {
      const angle = (i / treeCount) * Math.PI * 2 + (i % 3) * 0.04;
      const radius = 25 + (i % 4) * 3.8 + Math.sin(i * 2.1) * 1.4;
      const tx = Math.cos(angle) * radius;
      const tz = Math.sin(angle) * radius;
      const scale = 0.85 + (i % 5) * 0.22;
      const pine = buildPineTree(scale, i % 5 === 0);
      pine.position.set(tx, 0, tz);
      pine.rotation.y = i * 1.3;
      scene.add(pine);
    }

    // Scattered snowdrifts & candy canes
    for (let i = 0; i < 14; i += 1) {
      const a = (i / 14) * Math.PI * 2 + 0.12;
      const r = 21.5 + (i % 3) * 1.8;
      const drift = new THREE.Group();
      addSnowCap(drift, 1.35 + (i % 3) * 0.35, 0.55, 0, 1.3, 0.9);
      drift.position.set(Math.cos(a) * r, 0, Math.sin(a) * r);
      scene.add(drift);
    }

    const caneSpots = [
      { x: -6.5, z: -9.5, ry: 0.4 },
      { x: 6.2, z: -5.5, ry: -0.6 },
      { x: -5.5, z: 12.2, ry: 0.8 },
      { x: 6.0, z: 12.5, ry: -0.4 },
    ];
    caneSpots.forEach((c) => {
      const cane = buildCandyCane(1.0);
      cane.position.set(c.x, 0, c.z);
      cane.rotation.y = c.ry;
      scene.add(cane);
    });

    // Falling snow particles
    const snowCount = 900;
    const snowGeo = new THREE.BufferGeometry();
    const snowPositions = new Float32Array(snowCount * 3);
    const snowSpeeds = new Float32Array(snowCount);
    for (let i = 0; i < snowCount; i += 1) {
      snowPositions[i * 3] = (Math.random() - 0.5) * 76;
      snowPositions[i * 3 + 1] = Math.random() * 34;
      snowPositions[i * 3 + 2] = (Math.random() - 0.5) * 76;
      snowSpeeds[i] = 1.4 + Math.random() * 2.1;
    }
    snowGeo.setAttribute("position", new THREE.BufferAttribute(snowPositions, 3));
    const snowPoints = new THREE.Points(
      snowGeo,
      new THREE.PointsMaterial({
        map: makeSnowflakeTexture(),
        size: 0.55,
        transparent: true,
        opacity: 0.88,
        depthWrite: false,
      })
    );
    scene.add(snowPoints);

    // Reusable burst / fireworks particle system
    const maxParticles = 320;
    const burstGeo = new THREE.BufferGeometry();
    const burstPos = new Float32Array(maxParticles * 3);
    const burstCol = new Float32Array(maxParticles * 3);
    const burstVel = [];
    const burstLife = new Float32Array(maxParticles);
    for (let i = 0; i < maxParticles; i += 1) {
      burstPos[i * 3 + 1] = -999;
      burstVel.push(new THREE.Vector3());
      burstLife[i] = 0;
    }
    burstGeo.setAttribute("position", new THREE.BufferAttribute(burstPos, 3));
    burstGeo.setAttribute("color", new THREE.BufferAttribute(burstCol, 3));
    const burstPoints = new THREE.Points(
      burstGeo,
      new THREE.PointsMaterial({
        size: 0.65,
        vertexColors: true,
        transparent: true,
        opacity: 0.95,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
      })
    );
    scene.add(burstPoints);

    let burstCursor = 0;
    let finaleTimer = 0;
    let nextFireworkDelay = 0;

    function spawnBurst(x, y, z, colorHex, count = 36, speed = 5.5) {
      const color = new THREE.Color(colorHex);
      for (let i = 0; i < count; i += 1) {
        const idx = burstCursor % maxParticles;
        burstCursor += 1;
        burstPos[idx * 3] = x;
        burstPos[idx * 3 + 1] = y;
        burstPos[idx * 3 + 2] = z;

        burstCol[idx * 3] = color.r;
        burstCol[idx * 3 + 1] = color.g;
        burstCol[idx * 3 + 2] = color.b;

        const theta = Math.random() * Math.PI * 2;
        const phi = Math.random() * Math.PI;
        const sp = speed * (0.45 + Math.random() * 0.75);
        burstVel[idx].set(
          Math.sin(phi) * Math.cos(theta) * sp,
          Math.abs(Math.cos(phi)) * sp + 1.5,
          Math.sin(phi) * Math.sin(theta) * sp
        );
        burstLife[idx] = 1.0 + Math.random() * 0.75;
      }
      burstGeo.attributes.position.needsUpdate = true;
      burstGeo.attributes.color.needsUpdate = true;
    }

    function triggerLandmarkEffect(id) {
      const lm = landmarks.find((l) => l.def.id === id);
      if (!lm) return;
      lm.effectTimer = 2.4;
      spawnBurst(lm.def.x, lm.beaconY - 1.2, lm.def.z, lm.def.accentColor, 42, 5.2);
    }

    function setLandmarkDiscovered(id) {
      const lm = landmarks.find((l) => l.def.id === id);
      if (!lm || lm.discovered) return;
      lm.discovered = true;
      lm.beacon.material.color.setHex(0x2ef2b8);
      lm.beacon.material.emissive.setHex(0x10b981);
      lm.groundRing.material.color.setHex(0x2ef2b8);
      lm.groundRing.material.opacity = 0.3;
    }

    function triggerFinaleBurst() {
      finaleTimer = 10.0;
      nextFireworkDelay = 0;
      spawnBurst(0, 14, -4, 0xffd700, 52, 9.0);
    }

    function update(dt, elapsed) {
      auroraUniforms.uTime.value = elapsed;
      const targetIntensity = finaleTimer > 0 ? 1.75 : 1.0;
      auroraUniforms.uIntensity.value += (targetIntensity - auroraUniforms.uIntensity.value) * Math.min(1, dt * 2.0);

      // Update falling snow
      const sArr = snowGeo.attributes.position.array;
      for (let i = 0; i < snowCount; i += 1) {
        const i3 = i * 3;
        sArr[i3 + 1] -= snowSpeeds[i] * dt;
        sArr[i3] += Math.sin(elapsed * 0.8 + i) * dt * 0.35;
        if (sArr[i3 + 1] < 0) {
          sArr[i3 + 1] = 34;
          sArr[i3] = (Math.random() - 0.5) * 76;
          sArr[i3 + 2] = (Math.random() - 0.5) * 76;
        }
      }
      snowGeo.attributes.position.needsUpdate = true;

      // Update landmarks & bespoke animations
      landmarks.forEach((lm, idx) => {
        const bob = Math.sin(elapsed * 2.4 + idx) * 0.28;
        lm.beacon.position.y = lm.beaconY + bob;
        lm.beacon.rotation.y = elapsed * 1.4 + idx;

        const ringPulse = 1 + Math.sin(elapsed * 2.5 + idx) * 0.05;
        lm.groundRing.scale.set(ringPulse, ringPulse, 1);

        if (lm.effectTimer > 0) {
          lm.effectTimer = Math.max(0, lm.effectTimer - dt);
        }
        const fx = lm.effectTimer;

        if (lm.def.id === "tree" && lm.anim.star) {
          lm.anim.star.rotation.y = elapsed * (fx > 0 ? 4.5 : 1.2);
          lm.anim.star.scale.setScalar(fx > 0 ? 1.35 + Math.sin(elapsed * 14) * 0.15 : 1.0);
          lm.anim.bulbs.forEach((orb, bi) => {
            const wave = Math.sin(elapsed * (fx > 0 ? 10 : 3) + bi * 0.55);
            orb.material.emissiveIntensity = (fx > 0 ? 1.6 : 0.7) + wave * 0.35;
          });
        } else if (lm.def.id === "workshop" && lm.anim.smoke) {
          lm.anim.smoke.forEach((puff) => {
            const t = (puff.userData.phase + elapsed * (fx > 0 ? 0.55 : 0.22)) % 1;
            puff.position.y = 6.35 + t * 3.8;
            puff.position.x = 1.9 + Math.sin(t * Math.PI * 2 + elapsed) * 0.4;
            puff.scale.setScalar(0.7 + t * 1.1);
            puff.material.opacity = (1 - t) * (fx > 0 ? 0.75 : 0.42);
          });
        } else if (lm.def.id === "signpost" && lm.anim.spinGroup) {
          if (fx > 0) {
            lm.anim.spinGroup.rotation.y += dt * 5.2 * (fx / 2.4);
          } else {
            lm.anim.spinGroup.rotation.y = Math.sin(elapsed * 0.7) * 0.08;
          }
        } else if (lm.def.id === "cocoa" && lm.anim.steam) {
          lm.anim.steam.forEach((puff) => {
            const t = (puff.userData.phase + elapsed * (fx > 0 ? 0.7 : 0.3)) % 1;
            puff.position.y = 4.9 + t * 2.5;
            puff.position.x = Math.sin(t * 6 + elapsed) * 0.25;
            puff.scale.setScalar(0.65 + t * 0.95);
            puff.material.opacity = (1 - t) * (fx > 0 ? 0.85 : 0.45);
          });
        } else if (lm.def.id === "pond" && lm.anim.swirlGroup) {
          lm.anim.swirlGroup.rotation.y += dt * (fx > 0 ? 3.8 : 0.65);
          lm.anim.swirlGroup.position.y = fx > 0 ? 0.8 + Math.sin(elapsed * 6) * 0.25 : 0.52;
        } else if (lm.def.id === "sleigh" && lm.anim.sleighGroup) {
          lm.anim.sleighGroup.position.y = 0.1 + (fx > 0 ? Math.abs(Math.sin(fx * 3.5)) * 1.1 : Math.sin(elapsed * 1.5) * 0.04);
          lm.anim.sleighGroup.rotation.x = fx > 0 ? Math.sin(elapsed * 7) * 0.12 : 0;
        } else if (lm.def.id === "postoffice" && lm.anim.letters) {
          lm.anim.letters.forEach((env) => {
            const t = (env.userData.phase + elapsed * (fx > 0 ? 0.58 : 0.22)) % 1;
            env.position.y = 1.9 + t * 3.2;
            env.position.x = 2.1 + Math.sin(t * 6 + elapsed * 1.5) * 0.45;
            env.rotation.y = elapsed * 2.0 + t * 4;
            env.rotation.z = Math.sin(elapsed * 3.5 + t * 6) * 0.25;
          });
        } else if (lm.def.id === "snowman" && lm.anim.snowmanGroup) {
          if (fx > 0) {
            lm.anim.snowmanGroup.position.y = Math.abs(Math.sin(fx * 5)) * 0.65;
            lm.anim.hat.position.y = 3.92 + Math.abs(Math.sin(fx * 5)) * 0.48;
            lm.anim.hat.rotation.z = Math.sin(elapsed * 10) * 0.22;
          } else {
            lm.anim.snowmanGroup.position.y = 0;
            lm.anim.hat.position.y = 3.92;
            lm.anim.hat.rotation.z = 0;
          }
        } else if (lm.def.id === "bell" && lm.anim.bellPivot) {
          if (fx > 0) {
            lm.anim.bellPivot.rotation.z = Math.sin(elapsed * 11) * 0.48 * (fx / 2.4);
            const ringProgress = 1 - ((fx * 0.9) % 1);
            lm.anim.chimeRing.scale.setScalar(1 + ringProgress * 3.2);
            lm.anim.chimeRing.material.opacity = (1 - ringProgress) * 0.85;
          } else {
            lm.anim.bellPivot.rotation.z = Math.sin(elapsed * 1.5) * 0.06;
            lm.anim.chimeRing.material.opacity = 0;
          }
        }
      });

      // Finale fireworks bursts
      if (finaleTimer > 0) {
        finaleTimer = Math.max(0, finaleTimer - dt);
        nextFireworkDelay -= dt;
        if (nextFireworkDelay <= 0) {
          nextFireworkDelay = 0.65 + Math.random() * 0.5;
          const colors = [0xffd700, 0xff5e78, 0x2ef2b8, 0x38bdf8, 0xc084fc];
          const c = colors[Math.floor(Math.random() * colors.length)];
          spawnBurst(
            (Math.random() - 0.5) * 28,
            13 + Math.random() * 9,
            -12 + (Math.random() - 0.5) * 14,
            c,
            40,
            8.2
          );
        }
      }

      // Update burst particles
      const bp = burstGeo.attributes.position.array;
      let anyAlive = false;
      for (let i = 0; i < maxParticles; i += 1) {
        if (burstLife[i] <= 0) continue;
        anyAlive = true;
        burstLife[i] -= dt;
        if (burstLife[i] <= 0) {
          bp[i * 3 + 1] = -999;
          continue;
        }
        burstVel[i].y -= 7.2 * dt;
        bp[i * 3] += burstVel[i].x * dt;
        bp[i * 3 + 1] += burstVel[i].y * dt;
        bp[i * 3 + 2] += burstVel[i].z * dt;
      }
      if (anyAlive) {
        burstGeo.attributes.position.needsUpdate = true;
      }
    }

    return {
      landmarks,
      colliders,
      groundMesh,
      update,
      triggerLandmarkEffect,
      setLandmarkDiscovered,
      triggerFinaleBurst,
    };
  }

  window.NorthPole.buildTown = buildTown;
})();
