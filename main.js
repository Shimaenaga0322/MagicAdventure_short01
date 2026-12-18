
// ========================================
// クリックでもゲーム開始・リスタート
// ========================================

canvas.addEventListener("pointerdown", () => {

  if (
    gameState === "title" ||
    gameState === "gameover" ||
    gameState === "stageclear"
  ) {
    startGame();
  }

});

ctx.imageSmoothingEnabled = false;


// ========================================
// ゲーム全体の更新
// ========================================

function update(dt) {

  // プレイ中でなければ動かさない
  if (gameState !== "play") {
    return;
  }

  // ========================================
  // ヒットストップ
  // ========================================

  if (hitStopTimer > 0) {
    hitStopTimer -= dt;
    return;
  }

  // プレイヤーの前回の足元を記録
  const prevBottom = player.y + player.h;


  // ========================================
  // プレイヤーと敵を動かす
  // ========================================

  updatePlayer(dt);

  updateCamera();

  updateCombo(dt);

  updateEnemies(dt);

  if (typeof updateBoss === "function") {
    updateBoss(dt);
  }

  updateHealItems(dt);
  updateHealEffects(dt);
  updateDefeatEffects(dt);


  // ========================================
  // 当たり判定
  // ========================================

  collideWithEnemies(prevBottom);



  updateBullets(dt);
  collideBullets();

  if (typeof collideWithBoss === "function") {
    collideWithBoss(prevBottom);
  }


  // ========================================
  // ゲームオーバー判定
  // ========================================

  if (player.hp <= 0) {
    gameState = "gameover";
    return;
  }


  // ========================================
  // 敵を全滅させたらクリア
  // ========================================

  const bossAlive =
    typeof boss === "object" &&
    boss !== null &&
    boss.alive;

  if (enemies.length === 0 && !bossAlive) {
    gameState = "stageclear";
    return;
  }

}


// ========================================
// 描画：ゲーム画面を描く
// ========================================

function draw() {

  // 1280×720の描画領域を640×360の座標で扱う
  ctx.setTransform(2, 0, 0, 2, 0, 0);

  ctx.clearRect(0, 0, 640, 360);


  // ========================================
  // 背景
  // ========================================

  drawBackground();

  ctx.save();

  let shakeX = 0;
  let shakeY = 0;

  if (
    typeof bossShakeTimer === "number" &&
    bossShakeTimer > 0
  ) {
    shakeX = (Math.random() - 0.5) * 8;
    shakeY = (Math.random() - 0.5) * 8;
  }

  ctx.translate(-camera.x + shakeX, shakeY);


  // ========================================
  // ステージとキャラクター
  // ========================================

  drawStage();

  if (gameState !== "title") {

    drawPlayer();

    drawHealItems();
    drawHealEffects();

  

    drawWalls();

    drawEnemies();

    if (typeof drawBoss === "function") {
      drawBoss();
    }

    if (typeof drawBossExtras === "function") {
      drawBossExtras();
    }

    drawDefeatEffects();

    drawBullets();

  }

  ctx.restore();


  // ========================================
  // 画面固定の描画
  // ========================================

  if (gameState === "title") {
    drawTitle();
  }

  if (gameState !== "title") {

    drawHud();

    if (typeof drawBossHud === "function") {
      drawBossHud();
    }

  }

  drawCombo();
  drawComboBreakEffects();


  // ========================================
  // ゲーム状態ごとのメッセージ
  // ========================================

  if (gameState === "stageclear") {
    drawStageClear();
  }

  if (gameState === "gameover") {
    drawGameOver();
  }

  if (gameState === "pause") {
    drawPause();
  }


  // ========================================
  // 照準
  // ========================================

  if (gameState === "play") {
    drawAim();
  }

}


// ========================================
// 時間管理
// ========================================

let last = performance.now();


// ========================================
// ゲームループ
// ========================================

function loop(now) {

  const dt = Math.min(
    (now - last) / 1000,
    0.033
  );

  last = now;

  update(dt);

  draw();

  requestAnimationFrame(loop);

}


// ========================================
// キーボードイベント
// ========================================

document.addEventListener("keydown", (e) => {

  if (e.code === "Enter") {

    if (
      gameState === "title" ||
      gameState === "gameover" ||
      gameState === "stageclear"
    ) {
      startGame();
    }

    return;
  }

  if (e.code === "KeyP") {

    if (gameState === "play") {
      gameState = "pause";
    } else if (gameState === "pause") {
      gameState = "play";
    }

    return;
  }

});


// ========================================
// ゲーム開始時にループを実行
// ========================================

initializeStage();

requestAnimationFrame(loop);
