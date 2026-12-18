
// ========================================
// ゲーム全体の流れ
// ========================================

let gameState = "title";
let score = 0;


// ========================================
// Wave 1の敵を出現させる
// ========================================

function spawnWave() {

  enemies.length = 0;

  // 壊れる壁をリセット
  resetWalls(1);

  // Wave 1の敵データ
  const currentWave = STAGE1_DATA.waves[0];

  const spawnList = [];

  for (const group of currentWave) {
    for (let i = 0; i < group.count; i++) {
      spawnList.push(group.type);
    }
  }

  // 敵をステージ全体に配置
  const margin = 180;
  const usableWidth = STAGE_W - margin * 2;
  const spacing = usableWidth / Math.max(spawnList.length, 1);

  for (let i = 0; i < spawnList.length; i++) {

    const type = spawnList[i];
    const vx = i % 2 === 0 ? 120 : -120;

    const rawX = margin + spacing * (i + 0.5);

    const enemyW = 32;
    const enemyH = 32;

    const x = typeof findNonOverlappingSpawnX === "function"
      ? findNonOverlappingSpawnX(rawX, enemyW, enemies)
      : rawX;

    let startY;

    if (type === "flyer") {
      startY = 100;
    } else {
      startY = findEnemySpawnY(x, enemyH, enemyW);
    }

    const enemy = createEnemy(x, vx, type, startY);
    enemies.push(enemy);
  }
}


// ========================================
// ゲームを最初の値に戻す
// ========================================

function resetGame() {

  resetPlayer();

  camera.x = 0;

  // ゲーム開始直後の無敵時間
  player.hitTimer = 1.5;

  resetBullets();

  score = 0;

  // 回復アイテム
  healItems = [];
  healEffects = [];

  // コンボ
  combo = 0;
  comboTimer = 0;
  comboPulse = 0;
  comboBreakEffects = [];

  // 撃破エフェクト
  defeatEffects = [];

  hitStopTimer = 0;

  spawnWave();

  
}


// ========================================
// ゲーム開始
// ========================================

function startGame() {

  resetGame();

  gameState = "play";
}
