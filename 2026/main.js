(function () {
  const NP = window.NorthPole;
  const CHARACTERS = NP.CHARACTERS;
  const LANDMARKS = NP.LANDMARKS;
  const FINALE_MESSAGES = NP.FINALE_MESSAGES;
  const Audio = NP.Audio;

  // ---------- Modern Web Guidance: Dialog Fallbacks ----------
  let supportsDisplayTransition;
  function canTransitionDisplay() {
    if (supportsDisplayTransition !== undefined) return supportsDisplayTransition;
    if (!window.CSS || !window.CSS.supports || !window.CSS.supports("transition-behavior", "allow-discrete") || !document.body) {
      return false;
    }
    const probe = document.createElement("div");
    probe.style.cssText = "transition: display 1s allow-discrete !important; display: block;";
    document.body.appendChild(probe);
    getComputedStyle(probe).display;
    probe.style.display = "none";
    supportsDisplayTransition = getComputedStyle(probe).display === "block";
    probe.remove();
    return supportsDisplayTransition;
  }

  function supportsTopLayerExit() {
    return Boolean(window.CSS && window.CSS.supports && window.CSS.supports("overlay", "auto") && canTransitionDisplay());
  }

  async function closeTopLayer(dialog) {
    if (!dialog || !dialog.open) return;
    if (!supportsTopLayerExit()) {
      dialog.setAttribute("data-closing", "");
      const animations = dialog.getAnimations ? dialog.getAnimations({ subtree: true }) : [];
      if (animations.length > 0) {
        await Promise.race([
          Promise.allSettled(animations.map((a) => a.finished)),
          new Promise((r) => setTimeout(r, 400)),
        ]);
      }
      if (!dialog.hasAttribute("data-closing")) return;
      dialog.removeAttribute("data-closing");
    }
    dialog.close();
  }

  function setupDialogEnhancements(dialogs) {
    dialogs.forEach((dialog) => {
      dialog.addEventListener("cancel", (event) => {
        event.preventDefault();
        closeTopLayer(dialog);
      });
      dialog.addEventListener("close", () => {
        dialog.returnValue = "";
      });
    });

    // Safari / older browser light-dismiss fallback for closedby="any"
    if (!("closedBy" in HTMLDialogElement.prototype)) {
      const outside = (e, dialog) => {
        const r = dialog.getBoundingClientRect();
        return e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom;
      };
      dialogs.forEach((dialog) => {
        let pressedOutside = false;
        dialog.addEventListener("pointerdown", (e) => {
          pressedOutside = outside(e, dialog);
        });
        dialog.addEventListener("pointerup", (e) => {
          if (pressedOutside && outside(e, dialog)) {
            closeTopLayer(dialog);
          }
          pressedOutside = false;
        });
      });
    }
  }

  function isAnyModalOpen() {
    return Boolean(document.querySelector("dialog[open]"));
  }

  // ---------- DOM Elements ----------
  const sceneContainer = document.getElementById("scene-container");
  const webglFallback = document.getElementById("webgl-fallback");

  if (typeof THREE === "undefined") {
    webglFallback.hidden = false;
    return;
  }

  const btnCharacter = document.getElementById("btn-character");
  const hudCharEmoji = document.getElementById("hud-char-emoji");
  const hudCharName = document.getElementById("hud-char-name");

  const btnChecklist = document.getElementById("btn-checklist");
  const hudProgressText = document.getElementById("hud-progress-text");
  const checklistPanel = document.getElementById("checklist-panel");
  const btnChecklistClose = document.getElementById("btn-checklist-close");
  const checklistItemsEl = document.getElementById("checklist-items");

  const btnFinale = document.getElementById("btn-finale");
  const btnAudio = document.getElementById("btn-audio");
  const hudAudioIcon = document.getElementById("hud-audio-icon");

  const hoverTooltip = document.getElementById("hover-tooltip");
  const btnInteract = document.getElementById("btn-interact");
  const interactIcon = document.getElementById("interact-icon");
  const interactLabel = document.getElementById("interact-label");

  const characterDialog = document.getElementById("character-dialog");
  const characterGrid = document.getElementById("character-grid");
  const btnCharClose = document.getElementById("btn-char-close");
  const btnStartExplore = document.getElementById("btn-start-explore");
  const btnDialogAudio = document.getElementById("btn-dialog-audio");
  const dialogAudioLabel = document.getElementById("dialog-audio-label");

  const messageDialog = document.getElementById("message-dialog");
  const btnMessageClose = document.getElementById("btn-message-close");
  const btnMessageContinue = document.getElementById("btn-message-continue");
  const messageIcon = document.getElementById("message-icon");
  const messageBadge = document.getElementById("message-badge");
  const messageTitle = document.getElementById("message-dialog-title");
  const messageSubtitle = document.getElementById("message-subtitle");
  const messageBody = document.getElementById("message-body");
  const noteCharEmoji = document.getElementById("note-char-emoji");
  const noteCharLabel = document.getElementById("note-char-label");
  const noteCharText = document.getElementById("note-char-text");

  const finaleDialog = document.getElementById("finale-dialog");
  const btnFinaleClose = document.getElementById("btn-finale-close");
  const btnFinaleContinue = document.getElementById("btn-finale-continue");
  const btnLaunchFireworks = document.getElementById("btn-launch-fireworks");
  const finaleBlessing = document.getElementById("finale-blessing");
  const finaleCharEmoji = document.getElementById("finale-char-emoji");
  const finaleCharLabel = document.getElementById("finale-char-label");
  const finaleCharText = document.getElementById("finale-char-text");

  setupDialogEnhancements([characterDialog, messageDialog, finaleDialog]);

  // ---------- App State ----------
  let activeCharacterId = "santa";
  const discovered = new Set();
  let finaleShown = false;
  let pendingFinaleAfterMessage = false;
  let hasEnteredTown = false;
  let joyTimer = 0;

  let playerPos = new THREE.Vector3(0, 0, 8.6);
  let playerYaw = Math.PI; // Facing north toward the Grand Tree & Workshop
  let playerModel = null;

  let walkTarget = null;
  let pendingInteractLandmark = null;
  let nearestLandmark = null;

  // Orbit camera state
  let cameraYaw = 0; // behind player looking north (-Z)
  let cameraPitch = 0.44;
  let cameraDist = 14.5;
  const targetLook = new THREE.Vector3();

  // Keyboard & touch input state
  const pressedKeys = new Set();
  const touchDirs = new Set();

  // ---------- Build UI: Character Cards & Checklist ----------
  function renderCharacterCards() {
    characterGrid.innerHTML = "";
    Object.values(CHARACTERS).forEach((char) => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "char-card";
      btn.dataset.charId = char.id;
      btn.setAttribute("aria-pressed", String(char.id === activeCharacterId));

      const badge = document.createElement("span");
      badge.className = "char-badge";
      badge.style.background = `linear-gradient(135deg, ${char.accentColor}, ${char.softColor})`;
      badge.setAttribute("aria-hidden", "true");
      badge.textContent = char.emoji;

      const info = document.createElement("span");
      info.className = "char-info";

      const name = document.createElement("span");
      name.className = "char-name";
      name.textContent = char.fullName;

      const tagline = document.createElement("span");
      tagline.className = "char-tagline";
      tagline.textContent = char.tagline;

      info.append(name, tagline);
      btn.append(badge, info);

      btn.addEventListener("click", () => {
        Audio.unlock();
        selectCharacter(char.id, true);
      });

      characterGrid.appendChild(btn);
    });
  }

  function renderChecklist() {
    checklistItemsEl.innerHTML = "";
    LANDMARKS.forEach((lm) => {
      const li = document.createElement("li");
      const btn = document.createElement("button");
      btn.type = "button";
      const isDone = discovered.has(lm.id);
      btn.className = `checklist-item-btn${isDone ? " is-done" : ""}`;

      const main = document.createElement("span");
      main.className = "checklist-item-main";
      main.textContent = `${lm.icon} ${lm.title}`;

      const status = document.createElement("span");
      status.className = "checklist-status";
      status.setAttribute("aria-label", isDone ? "Discovered" : "Not yet visited");
      status.textContent = isDone ? "✅" : "○";

      btn.append(main, status);
      btn.addEventListener("click", () => {
        Audio.unlock();
        setChecklistOpen(false);
        navigateToLandmark(lm.id);
      });
      li.appendChild(btn);
      checklistItemsEl.appendChild(li);
    });
    hudProgressText.textContent = `${discovered.size} / ${LANDMARKS.length}`;
    btnFinale.hidden = discovered.size < LANDMARKS.length;
  }

  function setChecklistOpen(open) {
    checklistPanel.hidden = !open;
    btnChecklist.setAttribute("aria-expanded", String(open));
  }

  function updateAudioUI() {
    const muted = Audio.isMuted();
    hudAudioIcon.textContent = muted ? "🔇" : "🔊";
    btnAudio.setAttribute("aria-label", muted ? "Unmute holiday music" : "Mute holiday music");
    btnAudio.setAttribute("aria-pressed", String(muted));
    btnDialogAudio.setAttribute("aria-pressed", String(muted));
    dialogAudioLabel.textContent = muted ? "Music Off" : "Music On";
  }

  // ---------- Three.js Setup ----------
  let renderer;
  try {
    renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: "high-performance" });
  } catch (_err) {
    webglFallback.hidden = false;
    return;
  }

  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.setSize(window.innerWidth, window.innerHeight);
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.outputEncoding = THREE.sRGBEncoding;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.08;
  sceneContainer.appendChild(renderer.domElement);

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(50, window.innerWidth / window.innerHeight, 0.2, 220);

  const town = NP.buildTown(scene);
  const hitMeshes = town.landmarks.map((l) => l.hitMesh);

  // Subtle glowing click destination ring
  const destRing = new THREE.Mesh(
    new THREE.RingGeometry(0.42, 0.62, 28),
    new THREE.MeshBasicMaterial({
      color: 0xffd700,
      transparent: true,
      opacity: 0.78,
      side: THREE.DoubleSide,
      depthWrite: false,
    })
  );
  destRing.rotation.x = -Math.PI / 2;
  destRing.position.y = 0.08;
  destRing.visible = false;
  scene.add(destRing);

  function selectCharacter(id, triggerJoy = false) {
    if (!CHARACTERS[id]) return;
    activeCharacterId = id;
    const char = CHARACTERS[id];

    if (playerModel) {
      scene.remove(playerModel);
    }
    playerModel = NP.createCharacter(id);
    playerModel.position.copy(playerPos);
    playerModel.rotation.y = playerYaw;
    scene.add(playerModel);

    hudCharEmoji.textContent = char.emoji;
    hudCharName.textContent = char.name;

    characterGrid.querySelectorAll(".char-card").forEach((card) => {
      card.setAttribute("aria-pressed", String(card.dataset.charId === id));
    });

    if (triggerJoy) {
      joyTimer = 1.0;
      Audio.playSelect();
    }
  }

  // ---------- Navigation & Interactions ----------
  function computeApproachPoint(def) {
    // Prefer approaching from the side facing the player (clamped just outside collider)
    const dir = new THREE.Vector2(playerPos.x - def.x, playerPos.z - def.z);
    if (dir.lengthSq() < 0.01) {
      dir.set(0, 1);
    } else {
      dir.normalize();
    }
    const desiredDist = Math.min(def.interactRadius - 0.85, def.colliderRadius + 1.5);
    return new THREE.Vector3(def.x + dir.x * desiredDist, 0, def.z + dir.y * desiredDist);
  }

  function navigateToLandmark(landmarkId) {
    const def = LANDMARKS.find((l) => l.id === landmarkId);
    if (!def) return;

    const dist = Math.hypot(playerPos.x - def.x, playerPos.z - def.z);
    if (dist <= def.interactRadius) {
      interactWithLandmark(def.id);
      return;
    }

    const pt = computeApproachPoint(def);
    walkTarget = pt;
    pendingInteractLandmark = def;
    destRing.position.set(def.x, 0.08, def.z);
    destRing.visible = true;
  }

  let interactBusy = false;
  function interactWithLandmark(landmarkId) {
    if (interactBusy || isAnyModalOpen()) return;
    const def = LANDMARKS.find((l) => l.id === landmarkId);
    if (!def) return;

    interactBusy = true;
    walkTarget = null;
    pendingInteractLandmark = null;
    destRing.visible = false;

    // Face the landmark
    playerYaw = Math.atan2(def.x - playerPos.x, def.z - playerPos.z);
    if (playerModel) playerModel.rotation.y = playerYaw;

    const isNew = !discovered.has(def.id);
    if (isNew) {
      discovered.add(def.id);
      town.setLandmarkDiscovered(def.id);
      renderChecklist();
      if (discovered.size === LANDMARKS.length && !finaleShown) {
        pendingFinaleAfterMessage = true;
      }
    }

    joyTimer = 1.25;
    town.triggerLandmarkEffect(def.id);
    Audio.playInteract(def.id);

    const char = CHARACTERS[activeCharacterId];
    setTimeout(() => {
      interactBusy = false;
      messageIcon.textContent = def.icon;
      messageBadge.textContent = isNew ? "✨ New Discovery" : "❄️ Revisited";
      messageBadge.classList.toggle("is-revisit", !isNew);
      messageTitle.textContent = def.title;
      messageSubtitle.textContent = def.subtitle;
      messageBody.textContent = def.message;

      noteCharEmoji.textContent = char.emoji;
      noteCharLabel.textContent = char.noteLabel;
      noteCharText.textContent = def.characterNotes[activeCharacterId] || "";

      messageDialog.showModal();
    }, 340);
  }

  function showFinaleModal() {
    const char = CHARACTERS[activeCharacterId];
    finaleBlessing.textContent = FINALE_MESSAGES.blessing;
    finaleCharEmoji.textContent = char.emoji;
    finaleCharLabel.textContent = char.noteLabel;
    finaleCharText.textContent = FINALE_MESSAGES.characterClosing[activeCharacterId] || "";

    town.triggerFinaleBurst();
    Audio.playFinale();
    finaleDialog.showModal();
  }

  // ---------- Event Listeners ----------
  btnCharacter.addEventListener("click", () => {
    Audio.unlock();
    setChecklistOpen(false);
    characterDialog.showModal();
  });

  btnCharClose.addEventListener("click", () => closeTopLayer(characterDialog));
  btnStartExplore.addEventListener("click", () => {
    Audio.unlock();
    if (!hasEnteredTown) {
      hasEnteredTown = true;
      Audio.startMusic();
    }
    joyTimer = 0.9;
    Audio.playSelect();
    closeTopLayer(characterDialog);
  });

  btnMessageClose.addEventListener("click", () => closeTopLayer(messageDialog));
  btnMessageContinue.addEventListener("click", () => closeTopLayer(messageDialog));
  messageDialog.addEventListener("close", () => {
    if (pendingFinaleAfterMessage) {
      pendingFinaleAfterMessage = false;
      finaleShown = true;
      setTimeout(() => showFinaleModal(), 280);
    }
  });

  btnFinale.addEventListener("click", () => {
    Audio.unlock();
    showFinaleModal();
  });
  btnFinaleClose.addEventListener("click", () => closeTopLayer(finaleDialog));
  btnFinaleContinue.addEventListener("click", () => closeTopLayer(finaleDialog));
  btnLaunchFireworks.addEventListener("click", () => {
    Audio.unlock();
    town.triggerFinaleBurst();
    Audio.playFinale();
  });

  btnChecklist.addEventListener("click", () => {
    setChecklistOpen(checklistPanel.hidden);
  });
  btnChecklistClose.addEventListener("click", () => setChecklistOpen(false));
  document.addEventListener("pointerdown", (e) => {
    if (!checklistPanel.hidden && !checklistPanel.contains(e.target) && !btnChecklist.contains(e.target)) {
      setChecklistOpen(false);
    }
  });

  const handleToggleAudio = () => {
    Audio.toggleMute();
    updateAudioUI();
  };
  btnAudio.addEventListener("click", handleToggleAudio);
  btnDialogAudio.addEventListener("click", handleToggleAudio);

  btnInteract.addEventListener("click", () => {
    Audio.unlock();
    if (nearestLandmark) {
      interactWithLandmark(nearestLandmark.id);
    }
  });

  // Keyboard controls
  window.addEventListener("keydown", (e) => {
    if (e.code === "KeyM" && !e.metaKey && !e.ctrlKey && !e.altKey) {
      handleToggleAudio();
      return;
    }
    if (isAnyModalOpen()) return;

    if (["ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight", "Space"].includes(e.code)) {
      e.preventDefault();
    }
    pressedKeys.add(e.code);

    if ((e.code === "KeyE" || e.code === "Space") && nearestLandmark) {
      Audio.unlock();
      interactWithLandmark(nearestLandmark.id);
    }
  });

  window.addEventListener("keyup", (e) => {
    pressedKeys.delete(e.code);
  });

  window.addEventListener("blur", () => {
    pressedKeys.clear();
    touchDirs.clear();
  });

  // Touch D-pad
  document.querySelectorAll(".pad-btn").forEach((btn) => {
    const dir = btn.dataset.dir;
    const stop = () => touchDirs.delete(dir);
    btn.addEventListener("pointerdown", (e) => {
      e.preventDefault();
      Audio.unlock();
      walkTarget = null;
      pendingInteractLandmark = null;
      destRing.visible = false;
      touchDirs.add(dir);
    });
    btn.addEventListener("pointerup", stop);
    btn.addEventListener("pointercancel", stop);
    btn.addEventListener("pointerleave", stop);
  });

  // Pointer orbit, pinch zoom, hover tooltip, and tap-to-walk / tap-landmark
  const raycaster = new THREE.Raycaster();
  const pointerNdc = new THREE.Vector2();
  const activePointers = new Map();
  let pointerDownPos = null;
  let lastDragPos = null;
  let isDragging = false;
  let lastPinchDist = null;

  function setPointerNdc(clientX, clientY) {
    const rect = renderer.domElement.getBoundingClientRect();
    pointerNdc.x = ((clientX - rect.left) / rect.width) * 2 - 1;
    pointerNdc.y = -((clientY - rect.top) / rect.height) * 2 + 1;
  }

  function pickLandmark(clientX, clientY) {
    setPointerNdc(clientX, clientY);
    raycaster.setFromCamera(pointerNdc, camera);
    const hits = raycaster.intersectObjects(hitMeshes, false);
    if (hits.length > 0) {
      const id = hits[0].object.userData.landmarkId;
      return LANDMARKS.find((l) => l.id === id) || null;
    }
    return null;
  }

  function pickGround(clientX, clientY) {
    setPointerNdc(clientX, clientY);
    raycaster.setFromCamera(pointerNdc, camera);
    const hits = raycaster.intersectObject(town.groundMesh, false);
    return hits.length > 0 ? hits[0].point : null;
  }

  const canvasEl = renderer.domElement;
  canvasEl.addEventListener("pointerdown", (e) => {
    Audio.unlock();
    activePointers.set(e.pointerId, { x: e.clientX, y: e.clientY });
    canvasEl.setPointerCapture(e.pointerId);

    if (activePointers.size === 1) {
      pointerDownPos = { x: e.clientX, y: e.clientY };
      lastDragPos = { x: e.clientX, y: e.clientY };
      isDragging = false;
      lastPinchDist = null;
    } else if (activePointers.size === 2) {
      const pts = Array.from(activePointers.values());
      lastPinchDist = Math.hypot(pts[0].x - pts[1].x, pts[0].y - pts[1].y);
      isDragging = true;
    }
  });

  canvasEl.addEventListener("pointermove", (e) => {
    if (activePointers.has(e.pointerId)) {
      activePointers.set(e.pointerId, { x: e.clientX, y: e.clientY });
    }

    if (activePointers.size === 2) {
      const pts = Array.from(activePointers.values());
      const dist = Math.hypot(pts[0].x - pts[1].x, pts[0].y - pts[1].y);
      if (lastPinchDist !== null) {
        const delta = lastPinchDist - dist;
        cameraDist = Math.max(8.5, Math.min(28, cameraDist + delta * 0.04));
      }
      lastPinchDist = dist;
      return;
    }

    if (activePointers.size === 1 && lastDragPos) {
      const dx = e.clientX - lastDragPos.x;
      const dy = e.clientY - lastDragPos.y;
      if (!isDragging && pointerDownPos && Math.hypot(e.clientX - pointerDownPos.x, e.clientY - pointerDownPos.y) > 6) {
        isDragging = true;
      }
      if (isDragging) {
        cameraYaw -= dx * 0.0065;
        cameraPitch = Math.max(0.18, Math.min(1.08, cameraPitch + dy * 0.005));
      }
      lastDragPos = { x: e.clientX, y: e.clientY };
      hoverTooltip.hidden = true;
      return;
    }

    // Desktop hover feedback
    if (e.pointerType === "mouse" && !isAnyModalOpen()) {
      const lm = pickLandmark(e.clientX, e.clientY);
      if (lm) {
        canvasEl.style.cursor = "pointer";
        hoverTooltip.textContent = `${lm.icon} ${lm.title}`;
        hoverTooltip.style.left = `${e.clientX}px`;
        hoverTooltip.style.top = `${e.clientY}px`;
        hoverTooltip.hidden = false;
      } else {
        canvasEl.style.cursor = "grab";
        hoverTooltip.hidden = true;
      }
    }
  });

  function handlePointerEnd(e) {
    const wasTap = activePointers.size === 1 && !isDragging && pointerDownPos;
    activePointers.delete(e.pointerId);
    if (activePointers.size < 2) {
      lastPinchDist = null;
    }
    if (activePointers.size === 0) {
      lastDragPos = null;
      pointerDownPos = null;
      isDragging = false;
    }

    if (wasTap && !isAnyModalOpen()) {
      const lm = pickLandmark(e.clientX, e.clientY);
      if (lm) {
        navigateToLandmark(lm.id);
        return;
      }
      const pt = pickGround(e.clientX, e.clientY);
      if (pt) {
        const clamped = pt.clone();
        const r = Math.hypot(clamped.x, clamped.z);
        if (r > 23.5) {
          clamped.x = (clamped.x / r) * 23.5;
          clamped.z = (clamped.z / r) * 23.5;
        }
        walkTarget = clamped;
        pendingInteractLandmark = null;
        destRing.position.set(clamped.x, 0.08, clamped.z);
        destRing.visible = true;
      }
    }
  }

  canvasEl.addEventListener("pointerup", handlePointerEnd);
  canvasEl.addEventListener("pointercancel", handlePointerEnd);
  canvasEl.addEventListener("pointerleave", () => {
    hoverTooltip.hidden = true;
  });

  canvasEl.addEventListener(
    "wheel",
    (e) => {
      e.preventDefault();
      cameraDist = Math.max(8.5, Math.min(28, cameraDist + e.deltaY * 0.012));
    },
    { passive: false }
  );

  window.addEventListener("resize", () => {
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(window.innerWidth, window.innerHeight);
  });

  // ---------- Movement & Collision ----------
  function resolveCollisions(pos) {
    const playerRadius = 0.65;
    for (let i = 0; i < town.colliders.length; i += 1) {
      const c = town.colliders[i];
      const dx = pos.x - c.x;
      const dz = pos.z - c.z;
      const dist = Math.hypot(dx, dz);
      const minDist = c.radius + playerRadius;
      if (dist < minDist) {
        if (dist < 0.001) {
          pos.z += minDist;
        } else {
          const push = (minDist - dist) / dist;
          pos.x += dx * push;
          pos.z += dz * push;
        }
      }
    }
    const maxRadius = 23.8;
    const r = Math.hypot(pos.x, pos.z);
    if (r > maxRadius) {
      pos.x = (pos.x / r) * maxRadius;
      pos.z = (pos.z / r) * maxRadius;
    }
  }

  function shortestAngleDiff(current, target) {
    let diff = (target - current) % (Math.PI * 2);
    if (diff > Math.PI) diff -= Math.PI * 2;
    if (diff < -Math.PI) diff += Math.PI * 2;
    return diff;
  }

  // ---------- Animation Loop ----------
  const clock = new THREE.Clock();
  let elapsed = 0;

  function update(dt) {
    elapsed += dt;

    if (joyTimer > 0) {
      joyTimer = Math.max(0, joyTimer - dt);
    }

    const modalOpen = isAnyModalOpen();
    let moveX = 0;
    let moveZ = 0;

    if (!modalOpen) {
      const forward = pressedKeys.has("KeyW") || pressedKeys.has("ArrowUp") || touchDirs.has("up");
      const backward = pressedKeys.has("KeyS") || pressedKeys.has("ArrowDown") || touchDirs.has("down");
      const left = pressedKeys.has("KeyA") || pressedKeys.has("ArrowLeft") || touchDirs.has("left");
      const right = pressedKeys.has("KeyD") || pressedKeys.has("ArrowRight") || touchDirs.has("right");

      if (forward || backward || left || right) {
        // Cancel click-to-walk on manual movement
        walkTarget = null;
        pendingInteractLandmark = null;
        destRing.visible = false;

        const inputZ = (backward ? 1 : 0) - (forward ? 1 : 0);
        const inputX = (right ? 1 : 0) - (left ? 1 : 0);
        const len = Math.hypot(inputX, inputZ) || 1;
        const nx = inputX / len;
        const nz = inputZ / len;

        // Relative to cameraYaw
        const sinY = Math.sin(cameraYaw);
        const cosY = Math.cos(cameraYaw);
        moveX = nx * cosY + nz * sinY;
        moveZ = -nx * sinY + nz * cosY;
      } else if (walkTarget) {
        const dx = walkTarget.x - playerPos.x;
        const dz = walkTarget.z - playerPos.z;
        const dist = Math.hypot(dx, dz);

        if (pendingInteractLandmark) {
          const lmDist = Math.hypot(playerPos.x - pendingInteractLandmark.x, playerPos.z - pendingInteractLandmark.z);
          if (lmDist <= pendingInteractLandmark.interactRadius - 0.15) {
            const targetId = pendingInteractLandmark.id;
            interactWithLandmark(targetId);
          }
        }

        if (walkTarget) {
          if (dist < 0.4) {
            walkTarget = null;
            destRing.visible = false;
            if (pendingInteractLandmark) {
              const targetId = pendingInteractLandmark.id;
              interactWithLandmark(targetId);
            }
          } else {
            moveX = dx / dist;
            moveZ = dz / dist;

            // Smooth tangential steering around blocking colliders
            for (let i = 0; i < town.colliders.length; i += 1) {
              const c = town.colliders[i];
              if (pendingInteractLandmark && c.x === pendingInteractLandmark.x && c.z === pendingInteractLandmark.z) {
                continue;
              }
              const toCx = c.x - playerPos.x;
              const toCz = c.z - playerPos.z;
              const distC = Math.hypot(toCx, toCz);
              const avoidRadius = c.radius + 1.35;
              if (distC < avoidRadius && distC > 0.001) {
                const forwardDot = toCx * moveX + toCz * moveZ;
                if (forwardDot > 0) {
                  const nx = toCx / distC;
                  const nz = toCz / distC;
                  const t1x = -nz;
                  const t1z = nx;
                  const t2x = nz;
                  const t2z = -nx;
                  const d1 = t1x * dx + t1z * dz;
                  const d2 = t2x * dx + t2z * dz;
                  const useFirst = d1 > d2 + 0.01 ? true : d2 > d1 + 0.01 ? false : true;
                  const tx = useFirst ? t1x : t2x;
                  const tz = useFirst ? t1z : t2z;
                  const weight = 1 - Math.max(0, (distC - c.radius) / 1.35);
                  moveX = moveX * (1 - weight * 0.45) + tx * (weight * 1.45);
                  moveZ = moveZ * (1 - weight * 0.45) + tz * (weight * 1.45);
                  const mLen = Math.hypot(moveX, moveZ) || 1;
                  moveX /= mLen;
                  moveZ /= mLen;
                }
              }
            }
          }
        }
      }
    }

    const isMoving = Math.hypot(moveX, moveZ) > 0.05;
    if (isMoving) {
      const speed = CHARACTERS[activeCharacterId].speed;
      playerPos.x += moveX * speed * dt;
      playerPos.z += moveZ * speed * dt;
      resolveCollisions(playerPos);

      const targetYaw = Math.atan2(moveX, moveZ);
      playerYaw += shortestAngleDiff(playerYaw, targetYaw) * Math.min(1, dt * 11);
      Audio.playStep();
    }

    if (playerModel) {
      playerModel.position.copy(playerPos);
      playerModel.rotation.y = playerYaw;
      playerModel.animate(dt, elapsed, isMoving, joyTimer);
    }

    // Pulse destination marker
    if (destRing.visible) {
      const s = 1 + Math.sin(elapsed * 6) * 0.12;
      destRing.scale.set(s, s, 1);
    }

    // Gentle orbit when still on initial welcome character picker
    if (!hasEnteredTown && characterDialog.open) {
      cameraYaw += dt * 0.14;
    }

    // Update proximity prompt
    let closest = null;
    let closestDist = Infinity;
    for (let i = 0; i < LANDMARKS.length; i += 1) {
      const lm = LANDMARKS[i];
      const d = Math.hypot(playerPos.x - lm.x, playerPos.z - lm.z);
      if (d <= lm.interactRadius && d < closestDist) {
        closest = lm;
        closestDist = d;
      }
    }
    nearestLandmark = closest;

    if (nearestLandmark && !modalOpen) {
      interactIcon.textContent = nearestLandmark.icon;
      const prefix = discovered.has(nearestLandmark.id) ? "Revisit" : "Visit";
      interactLabel.textContent = `${prefix} ${nearestLandmark.title}`;
      btnInteract.hidden = false;
    } else {
      btnInteract.hidden = true;
    }

    // Smooth camera orbit follow
    targetLook.set(playerPos.x, 1.85, playerPos.z);
    const camX = targetLook.x + Math.sin(cameraYaw) * Math.cos(cameraPitch) * cameraDist;
    const camY = targetLook.y + Math.sin(cameraPitch) * cameraDist;
    const camZ = targetLook.z + Math.cos(cameraYaw) * Math.cos(cameraPitch) * cameraDist;

    camera.position.lerp(new THREE.Vector3(camX, camY, camZ), Math.min(1, dt * 7.5));
    camera.lookAt(targetLook);

    town.update(dt, elapsed);
    renderer.render(scene, camera);
  }

  function loop() {
    requestAnimationFrame(loop);
    const dt = Math.min(0.05, clock.getDelta());
    update(dt);
  }

  // ---------- Init ----------
  renderCharacterCards();
  renderChecklist();
  updateAudioUI();
  selectCharacter("santa", false);

  // Place camera immediately so opening frame looks magical behind Santa & the Tree
  camera.position.set(0, 8.2, 22.0);
  camera.lookAt(0, 2.2, 2);

  // Open character picker on load
  characterDialog.showModal();
  loop();
})();
