
 // ========================================
 // マウス座標
 // ========================================

const mouse = {
  x: -100,
  y: -100
};

canvas.addEventListener("pointermove", (e) => {

  const rect = canvas.getBoundingClientRect();

  // 表示サイズからゲーム内部の座標に変換
  mouse.x = (e.clientX - rect.left) * (640 / rect.width);
  mouse.y = (e.clientY - rect.top) * (360 / rect.height);

});


// ========================================
// 照準を描く
// ========================================

function drawAim() {

  ctx.strokeStyle = "#ffd166";

  ctx.beginPath();

  ctx.arc(
    mouse.x,
    mouse.y,
    12,
    0,
    Math.PI * 2
  );

  ctx.stroke();

  ctx.fillStyle = "#ffd166";

  ctx.fillRect(
    mouse.x - 1,
    mouse.y - 1,
    3,
    3
  );

}
