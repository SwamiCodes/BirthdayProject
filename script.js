// Always start fresh from the very top (Home) on every reload
if ('scrollRestoration' in history) {
  history.scrollRestoration = 'manual';
}
window.scrollTo(0, 0);

document.addEventListener('DOMContentLoaded', () => {
  const cfg = typeof BIRTHDAY_CONFIG !== 'undefined' ? BIRTHDAY_CONFIG : {};
  const fullName = cfg.fullName || 'Bhagyashree Rathore';
  const firstName = cfg.firstName || 'Bhagyashree';
  const senderName = cfg.senderName || 'Rajat';

  // Ensure Home top position even if URL had a #section hash
  if (window.location.hash) {
    history.replaceState(null, '', window.location.pathname + window.location.search);
  }
  window.scrollTo(0, 0);

  // ============================================================
  // 1. Hydrate Personalized Text from config.js
  // ============================================================
  document.title = `Happy Birthday, ${fullName}! 🎂✨`;

  const setText = (id, text) => {
    const el = document.getElementById(id);
    if (el && text) el.textContent = text;
  };

  setText('intro-name', fullName);
  setText('hero-name', `${fullName}!`);
  setText('hero-subtitle', cfg.heroSubtitle);
  document.querySelectorAll('[data-first-name]').forEach((el) => {
    el.textContent = firstName;
  });
  document.querySelectorAll('[data-sender-name]').forEach((el) => {
    el.textContent = senderName;
  });

  if (cfg.letter) {
    setText('letter-greeting', cfg.letter.greeting);
    setText('letter-signoff', cfg.letter.signOff);
    setText('letter-sender', senderName);
    const letterBody = document.getElementById('letter-body');
    if (letterBody && Array.isArray(cfg.letter.paragraphs)) {
      letterBody.innerHTML = cfg.letter.paragraphs
        .map((p) => `<p>${p}</p>`)
        .join('');
    }
  }

  // Graceful Hero Video Check (only show if img/sa.mp4 actually loads)
  const heroVideo = document.getElementById('hero-video');
  if (heroVideo) {
    heroVideo.addEventListener('loadeddata', () => {
      heroVideo.classList.remove('opacity-0');
      heroVideo.classList.add('opacity-70');
    });
  }

  // ============================================================
  // 2. Live Age Counter (if birthDate set) OR Celebration Pill
  // ============================================================
  const countdownEl = document.getElementById('countdown');
  if (countdownEl) {
    if (cfg.birthDate) {
      const birthDate = new Date(cfg.birthDate);
      const renderUnit = (val, label) => `
        <div class="px-4 py-2.5 rounded-2xl bg-white/15 border border-white/25 min-w-[72px]">
          <div class="text-2xl sm:text-3xl font-bold text-white leading-none">${val}</div>
          <div class="text-[11px] uppercase tracking-wider text-pink-100 mt-1">${label}</div>
        </div>
      `;

      const updateAge = () => {
        const now = new Date();
        let years = now.getFullYear() - birthDate.getFullYear();
        let months = now.getMonth() - birthDate.getMonth();
        let days = now.getDate() - birthDate.getDate();
        let hours = now.getHours() - birthDate.getHours();
        let minutes = now.getMinutes() - birthDate.getMinutes();
        let seconds = now.getSeconds() - birthDate.getSeconds();

        if (seconds < 0) { seconds += 60; minutes--; }
        if (minutes < 0) { minutes += 60; hours--; }
        if (hours < 0) { hours += 24; days--; }
        if (days < 0) {
          const prevMonth = new Date(now.getFullYear(), now.getMonth(), 0);
          days += prevMonth.getDate();
          months--;
        }
        if (months < 0) { months += 12; years--; }

        countdownEl.innerHTML =
          renderUnit(years, 'Years') +
          renderUnit(months, 'Months') +
          renderUnit(days, 'Days') +
          renderUnit(hours, 'Hours') +
          renderUnit(minutes, 'Mins') +
          renderUnit(seconds, 'Secs');
      };
      updateAge();
      setInterval(updateAge, 1000);
    } else {
      countdownEl.innerHTML = `
        <div class="px-6 py-3 rounded-full bg-white/15 backdrop-blur-md border border-white/25 text-pink-100 font-medium text-sm sm:text-base shadow-lg">
          ✨ Crafted with warmth by ${senderName} — for ${firstName} ✨
        </div>
      `;
    }
  }

  // ============================================================
  // 3. IndexedDB Storage (Saves Uploaded Photos & Custom Music!)
  // ============================================================
  const PHOTO_DB_NAME = 'BhagyashreeBirthdayPhotosDB';
  const PHOTO_STORE = 'photos';
  let photoDbPromise = null;

  function openPhotoDB() {
    if (photoDbPromise) return photoDbPromise;
    photoDbPromise = new Promise((resolve) => {
      if (!window.indexedDB) {
        resolve(null);
        return;
      }
      const req = indexedDB.open(PHOTO_DB_NAME, 1);
      req.onupgradeneeded = (e) => {
        const db = e.target.result;
        if (!db.objectStoreNames.contains(PHOTO_STORE)) {
          db.createObjectStore(PHOTO_STORE);
        }
      };
      req.onsuccess = () => resolve(req.result);
      req.onerror = () => resolve(null);
    });
    return photoDbPromise;
  }

  async function saveToDB(key, value) {
    const db = await openPhotoDB();
    if (!db) return false;
    return new Promise((resolve) => {
      const tx = db.transaction(PHOTO_STORE, 'readwrite');
      tx.objectStore(PHOTO_STORE).put(value, key);
      tx.oncomplete = () => resolve(true);
      tx.onerror = () => resolve(false);
    });
  }

  async function getFromDB(key) {
    const db = await openPhotoDB();
    if (!db) return null;
    return new Promise((resolve) => {
      const tx = db.transaction(PHOTO_STORE, 'readonly');
      const req = tx.objectStore(PHOTO_STORE).get(key);
      req.onsuccess = () => resolve(req.result ?? null);
      req.onerror = () => resolve(null);
    });
  }

  async function savePhotoToDB(slotKey, dataUrl) {
    return saveToDB(slotKey, dataUrl);
  }

  async function deleteFromDB(key) {
    const db = await openPhotoDB();
    if (!db) return false;
    return new Promise((resolve) => {
      const tx = db.transaction(PHOTO_STORE, 'readwrite');
      tx.objectStore(PHOTO_STORE).delete(key);
      tx.oncomplete = () => resolve(true);
      tx.onerror = () => resolve(false);
    });
  }

  async function getAllSavedPhotos() {
    const db = await openPhotoDB();
    if (!db) return {};
    return new Promise((resolve) => {
      const result = {};
      const tx = db.transaction(PHOTO_STORE, 'readonly');
      const store = tx.objectStore(PHOTO_STORE);
      const cursorReq = store.openCursor();
      cursorReq.onsuccess = (e) => {
        const cursor = e.target.result;
        if (cursor) {
          result[cursor.key] = cursor.value;
          cursor.continue();
        } else {
          resolve(result);
        }
      };
      cursorReq.onerror = () => resolve(result);
    });
  }

  // Resize/compress uploaded photo cleanly so it stays crisp & fast
  function compressImageFile(file, maxDimension = 1280, quality = 0.86) {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => {
        const img = new Image();
        img.onload = () => {
          let { width, height } = img;
          if (width > maxDimension || height > maxDimension) {
            if (width >= height) {
              height = Math.round((height * maxDimension) / width);
              width = maxDimension;
            } else {
              width = Math.round((width * maxDimension) / height);
              height = maxDimension;
            }
          }
          const canvas = document.createElement('canvas');
          canvas.width = width;
          canvas.height = height;
          const ctx = canvas.getContext('2d');
          ctx.drawImage(img, 0, 0, width, height);
          resolve(canvas.toDataURL('image/jpeg', quality));
        };
        img.onerror = reject;
        img.src = reader.result;
      };
      reader.onerror = reject;
      reader.readAsDataURL(file);
    });
  }

  const sharedPhotoInput = document.getElementById('photo-upload-input');
  let activeUploadTarget = null;

  if (sharedPhotoInput) {
    sharedPhotoInput.addEventListener('change', async (e) => {
      const file = e.target.files && e.target.files[0];
      if (!file || !activeUploadTarget) return;

      try {
        const dataUrl = await compressImageFile(file);
        const { slotKey, imgEl, fallbackEl, anchorEl, removeBtnEl } = activeUploadTarget;
        await savePhotoToDB(slotKey, dataUrl);
        if (imgEl) {
          imgEl.src = dataUrl;
          imgEl.classList.remove('hidden');
        }
        if (fallbackEl) {
          fallbackEl.classList.add('hidden');
          fallbackEl.classList.remove('flex');
        }
        if (anchorEl) {
          anchorEl.setAttribute('href', dataUrl);
        }
        if (removeBtnEl) {
          removeBtnEl.classList.remove('hidden');
        }
        playChimeSfx();
        launchFloatingHearts(8);
      } catch (err) {
        console.error('Could not save photo:', err);
      } finally {
        sharedPhotoInput.value = '';
        activeUploadTarget = null;
      }
    });
  }

  function triggerPhotoUpload(slotKey, imgEl, fallbackEl, anchorEl = null, removeBtnEl = null) {
    if (!sharedPhotoInput) return;
    activeUploadTarget = { slotKey, imgEl, fallbackEl, anchorEl, removeBtnEl };
    sharedPhotoInput.click();
  }

  function wirePhotoRemove(slotKey, defaultSrc, imgEl, fallbackEl, fitBtnEl, removeBtnEl, anchorEl = null, hasSaved = false) {
    if (!removeBtnEl) return;
    if (hasSaved) removeBtnEl.classList.remove('hidden');

    removeBtnEl.addEventListener('click', async (e) => {
      e.preventDefault();
      e.stopPropagation();
      await deleteFromDB(slotKey);
      await deleteFromDB(`fit-${slotKey}`);
      removeBtnEl.classList.add('hidden');
      if (imgEl) {
        imgEl.classList.remove('fit-contain');
        imgEl.src = defaultSrc;
      }
      if (fitBtnEl) {
        fitBtnEl.textContent = '⤢ Fit';
        fitBtnEl.classList.add('hidden');
      }
      if (fallbackEl) {
        fallbackEl.classList.remove('hidden');
        fallbackEl.classList.add('flex');
      }
      if (anchorEl) {
        anchorEl.removeAttribute('href');
      }
      playChimeSfx();
    });
  }

  // ============================================================
  // 4. Web Audio API — Multi-Track Music Switcher + Sound Effects
  // ============================================================
  let audioCtx = null;
  let isMusicPlaying = false;
  let sfxEnabled = true;
  let melodyTimer = null;
  let noteIndex = 0;
  let currentTrackKey = 'default'; // 'default' | 'birthday' | 'lullaby' | 'starlight' | 'sunset' | 'custom'
  let customAudioUrl = null;
  const defaultSongSrc = (cfg.defaultSong && cfg.defaultSong.src) || 'audio/Voh%20Dekhnay%20Mein.mp3';

  const customAudioPlayer = document.getElementById('custom-audio-player');
  const customAudioInput = document.getElementById('custom-audio-input');
  const customSongNameEl = document.getElementById('custom-song-name');

  const MELODY_TRACKS = {
    birthday: {
      beatMs: 470,
      pitchMul: 1.5,
      notes: [
        [261.63, 0.75], [261.63, 0.25], [293.66, 1], [261.63, 1], [349.23, 1], [329.63, 2],
        [261.63, 0.75], [261.63, 0.25], [293.66, 1], [261.63, 1], [392.00, 1], [349.23, 2],
        [261.63, 0.75], [261.63, 0.25], [523.25, 1], [440.00, 1], [349.23, 1], [329.63, 1], [293.66, 1.5],
        [466.16, 0.75], [466.16, 0.25], [440.00, 1], [349.23, 1], [392.00, 1], [349.23, 2.2]
      ]
    },
    lullaby: {
      beatMs: 560,
      pitchMul: 1.25,
      notes: [
        [329.63, 1], [392.00, 1], [493.88, 1.5], [440.00, 0.5], [392.00, 2],
        [293.66, 1], [349.23, 1], [440.00, 1.5], [392.00, 0.5], [329.63, 2],
        [261.63, 1], [329.63, 1], [392.00, 1], [523.25, 1], [493.88, 2],
        [440.00, 1], [392.00, 1], [329.63, 2.2]
      ]
    },
    starlight: {
      beatMs: 420,
      pitchMul: 1.4,
      notes: [
        [392.00, 1], [493.88, 1], [587.33, 1], [523.25, 1.5], [493.88, 0.5], [440.00, 1.5],
        [349.23, 1], [440.00, 1], [523.25, 1], [493.88, 1.5], [440.00, 0.5], [392.00, 2],
        [329.63, 1], [392.00, 1], [493.88, 1], [659.25, 1.5], [587.33, 0.5], [523.25, 2]
      ]
    },
    sunset: {
      beatMs: 650,
      pitchMul: 1.1,
      notes: [
        [261.63, 1.5], [329.63, 1.5], [392.00, 2], [440.00, 1.5], [392.00, 2],
        [293.66, 1.5], [349.23, 1.5], [440.00, 2], [392.00, 1.5], [329.63, 2.2]
      ]
    }
  };

  function ensureAudioCtx() {
    const AudioContextClass = window.AudioContext || window.webkitAudioContext;
    if (!AudioContextClass) return null;
    if (!audioCtx) audioCtx = new AudioContextClass();
    if (audioCtx.state === 'suspended') audioCtx.resume();
    return audioCtx;
  }

  function playBellNote(freq, startOffset = 0, duration = 0.7, volume = 0.12) {
    const ctx = ensureAudioCtx();
    if (!ctx) return;
    const now = ctx.currentTime + startOffset;

    const osc = ctx.createOscillator();
    const overtone = ctx.createOscillator();
    const gain = ctx.createGain();
    const overGain = ctx.createGain();

    osc.type = 'sine';
    osc.frequency.setValueAtTime(freq, now);

    overtone.type = 'triangle';
    overtone.frequency.setValueAtTime(freq * 2, now);
    overGain.gain.setValueAtTime(0.06, now);

    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.exponentialRampToValueAtTime(volume, now + 0.025);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

    osc.connect(gain);
    overtone.connect(overGain);
    overGain.connect(gain);
    gain.connect(ctx.destination);

    osc.start(now);
    overtone.start(now);
    osc.stop(now + duration + 0.05);
    overtone.stop(now + duration + 0.05);
  }

  function playSurpriseOpenSfx() {
    if (!sfxEnabled) return;
    const chord = [523.25, 659.25, 783.99, 1046.5, 1318.5, 1567.98];
    chord.forEach((freq, i) => playBellNote(freq, i * 0.075, 0.9, 0.11));
  }

  function playCandleBlowSfx() {
    if (!sfxEnabled) return;
    const ctx = ensureAudioCtx();
    if (!ctx) return;
    const duration = 0.28;
    const bufferSize = Math.floor(ctx.sampleRate * duration);
    const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) {
      data[i] = (Math.random() * 2 - 1) * (1 - i / bufferSize);
    }

    const noise = ctx.createBufferSource();
    noise.buffer = buffer;

    const filter = ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(900, ctx.currentTime);
    filter.frequency.exponentialRampToValueAtTime(300, ctx.currentTime + duration);
    filter.Q.value = 1.4;

    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.18, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + duration);

    noise.connect(filter);
    filter.connect(gain);
    gain.connect(ctx.destination);

    noise.start();
    noise.stop(ctx.currentTime + duration);
    playBellNote(880, 0.08, 0.35, 0.05);
  }

  function playWishGrantedSfx() {
    if (!sfxEnabled) return;
    const notes = [523.25, 659.25, 783.99, 1046.5, 987.77, 1046.5];
    const timings = [0, 0.1, 0.2, 0.32, 0.48, 0.6];
    notes.forEach((freq, i) => playBellNote(freq, timings[i], 0.95, 0.13));
  }

  function playRelightSfx() {
    if (!sfxEnabled) return;
    playBellNote(587.33, 0, 0.4, 0.08);
    playBellNote(880.0, 0.08, 0.5, 0.09);
  }

  function playPopSfx() {
    if (!sfxEnabled) return;
    const ctx = ensureAudioCtx();
    if (!ctx) return;
    const now = ctx.currentTime;

    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(220, now);
    osc.frequency.exponentialRampToValueAtTime(55, now + 0.12);
    gain.gain.setValueAtTime(0.22, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.14);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.15);

    [1174.66, 1396.91, 1760].forEach((f, idx) => {
      playBellNote(f, 0.04 + idx * 0.055, 0.35, 0.06);
    });
  }

  function playChimeSfx() {
    if (!sfxEnabled) return;
    playBellNote(659.25, 0, 0.45, 0.08);
    playBellNote(987.77, 0.07, 0.55, 0.09);
  }

  function playHeartSfx() {
    if (!sfxEnabled) return;
    playBellNote(440, 0, 0.5, 0.09);
    playBellNote(554.37, 0.09, 0.55, 0.09);
    playBellNote(659.25, 0.18, 0.7, 0.1);
  }

  const musicBtn = document.getElementById('music-toggle-btn');
  const musicIcon = document.getElementById('music-icon');
  const musicLabel = document.getElementById('music-label');
  const sfxBtn = document.getElementById('sfx-toggle-btn');
  const sfxIcon = document.getElementById('sfx-icon');
  const musicPickerBtn = document.getElementById('music-picker-btn');
  const musicPanel = document.getElementById('music-panel');
  const closeMusicPanelBtn = document.getElementById('close-music-panel');

  function updateMusicUI() {
    if (musicIcon && musicLabel) {
      musicIcon.textContent = isMusicPlaying ? '🔊' : '🎵';
      musicLabel.textContent = isMusicPlaying ? 'Pause Music' : 'Play Music';
    }
    document.querySelectorAll('.track-option').forEach((btn) => {
      const isCurrent = btn.dataset.track === currentTrackKey;
      btn.classList.toggle('active-track', isCurrent);
      const badge = btn.querySelector('.track-badge');
      if (badge) badge.textContent = isCurrent ? (isMusicPlaying ? 'Playing' : 'Selected') : '';
    });
  }

  function stepMelody() {
    if (!isMusicPlaying || currentTrackKey === 'custom' || currentTrackKey === 'default') return;
    const track = MELODY_TRACKS[currentTrackKey] || MELODY_TRACKS.birthday;
    const [freq, beats] = track.notes[noteIndex % track.notes.length];
    const durSec = (beats * track.beatMs) / 1000;
    playBellNote(freq * track.pitchMul, 0, durSec * 1.25, 0.085);
    if (beats >= 1.5) {
      playBellNote(freq * (track.pitchMul / 2), 0.02, durSec * 1.35, 0.045);
    }
    noteIndex = (noteIndex + 1) % track.notes.length;
    const pauseExtra = noteIndex === 0 ? 900 : 0;
    melodyTimer = setTimeout(stepMelody, beats * track.beatMs + pauseExtra);
  }

  function startMusic() {
    if (currentTrackKey === 'default' && customAudioPlayer) {
      if (melodyTimer) clearTimeout(melodyTimer);
      if (customAudioPlayer.getAttribute('data-source-key') !== 'default') {
        customAudioPlayer.src = defaultSongSrc;
        customAudioPlayer.setAttribute('data-source-key', 'default');
      }
      isMusicPlaying = true;
      updateMusicUI();
      customAudioPlayer.play().catch(() => {
        if (currentTrackKey === 'default') {
          currentTrackKey = 'birthday';
          noteIndex = 0;
          updateMusicUI();
          if (ensureAudioCtx()) stepMelody();
        }
      });
      return;
    }
    if (currentTrackKey === 'custom' && customAudioPlayer && customAudioUrl) {
      if (melodyTimer) clearTimeout(melodyTimer);
      if (customAudioPlayer.getAttribute('data-source-key') !== 'custom') {
        customAudioPlayer.src = customAudioUrl;
        customAudioPlayer.setAttribute('data-source-key', 'custom');
      }
      isMusicPlaying = true;
      customAudioPlayer.play().catch(() => {});
      updateMusicUI();
      return;
    }
    if (customAudioPlayer) customAudioPlayer.pause();
    if (!ensureAudioCtx()) return;
    if (melodyTimer) clearTimeout(melodyTimer);
    isMusicPlaying = true;
    updateMusicUI();
    stepMelody();
  }

  function stopMusic() {
    isMusicPlaying = false;
    if (melodyTimer) clearTimeout(melodyTimer);
    if (customAudioPlayer) customAudioPlayer.pause();
    updateMusicUI();
  }

  if (musicBtn) {
    musicBtn.addEventListener('click', () => {
      if (isMusicPlaying) stopMusic();
      else startMusic();
    });
  }

  if (musicPickerBtn && musicPanel) {
    musicPickerBtn.addEventListener('click', () => {
      musicPanel.classList.toggle('hidden');
      playChimeSfx();
    });
  }

  if (closeMusicPanelBtn && musicPanel) {
    closeMusicPanelBtn.addEventListener('click', () => {
      musicPanel.classList.add('hidden');
    });
  }

  document.querySelectorAll('.track-option').forEach((btn) => {
    btn.addEventListener('click', () => {
      currentTrackKey = btn.dataset.track;
      noteIndex = 0;
      saveToDB('music-selected-track', currentTrackKey);
      if (customSongNameEl) customSongNameEl.classList.add('hidden');
      startMusic();
    });
  });

  if (customAudioInput && customAudioPlayer) {
    customAudioInput.addEventListener('change', async (e) => {
      const file = e.target.files && e.target.files[0];
      if (!file) return;
      if (customAudioUrl) URL.revokeObjectURL(customAudioUrl);
      customAudioUrl = URL.createObjectURL(file);
      customAudioPlayer.src = customAudioUrl;
      currentTrackKey = 'custom';
      await saveToDB('music-custom-file', { name: file.name, blob: file });
      await saveToDB('music-selected-track', 'custom');
      if (customSongNameEl) {
        customSongNameEl.textContent = `🎧 Playing: ${file.name}`;
        customSongNameEl.classList.remove('hidden');
      }
      startMusic();
    });
  }

  // Restore saved music preference / custom uploaded song from IndexedDB
  (async function restoreSavedMusic() {
    const savedTrack = await getFromDB('music-selected-track');
    const savedCustom = await getFromDB('music-custom-file');
    if (savedCustom && savedCustom.blob && customAudioPlayer) {
      customAudioUrl = URL.createObjectURL(savedCustom.blob);
      customAudioPlayer.src = customAudioUrl;
      if (customSongNameEl && savedTrack === 'custom') {
        customSongNameEl.textContent = `🎧 Saved Song: ${savedCustom.name}`;
        customSongNameEl.classList.remove('hidden');
      }
    }
    if (savedTrack && (savedTrack === 'default' || (savedTrack === 'custom' ? Boolean(customAudioUrl) : Boolean(MELODY_TRACKS[savedTrack])))) {
      currentTrackKey = savedTrack;
      updateMusicUI();
    }
  })();

  if (sfxBtn && sfxIcon) {
    sfxBtn.addEventListener('click', () => {
      sfxEnabled = !sfxEnabled;
      sfxIcon.textContent = sfxEnabled ? '🔔' : '🔕';
      if (sfxEnabled) playChimeSfx();
    });
  }

  // ============================================================
  // 5. Floating Hearts Burst Helper
  // ============================================================
  const HEART_EMOJIS = ['💖', '💕', '🌸', '🤍', '✨', '💗'];

  function launchFloatingHearts(count = 16) {
    for (let i = 0; i < count; i++) {
      setTimeout(() => {
        const heart = document.createElement('span');
        heart.className = 'floating-heart';
        heart.textContent = HEART_EMOJIS[Math.floor(Math.random() * HEART_EMOJIS.length)];
        heart.style.left = `${8 + Math.random() * 84}vw`;
        heart.style.fontSize = `${18 + Math.random() * 20}px`;
        heart.style.animationDuration = `${3.4 + Math.random() * 2.4}s`;
        heart.style.setProperty('--drift', `${(Math.random() - 0.5) * 120}px`);
        heart.style.setProperty('--spin', `${(Math.random() - 0.5) * 50}deg`);
        document.body.appendChild(heart);
        setTimeout(() => heart.remove(), 6200);
      }, i * 95);
    }
  }

  const heartsBtn = document.getElementById('hearts-btn');
  if (heartsBtn) {
    heartsBtn.addEventListener('click', () => {
      playHeartSfx();
      launchFloatingHearts(18);
    });
  }

  const finaleHeartsBtn = document.getElementById('finale-hearts-btn');
  if (finaleHeartsBtn) {
    finaleHeartsBtn.addEventListener('click', () => {
      playHeartSfx();
      launchFloatingHearts(28);
    });
  }

  // ============================================================
  // 6. Render Interactive Heartfelt Flip Cards
  // ============================================================
  const heartfeltGrid = document.getElementById('heartfelt-cards-grid');
  if (heartfeltGrid && Array.isArray(cfg.heartfeltCards)) {
    heartfeltGrid.innerHTML = cfg.heartfeltCards
      .map(
        (card, idx) => `
          <div class="flip-card" role="button" tabindex="0" aria-pressed="false" data-aos="fade-up" data-aos-delay="${idx * 90}">
            <div class="flip-card-inner">
              <div class="flip-card-front">
                <span class="text-5xl mb-3">${card.frontEmoji || '💖'}</span>
                <h3 class="font-serif-display text-xl font-bold text-slate-800">${card.frontTitle}</h3>
                <p class="text-xs uppercase tracking-widest text-rose-400 font-semibold mt-2">Tap to reveal ✨</p>
              </div>
              <div class="flip-card-back">
                <h3 class="font-script text-3xl text-pink-100 mb-2">${card.backTitle}</h3>
                <p class="text-sm sm:text-base text-rose-50 leading-relaxed">${card.backText}</p>
              </div>
            </div>
          </div>
        `
      )
      .join('');

    heartfeltGrid.querySelectorAll('.flip-card').forEach((cardEl) => {
      const toggleFlip = () => {
        const flipped = cardEl.classList.toggle('is-flipped');
        cardEl.setAttribute('aria-pressed', String(flipped));
        playChimeSfx();
        if (flipped) launchFloatingHearts(6);
      };
      cardEl.addEventListener('click', toggleFlip);
      cardEl.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          toggleFlip();
        }
      });
    });
  }

  // ============================================================
  // 7. Smart Image Fallback + In-Page Photo Uploader
  // ============================================================
  function attachSmartImage(imgEl, fallbackEl, fitBtnEl = null) {
    if (!imgEl || !fallbackEl) return;
    const showFallback = () => {
      imgEl.classList.add('hidden');
      fallbackEl.classList.remove('hidden');
      fallbackEl.classList.add('flex');
      if (fitBtnEl) fitBtnEl.classList.add('hidden');
    };
    const showImage = () => {
      fallbackEl.classList.add('hidden');
      fallbackEl.classList.remove('flex');
      imgEl.classList.remove('hidden');
      if (fitBtnEl) fitBtnEl.classList.remove('hidden');
    };

    imgEl.addEventListener('error', showFallback);
    imgEl.addEventListener('load', () => {
      if (imgEl.naturalWidth > 0) showImage();
      else showFallback();
    });

    if (imgEl.complete) {
      if (imgEl.naturalWidth > 0) showImage();
      else showFallback();
    }
  }

  function wirePhotoFitToggle(slotKey, imgEl, fitBtnEl, savedPhotos) {
    if (!imgEl || !fitBtnEl) return;
    const fitKey = `fit-${slotKey}`;
    const applyMode = (isContain) => {
      imgEl.classList.toggle('fit-contain', isContain);
      fitBtnEl.textContent = isContain ? '⤢ Fill' : '⤢ Fit';
    };
    applyMode(Boolean(savedPhotos[fitKey]));

    fitBtnEl.addEventListener('click', (e) => {
      e.preventDefault();
      e.stopPropagation();
      const nextContain = !imgEl.classList.contains('fit-contain');
      applyMode(nextContain);
      saveToDB(fitKey, nextContain);
      playChimeSfx();
    });
  }

  // Render Timeline, Hall of Fame & Gallery with IndexedDB saved photos
  async function renderPhotoSections() {
    const savedPhotos = await getAllSavedPhotos();

    // --- Timeline ---
    const timelineContainer = document.getElementById('timeline-container');
    if (timelineContainer && Array.isArray(cfg.timeline)) {
      timelineContainer.innerHTML = cfg.timeline
        .map((item, idx) => {
          const isReverse = idx % 2 === 1;
          const slotKey = `timeline-${idx}`;
          const imgSrc = savedPhotos[slotKey] || item.image;
          return `
            <div class="flex flex-col ${isReverse ? 'md:flex-row-reverse' : 'md:flex-row'} items-center gap-8 md:gap-12" data-aos="${isReverse ? 'fade-left' : 'fade-right'}">
              <div class="w-full md:w-1/2">
                <div class="polaroid-card relative overflow-hidden" data-slot="${slotKey}">
                  <img src="${imgSrc}" alt="${item.title}" class="smart-img w-full h-72 sm:h-80 object-cover rounded-xl hidden">
                  <div class="smart-fallback flex w-full h-72 sm:h-80 rounded-xl bg-gradient-to-br ${item.accent || 'from-pink-200 to-rose-100'} flex-col items-center justify-center p-6 text-center">
                    <span class="text-6xl mb-3 drop-shadow-sm">${item.emoji || '🌸'}</span>
                    <span class="font-script text-2xl text-rose-700">${item.title}</span>
                    <span class="text-xs text-rose-600/70 mt-2 uppercase tracking-widest">${item.date || ''}</span>
                  </div>
                  <button type="button" class="photo-remove-btn hidden" title="Remove photo" aria-label="Remove photo">🗑️</button>
                  <button type="button" class="photo-fit-btn hidden" aria-label="Toggle photo fit or fill">⤢ Fit</button>
                  <button type="button" class="photo-edit-btn" aria-label="Add or change photo">📷 Add Photo</button>
                </div>
              </div>
              <div class="w-full md:w-1/2 text-center ${isReverse ? 'md:text-right' : 'md:text-left'}">
                <span class="inline-block px-3.5 py-1 rounded-full bg-rose-100 text-rose-600 text-xs font-semibold tracking-widest uppercase mb-3">
                  ${item.date || `Chapter 0${idx + 1}`}
                </span>
                <h3 class="text-2xl sm:text-3xl font-serif-display font-bold text-slate-800 mb-3">
                  ${item.title}
                </h3>
                <p class="text-slate-600 text-base sm:text-lg leading-relaxed">
                  ${item.story}
                </p>
              </div>
            </div>
          `;
        })
        .join('');

      timelineContainer.querySelectorAll('.polaroid-card').forEach((card, idx) => {
        const img = card.querySelector('.smart-img');
        const fallback = card.querySelector('.smart-fallback');
        const btn = card.querySelector('.photo-edit-btn');
        const fitBtn = card.querySelector('.photo-fit-btn');
        const removeBtn = card.querySelector('.photo-remove-btn');
        const slotKey = card.dataset.slot;
        attachSmartImage(img, fallback, fitBtn);
        wirePhotoFitToggle(slotKey, img, fitBtn, savedPhotos);
        wirePhotoRemove(slotKey, cfg.timeline[idx].image, img, fallback, fitBtn, removeBtn, null, Boolean(savedPhotos[slotKey]));
        if (btn) {
          btn.addEventListener('click', (e) => {
            e.stopPropagation();
            triggerPhotoUpload(slotKey, img, fallback, null, removeBtn);
          });
        }
      });
    }

    // --- Hall of Fame ---
    const hofScroller = document.getElementById('hall-of-fame-scroller');
    if (hofScroller && Array.isArray(cfg.hallOfFame)) {
      hofScroller.innerHTML = cfg.hallOfFame
        .map((card, idx) => {
          const slotKey = `hof-${idx}`;
          const imgSrc = savedPhotos[slotKey] || card.image;
          return `
            <div class="snap-center flex-shrink-0 w-[78vw] max-w-[300px] sm:w-72 md:w-80" data-aos="fade-up" data-aos-delay="${idx * 80}">
              <div class="glass-card p-4 sm:p-5 rounded-3xl shadow-lg border border-pink-100/80 text-center h-full hover:-translate-y-2 transition-transform duration-300">
                <div class="hof-img-wrap relative overflow-hidden rounded-2xl mb-4 h-56 sm:h-64" data-slot="${slotKey}">
                  <img src="${imgSrc}" alt="${card.title}" class="smart-img w-full h-full object-cover hidden">
                  <div class="smart-fallback flex w-full h-full bg-gradient-to-br ${card.accent || 'from-rose-200 to-pink-100'} flex-col items-center justify-center p-5">
                    <span class="text-6xl mb-3 drop-shadow">${card.emoji || '✨'}</span>
                    <span class="font-script text-2xl text-rose-700">${firstName}</span>
                  </div>
                  <button type="button" class="photo-remove-btn hidden" title="Remove photo" aria-label="Remove photo">🗑️</button>
                  <button type="button" class="photo-fit-btn hidden" aria-label="Toggle photo fit or fill">⤢ Fit</button>
                  <button type="button" class="photo-edit-btn" aria-label="Add or change photo">📷 Photo</button>
                </div>
                <h3 class="text-xl font-serif-display font-bold text-slate-800">${card.title}</h3>
                <p class="mt-2 text-slate-600 text-sm leading-relaxed">"${card.caption}"</p>
              </div>
            </div>
          `;
        })
        .join('');

      hofScroller.querySelectorAll('.hof-img-wrap').forEach((wrap, idx) => {
        const img = wrap.querySelector('.smart-img');
        const fallback = wrap.querySelector('.smart-fallback');
        const btn = wrap.querySelector('.photo-edit-btn');
        const fitBtn = wrap.querySelector('.photo-fit-btn');
        const removeBtn = wrap.querySelector('.photo-remove-btn');
        const slotKey = wrap.dataset.slot;
        attachSmartImage(img, fallback, fitBtn);
        wirePhotoFitToggle(slotKey, img, fitBtn, savedPhotos);
        wirePhotoRemove(slotKey, cfg.hallOfFame[idx].image, img, fallback, fitBtn, removeBtn, null, Boolean(savedPhotos[slotKey]));
        if (btn) {
          btn.addEventListener('click', (e) => {
            e.stopPropagation();
            triggerPhotoUpload(slotKey, img, fallback, null, removeBtn);
          });
        }
      });

      const scrollLeftBtn = document.getElementById('scroll-left-btn');
      const scrollRightBtn = document.getElementById('scroll-right-btn');
      const scrollAmount = 320;
      if (scrollLeftBtn && scrollRightBtn) {
        scrollLeftBtn.addEventListener('click', () => {
          playChimeSfx();
          hofScroller.scrollBy({ left: -scrollAmount, behavior: 'smooth' });
        });
        scrollRightBtn.addEventListener('click', () => {
          playChimeSfx();
          hofScroller.scrollBy({ left: scrollAmount, behavior: 'smooth' });
        });
      }
    }

    // --- Memory Gallery ---
    const galleryEl = document.getElementById('lightgallery');
    const galleryGradients = [
      'from-rose-200 via-pink-100 to-amber-100',
      'from-violet-200 via-fuchsia-100 to-pink-100',
      'from-sky-200 via-indigo-100 to-rose-100',
      'from-amber-200 via-rose-100 to-pink-200'
    ];

    if (galleryEl && Array.isArray(cfg.gallery)) {
      galleryEl.innerHTML = cfg.gallery
        .map((item, idx) => {
          const grad = galleryGradients[idx % galleryGradients.length];
          const slotKey = `gallery-${idx}`;
          const imgSrc = savedPhotos[slotKey] || item.src;
          return `
            <div class="gallery-card polaroid-card block group relative" data-aos="zoom-in" data-aos-delay="${idx * 60}" data-slot="${slotKey}">
              <a href="${imgSrc}" class="gallery-anchor block">
                <div class="relative w-full h-36 sm:h-52 md:h-56 overflow-hidden rounded-lg">
                  <img src="${imgSrc}" alt="${item.caption}" class="smart-img w-full h-full object-cover group-hover:scale-105 transition-transform duration-300 hidden">
                  <div class="smart-fallback flex w-full h-full bg-gradient-to-br ${grad} flex-col items-center justify-center p-4 text-center">
                    <span class="text-4xl sm:text-5xl mb-2 group-hover:scale-110 transition-transform">${item.emoji || '🌸'}</span>
                    <span class="text-[11px] font-semibold uppercase tracking-wider text-rose-700/80">Memory #${idx + 1}</span>
                  </div>
                </div>
              </a>
              <button type="button" class="photo-remove-btn hidden" title="Remove photo" aria-label="Remove photo">🗑️</button>
              <button type="button" class="photo-fit-btn hidden" style="bottom: 46px;" aria-label="Toggle photo fit or fill">⤢ Fit</button>
              <button type="button" class="photo-edit-btn" style="bottom: 46px;" aria-label="Add or change photo">📷</button>
              <p class="mt-3 text-center font-script text-base sm:text-lg text-slate-700">${item.caption}</p>
            </div>
          `;
        })
        .join('');

      let loadedRealPhotos = 0;
      const totalGallery = cfg.gallery.length;
      let checkedGallery = 0;

      galleryEl.querySelectorAll('.gallery-card').forEach((card, idx) => {
        const anchor = card.querySelector('.gallery-anchor');
        const img = card.querySelector('.smart-img');
        const fallback = card.querySelector('.smart-fallback');
        const btn = card.querySelector('.photo-edit-btn');
        const fitBtn = card.querySelector('.photo-fit-btn');
        const removeBtn = card.querySelector('.photo-remove-btn');
        const slotKey = card.dataset.slot;
        attachSmartImage(img, fallback, fitBtn);
        wirePhotoFitToggle(slotKey, img, fitBtn, savedPhotos);
        wirePhotoRemove(slotKey, cfg.gallery[idx].src, img, fallback, fitBtn, removeBtn, anchor, Boolean(savedPhotos[slotKey]));

        if (btn) {
          btn.addEventListener('click', (e) => {
            e.preventDefault();
            e.stopPropagation();
            triggerPhotoUpload(slotKey, img, fallback, anchor, removeBtn);
          });
        }

        const finishCheck = (isReal) => {
          if (isReal) loadedRealPhotos++;
          else {
            anchor.removeAttribute('href');
            anchor.addEventListener('click', (e) => {
              if (!anchor.getAttribute('href')) {
                e.preventDefault();
                triggerPhotoUpload(slotKey, img, fallback, anchor, removeBtn);
              }
            });
          }
          checkedGallery++;
          if (checkedGallery === totalGallery && loadedRealPhotos > 0 && typeof lightGallery === 'function') {
            lightGallery(galleryEl, {
              selector: 'a.gallery-anchor[href]',
              speed: 500,
              download: false
            });
          }
        };

        img.addEventListener('load', () => finishCheck(img.naturalWidth > 0), { once: true });
        img.addEventListener('error', () => finishCheck(false), { once: true });
      });
    }
  }

  renderPhotoSections();

  // ============================================================
  // 8. Secret Birthdate Password Gate + Always Start at Home
  // ============================================================
  const introOverlay = document.getElementById('intro-overlay');
  const passcodeForm = document.getElementById('passcode-form');
  const passcodeInput = document.getElementById('passcode-input');
  const togglePassBtn = document.getElementById('toggle-passcode-visibility');
  const passcodeHint = document.getElementById('passcode-hint');

  if (togglePassBtn && passcodeInput) {
    togglePassBtn.addEventListener('click', () => {
      const isHidden = passcodeInput.type === 'password';
      passcodeInput.type = isHidden ? 'text' : 'password';
      togglePassBtn.textContent = isHidden ? '👁️' : '🙈';
    });
  }
  const passcodeError = document.getElementById('passcode-error');
  const passCfg = cfg.passcode || { enabled: false };

  if (passcodeHint && passCfg.hint) {
    passcodeHint.textContent = `Hint: ${passCfg.hint}`;
  }

  // If passcode is disabled in config, hide input & allow direct open
  if (!passCfg.enabled && passcodeInput) {
    passcodeInput.classList.add('hidden');
    if (passcodeHint) passcodeHint.classList.add('hidden');
  }

  function unlockAndStartFromHome() {
    // 1. Force scroll to very top (Home / Hero) cleanly
    if (window.location.hash) {
      history.replaceState(null, '', window.location.pathname + window.location.search);
    }
    document.body.classList.remove('site-locked');
    window.scrollTo({ top: 0, left: 0, behavior: 'instant' });
    setTimeout(() => window.scrollTo(0, 0), 50);

    // 2. Fade out overlay
    if (introOverlay) {
      introOverlay.classList.add('intro-hidden');
      setTimeout(() => {
        introOverlay.style.display = 'none';
      }, 750);
    }

    // 3. Refresh AOS so Hero & animations trigger cleanly from top
    if (typeof AOS !== 'undefined') {
      setTimeout(() => AOS.refreshHard(), 120);
    }

    // 4. Launch celebration + music!
    playSurpriseOpenSfx();
    launchConfetti(140);
    launchFloatingHearts(14);
    setTimeout(startMusic, 650);
  }

  if (passcodeForm) {
    passcodeForm.addEventListener('submit', (e) => {
      e.preventDefault();
      if (!passCfg.enabled) {
        unlockAndStartFromHome();
        return;
      }

      const raw = (passcodeInput ? passcodeInput.value : '').trim();
      // Normalize by stripping slashes, dashes, spaces, dots
      const normalized = raw.replace(/[^0-9a-zA-Z]/g, '').toLowerCase();
      const acceptedList = (passCfg.accepted || []).map((v) =>
        String(v).replace(/[^0-9a-zA-Z]/g, '').toLowerCase()
      );

      if (normalized && acceptedList.includes(normalized)) {
        if (passcodeError) passcodeError.classList.add('hidden');
        unlockAndStartFromHome();
      } else {
        if (passcodeError) passcodeError.classList.remove('hidden');
        if (passcodeInput) {
          passcodeInput.classList.remove('animate-shake');
          void passcodeInput.offsetWidth; // trigger reflow
          passcodeInput.classList.add('animate-shake');
          passcodeInput.focus();
        }
      }
    });
  }

  // ============================================================
  // 9. Interactive Birthday Cake & Candles
  // ============================================================
  const candles = Array.from(document.querySelectorAll('.candle'));
  const blowAllBtn = document.getElementById('blow-all-btn');
  const relightBtn = document.getElementById('relight-btn');
  const wishStatus = document.getElementById('wish-status');

  function checkAllBlownOut() {
    const remaining = candles.filter((c) => !c.classList.contains('blown-out')).length;
    if (remaining === 0) {
      if (wishStatus) {
        wishStatus.textContent = `Yay! May every single wish in your heart come true, ${firstName}! ✨💖`;
      }
      if (blowAllBtn) blowAllBtn.classList.add('hidden');
      if (relightBtn) relightBtn.classList.remove('hidden');
      playWishGrantedSfx();
      launchConfetti(160);
      launchFloatingHearts(16);
    } else if (remaining < candles.length) {
      if (wishStatus) {
        wishStatus.textContent = `${remaining} candle${remaining === 1 ? '' : 's'} left — keep going! 💨`;
      }
    }
  }

  candles.forEach((candle) => {
    candle.addEventListener('click', () => {
      if (!candle.classList.contains('blown-out')) {
        candle.classList.add('blown-out');
        playCandleBlowSfx();
        checkAllBlownOut();
      }
    });
  });

  if (blowAllBtn) {
    blowAllBtn.addEventListener('click', () => {
      candles.forEach((candle, idx) => {
        setTimeout(() => {
          if (!candle.classList.contains('blown-out')) {
            candle.classList.add('blown-out');
            playCandleBlowSfx();
          }
          if (idx === candles.length - 1) checkAllBlownOut();
        }, idx * 120);
      });
    });
  }

  if (relightBtn) {
    relightBtn.addEventListener('click', () => {
      candles.forEach((c) => c.classList.remove('blown-out'));
      playRelightSfx();
      if (wishStatus) wishStatus.textContent = 'Candles relit! Make another wish 🔥✨';
      if (relightBtn) relightBtn.classList.add('hidden');
      if (blowAllBtn) blowAllBtn.classList.remove('hidden');
    });
  }

  // ============================================================
  // 10. Interactive Birthday Wish Jar
  // ============================================================
  const wishNoteText = document.getElementById('wish-note-text');
  const wishNoteCard = document.getElementById('wish-note-card');
  const drawWishBtn = document.getElementById('draw-wish-btn');
  const notes = Array.isArray(cfg.wishJarNotes) && cfg.wishJarNotes.length
    ? [...cfg.wishJarNotes]
    : [`Happy Birthday ${firstName}! Wishing you endless joy! — ${senderName} ✨`];

  let shuffledNotes = [...notes].sort(() => Math.random() - 0.5);
  let wishCursor = 0;

  if (drawWishBtn && wishNoteText && wishNoteCard) {
    drawWishBtn.addEventListener('click', () => {
      playChimeSfx();
      wishNoteCard.style.opacity = '0';
      wishNoteCard.style.transform = 'scale(0.96)';

      setTimeout(() => {
        if (wishCursor >= shuffledNotes.length) {
          shuffledNotes = [...notes].sort(() => Math.random() - 0.5);
          wishCursor = 0;
        }
        wishNoteText.textContent = shuffledNotes[wishCursor++];
        wishNoteCard.style.opacity = '1';
        wishNoteCard.style.transform = 'scale(1)';
        launchConfetti(40);
      }, 220);
    });
  }

  // ============================================================
  // 11. Confetti & Fireworks Engine
  // ============================================================
  const confettiCanvas = document.getElementById('confetti-canvas');
  const confettiCtx = confettiCanvas ? confettiCanvas.getContext('2d') : null;
  let confettiPieces = [];
  let confettiAnimating = false;

  const CONFETTI_COLORS = ['#f472b6', '#fb7185', '#fbbf24', '#c084fc', '#38bdf8', '#34d399', '#ffffff'];

  function resizeConfettiCanvas() {
    if (!confettiCanvas) return;
    confettiCanvas.width = window.innerWidth;
    confettiCanvas.height = window.innerHeight;
  }
  window.addEventListener('resize', resizeConfettiCanvas);
  resizeConfettiCanvas();

  function launchConfetti(count = 100) {
    if (!confettiCanvas || !confettiCtx) return;
    for (let i = 0; i < count; i++) {
      const angle = Math.random() * Math.PI * 2;
      const speed = 4 + Math.random() * 10;
      confettiPieces.push({
        x: window.innerWidth * (0.2 + Math.random() * 0.6),
        y: window.innerHeight * (0.25 + Math.random() * 0.3),
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed - 4,
        size: 6 + Math.random() * 7,
        color: CONFETTI_COLORS[Math.floor(Math.random() * CONFETTI_COLORS.length)],
        rotation: Math.random() * 360,
        rotationSpeed: (Math.random() - 0.5) * 12,
        opacity: 1,
        shape: Math.random() > 0.4 ? 'rect' : 'circle'
      });
    }
    if (!confettiAnimating) {
      confettiAnimating = true;
      animateConfetti();
    }
  }

  function animateConfetti() {
    if (!confettiCtx || !confettiCanvas) return;
    confettiCtx.clearRect(0, 0, confettiCanvas.width, confettiCanvas.height);

    confettiPieces.forEach((p) => {
      p.x += p.vx;
      p.y += p.vy;
      p.vy += 0.22;
      p.vx *= 0.985;
      p.rotation += p.rotationSpeed;
      p.opacity -= 0.008;

      if (p.opacity > 0) {
        confettiCtx.save();
        confettiCtx.globalAlpha = Math.max(0, p.opacity);
        confettiCtx.translate(p.x, p.y);
        confettiCtx.rotate((p.rotation * Math.PI) / 180);
        confettiCtx.fillStyle = p.color;
        if (p.shape === 'rect') {
          confettiCtx.fillRect(-p.size / 2, -p.size / 3, p.size, p.size * 0.65);
        } else {
          confettiCtx.beginPath();
          confettiCtx.arc(0, 0, p.size / 2.4, 0, Math.PI * 2);
          confettiCtx.fill();
        }
        confettiCtx.restore();
      }
    });

    confettiPieces = confettiPieces.filter((p) => p.opacity > 0 && p.y < confettiCanvas.height + 40);

    if (confettiPieces.length > 0) {
      requestAnimationFrame(animateConfetti);
    } else {
      confettiAnimating = false;
      confettiCtx.clearRect(0, 0, confettiCanvas.width, confettiCanvas.height);
    }
  }

  const confettiBtn = document.getElementById('confetti-btn');
  if (confettiBtn) {
    confettiBtn.addEventListener('click', () => {
      playPopSfx();
      launchConfetti(90);
    });
  }

  const finaleBtn = document.getElementById('finale-celebrate-btn');
  if (finaleBtn) {
    finaleBtn.addEventListener('click', () => {
      playPopSfx();
      launchConfetti(140);
      setTimeout(() => { playPopSfx(); launchConfetti(100); }, 350);
      setTimeout(() => { playWishGrantedSfx(); launchConfetti(100); }, 700);
    });
  }

  // ============================================================
  // 12. Falling Sakura Petals Canvas (Optimized ~30fps, Auto-Pauses)
  // ============================================================
  const sakuraCanvas = document.getElementById('sakura-canvas');
  if (sakuraCanvas) {
    const ctx = sakuraCanvas.getContext('2d');
    let petals = [];
    const numPetals = window.innerWidth < 640 ? 12 : 20;
    let lastSakuraFrame = 0;
    const FRAME_INTERVAL = 33; // ~30fps — buttery smooth & 50% less CPU/GPU

    function resizeSakura() {
      sakuraCanvas.width = window.innerWidth;
      sakuraCanvas.height = window.innerHeight;
    }
    window.addEventListener('resize', resizeSakura, { passive: true });
    resizeSakura();

    function createPetal(initial = false) {
      return {
        x: Math.random() * sakuraCanvas.width,
        y: initial ? Math.random() * sakuraCanvas.height : -20,
        size: 7 + Math.random() * 8,
        speedX: 0.7 + Math.random() * 1.1,
        speedY: 1.0 + Math.random() * 1.2,
        angle: Math.random() * Math.PI * 2,
        spin: (Math.random() - 0.5) * 0.05,
        opacity: 0.45 + Math.random() * 0.35,
        color: Math.random() > 0.5 ? '#fbcfe8' : '#f9a8d4'
      };
    }

    for (let i = 0; i < numPetals; i++) petals.push(createPetal(true));

    function animateSakura(timestamp) {
      requestAnimationFrame(animateSakura);

      // Pause drawing while locked or tab is hidden to save battery & GPU
      if (document.hidden || document.body.classList.contains('site-locked')) return;
      if (timestamp - lastSakuraFrame < FRAME_INTERVAL) return;
      lastSakuraFrame = timestamp;

      ctx.clearRect(0, 0, sakuraCanvas.width, sakuraCanvas.height);
      for (let i = 0; i < petals.length; i++) {
        const p = petals[i];
        p.x += p.speedX + Math.sin(p.angle) * 0.35;
        p.y += p.speedY;
        p.angle += p.spin;

        if (p.y > sakuraCanvas.height + 25 || p.x > sakuraCanvas.width + 25) {
          petals[i] = createPetal(false);
          petals[i].x = Math.random() * sakuraCanvas.width - 40;
          continue;
        }

        ctx.save();
        ctx.translate(p.x, p.y);
        ctx.rotate(p.angle);
        ctx.globalAlpha = p.opacity;
        ctx.fillStyle = p.color;
        ctx.beginPath();
        ctx.ellipse(0, 0, p.size * 0.65, p.size * 0.38, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }
    }

    requestAnimationFrame(animateSakura);
  }

  // ============================================================
  // 13. Developer Signature Tap Reveal + Console Easter Egg
  // ============================================================
  const devSigBtn = document.getElementById('dev-signature');
  if (devSigBtn) {
    devSigBtn.addEventListener('click', () => {
      devSigBtn.classList.toggle('is-open');
      playChimeSfx();
    });
  }

  console.log(
    '%c </JS> %c Designed & Engineered by Jatin Swami ✨ ',
    'background: linear-gradient(90deg, #e11d48, #f472b6); color: #fff; font-weight: 700; padding: 4px 8px; border-radius: 6px 0 0 6px; font-family: monospace;',
    'background: #0f172a; color: #fbcfe8; padding: 4px 10px; border-radius: 0 6px 6px 0; font-family: sans-serif;'
  );

  // ============================================================
  // 14. Initialize AOS
  // ============================================================
  if (typeof AOS !== 'undefined') {
    AOS.init({
      duration: 650,
      once: true,
      offset: 50,
      throttleDelay: 120
    });
  }
});
