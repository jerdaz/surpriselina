// ============================================================================
// FASE 5: CYBERPAPASINT — 4-PLAYER FAMILIE CO-OP BOSS & CADEAU FINALE!
// Met alle 5 jouw iconische Casio & G-Shock horloges in hoog detail:
// 1) G-Shock GA-V01-9AER "CoolEyes" (fel neongeel, 4 bolle bumpers + 2 CoolEyes!)
// 2) G-Shock GW-M5610U (zwarte square G-Shock met het iconische rode kader!)
// 3) Casio F-91W (slank zwart met het koningsblauwe kader!)
// 4) Casio A168WG (geelgouden kast & gouden schakelband!)
// 5) Zilveren Casio Royale AE-1200WHD (stalen kast met wereldkaart & ronde radar!)
// ============================================================================

const CASIO_MODELS = ['cooleyes', '5610u', 'f91w', 'a168wg', 'royale'];

function drawIconicCasioWatch(ctx, x, y, rot, scale, model) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(rot);
  ctx.scale(scale, scale);

  if (model === 'cooleyes') {
    // 1. Casio G-Shock GA-V01-9AER "CoolEyes": fel neongeel/chartreuse, organische bumper-kast + 2 CoolEyes!
    ctx.shadowColor = '#e6ff00';
    ctx.shadowBlur = 14;
    ctx.fillStyle = '#e6ff00';
    roundRect(ctx, -11, -34, 22, 68, 7);
    ctx.fill();

    // 4 organische bumper-lobben
    [[-17, -14], [17, -14], [-17, 14], [17, 14]].forEach(([bx, by]) => {
      ctx.beginPath(); ctx.arc(bx, by, 10, 0, Math.PI * 2); ctx.fill();
    });

    // Bolle hoofdkast
    ctx.beginPath();
    ctx.ellipse(0, 0, 24, 21, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.shadowBlur = 0;
    ctx.strokeStyle = '#99b300';
    ctx.lineWidth = 2;
    ctx.stroke();

    // Donkere binnenring + LCD
    ctx.fillStyle = '#181a16';
    ctx.beginPath(); ctx.ellipse(0, 0, 16, 14, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#c5d8bc';
    ctx.beginPath(); ctx.ellipse(0, 3, 12, 8, 0, 0, Math.PI * 2); ctx.fill();

    // De 2 iconische CoolEyes oogjes bovenaan!
    ctx.fillStyle = '#e6ff00';
    ctx.beginPath();
    ctx.ellipse(-6, -5, 5.5, 3.8, 0.2, 0, Math.PI * 2);
    ctx.ellipse(6, -5, 5.5, 3.8, -0.2, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#111';
    ctx.beginPath();
    ctx.arc(-6, -5, 2, 0, Math.PI * 2);
    ctx.arc(6, -5, 2, 0, Math.PI * 2);
    ctx.fill();
  } else if (model === '5610u') {
    // 2. Casio G-Shock GW-M5610U: zwarte achthoekige square + iconische RODE kaderlijn!
    ctx.fillStyle = '#17171c';
    roundRect(ctx, -10, -32, 20, 64, 4);
    ctx.fill();

    ctx.fillStyle = '#222229';
    ctx.strokeStyle = '#3a3a44';
    ctx.lineWidth = 1.5;
    roundRect(ctx, -21, -19, 42, 38, 7);
    ctx.fill();
    ctx.stroke();

    // Beroemde rode 5610 lijn!
    ctx.strokeStyle = '#e61e2a';
    ctx.lineWidth = 2.4;
    roundRect(ctx, -16, -13, 32, 26, 4);
    ctx.stroke();

    ctx.fillStyle = '#c2cfb8';
    roundRect(ctx, -13, -10, 26, 20, 2);
    ctx.fill();
    ctx.fillStyle = '#161f14';
    ctx.font = '900 8.5px monospace';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('05:12', 0, 1);
  } else if (model === 'f91w') {
    // 3. Casio F-91W: slanke zwarte klassieker + BLAUW kaderlijntje!
    ctx.fillStyle = '#141519';
    roundRect(ctx, -9, -30, 18, 60, 3);
    ctx.fill();

    ctx.fillStyle = '#1d1f26';
    roundRect(ctx, -18, -16, 36, 32, 5);
    ctx.fill();

    ctx.strokeStyle = '#1e78ff';
    ctx.lineWidth = 2.2;
    roundRect(ctx, -14, -12, 28, 24, 3);
    ctx.stroke();

    ctx.fillStyle = '#becab6';
    roundRect(ctx, -11, -8, 22, 16, 2);
    ctx.fill();
    ctx.fillStyle = '#141a12';
    ctx.font = '900 8px monospace';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('F-91W', 0, 0);
  } else if (model === 'a168wg') {
    // 4. Gouden Casio A168WG: glanzende geelgouden schakelband & gouden retro kast!
    ctx.shadowColor = '#ffd60a';
    ctx.shadowBlur = 10;
    ctx.fillStyle = '#d4a017';
    roundRect(ctx, -10, -32, 20, 64, 3);
    ctx.fill();
    ctx.shadowBlur = 0;

    // Schakels op de gouden band
    ctx.strokeStyle = '#9e7208';
    ctx.lineWidth = 1;
    for (let sy = -28; sy <= 28; sy += 6) {
      ctx.beginPath(); ctx.moveTo(-10, sy); ctx.lineTo(10, sy); ctx.stroke();
    }

    ctx.fillStyle = '#ffd447';
    ctx.strokeStyle = '#9e7208';
    ctx.lineWidth = 2;
    roundRect(ctx, -19, -17, 38, 34, 6);
    ctx.fill();
    ctx.stroke();

    ctx.strokeStyle = '#2b7a78';
    ctx.lineWidth = 1.8;
    roundRect(ctx, -14, -12, 28, 24, 3);
    ctx.stroke();

    ctx.fillStyle = '#d6d4b8';
    roundRect(ctx, -11, -8, 22, 16, 2);
    ctx.fill();
    ctx.fillStyle = '#1f1d14';
    ctx.font = '900 8px monospace';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('05:12', 0, 0);
  } else {
    // 5. Zilveren Casio Royale (AE-1200WHD): stalen kast + rond LCD klokje + wereldkaart!
    ctx.fillStyle = '#adb5bd';
    roundRect(ctx, -11, -33, 22, 66, 3);
    ctx.fill();

    ctx.fillStyle = '#dee2e6';
    ctx.strokeStyle = '#495057';
    ctx.lineWidth = 2;
    roundRect(ctx, -21, -20, 42, 40, 6);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = '#c4d1bf';
    roundRect(ctx, -16, -15, 32, 30, 3);
    ctx.fill();

    // Rond LCD radar-klokje linksboven + wereldkaart rechtsboven + balk ertussen!
    ctx.strokeStyle = '#2b332b';
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.arc(-8, -7, 5.5, 0, Math.PI * 2);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(-8, -7); ctx.lineTo(-5, -9);
    ctx.stroke();

    // Wereldkaartje rechtsboven
    ctx.fillStyle = '#3a4f41';
    ctx.fillRect(1, -12, 13, 9);
    // Scheidingsbalk
    ctx.fillStyle = '#212529';
    ctx.fillRect(-16, 0, 32, 2.2);

    ctx.fillStyle = '#151c15';
    ctx.font = '900 8px monospace';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('05:12', 0, 9);
  }

  ctx.restore();
}

class Phase5Boss {
  constructor(game) {
    this.game = game;
  }

  enter(options = {}) {
    const startAtCoop = !!options.startAtCoop;
    this.t = startAtCoop ? 48.5 : 0;
    this.stage = startAtCoop ? 'battle' : 'intro';
    this.stageTime = 0;

    this.bossEntered = startAtCoop;
    this.pushedToEdge = startAtCoop;
    this.coopBannerShown = startAtCoop;
    this.shieldBroken = false;
    this.coopFightTime = 0;

    // GEEN AI! Elke speler 1..4 wordt 100% door zijn eigen echte controller bestuurd!
    this.heroes = [
      { id: 0, sprite: 'hero_p1', label: 'LINA (P1)', active: true, x: startAtCoop ? 155 : 210, y: 370, color: '#ff4fd8', cd: 0, bounce: 0 },
      { id: 1, sprite: 'hero_p2', label: 'SPELER 2', active: false, x: 165, y: 215, color: '#00f5ff', cd: 0, bounce: 0 },
      { id: 2, sprite: 'hero_p3', label: 'SPELER 3', active: false, x: 165, y: 505, color: '#ffbe0b', cd: 0, bounce: 0 },
      { id: 3, sprite: 'hero_p4', label: 'SPELER 4', active: false, x: 255, y: 610, color: '#5cff4d', cd: 0, bounce: 0 }
    ];

    this.boss = {
      x: 990,
      y: startAtCoop ? 360 : -260,
      targetY: 360,
      hp: startAtCoop ? 760 : 1000,
      maxHp: 1000,
      shieldActive: startAtCoop,
      hitFlash: 0,
      attackTimer: 1.2,
      pattern: 0
    };

    this.shots = [];
    this.watches = [];
    this.hearts = [];
    this.fireworksTimer = 0;

    this.kissProjectile = { x: 960, y: 360, scale: 0.4 };
    this.gift = { y: -180, vy: 0, landed: false, wobble: 0 };

    this.game.audio.playTrack('track5', startAtCoop ? 48.5 : 0, 0.6);
  }

  getAudioHints() {
    return { bossIntensity: 1 - clamp(this.boss.hp / this.boss.maxHp, 0, 1) };
  }

  // Handige test-functie vanuit het Papa-menu als je even met minder dan 4 fysieke controllers wilt testen!
  forceBreakShieldForTesting() {
    this.shieldBroken = true;
    this.boss.shieldActive = false;
    this.game.audio.sfx('powerup');
    this.game.vfx.triggerFlash(0.65, '#ffe600');
    this.game.vfx.popText(W / 2, 165, '⚡ SCHILD VRIJGEGEVEN VOOR TEST! ⚡', '#ffe600', 32);
  }

  getJoinedCount() {
    return this.heroes.filter((h) => h.active).length;
  }

  _joinHero(idx, input) {
    const h = this.heroes[idx];
    if (!h || h.active) return;
    h.active = true;
    this.game.audio.sfx('join');
    this.game.vfx.burst(h.x, h.y, h.color, 34, 340);
    this.game.vfx.popText(h.x + 85, h.y - 60, `🎉 ${h.label} DOET MEE!!`, h.color, 28);
    this.game.vfx.shake = 12;
    input.rumble(idx, 180, 0.5, 0.8);

    if (this.getJoinedCount() >= 4 && !this.shieldBroken) {
      this.shieldBroken = true;
      this.boss.shieldActive = false;
      this.game.audio.sfx('boom');
      this.game.audio.sfx('powerup');
      this.game.vfx.triggerFlash(0.75, '#ffe600');
      this.game.vfx.popText(W / 2, 165, '⚡ FAMILIE COMPLEET! SCHILD GEBROKEN!! ⚡', '#ffe600', 34);
      input.rumbleAll(260, 0.6, 0.9);
    }
  }

  update(dt, input) {
    this.t += dt;
    this.stageTime += dt;
    const rawAudio = this.game.audio.getTime('track5');
    const audioT = rawAudio >= 0 ? rawAudio : this.t;

    // ECHTE MULTI-CONTROLLER JOIN (0% AI!):
    // Zodra het gevecht om hulp vraagt (of direct als je via het Papa-menu op READY PLAYER 2-4 start),
    // spawnt elke fysieke controller 2, 3 en 4 zodra die speler op A / een knop drukt of zijn stick beweegt!
    if (this.pushedToEdge || this.coopBannerShown) {
      for (let i = 1; i < 4; i++) {
        const pad = input.players[i];
        if (!this.heroes[i].active && pad && pad.connected) {
          if (pad.anyPressed || Math.hypot(pad.x, pad.y) > 0.45) {
            this._joinHero(i, input);
          }
        }
      }
    }

    if (this.stage === 'intro' || this.stage === 'battle') {
      if (!this.bossEntered && (audioT >= 10.8 || this.t >= 11.0)) {
        this.bossEntered = true;
        this.stage = 'battle';
        this.stageTime = 0;
        this.game.audio.sfx('boom');
        this.game.vfx.triggerFlash(0.9, '#5cff4d');
        this.game.vfx.shake = 26;
        this.game.vfx.popText(W / 2, 180, '👑 CYBERPAPAPLANT VERSCHIJNT!! 🌿⌚', '#ffe600', 40);
        input.rumbleAll(320, 0.7, 1.0);
      }

      if (this.bossEntered) {
        this.boss.y = lerp(this.boss.y, this.boss.targetY, dt * 4.5);
        this.boss.targetY = 365 + Math.sin(this.t * 1.85) * 145;
      }

      if (!this.pushedToEdge && audioT >= 33.0 && !this.shieldBroken) {
        this.pushedToEdge = true;
        this.boss.shieldActive = true;
        this.heroes[0].x = 145;
        this.game.audio.sfx('powerup');
        this.game.vfx.shake = 16;
        this.game.vfx.burst(this.boss.x - 90, this.boss.y, '#ffe600', 36, 420);
        this.game.vfx.popText(W / 2, 200, '🛡️ CYBER-SCHILD ACTIEF! ROEP HULP! 🛡️', '#ffe600', 32);
      }

      if (!this.coopBannerShown && (audioT >= 48.8 || this.boss.hp <= 760)) {
        this.coopBannerShown = true;
        if (!this.shieldBroken) {
          this.boss.shieldActive = true;
          this.game.audio.sfx('join');
          this.game.vfx.confetti(55);
        }
      }

      // Besturing voor alle actieve spelers — 100% via hun eigen fysieke controller!
      for (const h of this.heroes) {
        if (!h.active) continue;
        h.bounce = Math.max(0, h.bounce - dt * 4);
        const pad = input.players[h.id];

        if (pad && (pad.connected || h.id === 0)) {
          const maxRight = this.boss.shieldActive ? 430 : 650;
          h.x = clamp(h.x + pad.x * 410 * dt, 90, maxRight);
          h.y = clamp(h.y + pad.y * 410 * dt, 130, H - 105);

          h.cd -= dt;
          const wantsFire = pad.a || pad.b || pad.xBtn || pad.rt;
          if (wantsFire && h.cd <= 0 && this.bossEntered) {
            h.cd = 0.155;
            const aimDy = (this.boss.y - h.y) * 0.42 + (Math.random() - 0.5) * 32;
            this.shots.push({
              x: h.x + 49,
              y: h.y - 31,
              vx: 940,
              vy: aimDy,
              color: h.color
            });
            if (h.id === 0) this.game.audio.sfx('pea');
          }
        }
      }

      // CyberPapaSint Horloge-aanvallen (alle 5 de iconische Casio's!)
      if (this.bossEntered) {
        this.boss.hitFlash = Math.max(0, this.boss.hitFlash - dt * 6);
        this.boss.attackTimer -= dt;
        if (this.boss.attackTimer <= 0) {
          this.boss.pattern = (this.boss.pattern + 1) % 3;
          this.boss.attackTimer = this.shieldBroken ? 1.05 : 1.35;

          if (this.boss.pattern === 0) {
            [-0.28, 0, 0.28].forEach((ang, idx) => {
              const model = CASIO_MODELS[(Math.floor(this.t * 3) + idx) % CASIO_MODELS.length];
              this.watches.push({
                x: this.boss.x - 115,
                y: this.boss.y + (idx - 1) * 42,
                vx: -Math.cos(ang) * 390,
                vy: Math.sin(ang) * 390,
                rot: 0,
                vrot: (idx % 2 === 0 ? 1 : -1) * 5.2,
                model
              });
            });
          } else {
            const model = CASIO_MODELS[Math.floor(Math.random() * CASIO_MODELS.length)];
            this.watches.push({
              x: this.boss.x - 115,
              y: this.boss.y,
              vx: -460,
              vy: (this.heroes[0].y - this.boss.y) * 0.65,
              rot: 0,
              vrot: 6.5,
              model
            });
          }
        }
      }

      const canDefeat = this.shieldBroken || this.getJoinedCount() >= 4;
      if (canDefeat) this.coopFightTime += dt;

      for (let i = this.shots.length - 1; i >= 0; i--) {
        const s = this.shots[i];
        s.x += s.vx * dt;
        s.y += s.vy * dt;
        if (s.x > W + 50) { this.shots.splice(i, 1); continue; }

        if (this.bossEntered && Math.hypot(s.x - this.boss.x, s.y - this.boss.y) < 135) {
          this.shots.splice(i, 1);
          this.boss.hitFlash = 1;
          this.game.vfx.burst(s.x, s.y, this.boss.shieldActive ? '#ffe600' : s.color, 6, 200);

          if (!canDefeat) {
            this.boss.hp = Math.max(750, this.boss.hp - 1.2);
          } else {
            // Schaal schade slim op het aantal actieve menselijke spelers zodat ook een 2-controller test ~55s duurt!
            const playerScale = 4 / Math.max(1, this.getJoinedCount());
            const paceBoost = this.coopFightTime > 48 ? 1.45 : 1.0;
            this.boss.hp = Math.max(0, this.boss.hp - 0.62 * playerScale * paceBoost);
            if (this.boss.hp <= 0) {
              this._startFinale(input);
              return;
            }
          }
        }
      }

      for (let i = this.watches.length - 1; i >= 0; i--) {
        const w = this.watches[i];
        w.x += w.vx * dt;
        w.y += w.vy * dt;
        w.rot += w.vrot * dt;

        for (const h of this.heroes) {
          if (!h.active) continue;
          if (Math.hypot(w.x - h.x, w.y - h.y) < 44) {
            h.bounce = 1;
            w.vx = Math.abs(w.vx) * 1.1;
            w.vy = -260;
            this.game.vfx.burst(w.x, w.y, '#e6ff00', 10, 220);
            this.game.audio.sfx('rotate');
          }
        }

        if (w.x < -90 || w.x > W + 120 || w.y < -90 || w.y > H + 90) {
          this.watches.splice(i, 1);
        }
      }
    } else if (this.stage === 'rainbow_kiss') {
      this.boss.hitFlash = (Math.sin(this.t * 30) + 1) * 0.5;
      this.boss.y = lerp(this.boss.y, 350, dt * 4);
      this.game.vfx.shake = 14;

      for (const w of this.watches) {
        w.x += w.vx * dt;
        w.y += w.vy * dt;
        w.vy += 320 * dt;
        w.rot += w.vrot * dt;
      }

      if (Math.random() < 0.45) {
        this.game.vfx.burst(this.boss.x + (Math.random() - 0.5) * 140, this.boss.y + (Math.random() - 0.5) * 140, '#ffe600', 6, 260);
      }

      if (this.stageTime >= 3.4) {
        this.stage = 'papa_kiss';
        this.stageTime = 0;
        this.kissProjectile = { x: this.boss.x - 40, y: this.boss.y, scale: 0.5 };
        this.game.audio.sfx('kiss');
        this.game.vfx.triggerFlash(0.8, '#ff85e4');
        this.game.vfx.confetti(95);
        input.rumbleAll(250, 0.5, 0.8);
      }
    } else if (this.stage === 'papa_kiss') {
      this.kissProjectile.x = lerp(this.kissProjectile.x, 340, dt * 2.2);
      this.kissProjectile.y = 350 + Math.sin(this.stageTime * 6) * 28;
      this.kissProjectile.scale = lerp(this.kissProjectile.scale, 2.3, dt * 1.8);

      if (Math.random() < 0.35) {
        this.hearts.push({
          x: this.kissProjectile.x,
          y: this.kissProjectile.y,
          vx: (Math.random() - 0.5) * 220,
          vy: -120 - Math.random() * 140,
          life: 1.4
        });
      }

      if (this.stageTime >= 3.0) {
        this.stage = 'gift_drop';
        this.stageTime = 0;
        this.game.audio.sfx('boom');
        this.game.audio.sfx('powerup');
        this.game.vfx.triggerFlash(0.95, '#ffe600');
        this.game.vfx.confetti(140);
      }
    } else if (this.stage === 'gift_drop') {
      if (!this.gift.landed) {
        this.gift.vy += 1350 * dt;
        this.gift.y += this.gift.vy * dt;
        if (this.gift.y >= 395) {
          this.gift.y = 395;
          this.gift.landed = true;
          this.game.vfx.shake = 18;
          this.game.audio.sfx('lock');
          this.game.vfx.burst(W / 2, 460, '#ffe600', 40, 360);
          input.rumbleAll(200, 0.6, 0.9);
        }
      } else {
        this.gift.wobble = Math.sin(this.t * 9) * 0.07;
        const anyA = input.players.some((p) => p.aPressed) || input.keyPressed('Space') || input.keyPressed('Enter');
        if (anyA && this.stageTime > 1.0) {
          this.stage = 'unwrapped';
          this.stageTime = 0;
          this.game.audio.sfx('boom');
          this.game.audio.sfx('join');
          this.game.audio.sfx('powerup');
          this.game.vfx.triggerFlash(0.95, '#ffffff');
          this.game.vfx.confetti(180);
          this.game.vfx.shake = 22;
          input.rumbleAll(420, 0.8, 1.0);
        }
      }
    } else if (this.stage === 'unwrapped') {
      this.fireworksTimer -= dt;
      if (this.fireworksTimer <= 0) {
        this.fireworksTimer = 0.55;
        const fx = 180 + Math.random() * (W - 360);
        const fy = 110 + Math.random() * 240;
        const cols = ['#ff2a85', '#00f5ff', '#ffe600', '#7bff38', '#ff8c00'];
        this.game.vfx.burst(fx, fy, cols[Math.floor(Math.random() * cols.length)], 28, 320, 180, 7);
        this.game.vfx.confetti(18);
      }
    }

    for (let i = this.hearts.length - 1; i >= 0; i--) {
      const ht = this.hearts[i];
      ht.x += ht.vx * dt;
      ht.y += ht.vy * dt;
      ht.life -= dt;
      if (ht.life <= 0) this.hearts.splice(i, 1);
    }
  }

  _startFinale(input) {
    this.stage = 'rainbow_kiss';
    this.stageTime = 0;
    this.shots = [];
    this.watches = [];

    this.game.audio.triggerVictoryMusic();
    this.game.audio.sfx('boom');
    this.game.vfx.triggerFlash(0.9, '#ffe600');
    this.game.vfx.shake = 28;
    input.rumbleAll(400, 0.8, 1.0);

    // Spectaculaire fontein van alle 5 zijn Casio & G-Shock modellen!
    for (let i = 0; i < 30; i++) {
      const ang = (i / 30) * Math.PI * 2;
      const sp = 240 + Math.random() * 450;
      this.watches.push({
        x: this.boss.x,
        y: this.boss.y,
        vx: Math.cos(ang) * sp,
        vy: Math.sin(ang) * sp - 180,
        rot: Math.random() * 6,
        vrot: (Math.random() - 0.5) * 14,
        model: CASIO_MODELS[i % CASIO_MODELS.length]
      });
    }
  }

  draw(ctx) {
    // Epische Cyber-Tuin / Cyber-Plant Arena (groen & paars neon + sporen & ranken)
    const bg = ctx.createRadialGradient(W * 0.72, H * 0.42, 40, W * 0.5, H * 0.5, 920);
    bg.addColorStop(0, '#2d0a5e');
    bg.addColorStop(0.55, '#111f18');
    bg.addColorStop(1, '#050a08');
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, W, H);

    // Subtiele gloeiende cyber-ranken en sporen in de achtergrond
    ctx.save();
    ctx.strokeStyle = 'rgba(92, 255, 77, 0.16)';
    ctx.lineWidth = 4;
    for (let i = 0; i < 6; i++) {
      const vx = 110 + i * 220;
      ctx.beginPath();
      ctx.moveTo(vx, 0);
      ctx.bezierCurveTo(vx - 60, 180, vx + 70, 360, vx - 20, 560);
      ctx.stroke();
    }
    for (let i = 0; i < 20; i++) {
      const sx = (i * 197 + this.t * 16) % W;
      const sy = (i * 113 + Math.sin(this.t * 1.8 + i) * 28) % 540;
      ctx.fillStyle = i % 2 === 0 ? 'rgba(92, 255, 77, 0.35)' : 'rgba(255, 230, 0, 0.25)';
      ctx.beginPath();
      ctx.arc(sx, sy, 2.5 + (i % 3), 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();

    // Neon-groene Cyber-Tuin Arena vloer
    ctx.strokeStyle = 'rgba(92, 255, 77, 0.28)';
    ctx.lineWidth = 2;
    for (let y = 560; y < H; y += 36) {
      ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(W, y); ctx.stroke();
    }
    for (let x = 0; x <= W; x += 90) {
      ctx.beginPath(); ctx.moveTo(x, 560); ctx.lineTo((x - W / 2) * 1.4 + W / 2, H); ctx.stroke();
    }

    if (!this.bossEntered) {
      const pulse = 0.6 + Math.sin(this.t * 8) * 0.35;
      ctx.save();
      ctx.globalAlpha = pulse;
      drawOutlinedText(ctx, '⚡ WIE KOMT DAAR UIT DE CYBER-TUIN...?! ⚡', W / 2, H / 2 - 20, '900 36px "Segoe UI", sans-serif', '#5cff4d', '#000', 6);
      ctx.restore();
    }

    if (this.stage === 'rainbow_kiss') {
      for (const h of this.heroes) {
        if (!h.active) continue;
        ctx.save();
        ctx.strokeStyle = h.color;
        ctx.shadowColor = h.color;
        ctx.shadowBlur = 24;
        ctx.lineWidth = 18 + Math.sin(this.t * 28 + h.id) * 5;
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(h.x + 49, h.y - 31);
        ctx.lineTo(this.boss.x, this.boss.y);
        ctx.stroke();
        ctx.restore();
      }
      drawOutlinedText(ctx, '🌈 FAMILIE SUPER-STRAAL: DWING HEM TOT EEN KUS!! 💋', W / 2, 92, '900 34px "Segoe UI", sans-serif', '#ffe600', '#000', 6);
    }

    if (this.bossEntered && this.stage !== 'gift_drop' && this.stage !== 'unwrapped') {
      this._drawCyberPapaPlant(ctx);
    }

    for (const h of this.heroes) {
      if (!h.active) continue;
      this._drawHero(ctx, h);
    }

    for (const s of this.shots) {
      ctx.save();
      ctx.fillStyle = s.color;
      ctx.shadowColor = s.color;
      ctx.shadowBlur = 14;
      ctx.beginPath();
      ctx.arc(s.x, s.y, 10, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#fff';
      ctx.beginPath();
      ctx.arc(s.x - 2, s.y - 2, 4, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    // Alle vliegende iconische Casio & G-Shock horloges!
    for (const w of this.watches) {
      drawIconicCasioWatch(ctx, w.x, w.y, w.rot, 1.12, w.model);
    }

    for (const ht of this.hearts) {
      ctx.save();
      ctx.globalAlpha = clamp(ht.life / 1.4, 0, 1);
      drawOutlinedText(ctx, '❤️', ht.x, ht.y, '32px sans-serif', '#ff4fd8', '#000', 3);
      ctx.restore();
    }

    if (this.stage === 'papa_kiss') {
      this._drawGiantKiss(ctx, this.kissProjectile.x, this.kissProjectile.y, this.kissProjectile.scale);
      drawOutlinedText(ctx, '💋 "OKÉ GEWONNEN!! DIKKE KUS VOOR LINA!!" 💋', W / 2, 96, '900 36px "Segoe UI", sans-serif', '#ffe600', '#000', 6);
    }

    if (this.stage === 'gift_drop' || this.stage === 'unwrapped') {
      this._drawGiftFinale(ctx);
    }

    if (this.stage === 'battle' && this.bossEntered) {
      this._drawBossHUD(ctx);
    }

    if (this.stage === 'intro' || this.stage === 'battle') {
      drawCreativePoem(ctx, 'track5', this.game.audio.getTime('track5'), 'boss', this.t);
    }
  }

  _drawCyberPapaPlant(ctx) {
    const sprite = Assets.get('boss');
    ctx.save();
    ctx.translate(this.boss.x, this.boss.y);

    // Alle 5 zijn iconische Casio's zweven als krachtige tijd-satellieten rond zijn pantser!
    for (let i = 0; i < 5; i++) {
      const a = this.t * 1.9 + (i * Math.PI * 2) / 5;
      const rx = Math.cos(a) * 176;
      const ry = Math.sin(a) * 152;
      drawIconicCasioWatch(ctx, rx, ry, Math.sin(this.t * 3 + i) * 0.25, 0.98, CASIO_MODELS[i]);
    }

    // Smaragdgroen & gouden CyberPapaPlant aura
    const aura = ctx.createRadialGradient(0, 0, 30, 0, 0, 180);
    aura.addColorStop(0, 'rgba(92, 255, 77, 0.36)');
    aura.addColorStop(0.6, 'rgba(255, 214, 10, 0.16)');
    aura.addColorStop(1, 'rgba(0, 0, 0, 0)');
    ctx.fillStyle = aura;
    ctx.beginPath();
    ctx.arc(0, 0, 180, 0, Math.PI * 2);
    ctx.fill();

    const sway = this.stage === 'papa_kiss' ? Math.sin(this.t * 10) * 0.14 : Math.sin(this.t * 2.5) * 0.04;
    ctx.rotate(sway);

    if (this.boss.hitFlash > 0) {
      ctx.filter = `brightness(${1 + this.boss.hitFlash * 0.75})`;
    }

    if (sprite) {
      const ratio = sprite.width / sprite.height;
      const h = 345;
      const w = h * ratio;
      ctx.drawImage(sprite, -w / 2, -h / 2, w, h);
    }

    if (this.boss.shieldActive) {
      ctx.filter = 'none';
      ctx.strokeStyle = '#5cff4d';
      ctx.shadowColor = '#ffd60a';
      ctx.shadowBlur = 14;
      ctx.lineWidth = 6;
      ctx.setLineDash([18, 10]);
      ctx.lineDashOffset = -this.t * 60;
      ctx.beginPath();
      ctx.arc(0, 0, 175, 0, Math.PI * 2);
      ctx.stroke();
      ctx.setLineDash([]);
    }

    ctx.restore();
  }

  _drawHero(ctx, h) {
    const sprite = Assets.get(h.sprite);
    ctx.save();
    const victoryJump = (this.stage === 'gift_drop' || this.stage === 'unwrapped')
      ? Math.abs(Math.sin(this.t * 7 + h.id)) * -24
      : 0;
    const hitFlip = h.bounce * Math.PI * 2;

    ctx.translate(h.x, h.y + victoryJump);

    ctx.strokeStyle = h.color;
    ctx.lineWidth = 3.5;
    ctx.beginPath();
    ctx.ellipse(0, 56, 36, 11, 0, 0, Math.PI * 2);
    ctx.stroke();

    ctx.rotate(hitFlip);
    if (sprite) {
      const ratio = sprite.width / sprite.height;
      const sh = 128;
      const sw = sh * ratio;
      ctx.drawImage(sprite, -sw / 2, -sh / 2, sw, sh);
    }

    ctx.rotate(-hitFlip);
    drawOutlinedText(ctx, h.label, 0, 74, '900 14px "Segoe UI", sans-serif', h.color, '#000', 4);
    ctx.restore();
  }

  _drawBossHUD(ctx) {
    const bw = 600;
    const bx = (W - bw) / 2;
    const by = 16;
    const hpRatio = clamp(this.boss.hp / this.boss.maxHp, 0, 1);

    ctx.save();
    ctx.fillStyle = 'rgba(8, 6, 22, 0.88)';
    roundRect(ctx, bx - 6, by - 4, bw + 12, 42, 14);
    ctx.fill();
    ctx.strokeStyle = '#ffe600';
    ctx.lineWidth = 3;
    ctx.stroke();

    const barGrad = ctx.createLinearGradient(bx, 0, bx + bw, 0);
    barGrad.addColorStop(0, '#e11d48');
    barGrad.addColorStop(0.55, '#f59e0b');
    barGrad.addColorStop(1, '#ffe600');
    ctx.fillStyle = barGrad;
    roundRect(ctx, bx, by + 2, bw * hpRatio, 30, 10);
    ctx.fill();

    // Strakke eindbaasnaam zonder mijter-vermelding!
    drawOutlinedText(ctx, 'CYBERPAPAPLANT', W / 2, by + 17, '900 20px "Segoe UI", sans-serif', '#ffffff', '#000', 5);

    const joined = this.getJoinedCount();
    if (!this.shieldBroken && joined < 4 && (this.coopBannerShown || this.pushedToEdge)) {
      const pulse = 1 + Math.sin(this.t * 7) * 0.035;
      ctx.translate(W / 2, 92);
      ctx.scale(pulse, pulse);

      ctx.fillStyle = 'rgba(255, 224, 0, 0.96)';
      roundRect(ctx, -430, -24, 860, 48, 16);
      ctx.fill();
      ctx.strokeStyle = '#ff2a85';
      ctx.lineWidth = 3.5;
      ctx.stroke();

      drawOutlinedText(
        ctx,
        `🎮 READY PLAYER 2, 3 & 4! (${joined}/4) — DRUK OP [A] OP JE CONTROLLER OM MEE TE DOEN!`,
        0, 0,
        '900 18px "Segoe UI", sans-serif',
        '#14082e', '#ffffff', 3
      );
    }
    ctx.restore();

    if (!this.shieldBroken && this.coopBannerShown && joined < 4) {
      for (let i = 1; i < 4; i++) {
        const h = this.heroes[i];
        if (h.active) continue;
        const sp = Assets.get(h.sprite);
        ctx.save();
        ctx.translate(h.x, h.y);
        ctx.globalAlpha = 0.45 + Math.sin(this.t * 6 + i) * 0.2;
        if (sp) ctx.drawImage(sp, -42, -55, 84, 105);
        ctx.globalAlpha = 1;
        drawOutlinedText(ctx, `P${i + 1}: DRUK [A]!`, 0, 62, '900 16px "Segoe UI", sans-serif', '#ffe600', '#000', 4);
        ctx.restore();
      }
    }
  }

  _drawGiantKiss(ctx, x, y, scale) {
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(scale, scale);
    ctx.shadowColor = '#ff2a85';
    ctx.shadowBlur = 24;
    ctx.fillStyle = '#ff1e7a';
    ctx.beginPath();
    ctx.moveTo(0, 14);
    ctx.bezierCurveTo(-28, -22, -58, 6, 0, 42);
    ctx.bezierCurveTo(58, 6, 28, -22, 0, 14);
    ctx.fill();
    ctx.strokeStyle = '#ffe600';
    ctx.lineWidth = 3;
    ctx.stroke();
    ctx.restore();
  }

  _drawGiftFinale(ctx) {
    ctx.save();
    const cx = W / 2;
    const gy = this.gift.y;

    ctx.save();
    ctx.translate(cx, gy - 30);
    ctx.rotate(this.t * 0.45);
    for (let i = 0; i < 12; i++) {
      ctx.rotate(Math.PI / 6);
      ctx.fillStyle = 'rgba(255, 230, 0, 0.12)';
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.lineTo(-38, -420);
      ctx.lineTo(38, -420);
      ctx.closePath();
      ctx.fill();
    }
    ctx.restore();

    if (this.stage === 'gift_drop') {
      ctx.save();
      ctx.translate(cx, gy);
      ctx.rotate(this.gift.wobble);

      const boxG = ctx.createLinearGradient(-110, -90, 110, 90);
      boxG.addColorStop(0, '#ff1e56');
      boxG.addColorStop(1, '#b5002a');
      ctx.fillStyle = boxG;
      roundRect(ctx, -110, -85, 220, 175, 16);
      ctx.fill();
      ctx.strokeStyle = '#ffe600';
      ctx.lineWidth = 5;
      ctx.stroke();

      ctx.fillStyle = '#ffd60a';
      ctx.fillRect(-22, -85, 44, 175);
      ctx.fillRect(-110, -14, 220, 36);

      ctx.fillStyle = '#ff3366';
      roundRect(ctx, -122, -112, 244, 42, 12);
      ctx.fill();
      ctx.strokeRect(-122, -112, 244, 42);
      ctx.fillStyle = '#ffd60a';
      ctx.fillRect(-24, -112, 48, 42);

      ctx.strokeStyle = '#ffd60a';
      ctx.lineWidth = 12;
      ctx.beginPath();
      ctx.ellipse(-36, -132, 34, 20, -0.35, 0, Math.PI * 2);
      ctx.ellipse(36, -132, 34, 20, 0.35, 0, Math.PI * 2);
      ctx.stroke();

      ctx.fillStyle = '#fff8e7';
      roundRect(ctx, 26, 20, 110, 44, 8);
      ctx.fill();
      drawOutlinedText(ctx, 'VOOR LINA!', 81, 42, '900 16px "Segoe UI", sans-serif', '#d90429', '#fff', 2);
      ctx.restore();

      if (this.gift.landed) {
        const bounce = Math.sin(this.t * 7) * 6;
        drawOutlinedText(ctx, '🎁 DRUK OP [A] OM JE SURPRISE TE OPENEN!! 🎁', cx, 575 + bounce, '900 34px "Segoe UI", sans-serif', '#ffe600', '#000', 6);
      }
    } else {
      ctx.fillStyle = 'rgba(14, 8, 38, 0.84)';
      roundRect(ctx, cx - 440, 110, 880, 460, 32);
      ctx.fill();
      ctx.strokeStyle = '#ffe600';
      ctx.lineWidth = 5;
      ctx.stroke();

      drawOutlinedText(ctx, '🎉 GEFELICITEERD LINA!! 🎉', cx, 195, '900 56px "Segoe UI", sans-serif', '#ffe600', '#000', 7);
      drawOutlinedText(ctx, 'SAMEN MET JE BROERS EN ZUS HEB JE', cx, 275, '800 28px "Segoe UI", sans-serif', '#ffffff', '#000', 5);
      drawOutlinedText(ctx, 'CYBERPAPAPLANT VERSLAGEN (& EEN KUS GEKREGEN!)', cx, 318, '800 28px "Segoe UI", sans-serif', '#7ef9ff', '#000', 5);

      ctx.fillStyle = 'rgba(255, 42, 133, 0.25)';
      roundRect(ctx, cx - 370, 368, 740, 110, 22);
      ctx.fill();
      ctx.strokeStyle = '#ff4fd8';
      ctx.lineWidth = 3;
      ctx.stroke();

      drawOutlinedText(ctx, '🎁 TIJD VOOR JE ECHTE CADEAU!! 🎁', cx, 423, '900 40px "Segoe UI", sans-serif', '#5cff4d', '#000', 6);
      drawOutlinedText(ctx, 'Fijne Sinterklaas!  •  Druk op [Y] of [R] om nog eens te spelen', cx, 528, '700 19px "Segoe UI", sans-serif', '#ffd6ff', '#000', 4);

      if (this.game.input.players[0].yPressed || this.game.input.keyPressed('KeyR')) {
        this.game.goToPhase(0);
      }
    }

    ctx.restore();
  }
}
