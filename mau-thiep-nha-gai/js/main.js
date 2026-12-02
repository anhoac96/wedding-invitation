/**
 * MẪU THIỆP MAI LAN TRẮNG - THIỆP CƯỚI TỐI GIẢN THANH LỊCH (CHUNG ĐÔI DEMO)
 * Main Interaction & Lightbox Script
 */

// 1. Photos list for Lightbox Gallery
const weddingPhotos = [
  '../anh/1.jpg', '../anh/2.jpg', '../anh/3.jpg', '../anh/4.jpg', '../anh/5.jpg', '../anh/6.jpg',
  '../anh/7.jpg', '../anh/8.jpg', '../anh/9.jpg', '../anh/10.jpg', '../anh/11.jpg', '../anh/12.jpg',
  '../anh/13.jpg', '../anh/14.jpg', '../anh/15.jpg', '../anh/16.jpg', '../anh/17.jpg', '../anh/18.jpg'
];
let currentPhotoIdx = 0;

// 2. DOM Elements
const envelopeScreen = document.getElementById('envelopeScreen');
const envelopeCardWrapper = document.getElementById('envelopeCardWrapper');
const openEnvelopeBtn = document.getElementById('openEnvelopeBtn');
const weddingAudio = document.getElementById('weddingAudio');
const musicToggleBtn = document.getElementById('musicToggleBtn');
const guestEl = document.getElementById('envGuestName');
const thanMoiEl = document.getElementById('envThanMoi');

// 3. Dynamic URL Query Parameters & Smart Vietnamese Greeting Logic
const urlParams = new URLSearchParams(window.location.search);
const guestParam = urlParams.get('to') || urlParams.get('guest');

if (guestParam) {
  const decodedGuest = decodeURIComponent(guestParam).trim();
  if (guestEl) guestEl.textContent = decodedGuest;

  if (urlParams.get('prefix')) {
    if (thanMoiEl) thanMoiEl.textContent = decodeURIComponent(urlParams.get('prefix'));
  } else {
    const lower = decodedGuest.toLowerCase();
    if (lower.startsWith('bác') || lower.startsWith('chú') || lower.startsWith('cô') || 
        lower.startsWith('dì') || lower.startsWith('cậu') || lower.startsWith('ông') || 
        lower.startsWith('bà') || lower.startsWith('gia đình bác') || lower.startsWith('gia đình chú') || 
        lower.startsWith('gia đình cô') || lower.startsWith('gia đình dì') || lower.startsWith('gia đình cậu')) {
      if (thanMoiEl) thanMoiEl.textContent = 'Kính Mời';
    } else if (lower.startsWith('anh') || lower.startsWith('chị') || 
               lower.startsWith('gia đình anh') || lower.startsWith('gia đình chị')) {
      if (thanMoiEl) thanMoiEl.textContent = 'Trân Trọng Kính Mời';
    } else if (lower.startsWith('em') || lower.startsWith('gia đình em')) {
      if (thanMoiEl) thanMoiEl.textContent = 'Thân Mời';
    } else {
      if (thanMoiEl) thanMoiEl.textContent = 'Kính Mời';
    }
  }

  const wishNameInput = document.getElementById('wishName');
  if (wishNameInput && !wishNameInput.value) {
    wishNameInput.value = decodedGuest;
  }
} else {
  if (guestEl) guestEl.textContent = 'QUÝ KHÁCH';
  if (thanMoiEl) thanMoiEl.textContent = 'Kính Mời';
}

if (urlParams.get('groom')) {
  document.querySelectorAll('.groom-name-display').forEach(el => el.textContent = decodeURIComponent(urlParams.get('groom')));
}
if (urlParams.get('bride')) {
  document.querySelectorAll('.bride-name-display').forEach(el => el.textContent = decodeURIComponent(urlParams.get('bride')));
}
if (urlParams.get('date')) {
  const dateEl = document.getElementById('envWeddingDate');
  if (dateEl) dateEl.textContent = decodeURIComponent(urlParams.get('date'));
}

// 4. Envelope Open Controller
function openEnvelope() {
  if (!envelopeScreen || envelopeScreen.classList.contains('opened')) return;
  envelopeScreen.classList.add('opened');
  document.body.classList.remove('locked');

  // Attempt auto-play music
  if (weddingAudio) {
    weddingAudio.play().then(() => {
      if (musicToggleBtn) musicToggleBtn.classList.add('playing');
    }).catch(err => {
      console.log('Audio autoplay prevented by browser policy:', err);
    });
  }
}

// Auto-open if ?open=1 parameter is present
if (urlParams.get('open') === '1') {
  if (envelopeScreen) envelopeScreen.classList.add('opened');
  document.body.classList.remove('locked');
}

if (envelopeCardWrapper) {
  envelopeCardWrapper.addEventListener('click', openEnvelope);
}
if (openEnvelopeBtn) {
  openEnvelopeBtn.addEventListener('click', (e) => {
    e.stopPropagation();
    openEnvelope();
  });
}

// 5. Floating Music Player Toggle
if (musicToggleBtn && weddingAudio) {
  musicToggleBtn.addEventListener('click', () => {
    if (weddingAudio.paused) {
      weddingAudio.play().then(() => {
        musicToggleBtn.classList.add('playing');
      }).catch(err => console.log('Music play error:', err));
    } else {
      weddingAudio.pause();
      musicToggleBtn.classList.remove('playing');
    }
  });
}

// 6. Lightbox Gallery Controller
const lightboxModal = document.getElementById('lightboxModal');
const lightboxActiveImg = document.getElementById('lightboxActiveImg');
const lightboxCounter = document.getElementById('lightboxCounter');
const galleryItems = document.querySelectorAll('.gallery-card-item');

function openLightbox(idx) {
  currentPhotoIdx = idx;
  if (lightboxActiveImg) lightboxActiveImg.src = weddingPhotos[currentPhotoIdx];
  if (lightboxCounter) lightboxCounter.textContent = `${currentPhotoIdx + 1} / ${weddingPhotos.length}`;
  if (lightboxModal) lightboxModal.classList.add('active');
}

galleryItems.forEach(card => {
  card.addEventListener('click', () => {
    const idx = parseInt(card.getAttribute('data-index') || '0', 10);
    openLightbox(idx);
  });
});

const closeLightboxBtn = document.getElementById('closeLightboxBtn');
if (closeLightboxBtn) {
  closeLightboxBtn.addEventListener('click', () => {
    if (lightboxModal) lightboxModal.classList.remove('active');
  });
}

const prevLightboxBtn = document.getElementById('prevLightboxBtn');
if (prevLightboxBtn) {
  prevLightboxBtn.addEventListener('click', (e) => {
    e.stopPropagation();
    currentPhotoIdx = (currentPhotoIdx - 1 + weddingPhotos.length) % weddingPhotos.length;
    if (lightboxActiveImg) lightboxActiveImg.src = weddingPhotos[currentPhotoIdx];
    if (lightboxCounter) lightboxCounter.textContent = `${currentPhotoIdx + 1} / ${weddingPhotos.length}`;
  });
}

const nextLightboxBtn = document.getElementById('nextLightboxBtn');
if (nextLightboxBtn) {
  nextLightboxBtn.addEventListener('click', (e) => {
    e.stopPropagation();
    currentPhotoIdx = (currentPhotoIdx + 1) % weddingPhotos.length;
    if (lightboxActiveImg) lightboxActiveImg.src = weddingPhotos[currentPhotoIdx];
    if (lightboxCounter) lightboxCounter.textContent = `${currentPhotoIdx + 1} / ${weddingPhotos.length}`;
  });
}

if (lightboxModal) {
  lightboxModal.addEventListener('click', (e) => {
    if (e.target === lightboxModal) {
      lightboxModal.classList.remove('active');
    }
  });
}

window.addEventListener('keydown', (e) => {
  if (e.key === 'Escape') {
    if (lightboxModal && lightboxModal.classList.contains('active')) {
      lightboxModal.classList.remove('active');
    }
    if (giftModal && giftModal.classList.contains('active')) {
      giftModal.classList.remove('active');
    }
    return;
  }
  if (!lightboxModal || !lightboxModal.classList.contains('active')) return;
  if (e.key === 'ArrowLeft') prevLightboxBtn && prevLightboxBtn.click();
  if (e.key === 'ArrowRight') nextLightboxBtn && nextLightboxBtn.click();
});

// 7. Guestbook (Sổ Lưu Bút) Controller
const wishForm = document.getElementById('wishForm');
const wishesFeed = document.getElementById('wishesFeed');
const wishStatusMsg = document.getElementById('wishStatusMsg');
const btnSubmitWish = document.getElementById('btnSubmitWish');
const LOCAL_WISHES_KEY = 'mau_thiep_nha_gai_wishes';

function escapeHtml(str) {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#039;');
}

function appendLocalWish(author, content, dateLabel = 'Vừa xong') {
  if (!wishesFeed) return;
  const card = document.createElement('div');
  card.className = 'single-wish-card';
  card.innerHTML = `
    <div class="wish-header-line">
      <span class="wish-sender-title">${escapeHtml(author)}</span>
      <span class="wish-date-tag">${escapeHtml(dateLabel)}</span>
    </div>
    <div>${escapeHtml(content)}</div>
  `;
  wishesFeed.prepend(card);
}

function saveLocalWish(author, content) {
  try {
    const existing = JSON.parse(localStorage.getItem(LOCAL_WISHES_KEY) || '[]');
    existing.push({ author, content, date: new Date().toLocaleDateString('vi-VN') });
    localStorage.setItem(LOCAL_WISHES_KEY, JSON.stringify(existing.slice(-30)));
  } catch (err) {
    console.warn('Could not save wish to localStorage:', err);
  }
}

try {
  const savedLocalWishes = JSON.parse(localStorage.getItem(LOCAL_WISHES_KEY) || '[]');
  if (Array.isArray(savedLocalWishes) && savedLocalWishes.length > 0) {
    savedLocalWishes.forEach(item => {
      if (item && item.author && item.content) {
        appendLocalWish(item.author, item.content, item.date || 'Gần đây');
      }
    });
  }
} catch (err) {
  console.warn('Could not read local wishes:', err);
}

if (wishForm) {
  wishForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    const nameEl = document.getElementById('wishName');
    const contentEl = document.getElementById('wishContent');
    const author = nameEl ? nameEl.value.trim() : '';
    const content = contentEl ? contentEl.value.trim() : '';

    if (!author || !content) return;

    if (btnSubmitWish) {
      btnSubmitWish.disabled = true;
      btnSubmitWish.textContent = 'ĐANG GỬI...';
    }
    if (wishStatusMsg) wishStatusMsg.textContent = '';

    let savedToCloud = false;
    if (typeof window.submitWishFirebase === 'function') {
      try {
        await window.submitWishFirebase(author, content);
        savedToCloud = true;
      } catch (err) {
        console.warn('Could not save wish to Firebase, using local fallback:', err);
      }
    }

    if (!savedToCloud) {
      saveLocalWish(author, content);
      appendLocalWish(author, content);
    }

    if (wishStatusMsg) {
      wishStatusMsg.textContent = 'Cảm ơn bạn đã gửi lời chúc tốt đẹp đến cô dâu và chú rể!';
    }
    if (contentEl) contentEl.value = '';
    if (btnSubmitWish) {
      btnSubmitWish.disabled = false;
      btnSubmitWish.textContent = 'GỬI LỜI CHÚC';
    }
  });
}

// 8. Gift Modal (Hộp Quà Mừng) Controller
const giftModal = document.getElementById('giftModal');
const openGiftBtn = document.getElementById('openGiftBtn');
const closeGiftModalBtn = document.getElementById('closeGiftModalBtn');
const giftTabBtns = document.querySelectorAll('.gift-tab-btn');
const giftTabPanes = document.querySelectorAll('.gift-tab-pane');
const copyAccBtns = document.querySelectorAll('.btn-copy-acc');

if (openGiftBtn && giftModal) {
  openGiftBtn.addEventListener('click', () => {
    giftModal.classList.add('active');
  });
}

if (closeGiftModalBtn && giftModal) {
  closeGiftModalBtn.addEventListener('click', () => {
    giftModal.classList.remove('active');
  });
}

if (giftModal) {
  giftModal.addEventListener('click', (e) => {
    if (e.target === giftModal) {
      giftModal.classList.remove('active');
    }
  });
}

giftTabBtns.forEach(btn => {
  btn.addEventListener('click', () => {
    const targetId = btn.getAttribute('data-tab');
    giftTabBtns.forEach(b => {
      b.classList.remove('active');
      b.setAttribute('aria-selected', 'false');
    });
    giftTabPanes.forEach(pane => pane.classList.remove('active'));

    btn.classList.add('active');
    btn.setAttribute('aria-selected', 'true');
    const targetPane = document.getElementById(targetId);
    if (targetPane) targetPane.classList.add('active');
  });
});

copyAccBtns.forEach(btn => {
  btn.addEventListener('click', async () => {
    const accNum = btn.getAttribute('data-copy');
    if (!accNum) return;

    const originalText = btn.textContent;
    let copied = false;

    if (navigator.clipboard && navigator.clipboard.writeText) {
      try {
        await navigator.clipboard.writeText(accNum);
        copied = true;
      } catch (err) {
        copied = false;
      }
    }

    if (!copied) {
      const tempInput = document.createElement('input');
      tempInput.value = accNum;
      document.body.appendChild(tempInput);
      tempInput.select();
      try {
        copied = document.execCommand('copy');
      } catch (err) {
        copied = false;
      }
      document.body.removeChild(tempInput);
    }

    btn.textContent = copied ? 'Đã sao chép ✓' : accNum;
    setTimeout(() => {
      btn.textContent = originalText;
    }, 1800);
  });
});
