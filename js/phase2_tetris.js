// ============================================================================
// FASE 2: PAARDEN-TETRIS (90.0 sec — 100% CUT-FREE AUDIO SYNC!)
// Hoe de muziek nu 100% zonder cuts werkt:
// - 0.0s .. 30.5s: Onze vrolijke 8-Bit Chiptune Tetris Groove speelt terwijl het
//   cyber-paard morpht in het eerste blokje en Lina lekker in het ritme komt.
// - Op exact 30.5s (nog 59.5s op de klok!): start track2_tetris.mp3 vanaf 0:00.0
//   en speelt 100% ONAFGEBROKEN uit tot zijn natuurlijke eindnoot op 90.0s!
//   Daardoor wordt GEEN ENKEL woord ooit afgekapt en valt "Nou, het is de tijd
//   ook wel... Ken je dit spel?!" op de tiende seconde gelijk met de finale!
// ============================================================================

function drawCuteHorseBlock(ctx, x, y, size, color, maneColor = '#fff3b0') {
  ctx.save();
  ctx.fillStyle = color;
  roundRect(ctx, x + 2, y + 2, size - 4, size - 4, 9);
  ctx.fill();

  ctx.fillStyle = 'rgba(255, 255, 255, 0.32)';
  roundRect(ctx, x + 5, y + 4, size - 10, (size - 8) * 0.38, 6);
  ctx.fill();

  ctx.strokeStyle = 'rgba(255, 255, 255, 0.75)';
  ctx.lineWidth = 2;
  roundRect(ctx, x + 2, y + 2, size - 4, size - 4, 9);
  ctx.stroke();

  const cx = x + size / 2;
  const cy = y + size / 2 + 2;
  const r = size * 0.27;

  ctx.fillStyle = '#7f4f24';
  ctx.beginPath();
  ctx.moveTo(cx - r * 0.85, cy - r * 0.5);
  ctx.lineTo(cx - r * 0.45, cy - r * 1.45);
  ctx.lineTo(cx - r * 0.1, cy - r * 0.65);
  ctx.fill();

  ctx.beginPath();
  ctx.moveTo(cx + r * 0.85, cy - r * 0.5);
  ctx.lineTo(cx + r * 0.45, cy - r * 1.45);
  ctx.lineTo(cx + r * 0.1, cy - r * 0.65);
  ctx.fill();

  ctx.fillStyle = '#c67d3b';
  ctx.beginPath();
  ctx.ellipse(cx, cy, r * 0.95, r * 0.9, 0, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = maneColor;
  ctx.beginPath();
  ctx.arc(cx, cy - r * 0.72, r * 0.52, Math.PI, 0);
  ctx.fill();

  ctx.fillStyle = '#f3d5b5';
  ctx.beginPath();
  ctx.ellipse(cx, cy + r * 0.42, r * 0.62, r * 0.42, 0, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = '#1b1b1b';
  ctx.beginPath();
  ctx.arc(cx - r * 0.36, cy - r * 0.12, 2.2, 0, Math.PI * 2);
  ctx.arc(cx + r * 0.36, cy - r * 0.12, 2.2, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

class Phase2Tetris {
  constructor(game) {
    this.game = game;
    this.duration = 90.0;
    this.vocalTrackStartAt = 30.5; // 90.0 - 59.5 = 30.5s!
    this.cols = 10;
    this.rows = 15;
    this.cell = 38;

    this.tetrominoes = [
      { m: [[1, 1, 1, 1]], color: '#00e5ff', mane: '#ff85e4' },
      { m: [[1, 1], [1, 1]], color: '#ffbe0b', mane: '#fff8d6' },
      { m: [[0, 1, 0], [1, 1, 1]], color: '#b5179e', mane: '#ffd6ff' },
      { m: [[1, 0, 0], [1, 1, 1]], color: '#fb5607', mane: '#ffea9f' },
      { m: [[0, 0, 1], [1, 1, 1]], color: '#3a86ff', mane: '#caf0f8' },
      { m: [[0, 1, 1], [1, 1, 0]], color: '#52b788', mane: '#d8f3dc' },
      { m: [[1, 1, 0], [0, 1, 1]], color: '#ff4d8d', mane: '#fff0f3' }
    ];
  }

  enter(options = {}) {
    const startOffset = options.startOffset || 0;
    this.t = startOffset;
    this.introDrop = startOffset === 0 ? 1.65 : 0;
    this.vocalStarted = false;
    this.outroExploding = false;
    this.flyingBlocks = [];

    this.board = Array.from({ length: this.rows }, () => Array(this.cols).fill(null));
    this.lines = 0;
    this.score = 0;

    // Bij cheat-sprong naar de laatste ~20s vullen we wat leuke paardenblokjes in voor het explosie-effect!
    if (startOffset > 40) {
      for (let r = this.rows - 4; r < this.rows; r++) {
        for (let c = 0; c < this.cols; c++) {
          if ((r + c) % 3 !== 0) {
            const def = this.tetrominoes[(r + c) % this.tetrominoes.length];
            this.board[r][c] = { color: def.color, mane: def.mane };
          }
        }
      }
    }

    this.bag = [];
    this.nextPieceDef = this._drawFromBag();
    this._spawnSpecific(this.tetrominoes[0]);

    this.dropTimer = 0;
    this.dasDir = 0;
    this.dasTimer = 0;

    if (startOffset >= this.vocalTrackStartAt) {
      this.vocalStarted = true;
      this.game.audio.playTrack('track2', startOffset - this.vocalTrackStartAt, 0.45);
    } else {
      this.game.audio.startGrooveOnly('tetris_intro', 0.55);
    }
  }

  getAudioHints() {
    return {};
  }

  _drawFromBag() {
    if (this.bag.length === 0) {
      this.bag = [...this.tetrominoes].sort(() => Math.random() - 0.5);
    }
    return this.bag.pop();
  }

  _spawnSpecific(def) {
    this.piece = {
      m: def.m.map((r) => [...r]),
      color: def.color,
      mane: def.mane,
      x: Math.floor((this.cols - def.m[0].length) / 2),
      y: 0
    };

    if (this._collides(this.piece.x, this.piece.y, this.piece.m)) {
      this.board.splice(this.rows - 5, 5);
      for (let i = 0; i < 5; i++) this.board.unshift(Array(this.cols).fill(null));
      this.score += 500;
      this.game.audio.sfx('powerup');
      this.game.vfx.burst(W / 2, H / 2, '#00f5ff', 36, 360);
      this.game.vfx.popText(W / 2, H / 2, '🦄 EENHOORN HULP! +500', '#ffe600', 30);
    }
  }

  _spawnNext() {
    const def = this.nextPieceDef;
    this.nextPieceDef = this._drawFromBag();
    this._spawnSpecific(def);
  }

  _collides(nx, ny, mat) {
    for (let r = 0; r < mat.length; r++) {
      for (let c = 0; c < mat[r].length; c++) {
        if (!mat[r][c]) continue;
        const bx = nx + c;
        const by = ny + r;
        if (bx < 0 || bx >= this.cols || by >= this.rows) return true;
        if (by >= 0 && this.board[by][bx]) return true;
      }
    }
    return false;
  }

  _getGhostY() {
    let gy = this.piece.y;
    while (!this._collides(this.piece.x, gy + 1, this.piece.m)) gy++;
    return gy;
  }

  _tryRotate() {
    const rot = this.piece.m[0].map((_, i) => this.piece.m.map((row) => row[i]).reverse());
    for (const k of [0, -1, 1, -2, 2]) {
      if (!this._collides(this.piece.x + k, this.piece.y, rot)) {
        this.piece.x += k;
        this.piece.m = rot;
        this.game.audio.sfx('rotate');
        return;
      }
    }
  }

  _lockPiece(input) {
    const p = this.piece;
    const ox = (W - this.cols * this.cell) / 2;
    const oy = 46;

    for (let r = 0; r < p.m.length; r++) {
      for (let c = 0; c < p.m[r].length; c++) {
        if (p.m[r][c] && p.y + r >= 0) {
          this.board[p.y + r][p.x + c] = { color: p.color, mane: p.mane };
        }
      }
    }

    let cleared = 0;
    for (let r = this.rows - 1; r >= 0; r--) {
      if (this.board[r].every((cell) => cell !== null)) {
        for (let c = 0; c < this.cols; c++) {
          this.game.vfx.burst(ox + c * this.cell + 19, oy + r * this.cell + 19, this.board[r][c].color, 5, 240);
        }
        this.board.splice(r, 1);
        this.board.unshift(Array(this.cols).fill(null));
        cleared++;
        r++;
      }
    }

    if (cleared > 0) {
      this.lines += cleared;
      const bonus = [0, 250, 600, 1200, 2500][cleared] || 1000;
      this.score += bonus;
      this.game.audio.sfx('line');
      this.game.vfx.shake = 8 + cleared * 4;
      const labels = ['', 'MOOIE LIJN! +250', 'DUBBEL PAARD! +600', 'TRIPLE GALOP! +1200', '⚡ TETRIS!! +2500 ⚡'];
      this.game.vfx.popText(W / 2, 260, labels[cleared], '#ffe600', 32);
      input.rumble(0, 160, 0.4, 0.65);
    } else {
      this.game.audio.sfx('lock');
    }

    this._spawnNext();
  }

  _triggerMarioExplosion(input) {
    this.outroExploding = true;
    const ox = (W - this.cols * this.cell) / 2;
    const oy = 46;

    for (let r = 0; r < this.rows; r++) {
      for (let c = 0; c < this.cols; c++) {
        const cell = this.board[r][c];
        if (cell || Math.random() < 0.25) {
          const sx = ox + c * this.cell;
          const sy = oy + r * this.cell;
          const ang = Math.atan2(sy - H / 2, sx - W / 2) + (Math.random() - 0.5) * 0.6;
          const sp = 360 + Math.random() * 520;
          this.flyingBlocks.push({
            x: sx, y: sy,
            vx: Math.cos(ang) * sp,
            vy: Math.sin(ang) * sp - 180,
            rot: 0,
            vrot: (Math.random() - 0.5) * 14,
            color: cell ? cell.color : '#ffd043',
            mane: cell ? cell.mane : '#fff'
          });
        }
      }
    }
    this.game.audio.sfx('boom');
    this.game.audio.sfx('powerup');
    this.game.vfx.confetti(100);
    this.game.vfx.triggerFlash(0.85, '#ffe600');
    this.game.vfx.shake = 24;
    this.game.vfx.popText(W / 2, H / 2 - 40, '🍄 KEN JE DIT SPEL?! OP NAAR MARIO!! 🍄', '#ffe600', 38);
    input.rumble(0, 320, 0.7, 1.0);
  }

  update(dt, input) {
    this.t += dt;

    // Op exact 30.5s: start het gezongen Tetris-nummer vanaf 0:00 zonder enige knip!
    if (!this.vocalStarted && this.t >= this.vocalTrackStartAt) {
      this.vocalStarted = true;
      this.game.audio.playTrack('track2', 0, 0.35);
    }

    // Als het gezongen nummer al draait, koppel de eindtijd strak aan de échte audio-klok
    // zodat de eindklap op 59.5s en de bord-explosie ALTIJD 100% synchroon vallen!
    const trackT = this.game.audio.getTime('track2');
    const syncedTime = (this.vocalStarted && trackT > 0.2) ? (this.vocalTrackStartAt + trackT) : this.t;

    if (this.introDrop > 0) {
      this.introDrop -= dt;
      if (this.introDrop <= 0) {
        this.game.vfx.shake = 12;
        this.game.vfx.burst(W / 2, 95, '#00f5ff', 24, 300);
        this.game.audio.sfx('lock');
      }
      return;
    }

    // Op 88.6s (precies op de eind-akkoorden na de 2e "Ken je dit spel?!") spat het bord uiteen!
    if (syncedTime >= this.duration - 1.35) {
      if (!this.outroExploding) {
        this._triggerMarioExplosion(input);
      }
      for (const fb of this.flyingBlocks) {
        fb.x += fb.vx * dt;
        fb.y += fb.vy * dt;
        fb.vy += 420 * dt;
        fb.rot += fb.vrot * dt;
      }
      if (syncedTime >= this.duration + 0.15 || this.t >= this.duration + 0.5) {
        this.game.nextPhase();
      }
      return;
    }

    const p1 = input.players[0];

    const dir = p1.left ? -1 : p1.right ? 1 : 0;
    if (dir !== 0) {
      if (this.dasDir !== dir) {
        this.dasDir = dir;
        this.dasTimer = 0.17;
        if (!this._collides(this.piece.x + dir, this.piece.y, this.piece.m)) {
          this.piece.x += dir;
        }
      } else {
        this.dasTimer -= dt;
        if (this.dasTimer <= 0) {
          this.dasTimer = 0.055;
          if (!this._collides(this.piece.x + dir, this.piece.y, this.piece.m)) {
            this.piece.x += dir;
          }
        }
      }
    } else {
      this.dasDir = 0;
    }

    if (p1.aPressed || p1.bPressed || p1.upPressed) {
      this._tryRotate();
    }

    if (p1.hardDropPressed) {
      const startY = this.piece.y;
      this.piece.y = this._getGhostY();
      // Gave neon slam-effect bij X Direct Neer!
      const ox = (W - this.cols * this.cell) / 2;
      const oy = 46;
      const slamX = ox + (this.piece.x + this.piece.m[0].length / 2) * this.cell;
      const slamY = oy + (this.piece.y + 1) * this.cell;
      if (this.piece.y > startY) {
        this.score += (this.piece.y - startY) * 10;
      }
      this.game.audio.sfx('harddrop');
      this.game.vfx.burst(slamX, slamY, this.piece.color, 14, 240);
      this.game.vfx.shake = 6;
      this._lockPiece(input);
      this.dropTimer = 0;
      return;
    }

    const stepTime = p1.down ? 0.055 : 0.52;
    this.dropTimer += dt;
    if (this.dropTimer >= stepTime) {
      this.dropTimer = 0;
      if (!this._collides(this.piece.x, this.piece.y + 1, this.piece.m)) {
        this.piece.y++;
      } else {
        this._lockPiece(input);
      }
    }
  }

  draw(ctx) {
    const bg = ctx.createLinearGradient(0, 0, W, H);
    bg.addColorStop(0, '#14082e');
    bg.addColorStop(0.5, '#240e4f');
    bg.addColorStop(1, '#0d0620');
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, W, H);

    for (let i = 0; i < 24; i++) {
      const sx = (i * 173 + this.t * 18) % W;
      const sy = (i * 97 + Math.sin(this.t * 2 + i) * 16) % (H - 80);
      ctx.fillStyle = i % 2 === 0 ? 'rgba(0, 245, 255, 0.22)' : 'rgba(255, 79, 216, 0.22)';
      ctx.beginPath();
      ctx.arc(sx, sy, 3 + (i % 4), 0, Math.PI * 2);
      ctx.fill();
    }

    const bw = this.cols * this.cell;
    const bh = this.rows * this.cell;
    const ox = (W - bw) / 2;
    const oy = 46;

    ctx.fillStyle = 'rgba(7, 7, 20, 0.9)';
    ctx.shadowColor = '#00f5ff';
    ctx.shadowBlur = 22;
    roundRect(ctx, ox - 10, oy - 10, bw + 20, bh + 20, 18);
    ctx.fill();
    ctx.shadowBlur = 0;
    ctx.strokeStyle = '#00f5ff';
    ctx.lineWidth = 3.5;
    ctx.stroke();

    ctx.strokeStyle = 'rgba(255, 255, 255, 0.05)';
    ctx.lineWidth = 1;
    for (let r = 1; r < this.rows; r++) {
      ctx.beginPath(); ctx.moveTo(ox, oy + r * this.cell); ctx.lineTo(ox + bw, oy + r * this.cell); ctx.stroke();
    }
    for (let c = 1; c < this.cols; c++) {
      ctx.beginPath(); ctx.moveTo(ox + c * this.cell, oy); ctx.lineTo(ox + c * this.cell, oy + bh); ctx.stroke();
    }

    if (this.introDrop > 0) {
      const p = 1 - this.introDrop / 1.65;
      const cyberSprite = Assets.get('cyber_horse');
      const dropY = lerp(-120, oy + 20, smoothstep(0, 0.85, p));

      ctx.save();
      if (cyberSprite && p < 0.72) {
        ctx.globalAlpha = 1 - p * 1.25;
        ctx.drawImage(cyberSprite, W / 2 - 95, dropY - 60, 190, 160);
      }
      ctx.globalAlpha = smoothstep(0.25, 0.9, p);
      for (let c = 0; c < 4; c++) {
        drawCuteHorseBlock(ctx, ox + (3 + c) * this.cell, dropY, this.cell, '#00e5ff', '#ff85e4');
      }
      ctx.restore();
      drawOutlinedText(ctx, '⚡ CYBER-PAARD MORPHT IN TETRIS! ⚡', W / 2, H / 2, '900 32px "Segoe UI", sans-serif', '#ffe600', '#000', 6);
    } else if (this.outroExploding) {
      for (const fb of this.flyingBlocks) {
        ctx.save();
        ctx.translate(fb.x + 19, fb.y + 19);
        ctx.rotate(fb.rot);
        drawCuteHorseBlock(ctx, -19, -19, this.cell, fb.color, fb.mane);
        ctx.restore();
      }
    } else {
      for (let r = 0; r < this.rows; r++) {
        for (let c = 0; c < this.cols; c++) {
          const cell = this.board[r][c];
          if (cell) drawCuteHorseBlock(ctx, ox + c * this.cell, oy + r * this.cell, this.cell, cell.color, cell.mane);
        }
      }

      const gy = this._getGhostY();
      const p = this.piece;
      ctx.save();
      ctx.globalAlpha = 0.25;
      for (let r = 0; r < p.m.length; r++) {
        for (let c = 0; c < p.m[r].length; c++) {
          if (p.m[r][c]) {
            ctx.strokeStyle = p.color;
            ctx.lineWidth = 3;
            roundRect(ctx, ox + (p.x + c) * this.cell + 3, oy + (gy + r) * this.cell + 3, this.cell - 6, this.cell - 6, 8);
            ctx.stroke();
          }
        }
      }
      ctx.restore();

      for (let r = 0; r < p.m.length; r++) {
        for (let c = 0; c < p.m[r].length; c++) {
          if (p.m[r][c]) drawCuteHorseBlock(ctx, ox + (p.x + c) * this.cell, oy + (p.y + r) * this.cell, this.cell, p.color, p.mane);
        }
      }
    }

    const rem = Math.max(0, Math.ceil(this.duration - this.t));
    ctx.fillStyle = 'rgba(18, 12, 44, 0.85)';
    roundRect(ctx, 48, 56, 330, 240, 22);
    ctx.fill();
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.2)';
    ctx.lineWidth = 2;
    ctx.stroke();

    drawOutlinedText(ctx, 'PAARDEN-TETRIS', 213, 98, '900 28px "Segoe UI", sans-serif', '#ffe600', '#000', 5);
    drawOutlinedText(ctx, `LIJNEN: ${this.lines}`, 213, 150, '800 24px "Segoe UI", sans-serif', '#ffffff', '#000', 4);
    drawOutlinedText(ctx, `SCORE: ${this.score}`, 213, 192, '800 24px "Segoe UI", sans-serif', '#7ef9ff', '#000', 4);
    drawOutlinedText(ctx, `TIJD: ${rem}s`, 213, 244, '900 28px "Segoe UI", sans-serif', rem <= 15 ? '#ff4fd8' : '#5cff4d', '#000', 5);

    ctx.fillStyle = 'rgba(18, 12, 44, 0.85)';
    roundRect(ctx, W - 378, 56, 330, 320, 22);
    ctx.fill();
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.2)';
    ctx.lineWidth = 2;
    ctx.stroke();

    drawOutlinedText(ctx, 'VOLGENDE BLOKJE', W - 213, 96, '900 22px "Segoe UI", sans-serif', '#00f5ff', '#000', 4);
    if (this.nextPieceDef) {
      const nm = this.nextPieceDef.m;
      const nx = W - 213 - (nm[0].length * 34) / 2;
      const ny = 128;
      for (let r = 0; r < nm.length; r++) {
        for (let c = 0; c < nm[r].length; c++) {
          if (nm[r][c]) drawCuteHorseBlock(ctx, nx + c * 34, ny + r * 34, 34, this.nextPieceDef.color, this.nextPieceDef.mane);
        }
      }
    }

    drawOutlinedText(ctx, '◀ ▶  Schuiven', W - 213, 248, '700 19px "Segoe UI", sans-serif', '#e0f2ff', '#000', 4);
    drawOutlinedText(ctx, 'A / B  Draaien', W - 213, 282, '700 19px "Segoe UI", sans-serif', '#ffe600', '#000', 4);
    drawOutlinedText(ctx, '▼ Zacht  •  X Direct neer', W - 213, 316, '700 18px "Segoe UI", sans-serif', '#7bff38', '#000', 4);

    // Karaoke pas tonen wanneer track2 daadwerkelijk speelt, exact op track2.currentTime!
    drawCreativePoem(ctx, 'track2', this.game.audio.getTime('track2'), 'tetris', this.t);
  }
}
