
// ========================================
// BOSS INTRO
// TUKURARETAMONO 登場演出
// ========================================

let bossIntroActive = false;
let bossIntroTimer = 0;
let bossIntroReveal = 0;

let bossIntroRiftParticles = [];

let bossIntroLightningBolts = [];
let bossIntroLightningTimer = 0;

const BOSS_INTRO = {
  facility: 1.8,
  rift: 2.2,
  emergence: 2.8,
  title: 2.0,
  return: 2.2
};

const BOSS_INTRO_CAMERA_X = 900;


// ========================================
// 電撃設定
// ========================================

const LIGHTNING_CONFIG = {
  interval: 0.075,
  count: 7,
  minLength: 95,
  maxLength: 210,
  branches: 2
};


// ========================================
// 時間管理
// ========================================

function getBossIntroTimes() {

  const a = BOSS_INTRO.facility;
  const b = a + BOSS_INTRO.rift;
  const c = b + BOSS_INTRO.emergence;
  const d = c + BOSS_INTRO.title;
  const e = d + BOSS_INTRO.return;

  return {
    facilityEnd: a,
    riftEnd: b,
    emergenceEnd: c,
    titleEnd: d,
    total: e
  };

}


// ========================================
// 補間
// ========================================

function introEase(t) {

  t = Math.max(0, Math.min(1, t));

  return t * t * (3 - 2 * t);

}


// ========================================
// イントロ開始
// ========================================

function startBossIntro() {

  bossIntroActive = true;
  bossIntroTimer = 0;
  bossIntroReveal = 0;

  bossIntroRiftParticles = [];
  bossIntroLightningBolts = [];
  bossIntroLightningTimer = 0;

  camera.x = 0;

  if (ancientBoss) {
    ancientBoss.coreGlow = 0;
  }

  gameState = "bossIntro";

}


// ========================================
// 粒子生成
// ========================================

function createBossRiftParticles() {

  if (!ancientBoss) return;

  const centerX =
    ancientBoss.x + ancientBoss.w / 2;

  const centerY =
    ancientBoss.y + ancientBoss.h / 2;

  for (let i = 0; i < 8; i++) {

    const angle =
      Math.random() * Math.PI * 2;

    const speed =
      70 + Math.random() * 220;

    bossIntroRiftParticles.push({

      x: centerX + (Math.random() - 0.5) * 100,
      y: centerY + (Math.random() - 0.5) * 220,

      vx: Math.cos(angle) * speed,
      vy: Math.sin(angle) * speed,

      size: 2 + Math.random() * 5,

      life: 0.7 + Math.random() * 1.0,
      maxLife: 1.7,

      color: Math.random() < 0.5
        ? "#65eaff"
        : "#a88cff"

    });

  }

}


// ========================================
// 電撃の一本を生成
// ========================================

function createLightningPath(
  centerX,
  centerY,
  angle,
  length,
  segments,
  spread
) {

  const points = [];

  const dx = Math.cos(angle);
  const dy = Math.sin(angle);

  const px = -dy;
  const py = dx;

  for (let i = 0; i <= segments; i++) {

    const p = i / segments;

    const distance = length * p;

    const jitter =
      i === 0 || i === segments
        ? 0
        : (Math.random() - 0.5) * spread;

    points.push({

      x: centerX + dx * distance + px * jitter,
      y: centerY + dy * distance + py * jitter

    });

  }

  return points;

}


// ========================================
// 電撃を更新
// ========================================

function regenerateBossLightning() {

  if (!ancientBoss) return;

  const centerX =
    ancientBoss.x + ancientBoss.w / 2;

  const centerY =
    ancientBoss.y + ancientBoss.h / 2;

  const bolts = [];

  for (
    let i = 0;
    i < LIGHTNING_CONFIG.count;
    i++
  ) {

    const angle =
      (Math.PI * 2 / LIGHTNING_CONFIG.count) * i
      + (Math.random() - 0.5) * 0.55;

    const length =
      LIGHTNING_CONFIG.minLength +
      Math.random() *
      (LIGHTNING_CONFIG.maxLength -
       LIGHTNING_CONFIG.minLength);

    const segments = 8 + Math.floor(Math.random() * 5);

    const points = createLightningPath(
      centerX,
      centerY,
      angle,
      length,
      segments,
      34
    );

    bolts.push({
      points,
      width: 1.5 + Math.random() * 2.5,
      alpha: 0.55 + Math.random() * 0.45
    });


    // 枝分かれ
    for (
      let b = 0;
      b < LIGHTNING_CONFIG.branches;
      b++
    ) {

      const startIndex =
        2 + Math.floor(Math.random() * (points.length - 4));

      const start = points[startIndex];

      const branchAngle =
        angle +
        (Math.random() < 0.5 ? -1 : 1) *
        (0.45 + Math.random() * 0.9);

      const branchLength =
        length * (0.2 + Math.random() * 0.25);

      const branchPoints = createLightningPath(
        start.x,
        start.y,
        branchAngle,
        branchLength,
        4 + Math.floor(Math.random() * 3),
        22
      );

      bolts.push({
        points: branchPoints,
        width: 1 + Math.random() * 1.5,
        alpha: 0.45 + Math.random() * 0.45
      });

    }

  }

  bossIntroLightningBolts = bolts;

}


// ========================================
// イントロ更新
// ========================================

function updateBossIntro(dt) {

  if (!bossIntroActive) return;

  bossIntroTimer += dt;

  const t = bossIntroTimer;
  const times = getBossIntroTimes();

  updateBossVisual(dt);
  updateFloatingDeviceEffects(dt);


  // 粒子更新
  for (const p of bossIntroRiftParticles) {

    p.x += p.vx * dt;
    p.y += p.vy * dt;

    p.vx *= 0.985;
    p.vy *= 0.985;

    p.life -= dt;

  }

  bossIntroRiftParticles =
    bossIntroRiftParticles.filter(p => p.life > 0);


  // 電撃の形状更新
  if (t >= times.facilityEnd && t < times.titleEnd) {

    bossIntroLightningTimer -= dt;

    if (bossIntroLightningTimer <= 0) {

      regenerateBossLightning();

      bossIntroLightningTimer =
        LIGHTNING_CONFIG.interval;

    }

  }


  // ========================================
  // 施設起動
  // ========================================

  if (t < times.facilityEnd) {

    camera.x = 0;
    bossIntroReveal = 0;

  }


  // ========================================
  // 空間展開
  // ========================================

  else if (t < times.riftEnd) {

    const p =
      (t - times.facilityEnd) / BOSS_INTRO.rift;

    camera.x =
      BOSS_INTRO_CAMERA_X * introEase(p);

    bossIntroReveal = 0;

    if (Math.random() < 0.8) {
      createBossRiftParticles();
    }

  }


  // ========================================
  // 巨大兵器出現
  // ========================================

  else if (t < times.emergenceEnd) {

    camera.x = BOSS_INTRO_CAMERA_X;

    const p =
      (t - times.riftEnd) / BOSS_INTRO.emergence;

    bossIntroReveal = introEase(p);

    if (ancientBoss) {

      ancientBoss.coreGlow =
        Math.min(1, p * 1.5);

    }

  }


  // ========================================
  // 名前表示
  // ========================================

  else if (t < times.titleEnd) {

    camera.x = BOSS_INTRO_CAMERA_X;
    bossIntroReveal = 1;

    if (ancientBoss) {

      ancientBoss.coreGlow =
        0.8 + Math.sin(t * 8) * 0.2;

    }

  }


  // ========================================
  // カメラ帰還
  // ========================================

  else if (t < times.total) {

    const p =
      (t - times.titleEnd) / BOSS_INTRO.return;

    camera.x =
      BOSS_INTRO_CAMERA_X * (1 - introEase(p));

    bossIntroReveal = 1;

  }


  // ========================================
  // 戦闘開始
  // ========================================

  else {

    camera.x = 0;
    bossIntroReveal = 1;

    bossIntroActive = false;
    bossIntroTimer = 0;

    bossIntroLightningBolts = [];
    bossIntroRiftParticles = [];

    gameState = "play";

  }

}


// ========================================
// 電撃を描画
// ワールド座標
// ========================================

function drawBossLightning() {

  if (!ancientBoss) return;

  const t = bossIntroTimer;
  const times = getBossIntroTimes();

  if (t < times.facilityEnd || t >= times.titleEnd) {
    return;
  }

  const centerX =
    ancientBoss.x + ancientBoss.w / 2;

  const centerY =
    ancientBoss.y + ancientBoss.h / 2;

  const progress = introEase(
    Math.min(
      1,
      (t - times.facilityEnd) / BOSS_INTRO.rift
    )
  );

  const fadeIn = Math.min(1, progress * 3);

  const fadeOut =
    t > times.emergenceEnd
      ? 1 - introEase(
          Math.min(
            1,
            (t - times.emergenceEnd) /
            (times.titleEnd - times.emergenceEnd)
          )
        )
      : 1;

  const alpha = fadeIn * fadeOut;

  if (alpha <= 0.01) return;

  ctx.save();

  ctx.globalAlpha = alpha;

  ctx.lineCap = "round";
  ctx.lineJoin = "round";


  // ========================================
  // 外側の青い放電
  // ========================================

  for (const bolt of bossIntroLightningBolts) {

    ctx.beginPath();

    ctx.moveTo(
      bolt.points[0].x,
      bolt.points[0].y
    );

    for (let i = 1; i < bolt.points.length; i++) {

      ctx.lineTo(
        bolt.points[i].x,
        bolt.points[i].y
      );

    }

    ctx.strokeStyle = "#168cff";
    ctx.lineWidth = bolt.width * 4;

    ctx.globalAlpha =
      alpha * bolt.alpha * 0.65;

    ctx.shadowColor = "#168cff";
    ctx.shadowBlur = 22;

    ctx.stroke();

  }


  // ========================================
  // 内側の白い電撃
  // ========================================

  for (const bolt of bossIntroLightningBolts) {

    ctx.beginPath();

    ctx.moveTo(
      bolt.points[0].x,
      bolt.points[0].y
    );

    for (let i = 1; i < bolt.points.length; i++) {

      ctx.lineTo(
        bolt.points[i].x,
        bolt.points[i].y
      );

    }

    ctx.strokeStyle = "#e9fbff";
    ctx.lineWidth = bolt.width;

    ctx.globalAlpha =
      alpha * bolt.alpha;

    ctx.shadowColor = "#a9f2ff";
    ctx.shadowBlur = 12;

    ctx.stroke();

  }


  // ========================================
  // 中心の集束光
  // ========================================

  ctx.globalAlpha = alpha * 0.7;

  const glow = ctx.createRadialGradient(
    centerX,
    centerY,
    2,
    centerX,
    centerY,
    95 + progress * 55
  );

  glow.addColorStop(0, "rgba(230, 250, 255, 0.8)");
  glow.addColorStop(0.2, "rgba(90, 190, 255, 0.28)");
  glow.addColorStop(1, "rgba(30, 90, 255, 0)");

  ctx.fillStyle = glow;

  ctx.beginPath();

  ctx.arc(
    centerX,
    centerY,
    150,
    0,
    Math.PI * 2
  );

  ctx.fill();

  ctx.restore();

}


// ========================================
// 裂け目の輪郭
// ========================================

function drawRiftEdge(
  centerX,
  centerY,
  width,
  height,
  side
) {

  const points = [];
  const segments = 24;

  for (let i = 0; i <= segments; i++) {

    const p = i / segments;

    const y = -height + height * 2 * p;

    const wave =
      Math.sin(p * 19 + side) * 12 +
      Math.sin(p * 37 + side * 2) * 7;

    const x =
      centerX + side * (width + wave);

    points.push({
      x,
      y: centerY + y
    });

  }

  ctx.beginPath();

  ctx.moveTo(
    points[0].x,
    points[0].y
  );

  for (let i = 1; i < points.length; i++) {

    ctx.lineTo(
      points[i].x,
      points[i].y
    );

  }

  ctx.stroke();

}


// ========================================
// 空間の裂け目
// ワールド座標
// ========================================

function drawBossIntroWorld() {

  if (!bossIntroActive || !ancientBoss) return;

  const t = bossIntroTimer;
  const times = getBossIntroTimes();

  if (t < times.facilityEnd) return;

  const progress = introEase(
    Math.min(
      1,
      (t - times.facilityEnd) / BOSS_INTRO.rift
    )
  );

  const closeProgress =
    t >= times.titleEnd
      ? introEase(
          Math.min(
            1,
            (t - times.titleEnd) / BOSS_INTRO.return
          )
        )
      : 0;

  const openness =
    progress * (1 - closeProgress);

  const centerX =
    ancientBoss.x + ancientBoss.w / 2;

  const centerY =
    ancientBoss.y + ancientBoss.h / 2;

  const width = 145 * openness;
  const height = 245 * openness;

  ctx.save();


  // ========================================
  // 異空間の内部
  // ========================================

  ctx.save();

  ctx.globalAlpha = openness;

  ctx.shadowBlur = 65;
  ctx.shadowColor = "#655cff";

  ctx.fillStyle = "rgba(3, 3, 20, 0.97)";

  ctx.beginPath();

  ctx.moveTo(centerX, centerY - height);

  ctx.lineTo(centerX + width * 0.55, centerY - height * 0.78);
  ctx.lineTo(centerX + width, centerY - height * 0.35);
  ctx.lineTo(centerX + width * 0.72, centerY + height * 0.08);
  ctx.lineTo(centerX + width * 0.95, centerY + height * 0.55);
  ctx.lineTo(centerX + width * 0.25, centerY + height);
  ctx.lineTo(centerX - width * 0.4, centerY + height * 0.82);
  ctx.lineTo(centerX - width, centerY + height * 0.3);
  ctx.lineTo(centerX - width * 0.72, centerY - height * 0.15);
  ctx.lineTo(centerX - width * 0.9, centerY - height * 0.62);

  ctx.closePath();
  ctx.fill();

  ctx.restore();


  // ========================================
  // 星雲
  // ========================================

  ctx.save();

  ctx.globalAlpha = openness * 0.75;

  const gradient = ctx.createRadialGradient(
    centerX,
    centerY,
    5,
    centerX,
    centerY,
    height
  );

  gradient.addColorStop(0, "rgba(90, 65, 190, 0.65)");
  gradient.addColorStop(0.35, "rgba(35, 65, 130, 0.35)");
  gradient.addColorStop(1, "rgba(5, 5, 25, 0)");

  ctx.fillStyle = gradient;

  ctx.fillRect(
    centerX - width,
    centerY - height,
    width * 2,
    height * 2
  );


  // 星屑
  for (let i = 0; i < 45; i++) {

    const seed = i * 127.1;

    const x =
      centerX + Math.sin(seed) * width * 0.85;

    const y =
      centerY + Math.cos(seed * 1.7) * height * 0.85;

    const twinkle =
      0.35 + Math.sin(t * 3 + seed) * 0.25;

    ctx.globalAlpha =
      openness * twinkle;

    ctx.fillStyle =
      i % 3 === 0 ? "#b7aaff" : "#8deaff";

    ctx.beginPath();

    ctx.arc(
      x,
      y,
      i % 5 === 0 ? 2 : 1,
      0,
      Math.PI * 2
    );

    ctx.fill();

  }

  ctx.restore();


  // ========================================
  // 電撃
  // ========================================

  drawBossLightning();


  // ========================================
  // 裂け目の輪郭
  // ========================================

  ctx.save();

  ctx.globalAlpha = openness;

  ctx.lineWidth = 7;
  ctx.strokeStyle = "#75dfff";

  ctx.shadowBlur = 35;
  ctx.shadowColor = "#65aaff";

  drawRiftEdge(
    centerX,
    centerY,
    width,
    height,
    -1
  );

  ctx.stroke();

  ctx.lineWidth = 5;
  ctx.strokeStyle = "#a78bff";

  ctx.shadowBlur = 30;
  ctx.shadowColor = "#9365ff";

  drawRiftEdge(
    centerX,
    centerY,
    width * 0.88,
    height * 0.98,
    1
  );

  ctx.stroke();

  ctx.restore();


  // ========================================
  // 飛び散る粒子
  // ========================================

  for (const p of bossIntroRiftParticles) {

    const alpha = Math.max(
      0,
      p.life / p.maxLife
    );

    ctx.save();

    ctx.globalAlpha = alpha;

    ctx.fillStyle = p.color;
    ctx.shadowColor = p.color;
    ctx.shadowBlur = 18;

    ctx.beginPath();

    ctx.arc(
      p.x,
      p.y,
      p.size,
      0,
      Math.PI * 2
    );

    ctx.fill();

    ctx.restore();

  }

  ctx.restore();

}


// ========================================
// 画面固定の演出
// ========================================

function drawBossIntroOverlay() {

  if (!bossIntroActive) return;

  const t = bossIntroTimer;
  const times = getBossIntroTimes();

  let darkness = 0;

  if (t < times.facilityEnd) {

    darkness =
      0.25 + 0.25 * introEase(
        t / times.facilityEnd
      );

  }

  else if (t < times.titleEnd) {

    darkness = 0.5;

  }

  else if (t < times.total) {

    const p =
      (t - times.titleEnd) / BOSS_INTRO.return;

    darkness =
      0.5 * (1 - introEase(p));

  }

  ctx.fillStyle =
    `rgba(0, 0, 15, ${darkness})`;

  ctx.fillRect(0, 0, VIEW_W, VIEW_H);


  // ========================================
  // コア起動フラッシュ
  // ========================================

  if (
    t >= times.emergenceEnd - 0.25 &&
    t < times.emergenceEnd + 0.35
  ) {

    const p =
      (t - (times.emergenceEnd - 0.25)) / 0.6;

    const alpha =
      Math.max(0, 1 - p) * 0.55;

    ctx.fillStyle =
      `rgba(150, 225, 255, ${alpha})`;

    ctx.fillRect(0, 0, VIEW_W, VIEW_H);

  }


  // ========================================
  // ボス名
  // ========================================

  if (
    t >= times.emergenceEnd &&
    t < times.titleEnd
  ) {

    const p =
      (t - times.emergenceEnd) / BOSS_INTRO.title;

    const fadeIn =
      introEase(Math.min(1, p * 3));

    const fadeOut =
      1 - introEase(
        Math.max(0, (p - 0.72) / 0.28)
      );

    ctx.save();

    ctx.globalAlpha =
      fadeIn * fadeOut;

    ctx.textAlign = "center";

    ctx.font = "13px sans-serif";
    ctx.fillStyle = "#a9c7e8";

    ctx.fillText(
      "UNKNOWN ENTITY",
      VIEW_W / 2,
      148
    );

    ctx.font = "bold 34px sans-serif";
    ctx.fillStyle = "#e4f5ff";

    ctx.shadowColor = "#65dfff";
    ctx.shadowBlur = 24;

    ctx.fillText(
      "TUKURARETAMONO",
      VIEW_W / 2,
      190
    );

    ctx.restore();

  }

}
