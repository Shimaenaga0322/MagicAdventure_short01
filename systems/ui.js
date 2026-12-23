

// ========================================
// メッセージ表示
// ========================================

function drawMessage(text, sub) {

  ctx.fillStyle = "#e8eeff";
  ctx.textAlign = "center";

  ctx.font = "32px sans-serif";
  ctx.fillText(text, VIEW_W / 2, 150);

  ctx.font = "16px sans-serif";
  ctx.fillText(sub, VIEW_W / 2, 190);

  ctx.textAlign = "left";
  ctx.font = "14px monospace";

}


// ========================================
// ゲームオーバー画面
// ========================================

function drawGameOver() {

  ctx.fillStyle = "rgba(5, 10, 25, 0.75)";
  ctx.fillRect(0, 0, VIEW_W, VIEW_H);

  ctx.save();

  ctx.textAlign = "center";
  ctx.textBaseline = "middle";

  ctx.shadowColor = "#ff6b8a";
  ctx.shadowBlur = 20;

  ctx.fillStyle = "#ffffff";
  ctx.font = "bold 42px serif";

  ctx.fillText(
    "GAME OVER",
    VIEW_W / 2,
    VIEW_H / 2 - 40
  );

  ctx.shadowBlur = 0;
  ctx.fillStyle = "#ffe7a3";
  ctx.font = "20px sans-serif";

  ctx.fillText(
    "SCORE : " + score,
    VIEW_W / 2,
    VIEW_H / 2 + 15
  );

  ctx.fillStyle = "#b9d8e8";
  ctx.font = "15px sans-serif";

  ctx.fillText(
    "PRESS ENTER TO RETRY",
    VIEW_W / 2,
    VIEW_H / 2 + 75
  );

  ctx.restore();

}


// ========================================
// ポーズ画面
// ========================================

function drawPause() {

  ctx.fillStyle = "rgba(5, 10, 25, 0.75)";
  ctx.fillRect(0, 0, VIEW_W, VIEW_H);

  ctx.save();

  ctx.textAlign = "center";
  ctx.textBaseline = "middle";

  ctx.shadowColor = "#8ceee9";
  ctx.shadowBlur = 25;

  ctx.fillStyle = "#ffffff";
  ctx.font = "bold 42px serif";

  ctx.fillText(
    "PAUSED",
    VIEW_W / 2,
    VIEW_H / 2 - 55
  );

  ctx.shadowBlur = 8;
  ctx.fillStyle = "#b9d8e8";
  ctx.font = "16px serif";

  ctx.fillText(
    "GAME PAUSED",
    VIEW_W / 2,
    VIEW_H / 2 - 5
  );

  ctx.shadowBlur = 12;
  ctx.fillStyle = "#ffe7a3";
  ctx.font = "bold 16px sans-serif";

  ctx.fillText(
    "PRESS P TO RESUME",
    VIEW_W / 2,
    VIEW_H / 2 + 40
  );

  // タイトルへ戻るボタン
  ctx.shadowBlur = 15;
  ctx.shadowColor = "#8ceee9";
  ctx.fillStyle = "#8ceee9";
  ctx.font = "bold 17px sans-serif";

  ctx.fillText(
    "[ TITLE SCREEN ]",
    VIEW_W / 2,
    VIEW_H / 2 + 85
  );

  ctx.restore();

}



 // ========================================
 // ゲームクリア画面
 // ========================================

function drawStageClear() {

  ctx.fillStyle = "rgba(5, 10, 25, 0.75)";
  ctx.fillRect(0, 0, VIEW_W, VIEW_H);

  ctx.save();

  ctx.textAlign = "center";
  ctx.textBaseline = "middle";

  // メインタイトル
  ctx.shadowColor = "#8ceee9";
  ctx.shadowBlur = 25;

  ctx.fillStyle = "#ffffff";
  ctx.font = "bold 42px serif";

  ctx.fillText(
    "GAME CLEAR!",
    VIEW_W / 2,
    VIEW_H / 2 - 40
  );

  // サブタイトル
  ctx.shadowBlur = 8;
  ctx.fillStyle = "#b9d8e8";
  ctx.font = "16px serif";

  ctx.fillText(
    "CONGRATULATIONS!",
    VIEW_W / 2,
    VIEW_H / 2 + 15
  );

  // 自動でタイトルに戻る案内
  ctx.shadowBlur = 12;
  ctx.shadowColor = "#ffe7a3";

  ctx.fillStyle = "#ffe7a3";
  ctx.font = "bold 14px sans-serif";

  ctx.fillText(
    "RETURNING TO TITLE...",
    VIEW_W / 2,
    VIEW_H / 2 + 75
  );

  ctx.restore();

}



// ========================================
// タイトル画面
// ========================================


function drawTitle() {

  ctx.fillStyle = "rgba(5, 10, 25, 0.75)";
  ctx.fillRect(0, 0, VIEW_W, VIEW_H);

  ctx.save();

  ctx.textAlign = "center";
  ctx.textBaseline = "middle";

  // タイトル
  ctx.shadowColor = "#8ceee9";
  ctx.shadowBlur = 25;

  ctx.fillStyle = "#ffffff";
  ctx.font = "bold 42px serif";

  ctx.fillText(
    "MAGIC ADVENTURE",
    VIEW_W / 2,
    VIEW_H / 2 - 55
  );

  // SHORT VERSION
  ctx.shadowBlur = 12;
  ctx.shadowColor = "#ffe7a3";

  ctx.fillStyle = "#ffe7a3";
  ctx.font = "bold 13px sans-serif";

  ctx.fillText(
    "✧ SHORT VERSION ✧",
    VIEW_W / 2,
    VIEW_H / 2 - 15
  );

  // サブタイトル
  ctx.shadowBlur = 8;
  ctx.shadowColor = "#8ceee9";

  ctx.fillStyle = "#b9d8e8";
  ctx.font = "16px serif";

  ctx.fillText(
    "A MYSTIC WORLD",
    VIEW_W / 2,
    VIEW_H / 2 + 20
  );

  // スタート案内
  ctx.shadowBlur = 12;
  ctx.shadowColor = "#ffe7a3";

  ctx.fillStyle = "#ffe7a3";
  ctx.font = "bold 17px sans-serif";

  ctx.fillText(
    "PRESS ENTER TO START",
    VIEW_W / 2,
    VIEW_H / 2 + 85
  );

  ctx.restore();

}



// ========================================
// ステージ選択画面
// ========================================

function drawStageSelect() {

  ctx.fillStyle = "rgba(5, 10, 25, 0.88)";
  ctx.fillRect(0, 0, VIEW_W, VIEW_H);

  ctx.save();

  ctx.textAlign = "center";
  ctx.textBaseline = "middle";

  // タイトル
  ctx.shadowColor = "#8ceee9";
  ctx.shadowBlur = 18;

  ctx.fillStyle = "#ffffff";
  ctx.font = "bold 30px serif";

  ctx.fillText(
    "SELECT STAGE",
    VIEW_W / 2,
    55
  );

  ctx.shadowBlur = 0;

  ctx.fillStyle = "#b9d8e8";
  ctx.font = "12px serif";

  ctx.fillText(
    "CHOOSE YOUR ADVENTURE",
    VIEW_W / 2,
    85
  );


  // ----------------------------------------
  // ステージ選択カード
  // ----------------------------------------

  const stages = [
    {
      id: "tutorial",
      title: "01  TUTORIAL STAGE",
      description: "Explore the ancient ruins.",
      status: "AVAILABLE"
    },
    {
      id: "boss",
      title: "02  BOSS STAGE",
      description: "Challenge a mysterious guardian.",
      status: "IN DEVELOPMENT"
    }
  ];

  const cardY = [120, 205];

  for (let i = 0; i < stages.length; i++) {

    const stage = stages[i];

    const selected = selectedStage === stage.id;

    const x = 100;
    const y = cardY[i];
    const w = 440;
    const h = 65;

    // カード背景
    ctx.fillStyle = selected
      ? "rgba(80, 100, 130, 0.45)"
      : "rgba(20, 35, 60, 0.65)";

    ctx.fillRect(x, y, w, h);

    // 枠
    ctx.strokeStyle = selected
      ? "#ffe7a3"
      : "rgba(185, 216, 232, 0.4)";

    ctx.lineWidth = selected ? 2 : 1;
    ctx.strokeRect(x, y, w, h);

    // 選択マーク
    if (selected) {

      ctx.fillStyle = "#ffe7a3";
      ctx.font = "bold 16px sans-serif";

      ctx.fillText(
        "▶",
        x + 20,
        y + h / 2
      );

    }

    // ステージ名
    ctx.textAlign = "left";

    ctx.fillStyle = "#ffffff";
    ctx.font = "bold 16px serif";

    ctx.fillText(
      stage.title,
      x + 45,
      y + 23
    );

    // 説明
    ctx.fillStyle = "#b9d8e8";
    ctx.font = "11px sans-serif";

    ctx.fillText(
      stage.description,
      x + 45,
      y + 45
    );

    // ステータス
    ctx.textAlign = "right";

    ctx.fillStyle = stage.id === "tutorial"
      ? "#a8e6c1"
      : "#d9bd7b";

    ctx.font = "bold 9px sans-serif";

    ctx.fillText(
      stage.status,
      x + w - 12,
      y + 18
    );

  }


  // 操作説明
  ctx.textAlign = "center";

  ctx.fillStyle = "#ffe7a3";
  ctx.font = "bold 12px sans-serif";

  ctx.fillText(
   "CLICK TO SELECT / CLICK AGAIN TO START",
    VIEW_W / 2,
    305
  );

  ctx.fillStyle = "#b9d8e8";
  ctx.font = "10px sans-serif";

  ctx.fillText(
    "ESC  BACK TO TITLE",
    VIEW_W / 2,
    330
  );

  ctx.restore();

}


// ========================================
// HUD
// ========================================

function drawHud() {

  ctx.save();

  const gold = "#d9bd7b";
  const paleGold = "#f5dfa9";
  const white = "#f0eee5";
  const blue = "#b9d8e8";


  // ----------------------------------------
  // パネル描画
  // ----------------------------------------

  function drawPanel(x, y, w, h) {

    ctx.fillStyle = "rgba(12, 24, 43, 0.38)";
    ctx.fillRect(x, y, w, h);

    ctx.strokeStyle = "rgba(217, 189, 123, 0.8)";
    ctx.lineWidth = 1.3;
    ctx.strokeRect(x, y, w, h);

    ctx.strokeStyle = "rgba(217, 189, 123, 0.3)";
    ctx.lineWidth = 1;
    ctx.strokeRect(x + 3, y + 3, w - 6, h - 6);

    const size = 8;

    ctx.strokeStyle = paleGold;
    ctx.lineWidth = 1.5;

    ctx.beginPath();
    ctx.moveTo(x, y + size);
    ctx.lineTo(x, y);
    ctx.lineTo(x + size, y);
    ctx.stroke();

    ctx.beginPath();
    ctx.moveTo(x + w - size, y);
    ctx.lineTo(x + w, y);
    ctx.lineTo(x + w, y + size);
    ctx.stroke();

    ctx.beginPath();
    ctx.moveTo(x, y + h - size);
    ctx.lineTo(x, y + h);
    ctx.lineTo(x + size, y + h);
    ctx.stroke();

    ctx.beginPath();
    ctx.moveTo(x + w - size, y + h);
    ctx.lineTo(x + w, y + h);
    ctx.lineTo(x + w, y + h - size);
    ctx.stroke();

  }


  // ----------------------------------------
  // 左側：スコア
  // ----------------------------------------

  const leftX = 10;
  const panelY = 10;
  const panelW = 150;
  const panelH = 90;

  drawPanel(leftX, panelY, panelW, panelH);

  ctx.textAlign = "left";

  ctx.font = "bold 9px serif";
  ctx.fillStyle = gold;
  ctx.fillText("✧ ADVENTURE ✧", leftX + 10, 27);

  ctx.font = "bold 20px monospace";
  ctx.fillStyle = paleGold;

  ctx.fillText(
    "SCORE",
    leftX + 10,
    51
  );

  ctx.font = "bold 15px monospace";
  ctx.fillStyle = white;

  ctx.fillText(
    String(score).padStart(6, "0"),
    leftX + 10,
    77
  );


  // ----------------------------------------
  // 右側：敵・HP
  // ----------------------------------------

  const rightX = VIEW_W - panelW - 10;

  drawPanel(rightX, panelY, panelW, 135);

  ctx.font = "bold 9px serif";
  ctx.fillStyle = gold;
  ctx.fillText("✧ STATUS ✧", rightX + 10, 27);

  // ----------------------------------------
// 敵・浮遊装置の残り数
// ----------------------------------------

ctx.font = "9px serif";
ctx.fillStyle = blue;

if (bossStageActive) {

  ctx.fillText(
    "DEVICES LEFT",
    rightX + 10,
    45
  );

  ctx.font = "bold 19px monospace";
  ctx.fillStyle = paleGold;

  ctx.fillText(
    getRemainingDevices() + " / " + DEVICE_TOTAL,
    rightX + 10,
    70
  );

} else {

  const remainingEnemies = enemies.filter(
    enemy => enemy.alive
  ).length;

  ctx.fillText(
    "ENEMIES LEFT",
    rightX + 10,
    45
  );

  ctx.font = "bold 23px monospace";
  ctx.fillStyle = paleGold;

  ctx.fillText(
    String(remainingEnemies).padStart(2, "0"),
    rightX + 10,
    70
  );

}

  ctx.strokeStyle = "rgba(217, 189, 123, 0.5)";
  ctx.beginPath();
  ctx.moveTo(rightX + 10, 76);
  ctx.lineTo(rightX + panelW - 10, 76);
  ctx.stroke();

  ctx.font = "9px serif";
  ctx.fillStyle = blue;
  ctx.fillText("VITALITY", rightX + 10, 91);

  ctx.fillStyle = "rgba(0, 0, 0, 0.5)";
  ctx.fillRect(rightX + 10, 100, panelW - 20, 7);

  const hpRate = Math.max(
    0,
    Math.min(1, player.hp / MAX_HP)
  );

  ctx.fillStyle = "#c96d83";

  ctx.fillRect(
    rightX + 10,
    100,
    (panelW - 20) * hpRate,
    7
  );

  ctx.strokeStyle = gold;
  ctx.lineWidth = 1;
  ctx.strokeRect(rightX + 10, 100, panelW - 20, 7);

  ctx.font = "10px monospace";
  ctx.fillStyle = white;

  ctx.fillText(
    "HP " + player.hp + " / " + MAX_HP,
    rightX + 10,
    125
  );


  // ----------------------------------------
  // 下部：操作説明
  // ----------------------------------------

  const controlText =
    "A / D・← / → MOVE    W / ↑ JUMP    S / CLICK SHOOT";

  ctx.font = "10px sans-serif";

  const controlWidth = ctx.measureText(controlText).width + 20;
  const controlX = (VIEW_W - controlWidth) / 2;
  const controlY = VIEW_H - 25;

  ctx.fillStyle = "rgba(12, 24, 43, 0.3)";
  ctx.fillRect(controlX, controlY, controlWidth, 18);

  ctx.strokeStyle = "rgba(217, 189, 123, 0.5)";
  ctx.lineWidth = 1;
  ctx.strokeRect(controlX, controlY, controlWidth, 18);

  ctx.textAlign = "center";
  ctx.fillStyle = white;

  ctx.fillText(
    controlText,
    VIEW_W / 2,
    controlY + 13
  );

  ctx.restore();

}
