// ============================================================================
// FASE 4: PLANTS VS. ZOMBIES — 3D LINA MET SUPER PEA-GATLING-GUN! (43.5 sec)
// - Lina springt uit een groene warp-pijp de zonnige PvZ-achtertuin in
// - Uitgerust met een dikke Super Pea-Gatling-Gun (3D sprite lina_pvz.png)
// - Magnetische Zon-energie & Plant-Food Sterren voor MEGA GATLING OVERDRIVE
//   ("die zombies, die rijg jij zo aan een spies!")
// ============================================================================

class Phase4PvZ {
  constructor(game) {
    this.game = game;
    this.duration = 43.5;
  }

  enter() {
    this.t = 0;
    this.duration = 43.2; // Exact gelijk met de natuurlijke electro-brass eindslag van track4!
    this.introPop = 1.1; // Lina plopt uit de groene pijp links in de tuin!
    this.kills = 0;
    this.sunEnergy = 0;
    this.overdriveTimer = 0;

    this.player = {
      x: 230,
      y: 410,
      shootCd: 0,
      recoil: 0,
      muzzleFlash: 0,
      barrelCycle: 0
    };

    this.peas = [];
    this.zombies = [];
    this.suns = [];
    this.badWeeds = [];
    this.flyingCones = [];

    this.zombieTimer = 0.6;
    this.sunTimer = 2.0;

    // 5 Zonnebloemen helemaal links bij het huis die vrolijk meedeinen
    this.sunflowers = [185, 290, 395, 500, 605].map((y, idx) => ({
      x: 78, y, phase: idx * 1.1
    }));

    this.game.audio.playTrack('track4', 0, 0.8);
  }

  _getMuzzlePos() {
    const popOffset = this.introPop > 0 ? Math.sin((this.introPop / 1.1) * Math.PI * 0.5) * 70 : 0;
    return {
      x: this.player.x - this.player.recoil + 70,
      y: this.player.y + popOffset - 88
    };
  }

  update(dt, input) {
    this.t += dt;
    const p1 = input.players[0];

    if (this.introPop > 0) {
      this.introPop -= dt;
      if (this.introPop <= 0) {
        this.game.vfx.popText(this.player.x, this.player.y - 110, '🌻 SUPER PEA-GUN KLAAR!! KNALLEN MAAR!', '#7bff38', 28);
      }
    }

    if (this.overdriveTimer > 0) this.overdriveTimer -= dt;

    // Soepel rondbewegen over het gazon
    this.player.x = clamp(this.player.x + p1.x * 430 * dt, 145, 620);
    this.player.y = clamp(this.player.y + p1.y * 430 * dt, 175, H - 90);
    this.player.recoil = lerp(this.player.recoil, 0, dt * 18);
    this.player.muzzleFlash = Math.max(0, this.player.muzzleFlash - dt * 14);

    // Super Pea-Gatling-Gun: vuurt met A, B, X, RT (én richt mee met rechter-stick indien gebruikt!)
    this.player.shootCd -= dt;
    const firing = p1.a || p1.b || p1.xBtn || p1.rt;
    if (firing && this.player.shootCd <= 0 && this.introPop <= 0.3) {
      const isMega = this.overdriveTimer > 0;
      this.player.shootCd = isMega ? 0.085 : 0.125;
      this.player.recoil = isMega ? 10 : 6;
      this.player.muzzleFlash = 1.0;
      this.player.barrelCycle = (this.player.barrelCycle + 1) % 3;

      const muz = this._getMuzzlePos();
      const baseAng = Math.atan2(p1.aimY, Math.max(0.45, p1.aimX)) * 0.28;
      const spreads = isMega ? [-0.16, -0.08, 0, 0.08, 0.16] : [-0.045, 0, 0.045];
      const barrelOffsets = [-5, 0, 5];

      spreads.forEach((sp, idx) => {
        const a = baseAng + sp;
        const barrelJitter = barrelOffsets[(idx + this.player.barrelCycle) % 3];
        const py = muz.y + (idx - (spreads.length - 1) / 2) * 3.5 + barrelJitter * 0.35;
        this.peas.push({
          x: muz.x,
          y: py,
          prevX: muz.x,
          prevY: py,
          vx: Math.cos(a) * (isMega ? 1080 : 940),
          vy: Math.sin(a) * (isMega ? 1080 : 940),
          pierce: isMega ? 3 : 1, // "Die rijg jij zo aan een spies!"
          size: isMega ? 15 : 11,
          mega: isMega
        });
      });
      this.game.audio.sfx('pea');
    }

    // Spawn golven grappige 3D Kegel-Zombies (intensiever tijdens de electro-drop vanaf 30s!)
    this.zombieTimer -= dt;
    if (this.zombieTimer <= 0 && this.t < this.duration - 2.2) {
      const inDrop = this.t >= 29.5;
      this.zombieTimer = inDrop ? 0.24 : clamp(0.68 - this.t * 0.008, 0.34, 0.7);
      const laneY = [185, 290, 395, 500, 605][Math.floor(Math.random() * 5)] + (Math.random() - 0.5) * 28;
      const big = Math.random() < 0.2;
      this.zombies.push({
        x: W + 70,
        y: laneY,
        vx: -(115 + Math.random() * 105 + (inDrop ? 55 : 0)),
        hp: big ? 4 : 2,
        maxHp: big ? 4 : 2,
        scale: big ? 1.24 : 0.96 + Math.random() * 0.14,
        hue: Math.random() < 0.25 ? 35 : 0,
        hitFlash: 0,
        wobble: Math.random() * 6.28
      });
    }

    // Spawn gouden Zon-energie / Plant-Food blaadjes die magnetisch naar Lina zweven!
    this.sunTimer -= dt;
    if (this.sunTimer <= 0) {
      this.sunTimer = 2.8;
      const sf = this.sunflowers[Math.floor(Math.random() * this.sunflowers.length)];
      this.suns.push({
        x: sf.x + 30,
        y: sf.y - 20,
        vx: 90 + Math.random() * 90,
        vy: -80 + Math.random() * 160
      });
    }

    // Update erwten & botsing met zombies
    for (let i = this.peas.length - 1; i >= 0; i--) {
      const p = this.peas[i];
      p.prevX = p.x;
      p.prevY = p.y;
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      if (p.x > W + 60 || p.y < 60 || p.y > H + 40) {
        this.peas.splice(i, 1);
        continue;
      }

      for (let j = this.zombies.length - 1; j >= 0; j--) {
        const z = this.zombies[j];
        if (Math.abs(p.x - z.x) < 44 * z.scale && p.y >= z.y - 122 * z.scale && p.y <= z.y + 20 * z.scale) {
          z.hp--;
          z.x += 12; // Lekkere knockback!
          z.hitFlash = 1;
          p.pierce--;
          this.game.vfx.burst(p.x, p.y, p.mega ? '#ffe600' : '#7bff38', 7, 220);

          if (z.hp <= 0) {
            this.kills++;
            this.game.audio.sfx('splat');
            this.game.vfx.burst(z.x, z.y - 25, '#80ff44', 16, 290);
            // Laat de oranje verkeerskegel komisch door de lucht vliegen!
            this.flyingCones.push({
              x: z.x, y: z.y - 68,
              vx: 140 + Math.random() * 200,
              vy: -320 - Math.random() * 160,
              rot: 0, vrot: 10 + Math.random() * 8,
              life: 1.1
            });
            this.zombies.splice(j, 1);
          }

          if (p.pierce <= 0) {
            this.peas.splice(i, 1);
            break;
          }
        }
      }
    }

    // Update zombies
    for (let i = this.zombies.length - 1; i >= 0; i--) {
      const z = this.zombies[i];
      z.x += z.vx * dt;
      z.hitFlash = Math.max(0, z.hitFlash - dt * 7);
      // Als een zombie de zonnebloemen links bereikt: zonnebloem schiet hem vrolijk weg!
      if (z.x < 120) {
        this.game.vfx.burst(z.x, z.y, '#ffe600', 14, 240);
        this.zombies.splice(i, 1);
      }
    }

    // Update magnetische Zon-energie -> activeert PLANT FOOD OVERDRIVE!
    for (let i = this.suns.length - 1; i >= 0; i--) {
      const s = this.suns[i];
      const dx = this.player.x - s.x;
      const dy = (this.player.y - 25) - s.y;
      const dist = Math.hypot(dx, dy);
      if (dist < 280) {
        s.vx += (dx / Math.max(1, dist)) * 950 * dt;
        s.vy += (dy / Math.max(1, dist)) * 950 * dt;
      } else {
        s.vx *= 0.97;
        s.vy *= 0.97;
      }
      s.x += s.vx * dt;
      s.y += s.vy * dt;

      if (dist < 56) {
        this.sunEnergy++;
        this.game.audio.sfx('coin');
        this.game.vfx.burst(s.x, s.y, '#ffe600', 12, 200);
        if (this.sunEnergy >= 3) {
          this.sunEnergy = 0;
          this.overdriveTimer = 7.5;
          this.game.audio.sfx('powerup');
          this.game.vfx.popText(this.player.x, this.player.y - 110, '🔥 PLANT FOOD MEGA-SPIES OVERDRIVE!! 🔥', '#ffe600', 28);
          input.rumble(0, 180, 0.5, 0.75);
        }
        this.suns.splice(i, 1);
      }
    }

    // Rondvliegende verkeerskegels
    for (let i = this.flyingCones.length - 1; i >= 0; i--) {
      const c = this.flyingCones[i];
      c.x += c.vx * dt;
      c.y += c.vy * dt;
      c.vy += 880 * dt;
      c.rot += c.vrot * dt;
      c.life -= dt;
      if (c.life <= 0) this.flyingCones.splice(i, 1);
    }

    // Overgang naar CyberPapaPlant Finale!
    if (this.t >= this.duration - 2.0 && this.t - dt < this.duration - 2.0) {
      this.game.vfx.shake = 18;
      this.game.vfx.popText(W / 2, H / 2 - 30, '⚠️ WAARSCHUWING: EINDBAAS NADERT!! ⚠️', '#ff2a85', 38);
    }

    if (this.t >= this.duration) {
      this.game.vfx.triggerFlash(0.95, '#5cff4d');
      this.game.vfx.shake = 24;
      this.game.audio.sfx('boom');
      this.game.nextPhase();
    }
  }

  draw(ctx) {
    // Zonnige PvZ achtertuin: houten schutting bovenaan + 5-baans dambord-gazon
    const sky = ctx.createLinearGradient(0, 0, 0, 135);
    sky.addColorStop(0, '#48cae4');
    sky.addColorStop(1, '#ade8f4');
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, W, 135);

    // Houten tuinhek
    ctx.fillStyle = '#7f4f24';
    ctx.fillRect(0, 92, W, 46);
    for (let fx = 8; fx < W; fx += 44) {
      ctx.fillStyle = '#9c6644';
      roundRect(ctx, fx, 72, 34, 66, 8);
      ctx.fill();
    }

    // 5-baans PvZ gazon
    const laneTop = 135;
    const laneH = (H - laneTop) / 5;
    const cols = 11;
    const colW = (W - 130) / cols;

    // Terras bij het huis links
    ctx.fillStyle = '#d4a373';
    ctx.fillRect(0, laneTop, 130, H - laneTop);

    for (let r = 0; r < 5; r++) {
      for (let c = 0; c < cols; c++) {
        const even = (r + c) % 2 === 0;
        ctx.fillStyle = even ? '#57b836' : '#469e28';
        ctx.fillRect(130 + c * colW, laneTop + r * laneH, colW + 1, laneH + 1);
      }
    }

    // Schattige getekende Zonnebloemen langs het terras
    for (const sf of this.sunflowers) {
      this._drawSunflower(ctx, sf.x, sf.y, Math.sin(this.t * 4.5 + sf.phase) * 0.1);
    }

    // Groene Mario-pijp waar Lina bij de start uit omhoog plopt!
    if (this.t < 3.5) {
      const fade = 1 - smoothstep(2.2, 3.5, this.t);
      ctx.save();
      ctx.globalAlpha = fade;
      ctx.fillStyle = '#38b000';
      ctx.fillRect(this.player.x - 42, this.player.y + 24, 84, 34);
      ctx.strokeStyle = '#003d00';
      ctx.lineWidth = 3;
      ctx.strokeRect(this.player.x - 42, this.player.y + 24, 84, 34);
      ctx.restore();
    }

    // Sorteer zombies en Lina op Y voor echt 2.5D diepte-gevoel!
    const drawables = [
      { kind: 'player', y: this.player.y },
      ...this.zombies.map((z) => ({ kind: 'zombie', y: z.y, z }))
    ].sort((a, b) => a.y - b.y);

    for (const item of drawables) {
      if (item.kind === 'player') this._drawLina(ctx);
      else this._drawZombie(ctx, item.z);
    }

    // Gloeiende Super-Erwten
    for (const p of this.peas) {
      ctx.save();
      const col = p.mega ? '#ffe600' : '#80ff44';
      ctx.shadowColor = p.mega ? '#ff9f1c' : '#80ff44';
      ctx.shadowBlur = 14;

      // Strakke lichtstraal achter elke Gatling-erwt
      ctx.save();
      ctx.globalAlpha = 0.45;
      ctx.strokeStyle = col;
      ctx.lineWidth = p.size * 1.1;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(p.prevX - p.vx * 0.014, p.prevY - p.vy * 0.014);
      ctx.lineTo(p.x, p.y);
      ctx.stroke();
      ctx.restore();

      ctx.fillStyle = col;
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.arc(p.x - p.size * 0.28, p.y - p.size * 0.28, p.size * 0.32, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    // Vliegende verkeerskegels
    for (const c of this.flyingCones) {
      ctx.save();
      ctx.translate(c.x, c.y);
      ctx.rotate(c.rot);
      ctx.fillStyle = '#fb5607';
      ctx.beginPath();
      ctx.moveTo(-14, 12);
      ctx.lineTo(14, 12);
      ctx.lineTo(0, -18);
      ctx.closePath();
      ctx.fill();
      ctx.restore();
    }

    // Zon-energie pickups
    for (const s of this.suns) {
      ctx.save();
      ctx.translate(s.x, s.y);
      ctx.rotate(this.t * 2.5);
      ctx.fillStyle = '#ffe600';
      ctx.shadowColor = '#ffb703';
      ctx.shadowBlur = 18;
      ctx.beginPath();
      ctx.arc(0, 0, 20, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    // HUD
    const rem = Math.max(0, Math.ceil(this.duration - this.t));
    ctx.save();
    ctx.fillStyle = 'rgba(14, 42, 12, 0.84)';
    roundRect(ctx, 22, 14, 490, 54, 16);
    ctx.fill();
    ctx.strokeStyle = this.overdriveTimer > 0 ? '#ffe600' : '#80ff44';
    ctx.lineWidth = 3;
    ctx.stroke();

    const statusTxt = this.overdriveTimer > 0
      ? `🔥 OVERDRIVE!   🧟 ${this.kills}   ⏱ ${rem}s`
      : `🌻 ZOMBIES: ${this.kills}   ☀️ ZON: ${this.sunEnergy}/3   ⏱ ${rem}s`;
    drawOutlinedText(ctx, statusTxt, 267, 41, '900 21px "Segoe UI", sans-serif', '#ffffff', '#000', 4);
    ctx.restore();

    // Creatieve PvZ Gedicht-Karaoke!
    drawCreativePoem(ctx, 'track4', this.game.audio.getTime('track4'), 'pvz', this.t);
  }

  _drawSunflower(ctx, x, y, tilt) {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(tilt);
    // Steel
    ctx.strokeStyle = '#2d6a4f';
    ctx.lineWidth = 7;
    ctx.beginPath();
    ctx.moveTo(0, 24);
    ctx.lineTo(0, -12);
    ctx.stroke();
    // Blaadjes
    for (let i = 0; i < 10; i++) {
      const a = (i / 10) * Math.PI * 2;
      ctx.fillStyle = '#ffd60a';
      ctx.beginPath();
      ctx.arc(Math.cos(a) * 20, -18 + Math.sin(a) * 20, 9, 0, Math.PI * 2);
      ctx.fill();
    }
    // Lachend gezichtje
    ctx.fillStyle = '#6c462b';
    ctx.beginPath();
    ctx.arc(0, -18, 15, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#fff';
    ctx.beginPath();
    ctx.arc(-5, -21, 2.5, 0, Math.PI * 2);
    ctx.arc(5, -21, 2.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  _drawLina(ctx) {
    const sprite = Assets.get('lina_pvz');
    ctx.save();
    const popOffset = this.introPop > 0 ? Math.sin((this.introPop / 1.1) * Math.PI * 0.5) * 70 : 0;
    ctx.translate(this.player.x - this.player.recoil, this.player.y + popOffset);

    // Schaduw op het gras
    ctx.fillStyle = 'rgba(0, 0, 0, 0.28)';
    ctx.beginPath();
    ctx.ellipse(0, 22, 42, 13, 0, 0, Math.PI * 2);
    ctx.fill();

    if (this.overdriveTimer > 0) {
      ctx.shadowColor = '#ffe600';
      ctx.shadowBlur = 24;
    }

    if (sprite) {
      ctx.drawImage(sprite, -62, -148, 136, 172);
    } else {
      ctx.fillStyle = '#ff4fd8';
      ctx.fillRect(-30, -90, 60, 90);
    }

    if (this.player.muzzleFlash > 0.05) {
      ctx.save();
      ctx.globalAlpha = this.player.muzzleFlash;
      ctx.translate(70, -88);
      ctx.shadowColor = this.overdriveTimer > 0 ? '#ffe600' : '#80ff44';
      ctx.shadowBlur = 22;
      ctx.fillStyle = this.overdriveTimer > 0 ? '#ffe600' : '#80ff44';
      ctx.beginPath();
      ctx.ellipse(6, 0, 18, 12, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.ellipse(3, 0, 9, 6, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
    ctx.restore();
  }

  _drawZombie(ctx, z) {
    const sprite = Assets.get('zombie');
    ctx.save();
    const waddle = Math.sin(this.t * 8 + z.wobble) * 0.08;
    ctx.translate(z.x, z.y);
    ctx.scale(z.scale, z.scale);

    ctx.fillStyle = 'rgba(0, 0, 0, 0.25)';
    ctx.beginPath();
    ctx.ellipse(0, 20, 34, 11, 0, 0, Math.PI * 2);
    ctx.fill();

    ctx.rotate(waddle);
    if (z.hitFlash > 0) {
      ctx.filter = 'brightness(1.85)';
    } else if (z.hue) {
      ctx.filter = `hue-rotate(${z.hue}deg)`;
    }

    if (sprite) {
      ctx.drawImage(sprite, -58, -124, 116, 144);
    } else {
      ctx.fillStyle = '#52b788';
      ctx.fillRect(-25, -90, 50, 90);
    }
    ctx.restore();
  }
}
