
// ========================================
// BOSS ATTACK SYSTEM
// TUKURARETAMONO
// ATTACK MANAGER
// ========================================


// ========================================
// 攻撃状態
// ========================================

let bossAttackState = {
  type: "none",
  phase: "wait",
  timer: 2.5,
  cooldown: 2.5,

  // 水平放電
  targetY: 180,
  hitPlayer: false,

  // 旋回レーザー
  laserAngle: 0,
  laserStartAngle: 0,
  laserRotationDirection: 1,
  laserHitTimer: 0,

  // 重力異常
  gravityHitPlayer: false,
  gravityPulse: 0
};


// ========================================
// 共通設定
// ========================================

const BOSS_ATTACK_COMMON = {

  MIN_COOLDOWN: 2.0,
  MAX_COOLDOWN: 3.5,

  DAMAGE: 1,

  BERSERK_COOLDOWN: [
    1.0,
    0.9,
    0.78,
    0.65,
    0.52
  ]

};


// ========================================
// ボス中心取得
// ========================================

function getBossAttackCenter() {

  if (!ancientBoss) {
    return { x: 0, y: 0 };
  }

  return {
    x: ancientBoss.x + ancientBoss.w / 2,
    y: ancientBoss.y + ancientBoss.h / 2
  };

}


// ========================================
// 暴走レベル取得
// ========================================

function getBossAttackBerserkLevel() {

  if (!ancientBoss) return 0;

  return Math.max(
    0,
    Math.min(4, ancientBoss.berserkLevel || 0)
  );

}


// ========================================
// 攻撃間隔取得
// ========================================

function getBossAttackCooldown() {

  const level = getBossAttackBerserkLevel();

  const multiplier =
    BOSS_ATTACK_COMMON.BERSERK_COOLDOWN[level];

  return (
    BOSS_ATTACK_COMMON.MIN_COOLDOWN +
    Math.random() *
    (
      BOSS_ATTACK_COMMON.MAX_COOLDOWN -
      BOSS_ATTACK_COMMON.MIN_COOLDOWN
    )
  ) * multiplier;

}


// ========================================
// プレイヤーへのダメージ
// ========================================

function bossAttackDamage(damage, knockbackY = -180) {

  if (
    !player ||
    player.hitTimer > 0
  ) {
    return false;
  }

  player.hp -= damage;

  player.hitTimer = HIT_TIME;

  player.vy = knockbackY;

  if (typeof triggerHitStop === "function") {
    triggerHitStop(0.08);
  }

  return true;

}


// ========================================
// 次の攻撃を選択
// ========================================

function chooseBossAttack() {

  const attacks = [
    "lightning",
    "laser",
    "gravity"
  ];

  const selected =
    attacks[Math.floor(Math.random() * attacks.length)];

  if (selected === "lightning") {
    startBossLightning();
  }

  else if (selected === "laser") {
    startBossRotatingLaser();
  }

  else {
    startBossGravity();
  }

}


// ========================================
// 攻撃終了
// ========================================

function finishBossAttack() {

  bossAttackState.type = "none";

  bossAttackState.phase = "wait";

  bossAttackState.timer = 0;

  bossAttackState.cooldown =
    getBossAttackCooldown();

  bossAttackState.hitPlayer = false;

  bossAttackState.laserHitTimer = 0;

  bossAttackState.gravityHitPlayer = false;

}


// ========================================
// プレイヤーとレーザーの距離
// ========================================

function getPointToSegmentDistance(
  px,
  py,
  x1,
  y1,
  x2,
  y2
) {

  const dx = x2 - x1;
  const dy = y2 - y1;

  const lengthSquared =
    dx * dx + dy * dy;

  if (lengthSquared === 0) {
    return Math.hypot(px - x1, py - y1);
  }

  let t = (
    (px - x1) * dx +
    (py - y1) * dy
  ) / lengthSquared;

  t = Math.max(0, Math.min(1, t));

  const nearestX = x1 + dx * t;
  const nearestY = y1 + dy * t;

  return Math.hypot(
    px - nearestX,
    py - nearestY
  );

}


// ========================================
// ボス攻撃全体の更新
// ========================================

function updateBossAttacks(dt) {

  if (
    typeof bossStageActive === "undefined" ||
    !bossStageActive ||
    !ancientBoss ||
    ancientBoss.alive === false
  ) {
    return;
  }

  if (
    typeof gameState !== "undefined" &&
    gameState !== "play"
  ) {
    return;
  }

  if (
    typeof bossIntroActive !== "undefined" &&
    bossIntroActive
  ) {
    return;
  }


  // 待機中
  if (bossAttackState.phase === "wait") {

    bossAttackState.cooldown -= dt;

    if (bossAttackState.cooldown <= 0) {
      chooseBossAttack();
    }

    return;

  }


  // 攻撃別更新
  if (bossAttackState.type === "lightning") {

    updateBossLightning(dt);

  }

  else if (bossAttackState.type === "laser") {

    updateBossRotatingLaser(dt);

  }

  else if (bossAttackState.type === "gravity") {

    updateBossGravity(dt);

  }

}


// ========================================
// 攻撃全体の描画
// ========================================

function drawBossAttacks() {

  if (
    typeof bossStageActive === "undefined" ||
    !bossStageActive
  ) {
    return;
  }

  drawBossLightning();
  drawBossRotatingLaser();
  drawBossGravity();

}


// ========================================
// 攻撃状態リセット
// ========================================

function resetBossAttacks() {

  bossAttackState.type = "none";

  bossAttackState.phase = "wait";

  bossAttackState.timer = 0;

  bossAttackState.cooldown = 2.5;

  bossAttackState.targetY = 180;

  bossAttackState.hitPlayer = false;

  bossAttackState.laserAngle = 0;

  bossAttackState.laserStartAngle = 0;

  bossAttackState.laserRotationDirection = 1;

  bossAttackState.laserHitTimer = 0;

  bossAttackState.gravityHitPlayer = false;

  bossAttackState.gravityPulse = 0;

}
