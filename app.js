"use strict";

// 五十音表（空文字は表の空きマス）
const ROWS = [
  ["あ", "い", "う", "え", "お"],
  ["か", "き", "く", "け", "こ"],
  ["さ", "し", "す", "せ", "そ"],
  ["た", "ち", "つ", "て", "と"],
  ["な", "に", "ぬ", "ね", "の"],
  ["は", "ひ", "ふ", "へ", "ほ"],
  ["ま", "み", "む", "め", "も"],
  ["や", "", "ゆ", "", "よ"],
  ["ら", "り", "る", "れ", "ろ"],
  ["わ", "", "", "", "を"],
  ["ん", "", "", "", ""],
];

const topSection = document.getElementById("top");
const personSection = document.getElementById("person");
const personButton = document.getElementById("person-button");
const personImage = document.getElementById("person-image");
const bubble = document.getElementById("bubble");

// 一言テキストと画像一覧は一度だけ読み込んで使い回す
let phrasesPromise = null;
let imagesPromise = null;

function loadPhrases() {
  if (!phrasesPromise) {
    phrasesPromise = fetch("data/phrases.txt", { cache: "no-cache" })
      .then((res) => {
        if (!res.ok) throw new Error("phrases.txt が読み込めませんでした");
        return res.text();
      })
      .then((text) =>
        text
          .split(/\r?\n/)
          .map((line) => line.trim())
          .filter((line) => line.length > 0)
      );
  }
  return phrasesPromise;
}

function loadImages() {
  if (!imagesPromise) {
    imagesPromise = fetch("images/manifest.json", { cache: "no-cache" })
      .then((res) => {
        if (!res.ok) throw new Error("manifest.json が読み込めませんでした");
        return res.json();
      })
      .then((list) =>
        list.map((name) =>
          // 拡張子が書かれていなければ .jpg として扱う
          "images/" + (/\.[a-z0-9]+$/i.test(name) ? name : name + ".jpg")
        )
      );
  }
  return imagesPromise;
}

function pickRandom(items) {
  return items[Math.floor(Math.random() * items.length)];
}

async function showPerson(kana) {
  const [phrases, images] = await Promise.all([loadPhrases(), loadImages()]);

  // クリックされた文字を先頭に持つ文だけを候補にする
  const candidates = phrases.filter((line) => line.startsWith(kana));
  bubble.textContent =
    candidates.length > 0 ? pickRandom(candidates) : "考え中・・・";

  if (images.length > 0) {
    personImage.src = pickRandom(images);
  }

  topSection.hidden = true;
  personSection.hidden = false;
  window.scrollTo(0, 0);
}

function showTop() {
  personSection.hidden = true;
  topSection.hidden = false;
  window.scrollTo(0, 0);
}

// 五十音表を作る
const gojuon = document.getElementById("gojuon");
for (const row of ROWS) {
  for (const kana of row) {
    if (kana === "") {
      const empty = document.createElement("span");
      empty.className = "kana empty";
      empty.setAttribute("aria-hidden", "true");
      gojuon.appendChild(empty);
    } else {
      const button = document.createElement("button");
      button.type = "button";
      button.className = "kana";
      button.textContent = kana;
      button.addEventListener("click", () => showPerson(kana));
      gojuon.appendChild(button);
    }
  }
}

// 画像タップでトップへ戻る
personButton.addEventListener("click", showTop);
