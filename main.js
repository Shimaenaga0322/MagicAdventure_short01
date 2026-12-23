
// ========================================
// クリック操作
// ========================================

canvas.addEventListener("pointerdown", (event) => {

  const rect = canvas.getBoundingClientRect();

  const mouseX = (event.clientX - rect.left) * (640 / rect.width);
  const mouseY = (event.clientY - rect.top) * (360 / rect.height);

  // タイトル
  if (gameState === "title") {
    openStageSelect();
    return;
  }

  // ゲームオーバー
  if (gameState === "gameover") {
    cleanupBossStage();
    gameState = "title";
    return;
  }

  // ポーズ画面
  if (gameState === "pause") {

    if (
      mouseX >= 180 &&
      mouseX <= 460 &&
      mouseY >= 250 &&
      mouseY <= 310
    ) {
      cleanupBossStage();
      gameState = "title";
    }

    return;
  }

  // ステージ選択
  if (gameState === "select") {

    // Tutorialカード
    if (
      mouseX >= 100 &&
      mouseX <= 540 &&
      mouseY >= 120 &&
      mouseY <= 185
    ) {

      if (selectedStage === "tutorial") {
        startSelectedStage();
      } else {
        selectStage("tutorial");
      }

      return;
    }

    // Bossカード
    if (
      mouseX >= 100 &&
      mouseX <= 540 &&
      mouseY >= 205 &&
      mouseY <= 270
    ) {

      if (selectedStage === "boss") {
        startSelectedStage();
      } else {
        selectStage("boss");
      }

      return;
    }

  }

});

ctx.imageSmoothingEnabled = false;


// ========================================
// クリア画面の表示時間
// ========================================

let clearTimer = 0;
const CLEAR_WAIT_TIME = 3;


// ========================================
// 更新
// ========================================

function update(dt) {

  // 画面揺れ更新
  updateBossShake(dt);

  // BGM更新
  updateBGM();

    // ボス撃破演出
  if (gameState === "bossDefeat") {
    updateBossDefeat(dt);
    return;
  }

  // ボス登場イントロ
  if (gameState === "bossIntro") {
    updateBossIntro(dt);
    return;
  }

  if (gameState === "gameover") {
  if (currentBGMKey !== "gameover") {
    playBGM("gameover", false);
  }
  return;
}

  if (gameState === "stageclear") {

    clearTimer -= dt;

    if (clearTimer <= 0) {
      gameState = "title";
    }

    return;
  }

  if (gameState !== "play") {
    return;
  }

  // ヒットストップ
  if (hitStopTimer > 0) {
    hitStopTimer -= dt;
    return;
  }

  const prevBottom = player.y + player.h;

  // プレイヤーと敵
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

  // 当たり判定
  collideWithEnemies(prevBottom);

  updateBullets(dt);
  updateFloatingDevices(dt);
  updateBossVisual(dt);
  updateBossCombat(dt);
  updateBossAttacks(dt);
  updateFloatingDeviceEffects(dt);
  updateDevTool();

  collideBulletsWithDevices();
  collideBullets();
  

  if (typeof collideWithBoss === "function") {
    collideWithBoss(prevBottom);
  }

  // ゲームオーバー
  if (player.hp <= 0) {
    gameState = "gameover";
    return;
  }

  // クリア判定
  const bossAlive =
    typeof boss === "object" &&
    boss !== null &&
    boss.alive;

  if (
    !bossStageActive &&
    enemies.length === 0 &&
    !bossAlive
  ) {
    gameState = "stageclear";
  }

}


// ========================================
// 描画
// ========================================

function draw() {

  ctx.setTransform(2, 0, 0, 2, 0, 0);
  ctx.clearRect(0, 0, 640, 360);

  // ========================================
  // 背景
  // ========================================

  if (bossStageActive) {
    drawBossBackgroundBack();
  } else {
    drawBackground();
  }

  ctx.save();

  // ========================================
  // 画面揺れ
  // ========================================

  let shakeX = 0;
  let shakeY = 0;

  if (bossShakeTimer > 0) {

    shakeX =
      (Math.random() - 0.5) * bossShakePower;

    shakeY =
      (Math.random() - 0.5) * bossShakePower;

  }

  ctx.translate(-camera.x + shakeX, shakeY);

  // ========================================
  // ワールド座標の描画
  // ========================================

  if (bossIntroActive) {

    // 浮遊装置
    drawFloatingDevices();

    // 浮遊装置の破壊エフェクト
    drawFloatingDeviceEffects();

    // ステージブロック
    drawStage();

    // 登場エフェクト
    if (typeof drawBossIntroWorld === "function") {
      drawBossIntroWorld();
    }

    // ボス本体
    drawAncientBoss();

  } else {

    // ボス本体
    drawAncientBoss();

    // ステージブロック
    drawStage();

    // 浮遊装置
    drawFloatingDevices();

    // 浮遊装置の破壊エフェクト
    drawFloatingDeviceEffects();

  }

  // ========================================
  // プレイヤー・敵など
  // ========================================

  if (
  gameState !== "title" &&
  gameState !== "select" &&
  gameState !== "bossDefeat"
) {

    drawPlayer();

    drawBossAttacks();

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
  // 前景
  // ========================================

  if (bossStageActive) {
    drawBossBackgroundFront();
  }

  // ========================================
  // イントロの画面固定演出
  // ========================================

  if (typeof drawBossIntroOverlay === "function") {
    drawBossIntroOverlay();
  }

  // ========================================
  // 通常UI
  // ========================================

  if (gameState === "title") {
    drawTitle();
  }

  if (gameState === "select") {
    drawStageSelect();
  }

  if (
    gameState === "play" ||
    gameState === "pause" ||
    gameState === "stageclear" ||
    gameState === "gameover"
  ) {

    drawHud();

    // ボスHUD
    if (typeof drawBossHud === "function") {
      drawBossHud();
    }

    // ASTRALIS体力バー
    if (typeof drawBossCombatHud === "function") {
      drawBossCombatHud();
    }
  }

  if (gameState === "play") {
    drawCombo();
    drawComboBreakEffects();
    drawAim();
  }

  if (gameState === "stageclear") {
    drawStageClear();
  }

  if (gameState === "gameover") {
    drawGameOver();
  }

  if (gameState === "pause") {
    drawPause();
  }

  drawDevTool();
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
// キーボード操作
// ========================================

document.addEventListener("keydown", (e) => {

  // タイトル
  if (gameState === "title") {

    if (e.code === "Enter") {
      openStageSelect();
    }

    return;
  }

  // ステージ選択
  if (gameState === "select") {

    if (
      e.code === "ArrowUp" ||
      e.code === "ArrowDown"
    ) {

      e.preventDefault();

      selectedStage =
        selectedStage === "tutorial"
          ? "boss"
          : "tutorial";

    }

    if (e.code === "Enter") {
      startSelectedStage();
    }

    if (e.code === "Escape") {
      gameState = "title";
    }

    return;
  }

  // ゲームオーバー
  if (gameState === "gameover") {

    if (e.code === "Enter") {

      cleanupBossStage();

      gameState = "title";

    }

    return;
  }

  // ポーズ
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
