// ============================================================================
// FASE 1: HORSE CLUB ADVENTURES -> 100 KM/U NEON CYBER-RACEHORSE (53.5 sec)
// Speelt Track 1 100% ongeknipt van 0:00 tot de natuurlijke eindklap op 53.0s!
// ============================================================================

class Phase1Horse {
  constructor(game) {
    this.game = game;
    this.duration = 53.5;
  }

  enter(options = {}) {
    const startOffset = options.startOffset || 0;
    this.t = startOffset;
    this.groundY = 585;
    this.scroll = startOffset * 400;
    this.score = 0;
    this.speedKmh = 20;
    this.morph = 0;
    this.dropTriggered = startOffset > 41;
    this.rampTriggered = false;

    this.player = {
      x: 270,
      y: this.groundY,
      vy: 0,
      jumps: 0,
      coyote: 0,
      jumpBuffer: 0,
      squash: 1,
      trail: []
    };

    this.obstacles = [];
    this.pickups = [];
    this.rings = [];
    this.obsTimer = 1.4;
    this.pickTimer = 0.6;
    this.ringTimer = 1.8;

    this.clouds = Array.from({ length: 7 }, (_, i) => ({
      x: i * 230 + Math.random() * 80,
      y: 70 + (i % 3) * 48,
      s: 0.75 + (i % 3) * 0.25
    }));

    this.game.audio.playTrack('track1', startOffset, 0.55);
  }

  getAudioHints() {
    return {};
  }

  update(dt, input) {
    this.t += dt;
    const rawAudio = this.game.audio.getTime('track1');
    const audioT = rawAudio >= 0 ? rawAudio : this.t;
    const p1 = input.players[0];

    const preMorph = smoothstep(29.0, 40.5, audioT) * 0.48;
    const postDrop = smoothstep(40.5, 41.6, audioT) * 0.52;
    this.morph = clamp(preMorph + postDrop, 0, 1);

    if (!this.dropTriggered && audioT >= 40.9) {
      this.dropTriggered = true;
      this.game.vfx.triggerFlash(0.85, '#00f5ff');
      this.game.vfx.shake = 20;
      this.game.vfx.popText(W / 2, 220, '⚡ HYPER CYBER-PAARD: 100 KM/U!! ⚡', '#00f5ff', 38);
      this.game.audio.sfx('powerup');
      input.rumble(0, 260, 0.6, 0.9);
    }

    const targetKmh = this.morph < 0.5
      ? 22 + this.morph * 70
      : 100 + Math.round(Math.sin(this.t * 7) * 6 + (p1.right ? 14 : 0));
    this.speedKmh = Math.round(lerp(this.speedKmh, targetKmh, dt * 5));
    const worldSpeed = 360 + this.morph * 580;
    this.scroll += worldSpeed * dt;

    // Finale sprong op "maar de landing wordt niet zacht!" (vanaf 50.6s, exact tot na de eindklap op 53.5s)
    if (this.t >= 50.6) {
      if (!this.rampTriggered) {
        this.rampTriggered = true;
        this.player.vy = -960;
        this.game.audio.sfx('cyber_jump');
        this.game.vfx.burst(this.player.x, this.groundY, '#ff2a85', 32, 420);
        this.game.vfx.popText(W / 2, 210, '🚀 DE LANDING WORDT NIET ZACHT!!', '#ffe600', 36);
      }
      this.player.x = lerp(this.player.x, W / 2, dt * 2.4);
      this.player.vy += 1020 * dt;
      this.player.y += this.player.vy * dt;

      if (this.t >= this.duration) {
        this.game.vfx.triggerFlash(0.85, '#00f5ff');
        this.game.vfx.shake = 20;
        this.game.audio.sfx('boom');
        input.rumble(0, 220, 0.7, 1.0);
        this.game.nextPhase();
      }
      return;
    }

    this.player.x = clamp(this.player.x + p1.x * 410 * dt, 140, 620);

    if (this.player.y >= this.groundY - 1) {
      this.player.coyote = 0.12;
      this.player.jumps = 0;
    } else {
      this.player.coyote -= dt;
    }

    if (p1.aPressed || p1.upPressed) {
      this.player.jumpBuffer = 0.14;
    } else {
      this.player.jumpBuffer -= dt;
    }

    if (this.player.jumpBuffer > 0 && (this.player.coyote > 0 || this.player.jumps < 2)) {
      this.player.vy = this.player.jumps === 0 ? -820 : -730;
      this.player.jumps++;
      this.player.coyote = 0;
      this.player.jumpBuffer = 0;
      this.player.squash = 1.22;
      this.game.audio.sfx(this.morph > 0.5 ? 'cyber_jump' : 'jump');
      this.game.vfx.burst(this.player.x - 20, this.player.y, this.morph > 0.5 ? '#00f5ff' : '#e9c46a', 12, 220, 320);
    }

    if (!p1.a && !p1.up && this.player.vy < -280) {
      this.player.vy += 1400 * dt;
    }

    this.player.vy += 2050 * dt;
    const wasAir = this.player.y < this.groundY;
    this.player.y += this.player.vy * dt;
    if (this.player.y >= this.groundY) {
      this.player.y = this.groundY;
      if (wasAir && this.player.vy > 220) {
        this.player.squash = 0.82;
        this.game.vfx.burst(this.player.x, this.groundY, this.morph > 0.5 ? '#ff2a85' : '#8ac926', 7, 150);
      }
      this.player.vy = 0;
    }
    this.player.squash = lerp(this.player.squash, 1, dt * 12);

    if (this.morph > 0.42) {
      this.player.trail.push({ x: this.player.x, y: this.player.y, life: 0.22 });
    }
    for (let i = this.player.trail.length - 1; i >= 0; i--) {
      this.player.trail[i].x -= worldSpeed * 0.45 * dt;
      this.player.trail[i].life -= dt;
      if (this.player.trail[i].life <= 0) this.player.trail.splice(i, 1);
    }

    this.obsTimer -= dt;
    if (this.obsTimer <= 0 && this.t < 48.2) {
      this.obsTimer = clamp(1.95 - this.morph * 0.75, 0.95, 2.1) + Math.random() * 0.45;
      this.obstacles.push({ x: W + 90, y: this.groundY, w: 52, h: 72 + Math.random() * 24, hit: false, cleared: false });
    }

    this.pickTimer -= dt;
    if (this.pickTimer <= 0 && this.t < 49.2) {
      this.pickTimer = 0.55 + Math.random() * 0.3;
      const arc = Math.random() > 0.45;
      this.pickups.push({
        x: W + 60,
        y: arc ? this.groundY - 145 - Math.random() * 85 : this.groundY - 48,
        kind: Math.random() > 0.3 ? 'carrot' : 'horseshoe'
      });
    }

    if (this.morph > 0.45 && this.t < 48.8) {
      this.ringTimer -= dt;
      if (this.ringTimer <= 0) {
        this.ringTimer = 2.4;
        this.rings.push({ x: W + 100, y: this.groundY - 155, boosted: false });
      }
    }

    for (let i = this.obstacles.length - 1; i >= 0; i--) {
      const o = this.obstacles[i];
      o.x -= worldSpeed * dt;
      if (!o.hit && Math.abs(o.x - this.player.x) < 48 && this.player.y > o.y - o.h + 18) {
        o.hit = true;
        this.game.vfx.shake = 9;
        this.game.audio.sfx('splat');
        this.game.vfx.burst(o.x, o.y - o.h / 2, '#ff4fd8', 18, 300);
        input.rumble(0, 90, 0.3, 0.4);
      } else if (!o.hit && !o.cleared && o.x < this.player.x - 55) {
        o.cleared = true;
        this.score += 150;
        this.game.vfx.popText(this.player.x, this.player.y - 165, '+150 SPRONG!', '#ffe600', 24);
      }
      if (o.x < -100) this.obstacles.splice(i, 1);
    }

    for (let i = this.pickups.length - 1; i >= 0; i--) {
      const pk = this.pickups[i];
      pk.x -= worldSpeed * dt;
      if (Math.hypot(pk.x - this.player.x, pk.y - (this.player.y - 68)) < 68) {
        this.score += pk.kind === 'horseshoe' ? 200 : 100;
        this.game.audio.sfx('coin');
        this.game.vfx.burst(pk.x, pk.y, this.morph > 0.5 ? '#00f5ff' : '#ff9f1c', 12, 240);
        this.pickups.splice(i, 1);
        continue;
      }
      if (pk.x < -60) this.pickups.splice(i, 1);
    }

    for (let i = this.rings.length - 1; i >= 0; i--) {
      const r = this.rings[i];
      r.x -= worldSpeed * dt;
      if (!r.boosted && Math.hypot(r.x - this.player.x, r.y - (this.player.y - 70)) < 85) {
        r.boosted = true;
        this.score += 350;
        this.speedKmh = 128;
        this.game.audio.sfx('powerup');
        this.game.vfx.burst(r.x, r.y, '#ffe600', 24, 360);
        this.game.vfx.popText(r.x, r.y - 40, '⚡ TURBO 128 KM/U! +350', '#00f5ff', 28);
        input.rumble(0, 140, 0.4, 0.6);
      }
      if (r.x < -120) this.rings.splice(i, 1);
    }
  }

  draw(ctx) {
    const m = this.morph;

    if (m < 0.98) {
      ctx.save();
      ctx.globalAlpha = 1 - m * 0.95;

      const sky = ctx.createLinearGradient(0, 0, 0, this.groundY);
      sky.addColorStop(0, '#38b6ff');
      sky.addColorStop(0.6, '#90e0ef');
      sky.addColorStop(1, '#d8f3dc');
      ctx.fillStyle = sky;
      ctx.fillRect(0, 0, W, H);

      const sunGrad = ctx.createRadialGradient(1080, 110, 10, 1080, 110, 120);
      sunGrad.addColorStop(0, '#fff9b0');
      sunGrad.addColorStop(0.5, 'rgba(255, 224, 102, 0.55)');
      sunGrad.addColorStop(1, 'rgba(255, 224, 102, 0)');
      ctx.fillStyle = sunGrad;
      ctx.beginPath();
      ctx.arc(1080, 110, 120, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = 'rgba(255, 255, 255, 0.88)';
      for (const cl of this.clouds) {
        const cx = ((cl.x - this.scroll * 0.08 * cl.s) % (W + 260) + (W + 260)) % (W + 260) - 130;
        ctx.beginPath();
        ctx.arc(cx, cl.y, 28 * cl.s, 0, Math.PI * 2);
        ctx.arc(cx + 28 * cl.s, cl.y - 8 * cl.s, 36 * cl.s, 0, Math.PI * 2);
        ctx.arc(cx + 58 * cl.s, cl.y, 26 * cl.s, 0, Math.PI * 2);
        ctx.fill();
      }

      ctx.fillStyle = '#74c69d';
      for (let i = 0; i < 6; i++) {
        const hx = ((i * 360 - this.scroll * 0.16) % (W + 420) + (W + 420)) % (W + 420) - 210;
        ctx.beginPath();
        ctx.ellipse(hx, this.groundY - 10, 260, 130, 0, Math.PI, 0);
        ctx.fill();
      }

      for (let i = 0; i < 8; i++) {
        const tx = ((i * 220 - this.scroll * 0.34) % (W + 240) + (W + 240)) % (W + 240) - 120;
        ctx.fillStyle = '#6c462b';
        ctx.fillRect(tx - 6, this.groundY - 78, 12, 42);
        ctx.fillStyle = '#2d6a4f';
        ctx.beginPath();
        ctx.arc(tx, this.groundY - 92, 34, 0, Math.PI * 2);
        ctx.arc(tx - 20, this.groundY - 76, 24, 0, Math.PI * 2);
        ctx.arc(tx + 20, this.groundY - 76, 24, 0, Math.PI * 2);
        ctx.fill();
      }

      ctx.fillStyle = '#f8f9fa';
      const fenceStep = 96;
      const fOffset = -(this.scroll * 0.62) % fenceStep;
      ctx.fillRect(0, this.groundY - 46, W, 7);
      ctx.fillRect(0, this.groundY - 26, W, 7);
      for (let fx = fOffset; fx < W + fenceStep; fx += fenceStep) {
        ctx.fillRect(fx, this.groundY - 58, 10, 58);
      }

      ctx.fillStyle = '#52b788';
      ctx.fillRect(0, this.groundY - 8, W, 18);
      const sand = ctx.createLinearGradient(0, this.groundY + 6, 0, H);
      sand.addColorStop(0, '#e6b88a');
      sand.addColorStop(1, '#b5835a');
      ctx.fillStyle = sand;
      ctx.fillRect(0, this.groundY + 6, W, H - this.groundY);
      ctx.restore();
    }

    if (m > 0.02) {
      ctx.save();
      ctx.globalAlpha = m;
      const cyberBg = Assets.get('bg_cyberhorse');
      if (cyberBg) ctx.drawImage(cyberBg, 0, 0, W, H);
      else { ctx.fillStyle = '#09021c'; ctx.fillRect(0, 0, W, H); }

      const roadGrad = ctx.createLinearGradient(0, this.groundY - 12, 0, H);
      roadGrad.addColorStop(0, '#190538');
      roadGrad.addColorStop(1, '#070114');
      ctx.fillStyle = roadGrad;
      ctx.fillRect(0, this.groundY - 4, W, H - this.groundY + 4);

      ctx.strokeStyle = '#00f5ff';
      ctx.lineWidth = 3;
      const gStep = 110;
      const gOff = -(this.scroll * 1.35) % gStep;
      for (let gx = gOff; gx < W + gStep; gx += gStep) {
        ctx.beginPath();
        ctx.moveTo(gx, this.groundY);
        ctx.lineTo(gx - 95, H);
        ctx.stroke();
      }

      ctx.strokeStyle = '#ff2a85';
      ctx.lineWidth = 5;
      ctx.shadowColor = '#ff2a85';
      ctx.shadowBlur = 16;
      ctx.beginPath();
      ctx.moveTo(0, this.groundY - 2);
      ctx.lineTo(W, this.groundY - 2);
      ctx.stroke();
      ctx.shadowBlur = 0;

      ctx.strokeStyle = 'rgba(0, 245, 255, 0.55)';
      ctx.lineWidth = 2.5;
      for (let i = 0; i < 16; i++) {
        const sx = W - ((this.scroll * 1.9 + i * 190) % (W + 260));
        const sy = 90 + (i * 39) % 430;
        ctx.beginPath();
        ctx.moveTo(sx, sy);
        ctx.lineTo(sx + 135, sy);
        ctx.stroke();
      }
      ctx.restore();
    }

    for (const r of this.rings) {
      ctx.save();
      ctx.translate(r.x, r.y);
      ctx.strokeStyle = r.boosted ? '#ffe600' : '#00f5ff';
      ctx.shadowColor = r.boosted ? '#ffe600' : '#00f5ff';
      ctx.shadowBlur = 18;
      ctx.lineWidth = 7;
      ctx.beginPath();
      ctx.ellipse(0, 0, 26, 62, 0, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    }

    for (const pk of this.pickups) {
      this._drawPickup(ctx, pk.x, pk.y + Math.sin(this.t * 6 + pk.x * 0.02) * 7, pk.kind, m);
    }

    for (const o of this.obstacles) {
      this._drawObstacle(ctx, o, m);
    }

    this._drawPlayer(ctx, m);
    this._drawHUD(ctx, m);

    const rawAudio = this.game.audio.getTime('track1');
    drawCreativePoem(ctx, 'track1', rawAudio >= 0 ? rawAudio : this.t, m > 0.48 ? 'cyber' : 'country', this.t);
  }

  _drawObstacle(ctx, o, m) {
    ctx.save();
    if (m < 0.5) {
      ctx.fillStyle = '#f8f9fa';
      ctx.fillRect(o.x - 22, o.y - o.h - 8, 10, o.h + 8);
      ctx.fillRect(o.x + 12, o.y - o.h - 8, 10, o.h + 8);
      for (let bar = 0; bar < 2; bar++) {
        const by = o.y - o.h + 10 + bar * 26;
        ctx.fillStyle = '#e63946';
        ctx.fillRect(o.x - 24, by, 48, 11);
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(o.x - 8, by, 16, 11);
      }
    } else {
      ctx.shadowColor = '#ff2a85';
      ctx.shadowBlur = 18;
      const g = ctx.createLinearGradient(0, o.y - o.h, 0, o.y);
      g.addColorStop(0, '#00f5ff');
      g.addColorStop(1, '#ff2a85');
      ctx.fillStyle = g;
      roundRect(ctx, o.x - 14, o.y - o.h, 28, o.h, 8);
      ctx.fill();
      ctx.shadowBlur = 0;
    }
    ctx.restore();
  }

  _drawPickup(ctx, x, y, kind, m) {
    ctx.save();
    ctx.translate(x, y);
    if (m > 0.5) {
      ctx.rotate(this.t * 3);
      ctx.fillStyle = kind === 'horseshoe' ? '#ffe600' : '#00f5ff';
      ctx.shadowColor = ctx.fillStyle;
      ctx.shadowBlur = 14;
      ctx.beginPath();
      ctx.moveTo(0, -18); ctx.lineTo(14, 0); ctx.lineTo(0, 18); ctx.lineTo(-14, 0);
      ctx.closePath();
      ctx.fill();
    } else if (kind === 'horseshoe') {
      ctx.strokeStyle = '#ffd166';
      ctx.lineWidth = 7;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.arc(0, 0, 14, 0.25 * Math.PI, 0.75 * Math.PI, true);
      ctx.stroke();
    } else {
      ctx.rotate(-0.4);
      ctx.fillStyle = '#ff7b00';
      ctx.beginPath();
      ctx.moveTo(-8, -12); ctx.lineTo(8, -12); ctx.lineTo(0, 16);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = '#38b000';
      ctx.fillRect(-5, -20, 10, 9);
    }
    ctx.restore();
  }

  _drawPlayer(ctx, m) {
    const horseSprite = Assets.get('lina_horse');
    const cyberSprite = Assets.get('cyber_horse');

    if (cyberSprite && this.player.trail.length > 0) {
      for (const tr of this.player.trail) {
        ctx.save();
        ctx.globalAlpha = (tr.life / 0.22) * 0.35;
        ctx.translate(tr.x, tr.y);
        ctx.filter = 'hue-rotate(45deg) saturate(2)';
        ctx.drawImage(cyberSprite, -115, -190, 230, 195);
        ctx.restore();
      }
    }

    ctx.save();
    ctx.translate(this.player.x, this.player.y);

    if (this.t > 52.0) {
      const splitT = smoothstep(52.0, 53.3, this.t);
      ctx.rotate(splitT * Math.PI * 2);
      if (cyberSprite && splitT < 0.75) {
        ctx.globalAlpha = 1 - splitT;
        ctx.drawImage(cyberSprite, -115, -190, 230, 195);
      }
      ctx.globalAlpha = splitT;
      for (let i = 0; i < 4; i++) {
        const bx = (i - 1.5) * 42;
        ctx.fillStyle = '#00e5ff';
        roundRect(ctx, bx - 19, -110, 38, 38, 8);
        ctx.fill();
        ctx.strokeStyle = '#ffffff';
        ctx.lineWidth = 3;
        ctx.stroke();
      }
      ctx.restore();
      return;
    }

    const onGround = this.player.y >= this.groundY - 2;
    const gallopRock = onGround ? Math.sin(this.t * (11 + m * 8)) * 0.065 : clamp(this.player.vy * 0.00028, -0.24, 0.22);
    const gallopBob = onGround ? Math.abs(Math.sin(this.t * (11 + m * 8))) * -10 : 0;

    ctx.translate(0, gallopBob);
    ctx.rotate(gallopRock);
    ctx.scale(2 - this.player.squash, this.player.squash);

    const sw = 232;
    const sh = 198;
    if (horseSprite && m < 0.99) {
      ctx.globalAlpha = 1 - m;
      ctx.drawImage(horseSprite, -sw / 2, -sh + 8, sw, sh);
    }
    if (cyberSprite && m > 0.01) {
      ctx.globalAlpha = m;
      ctx.drawImage(cyberSprite, -sw / 2, -sh + 8, sw, sh);
    }
    ctx.restore();
  }

  _drawHUD(ctx, m) {
    ctx.save();
    ctx.fillStyle = 'rgba(10, 12, 30, 0.76)';
    roundRect(ctx, 22, 16, 320, 56, 16);
    ctx.fill();
    ctx.strokeStyle = m > 0.5 ? '#00f5ff' : '#ffd166';
    ctx.lineWidth = 3;
    ctx.stroke();

    const speedColor = this.speedKmh >= 100 ? '#00f5ff' : '#ffe66d';
    drawOutlinedText(ctx, `${this.speedKmh} KM/U`, 96, 44, '900 28px "Segoe UI", sans-serif', speedColor, '#000', 5);
    drawOutlinedText(ctx, m > 0.5 ? 'CYBER-RACEPAARD' : 'HORSE CLUB LINA', 248, 44, '800 15px "Segoe UI", sans-serif', '#ffffff', '#000', 4);

    ctx.fillStyle = 'rgba(10, 12, 30, 0.76)';
    roundRect(ctx, W - 290, 16, 215, 52, 16);
    ctx.fill();
    drawOutlinedText(ctx, `SCORE: ${this.score}`, W - 182, 42, '900 23px "Segoe UI", sans-serif', '#ffe600', '#000', 5);
    ctx.restore();
  }
}
