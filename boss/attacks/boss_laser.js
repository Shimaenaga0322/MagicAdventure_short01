
// ========================================
// BOSS ROTATING LASER
// 旋回レーザー
// ========================================


// ========================================
// 設定
// ========================================

const BOSS_ROTATING_LASER = {

  TELEGRAPH_TIME: 1.3,

  FIRE_TIME: 3.2,

  FADE_TIME: 0.55,

  LENGTH: 1050,

  WIDTH: 28,

  CORE_OFFSET: 0,

  ROTATION_SPEED: 1.25,

  DAMAGE: 1,

  HIT_INTERVAL: 0.65

};


// ========================================
// 攻撃開始
// ========================================

function startBossRotatingLaser() {

  const center = getBossAttackCenter();

  const pcx = player.x + player.w / 2;
  const pcy = player.y + player.h / 2;

  bossAttackState.type = "laser";

  bossAttackState.phase = "telegraph";

  bossAttackState.timer =
    BOSS_ROTATING_LASER.TELEGRAPH_TIME;

  // 最初はプレイヤーの方向を向く
  bossAttackState.laserAngle = Math.atan2(
    pcy - center.y,
    pcx - center.x
  );

  bossAttackState.laserStartAngle =
    bossAttackState.laserAngle;

  // 回転方向をランダムにする
  bossAttackState.laserRotationDirection =
    Math.random() < 0.5 ? 1 : -1;

  bossAttackState.laserHitTimer = 0;

}


// ========================================
// 更新
// ========================================

function updateBossRotatingLaser(dt) {

  bossAttackState.timer -= dt;


  // ========================================
  // 予兆
  // ========================================

  if (
    bossAttackState.phase === "telegraph" &&
    bossAttackState.timer <= 0
  ) {

    bossAttackState.phase = "fire";

    bossAttackState.timer =
      BOSS_ROTATING_LASER.FIRE_TIME;

    bossAttackState.laserHitTimer = 0;

    if (typeof triggerHitStop === "function") {
      triggerHitStop(0.05);
    }

  }


  // ========================================
  // レーザー回転
  // ========================================

  if (bossAttackState.phase === "fire") {

    const level = getBossAttackBerserkLevel();

    const rotationSpeed =
      BOSS_ROTATING_LASER.ROTATION_SPEED *
      (1 + level * 0.12);

    bossAttackState.laserAngle +=
      rotationSpeed *
      bossAttackState.laserRotationDirection *
      dt;


    // レーザーの当たり判定
    bossAttackState.laserHitTimer -= dt;

    const center = getBossAttackCenter();

    const x1 = center.x;
    const y1 = center.y;

    const x2 =
      x1 +
      Math.cos(bossAttackState.laserAngle) *
      BOSS_ROTATING_LASER.LENGTH;

    const y2 =
      y1 +
      Math.sin(bossAttackState.laserAngle) *
      BOSS_ROTATING_LASER.LENGTH;

    const playerCenterX =
      player.x + player.w / 2;

    const playerCenterY =
      player.y + player.h / 2;

    const distance = getPointToSegmentDistance(
      playerCenterX,
      playerCenterY,
      x1,
      y1,
      x2,
      y2
    );

    const overlaps =
      distance <
      BOSS_ROTATING_LASER.WIDTH / 2 +
      Math.max(player.w, player.h) / 2;

    if (
      overlaps &&
      bossAttackState.laserHitTimer <= 0
    ) {

      if (
        bossAttackDamage(
          BOSS_ROTATING_LASER.DAMAGE,
          -200
        )
      ) {

        bossAttackState.laserHitTimer =
          BOSS_ROTATING_LASER.HIT_INTERVAL;

      }

    }

  }


  // ========================================
  // 終了
  // ========================================

  if (
    bossAttackState.phase === "fire" &&
    bossAttackState.timer <= 0
  ) {

    bossAttackState.phase = "fade";

    bossAttackState.timer =
      BOSS_ROTATING_LASER.FADE_TIME;

  }


  if (
    bossAttackState.phase === "fade" &&
    bossAttackState.timer <= 0
  ) {

    finishBossAttack();

  }

}


// ========================================
// 描画
// ========================================

function drawBossRotatingLaser() {

  const phase = bossAttackState.phase;

  if (
    bossAttackState.type !== "laser" ||
    phase === "wait"
  ) {
    return;
  }

  const center = getBossAttackCenter();

  const angle = bossAttackState.laserAngle;

  const x1 = center.x;
  const y1 = center.y;

  const x2 =
    x1 +
    Math.cos(angle) *
    BOSS_ROTATING_LASER.LENGTH;

  const y2 =
    y1 +
    Math.sin(angle) *
    BOSS_ROTATING_LASER.LENGTH;


  ctx.save();


  // ========================================
  // 予兆
  // ========================================

  if (phase === "telegraph") {

    const progress =
      1 -
      bossAttackState.timer /
      BOSS_ROTATING_LASER.TELEGRAPH_TIME;

    const pulse =
      0.45 +
      Math.sin(performance.now() * 0.015) * 0.2;

    ctx.globalAlpha = pulse;

    ctx.strokeStyle = "#a5eaff";
    ctx.lineWidth = 3;

    ctx.setLineDash([12, 12]);

    ctx.beginPath();
    ctx.moveTo(x1, y1);
    ctx.lineTo(x2, y2);
    ctx.stroke();

    ctx.setLineDash([]);

    ctx.globalAlpha = 0.1 + progress * 0.15;

    ctx.strokeStyle = "#55cfff";
    ctx.lineWidth = 18;

    ctx.beginPath();
    ctx.moveTo(x1, y1);
    ctx.lineTo(x2, y2);
    ctx.stroke();

  }


  // ========================================
  // 発射
  // ========================================

  else if (phase === "fire") {

    const pulse =
      0.9 + Math.sin(performance.now() * 0.025) * 0.1;

    ctx.globalAlpha = pulse;

    ctx.strokeStyle = "#315fff";
    ctx.lineWidth = 38;

    ctx.shadowBlur = 38;
    ctx.shadowColor = "#387cff";

    ctx.beginPath();
    ctx.moveTo(x1, y1);
    ctx.lineTo(x2, y2);
    ctx.stroke();


    ctx.strokeStyle = "#55dfff";
    ctx.lineWidth = 19;

    ctx.shadowBlur = 28;
    ctx.shadowColor = "#67eaff";

    ctx.beginPath();
    ctx.moveTo(x1, y1);
    ctx.lineTo(x2, y2);
    ctx.stroke();


    ctx.strokeStyle = "#ffffff";
    ctx.lineWidth = 5;

    ctx.shadowBlur = 20;

    ctx.beginPath();
    ctx.moveTo(x1, y1);
    ctx.lineTo(x2, y2);
    ctx.stroke();

  }


  // ========================================
  // 残光
  // ========================================

  else if (phase === "fade") {

    const alpha =
      bossAttackState.timer /
      BOSS_ROTATING_LASER.FADE_TIME;

    ctx.globalAlpha = alpha * 0.45;

    ctx.strokeStyle = "#72dfff";
    ctx.lineWidth = 25;

    ctx.shadowBlur = 30;
    ctx.shadowColor = "#5eafff";

    ctx.beginPath();
    ctx.moveTo(x1, y1);
    ctx.lineTo(x2, y2);
    ctx.stroke();

  }

  ctx.restore();

}
