import './style.css';
import { Game } from './game/Game.js';
import { getStallProducts, ITEM_BY_ID } from './game/shop.js';
import { PUB_DRINKS } from './game/pub.js';

const canvas = document.querySelector('#game-canvas');
const fallback = document.querySelector('#webgl-fallback');
const loadingScreen = document.querySelector('#loading-screen');
const loadingFill = document.querySelector('#loading-fill');

const mainMenu = document.querySelector('#main-menu');
const menuPlayBtn = document.querySelector('#menu-play-btn');
const menuContinueBtn = document.querySelector('#menu-continue-btn');
const menuSettingsBtn = document.querySelector('#menu-settings-btn');
const menuHowToBtn = document.querySelector('#menu-howto-btn');
const menuCreditsBtn = document.querySelector('#menu-credits-btn');

const infoModal = document.querySelector('#info-modal');
const infoModalTitle = document.querySelector('#info-modal-title');
const infoModalBody = document.querySelector('#info-modal-body');
const infoModalClose = document.querySelector('#info-modal-close');

const districtEl = document.querySelector('#district-label');
const bagBtn = document.querySelector('#bag-toggle');
const bagCountEl = document.querySelector('#bag-count');
const audioBtn = document.querySelector('#audio-toggle');
const pauseBtn = document.querySelector('#pause-toggle');
const pauseMenu = document.querySelector('#pause-menu');
const resumeBtn = document.querySelector('#resume-btn');
const restartBtn = document.querySelector('#restart-btn');
const pauseSettingsBtn = document.querySelector('#pause-settings-btn');
const pauseAudioBtn = document.querySelector('#pause-audio-btn');
const pauseProgressEl = document.querySelector('#pause-progress');
const inventoryListEl = document.querySelector('#inventory-list');

const statPresentsEl = document.querySelector('#stat-presents');
const statCoinsEl = document.querySelector('#stat-coins');
const statSnowballsEl = document.querySelector('#stat-snowballs');
const statHitsEl = document.querySelector('#stat-hits');

const nyCountdownEl = document.querySelector('#ny-countdown');
const nyTimerEl = document.querySelector('#ny-timer');

const promptEl = document.querySelector('#interact-prompt');
const promptTextEl = document.querySelector('#interact-prompt-text');
const stallCardEl = document.querySelector('#stall-card');
const stallCategoryEl = document.querySelector('#stall-card-category');
const stallTitleEl = document.querySelector('#stall-card-title');
const stallTaglineEl = document.querySelector('#stall-card-tagline');
const stallShopListEl = document.querySelector('#stall-shop-list');
const stallCloseBtn = document.querySelector('#stall-card-close');
const toastEl = document.querySelector('#game-toast');
const minimapCanvas = document.querySelector('#minimap');
const minimapCtx = minimapCanvas ? minimapCanvas.getContext('2d') : null;

const tvModal = document.querySelector('#tv-modal');
const tvCloseBtn = document.querySelector('#tv-close-btn');
const tvUrlInput = document.querySelector('#tv-url-input');
const tvLoadBtn = document.querySelector('#tv-load-btn');
const tvIframe = document.querySelector('#tv-iframe');
const tvFallbackLink = document.querySelector('#tv-fallback-link');

const mobileControls = document.querySelector('#mobile-controls');
const joystickZone = document.querySelector('#joystick-zone');
const joystickKnob = document.querySelector('#joystick-knob');
const mobInteract = document.querySelector('#mob-interact');
const mobThrow = document.querySelector('#mob-throw');
const mobScoop = document.querySelector('#mob-scoop');
const mobJump = document.querySelector('#mob-jump');

try {
  const game = new Game(canvas);

  // Brief loading screen transition
  if (loadingFill) loadingFill.style.width = '100%';
  window.setTimeout(() => {
    if (loadingScreen) loadingScreen.hidden = true;
    if (mainMenu) mainMenu.hidden = false;
    if (menuContinueBtn) menuContinueBtn.disabled = !game.gameState.hasSave();
  }, 450);

  let toastTimer = null;
  const showToast = (msg) => {
    if (!toastEl || !msg) return;
    toastEl.textContent = msg;
    toastEl.hidden = false;
    toastEl.classList.add('is-visible');
    if (toastTimer) clearTimeout(toastTimer);
    toastTimer = window.setTimeout(() => {
      toastEl.classList.remove('is-visible');
      window.setTimeout(() => {
        if (!toastEl.classList.contains('is-visible')) toastEl.hidden = true;
      }, 240);
    }, 2800);
  };
  game.onToast = showToast;

  let activePrompt = null;
  let openStall = null;

  const syncAudioButtons = (playing) => {
    for (const btn of [audioBtn, pauseAudioBtn]) {
      if (!btn) continue;
      btn.setAttribute('aria-pressed', String(playing));
      btn.classList.toggle('is-playing', playing);
      const txt = btn.querySelector('.audio-text');
      if (txt) txt.textContent = playing ? 'Music On' : 'Music Off';
    }
  };

  // New Year Countdown (runs when unlocked)
  let countdownVal = 10;
  window.setInterval(() => {
    if (!game.gameState.state.newYearUnlocked || game.gameState.state.paused) return;
    if (nyCountdownEl) nyCountdownEl.hidden = false;
    if (nyTimerEl) {
      nyTimerEl.textContent = countdownVal > 0 ? String(countdownVal) : 'HAPPY NEW YEAR!';
    }
    countdownVal = countdownVal > 0 ? countdownVal - 1 : 10;
  }, 1000);

  const openInfoModal = (title, html) => {
    if (!infoModal) return;
    infoModalTitle.textContent = title;
    infoModalBody.innerHTML = html;
    infoModal.hidden = false;
  };

  const openSettingsModal = () => {
    const st = game.gameState.state.settings;
    openInfoModal(
      'Settings',
      `
      <div class="setting-row">
        <span>Music Volume</span>
        <input id="set-music-vol" class="vol-slider" type="range" min="0" max="100" value="85" />
      </div>
      <div class="setting-row">
        <span>SFX Volume</span>
        <input id="set-sfx-vol" class="vol-slider" type="range" min="0" max="100" value="85" />
      </div>
      <div class="setting-row">
        <span>Sound Effects</span>
        <button id="set-sfx-btn" class="shop-btn" type="button">${st.sfx ? 'On' : 'Off'}</button>
      </div>
      <div class="setting-row">
        <span>Graphics Quality</span>
        <button id="set-qual-btn" class="shop-btn" type="button">${st.quality.toUpperCase()}</button>
      </div>
      `
    );
    document.querySelector('#set-music-vol')?.addEventListener('input', (e) => {
      game.audio.setMusicVolume(Number(e.target.value) / 100);
    });
    document.querySelector('#set-sfx-vol')?.addEventListener('input', (e) => {
      game.audio.setSfxVolume(Number(e.target.value) / 100);
    });
    document.querySelector('#set-sfx-btn')?.addEventListener('click', (e) => {
      const next = !game.gameState.state.settings.sfx;
      game.gameState.updateSetting('sfx', next);
      e.target.textContent = next ? 'On' : 'Off';
    });
    document.querySelector('#set-qual-btn')?.addEventListener('click', (e) => {
      const order = ['low', 'medium', 'high'];
      const next = order[(order.indexOf(game.gameState.state.settings.quality) + 1) % order.length];
      game.applyQuality(next);
      e.target.textContent = next.toUpperCase();
    });
  };

  infoModalClose?.addEventListener('click', () => {
    if (infoModal) infoModal.hidden = true;
  });

  bagBtn?.addEventListener('click', () => {
    const st = game.gameState.state;
    let totalSpent = 0;
    const rows = [];
    for (const id of st.inventory) {
      const item = ITEM_BY_ID.get(id);
      if (!item) continue;
      if (item.price) totalSpent += item.price;
      const eq = item.slot && st.equipped[item.slot] === item.id;
      rows.push(
        `<div class="shop-row"><div class="shop-meta"><strong>${item.name}${eq ? ' ★' : ''}</strong><span>${item.slot ? `Category: ${item.slot}` : 'Souvenir'} · ${item.price ? `${item.price} coins` : 'Starter'}</span></div></div>`
      );
    }
    openInfoModal(
      'Shopping Bag & Inventory',
      `<div class="pause-progress"><strong>Total Coins Spent:</strong> ${totalSpent} 🪙</div>${rows.join('')}`
    );
  });

  const extractYouTubeId = (url) => {
    const m = url.match(/(?:v=|youtu\.be\/|embed\/)([A-Za-z0-9_-]{11})/);
    return m ? m[1] : null;
  };
  tvLoadBtn?.addEventListener('click', () => {
    const raw = (tvUrlInput?.value || '').trim();
    const id = extractYouTubeId(raw);
    if (id && tvIframe && tvFallbackLink) {
      tvIframe.src = `https://www.youtube.com/embed/${id}`;
      tvFallbackLink.href = `https://www.youtube.com/watch?v=${id}`;
    } else {
      showToast('Paste a valid YouTube link, or use "Open on YouTube".');
    }
  });
  tvCloseBtn?.addEventListener('click', () => {
    if (tvModal) tvModal.hidden = true;
    if (tvIframe) tvIframe.src = '';
  });

  menuPlayBtn?.addEventListener('click', () => {
    game.startNewGame();
    if (mainMenu) mainMenu.hidden = true;
  });

  menuContinueBtn?.addEventListener('click', () => {
    game.continueSavedGame();
    if (mainMenu) mainMenu.hidden = true;
  });

  menuSettingsBtn?.addEventListener('click', openSettingsModal);
  pauseSettingsBtn?.addEventListener('click', openSettingsModal);

  menuHowToBtn?.addEventListener('click', () => {
    openInfoModal(
      'How to Play',
      `
      <p><strong>WASD / Virtual Joystick:</strong> Walk or skate across Regent Street, Covent Garden Market, and the Ice Rink.</p>
      <p><strong>Drag Mouse / Touch:</strong> Orbit camera around your explorer.</p>
      <p><strong>E:</strong> Collect 20 hidden Presents, shop at Covent Garden stalls, or ride the Festive Sleigh.</p>
      <p><strong>Space / F:</strong> Throw snowballs at friendly shoppers and scoop fresh snow.</p>
      <p><strong>Goal:</strong> Find all 20 Presents to unlock the New Year Thames Celebration &amp; Fireworks!</p>
      `
    );
  });

  menuCreditsBtn?.addEventListener('click', () => {
    openInfoModal(
      'Credits',
      `
      <p><strong>Winter Wonderland: A Christmas in London Adventure</strong></p>
      <p>Built with Three.js, Vite, and Web Audio API.</p>
      <p>Featuring Regent Street, Covent Garden Market, Somerset Ice Rink &amp; Thames New Year Celebration.</p>
      `
    );
  });

  const renderStallCard = (stall) => {
    if (!stall || !stallCardEl) return;
    openStall = stall;
    if (stallCategoryEl) stallCategoryEl.textContent = stall.category || 'Christmas Market';
    if (stallTitleEl) stallTitleEl.textContent = stall.title;
    if (stallTaglineEl) stallTaglineEl.textContent = stall.tagline;

    if (stallShopListEl) {
      stallShopListEl.innerHTML = '';
      const products = getStallProducts(stall.id);
      const { inventory, equipped, coins } = game.gameState.state;

      for (const product of products) {
        const owned = inventory.has(product.id);
        const isEquipped = product.slot && equipped[product.slot] === product.id;

        const row = document.createElement('div');
        row.className = 'shop-row';

        const meta = document.createElement('div');
        meta.className = 'shop-meta';
        const name = document.createElement('strong');
        name.textContent = product.name;
        const sub = document.createElement('span');
        sub.textContent = product.slot ? `Wearable ${product.slot}` : product.desc || 'Festive keepsake';
        meta.append(name, sub);

        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'shop-btn';
        if (isEquipped) {
          btn.textContent = 'Equipped';
          btn.disabled = true;
          btn.classList.add('is-equipped');
        } else if (owned && product.slot) {
          btn.textContent = 'Equip';
        } else if (owned) {
          btn.textContent = 'Owned';
          btn.disabled = true;
          btn.classList.add('is-equipped');
        } else {
          btn.textContent = `${product.price} 🪙`;
          if (coins < product.price) btn.classList.add('is-poor');
        }

        btn.addEventListener('click', () => {
          const result = game.buyOrEquipItem(product);
          showToast(result.message);
          renderStallCard(stall);
        });

        row.append(meta, btn);
        stallShopListEl.appendChild(row);
      }
    }

    stallCardEl.hidden = false;
    if (promptEl) promptEl.hidden = true;
  };

  const closeStallCard = () => {
    openStall = null;
    if (stallCardEl) stallCardEl.hidden = true;
    if (promptEl && activePrompt) promptEl.hidden = false;
  };

  const renderPauseMenu = (st) => {
    if (!pauseMenu) return;
    const menuVisible = mainMenu && !mainMenu.hidden;
    pauseMenu.hidden = !st.paused || menuVisible;
    if (pauseMenu.hidden) return;

    if (pauseProgressEl) {
      pauseProgressEl.innerHTML = `
        <div><strong>Presents Found:</strong> ${st.presentsFound} / ${st.totalPresents}</div>
        <div><strong>Coins:</strong> ${st.coins}</div>
        <div><strong>Snowball Challenge:</strong> ${st.snowballHits} / ${st.snowballChallengeGoal}${st.snowballChallengeDone ? ' ✓' : ''}</div>
      `;
    }

    if (inventoryListEl) {
      inventoryListEl.innerHTML = '';
      for (const id of st.inventory) {
        const item = ITEM_BY_ID.get(id);
        if (!item) continue;
        const chip = document.createElement('button');
        chip.type = 'button';
        chip.className = 'inv-chip';
        const equipped = item.slot && st.equipped[item.slot] === item.id;
        if (equipped) chip.classList.add('is-active');
        chip.textContent = item.slot ? `${item.name}${equipped ? ' ★' : ''}` : item.name;
        if (item.slot) {
          chip.addEventListener('click', () => {
            game.equipItem(item.id);
            showToast(`Equipped ${item.name}!`);
          });
        } else {
          chip.disabled = true;
        }
        inventoryListEl.appendChild(chip);
      }
    }
  };

  game.gameState.subscribe((st) => {
    if (districtEl) districtEl.textContent = st.activity;
    if (statPresentsEl) statPresentsEl.textContent = `${st.presentsFound}/${st.totalPresents}`;
    if (statCoinsEl) statCoinsEl.textContent = `${st.coins}`;
    if (statSnowballsEl) statSnowballsEl.textContent = `${st.snowballs}`;
    if (statHitsEl) statHitsEl.textContent = `${st.snowballHits}`;
    if (bagCountEl) bagCountEl.textContent = `${st.inventory.size}`;
    renderPauseMenu(st);
  });

  // Lightweight 10Hz Mini-Map renderer
  if (minimapCtx) {
    window.setInterval(() => {
      const ctx = minimapCtx;
      ctx.clearRect(0, 0, 128, 128);
      const mapX = (x) => ((x + 56) / 106) * 128;
      const mapZ = (z) => ((z + 55) / 170) * 128;

      // Regent Street
      ctx.fillStyle = 'rgba(180, 200, 235, 0.35)';
      ctx.fillRect(mapX(-7), mapZ(-52), 16, 72);
      // Covent Garden
      ctx.fillStyle = 'rgba(245, 202, 100, 0.32)';
      ctx.fillRect(mapX(13), mapZ(-24), 38, 28);
      // Ice Rink
      ctx.fillStyle = 'rgba(140, 215, 255, 0.45)';
      ctx.fillRect(mapX(-11), mapZ(39), 26, 14);
      // Pub
      ctx.fillStyle = 'rgba(205, 80, 80, 0.55)';
      ctx.fillRect(mapX(-28), mapZ(36), 10, 10);
      // Thames
      ctx.fillStyle = 'rgba(50, 110, 200, 0.5)';
      ctx.fillRect(0, mapZ(76), 128, 36);

      // Player dot
      const px = mapX(game.player.position.x);
      const pz = mapZ(game.player.position.z);
      ctx.fillStyle = '#ffe885';
      ctx.beginPath();
      ctx.arc(px, pz, 4, 0, Math.PI * 2);
      ctx.fill();
    }, 100);
  }

  game.onPromptChange = (prompt) => {
    activePrompt = prompt;
    if (openStall && (!prompt || prompt.type !== 'stall' || prompt.target.id !== openStall.id)) {
      closeStallCard();
    }
    if (!promptEl || !promptTextEl) return;
    if (!prompt || openStall || game.gameState.state.paused) {
      promptEl.hidden = true;
      return;
    }
    promptTextEl.textContent = prompt.label;
    promptEl.hidden = false;
  };

  const triggerInteract = () => {
    if (openStall) {
      closeStallCard();
      return;
    }
    const res = game.interact();
    if (!res) return;
    if (res.type === 'stall') renderStallCard(res.stall);
    else if (res.type === 'pub-tv') {
      if (tvModal) tvModal.hidden = false;
    } else if (res.type === 'pub-bartender') {
      const rows = PUB_DRINKS.map(
        (d) =>
          `<div class="shop-row"><div class="shop-meta"><strong>${d.name}</strong><span>${d.desc}</span></div><button class="shop-btn drink-order-btn" data-id="${d.id}" data-price="${d.price}" data-name="${d.name}" type="button">${d.price} 🪙</button></div>`
      ).join('');
      openInfoModal('The Crown Pub · Wine & Drinks', rows);
      document.querySelectorAll('.drink-order-btn').forEach((btn) => {
        btn.addEventListener('click', () => {
          const price = Number(btn.dataset.price);
          const name = btn.dataset.name;
          if (game.gameState.spendCoins(price)) {
            if (game.gameState.state.settings.sfx) game.audio.playSfx('purchase');
            showToast(`Cheers! Ordered ${name} (-${price} coins)`);
          } else {
            showToast(`Need ${price} coins for ${name}.`);
          }
        });
      });
    } else if (res.type === 'toast') showToast(res.message);
  };

  const handleKeyDown = (event) => {
    if (event.repeat) return;
    if (mainMenu && !mainMenu.hidden) return;

    if (event.code === 'KeyP') {
      closeStallCard();
      game.togglePause();
      return;
    }

    if (event.code === 'Escape') {
      if (infoModal && !infoModal.hidden) infoModal.hidden = true;
      else if (openStall) closeStallCard();
      else game.togglePause();
      return;
    }

    if (game.gameState.state.paused) return;

    if (event.code === 'KeyE') triggerInteract();
    else if (event.code === 'Space') {
      const res = game.throwSnowball();
      if (res?.message) showToast(res.message);
    } else if (event.code === 'KeyF') {
      const res = game.scoopSnow();
      if (res?.message) showToast(res.message);
    } else if (event.code === 'KeyJ') {
      game.player.jump();
    }
  };

  window.addEventListener('keydown', handleKeyDown);
  stallCloseBtn?.addEventListener('click', closeStallCard);
  pauseBtn?.addEventListener('click', () => {
    closeStallCard();
    game.togglePause();
  });
  resumeBtn?.addEventListener('click', () => game.togglePause());
  restartBtn?.addEventListener('click', () => {
    game.startNewGame();
    showToast('Started a fresh Winter Wonderland adventure!');
  });

  for (const btn of [audioBtn, pauseAudioBtn]) {
    btn?.addEventListener('click', async () => {
      const playing = await game.toggleAudio();
      syncAudioButtons(playing);
    });
  }

  // Mouse & Touch Camera Orbit on Canvas
  let draggingCam = false;
  let lastCamX = 0;
  let lastCamY = 0;
  canvas.addEventListener('pointerdown', (e) => {
    draggingCam = true;
    lastCamX = e.clientX;
    lastCamY = e.clientY;
  });
  window.addEventListener('pointermove', (e) => {
    if (!draggingCam) return;
    game.followCamera.orbitBy(e.clientX - lastCamX, e.clientY - lastCamY);
    lastCamX = e.clientX;
    lastCamY = e.clientY;
  });
  window.addEventListener('pointerup', () => {
    draggingCam = false;
  });

  // Mobile Touch Controls (shown on touch devices or narrow screens)
  const isTouch = 'ontouchstart' in window || navigator.maxTouchPoints > 0;
  if (isTouch && mobileControls) {
    mobileControls.hidden = false;
  }
  if (joystickZone && joystickKnob) {
    let joyId = null;
    const updateJoy = (clientX, clientY) => {
      const rect = joystickZone.getBoundingClientRect();
      const cx = rect.left + rect.width / 2;
      const cy = rect.top + rect.height / 2;
      const maxR = rect.width * 0.38;
      let dx = clientX - cx;
      let dy = clientY - cy;
      const dist = Math.hypot(dx, dy);
      if (dist > maxR) {
        dx = (dx / dist) * maxR;
        dy = (dy / dist) * maxR;
      }
      joystickKnob.style.transform = `translate(calc(-50% + ${dx}px), calc(-50% + ${dy}px))`;
      game.input.setVirtualMove(dx / maxR, dy / maxR);
    };
    joystickZone.addEventListener('pointerdown', (e) => {
      joyId = e.pointerId;
      updateJoy(e.clientX, e.clientY);
    });
    window.addEventListener('pointermove', (e) => {
      if (e.pointerId === joyId) updateJoy(e.clientX, e.clientY);
    });
    window.addEventListener('pointerup', (e) => {
      if (e.pointerId === joyId) {
        joyId = null;
        joystickKnob.style.transform = 'translate(-50%, -50%)';
        game.input.setVirtualMove(0, 0);
      }
    });
  }
  mobInteract?.addEventListener('click', triggerInteract);
  mobThrow?.addEventListener('click', () => {
    const res = game.throwSnowball();
    if (res?.message) showToast(res.message);
  });
  mobScoop?.addEventListener('click', () => {
    const res = game.scoopSnow();
    if (res?.message) showToast(res.message);
  });
  mobJump?.addEventListener('click', () => game.player.jump());

  if (import.meta.hot) {
    import.meta.hot.dispose(() => {
      window.removeEventListener('keydown', handleKeyDown);
      game.dispose();
    });
  }
} catch (error) {
  console.error('Failed to initialize Winter Wonderland:', error);
  if (fallback) fallback.hidden = false;
}
