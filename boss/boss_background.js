// ========================================
// BOSS STAGE BACKGROUND
// ボスステージ専用背景
// ========================================



const bossBgFar = new Image();
bossBgFar.src = "boss_bg_far.jpeg";

const bossBgMid = new Image();
bossBgMid.src = "boss_bg_mid.png";

const bossBgFront = new Image();
//bossBgFront.src = "boss_bg_front.png";



// ========================================
// 背景レイヤー描画
// ========================================

function drawBossBackgroundLayer(image, parallax) {

  if (!image.complete || image.naturalWidth === 0) return;

  const extraWidth = 180;

  const drawWidth = VIEW_W + extraWidth;
  const drawHeight = drawWidth * 9 / 16;

  // カメラ位置に応じて少しだけ移動
  const cameraProgress =
    camera.x / Math.max(1, STAGE_W - VIEW_W);

  const shift = extraWidth * parallax * cameraProgress;

  const x = -shift;
  const y = (VIEW_H - drawHeight) / 2;

  ctx.drawImage(
    image,
    x,
    y,
    drawWidth,
    drawHeight
  );
}


// ========================================
// 遠景・中景
// ========================================

function drawBossBackgroundBack() {

  if (!bossStageActive) return;

  drawBossBackgroundLayer(bossBgFar, 0.10);
  drawBossBackgroundLayer(bossBgMid, 0.35);
}


// ========================================
// 前景
// ========================================

function drawBossBackgroundFront() {

  if (!bossStageActive) return;

  drawBossBackgroundLayer(bossBgFront, 0.80);
}
