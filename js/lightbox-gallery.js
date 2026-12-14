/**
 * Shared Wedding Lightbox & Sequential Preloader
 * Keeps 100% original photo quality while ensuring smooth loading across all 18 photos.
 */
(function (global) {
  function initWeddingLightbox(options) {
    const photos = Array.isArray(options && options.photos) ? options.photos : [];
    const thumbPhotos = Array.isArray(options && options.thumbPhotos) ? options.thumbPhotos : [];
    const itemSelector = (options && options.itemSelector) || '.gallery-card-item';

    const modalEl = document.getElementById('lightboxModal');
    const imgEl = document.getElementById('lightboxActiveImg');
    const counterEl = document.getElementById('lightboxCounter');
    const loaderEl = document.getElementById('lightboxLoader');
    const errorBoxEl = document.getElementById('lightboxErrorBox');
    const retryBtn = document.getElementById('lightboxRetryBtn');
    const closeBtn = document.getElementById('closeLightboxBtn');
    const prevBtn = document.getElementById('prevLightboxBtn');
    const nextBtn = document.getElementById('nextLightboxBtn');
    const galleryItems = document.querySelectorAll(itemSelector);

    if (!modalEl || !imgEl || photos.length === 0) return null;

    let currentIdx = 0;
    let activeToken = 0;
    let bgStarted = false;
    let bgRunning = false;
    let activeUserLoads = 0;

    const preloadedUrls = new Set();
    const inFlightMap = new Map();
    const preloadQueue = photos.map((_, i) => i);

    function loadImageUrl(url) {
      if (preloadedUrls.has(url)) {
        return Promise.resolve(url);
      }
      if (inFlightMap.has(url)) {
        return inFlightMap.get(url);
      }

      const promise = new Promise((resolve, reject) => {
        const loaderImg = new Image();
        loaderImg.decoding = 'async';

        loaderImg.onload = () => {
          const finish = () => {
            preloadedUrls.add(url);
            inFlightMap.delete(url);
            resolve(url);
          };
          if (typeof loaderImg.decode === 'function') {
            loaderImg.decode().then(finish).catch(finish);
          } else {
            finish();
          }
        };

        loaderImg.onerror = () => {
          inFlightMap.delete(url);
          reject(new Error('Failed to load image: ' + url));
        };

        loaderImg.src = url;
      });

      inFlightMap.set(url, promise);
      return promise;
    }

    function moveIndexToFront(idx) {
      if (idx < 0 || idx >= photos.length) return;
      if (preloadedUrls.has(photos[idx])) return;
      const pos = preloadQueue.indexOf(idx);
      if (pos !== -1) preloadQueue.splice(pos, 1);
      preloadQueue.unshift(idx);
    }

    function prioritizeNeighbors(idx) {
      const total = photos.length;
      const next1 = (idx + 1) % total;
      const prev1 = (idx - 1 + total) % total;
      const next2 = (idx + 2) % total;
      moveIndexToFront(next2);
      moveIndexToFront(prev1);
      moveIndexToFront(next1);
    }

    async function pumpQueue() {
      if (bgRunning) return;
      bgRunning = true;

      while (preloadQueue.length > 0) {
        if (activeUserLoads > 0) {
          await new Promise((r) => setTimeout(r, 250));
          continue;
        }

        const nextIdx = preloadQueue.shift();
        const url = photos[nextIdx];
        if (!url || preloadedUrls.has(url)) continue;

        try {
          await loadImageUrl(url);
        } catch (err) {
          // Skip transient background failure; user click can still retry on demand
        }

        await new Promise((r) => setTimeout(r, 80));
      }

      bgRunning = false;
    }

    function startBackgroundPreload() {
      if (bgStarted) return;
      bgStarted = true;
      pumpQueue();
    }

    function setLoadingUi(isLoading, hasThumbPreview) {
      if (loaderEl) loaderEl.classList.toggle('active', isLoading);
      if (errorBoxEl) errorBoxEl.classList.remove('active');
      imgEl.classList.toggle('loading', isLoading && !hasThumbPreview);
    }

    function showPhoto(idx) {
      const total = photos.length;
      currentIdx = ((idx % total) + total) % total;
      activeToken += 1;
      const token = activeToken;

      if (counterEl) {
        counterEl.textContent = `${currentIdx + 1} / ${total}`;
      }

      const targetUrl = photos[currentIdx];
      const thumbUrl = thumbPhotos[currentIdx] || '';

      prioritizeNeighbors(currentIdx);

      if (preloadedUrls.has(targetUrl)) {
        setLoadingUi(false, false);
        imgEl.src = targetUrl;
        startBackgroundPreload();
        return;
      }

      if (thumbUrl) {
        imgEl.src = thumbUrl;
      }
      setLoadingUi(true, Boolean(thumbUrl));
      activeUserLoads += 1;

      loadImageUrl(targetUrl)
        .then(() => {
          if (token !== activeToken) return;
          setLoadingUi(false, false);
          imgEl.src = targetUrl;
        })
        .catch(() => {
          if (token !== activeToken) return;
          if (loaderEl) loaderEl.classList.remove('active');
          imgEl.classList.remove('loading');
          if (!thumbUrl) {
            imgEl.removeAttribute('src');
          }
          if (errorBoxEl) errorBoxEl.classList.add('active');
        })
        .finally(() => {
          activeUserLoads = Math.max(0, activeUserLoads - 1);
          startBackgroundPreload();
        });
    }

    function openLightbox(idx) {
      modalEl.classList.add('active');
      showPhoto(idx);
    }

    function closeLightbox() {
      modalEl.classList.remove('active');
    }

    galleryItems.forEach((item) => {
      item.addEventListener('click', () => {
        const idx = parseInt(item.getAttribute('data-index') || '0', 10);
        openLightbox(idx);
      });
    });

    if (closeBtn) {
      closeBtn.addEventListener('click', closeLightbox);
    }

    if (prevBtn) {
      prevBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        showPhoto(currentIdx - 1);
      });
    }

    if (nextBtn) {
      nextBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        showPhoto(currentIdx + 1);
      });
    }

    if (retryBtn) {
      retryBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        const url = photos[currentIdx];
        preloadedUrls.delete(url);
        inFlightMap.delete(url);
        showPhoto(currentIdx);
      });
    }

    modalEl.addEventListener('click', (e) => {
      if (e.target === modalEl) {
        closeLightbox();
      }
    });

    // Touch swipe support for mobile devices
    let touchStartX = 0;
    let touchStartY = 0;
    modalEl.addEventListener('touchstart', (e) => {
      if (e.touches.length !== 1) return;
      touchStartX = e.touches[0].clientX;
      touchStartY = e.touches[0].clientY;
    }, { passive: true });

    modalEl.addEventListener('touchend', (e) => {
      if (!modalEl.classList.contains('active') || e.changedTouches.length !== 1) return;
      const dx = e.changedTouches[0].clientX - touchStartX;
      const dy = e.changedTouches[0].clientY - touchStartY;
      if (Math.abs(dx) > 45 && Math.abs(dx) > Math.abs(dy)) {
        showPhoto(dx < 0 ? currentIdx + 1 : currentIdx - 1);
      }
    }, { passive: true });

    global.addEventListener('keydown', (e) => {
      if (!modalEl.classList.contains('active')) return;
      if (e.key === 'ArrowLeft') showPhoto(currentIdx - 1);
      if (e.key === 'ArrowRight') showPhoto(currentIdx + 1);
      if (e.key === 'Escape') closeLightbox();
    });

    return {
      open: openLightbox,
      close: closeLightbox,
      startPreload: startBackgroundPreload
    };
  }

  global.initWeddingLightbox = initWeddingLightbox;
})(window);
