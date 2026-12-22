
 // ========================================
 // DEV TOOL
 // MAGIC ADVENTURE DEBUG SYSTEM
 // ========================================

let devTool = {
  visible: false,
  invincible: false
};


// ========================================
// キー操作
// ========================================

document.addEventListener("keydown", (e) => {

  // F1：パネル開閉
  if (e.code === "F1") {
    e.preventDefault();
    devTool.visible = !devTool.visible;
  }

  if (!devTool.visible) return;

  // F2：HP無限
  if (e.code === "F2") {
    e.preventDefault();
    devTool.invincible = !devTool.invincible;
  }

  // F3：プレイヤー全回復
  if (e.code === "F3") {
    e.preventDefault();
    player.hp = MAX_HP;
    player.hitTimer = 0;
  }

  // F4：ボスHP全回復
  if (e.code === "F4") {
    e.preventDefault();

    if (typeof bossCombat !== "undefined") {
      bossCombat.hp = BOSS_COMBAT.MAX_HP;
      bossCombat.defeated = false;
    }
  }

  // F5：浮遊装置とバリア復活
  if (e.code === "F5") {
    e.preventDefault();

    if (typeof initializeFloatingDevices === "function") {
      initializeFloatingDevices();
    }

    if (typeof barrierBreakTimer !== "undefined") {
      barrierBreakTimer = 0;
    }

    if (typeof barrierBreakStarted !== "undefined") {
      barrierBreakStarted = false;
    }

    if (typeof barrierParticles !== "undefined") {
      barrierParticles = [];
    }

    if (typeof bossCombat !== "undefined") {
      bossCombat.stompUsed = false;
      bossCombat.reactivating = false;
      bossCombat.reactivationTimer = 0;
    }

    if (typeof ancientBoss !== "undefined" && ancientBoss) {
      ancientBoss.observedDeviceCount = DEVICE_TOTAL;
    }
  }

});


// ========================================
// 更新
// ========================================

function updateDevTool() {

  if (!devTool.invincible) return;

  // HP無限
  player.hp = MAX_HP;
  player.hitTimer = 0;

}


// ========================================
// デバッグパネル描画
// ========================================

function drawDevTool() {

  if (!devTool.visible) return;

  ctx.save();

  const x = 12;
  const y = 38;
  const w = 210;
  const h = 190;

  // 背景
  ctx.fillStyle = "rgba(5, 12, 28, 0.94)";
  ctx.fillRect(x, y, w, h);

  // 枠
  ctx.strokeStyle = "#42eaff";
  ctx.lineWidth = 2;
  ctx.strokeRect(x, y, w, h);

  // タイトル
  ctx.fillStyle = "#42eaff";
  ctx.font = "bold 15px monospace";
  ctx.textAlign = "left";
  ctx.fillText("DEV TOOL", x + 12, y + 23);

  ctx.fillStyle = "#ffffff";
  ctx.font = "12px monospace";

  const lines = [
    "F1 : CLOSE PANEL",
    "F2 : INVINCIBLE " + (devTool.invincible ? "ON" : "OFF"),
    "F3 : PLAYER HEAL",
    "F4 : BOSS HP FULL",
    "F5 : RESTORE DEVICES"
  ];

  lines.forEach((line, i) => {

    const active =
      i === 1 && devTool.invincible;

    ctx.fillStyle = active
      ? "#42ffb0"
      : "#d8eaff";

    ctx.fillText(
      line,
      x + 12,
      y + 52 + i * 25
    );

  });

  // 状態表示
  ctx.fillStyle = "#8b9bbd";
  ctx.font = "10px monospace";

  ctx.fillText(
    "MAGIC ADVENTURE / DEBUG",
    x + 12,
    y + h - 12
  );

  ctx.restore();

}
