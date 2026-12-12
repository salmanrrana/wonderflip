/* A show only owns resources while its curtain is open. Videos are silent,
   play once, and have a still for reduced motion and blocked playback. */
const FINALE = (() => {
  const films = ["animals", "farm", "ocean", "insects", "birds"];
  const meadows = [
    "dinosaurs",
    "vehicles",
    "toys",
    "flags-usa",
    "vegetables",
    "fruit",
    "sports",
    "tools",
  ];
  const skies = [
    "flags-world",
    "weather",
    "explorers",
    "numbers",
    "shapes",
    "letters",
  ];
  const space = ["bedtime", "planets"];
  const tau = 2 * Math.PI;
  const colors = [
    "#FF697C",
    "#FFAD45",
    "#FFE06C",
    "#67DCB2",
    "#57C9FF",
    "#BA91FF",
    "#FF95CD",
  ];
  const cycle = (x) => x - Math.floor(x);
  const wave = (x) => Math.sin(x * tau);
  const clamp = (x) => Math.min(1, Math.max(0, x));
  const ease = (x) => 1 - (1 - clamp(x)) ** 3;
  let dispose;

  function stop() {
    dispose?.();
    dispose = null;
  }

  function start(root, level, items, still) {
    stop();
    const { id, art, kind } = level;
    const film = films.includes(id);
    const backdrop = film
      ? id
      : meadows.includes(id)
        ? "hills"
        : skies.includes(id)
          ? "clouds"
          : "";
    root.className = space.includes(id) ? "night" : "stage-light";
    root.style.backgroundImage = backdrop
      ? `url(img/finales/${backdrop}.webp)`
      : "";

    let video;
    if (film && !still) {
      video = document.createElement("video");
      video.playsInline = true;
      video.muted = true;
      video.src = `img/finales/${id}.mp4`;
      video.poster = `img/finales/${id}.webp`;
      root.append(video);
      video.play().catch(() => video.remove());
    }

    const canvas = document.createElement("canvas");
    root.append(canvas);
    const ctx = canvas.getContext("2d");
    const images = new Map();
    let w,
      h,
      unit,
      frame,
      lastTime = -1,
      startTime,
      time = still ? 4 : 0;
    let active = true;
    const duration = kind === "flag" ? 14 : 9;
    const pictures = items.map(
      (item) => `${id}/${item.id}.${kind === "photo" ? "jpg" : "svg"}`,
    );
    const hero = art[0] + ".svg";

    // Draw loaded art immediately. A late decode also refreshes a paused show.
    function image(path) {
      if (!images.has(path)) {
        const img = new Image();
        images.set(path, img);
        img.onload = () => {
          if (active && (still || time >= duration)) draw();
        };
        img.src = "img/" + path;
      }
      const img = images.get(path);
      return img.naturalWidth ? img : null;
    }

    function sprite(path, x, y, size, tilt = 0) {
      const img = image(path);
      if (!img) return;
      ctx.save();
      ctx.translate(x, y);
      ctx.rotate(tilt);
      ctx.drawImage(img, -size / 2, -size / 2, size, size);
      ctx.restore();
    }

    function oval(x, y, rx, ry, color) {
      ctx.fillStyle = color;
      ctx.beginPath();
      ctx.ellipse(x, y, rx, ry, 0, 0, tau);
      ctx.fill();
    }

    function line(x, y, endX, endY, width, color) {
      ctx.strokeStyle = color;
      ctx.lineWidth = width;
      ctx.beginPath();
      ctx.moveTo(x, y);
      ctx.lineTo(endX, endY);
      ctx.stroke();
    }

    function gloss(x, y, radius, color, transparent = false) {
      const light = ctx.createRadialGradient(
        x - radius * 0.36,
        y - radius * 0.44,
        0,
        x,
        y,
        radius,
      );
      light.addColorStop(0, "#FFFFFFF5");
      light.addColorStop(0.15, color);
      light.addColorStop(0.74, transparent ? "#F1FFFF11" : color);
      light.addColorStop(0.94, transparent ? "#FFFFFF55" : "#20132E55");
      light.addColorStop(1, "#FFFFFFDD");
      oval(x, y, radius, radius, light);
      oval(
        x - 0.34 * radius,
        y - 0.42 * radius,
        radius * 0.12,
        radius * 0.08,
        "#FFFFFFD9",
      );
    }

    function dust(count, bubbles = false) {
      for (let i = 0; i < count; i++) {
        const speed = 0.03 + 0.022 * wave(i * 0.26);
        const y = cycle(0.619 * i - speed * time) * h;
        const x = cycle(0.347 * i + 0.025 * wave(time / 6 + i * 0.41)) * w;
        const r = unit * (0.003 + 0.002 * wave(i * 0.71));
        if (bubbles) gloss(x, y, r * 4, "#DDFEFF55", true);
        else {
          oval(x, y, r * 2.4, r * 2.4, "#FFEFB426");
          oval(x, y, r, r, "#FFF3B6CA");
        }
      }
    }

    /* A pole pins the hoist. Project narrow strips of cloth, compressing
       the folds as they turn away from the light. A separate surface keeps
       the shading inside the artwork, even for Nepal and Ohio. */
    const cloth = document.createElement("canvas");
    if (kind === "flag") {
      cloth.width = 660;
      cloth.height = 1100;
    }
    const fabric = cloth.getContext("2d");
    const textures = new Map();
    function flag(path, x, top, size, phase) {
      const img = image(path);
      if (!img) return;
      if (!textures.has(path)) {
        const surface = document.createElement("canvas");
        surface.width = 640;
        surface.height = Math.round(
          (640 * img.naturalHeight) / img.naturalWidth,
        );
        surface
          .getContext("2d")
          .drawImage(img, 0, 0, surface.width, surface.height);
        textures.set(path, surface);
      }
      const tex = textures.get(path);
      const ratio = tex.width / tex.height;
      const width = Math.min(size, size * ratio * 0.78);
      const height = width / ratio;
      const pole = Math.max(size * 0.025, 3);
      const metal = ctx.createLinearGradient(x - pole / 2, 0, x + pole / 2, 0);
      ["#718498", "#FFFFFF", "#C9CED3", "#566377"].forEach((c, i) =>
        metal.addColorStop(i / 3, c),
      );
      line(x, top - pole, x, h + pole, pole, metal);
      gloss(x, top - pole * 1.6, pole, "#FAD66B");

      const slices = width > 200 ? 160 : 64;
      fabric.clearRect(0, 0, cloth.width, cloth.height);
      const light = fabric.createLinearGradient(0, 0, 640, 0);
      let left = 0;
      for (let j = 0; j < slices; j++) {
        const u = j / slices;
        const a = 8 * u - time * 3.2 + phase;
        const curl = Math.sin(a) + 0.28 * Math.sin(a * 2.3);
        const y = 88 + u * (30 + 30 * curl) + 8 * Math.sin(4 * u) * u;
        const right = left + (640 / slices) * (0.945 + 0.055 * Math.cos(a * 2));
        fabric.drawImage(
          tex,
          u * 640,
          0,
          640 / slices,
          tex.height,
          left,
          y,
          right - left + 1,
          tex.height * (1 + 0.048 * u * Math.cos(a)),
        );
        const normal = Math.cos(a) * 0.22 + Math.cos(a * 2.3) * 0.075;
        light.addColorStop(
          left / 640,
          normal > 0
            ? `rgba(5,16,48,${normal})`
            : `rgba(255,255,255,${-normal * 0.7})`,
        );
        left = right;
      }
      fabric.globalCompositeOperation = "source-atop";
      fabric.fillStyle = light;
      fabric.fillRect(0, 0, 660, 1100);
      fabric.globalCompositeOperation = "source-over";
      ctx.drawImage(
        cloth,
        x + pole * 0.32,
        top - (width * 88) / 640,
        (width * 660) / 640,
        (width * 1100) / 640,
      );
      for (const y of [top, top + height])
        oval(x, y, pole * 0.75, pole * 0.36, "#EFD697");
    }

    function flags() {
      const usa = id === "flags-usa";
      const size = Math.min(w * 0.61, h * 0.46);
      const count = Math.ceil(w / size);
      const distance = (w + size) / count;
      const travel = time / duration;
      for (let i = 0; i < count + 2; i++) {
        const x = ((i - 0.55 + 0.15 * wave(time / 10)) * w) / (count + 1);
        flag(
          pictures[(i + 3) % items.length],
          x,
          h * (usa ? 0.38 : 0.5) + 0.055 * h * wave(i * 0.32),
          size * 0.46,
          i,
        );
      }
      const spacing = Math.min(size * 1.15, distance);
      const offset = (items.length - 1) * travel;
      for (let i = -count; i < items.length + count; i++) {
        const x = (w - size) * 0.5 + (i - offset) * spacing;
        if (x < -size || x > w) continue;
        const index = (i + items.length * count) % items.length;
        flag(
          pictures[index],
          x,
          h * (usa ? 0.27 : 0.31) + 0.034 * h * wave(i * 0.36),
          size,
          i * 1.5,
        );
      }
    }

    function nightSky() {
      // Blend the dark space around the planet photos into an opaque sky.
      const galaxy = ctx.createRadialGradient(
        0.64 * w,
        0.76 * h,
        0,
        0.64 * w,
        0.76 * h,
        Math.max(w, h) * 0.8,
      );
      galaxy.addColorStop(0, "#5E4277");
      galaxy.addColorStop(0.48, "#172855");
      galaxy.addColorStop(1, "#050F24");
      ctx.fillStyle = galaxy;
      ctx.fillRect(0, 0, w, h);
      for (let i = 0; i < 180; i++) {
        const r = unit * (0.0017 + 0.0009 * wave(0.273 * i));
        const x = w * cycle(i * 0.611 + 0.006 * time);
        const y = h * cycle(i * 0.373 + 0.01 * wave(i * 0.6));
        oval(x, y, r, r, "#EBF4FFCC");
      }
      if (id === "bedtime") {
        sprite(
          hero,
          0.5 * w,
          0.48 * h + 0.025 * unit * wave(time / 6),
          unit * 0.37,
          0.07 * wave(time / 5),
        );
        for (let i = 0; i < 9; i++) {
          const a = i / 9 + time / 30;
          sprite(
            "shapes/star.svg",
            w / 2 + unit * 0.38 * wave(a),
            h / 2 + unit * 0.227 * wave(a + 0.25),
            unit * 0.085,
            0.4 * wave(a),
          );
        }
      } else {
        const planets = ["neptune", "jupiter", "saturn", "earth"];
        ctx.globalCompositeOperation = "screen";
        planets.forEach((planet, i) => {
          const z = i / planets.length + time / 26;
          const depth = 1 + wave(z + 0.25) * 0.55;
          sprite(
            "planets/" + planet + ".jpg",
            w / 2 + w * 0.37 * wave(z),
            h / 2 + unit * 0.092 * wave(z + 0.25),
            unit * (planet === "saturn" ? 0.36 : 0.26) * depth,
            -0.19,
          );
        });
        ctx.globalCompositeOperation = "source-over";
      }
    }

    function dino(x, ground, size, step, color) {
      ctx.save();
      ctx.translate(x, ground);
      ctx.scale(size, size);
      oval(0, 0, 0.58, 0.043, "#2D190F55");
      const bob = 0.022 * wave(step * 2);
      const feet = (side, paint) => {
        for (const hip of [-0.23, 0.22]) {
          const gait = step + side + (hip > 0 ? 0.4 : 0);
          const foot = hip + 0.11 * wave(gait);
          const rise = 0.09 * Math.max(0, wave(gait + 0.25));
          const knee = hip + 0.06 * wave(gait) + 0.065 * Math.sign(hip);
          line(hip, bob - 0.4, knee, -0.23 - rise, 0.14, paint);
          line(knee, -0.23 - rise, foot, -0.07 - rise, 0.12, paint);
          oval(foot + 0.02, -0.055 - rise, 0.083, 0.055, paint);
        }
      };
      feet(0.5, "#32635A");
      ctx.translate(0, bob);
      ctx.fillStyle = color;
      ctx.beginPath();
      ctx.moveTo(-0.14, -0.7);
      ctx.bezierCurveTo(
        -0.5,
        -0.71,
        -0.78,
        -0.19,
        -1.32,
        -0.41 + 0.1 * wave(step / 2),
      );
      ctx.quadraticCurveTo(-0.94, -0.094, -0.2, -0.31);
      ctx.fill();
      oval(0, -0.49, 0.44, 0.28, color);
      const head = 0.6 + 0.04 * wave(step);
      ctx.strokeStyle = color;
      ctx.lineWidth = 0.18;
      ctx.beginPath();
      ctx.moveTo(0.24, -0.48);
      ctx.bezierCurveTo(0.51, -0.55, head - 0.15, -1.12, head, -1.16);
      ctx.stroke();
      oval(head + 0.09, -1.19, 0.21, 0.14, color);
      oval(head + 0.06, -1.22, 0.039, 0.05, "#FFF");
      oval(head + 0.076, -1.215, 0.023, 0.033, "#182636");
      oval(head + 0.24, -1.21, 0.017, 0.012, "#273946");
      ctx.beginPath();
      ctx.arc(head + 0.195, -1.155, 0.074, 0.44, 2.43);
      ctx.strokeStyle = "#305556";
      ctx.lineWidth = 0.012;
      ctx.stroke();
      for (let i = 0; i < 6; i++)
        oval(
          i * 0.095 - 0.23,
          -0.64 + 0.028 * wave(i * 0.4),
          0.034,
          0.039,
          "#D8EE84",
        );
      ctx.translate(0, -bob);
      feet(0, color);
      ctx.restore();
    }

    function parade() {
      const dinosaurs = id === "dinosaurs";
      const size = unit * (dinosaurs ? 0.31 : 0.23);
      const spacing = size * (dinosaurs ? 2.1 : 1.6);
      // Give the feet and wheels a common ground plane at every aspect ratio.
      const ground = dinosaurs ? 0.69 * h : 0.56 * h + size * 0.4;
      const field = ctx.createLinearGradient(0, ground - 0.12 * unit, 0, h);
      field.addColorStop(0, "#96B35100");
      field.addColorStop(0.19, "#91AF51");
      field.addColorStop(1, "#304F27");
      ctx.fillStyle = field;
      ctx.fillRect(0, ground - 0.12 * unit, w, h);
      if (id === "toys") {
        for (let i = 0; i < w; i += size * 0.26)
          line(i, ground, i, ground + size * 0.1, size * 0.16, "#834E37");
        line(
          0,
          ground + 0.01 * size,
          w,
          ground + 0.01 * size,
          size * 0.05,
          "#33415A",
        );
        line(0, ground, w, ground, size * 0.022, "#E4E8EC");
      }
      if (id === "vehicles") {
        line(
          0,
          ground + size * 0.05,
          w,
          ground + size * 0.05,
          size * 0.42,
          "#505969",
        );
        for (let i = 0; i < w; i += size * 0.64)
          line(
            i,
            ground + size * 0.15,
            i + size * 0.34,
            ground + size * 0.15,
            size * 0.035,
            "#FFDB6A",
          );
      }
      for (let i = -2; i < Math.ceil(w / spacing) + 1; i++) {
        const x = (i + cycle(time / (dinosaurs ? 3.5 : 2.4))) * spacing;
        const n = i - Math.floor(time / (dinosaurs ? 3.5 : 2.4)) + 30;
        if (dinosaurs) {
          dino(
            x,
            h * 0.69,
            size * (n % 2 ? 1 : 0.68),
            time * 0.83 + n * 0.3,
            n % 2 ? "#419F80" : "#90C954",
          );
        } else {
          const y = 0.56 * h;
          oval(x, y + 0.4 * size, size * 0.45, size * 0.05, "#28183355");
          if (id === "toys" && n % 5 === 1) {
            sprite("toys/train.svg", x, y - size * 0.08, 1.2 * size);
            for (let puff = 0; puff < 4; puff++) {
              const age = cycle(time * 0.43 + puff / 4);
              const radius = (0.068 + age * 0.08) * size;
              oval(
                x + size * (0.28 - age * 0.63),
                y - size * (0.52 + age * 0.68),
                radius,
                radius,
                `rgba(255,255,255,${0.85 - age * 0.8})`,
              );
            }
          } else if (id === "toys") {
            line(
              x,
              y + size * 0.17,
              x + spacing,
              y + size * 0.17,
              size * 0.05,
              "#635066",
            );
            sprite(
              pictures[n % items.length],
              x,
              y - size * 0.28 + size * 0.025 * wave(time),
              size * 0.84,
            );
            line(
              x - 0.51 * size,
              y + size * 0.12,
              x + 0.52 * size,
              y + size * 0.12,
              size * 0.25,
              colors[n % 7],
            );
          } else {
            sprite(
              ["toys/car.svg", "toys/train.svg"][n % 2],
              x,
              y - 0.03 * size,
              size * 1.1,
            );
          }
          for (const side of [-1, 1]) {
            const hub = x + side * size * 0.29;
            const cy = y + size * 0.27;
            oval(hub, cy, size * 0.14, size * 0.14, "#192339");
            gloss(hub, cy, size * 0.087, "#AED8EE");
            line(
              hub,
              cy,
              hub + size * 0.07 * wave(time * 0.75),
              cy - size * 0.07 * wave(time * 0.75 + 0.25),
              0.023 * size,
              "#425067",
            );
          }
        }
      }
    }

    function balloons() {
      const count = id === "explorers" ? 5 : items.length;
      for (let i = 0; i < count; i++) {
        const t = cycle(i / count + time * 0.077);
        const x =
          w *
          (0.14 + 0.72 * cycle(i * 0.618 + 0.04 + 0.035 * wave(time / 8 + i)));
        const y = h * (1.24 - t * 1.6);
        const r = unit * (id === "explorers" ? 0.112 : 0.093);
        const color = colors[i % colors.length];
        if (id === "explorers") {
          for (const side of [-1, 1])
            line(
              x + side * r * 0.67,
              y,
              x + side * r * 0.22,
              y + r * 1.52,
              2,
              "#373148",
            );
          ctx.fillStyle = "#A8653B";
          ctx.fillRect(x - 0.22 * r, y + 1.45 * r, r * 0.44, r * 0.32);
          for (let j = 0; j < 5; j++)
            oval(x, y, r * (1 - j * 0.2), r * 1.05, j % 2 ? "#FFE2A6" : color);
          gloss(x, y, r, "#FFFFFF35", true);
        } else {
          line(
            x,
            y,
            x + r * 0.17 * wave(time / 4),
            y + r * 1.89,
            2,
            "#FFFFFFB0",
          );
          gloss(x, y, r, color);
          ctx.fillStyle = "#262340";
          ctx.font = `800 ${r}px "Baloo 2",sans-serif`;
          ctx.fillText(i + 1, x, y + 0.34 * r);
        }
      }
    }

    function garden() {
      const vegetable = id === "vegetables";
      const step = Math.min(0.18 * unit, w / (items.length + 1));
      if (vegetable) {
        oval(w / 2, 0.69 * h, step * 3.5, step * 0.4, "#854E29");
      } else {
        const x = w * 0.5;
        ctx.fillStyle = "#B56C30";
        ctx.beginPath();
        ctx.roundRect(
          x - unit * 0.22,
          0.59 * h,
          unit * 0.44,
          0.13 * h,
          [8, 8, 45, 45],
        );
        ctx.fill();
        line(
          x - unit * 0.23,
          h * 0.59,
          x + unit * 0.23,
          h * 0.59,
          unit * 0.036,
          "#EEAA47",
        );
      }
      pictures.forEach((pic, i) => {
        const x = w / 2 + (i - (items.length - 1) * 0.5) * step;
        if (vegetable) {
          const progress = ease(time - i * 0.45);
          if (!progress) return;
          const y = h * (0.69 - progress * (0.19 - 0.058 * wave(i * 0.36)));
          line(x, y, x, 0.69 * h, 0.014 * unit, "#6DA350");
          oval(
            x + 0.22 * step,
            y + 0.09 * h * progress,
            step * 0.26 * progress,
            step * 0.12 * progress,
            "#9BD565",
          );
          sprite(pic, x, y, progress * step, 0.1 * wave(time / 3 + i));
        } else {
          const t = cycle((time + i * 1.5) / 9);
          sprite(
            pic,
            x + (w / 2 - x) * t,
            h * (0.62 - Math.sin(t * Math.PI) * 0.34),
            step * (0.68 + 0.44 * wave(t / 2)),
            t * tau,
          );
        }
      });
    }

    function rainbow() {
      const radius = Math.min(w * 0.44, h * 0.44);
      ctx.save();
      ctx.translate(w / 2, h * 0.68);
      colors.forEach((color, i) => {
        if (time < i * 0.15) return;
        ctx.beginPath();
        ctx.strokeStyle = color;
        ctx.lineWidth = 0.056 * radius;
        ctx.arc(
          0,
          0,
          radius * (1 - i * 0.055),
          Math.PI,
          Math.PI * (1 + ease((time - i * 0.15) / 4)),
        );
        ctx.stroke();
      });
      ctx.restore();
      sprite(
        "badges/sun.svg",
        w / 2,
        h * 0.68 - radius * 0.26,
        unit * 0.19,
        time / 12 - 0.3,
      );
    }

    function goal() {
      const x = w * 0.5,
        y = h * 0.32,
        size = unit * 0.53;
      const grass = ctx.createLinearGradient(0, y + size * 0.29, 0, h);
      grass.addColorStop(0, "#B3D98C");
      grass.addColorStop(0.34, "#55A560");
      grass.addColorStop(1, "#106E60");
      ctx.fillStyle = grass;
      ctx.fillRect(0, y + size * 0.29, w, h);
      for (let i = 0; i < 12; i++) {
        const y1 = y + size * 0.29 + i ** 2 * h * 0.006;
        ctx.fillStyle = "#16704129";
        ctx.fillRect(0, y1, w, h * 0.006 * (i + 0.5));
      }
      line(0, y + size * 0.5, w, y + size * 0.5, 0.004 * unit, "#FFFFFFCB");
      for (const side of [-1, 1]) {
        line(
          x + side * size * 0.64,
          y + size * 0.5,
          x + side * size * 0.95,
          h * 0.75,
          unit * 0.005,
          "#FFFBE8",
        );
      }
      line(
        x - size * 0.95,
        h * 0.75,
        x + size * 0.95,
        h * 0.75,
        unit * 0.005,
        "#FFFBE8",
      );
      for (let i = 0; i <= 14; i++) {
        const f = i / 14;
        line(
          x - size / 2,
          y + (f * size) / 2,
          x + size / 2,
          y + (f * size) / 2,
          1.4,
          "#FFFFFF96",
        );
        line(
          x - size / 2 + f * size,
          y,
          x - size / 2 + f * size,
          y + size / 2,
          1.4,
          "#FFFFFF96",
        );
      }
      for (const side of [-1, 1])
        line(
          x + (side * size) / 2,
          y,
          x + (side * size) / 2,
          y + size / 2,
          8,
          "white",
        );
      line(x - size / 2, y, x + size / 2, y, 8, "white");
      const t = ease((time - 0.5) / 4.8);
      const bx = x - unit * 0.33 * (1 - t);
      oval(bx, h * (0.71 - t * 0.14), unit * 0.088, unit * 0.018, "#15283744");
      const goalY = y + size * 0.4;
      sprite(
        hero,
        bx,
        h * 0.65 * (1 - t) + goalY * t - 0.19 * unit * Math.sin(t * Math.PI),
        unit * (0.23 - 0.14 * t),
        t * tau,
      );
    }

    function concert() {
      const size = Math.min(w / 13, h / 11);
      for (let i = 0; i < 12; i++) {
        const activeKey = Math.floor(time * 2.5 + 0.4) % 12 === i;
        const x = w / 2 + (i - 6) * size;
        ctx.fillStyle = activeKey ? colors[i % 7] : "#FFFAEB";
        ctx.beginPath();
        ctx.roundRect(
          x,
          h * 0.54,
          size * 0.96,
          size * (activeKey ? 2.25 : 2.4),
          5,
        );
        ctx.fill();
        if (![0, 3, 7, 10].includes(i)) {
          ctx.fillStyle = "#242747";
          ctx.fillRect(x - 0.29 * size, h * 0.54, 0.58 * size, size * 1.38);
        }
        const t = cycle((time - i * 0.4) / 4.8);
        ctx.globalAlpha = 1 - t;
        sprite(
          hero,
          x + 0.5 * size + size * 0.35 * wave(t),
          h * (0.47 - t * 0.28),
          unit * 0.107,
          0.45 * wave(t),
        );
        ctx.globalAlpha = 1;
      }
    }

    function castle() {
      const block = unit * 0.049;
      const towers = [6, 6, 4, 4, 8, 8, 4, 4, 6, 6];
      towers.forEach((height, col) => {
        const x = w / 2 + (col - 5) * block;
        for (let row = 0; row < height; row++) {
          const t = ease((time - 0.28 * row - 0.09 * col) / 0.8);
          if (!t) continue;
          const y = h * 0.69 - (row + 1) * block - h * (1 - t);
          ctx.fillStyle = (row + col) % 2 ? "#FFDA84" : "#FFB85E";
          ctx.fillRect(x, y, block - 1, block - 1);
          if (row === height - 1 && height > 4 && col % 2 === 0) {
            ctx.fillStyle = "#D8435C";
            ctx.beginPath();
            ctx.moveTo(x - block * 0.2, y);
            ctx.lineTo(x + block, y - block * 1.4);
            ctx.lineTo(x + block * 2.2, y);
            ctx.fill();
          }
        }
      });
      sprite(hero, w * 0.5, h * 0.67, block * 3, wave(time * 0.8) * 0.51);
    }

    function gallery() {
      const size = unit * 0.33;
      const offset = time / 2;
      const span = Math.ceil(w / size / 2) + 1;
      for (let i = -span; i <= span; i++) {
        const index =
          (i + Math.floor(offset) + items.length * span) % items.length;
        const pos = i - cycle(offset);
        const scale = 1 - 0.24 * clamp(Math.abs(pos));
        const x = w * 0.5 + pos * size;
        const y = h * 0.5 + (1 - scale) * size * 0.42;
        ctx.save();
        ctx.translate(x, y);
        ctx.rotate(0.09 * Math.sin(pos));
        ctx.scale(scale, scale);
        ctx.fillStyle = "white";
        ctx.fillRect(-size * 0.49, -size * 0.49, size * 0.98, size * 1.08);
        sprite(pictures[index], 0, 0, size * 0.92);
        ctx.fillStyle = "#24263C";
        ctx.font = `800 ${size * 0.094}px "Baloo 2",sans-serif`;
        ctx.fillText(items[index].name, 0, size * 0.56, size * 0.93);
        ctx.restore();
      }
    }

    function carousel() {
      const bubbles = id === "scientists";
      const letters = id === "letters";
      for (let i = 0; i < items.length; i++) {
        const t = i / items.length + time * 0.055;
        const x = w * 0.5 + unit * 0.39 * wave(t);
        const y = h * 0.5 + unit * (letters ? 0.08 : 0.18) * wave(t + 0.25);
        const size = unit * (0.16 + 0.03 * wave(t + 0.25));
        if (letters) {
          ctx.font = `800 ${size}px "Baloo 2",sans-serif`;
          ctx.lineWidth = 0.09 * size;
          ctx.strokeStyle = "white";
          ctx.strokeText(items[i].glyph, x, y + 0.25 * size);
          ctx.fillStyle = items[i].color;
          ctx.fillText(items[i].glyph, x, y + 0.25 * size);
        } else if (id === "shapes") {
          sprite(pictures[i], x, y, size, wave(t) * 0.25);
        } else {
          gloss(
            x,
            y,
            size * 0.5,
            bubbles ? colors[i % 7] + "AF" : items[i].color,
            bubbles,
          );
        }
      }
      if (!letters)
        sprite(hero, w / 2, h * 0.5, unit * 0.21, 0.16 * wave(time / 5));
    }

    // Two small fans of paper curls frame the action and settle after one arc.
    function streamers() {
      if (still || time > 3.6) return;
      for (const side of [-1, 1]) {
        for (let i = 0; i < 18; i++) {
          const t = (time - (i % 3) * 0.16) / 3.2;
          if (t < 0 || t >= 1) continue;
          const drift =
            t * (0.17 + 0.12 * wave(i * 0.41)) +
            t * 0.02 * wave(2 * t + i * 0.54);
          const height = 0.45 + 0.25 * wave(i * 0.27);
          ctx.save();
          ctx.translate(
            (side < 0 ? drift : 1 - drift) * w,
            h * (0.91 - 4 * t * (1 - t) * height + 0.14 * t),
          );
          ctx.rotate(side * (t * 4 + i));
          ctx.globalAlpha = 0.93 * clamp((1 - t) * 5);
          const size = Math.max(7, 0.014 * unit);
          if (i % 3) {
            ctx.fillStyle = colors[i % 7];
            ctx.fillRect(
              0,
              0,
              size * (0.6 + 0.34 * wave(t * 1.5 + i / 6)),
              size * 1.7,
            );
          } else {
            ctx.scale(size, size);
            ctx.beginPath();
            ctx.moveTo(0, 0);
            ctx.bezierCurveTo(-2, 1, 2, 2, 0, 3.6);
            ctx.strokeStyle = i % 2 ? level.theme[1] : "#FFD659";
            ctx.lineWidth = 0.5;
            ctx.stroke();
          }
          ctx.restore();
        }
      }
    }

    function draw() {
      if (!w || !h) return;
      ctx.clearRect(0, 0, w, h);
      if (film) {
        if (id === "ocean") dust(28, true);
        else dust(id === "birds" ? 14 : 30);
        streamers();
        return;
      }
      if (kind === "flag") flags();
      else if (space.includes(id)) nightSky();
      else if (["toys", "vehicles", "dinosaurs"].includes(id)) parade();
      else if (id === "fruit" || id === "vegetables") garden();
      else if (id === "explorers" || id === "numbers") balloons();
      else if (id === "weather") rainbow();
      else if (id === "instruments") concert();
      else if (id === "sports") goal();
      else if (id === "tools") castle();
      else if (id === "landmarks") gallery();
      else carousel();
      dust(40, id === "scientists");
      streamers();
    }

    function resize() {
      w = root.clientWidth;
      h = root.clientHeight;
      unit = Math.min(w, h);
      const ratio = Math.min(devicePixelRatio, 2, 1920 / Math.max(w, h));
      canvas.width = w * ratio;
      canvas.height = h * ratio;
      ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
      ctx.textAlign = "center";
      ctx.lineCap = "round";
      draw();
    }

    function animate(now) {
      startTime ??= now;
      time = Math.min(duration, (now - startTime) / 1000);
      if (now - lastTime >= 1000 / 32 || time === duration) {
        draw();
        lastTime = now;
      }
      if (time < duration) frame = requestAnimationFrame(animate);
    }

    resize();
    window.addEventListener("resize", resize);
    if (!still) frame = requestAnimationFrame(animate);
    dispose = () => {
      active = false;
      cancelAnimationFrame(frame);
      window.removeEventListener("resize", resize);
      if (video) {
        video.pause();
        video.removeAttribute("src");
        video.load();
      }
      root.replaceChildren();
      root.style.backgroundImage = "";
    };
  }

  return { start, stop };
})();
