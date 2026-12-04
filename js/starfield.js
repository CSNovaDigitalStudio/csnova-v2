(() => {
  const canvas = document.createElement("canvas");
  const context = canvas.getContext("2d");
  if (!context) return;

  canvas.className = "starfield";
  canvas.setAttribute("aria-hidden", "true");
  document.body.prepend(canvas);

  const toggle = document.createElement("button");
  toggle.className = "starfield-toggle";
  toggle.type = "button";
  document.body.append(toggle);

  const heroVideo = document.getElementById("heroVideo");
  const reducedMotion = matchMedia("(prefers-reduced-motion: reduce)");
  const colors = ["112,64,184", "172,52,138", "43,119,185", "107,89,192"];
  const stars = [];
  const births = [];
  const meteors = [];
  const clouds = [];
  let playing = !reducedMotion.matches;
  let frame = 0;
  let previous = 0;
  let time = 0;
  let nextBirth = 0.4;
  let nextMeteor = 1.15;
  let width;
  let height;

  const random = (min, max) => min + Math.random() * (max - min);
  const color = () => colors[Math.floor(Math.random() * colors.length)];
  const ink = (rgb, alpha) => `rgba(${rgb},${alpha})`;

  function makeStar() {
    const depth = random(0.2, 1);
    return {
      x: random(0, 1), y: random(0, 1), depth,
      phase: random(0, Math.PI * 2), color: color()
    };
  }

  function resize() {
    width = window.innerWidth;
    height = window.innerHeight;
    const ratio = Math.min(window.devicePixelRatio || 1, 1.5);
    canvas.width = Math.round(width * ratio);
    canvas.height = Math.round(height * ratio);
    context.setTransform(ratio, 0, 0, ratio, 0, 0);

    const count = Math.max(52, Math.min(150, Math.round(width * height / 8200)));
    stars.splice(count);
    while (stars.length < count) stars.push(makeStar());

    clouds.length = 0;
    for (const [rgb, radius] of [["194,158,249", 240], ["118,194,246", 190], ["245,162,218", 230]]) {
      const size = Math.round(Math.min(radius, width * 0.5));
      const tile = document.createElement("canvas");
      tile.width = tile.height = size * 2;
      const brush = tile.getContext("2d");
      const gradient = brush.createRadialGradient(size, size, 0, size, size, size);
      gradient.addColorStop(0, ink(rgb, 0.35));
      gradient.addColorStop(0.35, ink(rgb, 0.17));
      gradient.addColorStop(1, ink(rgb, 0));
      brush.fillStyle = gradient;
      brush.fillRect(0, 0, tile.width, tile.height);
      clouds.push(tile);
    }
    draw(0);
  }

  function drawSpark(x, y, radius, rgb, alpha) {
    context.fillStyle = ink(rgb, alpha);
    context.beginPath();
    context.moveTo(x, y - radius);
    context.quadraticCurveTo(x + radius * 0.18, y - radius * 0.15, x + radius, y);
    context.quadraticCurveTo(x + radius * 0.18, y + radius * 0.15, x, y + radius);
    context.quadraticCurveTo(x - radius * 0.18, y + radius * 0.15, x - radius, y);
    context.quadraticCurveTo(x - radius * 0.18, y - radius * 0.15, x, y - radius);
    context.fill();
  }

  function draw(delta) {
    context.clearRect(0, 0, width, height);

    clouds.forEach((tile, index) => {
      const angle = time * (0.12 + index * 0.026) + index * 2.1;
      const x = width * (0.5 + Math.cos(angle) * 0.38);
      const y = height * (0.5 + Math.sin(angle * 0.9) * 0.37);
      context.drawImage(tile, x - tile.width / 2, y - tile.height / 2);
    });

    for (const star of stars) {
      const speed = delta * star.depth;
      star.x = (star.x + speed * 0.009 + 1) % 1;
      star.y = (star.y - speed * 0.018 + 1) % 1;
      const twinkle = (Math.sin(time * (1 + star.depth * 3) + star.phase) + 1) / 2;
      const alpha = 0.16 + twinkle * 0.45;
      const x = star.x * width;
      const y = star.y * height;
      if (star.depth > 0.85) {
        drawSpark(x, y, 1.5 + twinkle * 2, star.color, alpha);
      } else {
        context.fillStyle = ink(star.color, alpha);
        context.beginPath();
        context.arc(x, y, 0.55 + star.depth, 0, Math.PI * 2);
        context.fill();
      }
    }

    for (const burst of births) {
      const age = (time - burst.start) / burst.life;
      const brightness = Math.sin(Math.PI * Math.min(1, age));
      const x = burst.x * width - age * 20;
      const y = burst.y * height + age * 12;
      const radius = 4 + age * burst.size;
      const haze = context.createRadialGradient(x, y, 0, x, y, radius * 2.9);
      haze.addColorStop(0, ink(burst.color, brightness * 0.35));
      haze.addColorStop(1, ink(burst.color, 0));
      context.fillStyle = haze;
      context.fillRect(x - radius * 3, y - radius * 3, radius * 6, radius * 6);
      context.strokeStyle = ink(burst.color, brightness * 0.35);
      context.lineWidth = 1;
      context.beginPath();
      context.arc(x, y, radius, 0, Math.PI * 2);
      context.stroke();
      drawSpark(x, y, 3 + brightness * burst.size * 0.7, burst.color, brightness * 0.95);
      drawSpark(x, y, 2 + brightness * 3, "255,255,255", brightness);
    }

    for (const meteor of meteors) {
      const age = (time - meteor.start) / meteor.life;
      const x = meteor.x * width + age * meteor.dx;
      const y = meteor.y * height + age * meteor.dy;
      const fade = Math.sin(Math.PI * age);
      const tailX = x - meteor.dx * 0.34;
      const tailY = y - meteor.dy * 0.34;
      const trail = context.createLinearGradient(tailX, tailY, x, y);
      trail.addColorStop(0, ink(meteor.color, 0));
      trail.addColorStop(0.55, ink(meteor.color, fade * 0.18));
      trail.addColorStop(1, ink(meteor.color, fade * 0.86));
      context.strokeStyle = trail;
      context.lineWidth = 1 + fade * 1.7;
      context.beginPath();
      context.moveTo(tailX, tailY);
      context.lineTo(x, y);
      context.stroke();
      drawSpark(x, y, 2 + fade * 5, meteor.color, fade);
      drawSpark(x, y, 1 + fade * 2, "255,255,255", fade);
    }
  }

  function advance(timestamp) {
    const delta = previous ? Math.min((timestamp - previous) / 1000, 0.045) : 0;
    previous = timestamp;
    time += delta;

    if (time >= nextBirth) {
      births.push({
        x: random(0.08, 0.92), y: random(0.13, 0.91), color: color(),
        start: time, life: random(1.6, 2.65), size: random(10, 20)
      });
      nextBirth = time + random(0.65, 1.45);
    }
    if (time >= nextMeteor) {
      const direction = Math.random() < 0.5 ? -1 : 1;
      meteors.push({
        x: direction === 1 ? random(0.08, 0.55) : random(0.48, 0.93),
        y: random(0.08, 0.56), dx: Math.min(width * 0.68, 650) * direction,
        dy: random(68, 185), start: time, life: random(0.72, 1.22), color: color()
      });
      nextMeteor = time + random(2.4, 4.8);
    }
    for (const effects of [births, meteors]) {
      for (let index = effects.length - 1; index >= 0; index--) {
        const effect = effects[index];
        if (time - effect.start >= effect.life) effects.splice(index, 1);
      }
    }

    draw(delta);
    frame = requestAnimationFrame(advance);
  }

  function syncMotion() {
    cancelAnimationFrame(frame);
    previous = 0;
    document.body.classList.toggle("starfield-playing", playing && !document.hidden);
    toggle.textContent = playing ? "Pause starfield" : "Play starfield";
    if (playing && !document.hidden) {
      frame = requestAnimationFrame(advance);
      if (heroVideo) {
        if (!heroVideo.hasAttribute("src")) heroVideo.src = heroVideo.dataset.src;
        heroVideo.play().catch(() => {
          // The poster stays visible if the browser blocks playback.
        });
      }
    } else {
      heroVideo?.pause();
    }
  }

  toggle.addEventListener("click", () => {
    playing = !playing;
    syncMotion();
  });
  reducedMotion.addEventListener("change", () => {
    playing = !reducedMotion.matches;
    syncMotion();
  });
  document.addEventListener("visibilitychange", syncMotion);
  window.addEventListener("resize", resize, { passive: true });
  resize();
  syncMotion();
})();
