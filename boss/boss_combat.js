// ========================================
// BOSS COMBAT SYSTEM
// TUKURARETAMONO 専用戦闘システム
// ========================================


// ========================================
// 設定
// ========================================

const BOSS_COMBAT = {

  MAX_HP: 5,

  // 踏みつけ判定
  CORE_WIDTH: 84,
  CORE_HEIGHT: 44,
  CORE_Y_OFFSET: 0.48,

  // 踏みつけ時の反発力
  STOMP_BOUNCE: 780,

  // 装置復活までの時間
  REACTIVATE_TIME: 2.8,

  // ヒット演出
  HIT_FLASH_DURATION: 0.35,

  // ひるみ・攻撃再開までの時間
  STAGGER_TIME: 0.9,

  // 画面揺れ
  SHAKE_DURATION: 0.32,
  SHAKE_POWER: 22,

  // ゲージ演出
  HUD_X: 180,
  HUD_Y: 24,
  HUD_WIDTH: 260,
  HUD_HEIGHT: 10

};


// ========================================
// 画面揺れシステム
// ========================================

let bossShakeTimer = 0;
let bossShakePower = 0;


// ========================================
// 戦闘状態
// ========================================

let bossCombat = {

  hp: BOSS_COMBAT.MAX_HP,
  stompUsed: false,
  reactivationTimer: 0,
  reactivating: false,
  hitFlash: 0,
  staggerTimer: 0,
  initialized: false,
  defeated: false

};


// ========================================
// 初期化
// ========================================

function initializeBossCombat() {

  bossCombat = {
    hp: BOSS_COMBAT.MAX_HP,
    stompUsed: false,
    reactivationTimer: 0,
    reactivating: false,
    hitFlash: 0,
    staggerTimer: 0,
    initialized: true,
    defeated: false
  };

  bossShakeTimer = 0;
  bossShakePower = 0;

}


// ========================================
// 画面揺れ更新
// ゲーム状態に関係なく更新する
// ========================================

function updateBossShake(dt) {

  if (bossShakeTimer > 0) {

    bossShakeTimer -= dt;

    if (bossShakeTimer < 0) {
      bossShakeTimer = 0;
    }

    const ratio =
      bossShakeTimer / BOSS_COMBAT.SHAKE_DURATION;

    bossShakePower =
      BOSS_COMBAT.SHAKE_POWER * ratio;

  } else {

    bossShakeTimer = 0;
    bossShakePower = 0;

  }

}


// ========================================
// ボスのコア判定範囲
// ========================================

function getBossCoreHitbox() {

  if (!ancientBoss) return null;

  const boss = ancientBoss;
  const centerX = boss.x + boss.w / 2;
  const centerY =
    boss.y + boss.h * BOSS_COMBAT.CORE_Y_OFFSET;

  return {
    x: centerX - BOSS_COMBAT.CORE_WIDTH / 2,
    y: centerY - BOSS_COMBAT.CORE_HEIGHT / 2,
    w: BOSS_COMBAT.CORE_WIDTH,
    h: BOSS_COMBAT.CORE_HEIGHT
  };

}


// ========================================
// ボスへの踏みつけ判定
// ========================================

function collideWithBoss(prevBottom) {

  if (!bossStageActive) return;
  if (!ancientBoss) return;
  if (bossCombat.defeated) return;
  if (bossCombat.reactivating) return;

  // バリアがある間はダメージ不可
  if (bossBarrierActive) return;

  // 1回のバリア解除につき1回だけ
  if (bossCombat.stompUsed) return;

  // 上昇中は踏めない
  if (player.vy <= 0) return;

  const core = getBossCoreHitbox();
  if (!core) return;

  const playerBottom = player.y + player.h;

  const horizontalOverlap =
    player.x + player.w > core.x &&
    player.x < core.x + core.w;

  const crossedCoreTop =
    prevBottom <= core.y + 12 &&
    playerBottom >= core.y;

  if (!horizontalOverlap || !crossedCoreTop) {
    return;
  }

  damageBossByStomp(core);

}


// ========================================
// ボス攻撃の強制中断
// ========================================

function cancelBossAttack() {

  if (
    typeof bossAttackState === "undefined" ||
    !bossAttackState
  ) {
    return;
  }

  // 現在の攻撃を消去
  bossAttackState.type = "none";
  bossAttackState.phase = "wait";
  bossAttackState.timer = 0;

  // 少しの間、次の攻撃を開始させない
  bossAttackState.cooldown =
    BOSS_COMBAT.STAGGER_TIME;

  // 攻撃ごとの判定フラグもリセット
  bossAttackState.hitPlayer = false;
  bossAttackState.gravityHitPlayer = false;
  bossAttackState.gravityPulse = 0;
  bossAttackState.laserHitTimer = 0;

}


// ========================================
// 踏みつけ成功
// ========================================

function damageBossByStomp(core) {

  if (bossCombat.stompUsed) return;
  if (bossCombat.defeated) return;

  bossCombat.stompUsed = true;

  // HP減少
  bossCombat.hp--;

  // プレイヤーを跳ね返す
  player.y = core.y - player.h;
  player.vy = -BOSS_COMBAT.STOMP_BOUNCE;
  player.isGrounded = false;
  player.jumpsLeft = MAX_JUMPS;

  // 白い発光
  bossCombat.hitFlash =
    BOSS_COMBAT.HIT_FLASH_DURATION;

  // ひるみ
  bossCombat.staggerTimer =
    BOSS_COMBAT.STAGGER_TIME;

  // 画面揺れ
  bossShakeTimer =
    BOSS_COMBAT.SHAKE_DURATION;
  bossShakePower =
    BOSS_COMBAT.SHAKE_POWER;

  // ボスの攻撃を中断
  cancelBossAttack();

  // ヒットストップ
  if (typeof hitStopTimer !== "undefined") {
    hitStopTimer = Math.max(hitStopTimer, 0.08);
  }

  // 効果音
  if (typeof playSound === "function") {
    playSound("boss_hit");
  }

  console.log(
    "TUKURARETAMONO HIT! HP:",
    bossCombat.hp
  );

  // 撃破判定
  if (bossCombat.hp <= 0) {

    bossCombat.hp = 0;
    bossCombat.defeated = true;

    bossCombat.reactivating = false;
    bossCombat.reactivationTimer = 0;

    // 即座にクリアせず、Boss.jsの撃破演出を開始
    if (typeof startBossDefeat === "function") {
      startBossDefeat();
    } else {
      // 念のため演出関数がない場合の安全策
      clearTimer = CLEAR_WAIT_TIME;
      gameState = "stageclear";
    }

    return;

  }

  // 一定時間後に装置を復活させる
  bossCombat.reactivating = true;
  bossCombat.reactivationTimer =
    BOSS_COMBAT.REACTIVATE_TIME;

  // 浮遊装置の復活演出を開始
  if (typeof startFloatingDeviceRevival === "function") {
    startFloatingDeviceRevival();
  }

}


// ========================================
// 更新
// ========================================

function updateBossCombat(dt) {

  // ボスステージ外では初期化待ち
  if (!bossStageActive) {
    bossCombat.initialized = false;
    return;
  }

  // ステージ開始後、最初の更新で初期化
  if (!bossCombat.initialized) {
    initializeBossCombat();
  }

  // 撃破後は戦闘用タイマーを更新しない
  if (bossCombat.defeated) return;

  // ヒット演出
  if (bossCombat.hitFlash > 0) {
    bossCombat.hitFlash -= dt;
    if (bossCombat.hitFlash < 0) {
      bossCombat.hitFlash = 0;
    }
  }

  // ひるみ時間
  if (bossCombat.staggerTimer > 0) {
    bossCombat.staggerTimer -= dt;
    if (bossCombat.staggerTimer < 0) {
      bossCombat.staggerTimer = 0;
    }
  }

  // 装置復活待ち
  if (bossCombat.reactivating) {
    bossCombat.reactivationTimer -= dt;
    if (bossCombat.reactivationTimer <= 0) {
      reactivateBossBarrier();
    }
  }

}


// ========================================
// バリアと装置の再起動
// ========================================

function reactivateBossBarrier() {

  if (bossCombat.defeated) return;

  // 復活演出を完了し、装置とバリアを確定
  if (typeof finishFloatingDeviceRevival === "function") {
    finishFloatingDeviceRevival();
  } else {
    initializeFloatingDevices();
  }

  // バリア演出状態をリセット
  barrierBreakTimer = 0;
  barrierBreakStarted = false;
  barrierParticles = [];

  // ボスの装置監視数も初期状態に戻す
  if (ancientBoss) {
    ancientBoss.observedDeviceCount = DEVICE_TOTAL;
  }

  // 次の踏みつけに備える
  bossCombat.stompUsed = false;
  bossCombat.reactivating = false;
  bossCombat.reactivationTimer = 0;

  console.log("TUKURARETAMONO BARRIER REACTIVATED!");

}


// ========================================
// HPゲージ描画
// ========================================

function drawBossCombatHud() {

  if (!bossStageActive) return;
  if (!bossCombat.initialized) return;

  const x = BOSS_COMBAT.HUD_X;
  const y = BOSS_COMBAT.HUD_Y;
  const w = BOSS_COMBAT.HUD_WIDTH;
  const h = BOSS_COMBAT.HUD_HEIGHT;

  const ratio =
    bossCombat.hp / BOSS_COMBAT.MAX_HP;

  ctx.save();

  ctx.shadowColor = "#58eaff";
  ctx.shadowBlur = 16;

  ctx.fillStyle = "#101b35";
  ctx.fillRect(x - 4, y - 4, w + 8, h + 8);

  ctx.shadowBlur = 0;
  ctx.fillStyle = "#050b1a";
  ctx.fillRect(x, y, w, h);

  const gradient = ctx.createLinearGradient(
    x,
    y,
    x + w,
    y
  );

  gradient.addColorStop(0, "#35dfff");
  gradient.addColorStop(0.5, "#9bf8ff");
  gradient.addColorStop(1, "#547aff");

  ctx.shadowColor = "#56dfff";
  ctx.shadowBlur = 12;
  ctx.fillStyle = gradient;
  ctx.fillRect(x, y, w * ratio, h);

  ctx.shadowBlur = 0;
  ctx.strokeStyle = "rgba(180,245,255,0.5)";
  ctx.lineWidth = 2;

  for (let i = 1; i < BOSS_COMBAT.MAX_HP; i++) {
    const px = x + w * i / BOSS_COMBAT.MAX_HP;
    ctx.beginPath();
    ctx.moveTo(px, y);
    ctx.lineTo(px, y + h);
    ctx.stroke();
  }

  ctx.strokeStyle = "#8beeff";
  ctx.lineWidth = 2;
  ctx.strokeRect(x - 4, y - 4, w + 8, h + 8);

  ctx.textAlign = "center";
  ctx.textBaseline = "bottom";
  ctx.font = "bold 13px monospace";
  ctx.fillStyle = "#b9f7ff";
  ctx.shadowColor = "#35dfff";
  ctx.shadowBlur = 8;

  ctx.fillText(
    "T U K U R A R E T A M O N O",
    320,
    y - 9
  );

  ctx.textAlign = "right";
  ctx.font = "bold 12px monospace";
  ctx.fillStyle = "#ffffff";

  ctx.fillText(
    bossCombat.hp + " / " + BOSS_COMBAT.MAX_HP,
    x + w,
    y + h + 17
  );

  ctx.restore();

}