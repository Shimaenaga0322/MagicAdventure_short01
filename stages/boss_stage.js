
// ========================================
// BOSS STAGE
// 古代遺跡・機械神殿
// ========================================

let bossStageActive = false;


// ========================================
// Boss Stage専用マップ
// ========================================

const BOSS_STAGE_MAP = createMap([

  // 左側の足場
  [6, 3, 7],
  [5, 8, 11],

  // 中央の神殿周辺
  [6, 13, 17],
  [5, 17, 21],
  [6, 21, 25],

  // 右側の機械施設
  [5, 28, 32],
  [6, 33, 37],

]);


// ========================================
// Boss Stage 初期化
// ========================================

function initializeBossStage() {

  // 念のため古い状態を破棄
  cleanupBossStage();

  bossStageActive = true;

  map = BOSS_STAGE_MAP;

  camera.x = 0;

  player.x = 80;
  player.y = floor.y - player.h;

  player.vx = 0;
  player.vy = 0;

  // 浮遊装置を初期化
  initializeFloatingDevices();

  // ボスを初期化
  initializeBoss();

  console.log("Boss Stage initialized!");

}


// ========================================
// Boss Stage 終了・完全リセット
// ========================================

function cleanupBossStage() {

  // ------------------------------------
  // ステージ状態
  // ------------------------------------

  bossStageActive = false;


  // ------------------------------------
  // ボス本体
  // ------------------------------------

  ancientBoss = null;


  // ------------------------------------
  // バリア演出
  // ------------------------------------

  if (typeof barrierBreakTimer !== "undefined") {
    barrierBreakTimer = 0;
  }

  if (typeof barrierBreakStarted !== "undefined") {
    barrierBreakStarted = false;
  }

  if (typeof barrierParticles !== "undefined") {
    barrierParticles = [];
  }


  // ------------------------------------
  // 浮遊装置
  // ------------------------------------

  if (typeof resetFloatingDevices === "function") {
    resetFloatingDevices();
  }


  // ------------------------------------
  // ボス攻撃
  // ------------------------------------

  if (typeof bossAttackState !== "undefined") {

    bossAttackState.phase = "wait";
    bossAttackState.timer = 2.5;
    bossAttackState.cooldown = 2.5;
    bossAttackState.targetY = 180;
    bossAttackState.hitPlayer = false;

  }

  if (typeof homingProjectiles !== "undefined") {
    homingProjectiles = [];
  }

  if (typeof homingAttackTimer !== "undefined") {
    homingAttackTimer = 4;
  }

  if (typeof homingShotCount !== "undefined") {
    homingShotCount = 0;
  }

  if (typeof homingShotTimer !== "undefined") {
    homingShotTimer = 0;
  }

  if (typeof homingAttackActive !== "undefined") {
    homingAttackActive = false;
  }


  // ------------------------------------
  // 登場イントロ
  // ------------------------------------

  if (typeof bossIntroActive !== "undefined") {
    bossIntroActive = false;
  }

  if (typeof bossIntroTimer !== "undefined") {
    bossIntroTimer = 0;
  }

  if (typeof bossIntroReveal !== "undefined") {
    bossIntroReveal = 0;
  }

  if (typeof bossIntroRiftParticles !== "undefined") {
    bossIntroRiftParticles = [];
  }

  if (typeof bossIntroLightningBolts !== "undefined") {
    bossIntroLightningBolts = [];
  }

  if (typeof bossIntroLightningTimer !== "undefined") {
    bossIntroLightningTimer = 0;
  }


  // ------------------------------------
  // カメラ
  // ------------------------------------

  camera.x = 0;

  console.log("Boss Stage cleaned up!");

}
