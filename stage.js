
const canvas = document.getElementById("stage");
const ctx = canvas.getContext("2d");

// ========================================
// ゲーム内部の画面サイズ
// ========================================

const VIEW_W = 640;
const VIEW_H = 360;

// ========================================
// ステージの基本設定
// ========================================

const TILE = 40;
const MAP_COLS = 40;
const MAP_ROWS = 9;

const STAGE_W = MAP_COLS * TILE;

const floor = { y: 320 };

const camera = { x: 0 };


// ========================================
// 地面画像の読み込み
// ========================================

const stageTileImage = new Image();
stageTileImage.src = "tile.png";


// ========================================
// タイル素材の位置
// ========================================

const TOP_TILES = {

  normal: [24, 73, 228, 184],
  cracked: [272, 73, 232, 184],
  moss: [520, 56, 232, 201],
  rune: [768, 73, 232, 184]

};

const BODY_TILES = {

  normal: [24, 520, 228, 232],
  cracked: [272, 520, 232, 232],
  moss: [520, 520, 232, 232],
  rune: [768, 520, 232, 232]

};


// ========================================
// マップを作る補助関数
// ========================================

function createMap(platforms = []) {

  const rows = Array.from(
    { length: MAP_ROWS },
    () => Array(MAP_COLS).fill(".")
  );

  rows[MAP_ROWS - 1].fill("#");

  for (const [row, start, end] of platforms) {

    for (let col = start; col < end; col++) {

      if (
        row >= 0 &&
        row < MAP_ROWS - 1 &&
        col >= 0 &&
        col < MAP_COLS
      ) {
        rows[row][col] = "#";
      }

    }

  }

  return rows.map(row => row.join(""));

}


// ========================================
// 現在のマップ
// ========================================

let map = null;


// ========================================
// 最初のマップを設定
// ========================================

function initializeStage() {
  setStageMap(1);
}


// ========================================
// ウェーブに合わせて地形を変更
// ========================================

function setStageMap(wave) {

  const index = wave - 1;

  if (
    index < 0 ||
    index >= STAGE1_DATA.maps.length
  ) {
    return;
  }

  map = STAGE1_DATA.maps[index];

}


// ========================================
// ブロックの場所を配列にする
// ========================================

function blocksOf() {

  const blocks = [];

  if (!map) return blocks;

  for (let row = 0; row < map.length; row++) {

    for (let col = 0; col < map[row].length; col++) {

      if (map[row][col] === "#") {

        blocks.push({
          x: col * TILE,
          y: row * TILE,
          w: TILE,
          h: TILE
        });

      }

    }

  }

  return blocks;

}


// ========================================
// 地面タイルを描く
// ========================================

function drawTileImage(source, x, y) {

  const [sx, sy, sw, sh] = source;

  ctx.drawImage(
    stageTileImage,
    sx,
    sy,
    sw,
    sh,
    x,
    y,
    TILE,
    TILE
  );

}


// ========================================
// タイルの種類を決める
// ========================================

function getTileVariant(row, col, isTop) {

  const pattern = (col * 7 + row * 3) % 20;

  if (pattern === 8 || pattern === 17) {
    return "rune";
  }

  if (pattern === 5 || (isTop && pattern === 12)) {
    return "moss";
  }

  if (pattern === 2 || pattern === 14) {
    return "cracked";
  }

  return "normal";

}


// ========================================
// 敵の安全な出現位置を探す
// ========================================

function findEnemySpawnY(x, enemyHeight = 32, enemyWidth = 32) {

  const blocks = blocksOf();

  const groundBlocks = blocks.filter(block => {

    const overlapX =
      x + enemyWidth > block.x &&
      x < block.x + block.w;

    return overlapX;

  });

  const candidates = groundBlocks
    .filter(block => block.y >= 0)
    .sort((a, b) => a.y - b.y);

  for (const block of candidates) {

    const spawnY = block.y - enemyHeight;

    const blocked = blocks.some(other => {

      if (other === block) return false;

      return (
        x < other.x + other.w &&
        x + enemyWidth > other.x &&
        spawnY < other.y + other.h &&
        spawnY + enemyHeight > other.y
      );

    });

    if (!blocked) {
      return spawnY;
    }

  }

  return floor.y - enemyHeight;

}


// ========================================
// カメラをプレイヤーに追従させる
// ========================================

function updateCamera() {

  // プレイヤーを画面中央に配置
  camera.x =
    player.x + player.w / 2 - VIEW_W / 2;

  // 左端
  if (camera.x < 0) {
    camera.x = 0;
  }

  // 右端
  const maxCameraX = Math.max(
    0,
    STAGE_W - VIEW_W
  );

  if (camera.x > maxCameraX) {
    camera.x = maxCameraX;
  }

}


// ========================================
// ステージを描く
// ========================================

function drawStage() {

  if (!stageTileImage.complete || stageTileImage.naturalWidth === 0) {

    ctx.fillStyle = "#203060";

    for (const b of blocksOf()) {
      ctx.fillRect(b.x, b.y, b.w, b.h);
    }

    return;
  }

  ctx.imageSmoothingEnabled = false;

  if (!map) return;

  for (let row = 0; row < map.length; row++) {

    for (let col = 0; col < map[row].length; col++) {

      if (map[row][col] !== "#") continue;

      const x = col * TILE;
      const y = row * TILE;

      const isTop =
        row === 0 ||
        map[row - 1][col] !== "#";

      const variant = getTileVariant(row, col, isTop);

      const source = isTop
        ? TOP_TILES[variant]
        : BODY_TILES[variant];

      drawTileImage(source, x, y);

    }

  }

}
