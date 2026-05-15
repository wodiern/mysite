// 导航
function navigateTo(page) {
  document.querySelectorAll('.page').forEach(p => p.classList.remove('active'));
  document.querySelectorAll('.nav-link').forEach(l => l.classList.remove('active'));
  document.getElementById('page-' + page).classList.add('active');
  document.querySelector(`[data-page="${page}"]`).classList.add('active');

  if (page === 'math') {
    resetToSettings();
  }
}

document.querySelectorAll('.nav-link').forEach(link => {
  link.addEventListener('click', (e) => {
    e.preventDefault();
    navigateTo(link.dataset.page);
  });
});

// 速算游戏状态
let state = {
  difficulty: 'easy',
  timeLimit: 60,
  timeRemaining: 60,
  total: 0,
  correct: 0,
  wrong: 0,
  currentAnswer: null,
  timerInterval: null,
  running: false,
};

// 难度和时间选择
document.querySelectorAll('[data-difficulty]').forEach(btn => {
  btn.addEventListener('click', () => {
    document.querySelectorAll('[data-difficulty]').forEach(b => b.classList.remove('active'));
    btn.classList.add('active');
    state.difficulty = btn.dataset.difficulty;
  });
});

document.querySelectorAll('[data-time]').forEach(btn => {
  btn.addEventListener('click', () => {
    document.querySelectorAll('[data-time]').forEach(b => b.classList.remove('active'));
    btn.classList.add('active');
    state.timeLimit = parseInt(btn.dataset.time);
  });
});

// 生成题目
function generateQuestion() {
  let a, b, op, answer;

  const configs = {
    easy:   { max: 20, ops: ['+', '-'] },
    medium: { max: 50, ops: ['+', '-', '*'] },
    hard:   { max: 100, ops: ['+', '-', '*', '/'] },
  };

  const cfg = configs[state.difficulty];
  op = cfg.ops[Math.floor(Math.random() * cfg.ops.length)];

  switch (op) {
    case '+':
      a = rand(1, cfg.max);
      b = rand(1, cfg.max);
      answer = a + b;
      break;
    case '-':
      a = rand(1, cfg.max);
      b = rand(1, a); // 保证非负
      answer = a - b;
      break;
    case '*':
      a = rand(2, state.difficulty === 'medium' ? 12 : 20);
      b = rand(2, state.difficulty === 'medium' ? 12 : 20);
      answer = a * b;
      break;
    case '/':
      b = rand(2, 15);
      answer = rand(1, 15);
      a = b * answer; // 保证整除
      break;
  }

  state.currentAnswer = answer;
  const opSymbols = { '+': '+', '-': '-', '*': '×', '/': '÷' };
  document.getElementById('question').textContent = `${a} ${opSymbols[op]} ${b} = ?`;
}

function rand(min, max) {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

// 开始游戏
document.getElementById('btn-start').addEventListener('click', startGame);
document.getElementById('btn-retry').addEventListener('click', () => {
  document.getElementById('math-result').classList.add('hidden');
  document.getElementById('math-settings').classList.remove('hidden');
});

document.getElementById('btn-stop').addEventListener('click', endGame);

function startGame() {
  state = {
    ...state,
    timeRemaining: state.timeLimit,
    total: 0,
    correct: 0,
    wrong: 0,
    running: true,
  };

  document.getElementById('math-settings').classList.add('hidden');
  document.getElementById('math-result').classList.add('hidden');
  document.getElementById('math-game').classList.remove('hidden');

  updateStats();
  updateTimerDisplay();

  const input = document.getElementById('answer-input');
  const submit = document.getElementById('btn-submit');
  input.disabled = false;
  submit.disabled = false;
  input.value = '';
  input.focus();

  document.getElementById('feedback').textContent = '';

  generateQuestion();

  state.timerInterval = setInterval(() => {
    state.timeRemaining--;
    updateTimerDisplay();
    if (state.timeRemaining <= 0) {
      endGame();
    }
  }, 1000);
}

function endGame() {
  state.running = false;
  clearInterval(state.timerInterval);

  const input = document.getElementById('answer-input');
  input.disabled = true;
  document.getElementById('btn-submit').disabled = true;

  // 显示结果
  const accuracy = state.total > 0 ? Math.round((state.correct / state.total) * 100) : 0;

  document.getElementById('result-total').textContent = state.total;
  document.getElementById('result-correct').textContent = state.correct;
  document.getElementById('result-wrong').textContent = state.wrong;
  document.getElementById('result-accuracy').textContent = accuracy + '%';

  let message;
  if (accuracy >= 90) message = '太厉害了！你是速算高手！';
  else if (accuracy >= 70) message = '很不错，继续保持！';
  else if (accuracy >= 50) message = '还需努力，加油！';
  else message = '多多练习，你会越来越棒的！';
  document.getElementById('result-message').textContent = message;

  document.getElementById('math-game').classList.add('hidden');
  document.getElementById('math-result').classList.remove('hidden');
}

function resetToSettings() {
  state.running = false;
  clearInterval(state.timerInterval);
  document.getElementById('math-game').classList.add('hidden');
  document.getElementById('math-result').classList.add('hidden');
  document.getElementById('math-settings').classList.remove('hidden');
}

// 提交答案
function submitAnswer() {
  if (!state.running) return;

  const input = document.getElementById('answer-input');
  const val = input.value.trim();
  if (val === '') return;

  const userAnswer = parseInt(val);
  const feedback = document.getElementById('feedback');

  state.total++;

  if (userAnswer === state.currentAnswer) {
    state.correct++;
    feedback.textContent = '正确!';
    feedback.className = 'feedback correct';
  } else {
    state.wrong++;
    feedback.textContent = `错误，正确答案是 ${state.currentAnswer}`;
    feedback.className = 'feedback wrong';
  }

  updateStats();
  input.value = '';
  generateQuestion();

  // 反馈 0.5 秒后消失
  setTimeout(() => {
    if (feedback.textContent === '正确!') {
      feedback.textContent = '';
    }
  }, 500);
}

document.getElementById('btn-submit').addEventListener('click', submitAnswer);
document.getElementById('answer-input').addEventListener('keydown', (e) => {
  if (e.key === 'Enter') submitAnswer();
});

// 更新统计
function updateStats() {
  document.getElementById('total-count').textContent = state.total;
  document.getElementById('correct-count').textContent = state.correct;
  document.getElementById('wrong-count').textContent = state.wrong;

  const accuracy = state.total > 0 ? Math.round((state.correct / state.total) * 100) : 0;
  document.getElementById('accuracy').textContent = accuracy + '%';
}

// 更新计时器
function updateTimerDisplay() {
  const timerEl = document.getElementById('timer');
  timerEl.textContent = state.timeRemaining;

  const pct = (state.timeRemaining / state.timeLimit) * 100;
  const bar = document.getElementById('timer-bar-fill');
  bar.style.width = pct + '%';

  if (pct <= 20) {
    timerEl.style.color = '#f87171';
    bar.classList.add('warning');
  } else if (pct <= 40) {
    timerEl.style.color = '#f59e0b';
    bar.classList.remove('warning');
  } else {
    timerEl.style.color = '';
    bar.classList.remove('warning');
  }
}
