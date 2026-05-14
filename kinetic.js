(() => {
  const letters = Array.from(document.querySelectorAll('.kinetic-letter'));

  // 각 글자의 물리 상태
  const state = letters.map(() => ({
    x: 0, y: 0,   // 현재 오프셋
    vx: 0, vy: 0, // 속도
  }));

  let mouse = { x: -9999, y: -9999 };
  let rafId = null;

  const RADIUS = 130;    // 마우스 영향 반경 (px)
  const STRENGTH = 55;   // 밀어내는 힘
  const SPRING = 0.12;   // 원위치로 돌아오는 힘
  const DAMPING = 0.72;  // 감쇠 (클수록 빨리 멈춤)

  /* ─── 마우스 / 터치 추적 ─── */
  document.addEventListener('mousemove', (e) => {
    mouse.x = e.clientX;
    mouse.y = e.clientY;
  });

  document.addEventListener('mouseleave', () => {
    mouse.x = -9999;
    mouse.y = -9999;
  });

  // 모바일 터치 지원
  document.addEventListener('touchmove', (e) => {
    if (e.touches.length) {
      mouse.x = e.touches[0].clientX;
      mouse.y = e.touches[0].clientY;
    }
  }, { passive: true });

  document.addEventListener('touchend', () => {
    mouse.x = -9999;
    mouse.y = -9999;
  }, { passive: true });

  /* ─── 애니메이션 루프 ─── */
  function tick() {
    letters.forEach((el, i) => {
      const s = state[i];

      // 글자 중심 위치 계산 (스크롤 고려)
      const rect = el.getBoundingClientRect();
      const cx = rect.left + rect.width / 2;
      const cy = rect.top + rect.height / 2;

      // 마우스와의 거리
      const dx = cx - mouse.x;
      const dy = cy - mouse.y;
      const dist = Math.sqrt(dx * dx + dy * dy);

      // 반경 안에 들어오면 밀어냄
      if (dist < RADIUS && dist > 0) {
        const force = (1 - dist / RADIUS) * STRENGTH;
        const angle = Math.atan2(dy, dx);
        s.vx += Math.cos(angle) * force;
        s.vy += Math.sin(angle) * force;
        el.classList.add('active');
      } else {
        el.classList.remove('active');
      }

      // 스프링: 원위치로 복귀
      s.vx += (0 - s.x) * SPRING;
      s.vy += (0 - s.y) * SPRING;

      // 감쇠
      s.vx *= DAMPING;
      s.vy *= DAMPING;

      // 위치 업데이트
      s.x += s.vx;
      s.y += s.vy;

      // 미세 진동 제거 (스냅)
      if (Math.abs(s.x) < 0.01) s.x = 0;
      if (Math.abs(s.y) < 0.01) s.y = 0;

      el.style.transform = `translate(${s.x.toFixed(2)}px, ${s.y.toFixed(2)}px)`;
    });

    rafId = requestAnimationFrame(tick);
  }

  tick();
})();
