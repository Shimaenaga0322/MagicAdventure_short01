
// ========================================
// ファイアバー
// ========================================

const BALL_COUNT = 5;
const BALL_GAP = 20;
const BALL_SIZE = 14;

// ========================================
// 作成
// ========================================

function createBar(cx, cy, speed) {
  return {
    cx: cx,
    cy: cy,
    angle: 0,
    speed: speed
  };
}

// ========================================
// 初期化
// ========================================

let bars = [];

function resetBars() {
  bars = [];

  // 最初からファイアバーを配置
  bars.push(createBar(320, 190, 1.5));
}

// ========================================
// 火の玉の位置
// ========================================

function ballsOf(bar) {
  const balls = [];

  for (let i = 1; i <= BALL_COUNT; i++) {
    const dist = i * BALL_GAP;

    const x = bar.cx + Math.cos(bar.angle) * dist;
    const y = bar.cy + Math.sin(bar.angle) * dist;

    balls.push({
      x: x - BALL_SIZE / 2,
      y: y - BALL_SIZE / 2,
      w: BALL_SIZE,
      h: BALL_SIZE
    });
  }

  return balls;
}

// ========================================
// 更新
// ========================================

function updateBars(dt) {
  for (const bar of bars) {
    bar.angle += bar.speed * dt;
  }
}

// ========================================
// 描画
// ========================================

function drawBars() {
  for (const bar of bars) {
    ctx.fillStyle = "#64748b";
    ctx.fillRect(bar.cx - 5, bar.cy - 5, 10, 10);

    ctx.fillStyle = "#f97316";

    for (const ball of ballsOf(bar)) {
      ctx.fillRect(ball.x, ball.y, ball.w, ball.h);
    }
  }
}

// ========================================
// 当たり判定
// ========================================

function collideWithBars() {
  if (player.hitTimer > 0) return;

  for (const bar of bars) {
    for (const ball of ballsOf(bar)) {
      if (aabb(player, ball)) {
        player.hp -= 1;
        player.hitTimer = HIT_TIME;
        return;
      }
    }
  }
}
