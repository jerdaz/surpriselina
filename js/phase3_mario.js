// ============================================================================
// FASE 3: UITGEBREID SUPER MARIO WORLD 1-1 — MET LINA OP HAAR PAARD!
// ~10.900 pixels lang (~42-55s speeltijd), zodat het hele 31s Madonna-nummer
// ALTIJD helemaal uitkomt ruim voordat ze bij de plantenbuis is, waarna onze
// 80s Synth-Pop Arcade Groove naadloos doorrolt tot in de groene buis!
// ============================================================================

class Phase3Mario {
  constructor(game) {
    this.game = game;
  }

  enter(options = {}) {
    this.t = 0;
    this.groundY = 600;
    this.warpPipeX = 10880;
    const startNearPipe = !!options.nearPipe;

    this.coins = 0;
    this.score = 0;
    this.warping = false;
    this.warpTimer = 0;
    this.flagReached = false;
    this.flagY = 230;

    this.player = {
      x: startNearPipe ? 9750 : 180,
      y: this.groundY,
      vx: 0,
      vy: 0,
      w: 76,
      h: 112,
      onGround: true,
      coyote: 0,
      jumpBuf: 0,
      facing: 1,
      starTimer: 0
    };
    this.camX = clamp(this.player.x - 360, 0, this.warpPipeX - W + 340);

    // 4 Grote World 1-1 Zones vol ?-blokken, bakstenen, wolkenplatformen & eind-trap!
    this.blocks = [
      // Zone 1: Klassieke World 1-1 Start
      { x: 560, y: 420, w: 52, h: 52, type: '?', reward: 'coin', hit: false, bump: 0 },
      { x: 820, y: 420, w: 52, h: 52, type: 'brick', reward: null, hit: false, bump: 0 },
      { x: 872, y: 420, w: 52, h: 52, type: '?', reward: 'coin', hit: false, bump: 0 },
      { x: 924, y: 420, w: 52, h: 52, type: 'brick', reward: null, hit: false, bump: 0 },
      { x: 976, y: 420, w: 52, h: 52, type: '?', reward: 'star', hit: false, bump: 0 },
      { x: 1028, y: 420, w: 52, h: 52, type: 'brick', reward: null, hit: false, bump: 0 },
      { x: 924, y: 248, w: 52, h: 52, type: '?', reward: 'coin', hit: false, bump: 0 },

      // Zone 2: Buizen-Vallei & Hoogte-blokken
      { x: 2680, y: 410, w: 52, h: 52, type: '?', reward: 'coin', hit: false, bump: 0 },
      { x: 2732, y: 410, w: 52, h: 52, type: 'brick', reward: null, hit: false, bump: 0 },
      { x: 2784, y: 410, w: 52, h: 52, type: '?', reward: 'coin', hit: false, bump: 0 },

      { x: 3820, y: 420, w: 52, h: 52, type: 'brick', reward: null, hit: false, bump: 0 },
      { x: 3872, y: 420, w: 52, h: 52, type: '?', reward: 'coin', hit: false, bump: 0 },
      { x: 3924, y: 420, w: 52, h: 52, type: 'brick', reward: null, hit: false, bump: 0 },
      { x: 4080, y: 265, w: 52, h: 52, type: 'brick', reward: null, hit: false, bump: 0 },
      { x: 4132, y: 265, w: 52, h: 52, type: '?', reward: 'coin', hit: false, bump: 0 },
      { x: 4184, y: 265, w: 52, h: 52, type: '?', reward: 'coin', hit: false, bump: 0 },
      { x: 4236, y: 265, w: 52, h: 52, type: 'brick', reward: null, hit: false, bump: 0 },

      // Zone 3: Wolken-Brug & Tweede Super-Ster!
      { x: 5520, y: 360, w: 156, h: 36, type: 'cloud', reward: null, hit: true, bump: 0 },
      { x: 5820, y: 280, w: 156, h: 36, type: 'cloud', reward: null, hit: true, bump: 0 },
      { x: 6140, y: 340, w: 156, h: 36, type: 'cloud', reward: null, hit: true, bump: 0 },

      { x: 6780, y: 420, w: 52, h: 52, type: '?', reward: 'coin', hit: false, bump: 0 },
      { x: 6884, y: 420, w: 52, h: 52, type: '?', reward: 'star', hit: false, bump: 0 },
      { x: 6988, y: 420, w: 52, h: 52, type: '?', reward: 'coin', hit: false, bump: 0 },

      { x: 8100, y: 420, w: 52, h: 52, type: 'brick', reward: null, hit: false, bump: 0 },
      { x: 8152, y: 420, w: 52, h: 52, type: '?', reward: 'coin', hit: false, bump: 0 },
      { x: 8204, y: 420, w: 52, h: 52, type: '?', reward: 'coin', hit: false, bump: 0 },
      { x: 8256, y: 420, w: 52, h: 52, type: 'brick', reward: null, hit: false, bump: 0 },

      // Zone 4: Het Grote Klassieke Mario Eind-Trapje naar de Vlaggenmast!
      { x: 9660, y: 548, w: 52, h: 52, type: 'step', hit: true, bump: 0 },
      { x: 9712, y: 548, w: 52, h: 52, type: 'step', hit: true, bump: 0 },
      { x: 9712, y: 496, w: 52, h: 52, type: 'step', hit: true, bump: 0 },
      { x: 9764, y: 548, w: 52, h: 52, type: 'step', hit: true, bump: 0 },
      { x: 9764, y: 496, w: 52, h: 52, type: 'step', hit: true, bump: 0 },
      { x: 9764, y: 444, w: 52, h: 52, type: 'step', hit: true, bump: 0 },
      { x: 9816, y: 548, w: 52, h: 52, type: 'step', hit: true, bump: 0 },
      { x: 9816, y: 496, w: 52, h: 52, type: 'step', hit: true, bump: 0 },
      { x: 9816, y: 444, w: 52, h: 52, type: 'step', hit: true, bump: 0 },
      { x: 9816, y: 392, w: 52, h: 52, type: 'step', hit: true, bump: 0 }
    ];

    // Groene Mario-buizen door het hele level + de Grote Planten-Warp-Pijp aan het eind!
    this.pipes = [
      { x: 1420, y: this.groundY - 88, w: 84, h: 88, isGoal: false },
      { x: 1960, y: this.groundY - 122, w: 84, h: 122, isGoal: false },
      { x: 2420, y: this.groundY - 144, w: 84, h: 144, isGoal: false },
      { x: 3340, y: this.groundY - 105, w: 84, h: 105, isGoal: false },
      { x: 4720, y: this.groundY - 126, w: 84, h: 126, isGoal: false },
      { x: 6520, y: this.groundY - 96, w: 84, h: 96, isGoal: false },
      { x: 7680, y: this.groundY - 128, w: 84, h: 128, isGoal: false },
      { x: 9080, y: this.groundY - 102, w: 84, h: 102, isGoal: false },
      { x: this.warpPipeX, y: this.groundY - 154, w: 122, h: 154, isGoal: true }
    ];

    // Vrolijke rode Veer-Paddenstoel Trampolines!
    this.springs = [
      { x: 2300, y: this.groundY, bounce: 0 },
      { x: 5360, y: this.groundY, bounce: 0 },
      { x: 7540, y: this.groundY, bounce: 0 }
    ];

    // Muntjes-bogen door het hele level
    this.floatingCoins = [
      { x: 1462, y: 440 }, { x: 2002, y: 400 }, { x: 2340, y: 310 }, { x: 2400, y: 260 }, { x: 2460, y: 310 },
      { x: 3382, y: 420 }, { x: 4762, y: 400 },
      { x: 5560, y: 300 }, { x: 5630, y: 300 }, { x: 5860, y: 220 }, { x: 5930, y: 220 }, { x: 6180, y: 280 },
      { x: 7300, y: 480 }, { x: 7360, y: 480 }, { x: 7420, y: 480 },
      { x: 8680, y: 450 }, { x: 8740, y: 410 }, { x: 8800, y: 450 },
      { x: 10420, y: 470 }, { x: 10490, y: 470 }
    ];

    // Vriendelijke Goomba-vijanden verspreid over alle 4 de zones
    this.goombas = [
      { x: 1220, y: this.groundY, vx: -80, minX: 650, maxX: 1380, squished: 0, alive: true },
      { x: 1780, y: this.groundY, vx: -85, minX: 1520, maxX: 1920, squished: 0, alive: true },
      { x: 3050, y: this.groundY, vx: -90, minX: 2540, maxX: 3300, squished: 0, alive: true },
      { x: 4450, y: this.groundY, vx: -95, minX: 3460, maxX: 4680, squished: 0, alive: true },
      { x: 5120, y: this.groundY, vx: -90, minX: 4840, maxX: 5300, squished: 0, alive: true },
      { x: 7180, y: this.groundY, vx: -100, minX: 6640, maxX: 7480, squished: 0, alive: true },
      { x: 7320, y: this.groundY, vx: -100, minX: 6640, maxX: 7480, squished: 0, alive: true },
      { x: 8550, y: this.groundY, vx: -95, minX: 7800, maxX: 9030, squished: 0, alive: true },
      { x: 9420, y: this.groundY, vx: -90, minX: 9200, maxX: 9620, squished: 0, alive: true }
    ];

    this.flagPoleX = 10180;
    this.starItem = null;

    this.game.audio.playTrack('track3', 0, 0.65);
  }

  getAudioHints() {
    return {};
  }

  update(dt, input) {
    this.t += dt;
    const p1 = input.players[0];
    const pl = this.player;

    if (this.warping) {
      this.warpTimer += dt;
      pl.x = lerp(pl.x, this.warpPipeX + 61, dt * 8);
      pl.y += 125 * dt;
      if (this.warpTimer >= 1.35) {
        this.game.vfx.triggerFlash(0.85, '#7bff38');
        this.game.nextPhase();
      }
      return;
    }

    if (pl.starTimer > 0) pl.starTimer -= dt;

    // Fijne, natuurlijke galop-snelheid (zodat een volledig rondje ~45s duurt en de 31s track altijd afkomt!)
    const maxSpeed = pl.starTimer > 0 ? 365 : 295;
    const targetVx = p1.x * maxSpeed;
    pl.vx = lerp(pl.vx, targetVx, dt * 12);
    if (Math.abs(p1.x) > 0.15) pl.facing = p1.x > 0 ? 1 : -1;

    if (pl.onGround) pl.coyote = 0.13;
    else pl.coyote -= dt;

    if (p1.aPressed || p1.upPressed) pl.jumpBuf = 0.15;
    else pl.jumpBuf -= dt;

    if (pl.jumpBuf > 0 && pl.coyote > 0) {
      pl.vy = -940;
      pl.onGround = false;
      pl.coyote = 0;
      pl.jumpBuf = 0;
      this.game.audio.sfx('jump');
    }

    if (!p1.a && !p1.up && pl.vy < -300) {
      pl.vy += 1500 * dt;
    }
    pl.vy += 2050 * dt;

    // Horizontale beweging + solide botsing
    pl.x = clamp(pl.x + pl.vx * dt, 70, this.warpPipeX + 120);
    const solids = [...this.blocks, ...this.pipes];

    for (const s of solids) {
      if (s.type === 'cloud') continue; // Wolken-platformen zijn van onderaf doorspringbaar!
      if (this._overlaps(pl.x, pl.y, pl.w, pl.h, s)) {
        if (s.isGoal) {
          this._startWarp(input);
          return;
        }
        if (pl.vx > 0) pl.x = s.x - pl.w / 2;
        else if (pl.vx < 0) pl.x = s.x + s.w + pl.w / 2;
        pl.vx = 0;
      }
    }

    // Verticale beweging + landen
    const prevY = pl.y;
    pl.y += pl.vy * dt;
    pl.onGround = false;

    if (pl.y >= this.groundY) {
      pl.y = this.groundY;
      pl.vy = 0;
      pl.onGround = true;
    }

    for (const s of solids) {
      if (!this._overlaps(pl.x, pl.y, pl.w, pl.h, s)) continue;

      if (pl.vy >= 0 && prevY <= s.y + 16) {
        pl.y = s.y;
        pl.vy = 0;
        pl.onGround = true;
        if (s.isGoal) {
          this._startWarp(input);
          return;
        }
      } else if (s.type !== 'cloud' && pl.vy < 0 && prevY - pl.h >= s.y + s.h - 20) {
        pl.y = s.y + s.h + pl.h;
        pl.vy = 90;
        if (s.type === '?' || s.type === 'brick') {
          s.bump = 1.0;
          if (!s.hit && s.type === '?') {
            s.hit = true;
            if (s.reward === 'star') {
              this.starItem = { x: s.x + 26, y: s.y - 24, vx: 120, vy: -380 };
              this.game.audio.sfx('powerup');
              this.game.vfx.popText(s.x - this.camX, s.y - 30, '⭐ SUPER REGENBOOG-STER!', '#ffe600', 26);
            } else {
              this.coins++;
              this.score += 200;
              this.game.audio.sfx('coin');
              this.game.vfx.burst(s.x + 26 - this.camX, s.y, '#ffe600', 14, 240);
              this.game.vfx.popText(s.x + 26 - this.camX, s.y - 24, '+200 🪙', '#ffe600', 24);
            }
          } else {
            this.game.audio.sfx('lock');
          }
        }
      }
    }

    // Rode Veer-Paddenstoel Trampolines!
    for (const sp of this.springs) {
      if (sp.bounce > 0) sp.bounce = Math.max(0, sp.bounce - dt * 5);
      if (pl.vy >= 0 && Math.abs(pl.x - sp.x) < 48 && pl.y >= sp.y - 36 && pl.y <= sp.y + 10) {
        pl.vy = -1160;
        pl.onGround = false;
        sp.bounce = 1.0;
        this.game.audio.sfx('spring');
        this.game.vfx.burst(sp.x - this.camX, sp.y - 24, '#ff4fd8', 16, 260);
        this.game.vfx.popText(sp.x - this.camX, sp.y - 60, 'BOING!!', '#ff4fd8', 26);
        input.rumble(0, 110, 0.35, 0.55);
      }
    }

    // Mario Vlaggenmast voorbij het trapje!
    if (!this.flagReached && pl.x >= this.flagPoleX - 24) {
      this.flagReached = true;
      this.score += 1000;
      this.game.audio.sfx('powerup');
      this.game.vfx.confetti(65);
      this.game.vfx.popText(this.flagPoleX - this.camX, 260, '🚩 VLAG GEHAALD! +1000! NU DE PLANTEN-PIJP IN!', '#ffe600', 28);
      input.rumble(0, 180, 0.5, 0.75);
    }
    if (this.flagReached) {
      this.flagY = Math.min(this.groundY - 72, this.flagY + 260 * dt);
    }

    for (const b of this.blocks) {
      if (b.bump > 0) b.bump = Math.max(0, b.bump - dt * 6);
    }

    if (this.starItem) {
      const st = this.starItem;
      st.x += st.vx * dt;
      st.vy += 1200 * dt;
      st.y += st.vy * dt;
      if (st.y >= this.groundY - 18) {
        st.y = this.groundY - 18;
        st.vy = -460;
      }
      if (Math.hypot(st.x - pl.x, st.y - (pl.y - 55)) < 68) {
        pl.starTimer = 9.5;
        this.score += 1000;
        this.starItem = null;
        this.game.audio.sfx('powerup');
        this.game.vfx.burst(pl.x - this.camX, pl.y - 60, '#ffe600', 30, 340);
        this.game.vfx.popText(pl.x - this.camX, pl.y - 130, '🌈 SUPERPAARD POWER! +1000', '#00f5ff', 30);
        input.rumble(0, 200, 0.5, 0.8);
      }
    }

    for (let i = this.floatingCoins.length - 1; i >= 0; i--) {
      const fc = this.floatingCoins[i];
      if (Math.hypot(fc.x - pl.x, fc.y - (pl.y - 60)) < 64) {
        this.coins++;
        this.score += 200;
        this.game.audio.sfx('coin');
        this.game.vfx.burst(fc.x - this.camX, fc.y, '#ffe600', 12, 200);
        this.floatingCoins.splice(i, 1);
      }
    }

    for (const g of this.goombas) {
      if (!g.alive) {
        if (g.squished > 0) g.squished -= dt;
        continue;
      }
      g.x += g.vx * dt;
      if (g.x < g.minX || g.x > g.maxX) g.vx *= -1;

      if (Math.abs(pl.x - g.x) < 52 && Math.abs((pl.y - 24) - (g.y - 24)) < 48) {
        if (pl.vy > 0 || pl.starTimer > 0 || pl.y < g.y - 16) {
          g.alive = false;
          g.squished = 0.6;
          if (pl.starTimer <= 0) pl.vy = -560;
          this.score += 300;
          this.game.audio.sfx('splat');
          this.game.vfx.burst(g.x - this.camX, g.y - 20, '#ff9f1c', 16, 240);
          this.game.vfx.popText(g.x - this.camX, g.y - 60, 'BOINK! +300', '#ffe600', 24);
          input.rumble(0, 90, 0.3, 0.45);
        } else {
          pl.vy = -480;
          g.vx *= -1;
          this.game.audio.sfx('jump');
        }
      }
    }

    const targetCam = clamp(pl.x - 380, 0, this.warpPipeX - W + 340);
    this.camX = lerp(this.camX, targetCam, dt * 8);
  }

  _overlaps(px, py, pw, ph, rect) {
    const left = px - pw / 2;
    const right = px + pw / 2;
    const top = py - ph;
    const bottom = py;
    return right > rect.x && left < rect.x + rect.w && bottom > rect.y && top < rect.y + rect.h;
  }

  _startWarp(input) {
    if (this.warping) return;
    this.warping = true;
    this.warpTimer = 0;
    this.player.x = this.warpPipeX + 61;
    this.player.y = this.groundY - 154;
    this.game.audio.sfx('pipe');
    this.game.vfx.popText(this.warpPipeX + 61 - this.camX, this.groundY - 220, '🌱 DE PLANTENBUIZEN IN!! 🌱', '#7bff38', 32);
    input.rumble(0, 240, 0.5, 0.75);
  }

  draw(ctx) {
    const sky = ctx.createLinearGradient(0, 0, 0, H);
    sky.addColorStop(0, '#5c94fc');
    sky.addColorStop(1, '#8ecae6');
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, W, H);

    for (let i = 0; i < 20; i++) {
      const cx = i * 480 - this.camX * 0.3;
      if (cx < -200 || cx > W + 200) continue;
      ctx.fillStyle = 'rgba(255, 255, 255, 0.92)';
      ctx.beginPath();
      ctx.arc(cx, 130 + (i % 2) * 42, 32, 0, Math.PI * 2);
      ctx.arc(cx + 34, 120 + (i % 2) * 42, 42, 0, Math.PI * 2);
      ctx.arc(cx + 70, 130 + (i % 2) * 42, 30, 0, Math.PI * 2);
      ctx.fill();
    }

    ctx.save();
    ctx.translate(-Math.round(this.camX), 0);

    for (let hx = 140; hx < this.warpPipeX + 500; hx += 640) {
      if (hx < this.camX - 200 || hx > this.camX + W + 200) continue;
      ctx.fillStyle = '#38b000';
      ctx.beginPath();
      ctx.arc(hx, this.groundY, 130, Math.PI, 0);
      ctx.fill();
      ctx.strokeStyle = '#1b4332';
      ctx.lineWidth = 4;
      ctx.stroke();
    }

    // Mario Bakstenen Vloer
    const startBrick = Math.floor(this.camX / 52) * 52;
    ctx.fillStyle = '#c84c0c';
    ctx.fillRect(this.camX - 60, this.groundY, W + 120, H - this.groundY);
    ctx.fillStyle = '#f79d65';
    for (let gx = startBrick - 52; gx < this.camX + W + 104; gx += 52) {
      ctx.fillRect(gx + 3, this.groundY + 4, 46, 22);
      ctx.fillRect(gx + 22, this.groundY + 32, 46, 22);
      ctx.fillRect(gx + 3, this.groundY + 60, 46, 22);
    }
    ctx.fillStyle = '#2b1000';
    ctx.fillRect(this.camX - 60, this.groundY, W + 120, 4);

    // Mario Vlaggenmast bij het eindtrapje!
    ctx.fillStyle = '#d9822b';
    ctx.fillRect(this.flagPoleX - 22, this.groundY - 44, 44, 44);
    ctx.fillStyle = '#e9ecef';
    ctx.fillRect(this.flagPoleX - 5, 195, 10, this.groundY - 239);
    ctx.fillStyle = '#ffd60a';
    ctx.beginPath();
    ctx.arc(this.flagPoleX, 195, 16, 0, Math.PI * 2);
    ctx.fill();
    // Vlaggetje
    ctx.fillStyle = '#ff2a85';
    ctx.beginPath();
    ctx.moveTo(this.flagPoleX + 5, this.flagY);
    ctx.lineTo(this.flagPoleX + 74, this.flagY + 24);
    ctx.lineTo(this.flagPoleX + 5, this.flagY + 48);
    ctx.closePath();
    ctx.fill();

    // Blokken & Wolken-platformen
    for (const b of this.blocks) {
      if (b.x + b.w < this.camX - 80 || b.x > this.camX + W + 80) continue;
      const by = b.y - Math.sin(b.bump * Math.PI) * 14;
      if (b.type === '?') {
        ctx.fillStyle = b.hit ? '#9c7a5b' : '#ffb703';
        roundRect(ctx, b.x, by, b.w, b.h, 6);
        ctx.fill();
        ctx.strokeStyle = '#3d1c00';
        ctx.lineWidth = 3.5;
        ctx.stroke();
        if (!b.hit) drawOutlinedText(ctx, '?', b.x + b.w / 2, by + b.h / 2 + 2, '900 32px "Segoe UI", sans-serif', '#fff', '#5a2b00', 5);
      } else if (b.type === 'brick') {
        ctx.fillStyle = '#bc4710';
        ctx.fillRect(b.x, by, b.w, b.h);
        ctx.strokeStyle = '#2b1000';
        ctx.lineWidth = 3;
        ctx.strokeRect(b.x, by, b.w, b.h);
        ctx.beginPath();
        ctx.moveTo(b.x, by + b.h / 2); ctx.lineTo(b.x + b.w, by + b.h / 2);
        ctx.moveTo(b.x + b.w / 2, by); ctx.lineTo(b.x + b.w / 2, by + b.h / 2);
        ctx.stroke();
      } else if (b.type === 'cloud') {
        ctx.fillStyle = '#ffffff';
        roundRect(ctx, b.x, by, b.w, b.h, 18);
        ctx.fill();
        ctx.strokeStyle = '#48cae4';
        ctx.lineWidth = 3;
        ctx.stroke();
      } else {
        ctx.fillStyle = '#d9822b';
        ctx.fillRect(b.x, by, b.w, b.h);
        ctx.strokeStyle = '#3d1c00';
        ctx.lineWidth = 3.5;
        ctx.strokeRect(b.x, by, b.w, b.h);
      }
    }

    // Rode Veer-Paddenstoel Trampolines
    for (const sp of this.springs) {
      const sq = 1 - sp.bounce * 0.4;
      ctx.save();
      ctx.translate(sp.x, sp.y);
      ctx.scale(1 + sp.bounce * 0.2, sq);
      ctx.fillStyle = '#fff0f3';
      roundRect(ctx, -12, -22, 24, 22, 5);
      ctx.fill();
      ctx.fillStyle = '#e63946';
      ctx.beginPath();
      ctx.ellipse(0, -24, 32, 16, 0, Math.PI, 0);
      ctx.fill();
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.arc(-12, -30, 5, 0, Math.PI * 2);
      ctx.arc(12, -30, 5, 0, Math.PI * 2);
      ctx.arc(0, -34, 5, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    // Zwevende Muntjes
    for (const fc of this.floatingCoins) {
      if (fc.x < this.camX - 60 || fc.x > this.camX + W + 60) continue;
      const spinW = Math.max(5, Math.abs(Math.cos(this.t * 5 + fc.x * 0.01)) * 15);
      ctx.fillStyle = '#ffd60a';
      ctx.strokeStyle = '#99582a';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.ellipse(fc.x, fc.y, spinW, 19, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    }

    if (this.starItem) {
      ctx.save();
      ctx.translate(this.starItem.x, this.starItem.y);
      ctx.rotate(this.t * 6);
      drawOutlinedText(ctx, '★', 0, 0, '900 44px sans-serif', '#ffe600', '#d90429', 5);
      ctx.restore();
    }

    for (const g of this.goombas) {
      if ((!g.alive && g.squished <= 0) || g.x < this.camX - 80 || g.x > this.camX + W + 80) continue;
      this._drawGoomba(ctx, g);
    }

    if (this.warping) this._drawPlayer(ctx);

    for (const p of this.pipes) {
      if (p.x + p.w < this.camX - 100 || p.x > this.camX + W + 100) continue;
      this._drawPipe(ctx, p);
    }

    if (!this.warping) this._drawPlayer(ctx);

    ctx.restore();

    // Voortgangsmeter rechtsboven naar de Planten-Pijp!
    const prog = clamp(this.player.x / this.warpPipeX, 0, 1);
    ctx.save();
    ctx.fillStyle = 'rgba(0, 0, 0, 0.58)';
    roundRect(ctx, W - 300, 18, 224, 48, 14);
    ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,0.2)';
    roundRect(ctx, W - 282, 36, 188, 12, 6);
    ctx.fill();
    ctx.fillStyle = '#7bff38';
    roundRect(ctx, W - 282, 36, 188 * prog, 12, 6);
    ctx.fill();
    drawOutlinedText(ctx, 'NAAR PLANTEN-PIJP 🌱', W - 188, 26, '800 13px "Segoe UI", sans-serif', '#ffe600', '#000', 3);
    ctx.restore();

    ctx.save();
    ctx.fillStyle = 'rgba(0, 0, 0, 0.62)';
    roundRect(ctx, 22, 16, 370, 52, 14);
    ctx.fill();
    drawOutlinedText(ctx, `WORLD 1-1   🪙 × ${this.coins}   SCORE ${this.score}`, 207, 42, '900 21px "Segoe UI", sans-serif', '#ffe600', '#000', 4);
    ctx.restore();

    drawCreativePoem(ctx, 'track3', this.game.audio.getTime('track3'), 'mario', this.t);
  }

  _drawGoomba(ctx, g) {
    ctx.save();
    ctx.translate(g.x, g.y);
    if (!g.alive) ctx.scale(1.3, 0.35);

    const step = Math.sin(this.t * 12 + g.x * 0.1) * 5;
    ctx.fillStyle = '#212529';
    ctx.beginPath();
    ctx.ellipse(-12, -6 + (step > 0 ? -3 : 0), 10, 6, 0, 0, Math.PI * 2);
    ctx.ellipse(12, -6 + (step < 0 ? -3 : 0), 10, 6, 0, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#ffe5d9';
    roundRect(ctx, -14, -24, 28, 16, 6);
    ctx.fill();

    ctx.fillStyle = '#9c4100';
    ctx.beginPath();
    ctx.moveTo(-26, -20);
    ctx.quadraticCurveTo(0, -56, 26, -20);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = '#3d1c00';
    ctx.lineWidth = 3;
    ctx.stroke();

    ctx.fillStyle = '#fff';
    ctx.fillRect(-10, -34, 6, 10);
    ctx.fillRect(4, -34, 6, 10);
    ctx.fillStyle = '#000';
    ctx.fillRect(-8, -31, 3, 6);
    ctx.fillRect(5, -31, 3, 6);
    ctx.restore();
  }

  _drawPipe(ctx, p) {
    ctx.save();
    const pg = ctx.createLinearGradient(p.x, 0, p.x + p.w, 0);
    pg.addColorStop(0, '#1b8a1b');
    pg.addColorStop(0.32, '#70e000');
    pg.addColorStop(0.75, '#2b9348');
    pg.addColorStop(1, '#004b23');

    ctx.fillStyle = pg;
    ctx.fillRect(p.x + 6, p.y + 34, p.w - 12, p.h - 34);
    ctx.strokeStyle = '#002910';
    ctx.lineWidth = 4;
    ctx.strokeRect(p.x + 6, p.y + 34, p.w - 12, p.h - 34);

    ctx.fillStyle = pg;
    ctx.fillRect(p.x - 4, p.y, p.w + 8, 36);
    ctx.strokeRect(p.x - 4, p.y, p.w + 8, 36);

    if (p.isGoal) {
      ctx.fillStyle = '#38b000';
      ctx.beginPath();
      ctx.ellipse(p.x - 14, p.y + p.h - 24, 24, 12, -0.4, 0, Math.PI * 2);
      ctx.ellipse(p.x + p.w + 14, p.y + p.h - 32, 24, 12, 0.4, 0, Math.PI * 2);
      ctx.fill();

      const bounce = Math.sin(this.t * 6) * 8;
      drawOutlinedText(ctx, '🌱 PLANTEN-PIJP! LOOP ERIN! ⬇️', p.x + p.w / 2, p.y - 34 + bounce, '900 24px "Segoe UI", sans-serif', '#ffe600', '#000', 5);
    }
    ctx.restore();
  }

  _drawPlayer(ctx) {
    const sprite = Assets.get('lina_horse');
    const pl = this.player;
    ctx.save();
    ctx.translate(pl.x, pl.y);
    ctx.scale(pl.facing, 1);

    if (pl.starTimer > 0) {
      const hue = Math.floor((this.t * 520) % 360);
      ctx.filter = `hue-rotate(${hue}deg) saturate(1.8) brightness(1.15)`;
    }

    const moving = Math.abs(pl.vx) > 25 && pl.onGround;
    const bob = moving ? Math.abs(Math.sin(this.t * 14)) * -8 : 0;
    const tilt = !pl.onGround ? clamp(pl.vy * 0.00022, -0.2, 0.2) : moving ? Math.sin(this.t * 14) * 0.05 : 0;

    ctx.translate(0, bob);
    ctx.rotate(tilt);

    if (sprite) ctx.drawImage(sprite, -88, -148, 176, 152);
    else { ctx.fillStyle = '#c67d3b'; ctx.fillRect(-40, -90, 80, 90); }
    ctx.restore();
  }
}
