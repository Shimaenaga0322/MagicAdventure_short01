// ========================================
// FLOATING DEVICE
// 古代兵器の浮遊装置
// ========================================


// ========================================
// 設定
// ========================================

const DEVICE_SIZE = 38;
const DEVICE_DRAW_SIZE = 68;

const DEVICE_FLOAT_SPEED = 2;
const DEVICE_FLOAT_HEIGHT = 6;
const DEVICE_TOTAL = 4;

const DEVICE_SPRITE_INDICES = [0, 2, 4, 6];

// 耐久設定
const DEVICE_MAX_HP = 3;
const DEVICE_INVULN_TIME = 0.35;
const DEVICE_HIT_FLASH_TIME = 0.18;

// 移動設定
const DEVICE_MOVE_MIN_X = 60;
const DEVICE_MOVE_MAX_X = STAGE_W - 100;

const DEVICE_MOVE_MIN_Y = 55;
const DEVICE_MOVE_MAX_Y = floor.y - DEVICE_SIZE - 20;

const DEVICE_MOVE_MIN_SPEED = 85;
const DEVICE_MOVE_MAX_SPEED = 135;

const DEVICE_MOVE_ACCEL = 260;

const DEVICE_MOVE_MIN_WAIT = 1.8;
const DEVICE_MOVE_MAX_WAIT = 3.5;

const DEVICE_MOVE_ARRIVE_DISTANCE = 18;
const DEVICE_MOVE_MIN_SEPARATION = 115;


// ========================================
// 攻撃設定
// ========================================

const DEVICE_ATTACK = {

  // 攻撃開始までのランダム時間
  MIN_WAIT: 2.5,
  MAX_WAIT: 5.5,

  // 攻撃予告時間
  TELEGRAPH_TIME: 0.85,

  // 攻撃後の待機
  RECOVERY_TIME: 0.65,

  // 直進弾
  SHOT_SPEED: 430,
  SHOT_RADIUS: 8,
  SHOT_DAMAGE: 1,

  // 突進
  DASH_SPEED: 520,
  DASH_TIME: 0.48,
  DASH_DAMAGE: 1,

  // 円形衝撃波
  WAVE_DURATION: 0.85,
  WAVE_START_RADIUS: 20,
  WAVE_MAX_RADIUS: 260,
  WAVE_THICKNESS: 22,
  WAVE_DAMAGE: 1,

  // 扇状弾
  FAN_COUNT: 5,
  FAN_SPREAD: 0.78,
  FAN_SPEED: 340,
  FAN_RADIUS: 7,
  FAN_DAMAGE: 1

};


// ========================================
// 管理配列
// ========================================

let floatingDevices = [];
let deviceEffects = [];

let deviceProjectiles = [];


// ボスのバリア
let bossBarrierActive = true;

// ========================================
// 装置復活演出の状態
// ========================================

let deviceRevival = null;

const DEVICE_REVIVAL_POSITIONS = [
  { x: 400, y: 190 },
  { x: 750, y: 140 },
  { x: 1100, y: 190 },
  { x: 1400, y: 130 }
];

const DEVICE_REVIVAL_DURATION = 2.8;
const DEVICE_REVIVAL_SPAWN_TIME = 2.05;


// ========================================
// 効果音システム
// ========================================

let deviceAudio = null;

function unlockDeviceAudio() {

  if (!deviceAudio) {

    const AudioContextClass =
      window.AudioContext || window.webkitAudioContext;

    if (!AudioContextClass) return;

    deviceAudio = new AudioContextClass();

  }

  if (deviceAudio.state === "suspended") {
    deviceAudio.resume();
  }

}

window.addEventListener("pointerdown", unlockDeviceAudio);
window.addEventListener("keydown", unlockDeviceAudio);


// ========================================
// 装置破壊音
// ========================================

function playDeviceBreakSound() {
  playSE("explosion");
}


// ========================================
// バリア解除音
// ========================================

function playBarrierReleaseSound() {
  playSE("barrier");
}


// ========================================
// ランダム値
// ========================================

function deviceRandom(min, max) {

  return min + Math.random() * (max - min);

}


// ========================================
// プレイヤーの中心座標
// ========================================

function getDevicePlayerCenter() {

  return {

    x: player.x + player.w / 2,
    y: player.y + player.h / 2

  };

}


// ========================================
// 攻撃タイマー初期化
// ========================================

function resetDeviceAttack(device) {

  device.attackPhase = "wait";

  device.attackTimer = deviceRandom(
    DEVICE_ATTACK.MIN_WAIT,
    DEVICE_ATTACK.MAX_WAIT
  );

  device.attackHit = false;

  device.attackTargetX = 0;
  device.attackTargetY = 0;

  device.attackVX = 0;
  device.attackVY = 0;

  device.attackOriginX = 0;
  device.attackOriginY = 0;

  device.waveRadius = 0;
  device.wavePreviousRadius = 0;

}


// ========================================
// 浮遊装置の移動目標を決める
// ========================================

function chooseDeviceMoveTarget(device) {

  let targetX = device.x;
  let targetY = device.y;

  for (let attempt = 0; attempt < 12; attempt++) {

    const candidateX = deviceRandom(
      DEVICE_MOVE_MIN_X,
      DEVICE_MOVE_MAX_X
    );

    const candidateY = deviceRandom(
      DEVICE_MOVE_MIN_Y,
      DEVICE_MOVE_MAX_Y
    );

    let valid = true;

    for (const other of floatingDevices) {

      if (other === device || !other.alive) continue;

      const otherTargetX =
        typeof other.targetX === "number"
          ? other.targetX
          : other.x;

      const otherTargetY =
        typeof other.targetY === "number"
          ? other.targetY
          : other.y;

      const dx = candidateX - otherTargetX;
      const dy = candidateY - otherTargetY;

      if (
        Math.sqrt(dx * dx + dy * dy) <
        DEVICE_MOVE_MIN_SEPARATION
      ) {

        valid = false;
        break;

      }

    }

    if (valid) {

      targetX = candidateX;
      targetY = candidateY;

      break;

    }

  }

  device.targetX = targetX;
  device.targetY = targetY;

  device.moveSpeed = deviceRandom(
    DEVICE_MOVE_MIN_SPEED,
    DEVICE_MOVE_MAX_SPEED
  );

  device.moveTimer = deviceRandom(
    DEVICE_MOVE_MIN_WAIT,
    DEVICE_MOVE_MAX_WAIT
  );

}


// ========================================
// 浮遊装置を作る
// ========================================

function createFloatingDevice(x, y, spriteIndex) {

  const device = {

    x,
    y,

    w: DEVICE_SIZE,
    h: DEVICE_SIZE,

    alive: true,

    // 耐久
    hp: DEVICE_MAX_HP,
    maxHp: DEVICE_MAX_HP,

    // 被弾状態
    invulnTimer: 0,
    hitFlashTimer: 0,
    shakeTimer: 0,

    // 浮遊アニメーション
    floatTime: Math.random() * Math.PI * 2,

    glow: 0.5,

    // 回転
    spriteIndex,

    rotation: Math.random() * Math.PI * 2,

    rotationSpeed:
      (Math.random() < 0.5 ? -1 : 1) *
      (0.12 + Math.random() * 0.12),

    // 自由移動
    vx: 0,
    vy: 0,

    targetX: x,
    targetY: y,

    moveSpeed: deviceRandom(
      DEVICE_MOVE_MIN_SPEED,
      DEVICE_MOVE_MAX_SPEED
    ),

    moveTimer: deviceRandom(0.5, 1.5)

  };

  resetDeviceAttack(device);

  return device;

}


// ========================================
// 浮遊装置を初期化
// ========================================

function initializeFloatingDevices() {

  floatingDevices = [

    createFloatingDevice(400, 190, DEVICE_SPRITE_INDICES[0]),
    createFloatingDevice(750, 140, DEVICE_SPRITE_INDICES[1]),
    createFloatingDevice(1100, 190, DEVICE_SPRITE_INDICES[2]),
    createFloatingDevice(1400, 130, DEVICE_SPRITE_INDICES[3])

  ];

  deviceEffects = [];
  deviceProjectiles = [];

  bossBarrierActive = true;

}


// ========================================
// 残りの装置数
// ========================================

function getRemainingDevices() {

  return floatingDevices.filter(
    device => device.alive
  ).length;

}


// ========================================
// 浮遊装置の自由移動
// ========================================

function updateDeviceMovement(device, dt) {

  const dx = device.targetX - device.x;
  const dy = device.targetY - device.y;

  const distance = Math.sqrt(dx * dx + dy * dy);

  if (distance < DEVICE_MOVE_ARRIVE_DISTANCE) {
    device.moveTimer = 0;
  }

  device.moveTimer -= dt;

  if (device.moveTimer <= 0) {
    chooseDeviceMoveTarget(device);
  }

  const targetDX = device.targetX - device.x;
  const targetDY = device.targetY - device.y;

  const targetDistance = Math.sqrt(
    targetDX * targetDX +
    targetDY * targetDY
  );

  let desiredVX = 0;
  let desiredVY = 0;

  if (targetDistance > 1) {

    const directionX = targetDX / targetDistance;
    const directionY = targetDY / targetDistance;

    const desiredSpeed = Math.min(
      device.moveSpeed,
      targetDistance * 1.5
    );

    desiredVX = directionX * desiredSpeed;
    desiredVY = directionY * desiredSpeed;

  }

  const maxChange = DEVICE_MOVE_ACCEL * dt;

  const changeVX = desiredVX - device.vx;
  const changeVY = desiredVY - device.vy;

  device.vx += Math.max(
    -maxChange,
    Math.min(maxChange, changeVX)
  );

  device.vy += Math.max(
    -maxChange,
    Math.min(maxChange, changeVY)
  );

  device.x += device.vx * dt;
  device.y += device.vy * dt;

  if (device.x < DEVICE_MOVE_MIN_X) {

    device.x = DEVICE_MOVE_MIN_X;
    device.vx = Math.abs(device.vx);
    device.moveTimer = 0;

  }

  if (device.x > DEVICE_MOVE_MAX_X) {

    device.x = DEVICE_MOVE_MAX_X;
    device.vx = -Math.abs(device.vx);
    device.moveTimer = 0;

  }

  if (device.y < DEVICE_MOVE_MIN_Y) {

    device.y = DEVICE_MOVE_MIN_Y;
    device.vy = Math.abs(device.vy);
    device.moveTimer = 0;

  }

  if (device.y > DEVICE_MOVE_MAX_Y) {

    device.y = DEVICE_MOVE_MAX_Y;
    device.vy = -Math.abs(device.vy);
    device.moveTimer = 0;

  }

}


// ========================================
// 装置攻撃開始
// ========================================

function startDeviceAttack(device) {

  device.attackPhase = "telegraph";

  device.attackTimer = DEVICE_ATTACK.TELEGRAPH_TIME;

  device.attackHit = false;

  const target = getDevicePlayerCenter();

  device.attackTargetX = target.x;
  device.attackTargetY = target.y;

  device.attackOriginX =
    device.x + device.w / 2;

  device.attackOriginY =
    device.y + device.h / 2;

  device.attackVX = 0;
  device.attackVY = 0;

  device.waveRadius = 0;
  device.wavePreviousRadius = 0;

}



// ========================================
// 直進弾を発射
// ========================================

function fireDeviceShot(device) {

  const sx = device.x + device.w / 2;
  const sy = device.y + device.h / 2;

  const target = getDevicePlayerCenter();

  const dx = target.x - sx;
  const dy = target.y - sy;

  const distance = Math.sqrt(dx * dx + dy * dy) || 1;

  deviceProjectiles.push({

    x: sx,
    y: sy,

    vx: dx / distance * DEVICE_ATTACK.SHOT_SPEED,
    vy: dy / distance * DEVICE_ATTACK.SHOT_SPEED,

    radius: DEVICE_ATTACK.SHOT_RADIUS,

    damage: DEVICE_ATTACK.SHOT_DAMAGE,

    alive: true,

    type: "shot",

    life: 4

  });

}


// ========================================
// 扇状弾を発射
// ========================================

function fireDeviceFan(device) {

  const sx = device.x + device.w / 2;
  const sy = device.y + device.h / 2;

  const target = getDevicePlayerCenter();

  const baseAngle = Math.atan2(
    target.y - sy,
    target.x - sx
  );

  for (
    let i = 0;
    i < DEVICE_ATTACK.FAN_COUNT;
    i++
  ) {

    const t =
      i / (DEVICE_ATTACK.FAN_COUNT - 1);

    const angle =
      baseAngle +
      (t - 0.5) * DEVICE_ATTACK.FAN_SPREAD;

    deviceProjectiles.push({

      x: sx,
      y: sy,

      vx: Math.cos(angle) * DEVICE_ATTACK.FAN_SPEED,
      vy: Math.sin(angle) * DEVICE_ATTACK.FAN_SPEED,

      radius: DEVICE_ATTACK.FAN_RADIUS,

      damage: DEVICE_ATTACK.FAN_DAMAGE,

      alive: true,

      type: "fan",

      life: 4

    });

  }

}


// ========================================
// プレイヤーにダメージ
// ========================================

function damagePlayerFromDevice(sourceX, damage) {

  if (!player) return false;

  if (player.hitTimer > 0) return false;

  player.hp -= damage;

  player.hitTimer =
    typeof HIT_TIME !== "undefined"
      ? HIT_TIME
      : 1;

  // ノックバック
  const playerCenter =
    player.x + player.w / 2;

  player.vx =
    playerCenter >= sourceX
      ? 250
      : -250;

  player.vy = -180;

  if (typeof triggerHitStop === "function") {
    triggerHitStop(0.08);
  }

  return true;

}


// ========================================
// 装置の突進開始
// ========================================

function startDeviceDash(device) {

  const sx = device.x + device.w / 2;
  const sy = device.y + device.h / 2;

  const target = getDevicePlayerCenter();

  const dx = target.x - sx;
  const dy = target.y - sy;

  const distance = Math.sqrt(dx * dx + dy * dy) || 1;

  device.attackVX =
    dx / distance * DEVICE_ATTACK.DASH_SPEED;

  device.attackVY =
    dy / distance * DEVICE_ATTACK.DASH_SPEED;

  device.attackTimer = DEVICE_ATTACK.DASH_TIME;

  device.attackHit = false;

}


// ========================================
// 円形衝撃波開始
// ========================================

function startDeviceShockwave(device) {

  device.attackOriginX =
    device.x + device.w / 2;

  device.attackOriginY =
    device.y + device.h / 2;

  device.waveRadius =
    DEVICE_ATTACK.WAVE_START_RADIUS;

  device.wavePreviousRadius =
    DEVICE_ATTACK.WAVE_START_RADIUS;

  device.attackTimer =
    DEVICE_ATTACK.WAVE_DURATION;

  device.attackHit = false;

}


// ========================================
// 攻撃予告終了時の攻撃実行
// ========================================

function executeDeviceAttack(device, attackType) {

  device.attackPhase = "attack";

  device.attackHit = false;

  switch (attackType) {

    // ① 直進弾
    case 0:

      fireDeviceShot(device);

      device.attackTimer = 0.3;

      break;


    // ② 突進
    case 1:

      startDeviceDash(device);

      break;


    // ③ 円形衝撃波
    case 2:

      startDeviceShockwave(device);

      break;


    // ④ 扇状弾
    case 3:

      fireDeviceFan(device);

      device.attackTimer = 0.4;

      break;

  }

}


// ========================================
// 装置の突進更新
// ========================================

function updateDeviceDash(device, dt) {

  device.x += device.attackVX * dt;
  device.y += device.attackVY * dt;

  device.x = Math.max(
    DEVICE_MOVE_MIN_X,
    Math.min(DEVICE_MOVE_MAX_X, device.x)
  );

  device.y = Math.max(
    DEVICE_MOVE_MIN_Y,
    Math.min(DEVICE_MOVE_MAX_Y, device.y)
  );

  const hitbox = {

    x: device.x,
    y: device.y,
    w: device.w,
    h: device.h

  };

  if (
    !device.attackHit &&
    aabb(player, hitbox)
  ) {

    if (
      damagePlayerFromDevice(
        device.x + device.w / 2,
        DEVICE_ATTACK.DASH_DAMAGE
      )
    ) {

      device.attackHit = true;

    }

  }

}


// ========================================
// 円形衝撃波更新
// ========================================

function updateDeviceShockwave(device, dt) {

  const previous = device.waveRadius;

  const progress =
    1 -
    device.attackTimer /
    DEVICE_ATTACK.WAVE_DURATION;

  device.wavePreviousRadius = previous;

  device.waveRadius =
    DEVICE_ATTACK.WAVE_START_RADIUS +
    (
      DEVICE_ATTACK.WAVE_MAX_RADIUS -
      DEVICE_ATTACK.WAVE_START_RADIUS
    ) * progress;

  const px = player.x + player.w / 2;
  const py = player.y + player.h / 2;

  const dx = px - device.attackOriginX;
  const dy = py - device.attackOriginY;

  const distance = Math.sqrt(dx * dx + dy * dy);

  const crossedWave =
    distance >= previous - DEVICE_ATTACK.WAVE_THICKNESS &&
    distance <= device.waveRadius + DEVICE_ATTACK.WAVE_THICKNESS;

  if (
    !device.attackHit &&
    crossedWave
  ) {

    if (
      damagePlayerFromDevice(
        device.attackOriginX,
        DEVICE_ATTACK.WAVE_DAMAGE
      )
    ) {

      device.attackHit = true;

    }

  }

}


// ========================================
// 装置の攻撃更新
// ========================================

function updateDeviceAttack(device, attackType, dt) {

  if (device.attackPhase === "wait") {

    device.attackTimer -= dt;

    if (device.attackTimer <= 0) {

      startDeviceAttack(device);

    }

    return;

  }


  if (device.attackPhase === "telegraph") {

    device.attackTimer -= dt;

    if (device.attackTimer <= 0) {

      executeDeviceAttack(device, attackType);

    }

    return;

  }


  if (device.attackPhase === "attack") {

    device.attackTimer -= dt;

    // 突進型
    if (attackType === 1) {

      updateDeviceDash(device, dt);

    }

    // 波動型
    if (attackType === 2) {

      updateDeviceShockwave(device, dt);

    }

    if (device.attackTimer <= 0) {

      device.attackPhase = "recovery";

      device.attackTimer =
        DEVICE_ATTACK.RECOVERY_TIME;

    }

    return;

  }


  if (device.attackPhase === "recovery") {

    device.attackTimer -= dt;

    if (device.attackTimer <= 0) {

      device.attackPhase = "wait";

      device.attackTimer = deviceRandom(
        DEVICE_ATTACK.MIN_WAIT,
        DEVICE_ATTACK.MAX_WAIT
      );

    }

  }

}


// ========================================
// 装置弾の更新
// ========================================

function updateDeviceProjectiles(dt) {

  for (const projectile of deviceProjectiles) {

    if (!projectile.alive) continue;

    projectile.x += projectile.vx * dt;
    projectile.y += projectile.vy * dt;

    projectile.life -= dt;

    if (projectile.life <= 0) {

      projectile.alive = false;
      continue;

    }

    // ステージ外に出たら消す
    if (
      projectile.x < 0 ||
      projectile.x > STAGE_W ||
      projectile.y < -100 ||
      projectile.y > VIEW_H + 100
    ) {

      projectile.alive = false;
      continue;

    }

    const hitbox = {

      x: projectile.x - projectile.radius,
      y: projectile.y - projectile.radius,

      w: projectile.radius * 2,
      h: projectile.radius * 2

    };

    if (aabb(player, hitbox)) {

      if (
        damagePlayerFromDevice(
          projectile.x,
          projectile.damage
        )
      ) {

        projectile.alive = false;

      }

    }

  }

  deviceProjectiles = deviceProjectiles.filter(
    projectile => projectile.alive
  );

}


// ========================================
// 装置弾の描画
// ========================================

function drawDeviceProjectiles() {

  for (const projectile of deviceProjectiles) {

    ctx.save();

    ctx.fillStyle =
      projectile.type === "fan"
        ? "#a78bfa"
        : "#55eaff";

    ctx.shadowColor =
      projectile.type === "fan"
        ? "#b48aff"
        : "#48cfff";

    ctx.shadowBlur = 20;

    ctx.beginPath();

    ctx.arc(
      projectile.x,
      projectile.y,
      projectile.radius,
      0,
      Math.PI * 2
    );

    ctx.fill();

    // 中心の光
    ctx.fillStyle = "#ffffff";

    ctx.beginPath();

    ctx.arc(
      projectile.x,
      projectile.y,
      projectile.radius * 0.4,
      0,
      Math.PI * 2
    );

    ctx.fill();

    ctx.restore();

  }

}


// ========================================
// 攻撃予告エフェクト
// ========================================

function drawDeviceAttackTelegraph(device, attackType) {

  if (device.attackPhase !== "telegraph") return;

  const cx = device.x + device.w / 2;
  const cy = device.y + device.h / 2;

  const progress =
    1 -
    device.attackTimer /
    DEVICE_ATTACK.TELEGRAPH_TIME;

  const pulse =
    0.65 +
    Math.sin(performance.now() * 0.018) * 0.2;

  ctx.save();

  ctx.globalAlpha = pulse;

  ctx.strokeStyle =
    attackType === 3
      ? "#b58cff"
      : "#66eaff";

  ctx.lineWidth = 2;

  ctx.shadowColor =
    attackType === 3
      ? "#a47cff"
      : "#55dfff";

  ctx.shadowBlur = 18;


  // ① 直進弾・④ 扇状弾
  if (attackType === 0 || attackType === 3) {

    const target = getDevicePlayerCenter();

    const angle = Math.atan2(
      target.y - cy,
      target.x - cx
    );

    const length = 35 + progress * 45;

    ctx.beginPath();

    ctx.moveTo(cx, cy);

    ctx.lineTo(
      cx + Math.cos(angle) * length,
      cy + Math.sin(angle) * length
    );

    ctx.stroke();

  }


  // ② 突進
  if (attackType === 1) {

    ctx.beginPath();

    ctx.arc(
      cx,
      cy,
      24 + progress * 18,
      0,
      Math.PI * 2
    );

    ctx.stroke();

  }


  // ③ 波動
  if (attackType === 2) {

    ctx.beginPath();

    ctx.arc(
      cx,
      cy,
      18 + progress * 25,
      0,
      Math.PI * 2
    );

    ctx.stroke();

  }

  ctx.restore();

}


// ========================================
// 衝撃波描画
// ========================================

function drawDeviceShockwave(device) {

  if (
    device.attackPhase !== "attack" ||
    device.waveRadius <= 0
  ) {
    return;
  }

  const alpha = Math.max(
    0,
    device.attackTimer / DEVICE_ATTACK.WAVE_DURATION
  );

  ctx.save();

  ctx.globalAlpha = alpha;

  ctx.strokeStyle = "#69eaff";
  ctx.lineWidth = 8;

  ctx.shadowColor = "#57dfff";
  ctx.shadowBlur = 25;

  ctx.beginPath();

  ctx.arc(
    device.attackOriginX,
    device.attackOriginY,
    device.waveRadius,
    0,
    Math.PI * 2
  );

  ctx.stroke();

  ctx.strokeStyle = "#ffffff";
  ctx.lineWidth = 2;

  ctx.beginPath();

  ctx.arc(
    device.attackOriginX,
    device.attackOriginY,
    device.waveRadius,
    0,
    Math.PI * 2
  );

  ctx.stroke();

  ctx.restore();

}
// ========================================
// FLOATING DEVICE REVIVAL
// 浮遊装置の復活演出
// ========================================

function startFloatingDeviceRevival() {

  const particles = [];

  for (let i = 0; i < 96; i++) {
    const index = i % DEVICE_TOTAL;
    const target = DEVICE_REVIVAL_POSITIONS[index];
    const angle = Math.random() * Math.PI * 2;
    const distance = 100 + Math.random() * 190;

    particles.push({
      x: target.x + Math.cos(angle) * distance,
      y: target.y + Math.sin(angle) * distance,
      targetX: target.x,
      targetY: target.y,
      speed: 190 + Math.random() * 260,
      size: 2 + Math.random() * 4,
      phase: Math.random() * Math.PI * 2
    });
  }

  deviceRevival = {
    timer: 0,
    initialized: false,
    particles,
    flashes: []
  };

  deviceProjectiles = [];

}


// ========================================
// 復活演出の更新
// ========================================

function updateDeviceRevival(dt) {

  if (!deviceRevival) return;

  const revival = deviceRevival;
  revival.timer += dt;

  // エネルギー粒子を4つの装置位置へ収束させる
  for (const p of revival.particles) {
    const dx = p.targetX - p.x;
    const dy = p.targetY - p.y;
    const distance = Math.sqrt(dx * dx + dy * dy) || 1;
    const speed = p.speed * (1 + revival.timer * 0.12);

    p.x += dx / distance * speed * dt;
    p.y += dy / distance * speed * dt;
    p.phase += dt * 8;
  }

  // エネルギーが集まった後、4基を出現させる
  if (!revival.initialized && revival.timer >= DEVICE_REVIVAL_SPAWN_TIME) {

    initializeFloatingDevices();
    revival.initialized = true;

    revival.flashes = DEVICE_REVIVAL_POSITIONS.map(pos => ({
      x: pos.x,
      y: pos.y,
      timer: 0.75,
      maxTimer: 0.75
    }));

    // 出現時の追加粒子
    for (const pos of DEVICE_REVIVAL_POSITIONS) {
      const particles = [];

      for (let i = 0; i < 24; i++) {
        const angle = Math.random() * Math.PI * 2;
        const speed = 110 + Math.random() * 260;

        particles.push({
          x: pos.x,
          y: pos.y,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed,
          size: 2 + Math.random() * 5,
          life: 0.8,
          maxLife: 0.8
        });
      }

      deviceEffects.push({
        x: pos.x,
        y: pos.y,
        timer: 0.75,
        particles,
        ringRadius: 8
      });
    }
  }

  for (const flash of revival.flashes) flash.timer -= dt;
  revival.flashes = revival.flashes.filter(flash => flash.timer > 0);

  if (revival.timer >= DEVICE_REVIVAL_DURATION) deviceRevival = null;

}


// ========================================
// 復活演出の描画
// ========================================

function drawDeviceRevival() {

  if (!deviceRevival) return;

  const revival = deviceRevival;
  const progress = Math.min(1, revival.timer / DEVICE_REVIVAL_DURATION);

  ctx.save();

  // 4か所の魔法陣
  for (let i = 0; i < DEVICE_TOTAL; i++) {
    const pos = DEVICE_REVIVAL_POSITIONS[i];
    const appear = Math.min(1, revival.timer / 0.55);
    const radius = 25 + appear * 38;
    const rotation = revival.timer * (i % 2 === 0 ? 1.8 : -1.8);

    ctx.save();
    ctx.translate(pos.x, pos.y);
    ctx.rotate(rotation);
    ctx.globalAlpha = (1 - progress * 0.28) * appear;
    ctx.strokeStyle = "#83edff";
    ctx.lineWidth = 2;
    ctx.shadowColor = "#4bdcff";
    ctx.shadowBlur = 22;

    ctx.beginPath();
    ctx.arc(0, 0, radius, 0, Math.PI * 2);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(0, 0, radius * 0.68, 0, Math.PI * 2);
    ctx.stroke();

    for (let j = 0; j < 8; j++) {
      const angle = j / 8 * Math.PI * 2;
      ctx.beginPath();
      ctx.moveTo(Math.cos(angle) * radius * 0.76, Math.sin(angle) * radius * 0.76);
      ctx.lineTo(Math.cos(angle) * radius * 1.08, Math.sin(angle) * radius * 1.08);
      ctx.stroke();
    }

    ctx.restore();
  }

  // 4基を結ぶエネルギーライン
  const lineAlpha = Math.max(0, Math.min(1, (revival.timer - 1.25) / 0.55));
  if (lineAlpha > 0) {
    ctx.globalAlpha = lineAlpha;
    ctx.strokeStyle = "#a4f5ff";
    ctx.lineWidth = 3;
    ctx.shadowColor = "#55dfff";
    ctx.shadowBlur = 20;
    ctx.beginPath();

    for (let i = 0; i < DEVICE_TOTAL; i++) {
      const pos = DEVICE_REVIVAL_POSITIONS[i];
      if (i === 0) ctx.moveTo(pos.x, pos.y);
      else ctx.lineTo(pos.x, pos.y);
    }
    ctx.stroke();
  }

  // 集束するエネルギー粒子
  for (const p of revival.particles) {
    const dx = p.targetX - p.x;
    const dy = p.targetY - p.y;
    const distance = Math.sqrt(dx * dx + dy * dy);
    const alpha = Math.max(0, Math.min(1, distance / 65));

    ctx.globalAlpha = alpha;
    ctx.fillStyle = "#d9fbff";
    ctx.shadowColor = "#58dfff";
    ctx.shadowBlur = 16;
    ctx.beginPath();
    ctx.arc(p.x, p.y, p.size * (0.85 + Math.sin(p.phase) * 0.2), 0, Math.PI * 2);
    ctx.fill();
  }

  // 装置出現時の閃光と拡大リング
  for (const flash of revival.flashes) {
    const t = 1 - flash.timer / flash.maxTimer;
    const radius = 22 + t * 105;

    ctx.globalAlpha = Math.max(0, flash.timer / flash.maxTimer);
    ctx.fillStyle = "#ffffff";
    ctx.shadowColor = "#75eaff";
    ctx.shadowBlur = 38;
    ctx.beginPath();
    ctx.arc(flash.x, flash.y, 10 + (1 - t) * 14, 0, Math.PI * 2);
    ctx.fill();

    ctx.strokeStyle = "#baf8ff";
    ctx.lineWidth = 5 - t * 3;
    ctx.beginPath();
    ctx.arc(flash.x, flash.y, radius, 0, Math.PI * 2);
    ctx.stroke();
  }

  ctx.restore();

}


// ========================================
// 復活演出を完了
// ========================================

function finishFloatingDeviceRevival() {

  if (deviceRevival && !deviceRevival.initialized) {
    initializeFloatingDevices();
  }

  deviceRevival = null;

}


// ========================================
// 装置の破壊エフェクトを作る
// ========================================

function createDeviceBreakEffect(x, y) {

  const particles = [];

  for (let i = 0; i < 18; i++) {

    const angle = Math.random() * Math.PI * 2;
    const speed = 50 + Math.random() * 170;

    particles.push({

      x,
      y,

      vx: Math.cos(angle) * speed,
      vy: Math.sin(angle) * speed,

      size: 2 + Math.random() * 5,

      life: 0.5 + Math.random() * 0.35,
      maxLife: 0.85

    });

  }

  deviceEffects.push({

    x,
    y,

    timer: 0.4,

    particles,

    ringRadius: 5

  });

}


// ========================================
// 浮遊装置の破壊
// ========================================

function breakFloatingDevice(device) {

  if (!device.alive) return;

  device.alive = false;

  const cx = device.x + device.w / 2;

  const cy =
    device.y +
    device.h / 2 +
    Math.sin(device.floatTime) * DEVICE_FLOAT_HEIGHT;

  createDeviceBreakEffect(cx, cy);

  playDeviceBreakSound();

  triggerHitStop(0.04);

  if (
    getRemainingDevices() === 0 &&
    bossBarrierActive
  ) {

    bossBarrierActive = false;

    deviceProjectiles = [];

    playBarrierReleaseSound();

    console.log("BOSS BARRIER RELEASED!");

  }

}


// ========================================
// 浮遊装置にダメージ
// ========================================

function damageFloatingDevice(device) {

  if (!device || !device.alive) return;

  if (device.invulnTimer > 0) return;

  device.hp--;

  device.invulnTimer = DEVICE_INVULN_TIME;
  device.hitFlashTimer = DEVICE_HIT_FLASH_TIME;
  device.shakeTimer = 0.14;

  if (typeof triggerHitStop === "function") {
    triggerHitStop(0.025);
  }

  console.log(
    "DEVICE HIT! HP:",
    device.hp,
    "/",
    device.maxHp
  );

  if (device.hp <= 0) {
    breakFloatingDevice(device);
  }

}

// ========================================
// 浮遊装置を更新
// ========================================

function updateFloatingDevices(dt) {

  if (!bossStageActive) return;

  if (
    typeof gameState !== "undefined" &&
    gameState !== "play"
  ) {
    return;
  }

  for (let i = 0; i < floatingDevices.length; i++) {

    const device = floatingDevices[i];

    if (!device.alive) continue;

    // 突進中以外は通常移動
    if (
      device.attackPhase !== "attack" ||
      i !== 1
    ) {

      updateDeviceMovement(device, dt);

    }

    // 攻撃更新
    updateDeviceAttack(device, i, dt);

    // 浮遊アニメーション
    device.floatTime += dt * DEVICE_FLOAT_SPEED;

    // 回転
    device.rotation += device.rotationSpeed * dt;

    // 発光
    device.glow =
      0.5 + Math.sin(device.floatTime) * 0.2;

    // 無敵時間
    device.invulnTimer = Math.max(
      0,
      device.invulnTimer - dt
    );

    // 被弾フラッシュ
    device.hitFlashTimer = Math.max(
      0,
      device.hitFlashTimer - dt
    );

    // 揺れ
    device.shakeTimer = Math.max(
      0,
      device.shakeTimer - dt
    );

  }

  // 飛び道具
  updateDeviceProjectiles(dt);

}


// ========================================
// 破壊エフェクトを更新
// ========================================

function updateFloatingDeviceEffects(dt) {

  if (!bossStageActive) return;

  updateDeviceRevival(dt);

  for (const effect of deviceEffects) {

    effect.timer -= dt;

    effect.ringRadius += 150 * dt;

    for (const p of effect.particles) {

      p.x += p.vx * dt;
      p.y += p.vy * dt;

      p.vx *= 0.97;
      p.vy *= 0.97;

      p.vy += 100 * dt;

      p.life -= dt;

    }

  }

  deviceEffects = deviceEffects.filter(
    effect => effect.timer > 0
  );

}


// ========================================
// 浮遊装置を描画
// ========================================

function drawFloatingDevices() {

  if (!bossStageActive) return;

  for (let i = 0; i < floatingDevices.length; i++) {

    const device = floatingDevices[i];

    if (!device.alive) continue;

    const cx = device.x + device.w / 2;

    const cy =
      device.y +
      device.h / 2 +
      Math.sin(device.floatTime) * DEVICE_FLOAT_HEIGHT;

    ctx.save();

    // 被弾時の点滅
    const blinking =
      device.invulnTimer > 0 &&
      Math.floor(device.invulnTimer * 30) % 2 === 0;

    if (blinking) {
      ctx.globalAlpha = 0.4;
    }

    // 被弾時の揺れ
    let shakeX = 0;
    let shakeY = 0;

    if (device.shakeTimer > 0) {

      shakeX = (Math.random() - 0.5) * 5;
      shakeY = (Math.random() - 0.5) * 5;

    }

    ctx.shadowColor =
      device.hitFlashTimer > 0
        ? "#ffffff"
        : "#70cfff";

    ctx.shadowBlur =
      device.hitFlashTimer > 0
        ? 24
        : 12 * device.glow;

    drawBossDevice(

      device.spriteIndex,

      cx + shakeX,
      cy + shakeY,

      DEVICE_DRAW_SIZE,

      device.rotation,

      0.95

    );

    ctx.restore();


    // 攻撃予告
    drawDeviceAttackTelegraph(device, i);

    // 波動
    drawDeviceShockwave(device);


    // ========================================
    // HP表示
    // ========================================

    ctx.save();

    ctx.globalAlpha = 0.9;

    const pipSize = 3;
    const pipGap = 5;

    const totalWidth =
      device.maxHp * pipSize +
      (device.maxHp - 1) * pipGap;

    const startX = cx - totalWidth / 2;
    const pipY = cy + DEVICE_DRAW_SIZE / 2 + 5;

    for (let j = 0; j < device.maxHp; j++) {

      ctx.beginPath();

      ctx.arc(
        startX + j * (pipSize + pipGap) + pipSize / 2,
        pipY,
        pipSize / 2,
        0,
        Math.PI * 2
      );

      if (j < device.hp) {

        ctx.fillStyle = "#70eaff";
        ctx.shadowColor = "#48cae4";
        ctx.shadowBlur = 8;

      } else {

        ctx.fillStyle = "#263b50";
        ctx.shadowBlur = 0;

      }

      ctx.fill();

    }

    ctx.restore();

  }

  // 装置の弾
  drawDeviceProjectiles();

}


// ========================================
// 破壊エフェクトを描画
// ========================================

function drawFloatingDeviceEffects() {

  if (!bossStageActive) return;

  drawDeviceRevival();

  for (const effect of deviceEffects) {

    const alpha = Math.max(0, effect.timer / 0.4);

    ctx.save();

    ctx.globalAlpha = alpha;

    ctx.strokeStyle = "#a78bfa";
    ctx.lineWidth = 3;

    ctx.shadowColor = "#48cae4";
    ctx.shadowBlur = 18;

    ctx.beginPath();

    ctx.arc(
      effect.x,
      effect.y,
      effect.ringRadius,
      0,
      Math.PI * 2
    );

    ctx.stroke();

    for (const p of effect.particles) {

      if (p.life <= 0) continue;

      ctx.globalAlpha = Math.max(0, p.life / p.maxLife);

      ctx.fillStyle = "#48cae4";
      ctx.shadowColor = "#9b5de5";
      ctx.shadowBlur = 10;

      ctx.beginPath();

      ctx.arc(
        p.x,
        p.y,
        p.size,
        0,
        Math.PI * 2
      );

      ctx.fill();

    }

    ctx.restore();

  }

}


// ========================================
// 弾と浮遊装置の当たり判定
// ========================================

function collideBulletsWithDevices() {

  if (!bossStageActive) return;

  for (const bullet of bullets) {

    if (!bullet.alive) continue;

    for (const device of floatingDevices) {

      if (!device.alive) continue;

      const offsetY =
        Math.sin(device.floatTime) * DEVICE_FLOAT_HEIGHT;

      const hitbox = {

        x: device.x,
        y: device.y + offsetY,
        w: device.w,
        h: device.h

      };

      if (aabb(bullet, hitbox)) {

        bullet.alive = false;

        damageFloatingDevice(device);

        break;

      }

    }

  }

  bullets = bullets.filter(
    bullet => bullet.alive
  );

}


// ========================================
// 浮遊装置をリセット
// ========================================

function resetFloatingDevices() {

  floatingDevices = [];
  deviceEffects = [];
  deviceProjectiles = [];

  bossBarrierActive = true;
  deviceRevival = null;

}