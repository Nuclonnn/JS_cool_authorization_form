const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
const SVG_NS = 'http://www.w3.org/2000/svg';

/* =========================================================
   1. СНЕГ (морозные снежинки + лёгкий ветер от курсора)
   ========================================================= */
function drawCrystal(ctx, x, y, size, angle) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angle);
  ctx.beginPath();

  for (let i = 0; i < 6; i += 1) {
    const rayAngle = (Math.PI / 3) * i;
    const cos = Math.cos(rayAngle);
    const sin = Math.sin(rayAngle);

    ctx.moveTo(0, 0);
    ctx.lineTo(cos * size, sin * size);

    const branchStart = size * 0.58;
    const branchLen = size * 0.34;
    ctx.moveTo(cos * branchStart, sin * branchStart);
    ctx.lineTo(
      cos * branchStart + Math.cos(rayAngle + 0.65) * branchLen,
      sin * branchStart + Math.sin(rayAngle + 0.65) * branchLen
    );
    ctx.moveTo(cos * branchStart, sin * branchStart);
    ctx.lineTo(
      cos * branchStart + Math.cos(rayAngle - 0.65) * branchLen,
      sin * branchStart + Math.sin(rayAngle - 0.65) * branchLen
    );
  }

  ctx.stroke();
  ctx.restore();
}

function initSnow() {
  const canvas = document.querySelector('#snow-canvas');
  if (!canvas || reducedMotion.matches) {
    return;
  }

  const ctx = canvas.getContext('2d');
  const flakes = [];
  const FLAKE_COUNT = 72;
  let width = 0;
  let height = 0;
  let targetWind = 0;
  let currentWind = 0;

  const resize = () => {
    width = window.innerWidth;
    height = window.innerHeight;
    canvas.width = width;
    canvas.height = height;
  };

  const createFlake = (randomY) => {
    const isCrystal = Math.random() < 0.42;
    return {
      isCrystal,
      x: Math.random() * width,
      y: randomY ? Math.random() * height : -14,
      size: isCrystal ? 4.5 + Math.random() * 4.5 : 2.2 + Math.random() * 2.4,
      speedY: 0.45 + Math.random() * 1.1,
      drift: (Math.random() - 0.5) * 0.4,
      wobble: Math.random() * Math.PI * 2,
      angle: Math.random() * Math.PI,
      spin: (Math.random() - 0.5) * 0.015,
      alpha: 0.58 + Math.random() * 0.38,
    };
  };

  resize();
  for (let i = 0; i < FLAKE_COUNT; i += 1) {
    flakes.push(createFlake(true));
  }

  window.addEventListener('resize', resize);
  window.addEventListener('mousemove', (event) => {
    const ratio = (event.clientX / Math.max(width, 1)) * 2 - 1;
    targetWind = ratio * 1.9;
  });

  function tick() {
    ctx.clearRect(0, 0, width, height);
    currentWind += (targetWind - currentWind) * 0.035;

    const isInverted = document.body.classList.contains('is-inverted');

    for (let i = 0; i < flakes.length; i += 1) {
      const flake = flakes[i];
      flake.wobble += 0.018;
      flake.angle += flake.spin;
      flake.y += flake.speedY;
      flake.x += flake.drift + currentWind * (flake.size / 5) + Math.sin(flake.wobble) * 0.35;

      if (flake.y > height + 14) {
        flakes[i] = createFlake(false);
      } else if (flake.x > width + 14) {
        flake.x = -14;
      } else if (flake.x < -14) {
        flake.x = width + 14;
      }

      if (flake.isCrystal) {
        ctx.strokeStyle = isInverted
          ? `rgba(215, 236, 255, ${flake.alpha})`
          : `rgba(62, 108, 158, ${flake.alpha * 0.85})`;
        ctx.lineWidth = 1.35;
        ctx.lineCap = 'round';
        drawCrystal(ctx, flake.x, flake.y, flake.size, flake.angle);
      } else {
        ctx.fillStyle = `rgba(255, 255, 255, ${flake.alpha})`;
        ctx.strokeStyle = isInverted
          ? `rgba(180, 220, 255, ${flake.alpha * 0.5})`
          : `rgba(62, 108, 158, ${flake.alpha * 0.78})`;
        ctx.lineWidth = 1.2;
        ctx.beginPath();
        ctx.arc(flake.x, flake.y, flake.size, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
      }
    }

    requestAnimationFrame(tick);
  }

  requestAnimationFrame(tick);
}

/* =========================================================
   2. ПИКСЕЛЬНЫЙ КОТ-СТРОИТЕЛЬ (16x16 спрайты)
   ========================================================= */
const CAT_PALETTE = {
  K: '#1a1a1a',
  Y: '#ffd43b',
  D: '#d69700',
  O: '#f2993a',
  S: '#c96a22',
  C: '#fff2d6',
  P: '#f08080',
  V: '#ff6b1a',
  L: '#fff380',
  G: '#63707d',
  W: '#e8eff5',
  B: '#4a3a32',
};

const CAT_HEAD_BASE = [
  '.....KKKKK......',
  '..KK.KYYYK.KK...',
  '.KOPKYYDYYKPOK..',
  '.KOKYYYYYYYYKK..',
  '..KKKKKKKKKKKK..',
  '..KSOOOOOOOSK...',
  '..KOOOKOOOKOK...',
  '..KOOCCCPCCOK...',
  '...KKCCCCCCK....',
];

const CAT_FRAMES = {
  idle: [
    ...CAT_HEAD_BASE,
    '.KK.KVVCCVVK.GG.',
    'KOK.KVVVVVVKCGW.',
    '.KOKKLLLLLLKKG..',
    '..KKKVVVVVVKK...',
    '....KKKKKKKK....',
    '....KBBKKBBK....',
    '....KKKKKKKK....',
  ],
  walk1: [
    ...CAT_HEAD_BASE,
    '.KK.KVVCCVVK.GG.',
    'KOK.KVVVVVVKCGW.',
    '.KOKKLLLLLLKKG..',
    '..KKKVVVVVVKK...',
    '....KKKKKKKK....',
    '...KBBK..KBBK...',
    '...KKKK..KKKK...',
  ],
  walk2: [
    ...CAT_HEAD_BASE,
    'KK..KVVCCVVK.GG.',
    'OK..KVVVVVVKCGW.',
    '.KOKKLLLLLLKKG..',
    '..KKKVVVVVVKK...',
    '....KKKKKKKK....',
    '.....KBBKBBK....',
    '.....KKKKKKK....',
  ],
  fix1: [
    '.....KKKKK......',
    '..KK.KYYYK.KK...',
    '.KOPKYYDYYKPOK..',
    '.KOKYYYYYYYYKK..',
    '..KKKKKKKKKK.GG.',
    '..KSOOOOOOOSKGWG',
    '..KOOOKOOOKOKGG.',
    '..KOOCCCPCCOKG..',
    '...KKCCCCCCKCG..',
    '.KK.KVVCCVVKK...',
    'KOK.KVVVVVVKK...',
    '.KOKKLLLLLLKK...',
    '..KKKVVVVVVKK...',
    '....KKKKKKKK....',
    '....KBBKKBBK....',
    '....KKKKKKKK....',
  ],
  fix2: [
    '.....KKKKK......',
    '..KK.KYYYK.KK...',
    '.KOPKYYDYYKPOK..',
    '.KOKYYYYYYYYKK..',
    '..KKKKKKKKKKKK..',
    '..KSOOOOOOOSK...',
    '..KOOOKOOOKOK...',
    '..KOOCCCPCCOK.GG',
    '...KKCCCCCCK.GWG',
    '.KK.KVVCCVVKCGG.',
    'KOK.KVVVVVVKK...',
    '.KOKKLLLLLLKK...',
    '..KKKVVVVVVKK...',
    '....KKKKKKKK....',
    '....KBBKKBBK....',
    '....KKKKKKKK....',
  ],
};

function createPixelCat(canvas) {
  const ctx = canvas.getContext('2d');
  let frameTimer = null;

  const drawFrame = (name) => {
    const rows = CAT_FRAMES[name];
    ctx.clearRect(0, 0, 16, 16);
    for (let y = 0; y < rows.length; y += 1) {
      const row = rows[y];
      for (let x = 0; x < row.length; x += 1) {
        const color = CAT_PALETTE[row[x]];
        if (color) {
          ctx.fillStyle = color;
          ctx.fillRect(x, y, 1, 1);
        }
      }
    }
  };

  const stopAnim = () => {
    window.clearInterval(frameTimer);
    frameTimer = null;
  };

  const playLoop = (frames, intervalMs) => {
    stopAnim();
    let idx = 0;
    drawFrame(frames[0]);
    frameTimer = window.setInterval(() => {
      idx = (idx + 1) % frames.length;
      drawFrame(frames[idx]);
    }, intervalMs);
  };

  drawFrame('idle');

  return {
    setIdle() {
      stopAnim();
      drawFrame('idle');
    },
    startWalk() {
      playLoop(['walk1', 'walk2'], 260);
    },
    startFix() {
      playLoop(['fix1', 'fix2'], 320);
    },
  };
}

/* =========================================================
   3. ЖИВАЯ ГИРЛЯНДА С НЕРАВНЫМИ ДУГАМИ, ХВОЕЙ И ПОЧИНКОЙ
   ========================================================= */
function svgEl(tag, attrs = {}) {
  const el = document.createElementNS(SVG_NS, tag);
  Object.entries(attrs).forEach(([key, value]) => {
    el.setAttribute(key, String(value));
  });
  return el;
}

function initGarland() {
  const container = document.querySelector('#garland');
  const catCanvas = document.querySelector('#repair-cat');
  const fx = document.querySelector('#fx-layer');
  if (!container) {
    return;
  }

  const catSprite = catCanvas ? createPixelCat(catCanvas) : null;
  let catBusy = false;
  let catX = -80;
  let catY = 24;
  let catTimer = null;

  const palette = [
    { id: 'red', core: '#fff5f2', mid: '#ff3428', edge: '#c20c14', glow: '#ff3026' },
    { id: 'blue', core: '#f2fcff', mid: '#14a6ff', edge: '#0056cc', glow: '#14a6ff' },
    { id: 'amber', core: '#fffef0', mid: '#ffbe14', edge: '#e66500', glow: '#ffb300' },
    { id: 'lime', core: '#f4fff0', mid: '#52eb26', edge: '#1b9912', glow: '#4ce620' },
  ];

  const spawnSparks = (x, y, color, count = 11) => {
    if (!fx || reducedMotion.matches) {
      return;
    }

    for (let i = 0; i < count; i += 1) {
      const spark = document.createElement('span');
      const angle = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.6;
      const dist = 22 + Math.random() * 54;

      spark.className = 'shard';
      spark.style.width = '7px';
      spark.style.height = '7px';
      spark.style.background = color;
      spark.style.left = `${x}px`;
      spark.style.top = `${y}px`;
      spark.style.setProperty('--dx', `${Math.cos(angle) * dist}px`);
      spark.style.setProperty('--dy', `${Math.sin(angle) * dist}px`);
      spark.style.setProperty('--rot', `${Math.round((Math.random() - 0.5) * 280)}deg`);

      fx.append(spark);
      spark.addEventListener('animationend', () => spark.remove());
    }
  };

  function addPineNeedlesAlongSwoop(layers, a, b, cx, cy, swoopIndex) {
    const approxLen = Math.hypot(b.x - a.x, b.y - a.y);
    const steps = Math.max(22, Math.round(approxLen / 7.5));

    for (let i = 0; i <= steps; i += 1) {
      const t = i / steps;
      const inv = 1 - t;
      const x = inv * inv * a.x + 2 * inv * t * cx + t * t * b.x;
      const y = inv * inv * a.y + 2 * inv * t * cy + t * t * b.y;

      const dx = 2 * inv * (cx - a.x) + 2 * t * (b.x - cx);
      const dy = 2 * inv * (cy - a.y) + 2 * t * (b.y - cy);
      const tangent = Math.atan2(dy, dx);

      // Детерминированный псевдо-разброс, чтобы хвоя выглядела живой и не мерцала при ресайзе
      const seed = swoopIndex * 97 + i * 31;
      const rand = (offset) => {
        const val = Math.sin(seed + offset * 17.3) * 10000;
        return val - Math.floor(val);
      };

      // На каждой точке пучок из 4 иголок: вверх и вниз от ветки под естественными углами
      for (let k = 0; k < 4; k += 1) {
        const side = k % 2 === 0 ? 1 : -1;
        const spread = (0.48 + rand(k) * 0.78) * side;
        const dirFlip = rand(k + 9) < 0.22 ? Math.PI : 0;
        const angle = tangent + spread + dirFlip;
        const len = 10 + rand(k + 4) * 12;

        const x1 = x + (rand(k + 12) - 0.5) * 3;
        const y1 = y + (rand(k + 15) - 0.5) * 3;
        const x2 = x1 + Math.cos(angle) * len;
        const y2 = y1 + Math.sin(angle) * len;

        const seg = `M${x1.toFixed(1)},${y1.toFixed(1)}L${x2.toFixed(1)},${y2.toFixed(1)}`;
        const layerIndex = k === 0 ? 0 : k === 3 ? 2 : 1;
        layers[layerIndex].push(seg);
      }
    }
  }

  let lastWidth = 0;

  function renderGarland() {
    const width = window.innerWidth;
    if (Math.abs(width - lastWidth) < 40 && lastWidth !== 0) {
      return;
    }
    lastWidth = width;
    container.innerHTML = '';

    const svg = svgEl('svg', {
      class: 'garland-svg',
      viewBox: `0 0 ${width} 112`,
      preserveAspectRatio: 'none',
    });

    const defs = svgEl('defs');

    // Мягкий световой фильтр для ореола лампочек
    const bloom = svgEl('filter', {
      id: 'bulb-bloom',
      x: '-120%',
      y: '-120%',
      width: '340%',
      height: '340%',
    });
    bloom.append(svgEl('feGaussianBlur', { stdDeviation: '6.5' }));
    defs.append(bloom);

    // Градиенты стекла для каждого цвета
    palette.forEach((p) => {
      const grad = svgEl('radialGradient', {
        id: `bulb-grad-${p.id}`,
        cx: '46%',
        cy: '38%',
        r: '64%',
      });
      grad.append(svgEl('stop', { offset: '0%', 'stop-color': p.core }));
      grad.append(svgEl('stop', { offset: '42%', 'stop-color': p.mid }));
      grad.append(svgEl('stop', { offset: '100%', 'stop-color': p.edge }));
      defs.append(grad);
    });

    svg.append(defs);

    const boughLayer = svgEl('g', { class: 'pine-bough' });
    const wiresLayer = svgEl('g');
    const bulbsLayer = svgEl('g');
    const needleLayers = [[], [], []];

    // Разбиваем ширину на 2-5 неравных дуг (чуть хаотичные высоты и провисы)
    const swoopCount = Math.max(2, Math.min(5, Math.round(width / 300)));
    const step = width / swoopCount;
    const peakHeights = [10, 18, 8, 16, 11, 15];
    const anchors = [];

    for (let i = 0; i <= swoopCount; i += 1) {
      const jitterX = i === 0 || i === swoopCount ? 0 : ((i % 2 === 0 ? 1 : -1) * step * 0.06);
      anchors.push({
        x: i === 0 ? -12 : i === swoopCount ? width + 12 : i * step + jitterX,
        y: peakHeights[i % peakHeights.length],
      });
    }

    let bulbIndex = 0;

    for (let s = 0; s < swoopCount; s += 1) {
      const a = anchors[s];
      const b = anchors[s + 1];
      const sag = 48 + ((s * 11) % 16);
      const cx = (a.x + b.x) / 2 + (s % 2 === 0 ? -12 : 14);
      const cy = Math.max(a.y, b.y) + sag;

      // Пышная хвоя по всей длине дуги
      addPineNeedlesAlongSwoop(needleLayers, a, b, cx, cy, s);

      // Основной ствол ветки
      boughLayer.append(
        svgEl('path', {
          class: 'garland-wire',
          d: `M ${a.x.toFixed(1)} ${a.y.toFixed(1)} Q ${cx.toFixed(1)} ${cy.toFixed(1)} ${b.x.toFixed(1)} ${b.y.toFixed(1)}`,
        })
      );

      // Тонкий проводок гирлянды, слегка обвивающий ветку
      const extraCy = cy + (s % 2 === 0 ? 9 : -7);
      wiresLayer.append(
        svgEl('path', {
          class: 'garland-wire-extra',
          d: `M ${a.x.toFixed(1)} ${(a.y + 1).toFixed(1)} Q ${(cx + 12).toFixed(1)} ${extraCy.toFixed(1)} ${b.x.toFixed(1)} ${(b.y + 1).toFixed(1)}`,
        })
      );

      // 4 заострённые лампочки на каждой дуге с живым наклоном по касательной + лёгкий хаос
      const positions = [0.15, 0.37, 0.61, 0.84];
      const chaosOffsets = [-9, 7, -6, 11, -11, 8, -7, 9];

      positions.forEach((baseT) => {
        const t = baseT + (((bulbIndex % 3) - 1) * 0.015);
        const inv = 1 - t;
        const x = inv * inv * a.x + 2 * inv * t * cx + t * t * b.x;
        const y = inv * inv * a.y + 2 * inv * t * cy + t * t * b.y;

        const dx = 2 * inv * (cx - a.x) + 2 * t * (b.x - cx);
        const dy = 2 * inv * (cy - a.y) + 2 * t * (b.y - cy);
        const curveAngle = (Math.atan2(dy, dx) * 180) / Math.PI;
        const tilt = curveAngle * 0.78 + chaosOffsets[bulbIndex % chaosOffsets.length];

        const color = palette[bulbIndex % palette.length];
        const node = svgEl('g', {
          class: 'bulb-node',
          transform: `translate(${x.toFixed(1)}, ${y.toFixed(1)}) rotate(${tilt.toFixed(1)})`,
        });

        const pivot = svgEl('g', { class: 'bulb-pivot' });
        const dur = (2.3 + ((bulbIndex * 7) % 13) * 0.12).toFixed(2);
        const delay = (((bulbIndex * 5) % 11) * 0.25).toFixed(2);
        pivot.style.setProperty('--twinkle-dur', `${dur}s`);
        pivot.style.setProperty('--twinkle-delay', `${delay}s`);

        // Удобная невидимая область клика вокруг вытянутой лампочки
        pivot.append(svgEl('circle', { cx: 0, cy: 17, r: 16, fill: 'transparent' }));

        // Мягкое яркое свечение вокруг колбы
        pivot.append(
          svgEl('ellipse', {
            class: 'bulb-aura',
            cx: 0,
            cy: 19,
            rx: 9.5,
            ry: 15,
            fill: color.glow,
            filter: 'url(#bulb-bloom)',
          })
        );

        // Тёмно-зелёный мини-патрон
        pivot.append(
          svgEl('rect', {
            class: 'bulb-socket',
            x: -3.2,
            y: -1.5,
            width: 6.4,
            height: 7.5,
            rx: 1.5,
            fill: '#183021',
          })
        );

        // Заострённая вытянутая лампочка-свечка
        pivot.append(
          svgEl('path', {
            class: 'bulb-glass',
            d: 'M -3.1 5.5 C -6.4 10.5, -6.2 21.5, 0 30.5 C 6.2 21.5, 6.4 10.5, 3.1 5.5 Z',
            fill: `url(#bulb-grad-${color.id})`,
          })
        );

        // Яркая светящаяся сердцевина внутри колбы
        pivot.append(
          svgEl('ellipse', {
            class: 'bulb-core',
            cx: -0.6,
            cy: 15,
            rx: 1.9,
            ry: 6.2,
            fill: '#ffffff',
            opacity: '0.78',
          })
        );

        // Осколок стекла и торчащий волосок (когда лампочка разбита)
        pivot.append(
          svgEl('path', {
            class: 'bulb-stub',
            d: 'M -3 5.5 L -4 11.5 L -1.5 9.2 L 0.4 13.2 L 2.4 9.5 L 4 11 L 3 5.5 Z',
            fill: '#676e75',
            stroke: '#25292e',
            'stroke-width': '0.9',
          })
        );
        pivot.append(
          svgEl('path', {
            class: 'bulb-filament',
            d: 'M -1.1 5.5 L -1.6 10.8 L 1.2 9.4 L 1.1 5.5',
            fill: 'none',
            stroke: '#25292e',
            'stroke-width': '0.9',
          })
        );

        const breakBulb = () => {
          if (node.classList.contains('is-broken')) {
            return;
          }
          node.classList.remove('is-just-fixed');
          node.classList.add('is-broken');
          const rect = pivot.getBoundingClientRect();
          spawnSparks(rect.left + rect.width / 2, rect.top + rect.height / 2, color.glow, 11);
          scheduleCat();
        };

        node.addEventListener('click', breakBulb);

        node.append(pivot);
        bulbsLayer.append(node);
        bulbIndex += 1;
      });
    }

    const pineStyles = [
      { stroke: '#153820', width: '2.4' },
      { stroke: '#215933', width: '2.0' },
      { stroke: '#347d49', width: '1.6' },
    ];
    pineStyles.forEach((style, index) => {
      boughLayer.append(
        svgEl('path', {
          class: 'pine-layer',
          d: needleLayers[index].join(' '),
          stroke: style.stroke,
          'stroke-width': style.width,
        })
      );
    });

    svg.append(boughLayer, wiresLayer, bulbsLayer);
    container.append(svg);
  }

  const getBrokenBulbs = () => Array.from(container.querySelectorAll('.bulb-node.is-broken'));

  const pickClosestBroken = () => {
    const broken = getBrokenBulbs();
    if (broken.length === 0) {
      return null;
    }

    let closest = broken[0];
    let minDist = Infinity;

    broken.forEach((node) => {
      const rect = node.getBoundingClientRect();
      const dist = Math.abs(rect.left - catX);
      if (dist < minDist) {
        minDist = dist;
        closest = node;
      }
    });

    return closest;
  };

  const moveCatTo = (targetX, targetY, onArrive) => {
    if (!catCanvas || !catSprite) {
      return;
    }

    const distance = Math.hypot(targetX - catX, targetY - catY);
    const duration = Math.min(3.8, Math.max(0.9, distance / 110));
    const dir = targetX >= catX ? 1 : -1;

    catCanvas.style.setProperty('--cat-dir', String(dir));
    catCanvas.style.transitionDuration = `${duration}s, ${duration}s, 0.25s`;
    catCanvas.classList.add('is-visible');
    catSprite.startWalk();

    catX = targetX;
    catY = targetY;
    catCanvas.style.left = `${targetX}px`;
    catCanvas.style.top = `${targetY}px`;

    window.setTimeout(onArrive, duration * 1000);
  };

  function runCatRepair() {
    if (!catCanvas || !catSprite) {
      return;
    }

    const targetNode = pickClosestBroken();
    if (!targetNode) {
      const exitX = catX < window.innerWidth / 2 ? -80 : window.innerWidth + 20;
      moveCatTo(exitX, catY, () => {
        catSprite.setIdle();
        catCanvas.classList.remove('is-visible');
        catBusy = false;
        if (getBrokenBulbs().length > 0) {
          scheduleCat();
        }
      });
      return;
    }

    const pivot = targetNode.querySelector('.bulb-pivot');
    const rect = pivot.getBoundingClientRect();
    const bulbCenter = rect.left + rect.width / 2;
    const standOnLeft =
      bulbCenter > 88 && (bulbCenter >= catX || bulbCenter > window.innerWidth - 88);
    const stopX = standOnLeft ? bulbCenter - 58 : bulbCenter - 6;
    const stopY = Math.max(10, Math.min(48, rect.top - 12));

    moveCatTo(stopX, stopY, () => {
      catCanvas.style.setProperty('--cat-dir', standOnLeft ? '1' : '-1');
      catSprite.setIdle();

      window.setTimeout(() => {
        catSprite.startFix();

        const midSparks = window.setTimeout(() => {
          if (!targetNode.isConnected) {
            return;
          }
          const r = pivot.getBoundingClientRect();
          spawnSparks(r.left + r.width / 2, r.top + r.height / 2, '#ffd43b', 5);
        }, 700);

        window.setTimeout(() => {
          window.clearTimeout(midSparks);

          if (targetNode.isConnected && targetNode.classList.contains('is-broken')) {
            targetNode.classList.remove('is-broken');
            targetNode.classList.add('is-just-fixed');
            const r = pivot.getBoundingClientRect();
            spawnSparks(r.left + r.width / 2, r.top + r.height / 2, '#ffd43b', 8);
          }

          catSprite.setIdle();
          window.setTimeout(runCatRepair, 550);
        }, 1650);
      }, 350);
    });
  }

  function scheduleCat() {
    if (!catCanvas || catBusy || reducedMotion.matches) {
      return;
    }

    window.clearTimeout(catTimer);
    catTimer = window.setTimeout(() => {
      const firstBroken = pickClosestBroken();
      if (!firstBroken) {
        return;
      }

      catBusy = true;
      const rect = firstBroken.getBoundingClientRect();
      catX = rect.left < window.innerWidth / 2 ? -76 : window.innerWidth + 16;
      catY = Math.max(10, Math.min(48, rect.top - 12));
      catCanvas.style.transitionDuration = '0s, 0s, 0.25s';
      catCanvas.style.left = `${catX}px`;
      catCanvas.style.top = `${catY}px`;
      void catCanvas.offsetWidth;

      runCatRepair();
    }, 1800);
  }

  renderGarland();
  window.addEventListener('resize', renderGarland);
}

initSnow();
initGarland();
