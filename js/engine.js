// ============================================================================
// LINA'S SURPRISE — CORE ENGINE (V4)
// Fixes:
// - 100% strikte controller-isolatie: zodra P1 een fysieke gamepad heeft, zijn
//   ALLE toetsenbord-inputs op P1 uitgeschakeld zodat geëmuleerde toetsen van
//   andere controllers (Edge / Windows / Steam) NOOIT meer Lina besturen!
// - 4x LB / LT / View cheatcode luistert rechtstreeks op ALLE ruwe gamepads
// - Hard-Drop (Xbox X / Y / RT én PC toets X / Spatie) strak gescheiden van Draaien
// - Live Gamepad Diagnostics voor het Papa Test-Menu
// ============================================================================

const W = 1280;
const H = 720;

const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));
const lerp = (a, b, t) => a + (b - a) * t;
const smoothstep = (e0, e1, x) => {
  const t = clamp((x - e0) / Math.max(0.0001, e1 - e0), 0, 1);
  return t * t * (3 - 2 * t);
};

function roundRect(ctx, x, y, w, h, r) {
  const rr = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + rr, y);
  ctx.arcTo(x + w, y, x + w, y + h, rr);
  ctx.arcTo(x + w, y + h, x, y + h, rr);
  ctx.arcTo(x, y + h, x, y, rr);
  ctx.arcTo(x, y, x + w, y, rr);
  ctx.closePath();
}

function drawOutlinedText(ctx, text, x, y, font, fill, stroke = '#000000', lineWidth = 6, align = 'center') {
  ctx.save();
  ctx.font = font;
  ctx.textAlign = align;
  ctx.textBaseline = 'middle';
  ctx.lineJoin = 'round';
  ctx.miterLimit = 2;
  ctx.strokeStyle = stroke;
  ctx.lineWidth = lineWidth;
  ctx.strokeText(text, x, y);
  ctx.fillStyle = fill;
  ctx.fillText(text, x, y);
  ctx.restore();
}

// --- ASSET LOADER ---
const Assets = {
  images: {},
  loadAll(manifest) {
    return Promise.all(
      Object.entries(manifest).map(([key, src]) => new Promise((resolve) => {
        const img = new Image();
        img.onload = () => { this.images[key] = img; resolve(img); };
        img.onerror = () => { this.images[key] = null; resolve(null); };
        img.src = src;
      }))
    );
  },
  get(key) {
    return this.images[key] || null;
  }
};

// --- STRIKT GEÏSOLEERDE 4-PLAYER XBOX CONTROLLER + KEYBOARD MANAGER ---
class InputManager {
  constructor() {
    this.keys = {};
    this.prevKeys = {};

    // padAssignment[slot] = fysieke gamepad index in navigator.getGamepads()
    this.padAssignment = [null, null, null, null];
    this.lastActivityTime = {};
    this.players = [this._blank(), this._blank(), this._blank(), this._blank()];

    // Ruwe knop-historie per fysieke gamepad (voor 4x LB/LT/Select cheatcode op ELKE controller!)
    this.rawPrevCheatBtn = {};
    this.cheatTapTimes = [];
    this.typedBuffer = '';
    this.cheatTriggered = false;

    const clearKeys = () => {
      this.keys = {};
      this.prevKeys = {};
    };
    const focusCanvas = () => {
      const c = document.getElementById('gameCanvas');
      if (c && c.focus) c.focus({ preventScroll: true });
    };

    window.addEventListener('blur', clearKeys);
    document.addEventListener('visibilitychange', () => {
      if (document.hidden) clearKeys();
      else focusCanvas();
    });
    window.addEventListener('focus', focusCanvas);
    window.addEventListener('pointerdown', (e) => {
      const target = e.target;
      if (!target || (target.tagName !== 'BUTTON' && !(target.closest && target.closest('button')))) {
        focusCanvas();
      }
    });

    window.addEventListener('keydown', (e) => {
      if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Space', 'Tab'].includes(e.code)) {
        e.preventDefault();
      }
      if (!e.repeat && e.key && e.key.length === 1) {
        this.typedBuffer = (this.typedBuffer + e.key.toLowerCase()).slice(-8);
        if (this.typedBuffer.endsWith('papa')) {
          this.cheatTriggered = true;
          this.typedBuffer = '';
        }
      }
      this.keys[e.code] = true;
    });

    window.addEventListener('keyup', (e) => {
      this.keys[e.code] = false;
    });
  }

  _blank() {
    return {
      connected: false,
      padIndex: null,
      x: 0, y: 0,
      aimX: 1, aimY: 0,
      left: false, right: false, up: false, down: false,
      a: false, b: false, xBtn: false, yBtn: false, lb: false, rb: false, rt: false, start: false,
      aPressed: false, bPressed: false, xPressed: false, yPressed: false, hardDropPressed: false,
      leftPressed: false, rightPressed: false, upPressed: false, downPressed: false,
      anyPressed: false
    };
  }

  getRawGamepads() {
    if (!navigator.getGamepads) return [];
    try {
      return Array.from(navigator.getGamepads() || []).filter((gp) => gp && gp.connected);
    } catch (_) {
      return [];
    }
  }

  getConnectedPadCount() {
    return this.getRawGamepads().length;
  }

  _hasPhysicalActivity(gp) {
    if (!gp || !gp.connected) return false;
    for (let b = 0; b < gp.buttons.length; b++) {
      const btn = gp.buttons[b];
      if (btn && (btn.pressed || (btn.value || 0) > 0.5)) return true;
    }
    if (Math.abs(gp.axes[0] || 0) > 0.45 || Math.abs(gp.axes[1] || 0) > 0.45) return true;
    return false;
  }

  // Geeft live diagnostische info terug voor het Papa Test-Menu!
  getDiagnostics() {
    const raw = navigator.getGamepads ? Array.from(navigator.getGamepads() || []) : [];
    const lines = [];
    const isFile = window.location.protocol === 'file:';
    let found = 0;

    for (let gi = 0; gi < raw.length; gi++) {
      const gp = raw[gi];
      if (!gp || !gp.connected) continue;
      found++;
      const slot = this.padAssignment.indexOf(gi);
      const slotTxt = slot !== -1 ? `SPELER ${slot + 1}` : 'Wacht op knopdruk...';
      const pressedBtns = [];
      gp.buttons.forEach((b, idx) => {
        if (b && (b.pressed || b.value > 0.4)) {
          const names = ['A', 'B', 'X', 'Y', 'LB', 'RB', 'LT', 'RT', 'View', 'Menu', 'L3', 'R3', '▲', '▼', '◀', '▶'];
          pressedBtns.push(names[idx] || `B${idx}`);
        }
      });
      const ax = `X:${(gp.axes[0] || 0).toFixed(1)} Y:${(gp.axes[1] || 0).toFixed(1)}`;
      lines.push(`Pad #${gi} -> ${slotTxt}  |  ${ax}  |  Knoppen: [${pressedBtns.join(' ') || '-'}]`);
    }

    if (found === 0) {
      if (isFile) {
        lines.push('⚠️ GEEN GAMEPADS ZICHTBAAR (geopend via file:// — start via start_lokaal.bat of Netlify!)');
      } else {
        lines.push('Geen controllers gedetecteerd door browser — druk op A op elke Xbox-controller!');
      }
    }
    return lines;
  }

  // Handmatig controllers opnieuw laten koppelen vanuit het testmenu indien gewenst
  resetAssignments() {
    this.padAssignment = [null, null, null, null];
    this.lastActivityTime = {};
  }

  update(isMultiPlayerPhase = false) {
    const raw = navigator.getGamepads ? navigator.getGamepads() : [];
    const nowSec = performance.now() / 1000;

    // 1. Check 4x snel LB (button 4), LT (button 6) of View/Select (button 8) RECHTSTREEKS op ALLE ruwe gamepads!
    for (let gi = 0; gi < raw.length; gi++) {
      const gp = raw[gi];
      if (!gp || !gp.connected) continue;
      const lb = !!(gp.buttons[4] && (gp.buttons[4].pressed || gp.buttons[4].value > 0.5));
      const lt = !!(gp.buttons[6] && (gp.buttons[6].pressed || gp.buttons[6].value > 0.6));
      const view = !!(gp.buttons[8] && gp.buttons[8].pressed);
      const cheatBtnNow = lb || lt || view;
      const cheatBtnPrev = !!this.rawPrevCheatBtn[gi];
      this.rawPrevCheatBtn[gi] = cheatBtnNow;

      if (cheatBtnNow && !cheatBtnPrev) {
        this.cheatTapTimes.push(nowSec);
        this.cheatTapTimes = this.cheatTapTimes.filter((t) => nowSec - t <= 3.5);
        if (this.cheatTapTimes.length >= 4) {
          this.cheatTriggered = true;
          this.cheatTapTimes = [];
        }
      }
    }

    // 2. Ruim losgekoppelde gamepads op
    for (let s = 0; s < 4; s++) {
      const gi = this.padAssignment[s];
      if (gi !== null && (!raw[gi] || !raw[gi].connected)) {
        this.padAssignment[s] = null;
      }
    }

    // 3. Wijs controllers ALLEEN toe bij daadwerkelijke fysieke activiteit (voorkomt dat een ongebruikte ROG Ally pad P1 steelt!).
    //    In single-player (title + Fase 1-4) neemt de actief bespeelde controller automatisch P1 over zodra de vorige >1.5s stil is.
    for (let gi = 0; gi < raw.length; gi++) {
      const gp = raw[gi];
      if (!gp || !gp.connected) continue;
      if (!this._hasPhysicalActivity(gp)) continue;

      this.lastActivityTime[gi] = nowSec;

      if (!isMultiPlayerPhase && this.padAssignment[0] !== gi) {
        const currentP1 = this.padAssignment[0];
        const p1Idle = currentP1 === null || (nowSec - (this.lastActivityTime[currentP1] || 0)) > 1.5;
        if (p1Idle) {
          for (let k = 0; k < 4; k++) {
            if (this.padAssignment[k] === gi) this.padAssignment[k] = null;
          }
          this.padAssignment[0] = gi;
          continue;
        }
      }

      if (!this.padAssignment.includes(gi)) {
        const freeSlot = this.padAssignment.indexOf(null);
        if (freeSlot !== -1) {
          this.padAssignment[freeSlot] = gi;
        }
      }
    }

    const p1PadRecentlyActive = this.padAssignment[0] !== null && (nowSec - (this.lastActivityTime[this.padAssignment[0]] || 0)) < 4.0;
    const allowKeyboardP1 = !(p1PadRecentlyActive || isMultiPlayerPhase);

    // 4. Lees voor elk spelerslot s (0..3) UITSLUITEND zijn eigen toegewezen fysieke gamepad!
    for (let s = 0; s < 4; s++) {
      const prev = this.players[s];
      const st = this._blank();
      const gi = this.padAssignment[s];
      const gp = gi !== null ? raw[gi] : null;

      if (gp && gp.connected) {
        st.connected = true;
        st.padIndex = gi;
        const lx = gp.axes[0] || 0;
        const ly = gp.axes[1] || 0;
        const rx = gp.axes[2] || 0;
        const ry = gp.axes[3] || 0;

        st.x = Math.abs(lx) > 0.22 ? lx : 0;
        st.y = Math.abs(ly) > 0.22 ? ly : 0;

        const dUp = !!(gp.buttons[12] && gp.buttons[12].pressed);
        const dDown = !!(gp.buttons[13] && gp.buttons[13].pressed);
        const dLeft = !!(gp.buttons[14] && gp.buttons[14].pressed);
        const dRight = !!(gp.buttons[15] && gp.buttons[15].pressed);

        st.left = st.x < -0.4 || dLeft;
        st.right = st.x > 0.4 || dRight;
        st.up = st.y < -0.4 || dUp;
        st.down = st.y > 0.4 || dDown;

        if (dLeft && st.x === 0) st.x = -1;
        if (dRight && st.x === 0) st.x = 1;
        if (dUp && st.y === 0) st.y = -1;
        if (dDown && st.y === 0) st.y = 1;

        if (Math.hypot(rx, ry) > 0.3) {
          const len = Math.hypot(rx, ry);
          st.aimX = rx / len;
          st.aimY = ry / len;
        } else {
          st.aimX = prev.aimX;
          st.aimY = prev.aimY;
        }

        st.a = !!(gp.buttons[0] && (gp.buttons[0].pressed || gp.buttons[0].value > 0.5));
        st.b = !!(gp.buttons[1] && (gp.buttons[1].pressed || gp.buttons[1].value > 0.5));
        st.xBtn = !!(gp.buttons[2] && (gp.buttons[2].pressed || gp.buttons[2].value > 0.5));
        st.yBtn = !!(gp.buttons[3] && (gp.buttons[3].pressed || gp.buttons[3].value > 0.5));
        st.lb = !!(gp.buttons[4] && (gp.buttons[4].pressed || gp.buttons[4].value > 0.5));
        st.rb = !!(gp.buttons[5] && (gp.buttons[5].pressed || gp.buttons[5].value > 0.5));
        const rtVal = gp.buttons[7] ? (gp.buttons[7].value || (gp.buttons[7].pressed ? 1 : 0)) : 0;
        st.rt = rtVal > 0.25 || st.rb;
        st.start = !!(gp.buttons[9] && gp.buttons[9].pressed);
      }

      // STRIKTE ISOLATIE:
      // Toetsenbord stuurt P1 ALLEEN aan als de P1 gamepad >4s inactief is en niet in multi-player!
      // Zo kunnen geëmuleerde toetsen (van Controller 2/3/4 via Edge of Steam) NOOIT Lina bewegen!
      if (s === 0 && allowKeyboardP1) {
        const kL = !!(this.keys['ArrowLeft'] || this.keys['KeyA']);
        const kR = !!(this.keys['ArrowRight'] || this.keys['KeyD']);
        const kU = !!(this.keys['ArrowUp'] || this.keys['KeyW']);
        const kD = !!(this.keys['ArrowDown'] || this.keys['KeyS']);
        const kA = !!(this.keys['Space'] || this.keys['KeyZ'] || this.keys['Enter']);
        const kB = !!(this.keys['ShiftLeft'] || this.keys['ShiftRight']);
        const kX = !!(this.keys['KeyX'] || this.keys['KeyC']);

        if (kL) { st.left = true; st.x = -1; }
        if (kR) { st.right = true; st.x = 1; }
        if (kU) { st.up = true; st.y = -1; }
        if (kD) { st.down = true; st.y = 1; }
        if (kA) st.a = true;
        if (kB) st.b = true;
        if (kX) st.xBtn = true;
      }

      st.aPressed = st.a && !prev.a;
      st.bPressed = st.b && !prev.b;
      st.xPressed = st.xBtn && !prev.xBtn;
      st.yPressed = st.yBtn && !prev.yBtn;
      const rtJustPressed = st.rt && !prev.rt;
      st.hardDropPressed = st.xPressed || st.yPressed || rtJustPressed || (allowKeyboardP1 && s === 0 && this.keyPressed('KeyX'));

      st.leftPressed = st.left && !prev.left;
      st.rightPressed = st.right && !prev.right;
      st.upPressed = st.up && !prev.up;
      st.downPressed = st.down && !prev.down;
      st.anyPressed = st.aPressed || st.bPressed || st.xPressed || st.yPressed || rtJustPressed || (st.start && !prev.start);

      this.players[s] = st;
    }
  }

  consumeCheatTrigger() {
    if (this.cheatTriggered) {
      this.cheatTriggered = false;
      return true;
    }
    return false;
  }

  menuUpPressed() {
    return this.keyPressed('ArrowUp') || this.keyPressed('KeyW') || this.players.some((p) => p.upPressed);
  }
  menuDownPressed() {
    return this.keyPressed('ArrowDown') || this.keyPressed('KeyS') || this.players.some((p) => p.downPressed);
  }
  menuConfirmPressed() {
    return this.keyPressed('Enter') || this.keyPressed('Space') || this.players.some((p) => p.aPressed);
  }
  menuCancelPressed() {
    return this.keyPressed('Escape') || this.keyPressed('Backspace') || this.players.some((p) => p.bPressed);
  }

  rumble(slot, durationMs = 110, weak = 0.35, strong = 0.5) {
    try {
      const gi = this.padAssignment[slot];
      if (gi === null) return;
      const gp = navigator.getGamepads()[gi];
      if (gp && gp.vibrationActuator && gp.vibrationActuator.playEffect) {
        gp.vibrationActuator.playEffect('dual-rumble', {
          startDelay: 0,
          duration: durationMs,
          weakMagnitude: weak,
          strongMagnitude: strong
        }).catch(() => {});
      }
    } catch (_) {}
  }

  rumbleAll(durationMs = 220, weak = 0.5, strong = 0.8) {
    for (let i = 0; i < 4; i++) this.rumble(i, durationMs, weak, strong);
  }

  keyPressed(code) {
    return !!this.keys[code] && !this.prevKeys[code];
  }

  endFrame() {
    this.prevKeys = { ...this.keys };
  }
}

// --- CUT-FREE AUDIO DIRECTOR + PROCEDURAL GROOVE SEQUENCER ---
class AudioDirector {
  constructor() {
    this.ctx = null;
    this.masterVol = 0.9;
    this.tracks = {};
    this.activeKey = null;
    this.fades = [];

    this.grooveMode = 'none';
    this.grooveVol = 0;
    this.grooveTargetVol = 0;
    this.grooveStep = 0;
    this.grooveStepTimer = 0;
    this.bossIntensity = 0;

    this.manifest = {
      track1: 'assets/audio/track1_horse.mp3',
      track2: 'assets/audio/track2_tetris.mp3',
      track3: 'assets/audio/track3_mario.mp3',
      track4: 'assets/audio/track4_pvz.mp3',
      track5: 'assets/audio/track5_boss.mp3'
    };
  }

  init() {
    if (!this.ctx) {
      this.ctx = new (window.AudioContext || window.webkitAudioContext)();

      // Master compressor + 80s Synthwave bus + stereo-feel lead echo delay + noise buffer
      this.comp = this.ctx.createDynamicsCompressor();
      this.comp.threshold.value = -14;
      this.comp.knee.value = 18;
      this.comp.ratio.value = 4;
      this.comp.attack.value = 0.005;
      this.comp.release.value = 0.16;
      this.comp.connect(this.ctx.destination);

      this.synthBus = this.ctx.createGain();
      this.synthBus.gain.value = 0.85;
      this.synthBus.connect(this.comp);

      this.delayNode = this.ctx.createDelay(1.0);
      this.delayNode.delayTime.value = 0.225;
      this.delayFeedback = this.ctx.createGain();
      this.delayFeedback.gain.value = 0.32;
      this.delayWet = this.ctx.createGain();
      this.delayWet.gain.value = 0.28;
      this.delayNode.connect(this.delayFeedback);
      this.delayFeedback.connect(this.delayNode);
      this.delayNode.connect(this.delayWet);
      this.delayWet.connect(this.synthBus);

      // 0.35s white-noise buffer voor authentieke 80s Gated Reverb Snare & Hi-Hats
      const sampleRate = this.ctx.sampleRate || 44100;
      const bufLen = Math.floor(sampleRate * 0.35);
      this.noiseBuf = this.ctx.createBuffer(1, bufLen, sampleRate);
      const ch = this.noiseBuf.getChannelData(0);
      for (let i = 0; i < bufLen; i++) {
        ch[i] = Math.random() * 2 - 1;
      }
    }
    this.resumeIfNeeded();
    for (const [key, src] of Object.entries(this.manifest)) {
      if (!this.tracks[key]) {
        const audio = new Audio(src);
        audio.preload = 'auto';
        audio.volume = 0;
        this.tracks[key] = { key, audio, started: false };
      }
    }
  }

  resumeIfNeeded() {
    if (this.ctx && this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
  }

  _seekSafe(audio, targetTime) {
    const apply = () => {
      try { audio.currentTime = targetTime; } catch (_) {}
    };
    if (audio.readyState >= 1) apply();
    else audio.addEventListener('loadedmetadata', apply, { once: true });
  }

  stopAllTracks(fadeSec = 0.7) {
    for (const tr of Object.values(this.tracks)) {
      if (!tr.audio.paused && tr.audio.volume > 0.01) {
        this._scheduleFade(tr.audio, tr.audio.volume, 0, fadeSec, true);
      } else {
        tr.audio.pause();
        tr.audio.volume = 0;
      }
      tr.started = false;
    }
    this.activeKey = null;
  }

  playTrack(key, startAt = 0, fadeSec = 0.65) {
    this.init();
    for (const [k, tr] of Object.entries(this.tracks)) {
      if (k !== key) {
        if (!tr.audio.paused && tr.audio.volume > 0.01) {
          this._scheduleFade(tr.audio, tr.audio.volume, 0, fadeSec, true);
        } else {
          tr.audio.pause();
          tr.audio.volume = 0;
        }
        tr.started = false;
      }
    }

    const next = this.tracks[key];
    if (!next) return;
    next.started = true;
    this.activeKey = key;
    this.setGroove('none', 0);

    this._seekSafe(next.audio, startAt);
    next.audio.volume = startAt > 0 ? 0.25 : 0;
    next.audio.play().catch(() => {});
    this._scheduleFade(next.audio, next.audio.volume, this.masterVol, fadeSec, false);
  }

  startGrooveOnly(mode, fadeOutTracksSec = 0.7) {
    this.init();
    this.stopAllTracks(fadeOutTracksSec);
    this.setGroove(mode, 1.0);
  }

  setGroove(mode, targetVol = 1.0) {
    if (this.grooveMode !== mode && mode !== 'none') {
      this.grooveMode = mode;
      this.grooveStep = 0;
      this.grooveStepTimer = 0;
    }
    this.grooveTargetVol = targetVol;
  }

  getTime(expectedKey = null) {
    if (expectedKey && this.activeKey !== expectedKey) return -1;
    const tr = this.tracks[this.activeKey];
    if (!tr || !tr.started) return -1;
    return tr.audio.currentTime;
  }

  triggerVictoryMusic() {
    this.stopAllTracks(0.5);
    this.setGroove('victory_fanfare', 0.9);
    this.sfx('victory_burst');
  }

  update(dt, hints = {}) {
    for (let i = this.fades.length - 1; i >= 0; i--) {
      const f = this.fades[i];
      f.elapsed += dt;
      const p = clamp(f.elapsed / Math.max(0.01, f.duration), 0, 1);
      const curved = f.to > f.from ? Math.sin(p * Math.PI * 0.5) : Math.cos(p * Math.PI * 0.5);
      f.audio.volume = clamp(f.to > f.from ? lerp(f.from, f.to, curved) : f.from * curved, 0, 1);
      if (p >= 1) {
        f.audio.volume = clamp(f.to, 0, 1);
        if (f.pauseOnEnd) f.audio.pause();
        this.fades.splice(i, 1);
      }
    }

    if (this.activeKey === 'track3') {
      const t3 = this.getTime('track3');
      if (t3 >= 29.8 && this.grooveTargetVol === 0) {
        this.setGroove('mario_groove', 0.95);
      }
    } else if (this.activeKey === 'track5') {
      const t5 = this.getTime('track5');
      this.bossIntensity = hints.bossIntensity ?? 0;
      if (t5 >= 72.2 && this.grooveTargetVol === 0 && this.grooveMode !== 'victory_fanfare') {
        this.setGroove('boss_metal', 1.0);
      }
    }

    this.grooveVol = lerp(this.grooveVol, this.grooveTargetVol, dt * 3.2);
    if (this.grooveTargetVol === 0 && this.grooveVol < 0.01) {
      this.grooveMode = 'none';
      this.grooveVol = 0;
    }

    if (this.grooveMode !== 'none' && this.ctx && this.grooveVol > 0.01) {
      this._tickGroove(dt);
    }
  }

  _tickGroove(dt) {
    const stepDur = this.grooveMode === 'tetris_intro' ? 0.1087
      : this.grooveMode === 'mario_groove' ? 0.119
      : this.grooveMode === 'boss_metal' ? 0.0987
      : 0.115;

    this.grooveStepTimer -= dt;
    while (this.grooveStepTimer <= 0) {
      this.grooveStepTimer += stepDur;
      this._playGrooveStep(this.grooveStep, stepDur);
      this.grooveStep = (this.grooveStep + 1) % 64;
    }
  }

  _playGrooveStep(step, dur) {
    const v = this.grooveVol;
    const bar = Math.floor(step / 16) % 4;
    const bStep = step % 16;

    if (this.grooveMode === 'tetris_intro') {
      const bassNotes = [146.83, 0, 220, 0, 174.61, 0, 261.63, 0, 196.0, 0, 293.66, 0, 220, 0, 174.61, 196.0];
      const leadNotes = [
        659.25, 0, 493.88, 523.25, 587.33, 0, 523.25, 493.88,
        440.0, 0, 440.0, 523.25, 659.25, 0, 587.33, 523.25,
        493.88, 0, 523.25, 587.33, 659.25, 0, 523.25, 0,
        440.0, 0, 440.0, 0, 587.33, 523.25, 493.88, 440.0
      ];
      if (bStep % 4 === 0) this._play80sKick(0.16 * v);
      if (bStep % 4 === 2) this._play80sHat(0.06 * v, false);
      const b = bassNotes[bStep];
      if (b > 0) this._play80sBass(b, dur * 1.55, 0.11 * v);
      const l = leadNotes[step % 32];
      if (l > 0) this._synthNote(l, dur * 1.4, 'square', 0.055 * v);
    } else if (this.grooveMode === 'mario_groove') {
      const bass = [130.81, 130.81, 261.63, 130.81, 174.61, 174.61, 349.23, 174.61, 196.0, 196.0, 392.0, 196.0, 174.61, 196.0, 220.0, 246.94];
      const arp = [523.25, 659.25, 783.99, 1046.5, 698.46, 880.0, 1046.5, 880.0];
      if (bStep % 4 === 0) this._play80sKick(0.17 * v);
      if (bStep === 4 || bStep === 12) this._play80sGatedSnare(0.11 * v);
      this._play80sHat((bStep % 2 === 0 ? 0.055 : 0.035) * v, bStep === 10);
      this._play80sBass(bass[bStep], dur * 0.9, 0.105 * v);
      if (bStep % 2 === 0) this._play80sLead(arp[(bStep / 2) % 8], dur * 1.25, 0.055 * v);
    } else if (this.grooveMode === 'boss_metal') {
      // Epische 152 BPM 80s Cyber-Action Synthwave in C minor: Cm - Ab - Bb - G
      const boost = 1 + this.bossIntensity * 0.06;
      const barRoots = [65.41, 51.91, 58.27, 49.0]; // C2, Ab1, Bb1, G1
      const barChords = [
        [261.63, 311.13, 392.0], // Cm
        [207.65, 261.63, 311.13], // Ab
        [233.08, 293.66, 349.23], // Bb
        [196.0, 246.94, 293.66]   // G
      ];
      const leadMotif = [
        523.25, 0, 622.25, 587.33, 523.25, 0, 783.99, 0, 622.25, 587.33, 523.25, 466.16, 523.25, 0, 622.25, 783.99,
        622.25, 0, 523.25, 466.16, 415.30, 0, 622.25, 0, 523.25, 466.16, 415.30, 392.0, 415.30, 0, 523.25, 622.25,
        587.33, 0, 698.46, 622.25, 587.33, 0, 932.33, 0, 783.99, 698.46, 622.25, 587.33, 622.25, 0, 698.46, 783.99,
        783.99, 0, 698.46, 622.25, 587.33, 0, 783.99, 0, 932.33, 0, 783.99, 698.46, 783.99, 880.0, 987.77, 1046.5
      ];

      // Drums: punchy kick + huge 80s gated snare + crisp 16th hats
      if (bStep === 0 || bStep === 4 || bStep === 6 || bStep === 8 || bStep === 12 || (bar === 3 && (bStep === 14 || bStep === 15))) {
        this._play80sKick(0.22 * v);
      }
      if (bStep === 4 || bStep === 12 || (bar === 3 && (bStep === 10 || bStep === 14 || bStep === 15))) {
        this._play80sGatedSnare(0.16 * v);
      }
      const openHat = (bStep === 2 || bStep === 10);
      this._play80sHat((openHat ? 0.085 : 0.045) * v, openHat);

      // Pumping 16th-note 80s octave synth-bass
      const bassFreq = barRoots[bar] * (bStep % 2 === 1 ? 2 : 1) * boost;
      this._play80sBass(bassFreq, dur * 0.92, 0.135 * v);

      // Syncopated 80s Brass power-chord stabs
      if (bStep === 0 || bStep === 6 || bStep === 12) {
        this._play80sBrassChord(barChords[bar], dur * 2.4, 0.065 * v);
      }

      // Heroic 80s synth lead
      const lf = leadMotif[step];
      if (lf > 0) this._play80sLead(lf * boost, dur * 1.65, 0.065 * v);
    } else if (this.grooveMode === 'victory_fanfare') {
      // Episch 130 BPM 80s Stadion-Synthwave Victory Anthem: C - G - Am - F/G
      const chordIdx = (bar === 3 && bStep >= 8) ? 4 : bar;
      const chords = [
        [261.63, 329.63, 392.0],  // C major
        [246.94, 293.66, 392.0],  // G major
        [220.0, 261.63, 329.63],  // A minor
        [261.63, 349.23, 440.0],  // F major
        [293.66, 392.0, 493.88]   // G major turnaround
      ];
      const bassRoots = [65.41, 49.0, 55.0, 43.65, 49.0]; // C2, G1, A1, F1, G1
      const leadAnthem = [
        // Bar 1 (C): triumphant stadium hook G5 - E5 - C5 - D5 - E5!
        783.99, 0, 783.99, 659.25, 0, 523.25, 587.33, 0, 659.25, 0, 783.99, 0, 1046.5, 0, 783.99, 0,
        // Bar 2 (G): soaring climb A5 - G5 - E5 - D5!
        880.0, 0, 783.99, 0, 659.25, 0, 587.33, 0, 783.99, 0, 659.25, 587.33, 523.25, 0, 587.33, 0,
        // Bar 3 (Am): anthemic lift E5 - G5 - A5 - C6 - A5 - G5!
        659.25, 0, 783.99, 0, 880.0, 0, 1046.5, 0, 880.0, 0, 783.99, 659.25, 523.25, 0, 659.25, 0,
        // Bar 4 (F -> G): glorious resolution F5 - G5 - A5 - B5 -> C6!
        698.46, 0, 783.99, 0, 880.0, 0, 987.77, 0, 783.99, 0, 880.0, 0, 987.77, 0, 1046.5, 0
      ];

      // Tight, danceable 80s drum groove
      if (bStep === 0 || bStep === 4 || bStep === 7 || bStep === 8 || bStep === 12) {
        this._play80sKick(0.22 * v);
      }
      if (bStep === 4 || bStep === 12 || (step >= 60)) {
        this._play80sGatedSnare((step >= 60 ? 0.13 : 0.17) * v);
      }
      const openHat = (bStep === 2 || bStep === 6 || bStep === 10 || bStep === 14);
      this._play80sHat((openHat ? 0.08 : 0.042) * v, openHat);

      // Rolling 80s octave synth-bass
      const bRoot = bassRoots[chordIdx];
      this._play80sBass(bRoot * (bStep % 2 === 1 ? 2 : 1), dur * 0.94, 0.135 * v);

      // Syncopated Jump-style 80s Poly-Brass chord stabs!
      if (bStep === 0 || bStep === 3 || bStep === 6 || bStep === 10 || bStep === 12) {
        const chordDur = (bStep === 6 || bStep === 12) ? dur * 3.0 : dur * 1.9;
        this._play80sBrassChord(chords[chordIdx], chordDur, 0.072 * v);
      }

      // Soaring 80s synth lead melody with slapback echo
      const ln = leadAnthem[step];
      if (ln > 0) this._play80sLead(ln, dur * 1.85, 0.072 * v);
    }
  }

  _play80sKick(vol) {
    const now = this.ctx.currentTime;
    const out = this.synthBus || this.ctx.destination;

    const osc = this.ctx.createOscillator();
    const g = this.ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(165, now);
    osc.frequency.exponentialRampToValueAtTime(34, now + 0.13);
    g.gain.setValueAtTime(vol, now);
    g.gain.exponentialRampToValueAtTime(0.0008, now + 0.14);
    osc.connect(g);
    g.connect(out);
    osc.start(now);
    osc.stop(now + 0.15);

    // Subtle transient punch click
    const click = this.ctx.createOscillator();
    const cg = this.ctx.createGain();
    click.type = 'triangle';
    click.frequency.setValueAtTime(420, now);
    click.frequency.exponentialRampToValueAtTime(80, now + 0.025);
    cg.gain.setValueAtTime(vol * 0.45, now);
    cg.gain.exponentialRampToValueAtTime(0.0008, now + 0.03);
    click.connect(cg);
    cg.connect(out);
    click.start(now);
    click.stop(now + 0.035);
  }

  _play80sGatedSnare(vol) {
    const now = this.ctx.currentTime;
    const out = this.synthBus || this.ctx.destination;

    // Tonal body
    const body = this.ctx.createOscillator();
    const bg = this.ctx.createGain();
    body.type = 'triangle';
    body.frequency.setValueAtTime(210, now);
    body.frequency.exponentialRampToValueAtTime(105, now + 0.11);
    bg.gain.setValueAtTime(vol * 0.65, now);
    bg.gain.exponentialRampToValueAtTime(0.0008, now + 0.12);
    body.connect(bg);
    bg.connect(out);
    body.start(now);
    body.stop(now + 0.13);

    // Authentic 80s Gated Reverb white-noise burst
    if (this.noiseBuf) {
      const src = this.ctx.createBufferSource();
      src.buffer = this.noiseBuf;
      const bp = this.ctx.createBiquadFilter();
      bp.type = 'bandpass';
      bp.frequency.setValueAtTime(1650, now);
      bp.Q.value = 0.9;
      const ng = this.ctx.createGain();
      ng.gain.setValueAtTime(vol * 0.9, now);
      ng.gain.setValueAtTime(vol * 0.85, now + 0.13);
      ng.gain.exponentialRampToValueAtTime(0.0005, now + 0.19);
      src.connect(bp);
      bp.connect(ng);
      ng.connect(out);
      src.start(now);
      src.stop(now + 0.2);
    }
  }

  _play80sHat(vol, open = false) {
    if (!this.noiseBuf) return;
    const now = this.ctx.currentTime;
    const out = this.synthBus || this.ctx.destination;
    const dur = open ? 0.14 : 0.045;

    const src = this.ctx.createBufferSource();
    src.buffer = this.noiseBuf;
    const hp = this.ctx.createBiquadFilter();
    hp.type = 'highpass';
    hp.frequency.setValueAtTime(6800, now);
    const g = this.ctx.createGain();
    g.gain.setValueAtTime(vol, now);
    g.gain.exponentialRampToValueAtTime(0.0005, now + dur);
    src.connect(hp);
    hp.connect(g);
    g.connect(out);
    src.start(now);
    src.stop(now + dur + 0.01);
  }

  _play80sBass(freq, dur, vol) {
    const now = this.ctx.currentTime;
    const out = this.synthBus || this.ctx.destination;
    const lp = this.ctx.createBiquadFilter();
    lp.type = 'lowpass';
    lp.Q.value = 3.2;
    lp.frequency.setValueAtTime(Math.min(9000, freq * 7.5), now);
    lp.frequency.exponentialRampToValueAtTime(Math.max(120, freq * 2.2), now + dur);

    const g = this.ctx.createGain();
    g.gain.setValueAtTime(0.0001, now);
    g.gain.linearRampToValueAtTime(vol, now + 0.008);
    g.gain.exponentialRampToValueAtTime(0.0006, now + dur);

    lp.connect(g);
    g.connect(out);

    [0.996, 1.004].forEach((det) => {
      const osc = this.ctx.createOscillator();
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(freq * det, now);
      osc.connect(lp);
      osc.start(now);
      osc.stop(now + dur + 0.015);
    });
  }

  _play80sBrassChord(freqs, dur, vol) {
    const now = this.ctx.currentTime;
    const out = this.synthBus || this.ctx.destination;
    const lp = this.ctx.createBiquadFilter();
    lp.type = 'lowpass';
    lp.Q.value = 1.4;
    lp.frequency.setValueAtTime(900, now);
    lp.frequency.linearRampToValueAtTime(2800, now + 0.045);
    lp.frequency.exponentialRampToValueAtTime(1400, now + dur);

    const g = this.ctx.createGain();
    g.gain.setValueAtTime(0.0001, now);
    g.gain.linearRampToValueAtTime(vol / Math.max(1, freqs.length * 0.7), now + 0.018);
    g.gain.exponentialRampToValueAtTime(0.0006, now + dur);

    lp.connect(g);
    g.connect(out);

    for (const f of freqs) {
      [0.997, 1.003].forEach((det) => {
        const osc = this.ctx.createOscillator();
        osc.type = 'sawtooth';
        osc.frequency.setValueAtTime(f * det, now);
        osc.connect(lp);
        osc.start(now);
        osc.stop(now + dur + 0.02);
      });
    }
  }

  _play80sLead(freq, dur, vol) {
    const now = this.ctx.currentTime;
    const out = this.synthBus || this.ctx.destination;
    const g = this.ctx.createGain();
    g.gain.setValueAtTime(0.0001, now);
    g.gain.linearRampToValueAtTime(vol, now + 0.012);
    g.gain.exponentialRampToValueAtTime(0.0006, now + dur);
    g.connect(out);
    if (this.delayNode) g.connect(this.delayNode);

    const osc1 = this.ctx.createOscillator();
    osc1.type = 'sawtooth';
    osc1.frequency.setValueAtTime(freq * 0.9965, now);
    osc1.connect(g);
    osc1.start(now);
    osc1.stop(now + dur + 0.02);

    const osc2 = this.ctx.createOscillator();
    osc2.type = 'square';
    osc2.frequency.setValueAtTime(freq * 1.0035, now);
    osc2.connect(g);
    osc2.start(now);
    osc2.stop(now + dur + 0.02);
  }

  _synthNote(freq, dur, wave, vol) {
    const now = this.ctx.currentTime;
    const out = this.synthBus || this.ctx.destination;
    const osc = this.ctx.createOscillator();
    const g = this.ctx.createGain();
    osc.type = wave;
    osc.frequency.setValueAtTime(freq, now);
    g.gain.setValueAtTime(0.0001, now);
    g.gain.linearRampToValueAtTime(vol, now + 0.008);
    g.gain.exponentialRampToValueAtTime(0.0005, now + dur);
    osc.connect(g);
    g.connect(out);
    osc.start(now);
    osc.stop(now + dur + 0.015);
  }

  _scheduleFade(audio, from, to, duration, pauseOnEnd) {
    this.fades = this.fades.filter((f) => f.audio !== audio);
    this.fades.push({ audio, from, to, duration, elapsed: 0, pauseOnEnd });
  }

  sfx(type) {
    if (!this.ctx) return;
    const now = this.ctx.currentTime;
    const tone = (f1, f2, dur, wave = 'sine', vol = 0.13, delay = 0) => {
      const osc = this.ctx.createOscillator();
      const g = this.ctx.createGain();
      osc.type = wave;
      osc.frequency.setValueAtTime(f1, now + delay);
      if (f2 !== f1) osc.frequency.exponentialRampToValueAtTime(Math.max(20, f2), now + delay + dur);
      g.gain.setValueAtTime(0.0001, now + delay);
      g.gain.linearRampToValueAtTime(vol, now + delay + 0.01);
      g.gain.exponentialRampToValueAtTime(0.0008, now + delay + dur);
      osc.connect(g);
      g.connect(this.ctx.destination);
      osc.start(now + delay);
      osc.stop(now + delay + dur + 0.02);
    };

    switch (type) {
      case 'jump': tone(260, 680, 0.15, 'triangle', 0.15); break;
      case 'spring': tone(220, 1180, 0.28, 'sine', 0.18); break;
      case 'cyber_jump': tone(320, 1120, 0.2, 'sawtooth', 0.1); tone(640, 1480, 0.18, 'sine', 0.11); break;
      case 'coin': tone(987.77, 987.77, 0.075, 'square', 0.1, 0); tone(1318.5, 1318.5, 0.2, 'square', 0.1, 0.07); break;
      case 'powerup': [523, 659, 784, 1046, 1318].forEach((f, i) => tone(f, f * 1.02, 0.12, 'triangle', 0.13, i * 0.055)); break;
      case 'rotate': tone(520, 760, 0.07, 'triangle', 0.09); break;
      case 'harddrop': tone(420, 75, 0.13, 'triangle', 0.2); break;
      case 'lock': tone(190, 95, 0.08, 'sine', 0.14); break;
      case 'line': [523.25, 659.25, 783.99, 1046.5].forEach((f, i) => tone(f, f, 0.18, 'square', 0.11, i * 0.055)); break;
      case 'pipe': [440, 350, 270, 200].forEach((f, i) => tone(f, f * 0.85, 0.1, 'square', 0.12, i * 0.09)); break;
      case 'pea': tone(620, 210, 0.07, 'sine', 0.085); break;
      case 'splat': tone(220, 62, 0.11, 'sawtooth', 0.11); break;
      case 'join': [587.33, 739.99, 880, 1174.66].forEach((f, i) => tone(f, f, 0.2, 'triangle', 0.17, i * 0.065)); break;
      case 'kiss': tone(880, 1480, 0.14, 'sine', 0.19, 0); tone(1320, 660, 0.18, 'sine', 0.17, 0.11); break;
      case 'boom': tone(140, 26, 0.5, 'sawtooth', 0.22); tone(95, 22, 0.55, 'square', 0.16); break;
      case 'victory_burst':
        [523.25, 659.25, 783.99, 1046.5, 1318.5, 1567.98].forEach((f, i) => tone(f, f, 0.45, 'triangle', 0.16, i * 0.08));
        break;
    }
  }
}

// --- EXACTE KARAOKE-TIJDLIJN ---
const POEM_TIMELINE = {
  track1: [
    [10.2, 14.6, "Beste Lina, dit gedicht is maar niks..."],
    [14.75, 19.3, "Sint als dichter is gewoon een wiks!"],
    [19.5, 24.7, "Daarom bedacht hij wat anders: ga maar lekker gamen, niets anders!"],
    [24.95, 29.3, "Jij houdt van paardrijden — dat zal jij nooit mijden!"],
    [29.5, 34.3, "Hoe snel kan jij op dit paard? Is het risico jou dat waard?"],
    [34.5, 40.9, "Ik ben benieuwd hoe je dit doet, want anders gaat het niet helemaal goed..."],
    [41.05, 45.85, "WANT DIT PAARD KAN WEL HEEL SNEL — SUPERKRACHTEN LUID EN FEL!"],
    [45.95, 52.8, "IK WEET NIET WAT JIJ VERWACHT, MAAR DE LANDING WORDT NIET ZACHT!"]
  ],
  track2: [
    [17.15, 21.3, "Maar ik weet ook wat beter is..."],
    [21.45, 25.3, "Een rustig potje TETRIS!"],
    [25.6, 30.65, "Hee die blokjes die zijn mooi, maar maak het geen grote zooi!"],
    [30.75, 34.4, "Want gamen daar hou jij wel van..."],
    [34.55, 38.4, "Laat maar eens zien dat jij dat kan!"],
    [38.9, 42.6, "Hoeveel lijnen krijg jij weg..."],
    [42.7, 45.1, "Of raak je helemaal van de leg?!"],
    [45.15, 49.15, "Nou, het is de tijd ook wel..."],
    [49.2, 53.2, "Ken je dit spel?!"],
    [53.8, 58.2, "KEN JE DIT SPEL?!"]
  ],
  track3: [
    [1.6, 6.8, "Lekker springen, en al die andere dingen!"],
    [7.0, 14.3, "Jij houdt ook van Mario — die is wat liever dan Wario!"],
    [14.6, 20.9, "Deze versie is wel helemaal plat, zo speelden we het vroeger, dan weet je dat!"],
    [21.05, 28.6, "Speel maar even rustig, anders word je helemaal zuchtig!"]
  ],
  track4: [
    [11.7, 16.8, "Ja ja! Dit spel dat ken jij wel — het is helemaal in jouw bel!"],
    [16.95, 20.8, "Weg met die planten, die kunnen het van geen kanten!"],
    [20.95, 25.3, "Maar meestal zijn het die zombies: die rijg jij zo aan een spies!"],
    [25.45, 30.5, "Laat maar eens zien wat jij kan — HUPPA TOT HET EINDE DOOR DAN!"]
  ],
  track5: [
    [3.5, 7.25, "Ohoooh... WIE IS DAAR?!"],
    [7.35, 10.95, "Hopelijk ben je nog niet helemaal gaar..."],
    [11.05, 18.4, "HET IS CYBERPAPAPLANT!!"],
    [33.0, 38.9, "Trek je terug helemaal tot de rand — want dit lukt niet zonder hulp!"],
    [39.0, 43.8, "Anders slaat hij alles tot pulp... maar natuurlijk niet jou!"],
    [43.9, 48.8, "Want jij bent van wie ik hou!"],
    [48.95, 54.5, "DUS VRAAG NU AAN JE BROERS EN ZUS..."],
    [54.65, 67.5, "VERSLA DIE EINDBAAS EN DWING HEM TOT EEN KUS!!"]
  ]
};

function drawCreativePoem(ctx, trackKey, audioTime, theme = 'country', globalTime = 0) {
  if (audioTime < 0) return;
  const list = POEM_TIMELINE[trackKey];
  if (!list) return;
  const item = list.find(([s, e]) => audioTime >= s && audioTime <= e);
  if (!item) return;

  const [start, end, line] = item;
  const dur = Math.max(0.2, end - start);
  const elapsed = audioTime - start;
  const remaining = end - audioTime;

  const enterPop = smoothstep(0, 0.11, elapsed);
  const exitFade = smoothstep(0, 0.14, remaining);
  const alpha = enterPop * exitFade;

  const progress = clamp(elapsed / (dur * 0.92), 0, 0.999);
  const words = line.split(' ');
  const activeWordIdx = Math.floor(progress * words.length);

  ctx.save();
  ctx.globalAlpha = alpha;

  const cy = theme === 'tetris' ? H - 44 : theme === 'boss' ? H - 50 : 98;
  const cx = W / 2;
  const beatBounce = Math.sin(globalTime * 10.5) * 2.2;

  ctx.translate(cx, cy + beatBounce);
  const scale = 0.94 + 0.06 * enterPop;
  ctx.scale(scale, scale);

  const font = theme === 'boss' ? '900 28px "Segoe UI", sans-serif' : '800 25px "Segoe UI", sans-serif';
  ctx.font = font;

  const totalW = ctx.measureText(line).width;
  const padX = 34;
  const boxW = Math.min(W - 56, totalW + padX * 2);
  const boxH = 54;

  if (theme === 'country') {
    const g = ctx.createLinearGradient(0, -boxH / 2, 0, boxH / 2);
    g.addColorStop(0, 'rgba(92, 52, 22, 0.93)');
    g.addColorStop(1, 'rgba(56, 30, 12, 0.95)');
    ctx.fillStyle = g;
    roundRect(ctx, -boxW / 2, -boxH / 2, boxW, boxH, 27);
    ctx.fill();
    ctx.strokeStyle = '#ffd166';
    ctx.lineWidth = 3.5;
    ctx.stroke();
  } else if (theme === 'cyber') {
    ctx.transform(1, 0, -0.13, 1, 0, 0);
    ctx.fillStyle = 'rgba(10, 4, 32, 0.9)';
    ctx.shadowColor = '#00f5ff';
    ctx.shadowBlur = 18;
    roundRect(ctx, -boxW / 2, -boxH / 2, boxW, boxH, 10);
    ctx.fill();
    ctx.shadowBlur = 0;
    ctx.strokeStyle = '#ff2a85';
    ctx.lineWidth = 3;
    ctx.stroke();
  } else if (theme === 'tetris') {
    ctx.fillStyle = 'rgba(14, 10, 36, 0.94)';
    roundRect(ctx, -boxW / 2, -boxH / 2, boxW, boxH, 12);
    ctx.fill();
    ctx.strokeStyle = '#00f5ff';
    ctx.lineWidth = 3;
    ctx.stroke();
  } else if (theme === 'mario') {
    const g = ctx.createLinearGradient(0, -boxH / 2, 0, boxH / 2);
    g.addColorStop(0, '#ffd043');
    g.addColorStop(1, '#e08b12');
    ctx.fillStyle = g;
    roundRect(ctx, -boxW / 2, -boxH / 2, boxW, boxH, 10);
    ctx.fill();
    ctx.strokeStyle = '#3d1c00';
    ctx.lineWidth = 4;
    ctx.stroke();
  } else if (theme === 'pvz') {
    ctx.fillStyle = 'rgba(25, 58, 18, 0.93)';
    roundRect(ctx, -boxW / 2, -boxH / 2, boxW, boxH, 18);
    ctx.fill();
    ctx.strokeStyle = '#80ff44';
    ctx.lineWidth = 3.5;
    ctx.stroke();
  } else if (theme === 'boss') {
    const g = ctx.createLinearGradient(-boxW / 2, 0, boxW / 2, 0);
    g.addColorStop(0, 'rgba(145, 8, 32, 0.95)');
    g.addColorStop(0.5, 'rgba(55, 8, 72, 0.95)');
    g.addColorStop(1, 'rgba(145, 8, 32, 0.95)');
    ctx.fillStyle = g;
    roundRect(ctx, -boxW / 2, -boxH / 2, boxW, boxH, 14);
    ctx.fill();
    ctx.strokeStyle = '#ffe600';
    ctx.lineWidth = 3.5;
    ctx.stroke();
  }

  ctx.textBaseline = 'middle';
  ctx.textAlign = 'left';
  let cursorX = -totalW / 2;

  words.forEach((word, idx) => {
    const wWidth = ctx.measureText(word + ' ').width;
    const isCurrent = idx === activeWordIdx;
    const isPast = idx < activeWordIdx;
    const wy = isCurrent ? -4 : 0;

    let fillColor = '#ffffff';
    if (theme === 'mario') fillColor = isCurrent ? '#ffffff' : '#2a1200';
    else if (isCurrent) fillColor = '#ffe600';
    else if (isPast) fillColor = theme === 'cyber' ? '#7ef9ff' : '#ffd8ea';

    ctx.lineJoin = 'round';
    ctx.strokeStyle = theme === 'mario' ? (isCurrent ? '#000' : 'rgba(255,255,255,0.45)') : '#000000';
    ctx.lineWidth = theme === 'mario' && !isCurrent ? 2 : 5;
    ctx.strokeText(word, cursorX, wy);
    ctx.fillStyle = fillColor;
    ctx.fillText(word, cursorX, wy);

    cursorX += wWidth;
  });

  ctx.restore();
}

// --- VFX & PARTICLES ---
class VFXManager {
  constructor() {
    this.particles = [];
    this.texts = [];
    this.shake = 0;
    this.flash = 0;
    this.flashColor = '#ffffff';
  }

  burst(x, y, color, count = 16, speed = 280, gravity = 380, size = 6) {
    for (let i = 0; i < count; i++) {
      const ang = Math.random() * Math.PI * 2;
      const sp = (0.25 + Math.random() * 0.85) * speed;
      const life = 0.35 + Math.random() * 0.55;
      this.particles.push({
        x, y,
        vx: Math.cos(ang) * sp,
        vy: Math.sin(ang) * sp - 40,
        gravity,
        size: size * (0.6 + Math.random() * 0.8),
        color,
        life,
        maxLife: life,
        rot: Math.random() * 6.28,
        vrot: (Math.random() - 0.5) * 10,
        shape: 'rect'
      });
    }
  }

  confetti(count = 70) {
    const palette = ['#ff2a85', '#00f5ff', '#ffe600', '#7bff38', '#ff8c00', '#b565ff', '#ffffff'];
    for (let i = 0; i < count; i++) {
      const life = 2.6 + Math.random() * 2.0;
      this.particles.push({
        x: Math.random() * W,
        y: -20 - Math.random() * 180,
        vx: (Math.random() - 0.5) * 220,
        vy: 110 + Math.random() * 220,
        gravity: 90,
        size: 8 + Math.random() * 7,
        color: palette[i % palette.length],
        life,
        maxLife: life,
        rot: Math.random() * 6.28,
        vrot: (Math.random() - 0.5) * 12,
        shape: 'confetti'
      });
    }
  }

  popText(x, y, text, color = '#ffe600', size = 28) {
    this.texts.push({ x, y, text, color, size, vy: -90, life: 0.95, maxLife: 0.95 });
  }

  triggerFlash(alpha = 0.75, color = '#ffffff') {
    this.flash = alpha;
    this.flashColor = color;
  }

  update(dt) {
    this.shake = Math.max(0, this.shake - dt * 32);
    this.flash = Math.max(0, this.flash - dt * 2.4);

    for (let i = this.particles.length - 1; i >= 0; i--) {
      const p = this.particles[i];
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.vy += p.gravity * dt;
      p.rot += p.vrot * dt;
      p.life -= dt;
      if (p.life <= 0) this.particles.splice(i, 1);
    }

    for (let i = this.texts.length - 1; i >= 0; i--) {
      const ft = this.texts[i];
      ft.y += ft.vy * dt;
      ft.life -= dt;
      if (ft.life <= 0) this.texts.splice(i, 1);
    }
  }

  draw(ctx) {
    for (const p of this.particles) {
      const a = clamp(p.life / p.maxLife, 0, 1);
      ctx.save();
      ctx.globalAlpha = a;
      ctx.translate(p.x, p.y);
      ctx.rotate(p.rot);
      ctx.fillStyle = p.color;
      if (p.shape === 'confetti') {
        ctx.fillRect(-p.size / 2, -p.size / 4, p.size, p.size * 0.55);
      } else {
        ctx.fillRect(-p.size / 2, -p.size / 2, p.size, p.size);
      }
      ctx.restore();
    }

    for (const ft of this.texts) {
      ctx.save();
      ctx.globalAlpha = clamp(ft.life / ft.maxLife, 0, 1);
      drawOutlinedText(ctx, ft.text, ft.x, ft.y, `900 ${ft.size}px "Segoe UI", sans-serif`, ft.color, '#000', 5);
      ctx.restore();
    }

    if (this.flash > 0.01) {
      ctx.save();
      ctx.globalAlpha = clamp(this.flash, 0, 1);
      ctx.fillStyle = this.flashColor;
      ctx.fillRect(0, 0, W, H);
      ctx.restore();
    }
  }
}
