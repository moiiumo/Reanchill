// ==================== REANCHILL PROTECTED YOUTUBE PLAYER ====================
// ครอบ YouTube IFrame Player API ด้วยแผ่นเกราะกันคลิกออกไป YouTube + ปิดแถบควบคุมเดิม +
// ม่านปิดหน้าจอตอนยังไม่เล่น/หยุด/จบคลิป (กันปุ่ม Share / โลโก้ YouTube / คลิปแนะนำ) +
// แถบปุ่มควบคุมของเรียนชิว ติวเพลินเอง (เล่น/หยุด, กรอเวลา, +/-10 วิ, ปรับสปีด, เสียง, เต็มจอ, ลายน้ำ)

const ReanchillYTPlayer = (() => {
  const instances = new Map();
  let apiLoadPromise = null;

  function ensureYouTubeApi() {
    if (window.YT && typeof window.YT.Player === 'function') {
      return Promise.resolve(window.YT);
    }
    if (apiLoadPromise) return apiLoadPromise;

    apiLoadPromise = new Promise((resolve, reject) => {
      const prevReady = window.onYouTubeIframeAPIReady;
      window.onYouTubeIframeAPIReady = () => {
        if (typeof prevReady === 'function') {
          try { prevReady(); } catch (_) {}
        }
        resolve(window.YT);
      };

      if (!document.querySelector('script[src*="youtube.com/iframe_api"]')) {
        const tag = document.createElement('script');
        tag.src = 'https://www.youtube.com/iframe_api';
        tag.async = true;
        tag.onerror = () => {
          apiLoadPromise = null;
          reject(new Error('โหลด YouTube Player API ไม่สำเร็จ (กรุณาตรวจสอบการเชื่อมต่ออินเทอร์เน็ต)'));
        };
        document.head.appendChild(tag);
      }

      // Safety poll in case onYouTubeIframeAPIReady fired earlier
      let tries = 0;
      const poll = setInterval(() => {
        tries++;
        if (window.YT && typeof window.YT.Player === 'function') {
          clearInterval(poll);
          resolve(window.YT);
        } else if (tries > 100) {
          clearInterval(poll);
          apiLoadPromise = null;
          reject(new Error('เชื่อมต่อตัวเล่นวิดีโอหมดเวลา'));
        }
      }, 150);
    });
    return apiLoadPromise;
  }

  function formatTime(sec) {
    sec = Math.max(0, Math.floor(Number(sec || 0)));
    const h = Math.floor(sec / 3600);
    const m = Math.floor((sec % 3600) / 60);
    const s = sec % 60;
    if (h > 0) return `${h}:${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
    return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
  }

  function destroy(containerOrId) {
    const id = typeof containerOrId === 'string' ? containerOrId : (containerOrId && containerOrId.id);
    if (!id) return;
    const inst = instances.get(id);
    if (!inst) return;
    if (inst.timer) clearInterval(inst.timer);
    if (inst.player && typeof inst.player.destroy === 'function') {
      try { inst.player.destroy(); } catch (_) {}
    }
    instances.delete(id);
  }

  function destroyAllIn(parentEl) {
    if (!parentEl) return;
    instances.forEach((inst, id) => {
      const node = document.getElementById(id);
      if (!node || parentEl.contains(node)) {
        destroy(id);
      }
    });
  }

  /**
   * Mount a Protected YouTube Player inside containerEl
   * @param {HTMLElement} containerEl
   * @param {{
   *   videoId: string,
   *   title?: string,
   *   subtitle?: string,
   *   watermark?: string,
   *   startSec?: number,
   *   autoplay?: boolean,
   *   compact?: boolean,
   *   onTimeUpdate?: (sec: number, dur: number) => void,
   *   onEnded?: () => void,
   *   onBlockedCheck?: () => boolean
   * }} opts
   */
  function mount(containerEl, opts = {}) {
    if (!containerEl || !opts.videoId) return;
    if (!containerEl.id) {
      containerEl.id = 'rcYtHost_' + Math.random().toString(36).slice(2, 9);
    }
    const hostId = containerEl.id;
    destroy(hostId);

    const uid = 'rcyt_' + Math.random().toString(36).slice(2, 9);
    const title = opts.title || 'บทเรียนวิดีโอ เรียนชิว ติวเพลิน';
    const subtitle = opts.subtitle || 'กดปุ่มเล่นเพื่อรับชมบทเรียน (ระบบป้องกันการออกนอกหน้าเรียน)';
    const watermark = opts.watermark || '';
    const startSec = Math.max(0, Math.floor(Number(opts.startSec || 0)));
    const compact = Boolean(opts.compact);

    containerEl.innerHTML = `
      <div class="rc-yt-shell ${compact ? 'compact' : ''}" id="${uid}_shell" oncontextmenu="return false;">
        <div class="rc-yt-viewport" id="${uid}_viewport">
          <div class="rc-yt-iframe-wrap" id="${uid}_mount"></div>

          <!-- Transparent Interaction Shield: intercepts ALL clicks/right-clicks so user can NEVER click into YouTube -->
          <div class="rc-yt-shield" id="${uid}_shield" title="คลิกเพื่อเล่น / หยุดชั่วคราว"></div>

          <!-- Corner mask covering faint bottom-right YouTube watermark during playback -->
          <div class="rc-yt-corner-mask">เรียนชิว ติวเพลิน</div>

          <!-- Dynamic Student Watermark -->
          ${watermark ? `<div class="rc-yt-wm">${escHtml(watermark)}</div>` : ''}

          <!-- Branded Curtain Overlay (covers YouTube title/share/related videos when unstarted, paused, or ended) -->
          <div class="rc-yt-curtain visible" id="${uid}_curtain">
            <div class="rc-yt-curtain-badge">REANCHILL PROTECTED PLAYER</div>
            <button type="button" class="rc-yt-big-play" id="${uid}_bigPlay" aria-label="เล่นวิดีโอ">
              <span class="rc-yt-play-tri"></span>
            </button>
            <div class="rc-yt-curtain-title" id="${uid}_curtainTitle">${escHtml(title)}</div>
            <div class="rc-yt-curtain-sub" id="${uid}_curtainSub">${escHtml(startSec > 0 ? `พร้อมเล่นต่อจากนาที ${formatTime(startSec)} • กดเพื่อเริ่มเรียน` : subtitle)}</div>
          </div>
        </div>

        <!-- Custom Reanchill Controls Bar (Zero YouTube Links / Share / Copy URL) -->
        <div class="rc-yt-controls" id="${uid}_controls">
          <div class="rc-yt-scrub-row">
            <span class="rc-yt-time" id="${uid}_curTime">${formatTime(startSec)}</span>
            <input type="range" class="rc-yt-scrub" id="${uid}_scrub" min="0" max="100" step="1" value="0" />
            <span class="rc-yt-time" id="${uid}_durTime">--:--</span>
          </div>
          <div class="rc-yt-btn-row">
            <div class="rc-yt-btn-group">
              <button type="button" class="rc-yt-btn primary" id="${uid}_playBtn">▶ เล่น</button>
              <button type="button" class="rc-yt-btn" id="${uid}_back10">-10 วิ</button>
              <button type="button" class="rc-yt-btn" id="${uid}_fwd10">+10 วิ</button>
            </div>
            <div class="rc-yt-btn-group">
              <select class="rc-yt-rate" id="${uid}_rate" title="ความเร็วการเล่น">
                <option value="0.75">0.75x</option>
                <option value="1" selected>1x</option>
                <option value="1.25">1.25x</option>
                <option value="1.5">1.5x</option>
                <option value="2">2x</option>
              </select>
              <button type="button" class="rc-yt-btn" id="${uid}_muteBtn" title="เปิด/ปิดเสียง">🔊</button>
              <input type="range" class="rc-yt-vol" id="${uid}_vol" min="0" max="100" value="100" title="ระดับเสียง" />
              <button type="button" class="rc-yt-btn" id="${uid}_fsBtn" title="เต็มหน้าจอ">⛶ เต็มจอ</button>
            </div>
          </div>
        </div>
      </div>
    `;

    const shell = document.getElementById(`${uid}_shell`);
    const shield = document.getElementById(`${uid}_shield`);
    const curtain = document.getElementById(`${uid}_curtain`);
    const bigPlay = document.getElementById(`${uid}_bigPlay`);
    const curtainSub = document.getElementById(`${uid}_curtainSub`);
    const playBtn = document.getElementById(`${uid}_playBtn`);
    const back10 = document.getElementById(`${uid}_back10`);
    const fwd10 = document.getElementById(`${uid}_fwd10`);
    const scrub = document.getElementById(`${uid}_scrub`);
    const curTimeEl = document.getElementById(`${uid}_curTime`);
    const durTimeEl = document.getElementById(`${uid}_durTime`);
    const rateSel = document.getElementById(`${uid}_rate`);
    const muteBtn = document.getElementById(`${uid}_muteBtn`);
    const volSlider = document.getElementById(`${uid}_vol`);
    const fsBtn = document.getElementById(`${uid}_fsBtn`);

    const state = {
      player: null,
      ready: false,
      playing: false,
      scrubbing: false,
      duration: 0,
      lastReportedSec: -1,
      pendingPlay: Boolean(opts.autoplay),
      timer: null,
    };
    instances.set(hostId, state);

    const setCurtain = (visible, subText) => {
      if (!curtain) return;
      curtain.classList.toggle('visible', Boolean(visible));
      if (subText && curtainSub) curtainSub.textContent = subText;
    };

    const setPlayingUi = (isPlaying) => {
      state.playing = isPlaying;
      if (playBtn) playBtn.textContent = isPlaying ? '⏸ หยุด' : '▶ เล่น';
    };

    const isBlocked = () => typeof opts.onBlockedCheck === 'function' && opts.onBlockedCheck();

    const togglePlay = () => {
      if (isBlocked()) return;
      if (!state.ready || !state.player) {
        state.pendingPlay = true;
        if (curtainSub) curtainSub.textContent = 'กำลังเตรียมวิดีโอ กรุณารอสักครู่...';
        return;
      }
      const pState = state.player.getPlayerState ? state.player.getPlayerState() : -1;
      if (pState === 1) {
        state.player.pauseVideo();
      } else {
        setCurtain(false);
        state.player.playVideo();
      }
    };

    const seekBy = (deltaSec) => {
      if (isBlocked() || !state.ready || !state.player) return;
      const cur = Number(state.player.getCurrentTime ? state.player.getCurrentTime() : 0);
      const dur = Number(state.player.getDuration ? state.player.getDuration() : state.duration || 0);
      const target = Math.max(0, Math.min(dur > 0 ? dur - 1 : cur + deltaSec, cur + deltaSec));
      state.player.seekTo(target, true);
      if (curTimeEl) curTimeEl.textContent = formatTime(target);
      if (scrub && dur > 0) scrub.value = Math.floor(target);
    };

    if (shield) shield.addEventListener('click', togglePlay);
    if (bigPlay) bigPlay.addEventListener('click', (e) => { e.stopPropagation(); togglePlay(); });
    if (curtain) curtain.addEventListener('click', togglePlay);
    if (playBtn) playBtn.addEventListener('click', togglePlay);
    if (back10) back10.addEventListener('click', () => seekBy(-10));
    if (fwd10) fwd10.addEventListener('click', () => seekBy(10));

    if (scrub) {
      scrub.addEventListener('pointerdown', () => { state.scrubbing = true; });
      scrub.addEventListener('input', () => {
        if (curTimeEl) curTimeEl.textContent = formatTime(scrub.value);
      });
      scrub.addEventListener('change', () => {
        state.scrubbing = false;
        if (state.ready && state.player && !isBlocked()) {
          state.player.seekTo(Number(scrub.value || 0), true);
        }
      });
    }

    if (rateSel) {
      rateSel.addEventListener('change', () => {
        if (state.ready && state.player && typeof state.player.setPlaybackRate === 'function') {
          state.player.setPlaybackRate(Number(rateSel.value || 1));
        }
      });
    }

    if (muteBtn) {
      muteBtn.addEventListener('click', () => {
        if (!state.ready || !state.player) return;
        if (state.player.isMuted && state.player.isMuted()) {
          state.player.unMute();
          muteBtn.textContent = '🔊';
        } else {
          state.player.mute();
          muteBtn.textContent = '🔇';
        }
      });
    }

    if (volSlider) {
      volSlider.addEventListener('input', () => {
        if (!state.ready || !state.player) return;
        const v = Number(volSlider.value || 0);
        state.player.setVolume(v);
        if (v === 0) {
          state.player.mute();
          if (muteBtn) muteBtn.textContent = '🔇';
        } else {
          state.player.unMute();
          if (muteBtn) muteBtn.textContent = '🔊';
        }
      });
    }

    if (fsBtn && shell) {
      fsBtn.addEventListener('click', () => {
        if (document.fullscreenElement === shell) {
          document.exitFullscreen().catch(() => {});
        } else if (shell.requestFullscreen) {
          shell.requestFullscreen().catch(() => {
            shell.classList.toggle('pseudo-full');
          });
        } else {
          shell.classList.toggle('pseudo-full');
        }
      });
    }

    ensureYouTubeApi()
      .then((YT) => {
        if (!document.getElementById(`${uid}_mount`)) return;
        const playerVars = {
          controls: 0,
          disablekb: 1,
          fs: 0,
          rel: 0,
          modestbranding: 1,
          iv_load_policy: 3,
          playsinline: 1,
          enablejsapi: 1,
          origin: window.location.origin,
        };
        if (startSec > 0) playerVars.start = startSec;

        state.player = new YT.Player(`${uid}_mount`, {
          host: 'https://www.youtube-nocookie.com',
          videoId: opts.videoId,
          width: '100%',
          height: '100%',
          playerVars,
          events: {
            onReady: (ev) => {
              state.ready = true;
              const iframe = ev.target.getIframe && ev.target.getIframe();
              if (iframe) {
                iframe.setAttribute('tabindex', '-1');
                iframe.style.pointerEvents = 'none';
              }
              const dur = Number(ev.target.getDuration ? ev.target.getDuration() : 0);
              if (dur > 0) {
                state.duration = dur;
                if (scrub) scrub.max = Math.floor(dur);
                if (durTimeEl) durTimeEl.textContent = formatTime(dur);
              }
              if (startSec > 0 && scrub) scrub.value = startSec;
              if (state.pendingPlay && !isBlocked()) {
                setCurtain(false);
                ev.target.playVideo();
              }
              state.timer = setInterval(() => {
                if (!state.player || !document.getElementById(`${uid}_shell`)) {
                  destroy(hostId);
                  return;
                }
                if (typeof state.player.getDuration === 'function') {
                  const d = Math.floor(Number(state.player.getDuration() || 0));
                  if (d > 0 && d !== state.duration) {
                    state.duration = d;
                    if (scrub) scrub.max = d;
                    if (durTimeEl) durTimeEl.textContent = formatTime(d);
                  }
                }
                if (state.playing && !state.scrubbing && typeof state.player.getCurrentTime === 'function') {
                  const cur = Math.floor(Number(state.player.getCurrentTime() || 0));
                  if (curTimeEl) curTimeEl.textContent = formatTime(cur);
                  if (scrub) scrub.value = cur;
                  if (cur !== state.lastReportedSec) {
                    state.lastReportedSec = cur;
                    if (typeof opts.onTimeUpdate === 'function') opts.onTimeUpdate(cur, state.duration);
                  }
                }
              }, 500);
            },
            onStateChange: (ev) => {
              const code = ev.data;
              // 1 = PLAYING, 2 = PAUSED, 0 = ENDED, 3 = BUFFERING
              if (code === 1) {
                setPlayingUi(true);
                setCurtain(false);
              } else if (code === 2) {
                setPlayingUi(false);
                const cur = ev.target.getCurrentTime ? Math.floor(ev.target.getCurrentTime()) : 0;
                setCurtain(true, `หยุดชั่วคราวที่นาที ${formatTime(cur)} • กดเพื่อเล่นต่อ`);
              } else if (code === 0) {
                setPlayingUi(false);
                setCurtain(true, '✓ จบบทเรียนนี้แล้ว • กดเพื่อดูซ้ำอีกครั้ง');
                if (typeof opts.onEnded === 'function') opts.onEnded();
              }
            },
            onError: () => {
              setPlayingUi(false);
              setCurtain(true, 'ไม่สามารถเล่นคลิปนี้ได้ (ตรวจสอบว่าคลิปบน YouTube เปิดอนุญาต "อนุญาตให้ฝัง / Allow embedding" และตั้งเป็น Unlisted แล้ว)');
            },
          },
        });
      })
      .catch((err) => {
        setCurtain(true, err.message || 'ไม่สามารถเชื่อมต่อตัวเล่นวิดีโอได้');
      });
  }

  return { mount, destroy, destroyAllIn };
})();
