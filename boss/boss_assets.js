
// ========================================
// BOSS ASSETS
// TUKURARETAMONO 画像素材管理
// ========================================


// ========================================
// 画像読み込み
// ========================================

function loadBossImage(src, name) {

  const image = new Image();

  image.onload = () => {
    console.log(
      `Boss asset loaded: ${name}`,
      image.width,
      image.height
    );
  };

  image.onerror = () => {
    console.error(
      `Boss asset failed: ${name}`,
      image.src
    );
  };

  image.src = src;

  return image;
}


// ========================================
// ボス画像一覧
// ========================================

const BOSS_ASSETS = {

  // 中央コア
  core: loadBossImage(
    "boss_core.png",
    "core"
  ),

  // 内側装甲
  innerArmor: loadBossImage(
    "boss_inner_armor.png",
    "innerArmor"
  ),

  // 中央リング
  ring: loadBossImage(
    "boss_ring.png",
    "ring"
  ),

  // 外側装甲
  outerArmor: loadBossImage(
    "boss_outer_armor.png",
    "outerArmor"
  ),

  // 補助装置9種類
  devices: loadBossImage(
    "boss_device.png",
    "devices"
  )

};


// ========================================
// 補助装置の切り出し設定
// 3×3の9分割
// ========================================

const BOSS_DEVICE_PARTS = [];

const DEVICE_SHEET_SIZE = 1024;
const DEVICE_GRID_SIZE = 3;
const DEVICE_CELL_SIZE =
  DEVICE_SHEET_SIZE / DEVICE_GRID_SIZE;


for (let row = 0; row < DEVICE_GRID_SIZE; row++) {

  for (let col = 0; col < DEVICE_GRID_SIZE; col++) {

    BOSS_DEVICE_PARTS.push({

      index: row * DEVICE_GRID_SIZE + col,

      sx: col * DEVICE_CELL_SIZE,
      sy: row * DEVICE_CELL_SIZE,

      sw: DEVICE_CELL_SIZE,
      sh: DEVICE_CELL_SIZE

    });

  }

}


// ========================================
// 補助装置を1個描画する
// ========================================

function drawBossDevice(
  index,
  x,
  y,
  size,
  rotation = 0,
  alpha = 1
) {

  const image = BOSS_ASSETS.devices;

  if (!image.complete || image.naturalWidth === 0) {
    return;
  }

  const part = BOSS_DEVICE_PARTS[index];

  if (!part) return;

  ctx.save();

  ctx.globalAlpha = alpha;

  // 装置の中心を基準にする
  ctx.translate(x, y);

  // 回転
  ctx.rotate(rotation);

  // 画像を切り出して描画
  ctx.drawImage(

    image,

    part.sx,
    part.sy,
    part.sw,
    part.sh,

    -size / 2,
    -size / 2,
    size,
    size

  );

  ctx.restore();

}
