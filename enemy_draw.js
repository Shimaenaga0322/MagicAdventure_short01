
// ========================================
// NORMAL敵の画像読み込み
// ========================================

const normalEnemyImage = new Image();
normalEnemyImage.src = "enemy_normal_move..png";

const normalEnemyDeathImage = new Image();
normalEnemyDeathImage.src = "enemy_normal_death.png";

const NORMAL_FRAME_SIZE = 64;
const NORMAL_FRAME_COUNT = 6;
const NORMAL_FRAME_SPEED = 120;

const DEATH_FRAME_SIZE = 64;
const DEATH_FRAME_COUNT = 6;
const DEATH_FRAME_SPEED = 120;


// ========================================
// JUMPER：鉱石うさぎの画像読み込み
// ========================================

const jumperEnemyImage = new Image();
jumperEnemyImage.src = "enemy_jumper.png";

const JUMPER_COLUMNS = 6;
const JUMPER_ROWS = 6;
const JUMPER_FRAME_COUNT = 6;
const JUMPER_FRAME_SPEED = 110;

const JUMPER_DRAW_SIZE = 56;


// ========================================
// ひるみ演出
// ========================================

function drawStunEffect(enemy) {

  const centerX = enemy.x + enemy.w / 2;
  const topY = enemy.y - 8;

  const rotation = enemy.stunTimer * 8;

  ctx.save();

  ctx.translate(centerX, topY);
  ctx.rotate(rotation);

  ctx.fillStyle = "#e0fbff";

  ctx.fillRect(-15, -3, 5, 5);
  ctx.fillRect(-2, -8, 6, 6);
  ctx.fillRect(11, -2, 5, 5);

  ctx.restore();

  ctx.strokeStyle = "#9bf6ff";
  ctx.lineWidth = 2;

  ctx.strokeRect(
    enemy.x - 2,
    enemy.y - 2,
    enemy.w + 4,
    enemy.h + 4
  );
}


// ========================================
// NORMAL敵：ぷっちょ君を描画
// ========================================

function drawNormalEnemy(enemy) {

  if (
    !normalEnemyImage.complete ||
    normalEnemyImage.naturalWidth === 0
  ) {
    ctx.fillStyle = "#ff6b6b";
    ctx.fillRect(enemy.x, enemy.y, enemy.w, enemy.h);
    return;
  }

  const isStunned = enemy.stunTimer > 0;

  const frame = isStunned
    ? 0
    : Math.floor(Date.now() / NORMAL_FRAME_SPEED) % NORMAL_FRAME_COUNT;

  const sx = frame * NORMAL_FRAME_SIZE;

  const facing = enemy.vx < 0 ? -1 : 1;

  const drawW = 48;
  const drawH = 48;

  const shakeX = isStunned
    ? Math.sin(Date.now() * 0.06) * 2
    : 0;

  const shakeY = isStunned
    ? Math.cos(Date.now() * 0.08) * 1.5
    : 0;

  const flash = isStunned &&
    Math.sin(Date.now() * 0.025) > 0.75;

  ctx.save();

  ctx.imageSmoothingEnabled = false;

  if (isStunned) {
    ctx.shadowColor = "#48e5ff";
    ctx.shadowBlur = 15;

    if (flash) {
      ctx.globalAlpha = 0.55;
    }
  }

  ctx.translate(
    enemy.x + enemy.w / 2 + shakeX,
    enemy.y + enemy.h + shakeY
  );

  ctx.scale(facing, 1);

  ctx.drawImage(
    normalEnemyImage,
    sx,
    0,
    NORMAL_FRAME_SIZE,
    NORMAL_FRAME_SIZE,
    -drawW / 2,
    -drawH,
    drawW,
    drawH
  );

  ctx.restore();
}


// ========================================
// NORMAL敵：撃破アニメーション
// ========================================

function drawNormalEnemyDeath(enemy) {

  if (
    !normalEnemyDeathImage.complete ||
    normalEnemyDeathImage.naturalWidth === 0
  ) {
    ctx.fillStyle = "#9bf6ff";

    ctx.fillRect(
      enemy.x,
      enemy.y,
      enemy.w,
      enemy.h
    );

    return;
  }

  const frame = Math.min(
    DEATH_FRAME_COUNT - 1,
    Math.floor(
      enemy.deathTimer / DEATH_FRAME_SPEED * 1000
    )
  );

  const sx = frame * DEATH_FRAME_SIZE;

  const drawW = 48;
  const drawH = 48;

  const facing = enemy.deathFacing || 1;

  ctx.save();

  ctx.imageSmoothingEnabled = false;

  ctx.translate(
    enemy.x + enemy.w / 2,
    enemy.y + enemy.h
  );

  ctx.scale(facing, 1);

  ctx.drawImage(
    normalEnemyDeathImage,
    sx,
    0,
    DEATH_FRAME_SIZE,
    DEATH_FRAME_SIZE,
    -drawW / 2,
    -drawH,
    drawW,
    drawH
  );

  ctx.restore();
}


// ========================================
// JUMPER：鉱石うさぎを描画
// ========================================

function drawJumperEnemy(enemy) {

  if (
    !jumperEnemyImage.complete ||
    jumperEnemyImage.naturalWidth === 0
  ) {
    ctx.fillStyle = "#8b7bea";
    ctx.fillRect(enemy.x, enemy.y, enemy.w, enemy.h);
    return;
  }

  let row = 1;

  const isStunned = enemy.stunTimer > 0;

  // アニメーション行を決定
  if (isStunned) {
    row = 4;
  }
  else if (enemy.landingTimer > 0) {
    row = 3;
  }
  else if (enemy.vy < -20) {
    row = 2;
  }
  else if (enemy.vy > 20) {
    row = 2;
  }
  else if (Math.abs(enemy.vx) < 1) {
    row = 0;
  }

  // 0～5行目
  const frame = isStunned
    ? Math.floor(Date.now() / JUMPER_FRAME_SPEED) % JUMPER_FRAME_COUNT
    : Math.floor(Date.now() / JUMPER_FRAME_SPEED) % JUMPER_FRAME_COUNT;

  // 画像を6×6に分割
  const sourceW = jumperEnemyImage.naturalWidth / JUMPER_COLUMNS;
  const sourceH = jumperEnemyImage.naturalHeight / JUMPER_ROWS;

  const sx = frame * sourceW;
  const sy = row * sourceH;

  const facing = enemy.vx < 0 ? -1 : 1;

  const shakeX = isStunned
    ? Math.sin(Date.now() * 0.06) * 2
    : 0;

  const shakeY = isStunned
    ? Math.cos(Date.now() * 0.08) * 1.5
    : 0;

  ctx.save();

  ctx.imageSmoothingEnabled = false;

  // 結晶の青紫色の発光
  if (isStunned) {
    ctx.shadowColor = "#a78bfa";
    ctx.shadowBlur = 18;
  }

  ctx.translate(
    enemy.x + enemy.w / 2 + shakeX,
    enemy.y + enemy.h + shakeY
  );

  ctx.scale(facing, 1);

  ctx.drawImage(
    jumperEnemyImage,
    sx,
    sy,
    sourceW,
    sourceH,
    -JUMPER_DRAW_SIZE / 2,
    -JUMPER_DRAW_SIZE,
    JUMPER_DRAW_SIZE,
    JUMPER_DRAW_SIZE
  );

  ctx.restore();
}


// ========================================
// JUMPER：鉱石うさぎの撃破アニメーション
// ========================================

function drawJumperEnemyDeath(enemy) {

  if (
    !jumperEnemyImage.complete ||
    jumperEnemyImage.naturalWidth === 0
  ) {
    ctx.fillStyle = "#a78bfa";
    ctx.fillRect(enemy.x, enemy.y, enemy.w, enemy.h);
    return;
  }

  const sourceW = jumperEnemyImage.naturalWidth / JUMPER_COLUMNS;
  const sourceH = jumperEnemyImage.naturalHeight / JUMPER_ROWS;

  const frame = Math.min(
    JUMPER_FRAME_COUNT - 1,
    Math.floor(enemy.deathTimer * 1000 / JUMPER_FRAME_SPEED)
  );

  const sx = frame * sourceW;
  const sy = 5 * sourceH;

  const facing = enemy.deathFacing || 1;

  ctx.save();

  ctx.imageSmoothingEnabled = false;

  ctx.translate(
    enemy.x + enemy.w / 2,
    enemy.y + enemy.h
  );

  ctx.scale(facing, 1);

  ctx.drawImage(
    jumperEnemyImage,
    sx,
    sy,
    sourceW,
    sourceH,
    -JUMPER_DRAW_SIZE / 2,
    -JUMPER_DRAW_SIZE,
    JUMPER_DRAW_SIZE,
    JUMPER_DRAW_SIZE
  );

  ctx.restore();
}


// ========================================
// 敵の描画処理
// ========================================

function drawEnemies() {

  for (const enemy of enemies) {

    // --------------------------------
    // 撃破アニメーション
    // --------------------------------

    if (enemy.dying) {

      if (enemy.type === "normal") {
        drawNormalEnemyDeath(enemy);
      }
      else if (enemy.type === "jumper") {
        drawJumperEnemyDeath(enemy);
      }

      continue;
    }

    if (!enemy.alive) continue;


    // --------------------------------
    // NORMAL：ぷっちょ君
    // --------------------------------

    if (enemy.type === "normal") {
      drawNormalEnemy(enemy);
      continue;
    }


    // --------------------------------
    // JUMPER：鉱石うさぎ
    // --------------------------------

    if (enemy.type === "jumper") {
      drawJumperEnemy(enemy);
      continue;
    }


    // --------------------------------
    // ひるみ中の色
    // --------------------------------

    if (enemy.stunTimer > 0) {

      ctx.fillStyle = "#48cae4";

    } else if (enemy.type === "charger") {

      if (enemy.chargeState === "prepare") {
        ctx.fillStyle = "#ffd166";
      }
      else if (enemy.chargeState === "charge") {
        ctx.fillStyle = "#ef476f";
      }
      else if (enemy.chargeState === "recover") {
        ctx.fillStyle = "#f4a261";
      }
      else {
        ctx.fillStyle = "#f3722c";
      }

    } else if (enemy.type === "flyer") {

      if (enemy.state === "prepare") {
        ctx.fillStyle = "#ffd166";
      }
      else if (enemy.state === "dive") {
        ctx.fillStyle = "#ef476f";
      }
      else {
        ctx.fillStyle = "#9b5de5";
      }

    } else if (enemy.type === "spiral") {

      if (enemy.state === "walk") {
        ctx.fillStyle = "#00b4d8";
      }
      else if (enemy.state === "rise") {
        ctx.fillStyle = "#ffd166";
      }
      else {
        ctx.fillStyle = "#f9c74f";
      }

    } else {

      ctx.fillStyle = "#ff6b6b";

    }

    ctx.fillRect(
      enemy.x,
      enemy.y,
      enemy.w,
      enemy.h
    );


    // --------------------------------
    // チャージャーの予備動作
    // --------------------------------

    if (
      enemy.type === "charger" &&
      enemy.chargeState === "prepare" &&
      enemy.stunTimer <= 0
    ) {

      ctx.fillStyle = "#fff3b0";
      ctx.font = "bold 20px sans-serif";

      ctx.fillText(
        "!",
        enemy.x + enemy.w / 2 - 3,
        enemy.y - 8
      );
    }


    // --------------------------------
    // 空中敵の攻撃予告
    // --------------------------------

    if (
      enemy.type === "flyer" &&
      enemy.state === "prepare" &&
      enemy.stunTimer <= 0
    ) {

      ctx.fillStyle = "white";
      ctx.font = "bold 20px sans-serif";

      ctx.fillText(
        "!",
        enemy.x + enemy.w / 2 - 3,
        enemy.y - 8
      );
    }


    // --------------------------------
    // 螺旋敵の攻撃予告
    // --------------------------------

    if (
      enemy.type === "spiral" &&
      enemy.state !== "walk" &&
      enemy.stunTimer <= 0
    ) {

      ctx.fillStyle = "white";
      ctx.font = "bold 20px sans-serif";

      ctx.fillText(
        "!",
        enemy.x + enemy.w / 2 - 3,
        enemy.y - 8
      );
    }


    // --------------------------------
    // ひるみ演出
    // --------------------------------

    if (enemy.stunTimer > 0) {
      drawStunEffect(enemy);
    }

  }
}
