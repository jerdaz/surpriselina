// ============================================================================
// LINA'S SURPRISE — MAIN ORCHESTRATOR (V4)
// - Fix: #btn-start verliest focus & #title-screen gaat volledig display:none
//   zodat drukken op A NOOIT meer het spel herstart!
// - Fix: #title-screen verbergt direct zodra het Papa Cheat-Menu opent zodat
//   het menu 100% vooraan ligt!
// - Live 4-Controller Diagnostiek & echte Multi-Controller testopties in Papa-Menu!
// ============================================================================

class SurpriseGame {
  constructor() {
    this.canvas = document.getElementById('gameCanvas');
    this.ctx = this.canvas.getContext('2d');
    this.titleScreenEl = document.getElementById('title-screen');
    this.startBtnEl = document.getElementById('btn-start');
    this.hudFsEl = document.getElementById('hud-fs');

    this.input = new InputManager();
    this.audio = new AudioDirector();
    this.vfx = new VFXManager();

    this.phases = [
      new Phase1Horse(this),
      new Phase2Tetris(this),
      new Phase3Mario(this),
      new Phase4PvZ(this),
      new Phase5Boss(this)
    ];

    this.cheatOptions = [
      { label: '1. Deel 1 — Horse Club (Begin)', run: () => this.goToPhase(0, { startOffset: 0 }) },
      { label: '2. Deel 1 — Vlak voor 100 km/u Cyber-Drop (0:37)', run: () => this.goToPhase(0, { startOffset: 37.0 }) },
      { label: '3. Deel 2 — Paarden-Tetris (Begin - 90s)', run: () => this.goToPhase(1, { startOffset: 0 }) },
      { label: '4. Deel 2 — Paarden-Tetris (Laatste 18s -> Eindtekst & Mario!)', run: () => this.goToPhase(1, { startOffset: 72.0 }) },
      { label: '5. Deel 3 — Super Mario 1-1 (Begin)', run: () => this.goToPhase(2, { nearPipe: false }) },
      { label: '6. Deel 3 — Super Mario 1-1 (Bij Vlaggenmast & Planten-Pijp)', run: () => this.goToPhase(2, { nearPipe: true }) },
      { label: '7. Deel 4 — Plants vs. Zombies Pea-Gun', run: () => this.goToPhase(3) },
      { label: '8. Deel 5 — CyberPapaPlant (Begin vanaf 0:00)', run: () => this.goToPhase(4, { startAtCoop: false }) },
      { label: '9. Deel 5 — CyberPapaPlant READY PLAYER 2–4! (Test echte controllers!)', run: () => this.goToPhase(4, { startAtCoop: true }) },
      { label: '0. Deel 5 — Breek Schild Nu (om met <4 controllers finale te testen)', run: () => {
        if (this.phaseIdx !== 4) this.goToPhase(4, { startAtCoop: true });
        this.phases[4].forceBreakShieldForTesting();
      }}
    ];

    this.phaseIdx = 0;
    this.started = false;
    this.assetsReady = false;
    this.cheatOpen = false;
    this.cheatCursor = 0;
    this.transitionAlpha = 0;
    this.titleTime = 0;
    this.lastTime = performance.now();

    this.mysteryStars = Array.from({ length: 65 }, () => ({
      x: Math.random() * W,
      y: Math.random() * 520,
      r: 1 + Math.random() * 2.5,
      phase: Math.random() * 6.28
    }));
    this.fireflies = Array.from({ length: 22 }, () => ({
      x: 80 + Math.random() * 620,
      y: 220 + Math.random() * 380,
      vx: (Math.random() - 0.5) * 28,
      vy: (Math.random() - 0.5) * 22,
      phase: Math.random() * 6.28
    }));

    this._bindUI();
    this._loadAllAssets().then(() => {
      this.assetsReady = true;
    });

    requestAnimationFrame((now) => this.loop(now));
  }

  _loadAllAssets() {
    return Assets.loadAll({
      bg_cyberhorse: 'assets/images/bg_cyberhorse.jpg',
      lina_horse: 'assets/images/sprites/lina_horse.png',
      cyber_horse: 'assets/images/sprites/cyber_horse.png',
      lina_pvz: 'assets/images/sprites/lina_pvz.png',
      zombie: 'assets/images/sprites/zombie.png',
      boss: 'assets/images/sprites/boss.png',
      hero_p1: 'assets/images/sprites/hero_p1.png',
      hero_p2: 'assets/images/sprites/hero_p2.png',
      hero_p3: 'assets/images/sprites/hero_p3.png',
      hero_p4: 'assets/images/sprites/hero_p4.png'
    });
  }

  _bindUI() {
    const fsBtn = document.getElementById('btn-fullscreen');

    const toggleFs = (e) => {
      if (e && e.currentTarget && e.currentTarget.blur) e.currentTarget.blur();
      if (!document.fullscreenElement) document.documentElement.requestFullscreen().catch(() => {});
      else document.exitFullscreen().catch(() => {});
    };

    // BELANGRIJKE FIX: startBtn klikken mag ALLEEN 1x werken voordat this.started true is!
    this.startBtnEl.addEventListener('click', (e) => {
      if (e && e.currentTarget && e.currentTarget.blur) e.currentTarget.blur();
      if (this.started || this.cheatOpen) return;
      this.startGame(0);
    });

    fsBtn.addEventListener('click', toggleFs);
    this.hudFsEl.addEventListener('click', toggleFs);
  }

  _lockHideTitleScreen() {
    this.startBtnEl.disabled = true;
    if (document.activeElement && document.activeElement.blur) {
      document.activeElement.blur();
    }
    this.titleScreenEl.classList.add('hidden');
    this.titleScreenEl.style.display = 'none';
    this.hudFsEl.classList.remove('hidden');
  }

  startGame(initialPhase = 0, options = {}) {
    if (this.started) return;
    this.started = true;
    this._lockHideTitleScreen();
    this.audio.init();
    this.goToPhase(initialPhase, options);
  }

  goToPhase(idx, options = {}) {
    this.phaseIdx = clamp(idx, 0, this.phases.length - 1);
    this.vfx.particles = [];
    this.vfx.texts = [];
    this.transitionAlpha = 1.0;
    this.phases[this.phaseIdx].enter(options);
  }

  nextPhase() {
    if (this.phaseIdx + 1 < this.phases.length) {
      this.goToPhase(this.phaseIdx + 1);
    }
  }

  _setCheatOpen(open) {
    this.cheatOpen = open;
    if (!this.started) {
      // Verberg de HTML surprise-box zolang het Papa Cheat-Menu openstaat!
      this.titleScreenEl.style.display = open ? 'none' : '';
    }
    if (document.activeElement && document.activeElement.blur) {
      document.activeElement.blur();
    }
  }

  loop(now) {
    const dt = Math.min(0.05, Math.max(0.001, (now - this.lastTime) / 1000));
    this.lastTime = now;

    const isMultiPlayerPhase = this.started && this.phaseIdx === 4 && (this.phases[4].pushedToEdge || this.phases[4].coopBannerShown);
    this.input.update(isMultiPlayerPhase);
    if (this.started) this.audio.resumeIfNeeded();

    if (this.input.consumeCheatTrigger()) {
      this._setCheatOpen(!this.cheatOpen);
      this.audio.init();
      this.audio.sfx('coin');
    }

    if (this.cheatOpen) {
      this._updateCheatMenu();
    }

    if (!this.started) {
      this.titleTime += dt;
      this._drawMysteryTitleScene(this.ctx, dt);

      const padCount = this.input.getConnectedPadCount();
      const statusEl = document.getElementById('pad-status');
      if (statusEl && padCount > 0) {
        statusEl.innerHTML = `🎮 Controller gereed — druk op <strong>A</strong> om je surprise te openen!`;
      }

      if (!this.cheatOpen && this.assetsReady) {
        if (this.input.players[0].aPressed || this.input.players[0].start || this.input.keyPressed('Space') || this.input.keyPressed('Enter')) {
          this.startGame(0);
        }
      }
    } else {
      if (this.input.keyPressed('KeyF')) {
        if (!document.fullscreenElement) document.documentElement.requestFullscreen().catch(() => {});
        else document.exitFullscreen().catch(() => {});
      }

      const curPhase = this.phases[this.phaseIdx];
      const hints = curPhase.getAudioHints ? curPhase.getAudioHints() : {};
      this.audio.update(dt, hints);

      if (!this.cheatOpen) {
        curPhase.update(dt, this.input);
        this.vfx.update(dt);
      }
      this.transitionAlpha = Math.max(0, this.transitionAlpha - dt * 2.6);

      this.ctx.save();
      if (this.vfx.shake > 0.2 && !this.cheatOpen) {
        const sx = (Math.random() - 0.5) * this.vfx.shake;
        const sy = (Math.random() - 0.5) * this.vfx.shake;
        this.ctx.translate(sx, sy);
      }

      curPhase.draw(this.ctx);
      this.vfx.draw(this.ctx);
      this.ctx.restore();

      if (this.transitionAlpha > 0.01) {
        this.ctx.save();
        this.ctx.globalAlpha = this.transitionAlpha * 0.42;
        this.ctx.fillStyle = '#ffffff';
        this.ctx.fillRect(0, 0, W, H);
        this.ctx.restore();
      }
    }

    if (this.cheatOpen) {
      this._drawCheatMenu(this.ctx);
    }

    this.input.endFrame();
    requestAnimationFrame((t) => this.loop(t));
  }

  _updateCheatMenu() {
    if (this.input.menuUpPressed()) {
      this.cheatCursor = (this.cheatCursor - 1 + this.cheatOptions.length) % this.cheatOptions.length;
      this.audio.sfx('rotate');
    } else if (this.input.menuDownPressed()) {
      this.cheatCursor = (this.cheatCursor + 1) % this.cheatOptions.length;
      this.audio.sfx('rotate');
    } else if (this.input.menuCancelPressed()) {
      this._setCheatOpen(false);
      return;
    } else if (this.input.keyPressed('KeyR')) {
      this.input.resetAssignments();
      this.audio.sfx('coin');
      return;
    } else if (this.input.menuConfirmPressed()) {
      this._executeCheat(this.cheatCursor);
      return;
    }

    for (let i = 0; i < 9; i++) {
      if (this.input.keyPressed(`Digit${i + 1}`)) {
        this._executeCheat(i);
        return;
      }
    }
    if (this.input.keyPressed('Digit0')) {
      this._executeCheat(9);
    }
  }

  _executeCheat(idx) {
    this._setCheatOpen(false);
    if (!this.started) {
      this.started = true;
      this._lockHideTitleScreen();
      this.audio.init();
    }
    this.cheatOptions[idx].run();
  }

  _drawCheatMenu(ctx) {
    ctx.save();
    ctx.fillStyle = 'rgba(5, 4, 16, 0.92)';
    ctx.fillRect(0, 0, W, H);

    const mw = 880;
    const mh = 650;
    const mx = (W - mw) / 2;
    const my = (H - mh) / 2;

    ctx.fillStyle = '#140c30';
    roundRect(ctx, mx, my, mw, mh, 24);
    ctx.fill();
    ctx.strokeStyle = '#ffe600';
    ctx.lineWidth = 4;
    ctx.stroke();

    drawOutlinedText(ctx, '🕵️‍♂️ GEHEIM PAPA TEST-MENU & CONTROLLER MONITOR', W / 2, my + 38, '900 26px "Segoe UI", sans-serif', '#ffe600', '#000', 5);
    drawOutlinedText(ctx, 'Kies met D-Pad ▲/▼ + [A] (of 1-9/0) • [R] reset controller-volgorde • Sluit met [B] / Esc', W / 2, my + 68, '700 14px "Segoe UI", sans-serif', '#bde8ff', '#000', 3);

    this.cheatOptions.forEach((opt, idx) => {
      const iy = my + 108 + idx * 38;
      const sel = idx === this.cheatCursor;
      if (sel) {
        ctx.fillStyle = 'rgba(0, 245, 255, 0.22)';
        roundRect(ctx, mx + 28, iy - 16, mw - 56, 33, 9);
        ctx.fill();
        ctx.strokeStyle = '#00f5ff';
        ctx.lineWidth = 2;
        ctx.stroke();
      }
      drawOutlinedText(
        ctx,
        (sel ? '▶  ' : '    ') + opt.label,
        mx + 46, iy,
        sel ? '900 18px "Segoe UI", sans-serif' : '700 17px "Segoe UI", sans-serif',
        sel ? '#ffe600' : '#ffffff',
        '#000', 4, 'left'
      );
    });

    // Live 4-Controller Diagnostiek Paneel onderin het menu!
    const diagY = my + 498;
    ctx.fillStyle = 'rgba(0, 0, 0, 0.55)';
    roundRect(ctx, mx + 28, diagY, mw - 56, 134, 14);
    ctx.fill();
    ctx.strokeStyle = 'rgba(123, 255, 56, 0.45)';
    ctx.lineWidth = 2;
    ctx.stroke();

    drawOutlinedText(ctx, '🎮 LIVE CONTROLLER CHECK (druk op knoppen om te testen):', mx + 44, diagY + 22, '800 15px "Segoe UI", sans-serif', '#7bff38', '#000', 3, 'left');
    const diagLines = this.input.getDiagnostics();
    diagLines.slice(0, 4).forEach((line, i) => {
      drawOutlinedText(ctx, line, mx + 44, diagY + 48 + i * 24, '700 14px monospace', '#ffffff', '#000', 3, 'left');
    });

    ctx.restore();
  }

  _drawMysteryTitleScene(ctx, dt) {
    const t = this.titleTime;

    const sky = ctx.createLinearGradient(0, 0, 0, H);
    sky.addColorStop(0, '#07051a');
    sky.addColorStop(0.55, '#19103b');
    sky.addColorStop(1, '#2b1847');
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, W, H);

    for (const st of this.mysteryStars) {
      const a = 0.35 + 0.65 * Math.abs(Math.sin(t * 1.8 + st.phase));
      ctx.fillStyle = `rgba(255, 244, 200, ${a})`;
      ctx.beginPath();
      ctx.arc(st.x, st.y, st.r, 0, Math.PI * 2);
      ctx.fill();
    }

    const moonG = ctx.createRadialGradient(340, 165, 18, 340, 165, 170);
    moonG.addColorStop(0, 'rgba(255, 246, 195, 0.95)');
    moonG.addColorStop(0.35, 'rgba(255, 214, 102, 0.32)');
    moonG.addColorStop(1, 'rgba(255, 214, 102, 0)');
    ctx.fillStyle = moonG;
    ctx.beginPath();
    ctx.arc(340, 165, 170, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#120c29';
    ctx.beginPath();
    ctx.ellipse(320, 610, 480, 160, 0, Math.PI, 0);
    ctx.ellipse(920, 620, 520, 150, 0, Math.PI, 0);
    ctx.fill();

    ctx.fillStyle = '#0a0718';
    ctx.fillRect(0, 585, W, H - 585);

    const spot = ctx.createRadialGradient(360, 540, 20, 360, 480, 310);
    spot.addColorStop(0, 'rgba(255, 205, 86, 0.32)');
    spot.addColorStop(1, 'rgba(255, 205, 86, 0)');
    ctx.fillStyle = spot;
    ctx.beginPath();
    ctx.arc(360, 480, 310, 0, Math.PI * 2);
    ctx.fill();

    const horse = Assets.get('lina_horse');
    if (horse) {
      ctx.save();
      const gentleBob = Math.sin(t * 2.2) * 5;
      ctx.translate(265, 590 + gentleBob);
      ctx.drawImage(horse, -145, -245, 290, 248);
      ctx.restore();
    }

    ctx.save();
    const wobble = Math.sin(t * 4.5) * 0.045 * Math.max(0, Math.sin(t * 1.4));
    ctx.translate(525, 535);
    ctx.rotate(wobble);

    ctx.fillStyle = '#c9184a';
    roundRect(ctx, -54, -48, 108, 92, 12);
    ctx.fill();
    ctx.strokeStyle = '#ffd166';
    ctx.lineWidth = 3.5;
    ctx.stroke();

    ctx.fillStyle = '#ffd166';
    ctx.fillRect(-11, -48, 22, 92);
    ctx.fillRect(-54, -8, 108, 18);

    ctx.fillStyle = '#e01e5a';
    roundRect(ctx, -60, -64, 120, 22, 8);
    ctx.fill();
    ctx.strokeRect(-60, -64, 120, 22);

    ctx.strokeStyle = '#ffd166';
    ctx.lineWidth = 7;
    ctx.beginPath();
    ctx.ellipse(-18, -74, 18, 10, -0.35, 0, Math.PI * 2);
    ctx.ellipse(18, -74, 18, 10, 0.35, 0, Math.PI * 2);
    ctx.stroke();

    const qFloat = Math.sin(t * 3.2) * 6;
    drawOutlinedText(ctx, '?', 0, -112 + qFloat, '900 42px "Segoe UI", sans-serif', '#ffe680', '#3c096c', 6);
    ctx.restore();

    for (const f of this.fireflies) {
      f.x += f.vx * dt;
      f.y += f.vy * dt;
      if (f.x < 40 || f.x > 680) f.vx *= -1;
      if (f.y < 180 || f.y > 590) f.vy *= -1;
      const glow = 0.4 + 0.6 * Math.abs(Math.sin(t * 3 + f.phase));
      ctx.fillStyle = `rgba(255, 225, 110, ${glow})`;
      ctx.beginPath();
      ctx.arc(f.x, f.y, 3, 0, Math.PI * 2);
      ctx.fill();
    }
  }
}

window.addEventListener('DOMContentLoaded', () => {
  window.game = new SurpriseGame();
});
