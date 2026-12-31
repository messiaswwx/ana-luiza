const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
const sky = document.querySelector('#sky');
const motion = document.querySelector('#motion');
let heartsEnabled;
function setHearts(enabled) {
  heartsEnabled = enabled;
  sky.classList.toggle('active', enabled);
  motion.setAttribute('aria-pressed', String(enabled));
  motion.title = enabled ? 'Pausar corações' : 'Ativar corações';
}
setHearts(!reducedMotion.matches);
reducedMotion.addEventListener('change', () => setHearts(!reducedMotion.matches));
motion.addEventListener('click', () => {
  setHearts(!heartsEnabled);
  const box = motion.getBoundingClientRect();
  spawnHeartBurst(box.left + box.width / 2, box.bottom);
});

for (let i = 0; i < 32; i++) {
  const heart = document.createElement('span');
  heart.textContent = i % 3 ? '♥' : '♡';
  heart.style.left = (i * 37 % 100) + '%';
  heart.style.fontSize = (20 + i % 5 * 5) + 'px';
  heart.style.animationDuration = (8 + i % 6) + 's';
  heart.style.animationDelay = -(i * 7.37 % 21) + 's';
  sky.append(heart);
}

document.addEventListener("visibilitychange", () => sky.classList.toggle("paused", document.hidden));
const compactScreen = matchMedia("(max-width: 760px)");

function spawnHeartBurst(x, y, count = 28) {
  if (!heartsEnabled || document.hidden) return;
  const limit = compactScreen.matches ? 24 : 48;
  count = Math.min(count, limit - document.querySelectorAll(".burst").length);
  for (let i = 0; i < count; i++) {
    const heart = document.createElement('span');
    heart.className = 'burst';
    heart.setAttribute('aria-hidden', 'true');
    heart.textContent = i % 5 ? '♥' : '✦';
    const angle = i * 2 * Math.PI / count;
    const radius = 45 + Math.random() * 125;
    const dx = radius * Math.cos(angle);
    const dy = radius * Math.sin(angle);
    Object.assign(heart.style, {
      left: x + 'px', top: y + 'px', fontSize: (14 + Math.random()*20) + 'px',
      color: ['#d3194e','#ff839d','#f04864','#ffb5c9'][i % 4]
    });
    document.body.append(heart);
    heart.animate([
      { transform: 'scale(.2)' },
      { transform: `translate(${dx*.7}px,${dy*.7-35}px) scale(1.2)`, opacity: 1, offset: .38 },
      { transform: `translate(${dx}px,${dy+35}px) rotate(${dx}deg) scale(.4)`, opacity: 0 }
    ], {duration: 800 + Math.random()*550, easing: 'ease-out'}).onfinish = () => heart.remove();
  }
}

const notes = [
  'Meu lugar favorito é pertinho de você.',
  'Eu amo o jeitinho que você sorri.',
  'Sua fé me aproxima de Jesus.',
  'Seu cuidado faz meu coração descansar.',
  'Que sorte a minha de segurar sua mão!'
];
let note = 0;
document.querySelector('#kiss').addEventListener('click', event => {
  const rect = event.currentTarget.getBoundingClientRect();
  event.currentTarget.classList.add("touched");
  spawnHeartBurst(rect.x + rect.width/2, rect.y + rect.height/2, 40);
  note = (note + 1) % notes.length;
  document.querySelector('figcaption').textContent = notes[note];
});
document.querySelectorAll('header a, #topo a').forEach(link => {
  link.addEventListener('click', e => spawnHeartBurst(e.clientX, e.clientY, 16));
});

const audio = document.getElementById('bg-audio');
const heroPlayBtn = document.getElementById('hero-play-btn');
const floatingPlayBtn = document.getElementById('floating-play-btn');
const heroPlayIcon = document.getElementById('hero-play-icon');
const floatingPlayIcon = document.getElementById('floating-play-icon');
const progressBar = document.getElementById('progress-bar');
const progressContainer = document.getElementById('progress-container');
const currentTimeEl = document.getElementById('current-time');
const durationTimeEl = document.getElementById('duration-time');
const lyricTicker = document.getElementById('lyric-ticker');
const toggleYtBtn = document.getElementById('toggle-yt-btn');
const ytEmbedBox = document.getElementById('yt-embed-box');
const ytIframe = document.getElementById('yt-iframe');

const PLAY_SVG = '<path d="M8 5v14l11-7z"/>';
const PAUSE_SVG = '<path d="M6 19h4V5H6v14zm8-14v14h4V5h-4z"/>';

const lyricsLines = [
  '“O nosso amor tem cheiro de mar, tem tons de verde água sem fim...”',
  '“E com suas mãos segurando as minhas...”',
  '“E os nossos pés firmados sobre a Rocha, então prosseguiremos...”',
  '“Tem sossego, paz e a presença de Deus em cada detalhe nosso...”'
];
let lyricIndex = 0;

setInterval(() => {
  lyricIndex = (lyricIndex + 1) % lyricsLines.length;
  lyricTicker.style.opacity = '0';
  setTimeout(() => {
    lyricTicker.textContent = lyricsLines[lyricIndex];
    lyricTicker.style.opacity = '1';
  }, 350);
}, 5500);

function updateMusicUI(isPlaying) {
  heroPlayIcon.innerHTML = isPlaying ? PAUSE_SVG : PLAY_SVG;
  floatingPlayIcon.innerHTML = isPlaying ? PAUSE_SVG : PLAY_SVG;
  floatingPlayBtn.setAttribute('aria-pressed', String(isPlaying));
  document.querySelector('.song-Wave-badge').hidden = !isPlaying;
}

updateMusicUI(false);
audio.volume = 0.85;

audio.addEventListener('playing', () => updateMusicUI(true));
audio.addEventListener('pause', () => updateMusicUI(false));

function playMusic() {
  audio.play().catch(error => {
    if (error.name === 'NotAllowedError') {
      document.addEventListener('click', startOnFirstTap, { once: true });
    }
  });
}

function startOnFirstTap(event) {
  if (event.target.closest('#hero-play-btn, #floating-play-btn, #toggle-yt-btn')) return;
  if (audio.paused) playMusic();
}

function toggleMusic() {
  if (audio.paused) playMusic();
  else audio.pause();
}

playMusic();

heroPlayBtn.addEventListener('click', toggleMusic);
floatingPlayBtn.addEventListener('click', toggleMusic);

function formatSeconds(sec) {
  if (!sec || isNaN(sec)) return '0:00';
  const m = Math.floor(sec / 60);
  const s = Math.floor(sec % 60);
  return `${m}:${s < 10 ? '0' : ''}${s}`;
}

audio.addEventListener('loadedmetadata', () => {
  durationTimeEl.textContent = formatSeconds(audio.duration);
});

audio.addEventListener('timeupdate', () => {
  if (audio.duration) {
    const pct = (audio.currentTime / audio.duration) * 100;
    progressBar.style.width = `${pct}%`;
    currentTimeEl.textContent = formatSeconds(audio.currentTime);
    durationTimeEl.textContent = formatSeconds(audio.duration);
  }
});

progressContainer.addEventListener('click', (e) => {
  const rect = progressContainer.getBoundingClientRect();
  const clickX = e.clientX - rect.left;
  if (audio.duration) {
    audio.currentTime = (clickX / rect.width) * audio.duration;
  }
});

toggleYtBtn.addEventListener('click', () => {
  const isOpen = ytEmbedBox.classList.toggle('active');
  if (isOpen) {
    audio.pause();
    updateMusicUI(false);
    if (!ytIframe.hasAttribute('src')) {
      ytIframe.src = 'https://www.youtube.com/embed/OC1VhrzkxSM?rel=0';
    }
    toggleYtBtn.textContent = '✕ Fechar vídeo do YouTube e voltar ao áudio da página';
  } else {
    ytIframe.removeAttribute('src');
    toggleYtBtn.textContent = '🎬 Ver vídeo completo com letra (YouTube)';
  }
});

// =========================================================
// 3. VERSÍCULO INTERATIVO (1 CORÍNTIOS 13:4-7)
// =========================================================
const highlights = document.querySelectorAll('.scripture-highlight');
const noteBox = document.getElementById('scripture-note-box');

highlights.forEach((item) => {
  item.addEventListener('click', (e) => {
    highlights.forEach((h) => h.classList.remove('active'));
    item.classList.add('active');
    const note = item.getAttribute('data-note');
    noteBox.innerHTML = `✨ <strong>No nosso amor:</strong> ${note}`;
    spawnHeartBurst(e.clientX, e.clientY, 14);
  });
});

// =========================================================
// 4. FOTOS (CORAÇÕES & LIGHTBOX EM TELA CHEIA)
// =========================================================
window.toggleHeart = function (btn) {
  btn.classList.toggle('liked');
  const span = btn.querySelector('span');
  const rect = btn.getBoundingClientRect();
  if (btn.classList.contains('liked')) {
    span.textContent = '❤️';
    spawnHeartBurst(rect.left + rect.width / 2, rect.top, 20);
  } else {
    span.textContent = '🤍';
  }
};

const lightbox = document.getElementById('lightbox');
const lightboxImg = document.getElementById('lightbox-img');
const lightboxCaption = document.getElementById('lightbox-caption');
const lightboxClose = document.getElementById('lightbox-close');

document.querySelectorAll('.memory-photo-frame').forEach((frame) => {
  frame.addEventListener('click', () => {
    const src = frame.getAttribute('data-full');
    const caption = frame.getAttribute('data-caption');
    lightboxImg.src = src;
    lightboxCaption.textContent = caption;
    lightbox.classList.add('open');
  });
});

lightboxClose.addEventListener('click', () => lightbox.classList.remove('open'));
lightbox.addEventListener('click', (e) => {
  if (e.target === lightbox) lightbox.classList.remove('open');
});

// =========================================================
// 5. MINI-QUIZ SOBRE A HISTÓRIA DO GABRIEL & ANA LUIZA
// =========================================================
const quizData = [
  {
    question: 'Onde nós nos vimos, nos conhecemos e você começou a orar por mim?',
    options: [
      'Na Festa da Colheita 🌾',
      'Em um acampamento de férias',
      'Na fila da cantina depois do culto'
    ],
    correct: 0,
    successMsg: 'Isso mesmo! Na Festa da Colheita! Foi ali que você se apaixonou por mim (não sei como kkkk) e começou a orar por mim ❤️'
  },
  {
    question: 'Qual foi a data exata em que eu abri o coração e me declarei pra você?',
    options: [
      '15/11/2025',
      '08/12/2025 💌',
      '25/12/2025'
    ],
    correct: 1,
    successMsg: '08/12/2025! Um dia inesquecível que mudou tudo entre nós dois!'
  },
  {
    question: 'Onde aconteceu o melhor abraço que a gente já teve?',
    options: [
      'Na saída da aula',
      'Na praça da cidade',
      'Na festa de confraternização da igreja 🤗'
    ],
    correct: 2,
    successMsg: 'Sim!! Aquele abraço na festa de confraternização da igreja foi simplesmente o melhor abraço do mundo!'
  },
  {
    question: 'Em qual momento especial nós ficamos de mãos dadas caminhando juntos?',
    options: [
      'Na Caminhada Pra Cristo 🤝',
      'No passeio do shopping',
      'Na gincana de jovens'
    ],
    correct: 0,
    successMsg: 'Na Caminhada Pra Cristo! De mãos dadas e com Jesus guiando os nossos passos ✨'
  },
  {
    question: 'E o que nós já ficamos fazendo uma madrugada inteira juntos?',
    options: [
      'Discutindo sobre qual filme assistir',
      'Chorando a madrugada toda com você (de amor!) 😭❤️',
      'Jogando videogame até amanhecer'
    ],
    correct: 1,
    successMsg: 'SIM! Chorando a madrugada toda de tanto amor! Agora o selo dourado da sua carta está destravado! 🔓✨'
  }
];

let currentQuizIndex = 0;
const quizProgressEl = document.getElementById('quiz-progress');
const quizQuestionNumEl = document.getElementById('quiz-question-num');
const quizQuestionTextEl = document.getElementById('quiz-question-text');
const quizOptionsEl = document.getElementById('quiz-options');
const quizFeedbackEl = document.getElementById('quiz-feedback');
const quizNextBtn = document.getElementById('quiz-next-btn');

function renderQuiz() {
  quizProgressEl.innerHTML = '';
  quizData.forEach((_, idx) => {
    const dot = document.createElement('div');
    dot.className = 'quiz-step-dot';
    if (idx < currentQuizIndex) dot.classList.add('done');
    if (idx === currentQuizIndex) dot.classList.add('active');
    quizProgressEl.appendChild(dot);
  });

  const item = quizData[currentQuizIndex];
  quizQuestionNumEl.textContent = `Pergunta ${currentQuizIndex + 1} de ${quizData.length}`;
  quizQuestionTextEl.textContent = item.question;
  quizOptionsEl.innerHTML = '';
  quizFeedbackEl.className = 'quiz-feedback';
  quizFeedbackEl.textContent = '';
  quizNextBtn.classList.remove('show');

  item.options.forEach((optText, idx) => {
    const btn = document.createElement('button');
    btn.className = 'quiz-option-btn';
    btn.innerHTML = `<span>${optText}</span><span>○</span>`;
    btn.addEventListener('click', (e) => handleQuizAnswer(idx, btn, e));
    quizOptionsEl.appendChild(btn);
  });
}

function handleQuizAnswer(selectedIndex, btnEl, event) {
  const item = quizData[currentQuizIndex];
  const allBtns = quizOptionsEl.querySelectorAll('.quiz-option-btn');

  if (selectedIndex === item.correct) {
    allBtns.forEach((b) => (b.disabled = true));
    btnEl.classList.add('correct');
    btnEl.querySelector('span:last-child').textContent = '✓';

    quizFeedbackEl.textContent = item.successMsg;
    quizFeedbackEl.className = 'quiz-feedback show success';
    spawnHeartBurst(event.clientX, event.clientY, 24);

    if (currentQuizIndex < quizData.length - 1) {
      quizNextBtn.textContent = 'Próxima Pergunta →';
      quizNextBtn.classList.add('show');
    } else {
      quizNextBtn.textContent = '✨ Ir para a Carta Desbloqueada ↓';
      quizNextBtn.classList.add('show');
      unlockEnvelopeBadge();
    }
  } else {
    btnEl.classList.add('wrong');
    btnEl.querySelector('span:last-child').textContent = '✕';
    quizFeedbackEl.textContent = 'Hmm, certeza mocinha? Tenta outra opção kkkk ❤️';
    quizFeedbackEl.className = 'quiz-feedback show retry';
    setTimeout(() => {
      btnEl.classList.remove('wrong');
      btnEl.querySelector('span:last-child').textContent = '○';
    }, 900);
  }
}

quizNextBtn.addEventListener('click', () => {
  if (currentQuizIndex < quizData.length - 1) {
    currentQuizIndex++;
    renderQuiz();
  } else {
    document.getElementById('carta-section').scrollIntoView({ behavior: reducedMotion.matches ? 'instant' : 'smooth' });
    setTimeout(() => openEnvelope(), 700);
  }
});

renderQuiz();

// =========================================================
// 6. ABERTURA DO ENVELOPE SELADO & CELEBRAÇÃO FINAL
// =========================================================
let isQuizCompleted = false;
const envelopeBox = document.getElementById('envelope-box');
const letterPaper = document.getElementById('letter-paper');
const envelopeStatusBanner = document.getElementById('envelope-status-banner');
const celebrateLoveBtn = document.getElementById('celebrate-love-btn');
const loveResponseMsg = document.getElementById('love-response-msg');
const waxSealIcon = document.getElementById('wax-seal-icon');
const waxSealText = document.getElementById('wax-seal-text');

function unlockEnvelopeBadge() {
  isQuizCompleted = true;
  envelopeBox.classList.remove('locked-envelope');
  envelopeBox.setAttribute('title', 'Clique para abrir a sua carta!');
  if (waxSealIcon) {
    waxSealIcon.innerHTML = '<path d="M12 3v18M8 8h8"/>';
  }
  if (waxSealText) {
    waxSealText.textContent = 'Abrir Carta';
  }
  envelopeStatusBanner.classList.remove('locked-warning');
  envelopeStatusBanner.innerHTML = '<span>🔓</span> <span>Selo dourado desbloqueado! Toque no envelope abaixo para abrir</span>';
}

function openEnvelope(event) {
  if (!isQuizCompleted) {
    envelopeBox.classList.remove('shake-locked');
    void envelopeBox.offsetWidth;
    envelopeBox.classList.add('shake-locked');
    envelopeStatusBanner.classList.add('locked-warning');
    envelopeStatusBanner.innerHTML = '<span>🔒</span> <span>Ei, sem pular etapas kkkk! Responda todas as 5 perguntas do Quiz acima primeiro! ❤️</span>';
    setTimeout(() => {
      document.getElementById('quiz-section').scrollIntoView({ behavior: reducedMotion.matches ? 'instant' : 'smooth', block: 'center' });
    }, 900);
    return;
  }

  if (envelopeBox.classList.contains('opened')) return;
  envelopeBox.classList.add('opened');
  envelopeStatusBanner.classList.remove('locked-warning');
  envelopeStatusBanner.innerHTML = '<span>💌</span> <span>Carta aberta com todo o meu amor para você, Ana Luiza!</span>';

  const rect = envelopeBox.getBoundingClientRect();
  const cx = event ? event.clientX : rect.left + rect.width / 2;
  const cy = event ? event.clientY : rect.top + rect.height / 2;
  spawnHeartBurst(cx, cy, 45);

  setTimeout(() => {
    letterPaper.classList.add('visible');
    letterPaper.scrollIntoView({ behavior: reducedMotion.matches ? 'instant' : 'smooth', block: 'start' });
  }, 650);
}

envelopeBox.addEventListener('click', (e) => openEnvelope(e));

celebrateLoveBtn.addEventListener('click', (e) => {
  loveResponseMsg.classList.add('show');
  celebrateLoveBtn.textContent = '❤️ Eu te amo pra sempre, Ana Luiza! ❤️';
  spawnHeartBurst(e.clientX, e.clientY, 55);
  setTimeout(() => {
    spawnHeartBurst(window.innerWidth * 0.25, window.innerHeight * 0.4, 35);
    spawnHeartBurst(window.innerWidth * 0.75, window.innerHeight * 0.4, 35);
  }, 300);
});

document.querySelectorAll('.keepsakes summary').forEach(summary => {

  summary.addEventListener('click', event => {
    if (summary.parentElement.open) return;
    const box = summary.getBoundingClientRect();
    spawnHeartBurst(event.clientX || box.left + box.width / 2,
      event.clientY || box.bottom - 30, summary.closest('.hands') ? 55 : 24);
  });
});
