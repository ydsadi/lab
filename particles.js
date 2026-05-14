(() => {
  const canvas = document.getElementById('canvas');
  const ctx = canvas.getContext('2d');

  let particles = [];
  const mouse = { x: -9999, y: -9999 };
  let raf;

  // ─── 물리 상수 ───
  const GAP        = 4;    // 픽셀 샘플링 간격
  const REPEL_R    = 140;  // 마우스 반발 반경
  const REPEL_F    = 10;   // 반발력
  const SPRING     = 0.055; // 복귀 스프링 강도
  const DAMPING    = 0.87;  // 감쇠 (클수록 부드럽게 멈춤)
  const SPEED_THOLD = 0.4;  // 이 속도 이상이면 "움직이는" 파티클로 간주

  // ─── 캔버스 + 파티클 초기화 ───
  function init() {
    const dpr = window.devicePixelRatio || 1;
    canvas.width  = window.innerWidth  * dpr;
    canvas.height = window.innerHeight * dpr;
    canvas.style.width  = window.innerWidth  + 'px';
    canvas.style.height = window.innerHeight + 'px';
    ctx.scale(dpr, dpr);
    buildParticles();
  }

  function buildParticles() {
    const W = window.innerWidth;
    const H = window.innerHeight;

    // 오프스크린 캔버스에 텍스트 그리기
    const off = document.createElement('canvas');
    off.width  = W;
    off.height = H;
    const c = off.getContext('2d');

    const fontSize = Math.max(Math.min(W / 5.2, 170), 48);
    c.font = `700 ${fontSize}px Inter, system-ui, sans-serif`;
    c.textAlign    = 'center';
    c.textBaseline = 'middle';
    c.fillStyle    = '#fff';
    c.fillText('PLAIGROUND', W / 2, H / 2);

    // 픽셀 샘플링 → 파티클 홈 위치
    const { data } = c.getImageData(0, 0, W, H);
    const home = [];
    for (let y = 0; y < H; y += GAP) {
      for (let x = 0; x < W; x += GAP) {
        if (data[(y * W + x) * 4 + 3] > 128) {
          home.push([x, y]);
        }
      }
    }

    cancelAnimationFrame(raf);

    // 파티클 생성 — 화면 곳곳에서 흩어진 채 시작 (인트로 어셈블 효과)
    particles = home.map(([hx, hy]) => ({
      hx, hy,
      x:  hx + (Math.random() - 0.5) * W * 0.8,
      y:  hy + (Math.random() - 0.5) * H * 0.8,
      vx: (Math.random() - 0.5) * 3,
      vy: (Math.random() - 0.5) * 3,
    }));

    loop();
  }

  // ─── 애니메이션 루프 ───
  function loop() {
    const W = window.innerWidth;
    const H = window.innerHeight;

    ctx.fillStyle = '#000';
    ctx.fillRect(0, 0, W, H);

    // 물리 업데이트 + 버킷 분류
    const still   = []; // 정지 (흰색)
    const moving  = []; // 움직이는 (하늘색)

    for (const p of particles) {
      // 마우스 반발
      const dx   = p.x - mouse.x;
      const dy   = p.y - mouse.y;
      const dist = Math.sqrt(dx * dx + dy * dy);
      if (dist < REPEL_R && dist > 0) {
        const f = (1 - dist / REPEL_R) * REPEL_F;
        p.vx += (dx / dist) * f;
        p.vy += (dy / dist) * f;
      }

      // 스프링 복귀
      p.vx += (p.hx - p.x) * SPRING;
      p.vy += (p.hy - p.y) * SPRING;

      // 감쇠
      p.vx *= DAMPING;
      p.vy *= DAMPING;

      p.x += p.vx;
      p.y += p.vy;

      if (p.vx * p.vx + p.vy * p.vy > SPEED_THOLD) {
        moving.push(p);
      } else {
        still.push(p);
      }
    }

    // 정지 파티클 — 흰색, 배치 드로우
    ctx.fillStyle = 'rgba(255, 255, 255, 0.88)';
    ctx.beginPath();
    for (const p of still) {
      ctx.rect(p.x - 1, p.y - 1, 2, 2);
    }
    ctx.fill();

    // 움직이는 파티클 — 하늘색, 배치 드로우
    if (moving.length > 0) {
      ctx.fillStyle = 'rgba(100, 195, 255, 0.95)';
      ctx.beginPath();
      for (const p of moving) {
        ctx.rect(p.x - 1, p.y - 1, 2, 2);
      }
      ctx.fill();
    }

    raf = requestAnimationFrame(loop);
  }

  // ─── 이벤트 ───
  document.addEventListener('mousemove', e => {
    mouse.x = e.clientX;
    mouse.y = e.clientY;
  });
  document.addEventListener('mouseleave', () => {
    mouse.x = -9999;
    mouse.y = -9999;
  });

  // 모바일 터치 지원
  document.addEventListener('touchmove', e => {
    if (e.touches.length) {
      mouse.x = e.touches[0].clientX;
      mouse.y = e.touches[0].clientY;
    }
  }, { passive: true });
  document.addEventListener('touchend', () => {
    mouse.x = -9999;
    mouse.y = -9999;
  }, { passive: true });

  // 리사이즈
  window.addEventListener('resize', () => {
    clearTimeout(window._rt);
    window._rt = setTimeout(init, 200);
  });

  // 폰트 로드 완료 후 시작
  document.fonts.ready.then(init);
})();
