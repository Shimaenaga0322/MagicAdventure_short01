
// ========================================
// 背景画像の読み込み
// ========================================

const bgFar = new Image();
bgFar.src = "bg_far.jpeg";

const bgMid = new Image();
bgMid.src = "bg_mid.png";

const bgFront = new Image();
// bgFront.src = "bg_front.png";


// ========================================
// 背景レイヤーの設定
// ========================================

const backgroundLayers = [

  {
    image: bgFar,
    speed: 0.12
  },

  {
    image: bgMid,
    speed: 0.35
  },

  {
    image: bgFront,
    speed: 0.65
  }

];


// ========================================
// 背景を描画
// ========================================

function drawBackground() {

  // カメラが移動できる最大距離
  const maxScroll = Math.max(
    0,
    STAGE_W - VIEW_W
  );

  for (const layer of backgroundLayers) {

    // 画像の読み込み確認
    if (
      !layer.image.complete ||
      layer.image.naturalWidth === 0
    ) {
      continue;
    }

    // 内部画面サイズを基準にする
    const width =
      VIEW_W + maxScroll * layer.speed;

    const height = VIEW_H;

    // カメラに合わせて移動
    const x = -camera.x * layer.speed;

    ctx.drawImage(
      layer.image,
      x,
      0,
      width,
      height
    );

  }

}
