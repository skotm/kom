const TOTAL_ROUNDS = 10;
const HAND_SIZE = 3;

const suits = [
  { symbol: "♠", name: "スペード" },
  { symbol: "♥", name: "ハート" },
  { symbol: "♦", name: "ダイヤ" },
  { symbol: "♣", name: "クラブ" },
];

const ranks = [
  { label: "2", value: 2 },
  { label: "3", value: 3 },
  { label: "4", value: 4 },
  { label: "5", value: 5 },
  { label: "6", value: 6 },
  { label: "7", value: 7 },
  { label: "8", value: 8 },
  { label: "9", value: 9 },
  { label: "10", value: 10 },
  { label: "J", value: 11 },
  { label: "Q", value: 12 },
  { label: "K", value: 13 },
  { label: "A", value: 14 },
];

const state = {
  round: 1,
  playerScore: 0,
  cpuScore: 0,
  playerDeck: [],
  cpuDeck: [],
  hand: [],
  gameOver: false,
};

const handEl = document.querySelector("#hand");
const roundEl = document.querySelector("#round");
const playerScoreEl = document.querySelector("#player-score");
const cpuScoreEl = document.querySelector("#cpu-score");
const playerPlayEl = document.querySelector("#player-play");
const cpuPlayEl = document.querySelector("#cpu-play");
const messageEl = document.querySelector("#message");
const newGameButton = document.querySelector("#new-game");

function createDeck() {
  const deck = [];
  for (const suit of suits) {
    for (const rank of ranks) {
      deck.push({ ...suit, ...rank });
    }
  }
  return shuffle(deck);
}

function shuffle(array) {
  const copy = [...array];
  for (let i = copy.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

function cardLabel(card) {
  return `${card.label}${card.symbol}`;
}

function drawCard(deck) {
  return deck.pop();
}

function refillHand() {
  while (state.hand.length < HAND_SIZE && state.playerDeck.length > 0) {
    state.hand.push(drawCard(state.playerDeck));
  }
}

function renderHand() {
  handEl.innerHTML = "";
  state.hand.forEach((card, index) => {
    const button = document.createElement("button");
    button.className = "card";
    button.innerHTML = `<div class="value">${card.label}${card.symbol}</div><div class="suit">${card.name}</div>`;
    button.addEventListener("click", () => playTurn(index));
    handEl.appendChild(button);
  });
}

function updateStatus() {
  roundEl.textContent = `${Math.min(state.round, TOTAL_ROUNDS)} / ${TOTAL_ROUNDS}`;
  playerScoreEl.textContent = String(state.playerScore);
  cpuScoreEl.textContent = String(state.cpuScore);
}

function playTurn(handIndex) {
  if (state.gameOver) {
    return;
  }

  const playerCard = state.hand.splice(handIndex, 1)[0];
  const cpuCard = drawCard(state.cpuDeck);

  playerPlayEl.textContent = cardLabel(playerCard);
  cpuPlayEl.textContent = cardLabel(cpuCard);

  const bonusText = "（ハート勝利ボーナス +1）";

  if (playerCard.value > cpuCard.value) {
    state.playerScore += 2;
    if (playerCard.symbol === "♥") {
      state.playerScore += 1;
      messageEl.textContent = `あなたの勝ち！ ${cardLabel(playerCard)} が上回りました ${bonusText}`;
    } else {
      messageEl.textContent = `あなたの勝ち！ ${cardLabel(playerCard)} が上回りました。`;
    }
  } else if (playerCard.value < cpuCard.value) {
    state.cpuScore += 2;
    if (cpuCard.symbol === "♥") {
      state.cpuScore += 1;
      messageEl.textContent = `CPUの勝ち！ ${cardLabel(cpuCard)} が強い。${bonusText}`;
    } else {
      messageEl.textContent = `CPUの勝ち！ ${cardLabel(cpuCard)} が強い。`;
    }
  } else {
    state.playerScore += 1;
    state.cpuScore += 1;
    messageEl.textContent = `引き分け！ お互いに1点獲得。`;
  }

  state.round += 1;

  refillHand();
  renderHand();
  updateStatus();

  if (state.round > TOTAL_ROUNDS) {
    endGame();
  }
}

function endGame() {
  state.gameOver = true;
  if (state.playerScore > state.cpuScore) {
    messageEl.textContent = `🎉 ゲーム終了！あなたの勝利です！（${state.playerScore} - ${state.cpuScore}）`;
  } else if (state.playerScore < state.cpuScore) {
    messageEl.textContent = `ゲーム終了。CPUの勝利…（${state.playerScore} - ${state.cpuScore}） もう一回挑戦しよう！`;
  } else {
    messageEl.textContent = `ゲーム終了！引き分け！（${state.playerScore} - ${state.cpuScore}）`;
  }
}

function setupGame() {
  const deck = createDeck();
  const midpoint = Math.floor(deck.length / 2);

  state.round = 1;
  state.playerScore = 0;
  state.cpuScore = 0;
  state.playerDeck = deck.slice(0, midpoint);
  state.cpuDeck = deck.slice(midpoint);
  state.hand = [];
  state.gameOver = false;

  playerPlayEl.textContent = "?";
  cpuPlayEl.textContent = "?";

  refillHand();
  renderHand();
  updateStatus();
  messageEl.textContent = "ゲームを開始しました。カードを1枚選んでください！";
}

newGameButton.addEventListener("click", setupGame);
setupGame();
