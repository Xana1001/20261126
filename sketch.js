let bgImage; // 儲存背景圖片 bg/3.png
let bgOffsetX = 0; // 記錄背景水平捲動偏移量（負值代表背景往左移動）
let characterSprite; // 儲存角色一的精靈圖
let walkSprite; // 儲存角色一的走路精靈圖
let magicSprite; // 儲存角色一的施法精靈圖
let magicEffectSprite; // 儲存角色一的魔法特效精靈圖
let characterX; // 儲存角色一目前的水平中心位置
let isWalking = false; // 記錄角色是否已切換為走路動畫
let facingDirection = 1; // 記錄角色朝向（1 為右，-1 為左）
let isCasting = false; // 記錄角色是否正在播放施法動畫
let magicStartFrame = 0; // 記錄施法動畫開始時的畫面計數
let magicDirection = 1; // 記錄施法時鎖定的方向
let spaceIsDown = false; // 記錄空白鍵是否已按住以避免重複觸發
let activeEffects = []; // 儲存目前畫面上飛行中的魔法特效

let char2StopSprite; // 儲存角色二的待機精靈圖（2/stop/stop.png）
let char2ActionSprite; // 儲存角色二的動作精靈圖（2/action/action.png）
let char2IsAction = false; // 記錄角色二目前是否處於接近觸發的動作狀態

// 數學加法選擇題與作答狀態變數
let currentQuestion = null; // 儲存目前題目物件 { text, options, answer }
let optionButtons = []; // 儲存四個選項按鈕的座標與尺寸資訊
let selectedOptionIndex = -1; // 記錄目前點選的選項索引（-1 代表尚未選擇）
let quizResultState = "none"; // 作答結果狀態："none" | "correct" | "wrong"
let effectEndTime = 0; // 特效結束的時間戳記（millis()）
let fireworkParticles = []; // 儲存煙火特效粒子陣列
let lightningBolts = []; // 儲存閃電特效折線陣列

const frameCountInSprite = 10; // 設定精靈圖包含的影格數
const frameWidth = 139.5; // 設定每個影格的寬度（1395 除以 10）
const frameHeight = 196; // 設定每個影格的高度
const walkFrameCount = 9; // 設定走路精靈圖包含的影格數
const walkFrameWidth = 1246 / walkFrameCount; // 計算走路動畫每格的寬度
const walkFrameHeight = 198; // 設定走路動畫每格的高度
const magicFrameCount = 4; // 設定施法精靈圖包含的影格數
const magicFrameWidth = 1039 / magicFrameCount; // 計算施法動畫每格的寬度
const magicFrameHeight = 146; // 設定施法動畫每格的高度
const effectFrameCount = 5; // 設定魔法特效精靈圖包含的影格數
const effectFrameWidth = 740 / effectFrameCount; // 計算魔法特效每格的寬度
const effectFrameHeight = 19; // 設定魔法特效每格的高度

const char2StopFrameCount = 8; // 設定角色二待機精靈圖包含的影格數
const char2StopTotalWidth = 699; // 設定角色二待機精靈圖全寬
const char2StopFrameWidth = char2StopTotalWidth / char2StopFrameCount; // 計算角色二待機單格寬度
const char2StopFrameHeight = 190; // 設定角色二待機精靈圖高度

const char2ActionFrameCount = 13; // 設定角色二動作精靈圖包含的影格數
const char2ActionTotalWidth = 2309; // 設定角色二動作精靈圖全寬
const char2ActionFrameWidth = char2ActionTotalWidth / char2ActionFrameCount; // 計算角色二動作單格寬度
const char2ActionFrameHeight = 177; // 設定角色二動作精靈圖高度

const framesPerStep = 8; // 設定動畫每隔幾個畫面更新一格

function preload() { // 在畫布建立前載入圖片資源
  bgImage = loadImage("bg/3.png"); // 載入背景圖片 bg/3.png
  characterSprite = loadImage("1/stop/stop.png"); // 載入角色一的十格精靈圖
  walkSprite = loadImage("1/walk/walk.png"); // 載入角色一的九格走路精靈圖
  magicSprite = loadImage("1/magic/magic.png"); // 載入角色一的四格施法精靈圖
  magicEffectSprite = loadImage("1/magic_effect/magic_effect.png"); // 載入五格魔法特效精靈圖
  char2StopSprite = loadImage("2/stop/stop.png"); // 載入角色二的八格待機精靈圖
  char2ActionSprite = loadImage("2/action/action.png"); // 載入角色二的十三格動作精靈圖
} // 結束圖片載入函式

function setup() { // 初始化畫布與繪圖模式
  createCanvas(windowWidth, windowHeight); // 建立符合視窗尺寸的畫布
  imageMode(CENTER); // 讓座標代表影格的中心點
  characterX = (width * 2) / 3; // 將角色一初始位置設在畫布寬度的三分之二處
  frameRate(60); // 將動畫更新速率設定為每秒六十格
  generateAdditionQuestion(); // 預先產生第一題數學加法選擇題
} // 結束初始化函式

// 產生一題隨機數學加法選擇題與四個不重複選項
function generateAdditionQuestion() {
  const numA = floor(random(5, 50)); // 第一個加數
  const numB = floor(random(5, 50)); // 第二個加數
  const correctAnswer = numA + numB; // 正確總和

  // 建立包含正確答案與三個不重複干擾選項的陣列
  let optionsSet = new Set([correctAnswer]);
  while (optionsSet.size < 4) {
    const offset = random([-10, -5, -3, -2, -1, 1, 2, 3, 5, 10]);
    const candidate = correctAnswer + offset;
    if (candidate > 0) {
      optionsSet.add(candidate);
    }
  }

  // 洗牌打亂選項順序
  let optionsArray = Array.from(optionsSet);
  for (let i = optionsArray.length - 1; i > 0; i--) {
    const j = floor(random(i + 1));
    [optionsArray[i], optionsArray[j]] = [optionsArray[j], optionsArray[i]];
  }

  currentQuestion = {
    text: `${numA} + ${numB} = ?`,
    options: optionsArray,
    answer: correctAnswer
  };
  selectedOptionIndex = -1;
}

function draw() { // 每個畫面更新一次背景與角色
  background("#87CEEB"); // 預設底色避免圖片載入前空白

  // 計算單張背景圖片依畫布高度等比例縮放後的寬度（確保至少與畫布同寬以完整覆蓋畫面）
  const bgAspect = bgImage && bgImage.height > 0 ? bgImage.width / bgImage.height : 1;
  const singleBgWidth = max(width, height * bgAspect);
  const singleBgHeight = height;

  // 計算三張背景串接後的可捲動範圍
  const minBgOffset = width - singleBgWidth * 2;
  const maxBgOffset = singleBgWidth;
  const anchorX = (width * 2) / 3; // 角色在捲動模式下的基準水平位置

  const movingRight = keyIsDown(RIGHT_ARROW); // 檢查右方向鍵目前是否按住
  const movingLeft = keyIsDown(LEFT_ARROW); // 檢查左方向鍵目前是否按住
  isWalking = movingRight || movingLeft; // 沒有按住左右鍵時切回站立動畫
  const movementStep = constrain(width * 0.004, 2, 8); // 依畫布寬度計算適合不同裝置的移動速度

  // 維持角色高度為畫布高度的 1/3，寬度依原圖寬高比等比例縮放
  const characterScale = (height / 3) / frameHeight;
  const characterWidth = frameWidth * characterScale; // 計算角色基本顯示寬度
  const characterHeight = height / 3;

  if (movingRight) { // 按住右方向鍵
    isWalking = true; // 切換至走路動畫
    facingDirection = 1; // 設定角色朝向右方
    if (characterX < anchorX) {
      characterX = min(anchorX, characterX + movementStep);
    } else if (bgOffsetX > minBgOffset) {
      bgOffsetX = max(minBgOffset, bgOffsetX - movementStep);
    } else {
      characterX += movementStep; // 讓角色向右移動
    }
  } else if (movingLeft) { // 按住左方向鍵
    isWalking = true; // 切換至走路動畫
    facingDirection = -1; // 設定角色朝向左方
    if (characterX > anchorX) {
      characterX = max(anchorX, characterX - movementStep);
    } else if (bgOffsetX < maxBgOffset) {
      bgOffsetX = min(maxBgOffset, bgOffsetX + movementStep);
    } else {
      characterX -= movementStep; // 讓角色向左移動
    }
  }

  // 限制角色中心避免超出畫布左右邊界
  characterX = constrain(characterX, characterWidth / 2, width - characterWidth / 2);

  // 繪製三張左右串接的背景圖片（i = -1 為最左邊複製背景，i = 0 為中間主背景，i = 1 為最右邊複製背景）
  if (bgImage) {
    push();
    imageMode(CORNER); // 背景使用左上角座標對齊無縫串接
    for (let i = -1; i <= 1; i++) {
      const drawX = bgOffsetX + i * singleBgWidth;
      image(bgImage, drawX, 0, singleBgWidth, singleBgHeight);
    }
    pop();
  }

  // 計算角色二在最左邊背景圖（i = -1）的水平中心位置
  const leftBgStartX = bgOffsetX - singleBgWidth;
  const char2X = leftBgStartX + singleBgWidth / 2;

  // 判斷角色一是否接近角色二
  const proximityThreshold = max(140, width * 0.16);
  const wasNearChar2 = char2IsAction;
  char2IsAction = abs(characterX - char2X) <= proximityThreshold;

  // 剛進入接近範圍時重新出題並重設作答狀態
  if (char2IsAction && !wasNearChar2) {
    generateAdditionQuestion();
    quizResultState = "none";
  }

  // 根據角色二目前狀態選擇對應的精靈圖與影格資訊
  const char2ActiveSprite = char2IsAction ? char2ActionSprite : char2StopSprite;
  const char2ActiveFrameCount = char2IsAction ? char2ActionFrameCount : char2StopFrameCount;
  const char2ActiveFrameWidth = char2IsAction ? char2ActionFrameWidth : char2StopFrameWidth;
  const char2ActiveFrameHeight = char2IsAction ? char2ActionFrameHeight : char2StopFrameHeight;

  // 循環計算角色二目前影格與顯示尺寸
  const char2FrameIndex = floor(frameCount / framesPerStep) % char2ActiveFrameCount;
  const char2SourceX = char2FrameIndex * char2ActiveFrameWidth;
  const char2Scale = (height / 3) / frameHeight;
  const char2DrawWidth = char2ActiveFrameWidth * char2Scale;
  const char2DrawHeight = char2ActiveFrameHeight * char2Scale;
  const char2Y = height - char2DrawHeight / 2; // 將角色二底部對齊畫布底部

  // 角色一在角色二左邊時角色二轉向
  const char2Facing = characterX < char2X ? -1 : 1;

  if (char2ActiveSprite) { // 繪製第二角色
    push();
    translate(char2X, char2Y);
    scale(char2Facing, 1);
    image(char2ActiveSprite, 0, 0, char2DrawWidth, char2DrawHeight, char2SourceX, 0, char2ActiveFrameWidth, char2ActiveFrameHeight);
    pop();
  }

  if (isCasting && frameCount - magicStartFrame >= magicFrameCount * framesPerStep) { // 檢查施法動畫是否已完整播放一次
    isCasting = false; // 結束施法動畫並恢復一般角色動作
    activeEffects.push({ x: characterX + magicDirection * characterWidth / 2, y: height - characterHeight * 0.58, direction: magicDirection });
  }

  const activeSprite = isCasting ? magicSprite : isWalking ? walkSprite : characterSprite;
  const activeFrameCount = isCasting ? magicFrameCount : isWalking ? walkFrameCount : frameCountInSprite;
  const activeFrameWidth = isCasting ? magicFrameWidth : isWalking ? walkFrameWidth : frameWidth;
  const activeFrameHeight = isCasting ? magicFrameHeight : isWalking ? walkFrameHeight : frameHeight;
  const elapsedMagicFrames = frameCount - magicStartFrame;
  const frameIndex = isCasting ? floor(elapsedMagicFrames / framesPerStep) : floor(frameCount / framesPerStep) % activeFrameCount;
  const sourceX = frameIndex * activeFrameWidth;
  const activeWidth = activeFrameWidth * characterScale;
  const activeHeight = activeFrameHeight * characterScale;
  const characterY = height - activeHeight / 2;

  push();
  translate(characterX, characterY);
  scale(isCasting ? magicDirection : facingDirection, 1);
  image(activeSprite, 0, 0, activeWidth, activeHeight, sourceX, 0, activeFrameWidth, activeFrameHeight);
  pop();

  // 更新與繪製角色一的飛行魔法特效
  const effectScale = characterScale;
  const effectWidth = effectFrameWidth * effectScale;
  const effectHeight = effectFrameHeight * effectScale;
  const effectSpeed = max(6, width * 0.008);
  for (let effectIndex = activeEffects.length - 1; effectIndex >= 0; effectIndex--) {
    const effect = activeEffects[effectIndex];
    effect.x += effect.direction * effectSpeed;
    if (effect.x > width || effect.x < 0) {
      activeEffects.splice(effectIndex, 1);
      continue;
    }
    const effectFrameIndex = floor(frameCount / framesPerStep) % effectFrameCount;
    push();
    translate(effect.x, effect.y);
    scale(effect.direction, 1);
    image(magicEffectSprite, 0, 0, effectWidth, effectHeight, effectFrameIndex * effectFrameWidth, 0, effectFrameWidth, effectFrameHeight);
    pop();
  }

  // 當角色一接近角色二時，在畫布上方中央繪製透明度為 90 的黃色數學選擇題方框
  if (char2IsAction) {
    drawQuizBox();
  } else {
    optionButtons = [];
  }

  // 更新並繪製答對煙火特效或答錯閃電特效（持續三秒）
  updateAndDrawQuizEffects();
} // 結束繪圖函式

// 繪製上方置中的透明度 90 黃色方框、數學加法題目與四個選項按鈕
function drawQuizBox() {
  const boxW = width / 3; // 方框寬為整個畫布寬的 1/3
  const boxH = height / 2; // 方框高為整個畫布高的 1/2
  const boxX = (width - boxW) / 2; // 方框中間對準畫布中間
  const boxY = 12; // 方框上方靠近畫布上方

  push();
  rectMode(CORNER);

  // 繪製透明度為 90 的黃色方框
  fill(255, 230, 0, 90);
  stroke(220, 170, 0, 180);
  strokeWeight(2);
  rect(boxX, boxY, boxW, boxH, 14);

  // 顯示標題與數學加法題目
  noStroke();
  fill(30, 30, 30);
  textAlign(CENTER, CENTER);

  const titleSize = constrain(boxH * 0.075, 14, 22);
  textSize(titleSize);
  text("數學加法挑戰", boxX + boxW / 2, boxY + boxH * 0.12);

  const questionSize = constrain(boxH * 0.14, 20, 40);
  textStyle(BOLD);
  textSize(questionSize);
  text(currentQuestion.text, boxX + boxW / 2, boxY + boxH * 0.28);
  textStyle(NORMAL);

  // 繪製四個作答按鈕（2x2 網格排列於方框下半部）
  const labels = ["A", "B", "C", "D"];
  const cols = 2;
  const rows = 2;
  const padX = boxW * 0.08;
  const gapX = boxW * 0.06;
  const gapY = boxH * 0.05;
  const gridTop = boxY + boxH * 0.42;
  const gridHeight = boxH * 0.44;
  const btnW = (boxW - padX * 2 - gapX) / cols;
  const btnH = (gridHeight - gapY) / rows;

  optionButtons = [];

  for (let i = 0; i < 4; i++) {
    const col = i % cols;
    const row = floor(i / cols);
    const btnX = boxX + padX + col * (btnW + gapX);
    const btnY = gridTop + row * (btnH + gapY);

    // 儲存按鈕位置供 mousePressed 點擊判定使用
    optionButtons.push({
      x: btnX,
      y: btnY,
      w: btnW,
      h: btnH,
      index: i,
      value: currentQuestion.options[i]
    });

    // 判斷滑鼠是否懸停在按鈕上
    const isHovered =
      mouseX >= btnX &&
      mouseX <= btnX + btnW &&
      mouseY >= btnY &&
      mouseY <= btnY + btnH;

    // 依據作答狀態與滑鼠懸停設定按鈕顏色
    if (selectedOptionIndex === i && quizResultState === "correct") {
      fill(76, 175, 80, 220); // 答對綠色
    } else if (selectedOptionIndex === i && quizResultState === "wrong") {
      fill(244, 67, 54, 220); // 答錯紅色
    } else if (isHovered) {
      fill(255, 255, 255, 235); // 滑鼠懸停亮白
    } else {
      fill(255, 255, 255, 185); // 一般半透明白底按鈕
    }

    stroke(80, 80, 80, 180);
    strokeWeight(1.5);
    rect(btnX, btnY, btnW, btnH, 10);

    // 繪製按鈕選項文字
    noStroke();
    fill(selectedOptionIndex === i && quizResultState !== "none" ? 255 : 20);
    textSize(constrain(btnH * 0.42, 14, 26));
    text(`${labels[i]}. ${currentQuestion.options[i]}`, btnX + btnW / 2, btnY + btnH / 2);
  }

  // 方框底部回饋提示文字
  if (quizResultState === "correct") {
    fill(20, 120, 40);
    textStyle(BOLD);
    textSize(constrain(boxH * 0.075, 14, 22));
    text("答對了！煙火慶祝中...", boxX + boxW / 2, boxY + boxH * 0.93);
  } else if (quizResultState === "wrong") {
    fill(185, 25, 25);
    textStyle(BOLD);
    textSize(constrain(boxH * 0.075, 14, 22));
    text("答錯了！請再選一次", boxX + boxW / 2, boxY + boxH * 0.93);
  }

  pop();
}

// 觸發煙火粒子爆破（答對時呼叫）
function spawnFireworkBurst(cx, cy) {
  const colors = [
    [255, 82, 82],
    [255, 215, 64],
    [105, 240, 174],
    [64, 196, 255],
    [224, 64, 251],
    [255, 110, 64]
  ];
  const baseColor = random(colors);
  const particleCount = 45;

  for (let i = 0; i < particleCount; i++) {
    const angle = (TWO_PI * i) / particleCount + random(-0.08, 0.08);
    const speed = random(2.5, 8.5);
    fireworkParticles.push({
      x: cx,
      y: cy,
      vx: cos(angle) * speed,
      vy: sin(angle) * speed,
      alpha: 255,
      size: random(4, 8),
      color: baseColor
    });
  }
}

// 產生一道隨機閃電折線路徑（答錯時呼叫）
function spawnLightningBolt() {
  const startX = random(width * 0.15, width * 0.85);
  let currX = startX;
  let currY = 0;
  let points = [{ x: currX, y: currY }];

  const segments = 12;
  const stepY = (height * 0.85) / segments;

  for (let i = 0; i < segments; i++) {
    currX += random(-45, 45);
    currY += stepY;
    points.push({ x: currX, y: currY });
  }

  lightningBolts.push({
    points: points,
    alpha: 255
  });
}

// 更新並繪製三秒煙火與閃電特效
function updateAndDrawQuizEffects() {
  const now = millis();

  // 若三秒特效時間結束，恢復狀態（答對時自動產生下一題）
  if (quizResultState !== "none" && now >= effectEndTime) {
    if (quizResultState === "correct") {
      generateAdditionQuestion();
    }
    quizResultState = "none";
    selectedOptionIndex = -1;
    fireworkParticles = [];
    lightningBolts = [];
  }

  // 答對狀態：持續三秒定期施放煙火並更新粒子
  if (quizResultState === "correct") {
    if (frameCount % 22 === 1) {
      spawnFireworkBurst(random(width * 0.15, width * 0.85), random(height * 0.15, height * 0.55));
    }
  }

  // 繪製所有煙火粒子
  if (fireworkParticles.length > 0) {
    push();
    noStroke();
    for (let i = fireworkParticles.length - 1; i >= 0; i--) {
      const p = fireworkParticles[i];
      p.x += p.vx;
      p.y += p.vy;
      p.vy += 0.12; // 重力下墜感
      p.vx *= 0.98;
      p.alpha -= 4.5;

      if (p.alpha <= 0) {
        fireworkParticles.splice(i, 1);
        continue;
      }

      fill(p.color[0], p.color[1], p.color[2], p.alpha);
      circle(p.x, p.y, p.size);
    }
    pop();
  }

  // 答錯狀態：持續三秒產生閃電與微閃光
  if (quizResultState === "wrong") {
    if (frameCount % 16 === 1) {
      spawnLightningBolt();
    }
  }

  // 繪製所有閃電折線
  if (lightningBolts.length > 0) {
    push();
    noFill();
    for (let i = lightningBolts.length - 1; i >= 0; i--) {
      const bolt = lightningBolts[i];

      // 閃電出現瞬間產生淡白紫閃光
      if (bolt.alpha > 200) {
        noStroke();
        fill(230, 235, 255, (bolt.alpha - 200) * 1.4);
        rect(0, 0, width, height);
      }

      // 外層藍紫色光暈
      noFill();
      stroke(140, 170, 255, bolt.alpha * 0.65);
      strokeWeight(9);
      beginShape();
      for (const pt of bolt.points) {
        vertex(pt.x, pt.y);
      }
      endShape();

      // 內層亮白色電弧核心
      stroke(255, 255, 255, bolt.alpha);
      strokeWeight(3);
      beginShape();
      for (const pt of bolt.points) {
        vertex(pt.x, pt.y);
      }
      endShape();

      bolt.alpha -= 14;
      if (bolt.alpha <= 0) {
        lightningBolts.splice(i, 1);
      }
    }
    pop();
  }
}

// 滑鼠點擊選項按鈕事件處理
function mousePressed() {
  if (!char2IsAction || optionButtons.length === 0) return;

  for (const btn of optionButtons) {
    if (
      mouseX >= btn.x &&
      mouseX <= btn.x + btn.w &&
      mouseY >= btn.y &&
      mouseY <= btn.y + btn.h
    ) {
      selectedOptionIndex = btn.index;
      effectEndTime = millis() + 3000; // 設定特效持續 3 秒（3000 毫秒）

      if (btn.value === currentQuestion.answer) {
        // 答對：觸發三秒放煙火特效
        quizResultState = "correct";
        lightningBolts = [];
        fireworkParticles = [];
        spawnFireworkBurst(width * 0.3, height * 0.3);
        spawnFireworkBurst(width * 0.7, height * 0.3);
      } else {
        // 答錯：觸發三秒閃電特效
        quizResultState = "wrong";
        fireworkParticles = [];
        lightningBolts = [];
        spawnLightningBolt();
      }
      break;
    }
  }
}

function keyPressed() { // 按下方向鍵時切換角色狀態與朝向
  if (keyCode === RIGHT_ARROW) { // 判斷是否按下右方向鍵
    isWalking = true; // 啟用走路動畫
    facingDirection = 1; // 讓角色面向右方
    return false; // 防止方向鍵捲動網頁
  }
  if (keyCode === LEFT_ARROW) { // 判斷是否按下左方向鍵
    isWalking = true; // 啟用走路動畫
    facingDirection = -1; // 讓角色面向左方
    return false; // 防止方向鍵捲動網頁
  }
  if (keyCode === 32) { // 判斷是否按下空白鍵
    if (!spaceIsDown && !isCasting) { // 僅在空白鍵新按下且角色未施法時觸發
      isCasting = true; // 開始播放施法動畫
      magicStartFrame = frameCount; // 記錄施法動畫的起始畫面
      magicDirection = facingDirection; // 鎖定施法當下角色面向
    }
    spaceIsDown = true; // 記錄空白鍵已按住以避免連續觸發
    return false; // 防止空白鍵捲動網頁
  }
}

function keyReleased() { // 鍵盤按鍵放開時更新按鍵狀態
  if (keyCode === 32) { // 判斷放開的是否為空白鍵
    spaceIsDown = false; // 允許下次按空白鍵重新施法
  }
}

function windowResized() { // 視窗尺寸改變時重新調整畫布
  resizeCanvas(windowWidth, windowHeight); // 將畫布同步為新的視窗尺寸
  characterX = constrain(characterX, 1, width - 1); // 將角色位置限制在縮放後畫布內
}