
// ========================================
// BOSS GRAVITY
// 重力異常
// ========================================


// ========================================
// 設定
// ========================================

const BOSS_GRAVITY = {

  TELEGRAPH_TIME: 1.5,
  PULL_TIME: 2.5,
  BURST_TIME: 0.4,
  FADE_TIME: 0.65,

  RANGE: 390,

  PULL_ACCELERATION: 1050,
  MAX_PULL_SPEED: 260,

  BURST_SPEED: 430,
  BURST_DAMAGE: 1,

  FIELD_RADIUS: 260

};


// ========================================
// 重力攻撃専用の移動・衝突処理
// ========================================

function movePlayerByGravity(moveX, moveY) {

  const blocks = blocksOf();

  // ------------------------------------
  // 横方向
  // ------------------------------------

  if (moveX !== 0) {

    const oldX = player.x;

    player.x += moveX;

    for (const b of blocks) {

      const overlapY =
        player.y + player.h > b.y &&
        player.y < b.y + b.h;

      if (!overlapY) continue;

      if (moveX > 0) {

        const crossed =
          oldX + player.w <= b.x &&
          player.x + player.w > b.x;

        if (crossed) {
          player.x = Math.min(
            player.x,
            b.x - player.w
          );
        }

      } else {

        const crossed =
          oldX >= b.x + b.w &&
          player.x < b.x + b.w;

        if (crossed) {
          player.x = Math.max(
            player.x,
            b.x + b.w
          );
        }

      }

    }

  }


  // ------------------------------------
  // 縦方向
  // ------------------------------------

  if (moveY !== 0) {

    const oldY = player.y;

    player.y += moveY;

    for (const b of blocks) {

      const overlapX =
        player.x + player.w > b.x &&
        player.x < b.x + b.w;

      if (!overlapX) continue;

      if (moveY > 0) {

        const crossed =
          oldY + player.h <= b.y &&
          player.y + player.h > b.y;

        if (crossed) {

          player.y = Math.min(
            player.y,
            b.y - player.h
          );

          player.isGrounded = true;
          player.jumpsLeft = MAX_JUMPS;

        }

      } else {

        const crossed =
          oldY >= b.y + b.h &&
          player.y < b.y + b.h;

        if (crossed) {

          player.y = Math.max(
            player.y,
            b.y + b.h
          );

        }

      }

    }

  }

}


// ========================================
// 攻撃開始
// ========================================

function startBossGravity() {

  bossAttackState.type = "gravity";
  bossAttackState.phase = "telegraph";

  bossAttackState.timer =
    BOSS_GRAVITY.TELEGRAPH_TIME;

  bossAttackState.gravityHitPlayer = false;
  bossAttackState.gravityPulse = 0;

}


// ========================================
// 更新
// ========================================

function updateBossGravity(dt) {

  bossAttackState.timer -= dt;

  const center = getBossAttackCenter();


  // ========================================
  // 予兆終了 → 吸引開始
  // ========================================

  if (
    bossAttackState.phase === "telegraph" &&
    bossAttackState.timer <= 0
  ) {

    bossAttackState.phase = "pull";

    bossAttackState.timer =
      BOSS_GRAVITY.PULL_TIME;

    bossAttackState.gravityHitPlayer = false;

  }


  // ========================================
  // 吸引
  // ========================================

  if (bossAttackState.phase === "pull") {

    const playerCenterX =
      player.x + player.w / 2;

    const playerCenterY =
      player.y + player.h / 2;

    const dx = center.x - playerCenterX;
    const dy = center.y - playerCenterY;

    const distance = Math.hypot(dx, dy);

    if (
      distance > 1 &&
      distance < BOSS_GRAVITY.RANGE
    ) {

      const nx = dx / distance;
      const ny = dy / distance;

      const strength =
        1 - distance / BOSS_GRAVITY.RANGE;

      const pullSpeed =
        BOSS_GRAVITY.MAX_PULL_SPEED *
        (0.25 + strength * 0.75);

      const moveX =
        nx * pullSpeed * dt;

      const moveY =
        ny * pullSpeed * dt;

      // 重力専用の衝突処理
      movePlayerByGravity(moveX, moveY);

    }

  }


  // ========================================
  // 吸引終了 → エネルギー放出
  // ========================================

  if (
    bossAttackState.phase === "pull" &&
    bossAttackState.timer <= 0
  ) {

    bossAttackState.phase = "burst";

    bossAttackState.timer =
      BOSS_GRAVITY.BURST_TIME;

    bossAttackState.gravityPulse = 1;

    if (typeof triggerHitStop === "function") {
      triggerHitStop(0.07);
    }

    const currentCenter = getBossAttackCenter();

    const currentPlayerX =
      player.x + player.w / 2;

    const currentPlayerY =
      player.y + player.h / 2;

    const burstDx =
      currentPlayerX - currentCenter.x;

    const burstDy =
      currentPlayerY - currentCenter.y;

    const burstDistance =
      Math.hypot(burstDx, burstDy);

    if (
      burstDistance < BOSS_GRAVITY.FIELD_RADIUS &&
      player.hitTimer <= 0
    ) {

      const nx = burstDistance > 1
        ? burstDx / burstDistance
        : 1;

      const ny = burstDistance > 1
        ? burstDy / burstDistance
        : 0;

      bossAttackDamage(
        BOSS_GRAVITY.BURST_DAMAGE,
        0
      );

      // 外側へ吹き飛ばす
      const knockbackX = nx * 38;
      const knockbackY = ny * 38;

      movePlayerByGravity(
        knockbackX,
        knockbackY
      );

      player.vy +=
        ny * BOSS_GRAVITY.BURST_SPEED;

      bossAttackState.gravityHitPlayer = true;

    }

  }


  // ========================================
  // 放出演出
  // ========================================

  if (bossAttackState.phase === "burst") {

    bossAttackState.gravityPulse = Math.max(
      0,
      bossAttackState.timer /
      BOSS_GRAVITY.BURST_TIME
    );

  }


  // ========================================
  // 終了
  // ========================================

  if (
    bossAttackState.phase === "burst" &&
    bossAttackState.timer <= 0
  ) {

    bossAttackState.phase = "fade";

    bossAttackState.timer =
      BOSS_GRAVITY.FADE_TIME;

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

function drawBossGravity() {

  if (
    bossAttackState.type !== "gravity" ||
    bossAttackState.phase === "wait"
  ) {
    return;
  }

  const center = getBossAttackCenter();

  const x = center.x;
  const y = center.y;

  const phase = bossAttackState.phase;

  const time = performance.now() * 0.001;

  let radius = BOSS_GRAVITY.FIELD_RADIUS;
  let alpha = 1;


  // ========================================
  // 予兆
  // ========================================

  if (phase === "telegraph") {

    const progress =
      1 -
      bossAttackState.timer /
      BOSS_GRAVITY.TELEGRAPH_TIME;

    radius *= 0.55 + progress * 0.45;

    alpha =
      0.4 + Math.sin(time * 9) * 0.15;

  }


  // ========================================
  // 吸引
  // ========================================

  else if (phase === "pull") {

    const pulse =
      1 + Math.sin(time * 8) * 0.04;

    radius *= pulse;

    alpha = 0.8;

  }


  // ========================================
  // 放出
  // ========================================

  else if (phase === "burst") {

    const progress =
      1 -
      bossAttackState.timer /
      BOSS_GRAVITY.BURST_TIME;

    radius *=
      0.5 + progress * 1.5;

    alpha =
      1 - progress * 0.45;

  }


  // ========================================
  // 消滅
  // ========================================

  else if (phase === "fade") {

    alpha =
      bossAttackState.timer /
      BOSS_GRAVITY.FADE_TIME;

  }


  ctx.save();

  ctx.globalAlpha = alpha;

  // 外側の魔法陣
  ctx.strokeStyle = "#8b72ff";
  ctx.lineWidth = 4;

  ctx.shadowBlur = 25;
  ctx.shadowColor = "#765cff";

  ctx.beginPath();

  ctx.arc(
    x,
    y,
    radius,
    0,
    Math.PI * 2
  );

  ctx.stroke();


  // 内側の円
  ctx.strokeStyle = "#65dcff";
  ctx.lineWidth = 2;

  ctx.beginPath();

  ctx.arc(
    x,
    y,
    radius * 0.72,
    0,
    Math.PI * 2
  );

  ctx.stroke();


  // 回転する魔法陣の模様
  ctx.save();

  ctx.translate(x, y);
  ctx.rotate(time * 1.5);

  for (let i = 0; i < 12; i++) {

    const angle =
      Math.PI * 2 * i / 12;

    const inner = radius * 0.72;
    const outer = radius;

    ctx.beginPath();

    ctx.moveTo(
      Math.cos(angle) * inner,
      Math.sin(angle) * inner
    );

    ctx.lineTo(
      Math.cos(angle) * outer,
      Math.sin(angle) * outer
    );

    ctx.stroke();

  }

  ctx.restore();


  // 中心のエネルギー
  const coreRadius =
    phase === "burst"
      ? 45 + Math.sin(time * 20) * 12
      : 25 + Math.sin(time * 8) * 7;

  const gradient = ctx.createRadialGradient(
    x, y, 0,
    x, y, coreRadius * 2
  );

  gradient.addColorStop(0, "rgba(255,255,255,0.95)");
  gradient.addColorStop(0.35, "rgba(100,210,255,0.6)");
  gradient.addColorStop(1, "rgba(110,70,255,0)");

  ctx.fillStyle = gradient;

  ctx.beginPath();

  ctx.arc(
    x,
    y,
    coreRadius * 2,
    0,
    Math.PI * 2
  );

  ctx.fill();

  ctx.restore();

}
