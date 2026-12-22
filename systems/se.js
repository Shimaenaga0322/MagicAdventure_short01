const SE = {
  explosion: new Audio("explosion.mp3"),
  barrier: new Audio("Disbarrier.mp3"),
  magic: new Audio("magic.mp3"),
  heal: new Audio("HP回復.mp3"),
  Thunder: new Audio("電撃.mp3")
};

for (const sound of Object.values(SE)) {
  sound.preload = "auto";
  sound.volume = 0.7;
}

function playSE(name) {
  const sound = SE[name];
  if (!sound) return;

  const instance = sound.cloneNode();
  instance.volume = sound.volume;

  instance.play().catch(error => {
    console.warn("SE playback failed:", error);
  });
}