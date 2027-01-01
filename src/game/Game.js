import * as THREE from 'three';
import { createNightSky } from './sky.js';
import { createLighting } from './lighting.js';
import { createCityEnvironmentMap } from './environment.js';
import { createLondonCity } from './city.js';
import { createRegentStreetLights } from './christmasLights.js';
import { createLondonLandmarks } from './landmarks.js';
import { createChristmasMarket } from './market.js';
import { createMarketAtmosphere } from './atmosphere.js';
import { createCityNPCs } from './npcs.js';
import { createSnowfall } from './snow.js';
import { createPlayer } from './player.js';
import { createFollowCamera } from './camera.js';
import { createInput } from './input.js';
import { createHolidayAudio } from './audio.js';
import { createPresentHunt } from './presents.js';
import { createSnowballSystem } from './snowballs.js';
import { createIceSkatingRink } from './iceRink.js';
import { createFestiveSleigh } from './sleigh.js';
import { createNewYearDistrict } from './newYearDistrict.js';
import { createParadeAndBuskers } from './parade.js';
import { createBritishPub } from './pub.js';
import { createGameState } from './gameState.js';
import { ITEM_BY_ID } from './shop.js';

/**
 * Core game orchestrator preserving Regent Street, Covent Garden, lighting,
 * controls, and camera while coordinating all open-world holiday activities:
 * Present Hunt, Snowball Fight, Ice Skating Rink, Christmas Shopping,
 * Sleigh Ride, Inventory, HUD, and Pause Menu.
 */
export class Game {
  constructor(canvas) {
    this.canvas = canvas;
    this.rafId = null;
    this.lastTime = performance.now();
    this.elapsedTime = 0;
    this._tempSeat = new THREE.Vector3();
    this._tempExit = new THREE.Vector3();
    this._lastPromptKey = '';

    // Renderer
    this.renderer = new THREE.WebGLRenderer({
      canvas,
      antialias: true,
      powerPreference: 'high-performance',
    });
    const pixelRatio = Math.min(window.devicePixelRatio || 1, 2);
    this.renderer.setPixelRatio(pixelRatio);
    this.renderer.setSize(window.innerWidth, window.innerHeight);
    this.renderer.shadowMap.enabled = true;
    this.renderer.shadowMap.type = THREE.PCFShadowMap;
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.18;
    this.renderer.outputColorSpace = THREE.SRGBColorSpace;

    // Scene + night-city environment map
    this.scene = new THREE.Scene();
    this.scene.background = new THREE.Color('#0c1a36');
    this.envMap = createCityEnvironmentMap(this.renderer);
    this.scene.environment = this.envMap;

    // Core systems
    this.followCamera = createFollowCamera(window.innerWidth / window.innerHeight);
    this.input = createInput();
    this.audio = createHolidayAudio();
    this.sky = createNightSky();
    this.sky.setPixelRatio(pixelRatio);
    this.scene.add(this.sky.group);

    this.lighting = createLighting(this.scene);

    // Preserved City & Market
    this.city = createLondonCity();
    this.scene.add(this.city.group);

    this.regentLights = createRegentStreetLights();
    this.scene.add(this.regentLights.group);

    this.landmarks = createLondonLandmarks();
    this.scene.add(this.landmarks.group);

    this.market = createChristmasMarket();
    this.scene.add(this.market.group);

    this.atmosphere = createMarketAtmosphere();
    this.scene.add(this.atmosphere.group);

    this.npcs = createCityNPCs();
    this.scene.add(this.npcs.group);

    this.snowfall = createSnowfall();
    this.scene.add(this.snowfall.points);

    // New Open-World Activities
    this.iceRink = createIceSkatingRink();
    this.scene.add(this.iceRink.group);

    this.presents = createPresentHunt();
    this.scene.add(this.presents.group);

    this.snowballs = createSnowballSystem();
    this.scene.add(this.snowballs.group);

    this.sleigh = createFestiveSleigh();
    this.scene.add(this.sleigh.group);

    this.newYearDistrict = createNewYearDistrict();
    this.scene.add(this.newYearDistrict.group);

    this.parade = createParadeAndBuskers();
    this.scene.add(this.parade.group);

    this.pub = createBritishPub();
    this.scene.add(this.pub.group);

    // Central gameplay state
    this.gameState = createGameState(this.presents.total);

    // Combined static colliders (city + landmarks + market + ice rink boards)
    this.colliders = {
      boxes: [
        ...this.city.boxColliders,
        ...this.landmarks.boxColliders,
        ...this.market.boxColliders,
        ...this.iceRink.boxColliders,
        ...this.pub.boxColliders,
      ],
      circles: [
        ...this.landmarks.circleColliders,
        ...this.market.circleColliders,
        ...this.iceRink.circleColliders,
      ],
    };

    // Player
    this.player = createPlayer();
    this.scene.add(this.player.group);

    // Initial alignment
    this.followCamera.snapTo(this.player);
    this.sky.update(0, this.followCamera.camera.position);
    this.lighting.followTarget(this.player.position);

    this.handleResize = this.handleResize.bind(this);
    window.addEventListener('resize', this.handleResize);

    this.loop = this.loop.bind(this);
    this.rafId = requestAnimationFrame(this.loop);
  }

  getActivityLabel() {
    if (this.pub.isInsideBounds(this.player.position)) return 'The Crown Pub';
    if (this.gameState.state.inSleigh) return 'Sleigh Ride';
    if (this.gameState.state.isSkating) return 'Ice Skating Rink';
    if (this.player.position.z > 57.5) return 'Thames New Year Celebration';
    if (this.player.position.x > 13.5) return 'Covent Garden Market';
    if (this.player.position.z > 35) return 'Ice Skating Plaza';
    return 'Regent Street, W1';
  }

  startNewGame() {
    this.gameState.resetAll();
    this.presents.reset();
    this.player.resetPosition();
    this.applyEquippedOutfit();
    this.newYearDistrict.setUnlocked(false);
    this.followCamera.resetOrbit();
    this.followCamera.snapTo(this.player);
  }

  continueSavedGame() {
    const ok = this.gameState.loadFromStorage();
    if (!ok) {
      this.startNewGame();
      return false;
    }
    this.presents.restoreCollected(this.gameState.state.collectedPresentIds);
    this.applyEquippedOutfit();
    this.newYearDistrict.setUnlocked(this.gameState.state.newYearUnlocked);
    this.applyQuality(this.gameState.state.settings.quality);
    this.gameState.setPaused(false);
    return true;
  }

  applyQuality(level) {
    this.gameState.updateSetting('quality', level);
    const maxDpr = level === 'low' ? 1 : level === 'medium' ? 1.35 : 2;
    const pr = Math.min(window.devicePixelRatio || 1, maxDpr);
    this.renderer.setPixelRatio(pr);
    this.sky.setPixelRatio(pr);
    this.renderer.shadowMap.enabled = level !== 'low';
  }

  getCurrentContextPrompt() {
    if (this.pub.isInsideBounds(this.player.position)) {
      return this.pub.getPrompt(this.player.position, true);
    }
    if (this.gameState.state.inSleigh) {
      return { type: 'sleigh-exit', label: 'to exit Sleigh' };
    }
    const nearbyPresent = this.presents.getNearbyPresent(this.player.position);
    if (nearbyPresent) {
      return { type: 'present', target: nearbyPresent, label: 'to collect Present (+10 coins)' };
    }
    if (this.sleigh.isNearPlayer(this.player.position)) {
      return { type: 'sleigh-enter', label: 'to ride Festive Sleigh' };
    }
    const pubPrompt = this.pub.getPrompt(this.player.position, false);
    if (pubPrompt) return pubPrompt;
    if (this.newYearDistrict.isNearFireworks(this.player.position)) {
      return { type: 'fireworks', label: 'to launch Fireworks' };
    }
    const nearbyStall = this.market.getNearbyStall(this.player.position);
    if (nearbyStall) {
      return { type: 'stall', target: nearbyStall, label: `to shop · ${nearbyStall.title}` };
    }
    return null;
  }

  interact() {
    if (this.gameState.state.paused) return null;
    const ctx = this.getCurrentContextPrompt();
    if (!ctx) return null;

    if (ctx.type === 'sleigh-exit') {
      this.gameState.setSleigh(false);
      this.sleigh.getExitWorldPos(this._tempExit);
      this.player.group.position.copy(this._tempExit);
      this.audio.playSfx('sleigh');
      return { type: 'toast', message: 'Stepped out of the sleigh.' };
    }

    if (ctx.type === 'present') {
      if (this.presents.collect(ctx.target)) {
        const allFoundBonus = this.gameState.collectPresent(ctx.target.id);
        if (this.gameState.state.settings.sfx) this.audio.playSfx('present');
        if (allFoundBonus) {
          this.newYearDistrict.setUnlocked(true);
        }
        return {
          type: 'toast',
          message: allFoundBonus
            ? 'All 20 Presents Found! New Year Thames Celebration Unlocked!'
            : `Present Found (${this.gameState.state.presentsFound}/${this.presents.total}) · +10 Coins`,
        };
      }
      return null;
    }

    if (ctx.type === 'sleigh-enter') {
      this.gameState.setSleigh(true);
      this.audio.playSfx('sleigh');
      return { type: 'toast', message: 'Boarded the Festive Sleigh! WASD to glide.' };
    }

    if (ctx.type === 'fireworks') {
      this.newYearDistrict.launchFireworkShow(5, this.audio);
      return { type: 'toast', message: 'Happy New Year! Grand Fireworks Show Launched!' };
    }

    if (ctx.type === 'pub-enter') {
      const sp = this.pub.getInteriorSpawn();
      this.player.group.position.set(sp.x, sp.y, sp.z);
      this.followCamera.snapTo(this.player);
      return { type: 'toast', message: 'Welcome to The Crown Pub!' };
    }

    if (ctx.type === 'pub-exit') {
      const sp = this.pub.getExteriorSpawn();
      this.player.group.position.set(sp.x, sp.y, sp.z);
      this.followCamera.snapTo(this.player);
      return { type: 'toast', message: 'Stepped outside The Crown Pub.' };
    }

    if (ctx.type === 'pub-bartender') {
      return { type: 'pub-bartender' };
    }

    if (ctx.type === 'pub-tv') {
      return { type: 'pub-tv' };
    }

    if (ctx.type === 'stall') {
      return { type: 'stall', stall: ctx.target };
    }

    return null;
  }

  throwSnowball() {
    if (this.gameState.state.paused || this.gameState.state.inSleigh) return null;
    if (!this.gameState.useSnowball()) {
      return { type: 'toast', message: 'Out of snowballs! Press F to scoop more snow.' };
    }
    this.snowballs.throwFrom(this.player.position, this.player.group.rotation.y);
    this.audio.playSfx('throw');
    return null;
  }

  scoopSnow() {
    if (this.gameState.state.paused || this.gameState.state.inSleigh) return null;
    const added = this.gameState.scoopSnowballs(3);
    if (added > 0) {
      this.snowballs.spawnScoopPuff(this.player.position);
      this.audio.playSfx('scoop');
      return { type: 'toast', message: `Scooped +${added} snowballs! Press Space to throw.` };
    }
    return { type: 'toast', message: 'Snowball pouch is full (6/6)!' };
  }

  buyOrEquipItem(item) {
    const { inventory } = this.gameState.state;
    if (inventory.has(item.id)) {
      if (item.slot) {
        this.gameState.equip(item.slot, item.id);
        this.applyEquippedOutfit();
        return { ok: true, message: `Equipped ${item.name}!` };
      }
      return { ok: true, message: `You already own ${item.name}.` };
    }

    if (!this.gameState.spendCoins(item.price)) {
      return { ok: false, message: `Need ${item.price} coins for ${item.name}.` };
    }

    this.gameState.addItem(item.id);
    if (item.slot) {
      this.gameState.equip(item.slot, item.id);
      this.applyEquippedOutfit();
    }
    this.audio.playSfx('purchase');
    return {
      ok: true,
      message: item.slot
        ? `Bought & equipped ${item.name}!`
        : `Purchased ${item.name}!`,
    };
  }

  equipItem(itemId) {
    const item = ITEM_BY_ID.get(itemId);
    if (!item || !item.slot) return false;
    const ok = this.gameState.equip(item.slot, itemId);
    if (ok) {
      this.applyEquippedOutfit();
      this.audio.playSfx('purchase');
    }
    return ok;
  }

  applyEquippedOutfit() {
    const eq = this.gameState.state.equipped;
    const coat = ITEM_BY_ID.get(eq.coat);
    const hat = ITEM_BY_ID.get(eq.hat);
    const scarf = ITEM_BY_ID.get(eq.scarf);
    this.player.applyOutfit({
      coatColor: coat?.coatColor,
      trimColor: coat?.trimColor,
      hatColor: hat?.hatColor,
      scarfColor: scarf?.scarfColor,
    });
  }

  togglePause() {
    const next = !this.gameState.state.paused;
    this.gameState.setPaused(next);
    return next;
  }

  toggleAudio() {
    return this.audio.toggle();
  }

  handleResize() {
    const width = window.innerWidth;
    const height = Math.max(1, window.innerHeight);
    const pixelRatio = Math.min(window.devicePixelRatio || 1, 2);

    this.followCamera.resize(width, height);
    this.renderer.setPixelRatio(pixelRatio);
    this.renderer.setSize(width, height);
    this.sky.setPixelRatio(pixelRatio);
  }

  loop(now) {
    this.rafId = requestAnimationFrame(this.loop);

    const rawDt = Math.min((now - this.lastTime) / 1000, 0.05);
    this.lastTime = now;
    const dt = this.gameState.state.paused ? 0 : rawDt;
    this.elapsedTime += dt;

    if (!this.gameState.state.paused) {
      const riding = this.gameState.state.inSleigh;

      // Update sleigh + player
      this.sleigh.update(dt, this.input, this.colliders, riding);
      if (riding) {
        this.sleigh.getRiderSeatWorldPos(this._tempSeat);
        this.player.group.position.copy(this._tempSeat);
        this.player.group.rotation.y = this.sleigh.getHeading();
        this.player.update(dt, this.input, this.colliders, this.elapsedTime, { inSleigh: true });
        this.gameState.setSkating(false);
      } else {
        const onIce = this.player.update(dt, this.input, this.colliders, this.elapsedTime, {
          inSleigh: false,
          newYearUnlocked: this.gameState.state.newYearUnlocked,
          onIceCallback: (pos, ratio) => this.iceRink.spawnSkateSpray(pos, ratio),
        });
        this.gameState.setSkating(onIce);
      }

      // Update world & activities
      this.followCamera.update(dt, riding ? this.sleigh : this.player);
      this.lighting.followTarget(this.player.position);
      this.sky.update(this.elapsedTime, this.followCamera.camera.position);
      this.city.update(this.elapsedTime);
      this.regentLights.update(this.elapsedTime);
      this.market.update(this.elapsedTime);
      this.atmosphere.update(dt, this.elapsedTime);
      this.npcs.update(this.elapsedTime, dt);
      this.iceRink.update(dt, this.elapsedTime);
      this.newYearDistrict.update(dt, this.audio);
      this.parade.update(dt, this.elapsedTime);
      this.pub.update(this.elapsedTime);
      this.presents.update(dt, this.elapsedTime);
      this.snowballs.update(
        dt,
        this.elapsedTime,
        this.npcs,
        this.colliders.boxes,
        () => {
          const challengeDone = this.gameState.recordSnowballHit();
          this.audio.playSfx('hit');
          if (this.onToast) {
            this.onToast(
              challengeDone
                ? 'Snowball Challenge Complete! +25 Bonus Coins!'
                : `Playful Snowball Hit! Score ${this.gameState.state.snowballHits} · +5 Coins`
            );
          }
        }
      );
      this.snowfall.update(dt, this.elapsedTime, this.player.position);

      // Emit live activity & context prompt updates
      this.gameState.setActivity(this.getActivityLabel());
      if (this.onPromptChange) {
        const prompt = this.getCurrentContextPrompt();
        const key = prompt ? `${prompt.type}:${prompt.target?.id ?? ''}` : '';
        if (key !== this._lastPromptKey) {
          this._lastPromptKey = key;
          this.onPromptChange(prompt);
        }
      }
    }

    this.renderer.render(this.scene, this.followCamera.camera);
  }

  dispose() {
    if (this.rafId !== null) cancelAnimationFrame(this.rafId);
    window.removeEventListener('resize', this.handleResize);
    this.input.dispose();
    this.audio.dispose();
    if (this.envMap) this.envMap.dispose();
    this.renderer.dispose();
  }
}
