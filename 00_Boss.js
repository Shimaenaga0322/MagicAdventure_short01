// ========================================
// BOSS SYSTEM
// TUKURARETAMONO
// ========================================

let ancientBoss = null;

let barrierBreakTimer = 0;
let barrierBreakStarted = false;
let barrierParticles = [];

const BARRIER_BREAK_DURATION = 1.4;


// ========================================
// 撃破演出
// ========================================

const BOSS_DEFEAT_DURATION = 5.2;
let bossDefeatActive = false;
let bossDefeatTimer = 0;
let bossDefeatParticles = [];
let bossDefeatBurstCreated = false;


// ========================================
// 巡航設定
// ========================================

const BOSS_MOVE_MIN_X = 190;
const BOSS_MOVE_MAX_X = 450;

const BOSS_MOVE_MIN_Y = 145;
const BOSS_MOVE_MAX_Y = 225;

const BOSS_MOVE_SPEED_X = 65;
const BOSS_MOVE_SPEED_Y = 42;

const BOSS_RETURN_SPEED_X = 280;
const BOSS_RETURN_SPEED_Y = 100;

const BOSS_MOVE_ACCELERATION = 0.55;
const BOSS_MOVE_DAMPING = 1.0;

const BOSS_MOVE_WAIT_MIN = 2.5;
const BOSS_MOVE_WAIT_MAX = 5.0;

const BOSS_SCREEN_ESCAPE_MARGIN = 110;
const BOSS_SCREEN_RETURN_DELAY = 2.5;

const BOSS_PLAYER_DISTANCE_LIMIT = 560;
const BOSS_FOLLOW_CHECK_INTERVAL = 1.2;


// ========================================
// 暴走設定
// ========================================

// 残り装置数に応じた移動速度倍率
const BOSS_BERSERK_SPEED = [
  1.0,
  1.18,
  1.42,
  1.7,
  1.95
];

// 待機時間倍率
const BOSS_BERSERK_WAIT = [
  1.0,
  0.8,
  0.58,
  0.38,
  0.22
];

// 移動先を強制変更する間隔
const BOSS_BERSERK_RETARGET = [
  999,
  999,
  1.8,
  1.25,
  0.85
];

// 加速倍率
const BOSS_BERSERK_ACCEL = [
  1.0,
  1.15,
  1.35,
  1.65,
  1.9
];

// 破壊時の揺れ時間
const BOSS_BERSERK_SHAKE_DURATION = 0.55;


// ========================================
// ボス装置残数取得
// ========================================

function getBossDeviceCount() {

  if (typeof getRemainingDevices === "function") {
    return getRemainingDevices();
  }

  return 4;

}


// ========================================
// 暴走レベル取得
// ========================================

function getBossBerserkLevel(deviceCount) {

  return Math.max(
    0,
    Math.min(4, 4 - deviceCount)
  );

}


// ========================================
// ボス初期化
// ========================================

function initializeBoss() {

  const initialDeviceCount = getBossDeviceCount();

  ancientBoss = {

    x: 1200,
    y: 100,

    w: 260,
    h: 260,

    targetX: 1200,
    targetY: 230,

    moveVelocityX: 0,
    moveVelocityY: 0,

    movePauseTimer: 0,
    movePaused: true,

    moveSpeedScale: 0.8,

    patrolInitialized: false,

    outsideViewTimer: 0,
    returningToView: false,

    followCheckTimer: 0,

    active: true,
    coreGlow: 0,
    floatTime: 0,

    devices: [],

    armorRotation: 0,
    ringRotation: 0,
    outerArmorRotation: 0,

    // 暴走管理
    berserkLevel: getBossBerserkLevel(initialDeviceCount),
    observedDeviceCount: initialDeviceCount,

    berserkRetargetTimer: 1.0,

    // 破壊時の衝撃演出
    berserkShakeTimer: 0,
    berserkShakePower: 0,

    shakeOffsetX: 0,
    shakeOffsetY: 0,

    berserkGlow: 0,

    // 撃破演出用
    defeatRotation: 0,
    defeatFallVelocity: 0,
    defeatStarted: false

  };


  // ========================================
  // 補助装置9個
  // ========================================

  for (let i = 0; i < 9; i++) {

    ancientBoss.devices.push({

      angle: (Math.PI * 2 / 9) * i,

      radius: 190 + (i % 3) * 25,

      speed: (i % 2 === 0 ? 1 : -1) *
        (0.25 + Math.random() * 0.2),

      rotation: Math.random() * Math.PI * 2,

      rotationSpeed: (Math.random() < 0.5 ? 1 : -1) *
        (0.3 + Math.random() * 0.5),

      size: 65 + Math.random() * 20,

      floatPhase: Math.random() * Math.PI * 2

    });

  }


  barrierBreakTimer = 0;
  barrierBreakStarted = false;
  barrierParticles = [];

  bossDefeatActive = false;
  bossDefeatTimer = 0;
  bossDefeatParticles = [];
  bossDefeatBurstCreated = false;

}


// ========================================
// 次の移動先を決める
// ========================================

function chooseBossMoveTarget(forceReturn = false) {

  if (!ancientBoss) return;

  const viewWidth =
    typeof VIEW_W !== "undefined" ? VIEW_W : 640;

  const currentCameraX =
    typeof camera !== "undefined" ? camera.x : 0;

  const level = ancientBoss.berserkLevel || 0;


  // ========================================
  // 基本はランダムな巡航先
  // ========================================

  let targetScreenX =
    BOSS_MOVE_MIN_X +
    Math.random() * (BOSS_MOVE_MAX_X - BOSS_MOVE_MIN_X);

  let targetScreenY =
    BOSS_MOVE_MIN_Y +
    Math.random() * (BOSS_MOVE_MAX_Y - BOSS_MOVE_MIN_Y);


  // 暴走時は移動範囲を少し広げる
  if (level >= 2) {

    const spread = (level - 1) * 18;

    targetScreenX +=
      (Math.random() - 0.5) * spread;

    targetScreenY +=
      (Math.random() - 0.5) * spread;

  }


  // ========================================
  // プレイヤーとの距離を確認
  // ========================================

  if (
    typeof player !== "undefined" &&
    player
  ) {

    const bossCenterX =
      ancientBoss.x + ancientBoss.w / 2;

    const bossCenterY =
      ancientBoss.y + ancientBoss.h / 2;

    const playerCenterX =
      player.x + player.w / 2;

    const playerCenterY =
      player.y + player.h / 2;

    const distance = Math.hypot(
      playerCenterX - bossCenterX,
      playerCenterY - bossCenterY
    );


    if (
      distance > BOSS_PLAYER_DISTANCE_LIMIT ||
      forceReturn
    ) {

      const playerScreenX =
        playerCenterX - currentCameraX;

      const direction =
        playerCenterX < bossCenterX ? 1 : -1;

      const desiredScreenX =
        playerScreenX + direction * 150;

      targetScreenX = Math.max(
        BOSS_MOVE_MIN_X,
        Math.min(BOSS_MOVE_MAX_X, desiredScreenX)
      );

      targetScreenY = Math.max(
        BOSS_MOVE_MIN_Y,
        Math.min(
          BOSS_MOVE_MAX_Y,
          playerCenterY - 40
        )
      );

    }

  }


  // ========================================
  // 画面内に収める
  // ========================================

  targetScreenX = Math.max(
    BOSS_MOVE_MIN_X,
    Math.min(BOSS_MOVE_MAX_X, targetScreenX)
  );

  targetScreenY = Math.max(
    BOSS_MOVE_MIN_Y,
    Math.min(BOSS_MOVE_MAX_Y, targetScreenY)
  );


  // ========================================
  // ワールド座標に変換
  // ========================================

  ancientBoss.targetX =
    currentCameraX +
    targetScreenX -
    ancientBoss.w / 2;

  ancientBoss.targetY =
    targetScreenY -
    ancientBoss.h / 2;


  // 移動ごとに速度を少し変える
  ancientBoss.moveSpeedScale =
    0.55 + Math.random() * 0.45;

}


// ========================================
// 装置破壊による暴走状態更新
// ========================================

function updateBossBerserkState() {

  if (!ancientBoss) return;

  const deviceCount = getBossDeviceCount();

  const newLevel = getBossBerserkLevel(deviceCount);


  // ========================================
  // 装置が壊れた瞬間
  // ========================================

  if (deviceCount < ancientBoss.observedDeviceCount) {

    const destroyedCount =
      ancientBoss.observedDeviceCount - deviceCount;

    ancientBoss.berserkShakeTimer =
      BOSS_BERSERK_SHAKE_DURATION;

    ancientBoss.berserkShakePower =
      5 + newLevel * 4 + destroyedCount * 2;

    ancientBoss.berserkGlow = 1;

    // 速度を一瞬だけ乱す
    ancientBoss.moveVelocityX +=
      (Math.random() - 0.5) * (100 + newLevel * 35);

    ancientBoss.moveVelocityY +=
      (Math.random() - 0.5) * (80 + newLevel * 30);


    // 新しい暴走レベルへ移行
    ancientBoss.berserkLevel = newLevel;

    // 次の移動先を即座に変更
    chooseBossMoveTarget();

    ancientBoss.movePaused = false;

    ancientBoss.movePauseTimer = 0;

    // 暴走移動のタイマーをリセット
    ancientBoss.berserkRetargetTimer =
      0.4 + Math.random() * 0.4;

  }


  ancientBoss.observedDeviceCount = deviceCount;

}


// ========================================
// ボス巡航更新
// ========================================

function updateBossPatrol(dt) {

  if (!ancientBoss) return;

  if (
    bossIntroActive ||
    (typeof gameState !== "undefined" && gameState !== "play")
  ) {
    return;
  }


  const level = ancientBoss.berserkLevel || 0;

  const speedMultiplier =
    BOSS_BERSERK_SPEED[level];

  const waitMultiplier =
    BOSS_BERSERK_WAIT[level];

  const accelerationMultiplier =
    BOSS_BERSERK_ACCEL[level];


  // ========================================
  // 初回初期化
  // ========================================

  if (!ancientBoss.patrolInitialized) {

    ancientBoss.targetX = ancientBoss.x;
    ancientBoss.targetY = ancientBoss.y;

    ancientBoss.moveVelocityX = 0;
    ancientBoss.moveVelocityY = 0;

    ancientBoss.movePauseTimer =
      (1.5 + Math.random() * 1.5) * waitMultiplier;

    ancientBoss.movePaused = true;

    ancientBoss.outsideViewTimer = 0;
    ancientBoss.returningToView = false;

    ancientBoss.followCheckTimer =
      BOSS_FOLLOW_CHECK_INTERVAL;

    ancientBoss.berserkRetargetTimer =
      1.0 + Math.random();

    ancientBoss.patrolInitialized = true;

    return;

  }


  // ========================================
  // 暴走時の不規則な移動
  // ========================================

  if (level >= 2 && !ancientBoss.returningToView) {

    ancientBoss.berserkRetargetTimer -= dt;

    if (ancientBoss.berserkRetargetTimer <= 0) {

      const interval =
        BOSS_BERSERK_RETARGET[level];

      ancientBoss.berserkRetargetTimer =
        interval * (0.75 + Math.random() * 0.5);

      // 目標地点を突然変更
      chooseBossMoveTarget();

      ancientBoss.movePaused = false;

      ancientBoss.movePauseTimer = 0;

    }

  }


  // ========================================
  // 画面外判定
  // ========================================

  const viewWidth =
    typeof VIEW_W !== "undefined" ? VIEW_W : 640;

  const currentCameraX =
    typeof camera !== "undefined" ? camera.x : 0;

  const bossCenterX =
    ancientBoss.x + ancientBoss.w / 2;

  const bossScreenX =
    bossCenterX - currentCameraX;

  const isOutsideView =
    bossScreenX < BOSS_SCREEN_ESCAPE_MARGIN ||
    bossScreenX > viewWidth - BOSS_SCREEN_ESCAPE_MARGIN;


  // ========================================
  // 画面外にいる時間を計測
  // ========================================

  if (isOutsideView) {

    ancientBoss.outsideViewTimer += dt;

  } else {

    ancientBoss.outsideViewTimer = 0;

    if (ancientBoss.returningToView) {

      ancientBoss.returningToView = false;

      ancientBoss.movePaused = false;

    }

  }


  // ========================================
  // 長時間画面外なら復帰開始
  // ========================================

  if (
    ancientBoss.outsideViewTimer >= BOSS_SCREEN_RETURN_DELAY &&
    !ancientBoss.returningToView
  ) {

    ancientBoss.returningToView = true;

    ancientBoss.movePaused = false;

    chooseBossMoveTarget(true);

  }


  // ========================================
  // プレイヤーとの距離を定期確認
  // ========================================

  ancientBoss.followCheckTimer -= dt;

  if (
    ancientBoss.followCheckTimer <= 0 &&
    !ancientBoss.returningToView &&
    typeof player !== "undefined" &&
    player
  ) {

    ancientBoss.followCheckTimer =
      BOSS_FOLLOW_CHECK_INTERVAL;

    const bossCenterX =
      ancientBoss.x + ancientBoss.w / 2;

    const bossCenterY =
      ancientBoss.y + ancientBoss.h / 2;

    const playerCenterX =
      player.x + player.w / 2;

    const playerCenterY =
      player.y + player.h / 2;

    const distance = Math.hypot(
      playerCenterX - bossCenterX,
      playerCenterY - bossCenterY
    );

    if (distance > BOSS_PLAYER_DISTANCE_LIMIT) {

      chooseBossMoveTarget(true);

      ancientBoss.movePaused = false;

    }

  }


  // ========================================
  // 移動先での待機
  // ========================================

  if (ancientBoss.movePaused) {

    ancientBoss.movePauseTimer -= dt;

    const damping = Math.max(0, 1 - dt * 2);

    ancientBoss.moveVelocityX *= damping;
    ancientBoss.moveVelocityY *= damping;


    if (ancientBoss.movePauseTimer <= 0) {

      chooseBossMoveTarget();

      ancientBoss.movePaused = false;

    }

  }


  // ========================================
  // 目標地点への移動
  // ========================================

  else {

    const dx =
      ancientBoss.targetX - ancientBoss.x;

    const dy =
      ancientBoss.targetY - ancientBoss.y;

    const distance = Math.hypot(dx, dy);


    // ========================================
    // 目標地点に到着
    // ========================================

    if (
      distance < 14 &&
      Math.abs(ancientBoss.moveVelocityX) < 12 &&
      Math.abs(ancientBoss.moveVelocityY) < 12
    ) {

      ancientBoss.moveVelocityX = 0;
      ancientBoss.moveVelocityY = 0;

      ancientBoss.movePaused = true;

      const randomWait =
        BOSS_MOVE_WAIT_MIN +
        Math.random() *
        (BOSS_MOVE_WAIT_MAX - BOSS_MOVE_WAIT_MIN);

      ancientBoss.movePauseTimer =
        randomWait * waitMultiplier;

    }


    // ========================================
    // 移動中
    // ========================================

    else {

      const speedX = ancientBoss.returningToView
        ? BOSS_RETURN_SPEED_X
        : BOSS_MOVE_SPEED_X * speedMultiplier;

      const speedY = ancientBoss.returningToView
        ? BOSS_RETURN_SPEED_Y
        : BOSS_MOVE_SPEED_Y * speedMultiplier;


      let desiredVX =
        dx *
        BOSS_MOVE_ACCELERATION *
        accelerationMultiplier *
        ancientBoss.moveSpeedScale;

      let desiredVY =
        dy *
        BOSS_MOVE_ACCELERATION *
        accelerationMultiplier *
        ancientBoss.moveSpeedScale;


      desiredVX = Math.max(
        -speedX,
        Math.min(speedX, desiredVX)
      );

      desiredVY = Math.max(
        -speedY,
        Math.min(speedY, desiredVY)
      );


      const response = Math.min(
        1,
        dt * (
          ancientBoss.returningToView
            ? 1.8
            : BOSS_MOVE_DAMPING * accelerationMultiplier
        )
      );

      ancientBoss.moveVelocityX +=
        (desiredVX - ancientBoss.moveVelocityX) *
        response;

      ancientBoss.moveVelocityY +=
        (desiredVY - ancientBoss.moveVelocityY) *
        response;

    }

  }


  // ========================================
  // ワールド座標を直接更新
  // ========================================

  ancientBoss.x +=
    ancientBoss.moveVelocityX * dt;

  ancientBoss.y +=
    ancientBoss.moveVelocityY * dt;

}


// ========================================
// バリア崩壊開始
// ========================================

function startBarrierBreak() {

  if (barrierBreakStarted) return;

  barrierBreakStarted = true;
  barrierBreakTimer = BARRIER_BREAK_DURATION;

  const centerX = ancientBoss.x + ancientBoss.w / 2;
  const centerY = ancientBoss.y + ancientBoss.h / 2;

  for (let i = 0; i < 40; i++) {

    const angle = Math.random() * Math.PI * 2;
    const speed = 100 + Math.random() * 260;

    barrierParticles.push({

      x: centerX,
      y: centerY,

      vx: Math.cos(angle) * speed,
      vy: Math.sin(angle) * speed,

      size: 3 + Math.random() * 7,
      life: 0.7 + Math.random() * 0.7,
      maxLife: 1.4,

      color: Math.random() < 0.5
        ? "#a88cff"
        : "#65eaff"

    });

  }

}


// ========================================
// ボス更新
// ========================================

function updateBossVisual(dt) {

  if (!bossStageActive || !ancientBoss) return;


  // ========================================
  // 暴走状態更新
  // ========================================

  updateBossBerserkState();



  // ========================================
  // 本体の巡航
  // ========================================

  updateBossPatrol(dt);


  // ========================================
  // 破壊時の揺れ更新
  // ========================================

  if (ancientBoss.berserkShakeTimer > 0) {

    ancientBoss.berserkShakeTimer -= dt;

    const progress = Math.max(
      0,
      ancientBoss.berserkShakeTimer /
      BOSS_BERSERK_SHAKE_DURATION
    );

    const power =
      ancientBoss.berserkShakePower * progress;

    ancientBoss.shakeOffsetX =
      (Math.random() - 0.5) * power;

    ancientBoss.shakeOffsetY =
      (Math.random() - 0.5) * power;

  } else {

    ancientBoss.shakeOffsetX = 0;
    ancientBoss.shakeOffsetY = 0;

  }


  // ========================================
  // 暴走発光
  // ========================================

  ancientBoss.berserkGlow = Math.max(
    0,
    ancientBoss.berserkGlow - dt * 1.8
  );


  // ========================================
  // 基本アニメーション
  // ========================================

  const level = ancientBoss.berserkLevel || 0;

  const animationSpeed = 1 + level * 0.18;

  ancientBoss.floatTime += dt * 1.5 * animationSpeed;

  ancientBoss.armorRotation +=
    dt * (0.12 + level * 0.025);

  ancientBoss.ringRotation -=
    dt * (0.18 + level * 0.04);

  ancientBoss.outerArmorRotation +=
    dt * (0.07 + level * 0.025);


  // ========================================
  // 補助装置のアニメーション
  // ========================================

  for (const device of ancientBoss.devices) {

    const deviceSpeed =
      1 + level * 0.12;

    device.angle +=
      device.speed * dt * deviceSpeed;

    device.rotation +=
      device.rotationSpeed * dt * deviceSpeed;

    device.floatPhase +=
      dt * (1.8 + level * 0.25);

  }


  // ========================================
  // バリア解除を検知
  // ========================================

  if (!bossBarrierActive && !barrierBreakStarted) {

    startBarrierBreak();

  }


  // ========================================
  // コアの発光
  // ========================================

  if (barrierBreakStarted) {

    ancientBoss.coreGlow =
      Math.min(1, ancientBoss.coreGlow + dt * 1.5);

  } else {

    const normalGlow =
      0.5 + Math.sin(ancientBoss.floatTime * 2) * 0.2;

    const berserkGlow =
      level * 0.08 + ancientBoss.berserkGlow * 0.35;

    ancientBoss.coreGlow = Math.min(
      1,
      normalGlow + berserkGlow
    );

  }


  // ========================================
  // バリア崩壊タイマー
  // ========================================

  if (barrierBreakTimer > 0) {

    barrierBreakTimer -= dt;

  }


  // ========================================
  // 破片更新
  // ========================================

  for (const particle of barrierParticles) {

    particle.x += particle.vx * dt;
    particle.y += particle.vy * dt;

    particle.vx *= 0.97;
    particle.vy *= 0.97;

    particle.life -= dt;

  }

  barrierParticles =
    barrierParticles.filter(p => p.life > 0);

}


// ========================================
// 撃破演出開始
// ========================================

function startBossDefeat() {

  if (!ancientBoss || bossDefeatActive) return;

  bossDefeatActive = true;
  bossDefeatTimer = 0;
  bossDefeatParticles = [];
  bossDefeatBurstCreated = false;

  ancientBoss.defeatStarted = true;
  ancientBoss.defeatRotation = 0;
  ancientBoss.defeatFallVelocity = 0;

  // 通常巡航を完全に停止
  ancientBoss.moveVelocityX = 0;
  ancientBoss.moveVelocityY = 0;
  ancientBoss.movePaused = true;
  ancientBoss.movePauseTimer = 999;

  // バリアは撃破演出中に再形成しない
  bossBarrierActive = false;

    // 攻撃を強制停止
  if (typeof cancelBossAttack === "function") {
    cancelBossAttack();
  }

  // 撃破演出専用の状態へ移行
  gameState = "bossDefeat";
}


// ========================================
// 撃破演出更新
// ========================================

function updateBossDefeat(dt) {

  if (!bossDefeatActive || !ancientBoss) return;

  bossDefeatTimer += dt;

  const t = bossDefeatTimer;
  const progress = Math.min(1, t / BOSS_DEFEAT_DURATION);

  // ① コアが不規則に明滅し、機体が震え始める
  if (t < 1.25) {

    const pulse = 0.5 + Math.sin(t * 24) * 0.5;
    ancientBoss.coreGlow = 0.45 + pulse * 0.55;

    ancientBoss.shakeOffsetX = (Math.random() - 0.5) * (2 + t * 10);
    ancientBoss.shakeOffsetY = (Math.random() - 0.5) * (2 + t * 10);

    ancientBoss.ringRotation -= dt * (0.8 + t * 1.8);
    ancientBoss.armorRotation += dt * (0.7 + t * 1.5);

  }

  // ② 補助装置が軌道を失い、外側へ散開
  if (t >= 1.0) {

    const scatterPower = Math.min(1, (t - 1.0) / 1.6);

    for (const device of ancientBoss.devices) {

      device.angle += device.speed * dt * (2.5 + scatterPower * 5);
      device.radius += dt * (18 + scatterPower * 95);
      device.rotation += device.rotationSpeed * dt * 5;

    }

    ancientBoss.outerArmorRotation += dt * (0.9 + scatterPower * 1.8);
    ancientBoss.ringRotation -= dt * (1.4 + scatterPower * 2.2);

  }

  // ③ 巨体が傾きながらゆっくり落下
  if (t >= 2.0) {

    const fallProgress = Math.min(1, (t - 2.0) / 2.8);

    ancientBoss.defeatRotation =
      Math.sin(fallProgress * Math.PI * 0.7) * 0.22 +
      fallProgress * 0.42;

    ancientBoss.defeatFallVelocity += dt * 34;
    ancientBoss.y += ancientBoss.defeatFallVelocity * dt;

    ancientBoss.shakeOffsetX = (Math.random() - 0.5) * (8 + fallProgress * 12);
    ancientBoss.shakeOffsetY = (Math.random() - 0.5) * (8 + fallProgress * 12);

  }

  // コアの最終過負荷
  if (t >= 3.2) {

    const pulse = 0.5 + Math.sin(t * 34) * 0.5;
    ancientBoss.coreGlow = 0.35 + pulse * 0.65;

  }

  // ④ 最後のエネルギー放出
  if (t >= 3.75 && !bossDefeatBurstCreated) {

    bossDefeatBurstCreated = true;

    const centerX = ancientBoss.x + ancientBoss.w / 2;
    const centerY = ancientBoss.y + ancientBoss.h / 2;

    for (let i = 0; i < 72; i++) {

      const angle = Math.PI * 2 * i / 72 + (Math.random() - 0.5) * 0.12;
      const speed = 90 + Math.random() * 300;

      bossDefeatParticles.push({
        x: centerX,
        y: centerY,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed,
        size: 2 + Math.random() * 6,
        life: 1.1 + Math.random() * 0.8,
        maxLife: 1.9,
        color: Math.random() < 0.5 ? "#b9f7ff" : "#8b78ff"
      });

    }

  }

  // 撃破粒子
  for (const particle of bossDefeatParticles) {

    particle.x += particle.vx * dt;
    particle.y += particle.vy * dt;
    particle.vx *= 0.985;
    particle.vy *= 0.985;
    particle.life -= dt;

  }

  bossDefeatParticles = bossDefeatParticles.filter(p => p.life > 0);

  // 終盤はコアと機体の光が消えていく
  if (t >= 4.45) {

    const fade = Math.max(0, 1 - (t - 4.45) / 0.75);
    ancientBoss.coreGlow = fade;
    ancientBoss.shakeOffsetX *= 0.9;
    ancientBoss.shakeOffsetY *= 0.9;

  }

  // 演出終了後にクリア画面へ
  if (t >= BOSS_DEFEAT_DURATION) {

    ancientBoss.coreGlow = 0;
    ancientBoss.shakeOffsetX = 0;
    ancientBoss.shakeOffsetY = 0;

    clearTimer = CLEAR_WAIT_TIME;
    gameState = "stageclear";

  }

}


// ========================================
// 撃破粒子描画
// ========================================

function drawBossDefeatParticles() {

  for (const particle of bossDefeatParticles) {

    const alpha = Math.max(0, particle.life / particle.maxLife);

    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.globalCompositeOperation = "lighter";
    ctx.fillStyle = particle.color;
    ctx.shadowBlur = 16;
    ctx.shadowColor = particle.color;

    ctx.beginPath();
    ctx.arc(
      particle.x,
      particle.y,
      particle.size * alpha,
      0,
      Math.PI * 2
    );
    ctx.fill();
    ctx.restore();

  }

}


// ========================================
// バリア破片描画
// ========================================

function drawBarrierParticles() {

  for (const particle of barrierParticles) {

    const alpha = Math.max(
      0,
      particle.life / particle.maxLife
    );

    ctx.save();

    ctx.globalAlpha = alpha;
        ctx.fillStyle = particle.color;
    ctx.shadowBlur = 15;
    ctx.shadowColor = particle.color;

    ctx.beginPath();

    ctx.arc(
      particle.x,
      particle.y,
      particle.size * alpha,
      0,
      Math.PI * 2
    );

    ctx.fill();

    ctx.restore();

  }

}


// ========================================
// バリア描画
// ========================================

function drawBossBarrier(x, y) {

  if (bossBarrierActive) {

    ctx.save();

    ctx.strokeStyle = "rgba(120, 100, 255, 0.8)";
    ctx.lineWidth = 5;

    ctx.shadowBlur = 25;
    ctx.shadowColor = "#8060ff";

    ctx.beginPath();

    ctx.ellipse(
      x,
      y,
      ancientBoss.w * 0.7,
      ancientBoss.h * 0.7,
      0,
      0,
      Math.PI * 2
    );

    ctx.stroke();

    ctx.restore();

  }

  else if (barrierBreakTimer > 0) {

    const progress =
      1 - barrierBreakTimer / BARRIER_BREAK_DURATION;

    const alpha = Math.max(0, 1 - progress);

    ctx.save();

    ctx.globalAlpha = alpha;

    ctx.strokeStyle = "#a88cff";
    ctx.lineWidth = 7 * (1 - progress) + 1;

    ctx.shadowBlur = 35;
    ctx.shadowColor = "#8060ff";

    ctx.beginPath();

    ctx.ellipse(
      x,
      y,
      ancientBoss.w * (0.7 + progress * 0.3),
      ancientBoss.h * (0.7 + progress * 0.3),
      0,
      0,
      Math.PI * 2
    );

    ctx.stroke();

    ctx.restore();

  }

}


// ========================================
// イントロ用パーツ進行度
// ========================================

function getBossPartProgress(progress, start, end) {

  if (!bossIntroActive) return 1;

  const p = (progress - start) / (end - start);

  return introEase(p);

}


// ========================================
// イントロ用パーツ描画
// ========================================

function drawBossIntroPart(centerX, centerY, progress, drawFunction) {

  if (progress <= 0) return;

  ctx.save();

  ctx.globalAlpha *= progress;

  const scale = 0.65 + progress * 0.35;

  ctx.translate(centerX, centerY);
  ctx.scale(scale, scale);
  ctx.translate(-centerX, -centerY);

  drawFunction();

  ctx.restore();

}


// ========================================
// 補助装置描画
// ========================================

function drawAncientBossDevices(centerX, centerY, introProgress = 1) {

  for (let i = 0; i < ancientBoss.devices.length; i++) {

    const device = ancientBoss.devices[i];

    const start = 0.25 + i * 0.035;
    const end = start + 0.38;

    const progress = getBossPartProgress(
      introProgress,
      start,
      end
    );

    if (progress <= 0) continue;

    const floatOffset =
      Math.sin(device.floatPhase) * 8;

    const targetX =
      centerX +
      Math.cos(device.angle) * device.radius;

    const targetY =
      centerY +
      Math.sin(device.angle) * device.radius * 0.75 +
      floatOffset;

    const x = centerX +
      (targetX - centerX) *
      (1 + (1 - progress) * 0.45);

    const y = centerY +
      (targetY - centerY) *
      (1 + (1 - progress) * 0.45);

    const alpha = (0.85 +
      Math.sin(device.floatPhase * 0.7) * 0.15) *
      progress;

    const size = device.size *
      (0.65 + progress * 0.35);

    drawBossDevice(
      i,
      x,
      y,
      size,
      device.rotation,
      alpha
    );

  }

}


// ========================================
// 外側装甲描画
// ========================================

function drawAncientBossOuterArmor(centerX, centerY) {

  const image = BOSS_ASSETS.outerArmor;

  if (!image.complete || image.naturalWidth === 0) {
    return;
  }

  ctx.save();

  ctx.translate(centerX, centerY);

  ctx.rotate(ancientBoss.outerArmorRotation);

  ctx.globalAlpha = 0.95;

  ctx.shadowBlur = 22;
  ctx.shadowColor = "#729cff";

  const size = 520;

  ctx.drawImage(
    image,
    -size / 2,
    -size / 2,
    size,
    size
  );

  ctx.restore();

}


// ========================================
// リング描画
// ========================================

function drawAncientBossRing(centerX, centerY) {

  const image = BOSS_ASSETS.ring;

  if (!image.complete || image.naturalWidth === 0) {
    return;
  }

  ctx.save();

  ctx.translate(centerX, centerY);

  ctx.rotate(-ancientBoss.ringRotation);

  ctx.globalAlpha = 0.95;

  ctx.shadowBlur = 20;
  ctx.shadowColor = "#8a75ff";

  const size = 390;

  ctx.drawImage(
    image,
    -size / 2,
    -size / 2,
    size,
    size
  );

  ctx.restore();

}


// ========================================
// 内側装甲描画
// ========================================

function drawAncientBossInnerArmor(centerX, centerY) {

  const image = BOSS_ASSETS.innerArmor;

  if (!image.complete || image.naturalWidth === 0) {
    return;
  }

  ctx.save();

  ctx.translate(centerX, centerY);

  ctx.rotate(ancientBoss.armorRotation);

  ctx.globalAlpha = 0.95;

  ctx.shadowBlur = 18;
  ctx.shadowColor = "#6c9dff";

  ctx.drawImage(
    image,
    -170,
    -170,
    340,
    340
  );

  ctx.restore();

}


// ========================================
// 中央コア描画
// ========================================

function drawAncientBossCore(centerX, centerY) {

  const coreImage = BOSS_ASSETS.core;

  const glow = ancientBoss.coreGlow;

  const coreSize = 150 + glow * 12;

  ctx.save();

  ctx.globalAlpha = 0.35 + glow * 0.3;

  ctx.shadowBlur = 45 + glow * 35;
  ctx.shadowColor = "#75cfff";

  ctx.fillStyle = "#6c8cff";

  ctx.beginPath();

  ctx.arc(
    centerX,
    centerY,
    65 + glow * 10,
    0,
    Math.PI * 2
  );

  ctx.fill();

  ctx.restore();


  if (
    coreImage.complete &&
    coreImage.naturalWidth > 0
  ) {

    ctx.save();

    ctx.shadowBlur = 20 + glow * 30;
    ctx.shadowColor = "#85cfff";

    ctx.drawImage(
      coreImage,
      centerX - coreSize / 2,
      centerY - coreSize / 2,
      coreSize,
      coreSize
    );

    ctx.restore();

  }

  else {

    ctx.save();

    ctx.fillStyle = "#b9eaff";
    ctx.shadowBlur = 35;
    ctx.shadowColor = "#65cfff";

    ctx.beginPath();

    ctx.arc(
      centerX,
      centerY,
      30 + glow * 12,
      0,
      Math.PI * 2
    );

    ctx.fill();

    ctx.restore();

  }

}


// ========================================
// ボス本体描画
// ========================================

function drawAncientBoss() {

  if (!bossStageActive || !ancientBoss) return;

  if (bossIntroActive && bossIntroReveal <= 0) {
    return;
  }


  // 揺れを描画位置にだけ適用
  const shakeX = ancientBoss.shakeOffsetX || 0;
  const shakeY = ancientBoss.shakeOffsetY || 0;

  const x = ancientBoss.x +
    shakeX;

  const y = ancientBoss.y +
    (bossDefeatActive ? 0 : Math.sin(ancientBoss.floatTime) * 5) +
    shakeY;

  const centerX = x + ancientBoss.w / 2;
  const centerY = y + ancientBoss.h / 2;


  // ========================================
  // 全体の巨大化演出
  // ========================================

  let scale = 1;

  let introProgress = 1;

  if (bossIntroActive) {

    const times = getBossIntroTimes();
    const t = bossIntroTimer;

    if (
      t >= times.riftEnd &&
      t < times.emergenceEnd
    ) {

      introProgress =
        (t - times.riftEnd) / BOSS_INTRO.emergence;

      scale =
        0.15 +
        (2.7 - 0.15) * introEase(introProgress);

    }

    else if (
      t >= times.emergenceEnd &&
      t < times.titleEnd
    ) {

      introProgress = 1;
      scale = 2.7;

    }

    else if (
      t >= times.titleEnd &&
      t < times.total
    ) {

      introProgress = 1;

      const p =
        (t - times.titleEnd) / BOSS_INTRO.return;

      scale =
        2.7 +
        (1 - 2.7) * introEase(p);

    }

  }


  // ========================================
  // ボス全体描画
  // ========================================

  ctx.save();

  // 撃破時は機体全体を傾け、最後に小さく消していく
  if (bossDefeatActive) {

    const t = bossDefeatTimer;
    const fadeProgress = Math.max(0, Math.min(1, (t - 4.45) / 0.75));
    const defeatScale = 1 - fadeProgress * 0.72;

    ctx.globalAlpha *= 1 - fadeProgress;
    ctx.translate(centerX, centerY);
    ctx.rotate(ancientBoss.defeatRotation || 0);
    ctx.scale(defeatScale, defeatScale);
    ctx.translate(-centerX, -centerY);

  }

  ctx.translate(centerX, centerY);
  ctx.scale(scale, scale);
  ctx.translate(-centerX, -centerY);


  // ① リング
  const ringProgress = getBossPartProgress(
    introProgress,
    0,
    0.32
  );

  drawBossIntroPart(
    centerX,
    centerY,
    ringProgress,
    () => drawAncientBossRing(centerX, centerY)
  );


  // ② 外側装甲
  const outerProgress = getBossPartProgress(
    introProgress,
    0.15,
    0.55
  );

  drawBossIntroPart(
    centerX,
    centerY,
    outerProgress,
    () => drawAncientBossOuterArmor(centerX, centerY)
  );


  // ③ 補助装置9個
  drawAncientBossDevices(
    centerX,
    centerY,
    introProgress
  );


  // ④ 内側装甲
  const armorProgress = getBossPartProgress(
    introProgress,
    0.42,
    0.82
  );

  drawBossIntroPart(
    centerX,
    centerY,
    armorProgress,
    () => drawAncientBossInnerArmor(centerX, centerY)
  );


  // ⑤ 中央コア
  const coreProgress = getBossPartProgress(
    introProgress,
    0.72,
    1
  );

  drawBossIntroPart(
    centerX,
    centerY,
    coreProgress,
    () => drawAncientBossCore(centerX, centerY)
  );


  // ⑥ バリア
  const barrierProgress = getBossPartProgress(
    introProgress,
    0.88,
    1
  );

  drawBossIntroPart(
    centerX,
    centerY,
    barrierProgress,
    () => drawBossBarrier(centerX, centerY)
  );


    // ========================================
  // 踏みつけ時の白い発光
  // ========================================

  if (
    typeof bossCombat !== "undefined" &&
    bossCombat.hitFlash > 0
  ) {

    const flashRatio =
      bossCombat.hitFlash /
      BOSS_COMBAT.HIT_FLASH_DURATION;

    ctx.save();

    ctx.globalCompositeOperation = "lighter";
    ctx.globalAlpha = flashRatio * 0.9;

    const glow = ctx.createRadialGradient(
      centerX,
      centerY,
      10,
      centerX,
      centerY,
      190
    );

    glow.addColorStop(0, "rgba(255,255,255,0.9)");
    glow.addColorStop(0.35, "rgba(210,245,255,0.55)");
    glow.addColorStop(1, "rgba(255,255,255,0)");

    ctx.fillStyle = glow;

    ctx.beginPath();
    ctx.arc(centerX, centerY, 190, 0, Math.PI * 2);
    ctx.fill();

    ctx.restore();

  }

  ctx.restore();

  // 撃破時のエネルギー粒子
  drawBossDefeatParticles();


  // ========================================
  // バリア破片
  // ========================================

  ctx.save();

  if (bossIntroActive) {
    ctx.globalAlpha = bossIntroReveal;
  }

  drawBarrierParticles();

  ctx.restore();

}