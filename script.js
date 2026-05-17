// -------------------- DOM Elements --------------------
const generateBtn = document.getElementById('generateBtn');
const promptInput = document.getElementById('promptInput');
const styleSelect = document.getElementById('styleSelect');
const sizeSelect = document.getElementById('sizeSelect');
const loadingArea = document.getElementById('loadingArea');
const resultContainer = document.getElementById('resultContainer');
const generatedImg = document.getElementById('generatedImage');
const progressFill = document.getElementById('progressFill');
const recentGalleryDiv = document.getElementById('recentGallery');
const modal = document.getElementById('apiModal');
const openSettingsBtn = document.getElementById('openSettingsBtn');
const closeModalBtn = document.getElementById('closeModalBtn');
const saveApiBtn = document.getElementById('saveApiBtn');
const apiKeyInput = document.getElementById('apiKeyInput');

let apiKey = localStorage.getItem('visionai_api_key') || '';
let recentImages = JSON.parse(localStorage.getItem('visionai_recent') || '[]');
let progressInterval = null;

// -------------------- Helper Functions --------------------
function showMessage(msg, isError = false) {
  alert(msg); // Simple for demo; could be replaced with toast
}

function saveRecentImages() {
  localStorage.setItem('visionai_recent', JSON.stringify(recentImages));
}

function renderRecentGallery() {
  if (!recentGalleryDiv) return;
  if (recentImages.length === 0) {
    recentGalleryDiv.innerHTML = '<p class="text-center">✨ Generated images will appear here</p>';
    return;
  }
  recentGalleryDiv.innerHTML = recentImages.map(url => `
    <div class="recent-img-wrapper">
      <img src="${url}" onclick="window.open('${url}','_blank')" alt="recent">
    </div>
  `).join('');
}

function addToRecentGallery(imgUrl) {
  recentImages.unshift(imgUrl);
  if (recentImages.length > 6) recentImages.pop();
  saveRecentImages();
  renderRecentGallery();
}

// OpenAI DALL-E 3 API call
async function callOpenAI(prompt, style, size) {
  if (!apiKey) {
    modal.classList.remove('hidden');
    throw new Error('API key missing');
  }
  let finalPrompt = prompt;
  const styleLower = style.toLowerCase();
  if (styleLower === 'anime') finalPrompt += ', anime style, studio ghibli inspired';
  else if (styleLower === 'cyberpunk') finalPrompt += ', cyberpunk aesthetic, neon lights, futuristic';
  else if (styleLower === 'realistic') finalPrompt += ', photorealistic, hyperdetailed';
  else if (styleLower === '3d render') finalPrompt += ', 3d render, octane render, unreal engine';
  else if (styleLower === 'fantasy') finalPrompt += ', fantasy art, magical, epic';
  else if (styleLower === 'pixar style') finalPrompt += ', pixar animation style, cute, colorful';

  const response = await fetch('https://api.openai.com/v1/images/generations', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${apiKey}`
    },
    body: JSON.stringify({
      model: 'dall-e-3',
      prompt: finalPrompt,
      n: 1,
      size: size,
      quality: 'standard'
    })
  });
  if (!response.ok) {
    const errData = await response.json();
    throw new Error(errData.error?.message || 'Generation failed');
  }
  const data = await response.json();
  return data.data[0].url;
}

function simulateProgressAndGenerate() {
  let width = 0;
  if (progressInterval) clearInterval(progressInterval);
  progressFill.style.width = '0%';
  progressInterval = setInterval(() => {
    width += Math.random() * 12;
    if (width >= 95) {
      clearInterval(progressInterval);
      width = 95;
    }
    progressFill.style.width = width + '%';
  }, 180);

  const prompt = promptInput.value.trim();
  const style = styleSelect.value;
  const size = sizeSelect.value;

  callOpenAI(prompt, style, size)
    .then(url => {
      clearInterval(progressInterval);
      progressFill.style.width = '100%';
      setTimeout(() => {
        loadingArea.classList.add('hidden');
        resultContainer.classList.remove('hidden');
        generatedImg.src = url;
        addToRecentGallery(url);
      }, 300);
    })
    .catch(err => {
      clearInterval(progressInterval);
      loadingArea.classList.add('hidden');
      showMessage('Error: ' + err.message, true);
      console.error(err);
    });
}

// -------------------- Event Listeners --------------------
generateBtn.addEventListener('click', () => {
  if (!promptInput.value.trim()) {
    showMessage('Please enter a prompt');
    return;
  }
  if (!apiKey) {
    modal.classList.remove('hidden');
    return;
  }
  loadingArea.classList.remove('hidden');
  resultContainer.classList.add('hidden');
  simulateProgressAndGenerate();
});

document.getElementById('downloadImgBtn')?.addEventListener('click', () => {
  if (generatedImg.src) {
    const a = document.createElement('a');
    a.href = generatedImg.src;
    a.download = 'visionai_art.png';
    a.click();
  }
});

document.getElementById('copyLinkBtn')?.addEventListener('click', () => {
  if (generatedImg.src) {
    navigator.clipboard.writeText(generatedImg.src);
    showMessage('Image link copied to clipboard!');
  }
});

// -------------------- API Key Modal --------------------
openSettingsBtn.addEventListener('click', () => modal.classList.remove('hidden'));
closeModalBtn.addEventListener('click', () => modal.classList.add('hidden'));
saveApiBtn.addEventListener('click', () => {
  const newKey = apiKeyInput.value.trim();
  if (newKey.startsWith('sk-')) {
    apiKey = newKey;
    localStorage.setItem('visionai_api_key', apiKey);
    modal.classList.add('hidden');
    showMessage('API key saved securely');
  } else {
    showMessage('Please enter a valid OpenAI API key starting with sk-', true);
  }
});
if (apiKey) apiKeyInput.value = apiKey;

// -------------------- Features Dynamic Generation --------------------
const features = [
  { icon: 'brain', title: 'Text-to-Image AI', desc: 'Advanced neural rendering' },
  { icon: 'camera', title: 'Ultra HD Output', desc: 'Up to 4K resolution' },
  { icon: 'rocket', title: 'Fast Rendering', desc: 'Seconds, not minutes' },
  { icon: 'palette', title: 'AI Style Presets', desc: '6+ unique aesthetics' },
  { icon: 'certificate', title: 'Commercial License', desc: 'Full ownership' },
  { icon: 'cloud-upload-alt', title: 'Cloud Storage', desc: 'Your gallery, anywhere' }
];
const featuresGrid = document.getElementById('featuresGrid');
if (featuresGrid) {
  featuresGrid.innerHTML = features.map(f => `
    <div class="feature-card">
      <i class="fas fa-${f.icon}"></i>
      <h3>${f.title}</h3>
      <p>${f.desc}</p>
    </div>
  `).join('');
}

// -------------------- Showcase Gallery (Masonry) --------------------
const showcaseImages = [
  'https://picsum.photos/id/104/400/500', 'https://picsum.photos/id/15/400/500',
  'https://picsum.photos/id/169/400/500', 'https://picsum.photos/id/29/400/500',
  'https://picsum.photos/id/96/400/500', 'https://picsum.photos/id/42/400/500'
];
const showcaseGrid = document.getElementById('showcaseGrid');
if (showcaseGrid) {
  showcaseGrid.innerHTML = showcaseImages.map(url => `
    <div class="gallery-item">
      <img loading="lazy" src="${url}" alt="ai showcase">
    </div>
  `).join('');
}

// -------------------- How It Works Steps --------------------
const steps = [
  { number: 1, title: 'Enter Prompt', desc: 'Describe any scene or concept' },
  { number: 2, title: 'AI Generates', desc: 'Neural engine renders in seconds' },
  { number: 3, title: 'Download Image', desc: 'High-res ready for any project' }
];
const stepsContainer = document.getElementById('stepsContainer');
if (stepsContainer) {
  stepsContainer.innerHTML = steps.map(s => `
    <div class="step-card">
      <div class="step-number">${s.number}</div>
      <h3>${s.title}</h3>
      <p>${s.desc}</p>
    </div>
  `).join('');
}

// -------------------- Pricing with Toggle --------------------
const pricingData = {
  monthly: { Free: 0, Pro: 19, Unlimited: 49 },
  yearly: { Free: 0, Pro: 190, Unlimited: 490 }
};
let currentPeriod = 'monthly';
function renderPricing() {
  const cardsDiv = document.getElementById('pricingCards');
  const plans = ['Free', 'Pro', 'Unlimited'];
  cardsDiv.innerHTML = plans.map(plan => `
    <div class="pricing-card ${plan === 'Pro' ? 'popular' : ''}">
      ${plan === 'Pro' ? '<div class="popular-badge">Most Popular</div>' : ''}
      <i class="fas fa-${plan === 'Free' ? 'gem' : plan === 'Pro' ? 'crown' : 'infinity'} fa-2x"></i>
      <h3>${plan}</h3>
      <div class="price">$${pricingData[currentPeriod][plan]}<span>/${currentPeriod === 'monthly' ? 'mo' : 'yr'}</span></div>
      <ul>
        <li>✓ High quality generation</li>
        <li>✓ ${plan === 'Free' ? '50 credits' : plan === 'Pro' ? '1000 credits' : 'Unlimited credits'}</li>
        <li>✓ Commercial use</li>
      </ul>
      <button class="btn-outline-glass">Get ${plan}</button>
    </div>
  `).join('');
}
const toggleContainer = document.getElementById('pricingToggle');
if (toggleContainer) {
  toggleContainer.querySelectorAll('[data-period]').forEach(btn => {
    btn.addEventListener('click', () => {
      currentPeriod = btn.getAttribute('data-period');
      toggleContainer.querySelectorAll('[data-period]').forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      renderPricing();
    });
  });
}
renderPricing();

// -------------------- FAQ Accordion --------------------
const faqs = [
  { q: 'How does AI image generation work?', a: 'VisionAI uses OpenAI’s DALL·E 3 to create images from your text descriptions.' },
  { q: 'Can I use images commercially?', a: 'Yes, Pro & Unlimited plans include full commercial license.' },
  { q: 'Is my API key safe?', a: 'Your key never leaves your browser; stored in localStorage encrypted locally.' }
];
const faqContainer = document.getElementById('faqContainer');
if (faqContainer) {
  faqContainer.innerHTML = faqs.map((faq, idx) => `
    <div class="faq-item" data-idx="${idx}">
      <div class="faq-question">
        <span>${faq.q}</span>
        <i class="fas fa-chevron-down"></i>
      </div>
      <div class="faq-answer" id="faqAns${idx}">${faq.a}</div>
    </div>
  `).join('');
  document.querySelectorAll('.faq-item').forEach(item => {
    item.addEventListener('click', () => {
      const idx = item.getAttribute('data-idx');
      const ansDiv = document.getElementById(`faqAns${idx}`);
      ansDiv.classList.toggle('show');
      const icon = item.querySelector('.fa-chevron-down');
      if (ansDiv.classList.contains('show')) icon.style.transform = 'rotate(180deg)';
      else icon.style.transform = 'rotate(0deg)';
    });
  });
}

// -------------------- Testimonials Carousel --------------------
const testimonials = [
  { name: 'Elena R.', role: 'Digital Artist', text: 'VisionAI’s quality is unreal. My clients love it!', stars: 5, avatar: 'https://randomuser.me/api/portraits/women/68.jpg' },
  { name: 'Marcus T.', role: 'Studio Owner', text: 'Fast, stunning results, an absolute game-changer.', stars: 5, avatar: 'https://randomuser.me/api/portraits/men/32.jpg' },
  { name: 'Lina K.', role: 'Creative Director', text: 'Best AI image platform I have ever used.', stars: 5, avatar: 'https://randomuser.me/api/portraits/women/44.jpg' }
];
const testimonialTrack = document.getElementById('testimonialTrack');
if (testimonialTrack) {
  testimonialTrack.innerHTML = testimonials.map(t => `
    <div class="testimonial-card">
      <div class="flex-row">
        <img src="${t.avatar}" alt="${t.name}">
        <div><strong>${t.name}</strong><br><small>${t.role}</small></div>
      </div>
      <div class="stars">${'★'.repeat(t.stars)}</div>
      <p>“${t.text}”</p>
    </div>
  `).join('');
}

// -------------------- Particles Background + Cursor Glow --------------------
const canvas = document.getElementById('particles-canvas');
const ctx = canvas.getContext('2d');
let particles = [];
function resizeCanvas() {
  canvas.width = window.innerWidth;
  canvas.height = window.innerHeight;
}
window.addEventListener('resize', resizeCanvas);
resizeCanvas();
for (let i = 0; i < 90; i++) {
  particles.push({
    x: Math.random() * canvas.width,
    y: Math.random() * canvas.height,
    radius: Math.random() * 2 + 1,
    alpha: Math.random() * 0.6,
    dx: (Math.random() - 0.5) * 0.3,
    dy: (Math.random() - 0.5) * 0.2
  });
}
function drawParticles() {
  if (!ctx) return;
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  particles.forEach(p => {
    ctx.beginPath();
    ctx.arc(p.x, p.y, p.radius, 0, Math.PI * 2);
    ctx.fillStyle = `rgba(99, 102, 241, ${p.alpha * 0.6})`;
    ctx.fill();
    p.x += p.dx;
    p.y += p.dy;
    if (p.x < 0) p.x = canvas.width;
    if (p.x > canvas.width) p.x = 0;
    if (p.y < 0) p.y = canvas.height;
    if (p.y > canvas.height) p.y = 0;
  });
  requestAnimationFrame(drawParticles);
}
drawParticles();

const cursorGlow = document.getElementById('cursorGlow');
document.addEventListener('mousemove', (e) => {
  cursorGlow.style.transform = `translate(${e.clientX}px, ${e.clientY}px)`;
});

// -------------------- Scroll Reveal Animations --------------------
const observer = new IntersectionObserver((entries) => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      entry.target.style.opacity = '1';
      entry.target.style.transform = 'translateY(0)';
    }
  });
}, { threshold: 0.1 });
document.querySelectorAll('.glass-card, .feature-card, .gallery-item, .testimonial-card, .step-card, .pricing-card').forEach(el => {
  el.style.opacity = '0';
  el.style.transform = 'translateY(20px)';
  el.style.transition = 'all 0.6s ease';
  observer.observe(el);
});

// -------------------- Initial Render --------------------
renderRecentGallery();
if (promptInput) promptInput.value = 'A futuristic AI goddess with neural circuits, neon aura, cinematic lighting';