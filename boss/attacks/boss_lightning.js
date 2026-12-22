
// ========================================
// BOSS LIGHTNING
// 水平放電
// ========================================


// ========================================
// 設定
// ========================================

const BOSS_LIGHTNING = {

  TELEGRAPH_TIME: 1.15,
  FIRE_TIME: 0.38,
  FADE_TIME: 0.4,

  MIN_Y: 65,
  MAX_Y: 285,

  HEIGHT: 34,

  DAMAGE: 1

};


// ========================================
// 攻撃開始
// ========================================

function startBossLightning() {

  bossAttackState.type = "lightning";

  bossAttackState.phase = "telegraph";

  bossAttackState.timer =
    BOSS_LIGHTNING.TELEGRAPH_TIME;

  bossAttackState.targetY =
    player.y + player.h / 2;

  bossAttackState.targetY = Math.max(
    BOSS_LIGHTNING.MIN_Y,
    Math.min(
      BOSS_LIGHTNING.MAX_Y,
      bossAttackState.targetY
    )
  );

  bossAttackState.hitPlayer = false;

}


// ========================================
// 更新
// ========================================

function updateBossLightning(dt) {

  bossAttackState.timer -= dt;

  if (
    bossAttackState.phase === "telegraph" &&
    bossAttackState.timer <= 0
  ) {

    bossAttackState.phase = "fire";

    bossAttackState.timer =
      BOSS_LIGHTNING.FIRE_TIME;

    bossAttackState.hitPlayer = false;

    if (typeof triggerHitStop === "function") {
      triggerHitStop(0.045);
      playSE("Thunder");
    }

  }


  if (bossAttackState.phase === "fire") {

    const beamTop =
      bossAttackState.targetY -
      BOSS_LIGHTNING.HEIGHT / 2;

    const beamBottom =
      bossAttackState.targetY +
      BOSS_LIGHTNING.HEIGHT / 2;

    const overlapsX =
      player.x + player.w > camera.x &&
      player.x < camera.x + VIEW_W;

    const overlapsY =
      player.y + player.h > beamTop &&
      player.y < beamBottom;

    if (
      overlapsX &&
      overlapsY &&
      !bossAttackState.hitPlayer
    ) {

      if (
        bossAttackDamage(
          BOSS_LIGHTNING.DAMAGE,
          -180
        )
      ) {
        bossAttackState.hitPlayer = true;
      }

    }

  }


  if (
    bossAttackState.phase === "fire" &&
    bossAttackState.timer <= 0
  ) {

    bossAttackState.phase = "fade";

    bossAttackState.timer =
      BOSS_LIGHTNING.FADE_TIME;

  }


  if (
    bossAttackState.phase === "fade" &&
    bossAttackState.timer <= 0
  ) {

    finishBossAttack();

  }

}


// ========================================
// 雷撃描画
// ========================================

function drawBossLightningBeam(x1, x2, y, intensity) {

  const width = x2 - x1;

  ctx.save();

  ctx.globalAlpha = intensity;

  ctx.strokeStyle = "#347dff";
  ctx.lineWidth = 30;

  ctx.shadowColor = "#327bff";
  ctx.shadowBlur = 35;

  ctx.beginPath();
  ctx.moveTo(x1, y);

  for (let i = 0; i <= 32; i++) {

    const x = x1 + width * (i / 32);

    const offset =
      Math.sin(i * 2.7) * 8 +
      Math.sin(i * 5.1) * 4;

    ctx.lineTo(x, y + offset);

  }

  ctx.stroke();


  ctx.strokeStyle = "#55eaff";
  ctx.lineWidth = 12;

  ctx.shadowColor = "#8af5ff";
  ctx.shadowBlur = 25;

  ctx.beginPath();
  ctx.moveTo(x1, y);

  for (let i = 0; i <= 32; i++) {

    const x = x1 + width * (i / 32);

    const offset =
      Math.sin(i * 3.4 + 1) * 7 +
      Math.cos(i * 6.2) * 3;

    ctx.lineTo(x, y + offset);

  }

  ctx.stroke();


  ctx.strokeStyle = "#ffffff";
  ctx.lineWidth = 3;
  ctx.shadowBlur = 18;

  ctx.beginPath();
  ctx.moveTo(x1, y);
  ctx.lineTo(x2, y);
  ctx.stroke();

  ctx.restore();

}


// ========================================
// 空間亀裂
// ========================================

function drawBossLightningRift(x1, x2, y, intensity) {

  const width = x2 - x1;

  ctx.save();

  ctx.globalAlpha = intensity;

  ctx.strokeStyle = "#8c75ff";
  ctx.lineWidth = 3;

  ctx.shadowColor = "#8265ff";
  ctx.shadowBlur = 18;

  ctx.beginPath();

  for (let i = 0; i <= 24; i++) {

    const x = x1 + width * (i / 24);

    const offset =
      Math.sin(i * 2.1) * 5;

    if (i === 0) {
      ctx.moveTo(x, y + offset);
    } else {
      ctx.lineTo(x, y + offset);
    }

  }

  ctx.stroke();


  ctx.strokeStyle = "#b9f7ff";
  ctx.lineWidth = 1.5;

  ctx.shadowColor = "#61eaff";
  ctx.shadowBlur = 12;

  ctx.beginPath();
  ctx.moveTo(x1, y);
  ctx.lineTo(x2, y);
  ctx.stroke();


  for (let i = 0; i < 15; i++) {

    const x = x1 + width * (i / 15);

    const direction = i % 2 === 0 ? 1 : -1;

    ctx.beginPath();

    ctx.moveTo(x, y);

    ctx.lineTo(
      x + 9,
      y + direction * 10
    );

    ctx.lineTo(
      x + 17,
      y + direction * 14
    );

    ctx.stroke();

  }

  ctx.restore();

}


// ========================================
// 描画
// ========================================

function drawBossLightning() {

  if (
    bossAttackState.type !== "lightning" ||
    bossAttackState.phase === "wait"
  ) {
    return;
  }

  const phase = bossAttackState.phase;

  const y = bossAttackState.targetY;

  const x1 = camera.x - 80;
  const x2 = camera.x + VIEW_W + 80;


  if (phase === "telegraph") {

    const progress =
      1 -
      bossAttackState.timer /
      BOSS_LIGHTNING.TELEGRAPH_TIME;

    const pulse =
      0.65 +
      Math.sin(performance.now() * 0.012) * 0.2;

    drawBossLightningRift(
      x1,
      x2,
      y,
      pulse
    );

    ctx.save();

    ctx.globalAlpha =
      0.08 + progress * 0.12;

    ctx.fillStyle = "#55cfff";

    ctx.fillRect(
      x1,
      y - BOSS_LIGHTNING.HEIGHT / 2,
      x2 - x1,
      BOSS_LIGHTNING.HEIGHT
    );

    ctx.restore();

  }


  if (phase === "fire") {

    drawBossLightningBeam(
      x1,
      x2,
      y,
      1
    );

  }


  if (phase === "fade") {

    const alpha =
      bossAttackState.timer /
      BOSS_LIGHTNING.FADE_TIME;

    drawBossLightningBeam(
      x1,
      x2,
      y,
      alpha * 0.55
    );

  }

}
