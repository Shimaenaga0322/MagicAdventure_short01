
// ========================================
// BGM SYSTEM
// MAGIC ADVENTURE
// ========================================


// ========================================
// BGMファイル
// ========================================

const BGM_TRACKS = {

  title: new Audio("Final_Judgement_3.mp3"),

  normal: new Audio("白昼夢.mp3"),

  bossIntro: new Audio("Final_Judgement.mp3"),

  bossLoop: new Audio("Final_Judgement_2.mp3"),

  gameover: new Audio("First_Game_Over_M295.mp3"),

};


// ========================================
// BGM設定
// ========================================

for (const key in BGM_TRACKS) {

  BGM_TRACKS[key].preload = "auto";
  BGM_TRACKS[key].volume = 0.5;

}

let bgmUnlocked = false;
let currentBGMKey = null;
let bossMusicStarted = false;


// ========================================
// BGM再生
// ========================================

function playBGM(key, loop = false) {

  if (!BGM_TRACKS[key]) return;

  // 同じ曲が再生中なら何もしない
  if (
    currentBGMKey === key &&
    !BGM_TRACKS[key].paused
  ) {
    return;
  }

  // すべての曲を停止
  for (const track of Object.values(BGM_TRACKS)) {

    track.pause();
    track.currentTime = 0;

  }

  const audio = BGM_TRACKS[key];

  audio.loop = loop;
  currentBGMKey = key;

  audio.play().catch(error => {

    console.warn("BGM playback failed:", error);

    currentBGMKey = null;

  });

}


// ========================================
// BGM停止
// ========================================

function stopBGM() {

  for (const track of Object.values(BGM_TRACKS)) {

    track.pause();
    track.currentTime = 0;

  }

  currentBGMKey = null;

}


// ========================================
// ブラウザの音声再生制限を解除
// ========================================

function unlockBGM() {

  if (bgmUnlocked) return;

  bgmUnlocked = true;

  updateBGM();

}


// ========================================
// タイトル・ボス戦のBGM切り替え
// ========================================

function updateBGM() {

  if (!bgmUnlocked) return;

  // ボス撃破演出中はタイトル曲を維持
  if (gameState === "bossDefeat") {
    if (currentBGMKey !== "title") {
      playBGM("title", true);
    }
    return;
  }

  // ----------------------------------------
  // ボスステージ
  // ----------------------------------------

  if (bossStageActive) {

    // ボスステージに入った瞬間
    if (!bossMusicStarted) {

      bossMusicStarted = true;

      playBGM("bossIntro", false);

    }

    return;

  }

  // ----------------------------------------
  // ボスステージ以外
  // ----------------------------------------

  bossMusicStarted = false;

  // タイトル・ステージ選択画面
  if (
    gameState === "title" ||
    gameState === "select"
  ) {

    playBGM("title", true);

    return;

  }

   else if(
    gameState === "play"
  ){
      playBGM("normal", true);

      return;
  }

  // それ以外では停止
  stopBGM();

}


// ========================================
// ボスイントロ曲終了時
// ========================================

BGM_TRACKS.bossIntro.addEventListener("ended", () => {

    // ボス撃破演出中はタイトル曲を維持
  if (gameState === "bossDefeat") {
    if (currentBGMKey !== "title") {
      playBGM("title", true);
    }
    return;
  }

  if (!bossStageActive) return;

  // メイン曲へ切り替え
  playBGM("bossLoop", true);

});


// ========================================
// 最初の操作でBGMを解禁
// ========================================

document.addEventListener(
  "pointerdown",
  unlockBGM,
  true
);

document.addEventListener(
  "keydown",
  unlockBGM,
  true
);
