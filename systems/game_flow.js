
// ========================================
// ゲーム全体の流れ
// ========================================

let gameState = "title";
let score = 0;

// 選択中のステージ
let selectedStage = "tutorial";


// ========================================
// ステージ選択画面を開く
// ========================================

function openStageSelect() {

  selectedStage = "tutorial";

  gameState = "select";

}


function selectStage(stageName) {

  selectedStage = stageName;

}


function startSelectedStage() {

  if (selectedStage === "tutorial") {

    startTutorialStage();

  } else if (selectedStage === "boss") {

    startBossStage();

  }

}


// ========================================
// Tutorial Stage開始
// ========================================

// ========================================
// Tutorial Stage開始
// ========================================

function startTutorialStage() {

  // ボスステージの残留データを破棄
  cleanupBossStage();

  // Tutorialのマップを先に設定
  initializeStage();

  // ゲームデータを初期化
  resetGame();

  gameState = "play";

}

// ========================================
// Boss Stage開始
// ========================================

function startBossStage() {

  // 前回のボス戦データを破棄
  cleanupBossStage();

  // プレイヤー初期化
  resetPlayer();

  camera.x = 0;

  player.hitTimer = 1.5;

  // 弾をリセット
  resetBullets();

  // スコア
  score = 0;

  // 回復アイテム
  healItems = [];
  healEffects = [];

  // コンボ
  combo = 0;
  comboTimer = 0;
  comboPulse = 0;
  comboBreakEffects = [];

  // エフェクト
  defeatEffects = [];
  hitStopTimer = 0;

  // 敵
  enemies.length = 0;

  // ボスステージ初期化
  initializeBossStage();

  // 登場演出開始
  startBossIntro();

}


// ========================================
// Wave 1の敵を出現させる
// ========================================

function spawnWave() {

  enemies.length = 0;

  resetWalls(1);

  const currentWave = STAGE1_DATA.waves[0];

  const spawnList = [];

  for (const group of currentWave) {

    for (let i = 0; i < group.count; i++) {

      spawnList.push(group.type);

    }

  }

  const margin = 180;

  const usableWidth = STAGE_W - margin * 2;

  const spacing =
    usableWidth / Math.max(spawnList.length, 1);

  for (let i = 0; i < spawnList.length; i++) {

    const type = spawnList[i];

    const vx = i % 2 === 0 ? 120 : -120;

    const rawX = margin + spacing * (i + 0.5);

    const enemyW = 32;
    const enemyH = 32;

    const x =
      typeof findNonOverlappingSpawnX === "function"
        ? findNonOverlappingSpawnX(rawX, enemyW, enemies)
        : rawX;

    let startY;

    if (type === "flyer") {

      startY = 100;

    } else {

      startY = findEnemySpawnY(x, enemyH, enemyW);

    }

    const enemy = createEnemy(
      x,
      vx,
      type,
      startY
    );

    enemies.push(enemy);

  }

}


// ========================================
// ゲームを最初の値に戻す
// ========================================

function resetGame() {

  resetPlayer();

  camera.x = 0;

  player.hitTimer = 1.5;

  resetBullets();

  score = 0;

  healItems = [];
  healEffects = [];

  combo = 0;
  comboTimer = 0;
  comboPulse = 0;
  comboBreakEffects = [];

  defeatEffects = [];

  hitStopTimer = 0;

  spawnWave();

}


// ========================================
// ゲーム開始（互換用）
// ========================================

function startGame() {

  startTutorialStage();

}
