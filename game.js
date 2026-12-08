console.log("%c Welcome to Taylor Swift Song Test (Song Blitz)! Crafted by Kisa (2026).", "color: #DCA1A1; font-family: sans-serif; font-size: 14px; font-weight: bold;");

const CHRONOLOGICAL_ALBUMS = [
    "Taylor Swift",
    "Fearless",
    "Speak Now",
    "Red",
    "1989",
    "Reputation",
    "Lover",
    "folklore",
    "evermore",
    "Midnights",
    "The tortured Poets department",
    "The Life of a Showgirl"
];

const ALBUM_EMOJIS = {
    "Taylor Swift": "&#x1F49A;",
    "Fearless": "&#x1F49B;",
    "Speak Now": "&#x1F49C;",
    "Red": "&#x2764;&#xFE0F;",
    "1989": "&#x1F48E;",
    "Reputation": "&#x1F5A4;",
    "Lover": "&#x1F496;",
    "folklore": "&#x1faa9;",
    "evermore": "&#x1F90E;",
    "Midnights": "&#x1F499;",
    "The tortured Poets department": "&#x1F90D;",
    "The Life of a Showgirl": "&#x1F9E1;"
};

const ALBUM_COLORS = {
    "Taylor Swift": "#5fa87c",
    "Fearless": "#d4a843",
    "Speak Now": "#8c5ea8",
    "Red": "#b83b3b",
    "1989": "#6da9d2",
    "Reputation": "#4b4b54",
    "Lover": "#e082a4",
    "folklore": "#9aa0a6",
    "evermore": "#a86e44",
    "Midnights": "#3b558c",
    "The tortured Poets department": "#bfb6a8",
    "The Life of a Showgirl": "#e07a3d"
};

const ALL_ERAS_GRADIENT = "linear-gradient(90deg, #5fa87c, #d4a843, #8c5ea8, #b83b3b, #6da9d2, #e082a4, #3b558c, #e07a3d)";

const ERA_UPGRADE_BADGES = {
    "Taylor Swift": { emoji: "&#x1F3B8;", label: "Debut OG" },
    "Fearless": { emoji: "&#x1FAF6;", label: "Fearless" },
    "Speak Now": { emoji: "&#x1F49C;", label: "Wonderstruck" },
    "Red": { emoji: "&#x1F9E3;", label: "All Too Well" },
    "1989": { emoji: "&#x1F48E;", label: "Pop Bible" },
    "Reputation": { emoji: "&#x1F40D;", label: "End Game" },
    "Lover": { emoji: "&#x1F3F9;", label: "The Archer" },
    "folklore": { emoji: "&#x1FAA9;", label: "Mirrorball" },
    "evermore": { emoji: "&#x1F342;", label: "Willow" },
    "Midnights": { emoji: "&#x2728;", label: "Bejeweled" },
    "The tortured Poets department": { emoji: "&#x1FAB6;", label: "Tortured Poet" },
    "The Life of a Showgirl": { emoji: "&#x1F9E1;", label: "Showgirl" }
};

const DIFFICULTIES = {
    easy: { key: "easy", label: "Easy", clipSec: 10 },
    normal: { key: "normal", label: "Normal", clipSec: 3 },
    hard: { key: "hard", label: "Hard", clipSec: 1 }
};

const MAX_REPLAYS_PER_SONG = 3;
const LEADERBOARD_KEY = "ts_song_blitz_leaderboard";

let selectedDifficulty = "normal";
let gameQuestions = [];
let currentQuestionIndex = 0;
let score = 0;
let wrongSongs = [];
let filteredPool = [];
let selectedGameAlbums = [];
let totalReplaysUsedInGame = 0;

let currentPlayerName = "Swiftie";
let timerInterval = null;
let secondsElapsed = 0;
let questionStartTime = 0;

let replaysUsedThisTurn = 0;
let hasPlayedInitialClip = false;
let isSetupLeaderboardOpen = false;
let activeResultsDrawer = null;

// Active HTML5 audio controller
let activeAudio = null;
let clipStopTimer = null;
let clipProgressFrame = null;
let isClipPlaying = false;

function escapeHtml(str) {
    return String(str)
        .replace(/&/g, "&amp;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;")
        .replace(/"/g, "&quot;");
}

function getCanonicalAlbumName(albumToken) {
    if (!albumToken) return "Unknown Album";
    const normalized = albumToken.toLowerCase().trim();
    const canonical = CHRONOLOGICAL_ALBUMS.find(
        a => a.toLowerCase().replace(/ /g, "_") === normalized
    );
    if (canonical) return canonical;

    return albumToken
        .replace(/_/g, ' ')
        .replace(/\b\w/g, char => char.toUpperCase());
}

function pure(text) {
    if (!text) return '';
    return text
        .toLowerCase()
        .replace(/&/g, 'and')
        .replace(/[^a-z0-9$]/g, '');
}

function checkGuessMatch(playerGuess, actualTitle) {
    const pGuess = pure(playerGuess);
    if (!pGuess) return false;

    const targets = new Set();
    const spokenTitle = actualTitle.replace(/\$/g, 's');
    targets.add(pure(spokenTitle));
    targets.add(pure(actualTitle));

    if (actualTitle.includes('(') || actualTitle.includes('[')) {
        const baseTitle = actualTitle.split(/[\(\[]/)[0];
        targets.add(pure(baseTitle.replace(/\$/g, 's')));
        targets.add(pure(baseTitle));
    }

    if (actualTitle.includes('$') && pGuess.includes('$')) {
        if (targets.has(pGuess.replace(/\$/g, 's'))) return true;
    }

    return targets.has(pGuess);
}

function selectDifficulty(diffKey) {
    if (!DIFFICULTIES[diffKey]) return;
    selectedDifficulty = diffKey;
    document.querySelectorAll('.diff-btn').forEach(btn => {
        btn.classList.toggle('active', btn.dataset.diff === diffKey);
    });
}

function updateAvailablePool() {
    const numInput = document.getElementById("num-questions");
    const label = document.getElementById("question-label");
    if (!numInput || !label) return;

    const safeDatabase = (typeof audioDatabase !== 'undefined') ? audioDatabase : [];
    const activeDisplayNames = Array.from(document.querySelectorAll('.album-picker:checked')).map(cb => cb.value);
    const activeDatabaseTokens = activeDisplayNames.map(name => name.toLowerCase().replace(/ /g, "_"));

    filteredPool = safeDatabase.filter(song => {
        const songAlbumToken = (song.album || "unknown_album").toLowerCase().trim();
        return activeDatabaseTokens.includes(songAlbumToken) && !!song.previewUrl;
    });

    if (filteredPool.length === 0) {
        label.innerText = "Please select at least one album!";
        numInput.max = 0;
        numInput.value = 0;
        numInput.disabled = true;
    } else {
        numInput.disabled = false;
        numInput.max = filteredPool.length;
        if (parseInt(numInput.value) > filteredPool.length || parseInt(numInput.value) <= 0) {
            numInput.value = Math.min(10, filteredPool.length);
        }
        label.innerText = `Number of songs (Max: ${filteredPool.length}):`;
    }
}

function initGameSetup() {
    const checkboxContainer = document.getElementById("album-checkboxes");
    if (!checkboxContainer) return;

    const safeDatabase = (typeof audioDatabase !== 'undefined') ? audioDatabase : [];
    const dbAlbums = Array.from(new Set(safeDatabase.map(s => s.album).filter(Boolean)));

    const availableAlbums = dbAlbums.map(albumToken => getCanonicalAlbumName(albumToken));
    availableAlbums.sort((a, b) => {
        let indexA = CHRONOLOGICAL_ALBUMS.indexOf(a);
        let indexB = CHRONOLOGICAL_ALBUMS.indexOf(b);
        if (indexA === -1) indexA = 999;
        if (indexB === -1) indexB = 999;
        return indexA - indexB;
    });

    checkboxContainer.innerHTML = availableAlbums.map(album => {
        const emoji = ALBUM_EMOJIS[album] || "&#x1F3B5;";
        return `
            <label>
                <input type="checkbox" class="album-picker" value="${album}" checked>
                ${emoji} ${album}
            </label>
        `;
    }).join('');

    document.querySelectorAll('.album-picker').forEach(checkbox => {
        checkbox.addEventListener('change', updateAvailablePool);
    });

    updateAvailablePool();
    renderLeaderboardView();

    const nameInput = document.getElementById("player-name");
    if (nameInput) {
        nameInput.addEventListener("keydown", (e) => {
            if (e.key === "Enter") {
                e.preventDefault();
                startGame();
            }
        });
        nameInput.focus();
    }
}

function toggleCustomize() {
    const panel = document.getElementById("custom-panel");
    const btn = document.getElementById("customize-btn");
    if (!panel || !btn) return;
    const isHidden = panel.classList.toggle("hidden");
    btn.innerText = isHidden ? "Customize" : "Hide Options";
}

function setAllAlbums(checked) {
    document.querySelectorAll('.album-picker').forEach(cb => { cb.checked = checked; });
    updateAvailablePool();
}

function fisherYatesShuffle(array) {
    for (let i = array.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [array[i], array[j]] = [array[j], array[i]];
    }
    return array;
}

function stopCurrentAudio() {
    if (clipStopTimer) {
        clearTimeout(clipStopTimer);
        clipStopTimer = null;
    }
    if (clipProgressFrame) {
        cancelAnimationFrame(clipProgressFrame);
        clipProgressFrame = null;
    }
    if (activeAudio) {
        try {
            activeAudio.pause();
            activeAudio.onloadedmetadata = null;
            activeAudio.onerror = null;
        } catch (e) {}
        activeAudio = null;
    }
    isClipPlaying = false;
    setAudioVisualState(false);
}

function setAudioVisualState(playing) {
    const playBtn = document.getElementById("play-circle-btn");
    const playIcon = document.getElementById("play-circle-icon");
    const waves = document.getElementById("waveform-bars");
    if (playBtn) playBtn.classList.toggle("playing", playing);
    if (playIcon) playIcon.innerHTML = playing ? "&#9646;&#9646;" : "&#9654;";
    if (waves) waves.classList.toggle("active", playing);
}

function updateReplayControls() {
    const replayBtn = document.getElementById("replay-btn");
    const playBtn = document.getElementById("play-circle-btn");
    const remaining = Math.max(0, MAX_REPLAYS_PER_SONG - replaysUsedThisTurn);

    if (replayBtn) {
        if (!hasPlayedInitialClip) {
            replayBtn.innerText = `Replay Clip (${MAX_REPLAYS_PER_SONG} Left)`;
            replayBtn.disabled = true;
        } else if (remaining <= 0) {
            replayBtn.innerText = "No Replays Left";
            replayBtn.disabled = true;
        } else {
            replayBtn.innerText = `Replay Clip (${remaining} Left)`;
            replayBtn.disabled = isClipPlaying;
        }
    }

    if (playBtn) {
        playBtn.disabled = (hasPlayedInitialClip && remaining <= 0 && !isClipPlaying);
    }
}

function playSongSnippet(question, isReplay) {
    stopCurrentAudio();

    const clipSec = DIFFICULTIES[selectedDifficulty].clipSec;
    const statusEl = document.getElementById("audio-status");
    const progressEl = document.getElementById("clip-progress-fill");

    if (progressEl) progressEl.style.width = "0%";
    if (statusEl) statusEl.innerText = "Loading audio clip...";

    const audio = new Audio(question.previewUrl);
    audio.preload = "auto";
    activeAudio = audio;

    const beginPlayback = () => {
        if (activeAudio !== audio) return;
        const duration = Number.isFinite(audio.duration) && audio.duration > 0 ? audio.duration : 30;
        const maxStart = Math.max(0, duration - clipSec - 0.3);

        // Lock in one random start offset per question so replays play the exact same clip
        if (question.clipStartSec === null) {
            question.clipStartSec = Math.random() * maxStart;
        }

        const startSec = Math.min(question.clipStartSec, maxStart);
        try {
            audio.currentTime = startSec;
        } catch (e) {}

        const playPromise = audio.play();
        if (playPromise && typeof playPromise.then === "function") {
            playPromise.then(() => {
                if (activeAudio !== audio) return;
                onPlaybackStarted(question, clipSec, isReplay);
            }).catch(() => {
                if (activeAudio !== audio) return;
                isClipPlaying = false;
                setAudioVisualState(false);
                if (statusEl) statusEl.innerText = `Tap Play to hear your ${clipSec}s clip`;
                updateReplayControls();
            });
        } else {
            onPlaybackStarted(question, clipSec, isReplay);
        }
    };

    audio.onerror = () => {
        if (activeAudio !== audio) return;
        isClipPlaying = false;
        setAudioVisualState(false);
        if (statusEl) statusEl.innerText = "Audio preview unavailable — try Replay or Submit";
        updateReplayControls();
    };

    if (audio.readyState >= 1) {
        beginPlayback();
    } else {
        audio.onloadedmetadata = beginPlayback;
        audio.load();
    }
}

function onPlaybackStarted(question, clipSec, isReplay) {
    const statusEl = document.getElementById("audio-status");
    const progressEl = document.getElementById("clip-progress-fill");

    if (!hasPlayedInitialClip) {
        hasPlayedInitialClip = true;
    } else if (isReplay) {
        replaysUsedThisTurn++;
        question.replaysUsed = replaysUsedThisTurn;
        totalReplaysUsedInGame++;
    }

    isClipPlaying = true;
    setAudioVisualState(true);
    updateReplayControls();

    if (statusEl) statusEl.innerText = `Listening... (${clipSec}s clip)`;

    const startedAt = performance.now();
    const durationMs = clipSec * 1000;

    const animateBar = (now) => {
        if (!isClipPlaying) return;
        const pct = Math.min(100, ((now - startedAt) / durationMs) * 100);
        if (progressEl) progressEl.style.width = `${pct}%`;
        if (pct < 100) {
            clipProgressFrame = requestAnimationFrame(animateBar);
        }
    };
    clipProgressFrame = requestAnimationFrame(animateBar);

    clipStopTimer = setTimeout(() => {
        stopCurrentAudio();
        if (progressEl) progressEl.style.width = "100%";
        if (statusEl) statusEl.innerText = "Clip finished — take your time to guess!";
        updateReplayControls();
        document.getElementById("answer-input").focus();
    }, durationMs);
}

function handleAudioCardPlay() {
    const currentQuestion = gameQuestions[currentQuestionIndex];
    if (!currentQuestion) return;

    if (isClipPlaying) return;

    if (!hasPlayedInitialClip) {
        playSongSnippet(currentQuestion, false);
    } else {
        replayClip();
    }
}

function replayClip() {
    const currentQuestion = gameQuestions[currentQuestionIndex];
    if (!currentQuestion || isClipPlaying) return;

    if (!hasPlayedInitialClip) {
        playSongSnippet(currentQuestion, false);
        return;
    }

    if (replaysUsedThisTurn >= MAX_REPLAYS_PER_SONG) {
        updateReplayControls();
        return;
    }

    playSongSnippet(currentQuestion, true);
}

function startGame() {
    const nameInput = document.getElementById("player-name").value.trim();
    currentPlayerName = nameInput || "Swiftie";

    const numInput = document.getElementById("num-questions");
    const quizNum = parseInt(numInput.value) || 5;

    if (filteredPool.length === 0 || quizNum <= 0 || quizNum > filteredPool.length) {
        alert("Please select at least one album and a valid number of songs!");
        return;
    }

    stopCurrentAudio();
    wrongSongs = [];
    score = 0;
    currentQuestionIndex = 0;
    totalReplaysUsedInGame = 0;
    secondsElapsed = 0;
    selectedGameAlbums = Array.from(document.querySelectorAll('.album-picker:checked')).map(cb => cb.value);

    const diff = DIFFICULTIES[selectedDifficulty];
    const diffTag = document.getElementById("game-diff-tag");
    if (diffTag) diffTag.innerText = `${diff.label} · ${diff.clipSec}s`;

    updateTimerDisplay();
    clearInterval(timerInterval);
    timerInterval = setInterval(tickTimer, 1000);

    const shuffledDeck = fisherYatesShuffle([...filteredPool]);
    const chosenRoundSongs = shuffledDeck.slice(0, quizNum);

    gameQuestions = chosenRoundSongs.map(song => ({
        title: song.title,
        album: getCanonicalAlbumName(song.album),
        trackNum: song.track_num || null,
        previewUrl: song.previewUrl,
        clipStartSec: null,
        maxReplays: MAX_REPLAYS_PER_SONG,
        correct: false,
        replaysUsed: 0,
        timeSpentMs: 0
    }));

    document.getElementById("last-result").className = "last-result-banner";
    document.getElementById("last-result").innerHTML = "";

    showScreen("game-screen");
    loadQuestion();
}

function tickTimer() {
    secondsElapsed++;
    updateTimerDisplay();
}

function updateTimerDisplay() {
    const minutes = Math.floor(secondsElapsed / 60);
    const seconds = secondsElapsed % 60;
    document.getElementById("game-timer").innerText =
        `${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`;
}

function loadQuestion() {
    stopCurrentAudio();
    const answerInput = document.getElementById("answer-input");
    answerInput.value = "";
    setTimeout(() => { answerInput.focus(); }, 5);

    const currentQuestion = gameQuestions[currentQuestionIndex];
    questionStartTime = Date.now();
    replaysUsedThisTurn = 0;
    hasPlayedInitialClip = false;

    document.getElementById("question-tracker").innerText = `Song ${currentQuestionIndex + 1} of ${gameQuestions.length}`;
    const progressPercent = (currentQuestionIndex / gameQuestions.length) * 100;
    document.getElementById("progress-fill").style.width = `${progressPercent}%`;
    document.getElementById("action-btn").innerText = (currentQuestionIndex + 1 < gameQuestions.length) ? "Submit Guess" : "Finish Quiz";

    updateReplayControls();
    playSongSnippet(currentQuestion, false);
}

function submitAnswer() {
    stopCurrentAudio();
    const answerInput = document.getElementById("answer-input");
    const currentQuestion = gameQuestions[currentQuestionIndex];
    const banner = document.getElementById("last-result");

    const isCorrect = checkGuessMatch(answerInput.value, currentQuestion.title);

    currentQuestion.correct = isCorrect;
    currentQuestion.replaysUsed = replaysUsedThisTurn;
    currentQuestion.timeSpentMs = questionStartTime ? Math.max(0, Date.now() - questionStartTime) : 0;

    if (isCorrect) {
        score++;
        banner.innerHTML = `\u2705 Correct: "${escapeHtml(currentQuestion.title)}"`;
        banner.className = "last-result-banner show correct";
    } else {
        wrongSongs.push({
            title: currentQuestion.title,
            album: currentQuestion.album,
            previewUrl: currentQuestion.previewUrl,
            clipStartSec: currentQuestion.clipStartSec || 0
        });
        banner.innerHTML = `\u274C Last Answer: "${escapeHtml(currentQuestion.title)}"`;
        banner.className = "last-result-banner show incorrect";
    }

    currentQuestionIndex++;
    if (currentQuestionIndex < gameQuestions.length) {
        loadQuestion();
    } else {
        clearInterval(timerInterval);
        showResults();
    }
}

document.getElementById("answer-input").addEventListener("keydown", (e) => {
    if (e.key === "Enter") {
        e.preventDefault();
        submitAnswer();
    }
});

function analyzeRoundEras(questions) {
    const stats = {};
    questions.forEach(q => {
        const album = q.album || "Unknown Album";
        if (!stats[album]) {
            stats[album] = { album, correct: 0, total: 0, replays: 0, totalTimeMs: 0 };
        }
        stats[album].total++;
        if (q.correct) stats[album].correct++;
        stats[album].replays += (q.replaysUsed || 0);
        stats[album].totalTimeMs += (q.timeSpentMs || 0);
    });

    const chronologicalList = Object.values(stats).sort((a, b) => {
        let idxA = CHRONOLOGICAL_ALBUMS.indexOf(a.album);
        let idxB = CHRONOLOGICAL_ALBUMS.indexOf(b.album);
        if (idxA === -1) idxA = 999;
        if (idxB === -1) idxB = 999;
        return idxA - idxB;
    });

    const uniqueAlbumsCount = chronologicalList.length;
    const scoredAlbumsCount = chronologicalList.filter(s => s.correct > 0).length;
    const isAllEraSweep = uniqueAlbumsCount >= CHRONOLOGICAL_ALBUMS.length && questions.length > 0 && questions.every(q => q.correct);

    const ranked = chronologicalList
        .filter(s => s.correct > 0)
        .sort((a, b) => {
            const accA = a.correct / a.total;
            const accB = b.correct / b.total;
            if (accB !== accA) return accB - accA;

            const replaysPerSongA = a.replays / a.total;
            const replaysPerSongB = b.replays / b.total;
            if (replaysPerSongA !== replaysPerSongB) return replaysPerSongA - replaysPerSongB;

            return (a.totalTimeMs / a.total) - (b.totalTimeMs / b.total);
        });

    return {
        chronologicalList,
        bestEra: ranked[0] || null,
        uniqueAlbumsCount,
        scoredAlbumsCount,
        isAllEraSweep
    };
}

function checkNumberEasterEgg(targetNum, { roundedPercent, score, totalQuestions, minutesUsed, secondsUsed, totalReplaysUsed, missedCount }) {
    const reasons = [];
    if (roundedPercent === targetNum) reasons.push(`${targetNum}% score`);
    if (score === targetNum) reasons.push(`${targetNum} right`);
    if (totalQuestions === targetNum) reasons.push(`${targetNum} songs`);
    if (minutesUsed === targetNum) reasons.push(`${targetNum} minutes`);
    if (secondsUsed === targetNum) reasons.push(`${targetNum} seconds`);
    if (totalReplaysUsed === targetNum) reasons.push(`${targetNum} replays`);
    if (missedCount === targetNum) reasons.push(`${targetNum} missed`);
    return reasons;
}

function computeResultBadges(
    questions,
    eraAnalysis,
    totalReplaysUsed,
    luckyReasons = [],
    { selectedAlbums = [], twentyTwoReasons = [], nowHour = new Date().getHours() } = {}
) {
    const badges = [];
    const total = questions.length;
    if (total === 0) return badges;

    const correctCount = questions.filter(q => q.correct).length;
    const accuracy = correctCount / total;
    const fullCatalogSize = (typeof audioDatabase !== 'undefined' && audioDatabase.length > 0) ? audioDatabase.length : 24;

    let leadingStreak = 0;
    for (const q of questions) {
        if (q.correct) leadingStreak++;
        else break;
    }

    let currentStreak = 0;
    let maxStreak = 0;
    questions.forEach(q => {
        if (q.correct) {
            currentStreak++;
            if (currentStreak > maxStreak) maxStreak = currentStreak;
        } else {
            currentStreak = 0;
        }
    });
    const trailingStreak = currentStreak;

    const correctQuestions = questions.filter(q => q.correct);
    const avgCorrectSec = correctQuestions.length > 0
        ? (correctQuestions.reduce((sum, q) => sum + (q.timeSpentMs || 0), 0) / correctQuestions.length) / 1000
        : 0;
    const avgAllSec = (questions.reduce((sum, q) => sum + (q.timeSpentMs || 0), 0) / total) / 1000;

    const replayedQuestions = questions.filter(q => (q.replaysUsed || 0) > 0);
    const replayedCorrect = replayedQuestions.filter(q => q.correct).length;
    const finallyClickedSongs = questions.filter(q => q.correct && (q.maxReplays || 0) > 0 && (q.replaysUsed || 0) >= q.maxReplays);
    const track5Correct = questions.filter(q => q.correct && q.trackNum === 5);

    const isSingleEraSelected = selectedAlbums.length === 1;
    const isFolkmoreSelected = selectedAlbums.length === 2
        && selectedAlbums.includes("folklore")
        && selectedAlbums.includes("evermore");
    const qualifiesEraUpgrade = total >= 5 && accuracy >= 0.8;

    // Tier 0: Lucky 13
    if (luckyReasons.length > 0) {
        badges.push({
            html: `&#x1F340; 13`,
            title: `Taylor's lucky number! (${luckyReasons.join(", ")})`,
            borderColor: "#d4a843aa"
        });
    }

    // Tier 1: Patient Zero & Era Crown
    if (correctCount === 0) {
        badges.push({
            html: `&#x1FA7A; Patient Zero`,
            title: `0/${total} — nowhere to go but up!`
        });
    }

    if (eraAnalysis.isAllEraSweep) {
        badges.push({
            html: `&#x1F308; All-Era Master`,
            title: `100% across all ${eraAnalysis.uniqueAlbumsCount} eras!`,
            accent: true
        });
    } else if (isSingleEraSelected) {
        const album = selectedAlbums[0];
        const color = ALBUM_COLORS[album] || "#DCA1A1";
        if (qualifiesEraUpgrade && ERA_UPGRADE_BADGES[album]) {
            const upgrade = ERA_UPGRADE_BADGES[album];
            badges.push({
                html: `${upgrade.emoji} ${escapeHtml(upgrade.label)}`,
                title: `${correctCount}/${total} (${Math.round(accuracy * 100)}%) on ${album}`,
                borderColor: `${color}88`
            });
        } else {
            const emoji = ALBUM_EMOJIS[album] || "&#x1F3B5;";
            badges.push({
                html: `${emoji} ${escapeHtml(album)} Devotee`,
                title: `Dedicated ${album} round (${correctCount}/${total})`,
                borderColor: `${color}88`
            });
        }
    } else if (isFolkmoreSelected) {
        if (qualifiesEraUpgrade) {
            badges.push({
                html: `&#x1F399;&#xFE0F; Long Pond`,
                title: `${correctCount}/${total} (${Math.round(accuracy * 100)}%) on folklore & evermore`,
                borderColor: "#a86e4488"
            });
        } else {
            badges.push({
                html: `&#x1F332; Folkmore Devotee`,
                title: `Dedicated folklore & evermore round (${correctCount}/${total})`,
                borderColor: "#9aa0a688"
            });
        }
    } else if (eraAnalysis.bestEra) {
        const best = eraAnalysis.bestEra;
        const emoji = ALBUM_EMOJIS[best.album] || "&#x1F3B5;";
        const color = ALBUM_COLORS[best.album] || "#DCA1A1";
        const eraPct = Math.round((best.correct / best.total) * 100);
        badges.push({
            html: `${emoji} Best Era: ${escapeHtml(best.album)}`,
            title: `${best.correct}/${best.total} (${eraPct}%)`,
            borderColor: `${color}88`
        });
    }

    // Tier 2: Milestones & Skill
    if (selectedDifficulty === "hard" && total >= 5 && accuracy >= 0.8) {
        badges.push({
            html: `&#x1F3A7; Golden Ears`,
            title: `${Math.round(accuracy * 100)}% on Hard (1s clips)!`,
            accent: true
        });
    } else if (total >= fullCatalogSize) {
        badges.push({
            html: `&#x1F451; Eras Marathon`,
            title: `Completed all ${total} songs!`,
            accent: true
        });
    } else if (eraAnalysis.scoredAlbumsCount >= CHRONOLOGICAL_ALBUMS.length && !eraAnalysis.isAllEraSweep) {
        badges.push({
            html: `&#x1F308; All 12 Eras`,
            title: `Scored in every Taylor Swift era!`,
            accent: true
        });
    } else if (total >= 50) {
        badges.push({
            html: `&#x1F3DB;&#xFE0F; ${total}-Song Run`,
            title: `Completed a ${total}-song endurance run`,
            accent: true
        });
    }

    if (totalReplaysUsed === 0 && correctCount > 0) {
        badges.push({
            html: `&#x2728; First Listen`,
            title: `Zero replays used!`,
            accent: true
        });
    }

    if (maxStreak >= 5) {
        badges.push({
            html: `&#x1F525; ${maxStreak} Streak`,
            title: `Longest streak: ${maxStreak} in a row`
        });
    }

    if (correctCount >= 3 && avgCorrectSec > 0 && avgCorrectSec <= 6) {
        badges.push({
            html: `&#x26A1; Speedster`,
            title: `Avg ${avgCorrectSec.toFixed(1)}s per correct song`
        });
    }

    // Tier 3: Swiftie Lore & Flavor Easter Eggs
    if (track5Correct.length >= 1) {
        badges.push({
            html: `&#x1F494; Track 5`,
            title: `Nailed Track 5: ${track5Correct.map(q => q.title).join(", ")}`
        });
    }

    if (eraAnalysis.scoredAlbumsCount >= 5 && eraAnalysis.scoredAlbumsCount < CHRONOLOGICAL_ALBUMS.length) {
        badges.push({
            html: `&#x1F300; Era Hopper`,
            title: `Scored across ${eraAnalysis.scoredAlbumsCount} different eras`
        });
    }

    if (twentyTwoReasons.length > 0) {
        badges.push({
            html: `&#x270C;&#xFE0F; Feeling 22`,
            title: `22 spotted! (${twentyTwoReasons.join(", ")})`
        });
    }

    if (nowHour >= 0 && nowHour < 3) {
        badges.push({
            html: `&#x1F55B; Midnight Rain`,
            title: `Playing past midnight`
        });
    }

    // Tier 4: Casual / Feel-Good Moments
    if (finallyClickedSongs.length >= 1) {
        badges.push({
            html: `&#x1F4A1; Finally Clicked`,
            title: `Got it right after using all 3 replays!`
        });
    }

    if (leadingStreak >= 3 && accuracy < 1) {
        badges.push({
            html: `&#x1F680; Hot Start`,
            title: `Nailed the first ${leadingStreak} songs in a row`
        });
    }

    if (trailingStreak >= 3 && accuracy < 1) {
        badges.push({
            html: `&#x1F305; Strong Finish`,
            title: `Nailed the final ${trailingStreak} songs in a row`
        });
    }

    if (replayedQuestions.length >= 2 && (replayedCorrect / replayedQuestions.length) >= 0.7) {
        badges.push({
            html: `&#x1F50D; Replay Detective`,
            title: `Solved ${replayedCorrect}/${replayedQuestions.length} replayed songs`
        });
    }

    if (correctCount > 0 && accuracy >= 0.5 && avgAllSec > 12) {
        badges.push({
            html: `&#x2615; Cozy Listener`,
            title: `Relaxed pace (avg ${avgAllSec.toFixed(1)}s/song) with ${Math.round(accuracy * 100)}% accuracy`
        });
    }

    if (total <= 5 && correctCount >= 1) {
        badges.push({
            html: `&#x1F423; Baby Swiftie`,
            title: `Warming up with a ${total}-song round!`
        });
    }

    return badges.slice(0, 3);
}

function toggleResultsDrawer(tab) {
    const missedPanel = document.getElementById("incorrect-summary");
    const boardPanel = document.getElementById("leaderboard-panel");
    const missedBtn = document.getElementById("toggle-missed-btn");
    const boardBtn = document.getElementById("toggle-board-btn");

    activeResultsDrawer = (activeResultsDrawer === tab) ? null : tab;

    if (missedPanel) missedPanel.classList.toggle("hidden", activeResultsDrawer !== "missed");
    if (boardPanel) boardPanel.classList.toggle("hidden", activeResultsDrawer !== "leaderboard");
    if (missedBtn) missedBtn.classList.toggle("active", activeResultsDrawer === "missed");
    if (boardBtn) boardBtn.classList.toggle("active", activeResultsDrawer === "leaderboard");
}

function playMissedPreview(index) {
    const item = wrongSongs[index];
    if (!item || !item.previewUrl) return;
    stopCurrentAudio();
    const audio = new Audio(item.previewUrl);
    activeAudio = audio;
    audio.onloadedmetadata = () => {
        try { audio.currentTime = item.clipStartSec || 0; } catch (e) {}
        audio.play().catch(() => {});
    };
    audio.load();
    clipStopTimer = setTimeout(() => { stopCurrentAudio(); }, 6000);
}

function showResults() {
    stopCurrentAudio();
    document.getElementById("progress-fill").style.width = "100%";
    showScreen("results-screen");

    const totalQuestions = gameQuestions.length;
    const accuracyPercent = totalQuestions > 0 ? (score / totalQuestions) * 100 : 0;
    const roundedPercent = Math.round(accuracyPercent);
    const diff = DIFFICULTIES[selectedDifficulty];

    document.getElementById("score-display").innerText = `${roundedPercent}%`;

    const minutesUsed = Math.floor(secondsElapsed / 60);
    const secondsUsed = secondsElapsed % 60;
    document.getElementById("time-spent-display").innerText =
        `${score}/${totalQuestions} | ${diff.label} (${diff.clipSec}s) | ${minutesUsed}m ${secondsUsed}s | Replays: ${totalReplaysUsedInGame}`;

    const playerEl = document.getElementById("result-player-name");
    if (playerEl) playerEl.innerText = currentPlayerName || "Swiftie";

    const roundMetrics = {
        roundedPercent,
        score,
        totalQuestions,
        minutesUsed,
        secondsUsed,
        totalReplaysUsed: totalReplaysUsedInGame,
        missedCount: wrongSongs.length
    };
    const luckyReasons = checkNumberEasterEgg(13, roundMetrics);
    const twentyTwoReasons = checkNumberEasterEgg(22, roundMetrics);

    const stampEl = document.getElementById("result-tier-stamp");
    if (stampEl) {
        if (luckyReasons.length > 0) {
            stampEl.className = "result-tier-stamp lucky";
            stampEl.innerText = "THE LUCKY ONE";
            stampEl.title = `13 spotted: ${luckyReasons.join(", ")}`;
        } else if (accuracyPercent === 100) {
            stampEl.className = "result-tier-stamp flawless";
            stampEl.innerText = "FLAWLESS";
            stampEl.title = "";
        } else if (accuracyPercent >= 80) {
            stampEl.className = "result-tier-stamp congrats";
            stampEl.innerText = "MASTERMIND";
            stampEl.title = "";
        } else if (accuracyPercent >= 50) {
            stampEl.className = "result-tier-stamp fearless";
            stampEl.innerText = "FEARLESS";
            stampEl.title = "";
        } else {
            stampEl.className = "result-tier-stamp oops";
            stampEl.innerText = "SHAKE IT OFF";
            stampEl.title = "";
        }
    }

    const eraAnalysis = analyzeRoundEras(gameQuestions);

    const dotsEl = document.getElementById("era-dots");
    if (dotsEl) {
        if (totalQuestions <= 20) {
            dotsEl.className = "era-dots";
            dotsEl.innerHTML = gameQuestions.map(q => {
                const color = ALBUM_COLORS[q.album] || "#DCA1A1";
                const statusClass = q.correct ? "correct" : "missed";
                const icon = q.correct ? "\u2713" : "\u2715";
                const tip = escapeHtml(`${icon} ${q.title} · ${q.album}`);
                return `<span class="era-dot ${statusClass}" style="--dot-color: ${color};" title="${tip}"></span>`;
            }).join('');
        } else if (eraAnalysis.chronologicalList.length <= 3) {
            dotsEl.className = "era-spectrum-horizontal";
            dotsEl.innerHTML = eraAnalysis.chronologicalList.map(era => {
                const color = ALBUM_COLORS[era.album] || "#DCA1A1";
                const emoji = ALBUM_EMOJIS[era.album] || "&#x1F3B5;";
                const pct = Math.round((era.correct / era.total) * 100);
                const tip = escapeHtml(`${era.album} · ${era.correct}/${era.total} (${pct}%)`);
                return `
                    <div class="era-bar-row" title="${tip}">
                        <span class="era-bar-emoji">${emoji}</span>
                        <div class="era-bar-track-h">
                            <div class="era-bar-fill-h" style="--dot-color: ${color}; width: ${pct}%;"></div>
                        </div>
                    </div>
                `;
            }).join('');
        } else {
            dotsEl.className = "era-spectrum";
            dotsEl.innerHTML = eraAnalysis.chronologicalList.map(era => {
                const color = ALBUM_COLORS[era.album] || "#DCA1A1";
                const emoji = ALBUM_EMOJIS[era.album] || "&#x1F3B5;";
                const pct = Math.round((era.correct / era.total) * 100);
                const tip = escapeHtml(`${era.album} · ${era.correct}/${era.total} (${pct}%)`);
                return `
                    <div class="era-bar-col" title="${tip}">
                        <div class="era-bar-track">
                            <div class="era-bar-fill" style="--dot-color: ${color}; height: ${pct}%;"></div>
                        </div>
                        <span class="era-bar-emoji">${emoji}</span>
                    </div>
                `;
            }).join('');
        }
    }

    const resultCard = document.getElementById("result-card");
    if (resultCard) {
        let accent = "#DCA1A1";
        if (eraAnalysis.isAllEraSweep) {
            accent = ALL_ERAS_GRADIENT;
        } else if (eraAnalysis.bestEra) {
            accent = ALBUM_COLORS[eraAnalysis.bestEra.album] || "#DCA1A1";
        } else if (selectedGameAlbums.length === 1) {
            accent = ALBUM_COLORS[selectedGameAlbums[0]] || "#DCA1A1";
        }
        resultCard.style.setProperty("--era-accent", accent);
    }

    const badgesEl = document.getElementById("result-badges");
    if (badgesEl) {
        const earnedBadges = computeResultBadges(gameQuestions, eraAnalysis, totalReplaysUsedInGame, luckyReasons, {
            selectedAlbums: selectedGameAlbums,
            twentyTwoReasons
        });
        badgesEl.innerHTML = earnedBadges.map(b => {
            const cls = b.accent ? "result-badge accent" : "result-badge";
            const styleAttr = b.borderColor ? ` style="border-color: ${b.borderColor};"` : "";
            return `<span class="${cls}"${styleAttr} title="${escapeHtml(b.title)}">${b.html}</span>`;
        }).join('');
    }

    saveToLeaderboard(currentPlayerName, score, totalQuestions, `${diff.clipSec}s`, secondsElapsed, totalReplaysUsedInGame);
    renderLeaderboardView();

    activeResultsDrawer = null;
    const summaryDiv = document.getElementById("incorrect-summary");
    const boardPanel = document.getElementById("leaderboard-panel");
    const missedBtn = document.getElementById("toggle-missed-btn");
    const boardBtn = document.getElementById("toggle-board-btn");

    if (boardPanel) boardPanel.classList.add("hidden");
    if (boardBtn) boardBtn.classList.remove("active");

    if (wrongSongs.length > 0) {
        if (missedBtn) {
            missedBtn.innerText = `Missed (${wrongSongs.length})`;
            missedBtn.classList.remove("hidden", "active");
        }
        summaryDiv.classList.add("hidden");
        summaryDiv.innerHTML = wrongSongs.map((item, idx) => {
            const searchQuery = encodeURIComponent("Taylor Swift " + item.title);
            const listenUrl = "https://www.youtube.com/results?search_query=" + searchQuery;
            const color = ALBUM_COLORS[item.album] || "#DCA1A1";
            return `
                <div class="incorrect-item">
                    <div class="incorrect-item-header">
                        <span class="era-bullet" style="--dot-color: ${color};" title="${escapeHtml(item.album || '')}"></span>
                        <strong>${escapeHtml(item.title)}</strong>
                        <button type="button" class="mini-listen-btn" onclick="playMissedPreview(${idx})">&#9654; Clip</button>
                        <a href="${listenUrl}" target="_blank" rel="noopener noreferrer" style="color:var(--primary-color); font-size:0.78rem; text-decoration:underline;">[YouTube]</a>
                    </div>
                    <small class="incorrect-sub">${escapeHtml(item.album)}</small>
                </div>
            `;
        }).join('');
    } else {
        if (missedBtn) missedBtn.classList.add("hidden");
        summaryDiv.classList.add("hidden");
        summaryDiv.innerHTML = "";
    }
}

function saveToLeaderboard(name, score, total, mode, seconds, replays) {
    let leaderboard = [];
    try { leaderboard = JSON.parse(localStorage.getItem(LEADERBOARD_KEY)) || []; } catch (e) {}
    leaderboard.push({ name, score, total, mode, seconds, replays, date: new Date().toLocaleDateString() });

    leaderboard.sort((a, b) => {
        if (b.score !== a.score) return b.score - a.score;
        const accA = a.score / a.total;
        const accB = b.score / b.total;
        if (accB !== accA) return accB - accA;
        if (a.replays !== b.replays) return a.replays - b.replays;
        return a.seconds - b.seconds;
    });

    try { localStorage.setItem(LEADERBOARD_KEY, JSON.stringify(leaderboard.slice(0, 10))); } catch (e) {}
}

function renderLeaderboardView() {
    let scores = [];
    try { scores = JSON.parse(localStorage.getItem(LEADERBOARD_KEY)) || []; } catch (e) {}

    const postGameBody = document.getElementById("leaderboard-rows");
    const preGameBody = document.getElementById("setup-leaderboard-rows");

    const tableHTMLContent = scores.length === 0
        ? `<tr><td colspan="6" style="text-align:center; color:#9e8d8f;">Leaderboard is empty. Be the first to claim a rank!</td></tr>`
        : scores.map((entry, idx) => `
            <tr>
                <td><strong>#${idx + 1}</strong></td>
                <td>${escapeHtml(entry.name)}</td>
                <td>${entry.score}/${entry.total}</td>
                <td>${escapeHtml(entry.mode || '3s')}</td>
                <td>${Math.floor(entry.seconds / 60)}m ${entry.seconds % 60}s</td>
                <td>${entry.replays}</td>
            </tr>
          `).join('');

    if (postGameBody) postGameBody.innerHTML = tableHTMLContent;
    if (preGameBody) preGameBody.innerHTML = tableHTMLContent;
}

function restartGame() {
    stopCurrentAudio();
    clearInterval(timerInterval);
    showScreen("setup-screen");
    document.getElementById("player-name").focus();
}

function showScreen(id) {
    document.querySelectorAll('.screen').forEach(s => s.classList.remove('active'));
    document.getElementById(id).classList.add('active');
}

function toggleSetupLeaderboard(event) {
    if (event) event.preventDefault();

    const fieldsContainer = document.getElementById("setup-fields-container");
    const leaderboardView = document.getElementById("setup-leaderboard-view");
    const linkBtn = document.getElementById("view-board-link");
    if (!fieldsContainer || !leaderboardView || !linkBtn) return;

    isSetupLeaderboardOpen = !isSetupLeaderboardOpen;
    if (isSetupLeaderboardOpen) {
        fieldsContainer.classList.add("hidden");
        leaderboardView.classList.remove("hidden");
        linkBtn.innerText = "Back to Top";
        renderLeaderboardView();
    } else {
        fieldsContainer.classList.remove("hidden");
        leaderboardView.classList.add("hidden");
        linkBtn.innerText = "View Global Rankings";
    }
}
