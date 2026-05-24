/**
 * Aventura Eclipse — Plataformas + combate final en nave
 */
(function () {
  "use strict";

  const STORAGE = "eclipse-adventure-v3";
  const canvas = document.getElementById("game-canvas");
  const ctx = canvas.getContext("2d");
  const W = canvas.width;
  const H = canvas.height;
  const PHYS = { g: 0.52, jump: -12.2, move: 5.2, friction: 0.78, maxVy: 15 };

  const $ = (s) => document.querySelector(s);
  const overlay = $("#overlay");
  const overlayPanel = $("#overlay-panel");
  const overlayTag = $("#overlay-tag");
  const overlayTitle = $("#overlay-title");
  const overlayBody = $("#overlay-body");
  const overlayChoices = $("#overlay-choices");
  const overlayBtn = $("#overlay-btn");
  const hudHint = $("#hud-hint");
  const hudHearts = $("#hud-hearts");
  const hudLevel = $("#hud-level");
  const hudName = $("#hud-name");
  const touchControls = $("#touch-controls");

  let progress = loadProgress();
  let levelIndex = 0;
  let level = null;
  let animId = null;
  let lastTime = 0;
  let paused = false;
  let mode = "level";
  let overlayOpen = false;

  const keys = { left: false, right: false, jump: false, read: false, fire: false };
  let keyHandlers = null;

  const player = {
    x: 0, y: 0, w: 42, h: 52,
    vx: 0, vy: 0,
    onGround: false, facing: 1, anim: 0, invuln: 0,
  };

  let camX = 0;
  let nearSign = null;
  let nearGate = null;
  let shooter = null;

  function loadProgress() {
    try {
      const r = localStorage.getItem(STORAGE);
      return r
        ? JSON.parse(r)
        : { unlocked: 1, completed: [], bossUnlocked: false, bossBeat: false };
    } catch {
      return { unlocked: 1, completed: [], bossUnlocked: false, bossBeat: false };
    }
  }

  function saveProgress() {
    localStorage.setItem(STORAGE, JSON.stringify(progress));
    refreshMenu();
  }

  function refreshMenu() {
    const sel = $("#level-select");
    sel.innerHTML = "";
    GameData.LEVELS.forEach((lv, i) => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "level-btn";
      btn.textContent = lv.id;
      const unlocked = lv.id <= progress.unlocked;
      if (progress.completed.includes(lv.id)) btn.classList.add("completed");
      if (unlocked) btn.classList.add("unlocked");
      else btn.classList.add("locked");
      if (!unlocked) btn.disabled = true;
      btn.addEventListener("click", () => { if (unlocked) startLevel(i); });
      sel.appendChild(btn);
    });

    const bossBtn = document.createElement("button");
    const canBoss = progress.completed.includes(5);
    bossBtn.type = "button";
    bossBtn.className = "level-btn boss" + (canBoss ? " unlocked" : " locked");
    bossBtn.textContent = progress.bossBeat ? "🏆" : "👾";
    bossBtn.title = progress.bossUnlocked
      ? "Combate en nave"
      : "Desbloquear jefe (5 preguntas)";
    bossBtn.disabled = !canBoss;
    if (progress.bossBeat) bossBtn.classList.add("completed");
    bossBtn.addEventListener("click", () => {
      if (!canBoss) return;
      if (progress.bossUnlocked) startShooter();
      else startBossUnlock();
    });
    sel.appendChild(bossBtn);

    const cont = $("#btn-continue");
    if (progress.unlocked > 1 || progress.completed.length) cont.classList.remove("hidden");
  }

  function setTouchMode(m) {
    touchControls.classList.toggle("mode-shooter", m === "shooter");
    touchControls.classList.toggle("mode-platform", m !== "shooter");
  }

  function showScreen(id) {
    document.querySelectorAll(".screen").forEach((s) => s.classList.remove("active"));
    $(`#screen-${id}`).classList.add("active");
  }

  function showMenu() {
    stopGame();
    showScreen("menu");
    setTouchMode("menu");
  }

  function cloneLevel(src) {
    const L = JSON.parse(JSON.stringify(src));
    L.gates = L.gates.map((g) => ({ ...g, cleared: false, touching: false }));
    L.barriers = (L.barriers || []).map((b) => ({ ...b }));
    L.signs = L.signs.map((s) => ({ ...s, read: false }));
    L.movingPlatforms = (L.movingPlatforms || []).map((mp) => ({ ...mp }));
    L.hazards = (L.hazards || []).map((h) => ({ ...h }));
    L._completing = false;
    return L;
  }

  function resetPlayer(spawn) {
    player.x = spawn.x;
    player.y = spawn.y;
    player.vx = player.vy = 0;
    player.onGround = false;
    player.facing = 1;
    player.anim = 0;
    player.invuln = 0;
    camX = 0;
  }

  function startLevel(i) {
    levelIndex = i;
    mode = "level";
    level = cloneLevel(GameData.LEVELS[i]);
    resetPlayer(level.spawn);
    paused = false;
    hudLevel.textContent = `Nivel ${level.id}`;
    hudName.textContent = level.name;
    updateHearts(3);
    showScreen("game");
    setTouchMode("platform");
    hudHint.textContent = "Evita pinchos ☠ y meteoritos ☄ — lee carteles 📋";
    startLoop();
  }

  function updateHearts(n) {
    hudHearts.textContent = "❤️".repeat(Math.max(0, n));
  }

  // —— Overlay ——
  function openOverlay(opts) {
    paused = true;
    overlayOpen = true;
    overlayPanel.className = "overlay-panel " + (opts.className || "");
    overlayTag.textContent = opts.tag || "";
    overlayTitle.textContent = opts.title || "";
    overlayBody.textContent = opts.body || "";
    overlayChoices.innerHTML = "";
    overlayChoices.classList.toggle("hidden", !opts.choices);

    if (opts.choices) {
      overlayBtn.classList.add("hidden");
      opts.choices.forEach((text, i) => {
        const b = document.createElement("button");
        b.type = "button";
        b.className = "btn-choice";
        b.textContent = text;
        b.addEventListener("click", () => opts.onPick(i, b));
        overlayChoices.appendChild(b);
      });
    } else {
      overlayBtn.classList.remove("hidden");
      overlayBtn.textContent = opts.btnText || "Continuar";
      overlayBtn.onclick = () => {
        closeOverlay();
        if (opts.onClose) opts.onClose();
      };
    }
    overlay.classList.remove("hidden");
  }

  function closeOverlay() {
    overlay.classList.add("hidden");
    overlayBtn.onclick = null;
    overlayOpen = false;
    paused = false;
    if (level?.gates) level.gates.forEach((g) => (g.touching = false));
  }

  function readSign(sign) {
    const data = GameData.SIGNS[sign.id];
    if (!data) return;
    sign.read = true;
    openOverlay({
      className: "sign-style",
      tag: "Cartel",
      title: data.title,
      body: data.body,
      btnText: "¡Entendido!",
    });
  }

  function askGate(gate) {
    if (overlayOpen || gate.cleared) return;
    const q = GameData.QUESTIONS[gate.q];
    if (!q) return;
    openOverlay({
      tag: "Pregunta",
      title: "Para seguir, responde:",
      body: q.q,
      choices: q.options,
      onPick: (i, btn) => {
        if (i === q.correct) {
          gate.cleared = true;
          gate.touching = false;
          closeOverlay();
          hudHint.textContent = "¡Puerta abierta! Sigue hacia la SALIDA verde →";
        } else {
          btn.classList.add("wrong");
          overlayBody.textContent = q.tip;
        }
      },
    });
  }

  // —— Desbloqueo jefe (preguntas ANTES del combate) ——
  function startBossUnlock() {
    showScreen("game");
    setTouchMode("platform");
    hudLevel.textContent = "Hangar";
    hudName.textContent = "Activar nave";
    updateHearts(3);
    openOverlay({
      className: "boss-style",
      tag: "Antes del jefe",
      title: "Activa la nave",
      body: "Responde 5 preguntas. Si las aciertas, podrás luchar contra el Guardián en la nave.",
      btnText: "Empezar prueba",
      onClose: () => showBossUnlockQuestion(0),
    });
  }

  function showBossUnlockQuestion(idx) {
    if (idx >= GameData.BOSS_UNLOCK_QUESTIONS.length) {
      progress.bossUnlocked = true;
      saveProgress();
      openOverlay({
        className: "boss-style",
        tag: "Listo",
        title: "Nave activada",
        body: "Pulsa el botón del jefe (👾) otra vez para empezar el combate.",
        btnText: "¡A la batalla!",
        onClose: startShooter,
      });
      return;
    }
    const q = GameData.BOSS_UNLOCK_QUESTIONS[idx];
    openOverlay({
      className: "boss-style",
      tag: `Pregunta ${idx + 1} de 5`,
      title: "Repaso",
      body: q.q,
      choices: q.options,
      onPick: (i, btn) => {
        if (i === q.correct) {
          closeOverlay();
          showBossUnlockQuestion(idx + 1);
        } else {
          btn.classList.add("wrong");
          overlayBody.textContent = q.tip;
        }
      },
    });
  }

  // —— Combate nave (shooter) ——
  function startShooter() {
    mode = "shooter";
    level = null;
    paused = false;
    shooter = {
      ship: { x: W / 2 - 28, y: H - 95, w: 56, h: 48, lives: 3, invuln: 0 },
      bullets: [],
      boss: {
        x: W / 2, y: 95, w: 110, h: 90,
        hp: 120, maxHp: 120,
        vx: 2.8, dir: 1,
        shootTimer: 0,
        pattern: 0,
      },
      enemyShots: [],
      particles: [],
      fireCd: 0,
      win: false,
    };
    hudLevel.textContent = "Jefe final";
    hudName.textContent = "Guardián del Eclipse";
    updateHearts(3);
    showScreen("game");
    setTouchMode("shooter");
    hudHint.textContent = "← → mover · Espacio o 🔫 disparar";
    startLoop();
  }

  function updateShooter(dt) {
    const s = shooter;
    const ship = s.ship;
    const boss = s.boss;

    if (ship.invuln > 0) ship.invuln -= dt;

    const spd = 6.5;
    if (keys.left) ship.x -= spd * dt;
    if (keys.right) ship.x += spd * dt;
    ship.x = Math.max(20, Math.min(W - ship.w - 20, ship.x));

    if (s.fireCd > 0) s.fireCd -= dt;
    if (keys.fire && s.fireCd <= 0) {
      s.bullets.push({
        x: ship.x + ship.w / 2 - 3,
        y: ship.y,
        w: 6,
        h: 16,
        vy: -14,
      });
      s.fireCd = 7;
    }

    s.bullets.forEach((b) => (b.y += b.vy * dt));
    s.bullets = s.bullets.filter((b) => b.y > -30);

    boss.x += boss.vx * boss.dir * dt;
    if (boss.x < 80 || boss.x > W - 80) boss.dir *= -1;

    boss.shootTimer -= dt;
    if (boss.shootTimer <= 0) {
      boss.shootTimer = 55 - boss.pattern * 5;
      boss.pattern = (boss.pattern + 1) % 4;
      const px = ship.x + ship.w / 2;
      const ang = Math.atan2(ship.y - boss.y, px - boss.x);
      s.enemyShots.push({
        x: boss.x,
        y: boss.y + 40,
        vx: Math.cos(ang) * 4.5,
        vy: Math.sin(ang) * 4.5,
        r: 8,
      });
      if (boss.pattern % 2 === 0) {
        s.enemyShots.push({
          x: boss.x - 30,
          y: boss.y + 50,
          vx: -2.5,
          vy: 4,
          r: 7,
        });
        s.enemyShots.push({
          x: boss.x + 30,
          y: boss.y + 50,
          vx: 2.5,
          vy: 4,
          r: 7,
        });
      }
    }

    s.enemyShots.forEach((shot) => {
      shot.x += shot.vx * dt;
      shot.y += shot.vy * dt;
    });
    s.enemyShots = s.enemyShots.filter((sh) => sh.y < H + 40 && sh.x > -40 && sh.x < W + 40);

    s.bullets.forEach((b) => {
      const bx = b.x + b.w / 2;
      const by = b.y;
      if (
        bx > boss.x - boss.w / 2 &&
        bx < boss.x + boss.w / 2 &&
        by < boss.y + boss.h / 2 &&
        by > boss.y - boss.h / 2
      ) {
        boss.hp -= 8;
        b.y = -999;
        spawnParticles(bx, by, "#ea80fc", 6);
        boss.shake = 8;
      }
    });
    s.bullets = s.bullets.filter((b) => b.y > -50);

    if (ship.invuln <= 0) {
      for (const sh of s.enemyShots) {
        if (circleRectHit(sh.x, sh.y, sh.r, ship)) {
          ship.lives--;
          ship.invuln = 90;
          updateHearts(ship.lives);
          spawnParticles(ship.x + ship.w / 2, ship.y + ship.h / 2, "#ff8a65", 10);
          s.enemyShots = s.enemyShots.filter((e) => e !== sh);
          if (ship.lives <= 0) gameOverShooter();
          break;
        }
      }
    }

    s.particles.forEach((p) => {
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.life -= dt;
    });
    s.particles = s.particles.filter((p) => p.life > 0);

    if (boss.hp <= 0 && !s.win) {
      s.win = true;
      winShooter();
    }
    if (boss.shake > 0) boss.shake -= dt;
  }

  function circleRectHit(cx, cy, r, rect) {
    const nx = Math.max(rect.x, Math.min(cx, rect.x + rect.w));
    const ny = Math.max(rect.y, Math.min(cy, rect.y + rect.h));
    return (cx - nx) ** 2 + (cy - ny) ** 2 < r * r;
  }

  function spawnParticles(x, y, color, n) {
    for (let i = 0; i < n; i++) {
      shooter.particles.push({
        x, y,
        vx: (Math.random() - 0.5) * 6,
        vy: (Math.random() - 0.5) * 6,
        life: 25 + Math.random() * 15,
        color,
      });
    }
  }

  function gameOverShooter() {
    paused = true;
    stopGame();
    openOverlay({
      className: "boss-style",
      tag: "Fin",
      title: "Perdiste una vida",
      body: "Vuelve a intentarlo. Esquiva los rayos y no dejes de disparar.",
      btnText: "Reintentar",
      onClose: startShooter,
    });
  }

  function winShooter() {
    paused = true;
    stopGame();
    progress.bossBeat = true;
    saveProgress();
    openOverlay({
      className: "boss-style",
      tag: "Fin",
      title: "¡Ganaste!",
      body: "Derrotaste al Guardián. Ya sabes cómo funcionan los eclipses.",
      btnText: "Celebrar",
      onClose: showMenu,
    });
  }

  // —— Input ——
  function bindKeys() {
    unbindKeys();
    const down = (e) => {
      if (mode === "shooter") {
        if (e.code === "ArrowLeft" || e.code === "KeyA") keys.left = true;
        if (e.code === "ArrowRight" || e.code === "KeyD") keys.right = true;
        if (e.code === "Space" || e.code === "KeyZ" || e.code === "KeyX") {
          keys.fire = true;
          e.preventDefault();
        }
        return;
      }
      if (e.code === "ArrowLeft" || e.code === "KeyA") keys.left = true;
      if (e.code === "ArrowRight" || e.code === "KeyD") keys.right = true;
      if (e.code === "ArrowUp" || e.code === "Space" || e.code === "KeyW") {
        keys.jump = true;
        e.preventDefault();
      }
      if (e.code === "KeyE") tryRead();
    };
    const up = (e) => {
      if (e.code === "ArrowLeft" || e.code === "KeyA") keys.left = false;
      if (e.code === "ArrowRight" || e.code === "KeyD") keys.right = false;
      if (e.code === "ArrowUp" || e.code === "Space" || e.code === "KeyW") keys.jump = false;
      if (e.code === "Space" || e.code === "KeyZ" || e.code === "KeyX") keys.fire = false;
    };
    document.addEventListener("keydown", down);
    document.addEventListener("keyup", up);
    keyHandlers = { down, up };

    document.querySelectorAll(".touch-btn").forEach((btn) => {
      const k = btn.dataset.key;
      if (k === "read") {
        btn.addEventListener("pointerdown", (e) => { e.preventDefault(); tryRead(); });
        return;
      }
      if (k === "fire") {
        const start = (e) => { e.preventDefault(); keys.fire = true; };
        const end = () => { keys.fire = false; };
        btn.addEventListener("pointerdown", start);
        btn.addEventListener("pointerup", end);
        btn.addEventListener("pointerleave", end);
        return;
      }
      const start = (e) => { e.preventDefault(); keys[k] = true; };
      const end = () => { keys[k] = false; };
      btn.addEventListener("pointerdown", start);
      btn.addEventListener("pointerup", end);
      btn.addEventListener("pointerleave", end);
    });
  }

  function unbindKeys() {
    if (keyHandlers) {
      document.removeEventListener("keydown", keyHandlers.down);
      document.removeEventListener("keyup", keyHandlers.up);
      keyHandlers = null;
    }
    Object.keys(keys).forEach((k) => (keys[k] = false));
  }

  function tryRead() {
    if (paused || mode !== "level") return;
    if (nearSign) readSign(nearSign);
    else if (nearGate && !nearGate.cleared) askGate(nearGate);
  }

  // —— Física nivel ——
  function getMovingPlatforms() {
    return (level.movingPlatforms || []).map((mp) => ({
      x: mp.x, y: mp.y, w: mp.w, h: mp.h,
    }));
  }

  function solids() {
    const r = level.platforms.map((p) => ({ x: p.x, y: p.y, w: p.w, h: p.h }));
    r.push(...getMovingPlatforms());
    (level.barriers || []).forEach((b) => {
      if (!level.gates[b.gate]?.cleared) {
        r.push(b.full ? { x: b.x, y: 0, w: b.w, h: H } : { x: b.x, y: b.y, w: b.w, h: b.h });
      }
    });
    return r;
  }

  function updateMovingPlatforms(dt) {
    (level.movingPlatforms || []).forEach((mp) => {
      mp.x += mp.dir * mp.speed * dt;
      if (mp.x <= mp.minX) { mp.x = mp.minX; mp.dir = 1; }
      if (mp.x >= mp.maxX) { mp.x = mp.maxX; mp.dir = -1; }
    });
  }

  function updateHazards(dt) {
    (level.hazards || []).forEach((h) => {
      if (h.type === "meteor") {
        h.x += h.vx * dt;
        h.y += h.vy * dt;
        if (h.y > H + 60) {
          h.y = -40 - Math.random() * 80;
          h.x = camX + 200 + Math.random() * (W - 400);
        }
      }
    });
  }

  function checkHazardHits() {
    if (player.invuln > 0) {
      player.invuln -= 1;
      return;
    }
    for (const h of level.hazards || []) {
      if (h.type === "spike" && overlap(player, h)) hurtPlayer("¡Pinchos! Ten más cuidado.");
      if (h.type === "meteor") {
        const mx = h.x - h.r;
        const my = h.y - h.r;
        if (overlap(player, { x: mx, y: my, w: h.r * 2, h: h.r * 2 })) {
          hurtPlayer("¡Meteorito! Esquiva o espera que pase.");
        }
      }
    }
  }

  function hurtPlayer(msg) {
    player.invuln = 70;
    respawn();
    hudHint.textContent = msg;
  }

  function updatePlayer(dt) {
    if (keys.left) { player.vx = -PHYS.move; player.facing = -1; }
    else if (keys.right) { player.vx = PHYS.move; player.facing = 1; }
    else player.vx *= PHYS.friction;

    if (keys.jump && player.onGround) {
      player.vy = PHYS.jump;
      player.onGround = false;
      keys.jump = false;
    }

    player.vy = Math.min(player.vy + PHYS.g * dt, PHYS.maxVy);
    player.onGround = false;

    moveAxis(player, player.vx * dt, 0);
    moveAxis(player, 0, player.vy * dt);

    if (Math.abs(player.vx) > 0.5 && player.onGround) player.anim += 0.2 * dt;
    if (player.y > H + 60) respawn();

    camX = Math.max(0, Math.min(player.x - W * 0.32, level.width - W));
  }

  function respawn() {
    player.x = level.spawn.x;
    player.y = level.spawn.y;
    player.vx = player.vy = 0;
  }

  function moveAxis(ent, dx, dy) {
    ent.x += dx;
    for (const s of solids()) resolve(ent, s, "x");
    ent.y += dy;
    for (const s of solids()) resolve(ent, s, "y");
  }

  function resolve(ent, s, axis) {
    if (!overlap(ent, s)) return;
    if (axis === "x") {
      if (ent.vx > 0) ent.x = s.x - ent.w;
      else if (ent.vx < 0) ent.x = s.x + s.w;
    } else {
      if (ent.vy > 0) {
        ent.y = s.y - ent.h;
        ent.vy = 0;
        ent.onGround = true;
      } else if (ent.vy < 0) ent.y = s.y + s.h;
    }
  }

  function overlap(a, b) {
    return a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y;
  }

  function checkInteractions() {
    nearSign = null;
    nearGate = null;

    let bestSignDist = 48;
    for (const sign of level.signs) {
      const d = distToRect(player, sign);
      if (d < bestSignDist) { bestSignDist = d; nearSign = sign; }
    }

    for (const gate of level.gates) {
      if (gate.cleared) continue;
      if (overlap(player, expandRect(gate, 12))) {
        nearGate = gate;
        if (!gate.touching && !overlayOpen) {
          gate.touching = true;
          askGate(gate);
        }
      } else gate.touching = false;
    }

    const allClear = level.gates.every((g) => g.cleared);
    const atExit = overlap(player, level.exit);

    if (atExit && allClear) {
      if (!level._completing) { level._completing = true; completeLevel(); }
      return;
    }

    if (nearGate) hudHint.textContent = "⭐ Responde en el portal";
    else if (nearSign) {
      hudHint.textContent = nearSign.read ? "📋 Cartel leído" : "📋 Pulsa E para leer";
    } else if (atExit && !allClear) {
      hudHint.textContent = "⚠️ Abre el portal ⭐ antes de salir";
    } else if (allClear) {
      hudHint.textContent = "→ SALIDA verde al final del recorrido";
    } else {
      hudHint.textContent = "☄ Meteoritos y ☠ pinchos — portal ⭐ obligatorio";
    }
  }

  function expandRect(r, pad) {
    return { x: r.x - pad, y: r.y - pad, w: r.w + pad * 2, h: r.h + pad * 2 };
  }

  function distToRect(p, r) {
    const cx = Math.max(r.x, Math.min(p.x + p.w / 2, r.x + r.w));
    const cy = Math.max(r.y, Math.min(p.y + p.h / 2, r.y + r.h));
    return Math.hypot(p.x + p.w / 2 - cx, p.y + p.h / 2 - cy);
  }

  function completeLevel() {
    paused = true;
    stopGame();
    if (!progress.completed.includes(level.id)) progress.completed.push(level.id);
    if (level.id >= progress.unlocked) progress.unlocked = Math.min(5, level.id + 1);
    saveProgress();

    const next = level.id < 5;
    openOverlay({
      tag: "Bien hecho",
      title: `¡${level.name} completado!`,
      body: level.id === 5
        ? "¡Último nivel! Ve al menú, pulsa 👾: primero 5 preguntas del hangar, luego combate en nave."
        : next
          ? "Más obstáculos te esperan en el siguiente mundo."
          : "Sigue avanzando.",
      btnText: next ? "Siguiente nivel" : "Al menú",
      onClose: () => {
        if (next) startLevel(levelIndex + 1);
        else showMenu();
      },
    });
  }

  // —— Bucle ——
  function startLoop() {
    stopGame();
    bindKeys();
    lastTime = performance.now();
    function frame(now) {
      const dt = Math.min((now - lastTime) / 16.67, 2.5);
      lastTime = now;
      if (!paused) {
        if (mode === "level") {
          updateMovingPlatforms(dt);
          updateHazards(dt);
          updatePlayer(dt);
          checkHazardHits();
          checkInteractions();
        } else if (mode === "shooter") {
          updateShooter(dt);
        }
      }
      if (mode === "level") drawLevel();
      else drawShooter();
      animId = requestAnimationFrame(frame);
    }
    animId = requestAnimationFrame(frame);
  }

  function stopGame() {
    if (animId) cancelAnimationFrame(animId);
    animId = null;
    unbindKeys();
  }

  // ═══════════════════════════════════════
  // DIBUJO
  // ═══════════════════════════════════════
  function drawBg(theme, cam) {
    const themes = {
      observatory: { sky: ["#1a237e", "#0d1440", "#060818"], hills: ["#2d3a6e", "#1e2850"] },
      solar: { sky: ["#ff8f00", "#e65100", "#4a148c"], hills: ["#f57c00", "#bf360c"] },
      lunar: { sky: ["#4a148c", "#311b92", "#0a0618"], hills: ["#6a1b9a", "#4a148c"] },
      orbit: { sky: ["#0d47a1", "#01579b", "#000a14"], hills: ["#1565c0", "#0d47a1"] },
      tower: { sky: ["#263238", "#37474f", "#0a0e12"], hills: ["#455a64", "#263238"] },
      boss: { sky: ["#1a0a2e", "#4a148c", "#0a0510"], hills: ["#311b92", "#1a0a2e"] },
    };
    const t = themes[theme] || themes.boss;
    const g = ctx.createLinearGradient(0, 0, 0, H);
    g.addColorStop(0, t.sky[0]);
    g.addColorStop(0.45, t.sky[1]);
    g.addColorStop(1, t.sky[2]);
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, W, H);
    for (let i = 0; i < 35; i++) {
      const x = ((i * 97 + cam * 0.25) % (W + 50)) - 25;
      const y = (i * 43) % (H * 0.55);
      ctx.globalAlpha = 0.25 + (i % 4) * 0.1;
      ctx.fillStyle = "#fff";
      ctx.beginPath();
      ctx.arc(x, y, 1 + (i % 2), 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1;
    for (let i = 0; i < 4; i++) {
      const px = ((i * 320 - cam * 0.3) % (W + 400)) - 200;
      const hillH = 80 + i * 25;
      ctx.fillStyle = t.hills[i % 2];
      ctx.beginPath();
      ctx.moveTo(px, H);
      ctx.lineTo(px + 180, H - hillH);
      ctx.lineTo(px + 360, H);
      ctx.fill();
    }
  }

  function drawPlatform(pl, theme) {
    const colors = {
      observatory: ["#7986cb", "#5c6bc0"],
      solar: ["#ffb74d", "#f57c00"],
      lunar: ["#b39ddb", "#7e57c2"],
      orbit: ["#4fc3f7", "#0288d1"],
      tower: ["#90a4ae", "#546e7a"],
      moving: ["#81d4fa", "#4fc3f7"],
    };
    const c = pl._moving ? colors.moving : colors[theme] || colors.observatory;
    const g = ctx.createLinearGradient(pl.x, pl.y, pl.x, pl.y + pl.h);
    g.addColorStop(0, c[0]);
    g.addColorStop(1, c[1]);
    ctx.fillStyle = g;
    ctx.fillRect(pl.x, pl.y, pl.w, pl.h);
    ctx.fillStyle = "rgba(255,255,255,0.25)";
    ctx.fillRect(pl.x, pl.y, pl.w, 4);
  }

  function drawSpike(h) {
    ctx.fillStyle = "#c62828";
    for (let i = 0; i < h.w; i += 14) {
      ctx.beginPath();
      ctx.moveTo(h.x + i, h.y + h.h);
      ctx.lineTo(h.x + i + 7, h.y);
      ctx.lineTo(h.x + i + 14, h.y + h.h);
      ctx.fill();
    }
  }

  function drawMeteor(h) {
    const g = ctx.createRadialGradient(h.x, h.y, 0, h.x, h.y, h.r);
    g.addColorStop(0, "#ffcc80");
    g.addColorStop(0.6, "#e65100");
    g.addColorStop(1, "rgba(230, 81, 0, 0)");
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(h.x, h.y, h.r, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "rgba(0,0,0,0.2)";
    ctx.beginPath();
    ctx.arc(h.x - 3, h.y - 2, h.r * 0.35, 0, Math.PI * 2);
    ctx.fill();
  }

  function drawSign(sign) {
    ctx.fillStyle = "#5d4037";
    ctx.fillRect(sign.x + 25, sign.y + 50, 8, 40);
    ctx.fillStyle = sign.read ? "#2e7d32" : "#1565c0";
    ctx.fillRect(sign.x, sign.y, 60, 52);
    ctx.strokeStyle = "#fff";
    ctx.lineWidth = 2;
    ctx.strokeRect(sign.x + 4, sign.y + 4, 52, 44);
    ctx.fillStyle = "#fff";
    ctx.font = "700 11px Nunito";
    ctx.textAlign = "center";
    ctx.fillText("INFO", sign.x + 30, sign.y + 28);
  }

  function drawGate(gate) {
    const cx = gate.x + gate.w / 2;
    const cy = gate.y + gate.h / 2;
    const pulse = 0.75 + Math.sin(performance.now() / 280) * 0.2;
    ctx.globalAlpha = gate.cleared ? 0.35 : pulse;
    ctx.fillStyle = gate.cleared ? "#69f0ae" : "#ffd54f";
    ctx.beginPath();
    ctx.arc(cx, cy, 34, 0, Math.PI * 2);
    ctx.fill();
    ctx.globalAlpha = 1;
    ctx.fillStyle = "#1a1000";
    ctx.font = "800 20px Fredoka";
    ctx.textAlign = "center";
    ctx.fillText(gate.cleared ? "✓" : "?", cx, cy + 7);
  }

  function drawBarrier(bar) {
    if (level.gates[bar.gate]?.cleared) return;
    const y = bar.full ? 0 : bar.y;
    const h = bar.full ? H : bar.h;
    ctx.fillStyle = "rgba(183, 28, 28, 0.88)";
    ctx.fillRect(bar.x, y, bar.w, h);
    ctx.fillStyle = "#ffcdd2";
    ctx.font = "800 12px Fredoka";
    ctx.textAlign = "center";
    ctx.save();
    ctx.translate(bar.x + bar.w / 2, H / 2);
    ctx.rotate(-Math.PI / 2);
    ctx.fillText("BLOQUEADO", 0, 0);
    ctx.restore();
  }

  function drawExit(ex) {
    const glow = 0.65 + Math.sin(performance.now() / 350) * 0.2;
    ctx.globalAlpha = glow;
    ctx.fillStyle = "#69f0ae";
    ctx.fillRect(ex.x, ex.y, ex.w, ex.h);
    ctx.globalAlpha = 1;
    ctx.fillStyle = "#e8f5e9";
    ctx.font = "700 14px Fredoka";
    ctx.textAlign = "center";
    ctx.fillText("SALIDA", ex.x + ex.w / 2, ex.y + ex.h / 2 + 5);
  }

  function drawAstronaut(ent) {
    if (ent.invuln > 0 && Math.floor(ent.invuln / 4) % 2 === 0) ctx.globalAlpha = 0.45;
    const x = ent.x, y = ent.y, f = ent.facing;
    const walk = ent.onGround && Math.abs(ent.vx) > 0.3;
    const frame = walk ? Math.floor(ent.anim) % 2 : 0;
    const bob = walk ? (frame === 0 ? 0 : -2) : Math.sin(performance.now() / 500) * 1.5;
    ctx.save();
    ctx.translate(x + ent.w / 2, y + ent.h + bob);
    if (f < 0) ctx.scale(-1, 1);
    ctx.fillStyle = "rgba(0,0,0,0.25)";
    ctx.beginPath();
    ctx.ellipse(0, 4, 18, 6, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#546e7a";
    ctx.fillRect(-20, -38, 12, 32);
    const legOff = frame === 1 ? 4 : 0;
    ctx.fillStyle = "#eceff1";
    ctx.fillRect(-12 - legOff, -8, 10, 22);
    ctx.fillRect(2 + legOff, -8, 10, 22);
    ctx.fillStyle = "#455a64";
    ctx.fillRect(-14 - legOff, 12, 14, 8);
    ctx.fillRect(0 + legOff, 12, 14, 8);
    const tg = ctx.createLinearGradient(-16, -42, 16, -10);
    tg.addColorStop(0, "#fff");
    tg.addColorStop(1, "#b0bec5");
    ctx.fillStyle = tg;
    ctx.fillRect(-16, -38, 32, 32);
    ctx.fillStyle = "#29b6f6";
    ctx.fillRect(-8, -32, 16, 14);
    const armSwing = frame === 1 ? 6 : -4;
    ctx.fillStyle = "#eceff1";
    ctx.fillRect(-24, -38 + armSwing, 10, 26);
    ctx.fillRect(14, -38 - armSwing, 10, 26);
    ctx.fillStyle = "rgba(255,255,255,0.95)";
    ctx.beginPath();
    ctx.arc(0, -52, 20, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = "#78909c";
    ctx.lineWidth = 3;
    ctx.stroke();
    ctx.fillStyle = "#29b6f6";
    ctx.beginPath();
    ctx.ellipse(0, -52, 14, 11, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "rgba(255,255,255,0.5)";
    ctx.beginPath();
    ctx.ellipse(-5, -56, 5, 3, -0.4, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
    ctx.globalAlpha = 1;
  }

  function drawLevel() {
    drawBg(level.theme, camX);
    ctx.save();
    ctx.translate(-camX, 0);
    level.platforms.forEach((p) => drawPlatform(p, level.theme));
    (level.movingPlatforms || []).forEach((mp) => {
      drawPlatform({ ...mp, _moving: true }, level.theme);
    });
    (level.hazards || []).forEach((h) => {
      if (h.type === "spike") drawSpike(h);
      if (h.type === "meteor") drawMeteor(h);
    });
    (level.barriers || []).forEach(drawBarrier);
    level.signs.forEach(drawSign);
    level.gates.forEach(drawGate);
    drawExit(level.exit);
    drawAstronaut(player);
    ctx.restore();
  }

  function drawShip(ship) {
    const cx = ship.x + ship.w / 2;
    const cy = ship.y + ship.h / 2;
    ctx.save();
    ctx.translate(cx, cy);
    if (ship.invuln > 0 && Math.floor(ship.invuln / 3) % 2 === 0) ctx.globalAlpha = 0.5;

    ctx.fillStyle = "rgba(255, 152, 0, 0.5)";
    ctx.beginPath();
    ctx.moveTo(0, 28);
    ctx.lineTo(-8, 18);
    ctx.lineTo(8, 18);
    ctx.fill();

    ctx.fillStyle = "#eceff1";
    ctx.beginPath();
    ctx.moveTo(0, -22);
    ctx.lineTo(-26, 18);
    ctx.lineTo(26, 18);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = "#90a4ae";
    ctx.lineWidth = 2;
    ctx.stroke();

    ctx.fillStyle = "#29b6f6";
    ctx.beginPath();
    ctx.ellipse(0, -2, 10, 14, 0, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = "#546e7a";
    ctx.fillRect(-30, 8, 12, 10);
    ctx.fillRect(18, 8, 12, 10);

    ctx.fillStyle = "#ffd54f";
    ctx.beginPath();
    ctx.arc(0, -18, 4, 0, Math.PI * 2);
    ctx.fill();

    ctx.restore();
    ctx.globalAlpha = 1;
  }

  function drawShooterBoss(boss) {
    const shake = boss.shake > 0 ? (Math.random() - 0.5) * boss.shake : 0;
    ctx.save();
    ctx.translate(boss.x + shake, boss.y + Math.sin(performance.now() / 500) * 8);

    const aura = ctx.createRadialGradient(0, 0, 10, 0, 0, 80);
    aura.addColorStop(0, "rgba(234, 128, 252, 0.6)");
    aura.addColorStop(1, "transparent");
    ctx.fillStyle = aura;
    ctx.beginPath();
    ctx.arc(0, 0, 80, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = "#311b92";
    ctx.beginPath();
    ctx.arc(0, 0, 52, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#1a0a2e";
    ctx.beginPath();
    ctx.arc(-20, -6, 12, 0, Math.PI * 2);
    ctx.arc(20, -6, 12, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#ea80fc";
    ctx.beginPath();
    ctx.arc(0, 14, 20, 0, Math.PI);
    ctx.fill();

    const hpPct = boss.hp / boss.maxHp;
    ctx.fillStyle = "rgba(0,0,0,0.4)";
    ctx.fillRect(-50, -78, 100, 10);
    ctx.fillStyle = hpPct > 0.3 ? "#ea80fc" : "#ff5252";
    ctx.fillRect(-48, -76, 96 * hpPct, 6);

    ctx.fillStyle = "#ffd54f";
    ctx.font = "800 13px Fredoka";
    ctx.textAlign = "center";
    ctx.fillText("GUARDIÁN", 0, -88);
    ctx.restore();
  }

  function drawShooter() {
    drawBg("boss", 0);

    shooter.particles.forEach((p) => {
      ctx.globalAlpha = p.life / 40;
      ctx.fillStyle = p.color;
      ctx.beginPath();
      ctx.arc(p.x, p.y, 3, 0, Math.PI * 2);
      ctx.fill();
    });
    ctx.globalAlpha = 1;

    ctx.fillStyle = "#ffd54f";
    shooter.bullets.forEach((b) => {
      ctx.fillRect(b.x, b.y, b.w, b.h);
      ctx.shadowColor = "#ffeb3b";
      ctx.shadowBlur = 8;
      ctx.fillRect(b.x, b.y, b.w, b.h);
      ctx.shadowBlur = 0;
    });

    ctx.fillStyle = "#ef5350";
    shooter.enemyShots.forEach((sh) => {
      ctx.beginPath();
      ctx.arc(sh.x, sh.y, sh.r, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = "#ff8a80";
      ctx.lineWidth = 2;
      ctx.stroke();
    });

    drawShooterBoss(shooter.boss);
    drawShip(shooter.ship);

    ctx.fillStyle = "rgba(255,255,255,0.7)";
    ctx.font = "700 14px Fredoka";
    ctx.textAlign = "center";
    ctx.fillText(`Jefe: ${Math.max(0, Math.ceil(shooter.boss.hp))} HP`, W / 2, 24);
  }

  $("#btn-play").addEventListener("click", () => startLevel(0));
  $("#btn-continue").addEventListener("click", () => {
    const idx = Math.min(progress.unlocked - 1, 4);
    startLevel(Math.max(0, idx));
  });
  $("#btn-back").addEventListener("click", showMenu);

  refreshMenu();
})();
