/* =========================================================
   Three.js banner — a modern red-lacquer balance
   Black structure, vermilion surfaces and a single ordered orbit.
   ========================================================= */

(function () {
  "use strict";

  var canvas = document.getElementById("banner-canvas");
  var stage = document.querySelector("[data-banner]");

  if (!canvas || !stage) return;

  function enterFallback() {
    canvas.classList.add("is-unavailable");
    stage.classList.add("is-fallback");
  }

  if (!window.THREE) {
    enterFallback();
    return;
  }

  var reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
  var renderer;
  var scene;
  var camera;
  var root;
  var balance;
  var crossbeam;
  var pans = [];
  var orbitRing;
  var fineRing;
  var particles;
  var redParticles;
  var clock;
  var frameId = 0;
  var running = false;
  var visible = true;
  var live = false;
  var width = 0;
  var height = 0;
  var pointerX = 0;
  var pointerY = 0;
  var smoothX = 0;
  var smoothY = 0;

  try {
    renderer = new THREE.WebGLRenderer({
      canvas: canvas,
      alpha: true,
      antialias: true,
      powerPreference: "high-performance"
    });
  } catch (error) {
    enterFallback();
    return;
  }

  renderer.setClearColor(0x000000, 0);
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.06;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;

  scene = new THREE.Scene();
  camera = new THREE.PerspectiveCamera(38, 1, 0.1, 50);
  camera.position.set(0, 0.15, 7.95);

  clock = new THREE.Clock();

  /* Clean gallery light */
  scene.add(new THREE.AmbientLight(0xffffff, 1.35));

  var keyLight = new THREE.DirectionalLight(0xffffff, 3.7);
  keyLight.position.set(-4, 6, 6);
  keyLight.castShadow = true;
  keyLight.shadow.mapSize.set(1024, 1024);
  keyLight.shadow.camera.left = -5;
  keyLight.shadow.camera.right = 5;
  keyLight.shadow.camera.top = 5;
  keyLight.shadow.camera.bottom = -5;
  keyLight.shadow.camera.near = 0.5;
  keyLight.shadow.camera.far = 22;
  keyLight.shadow.bias = -0.0007;
  scene.add(keyLight);

  var fillLight = new THREE.DirectionalLight(0xfff4ef, 1.9);
  fillLight.position.set(5, -1, 5);
  scene.add(fillLight);

  var rimLight = new THREE.PointLight(0xffd6d0, 32, 20, 2);
  rimLight.position.set(-5, 1, -3);
  scene.add(rimLight);

  var topLight = new THREE.PointLight(0xffffff, 20, 16, 2);
  topLight.position.set(2, 5, 2);
  scene.add(topLight);

  /* Materials */
  var redMaterial = new THREE.MeshPhysicalMaterial({
    color: 0xb61914,
    roughness: 0.26,
    metalness: 0.18,
    clearcoat: 0.8,
    clearcoatRoughness: 0.12,
    emissive: 0x190201,
    emissiveIntensity: 0.2,
    sheen: 0.12,
    sheenColor: new THREE.Color(0xffd9d2),
    sheenRoughness: 0.55
  });

  var blackMaterial = new THREE.MeshStandardMaterial({
    color: 0x111111,
    roughness: 0.34,
    metalness: 0.55
  });

  var blackSoftMaterial = new THREE.MeshStandardMaterial({
    color: 0x1b1b1b,
    roughness: 0.48,
    metalness: 0.32
  });

  /* Root */
  root = new THREE.Group();
  root.position.set(0, 0.2, 0);
  root.rotation.set(0, -0.35, 0);
  root.scale.setScalar(0.94);
  scene.add(root);

  balance = new THREE.Group();
  root.add(balance);

  /* Base and stem */
  var base = new THREE.Mesh(
    new THREE.CylinderGeometry(0.74, 0.9, 0.13, 64),
    blackMaterial
  );
  base.position.y = -1.87;
  base.castShadow = true;
  base.receiveShadow = true;
  balance.add(base);

  var baseRing = new THREE.Mesh(
    new THREE.TorusGeometry(0.83, 0.012, 8, 140),
    new THREE.MeshBasicMaterial({ color: 0xd21f1a, transparent: true, opacity: 0.7 })
  );
  baseRing.rotation.x = Math.PI / 2;
  baseRing.position.y = -1.79;
  balance.add(baseRing);

  var baseInset = new THREE.Mesh(
    new THREE.CylinderGeometry(0.52, 0.6, 0.035, 64),
    blackSoftMaterial
  );
  baseInset.position.y = -1.795;
  balance.add(baseInset);

  var stem = new THREE.Mesh(
    new THREE.CylinderGeometry(0.045, 0.075, 3.05, 24),
    redMaterial
  );
  stem.position.y = -0.24;
  stem.castShadow = true;
  balance.add(stem);

  var stemTop = new THREE.Mesh(
    new THREE.SphereGeometry(0.105, 24, 24),
    redMaterial
  );
  stemTop.position.y = 1.29;
  stemTop.castShadow = true;
  balance.add(stemTop);

  /* Crossbeam */
  crossbeam = new THREE.Group();
  crossbeam.position.y = 1.1;
  balance.add(crossbeam);

  var beam = new THREE.Mesh(
    new THREE.CylinderGeometry(0.042, 0.055, 2.8, 20),
    blackMaterial
  );
  beam.rotation.z = Math.PI / 2;
  beam.castShadow = true;
  crossbeam.add(beam);

  var beamCapGeometry = new THREE.SphereGeometry(0.085, 20, 20);
  [-1.4, 1.4].forEach(function (x) {
    var cap = new THREE.Mesh(beamCapGeometry, redMaterial);
    cap.position.x = x;
    cap.castShadow = true;
    crossbeam.add(cap);
  });

  var pivot = new THREE.Mesh(
    new THREE.TorusGeometry(0.19, 0.022, 10, 56),
    redMaterial
  );
  pivot.rotation.x = Math.PI / 2;
  pivot.position.y = 0.02;
  crossbeam.add(pivot);

  /* Pans, with three fine cords each */
  function createPan(x) {
    var pan = new THREE.Group();
    pan.position.set(x, -0.42, 0);

    var bowl = new THREE.Mesh(
      new THREE.CylinderGeometry(0.5, 0.39, 0.085, 56),
      redMaterial
    );
    bowl.castShadow = true;
    bowl.receiveShadow = true;
    pan.add(bowl);

    var rim = new THREE.Mesh(
      new THREE.TorusGeometry(0.5, 0.013, 8, 80),
      new THREE.MeshBasicMaterial({ color: 0x86100c })
    );
    rim.rotation.x = Math.PI / 2;
    rim.position.y = 0.045;
    pan.add(rim);

    var cordMaterial = new THREE.MeshBasicMaterial({ color: 0x111111 });
    [-0.38, 0, 0.38].forEach(function (dx) {
      var startX = dx * 1.9;
      var cord = new THREE.Mesh(
        new THREE.CylinderGeometry(0.006, 0.006, 1.52, 6),
        cordMaterial
      );
      cord.position.set(startX, 0.83, 0);
      cord.rotation.z = startX > 0 ? -0.075 : startX < 0 ? 0.075 : 0;
      pan.add(cord);
    });

    var hanger = new THREE.Mesh(
      new THREE.SphereGeometry(0.045, 16, 16),
      blackMaterial
    );
    hanger.position.set(0, 1.58, 0);
    pan.add(hanger);

    balance.add(pan);
    pans.push(pan);
    return pan;
  }

  createPan(-1.4);
  createPan(1.4);

  /* A quiet orbit around the object */
  orbitRing = new THREE.Mesh(
    new THREE.TorusGeometry(2.42, 0.009, 8, 240),
    new THREE.MeshStandardMaterial({
      color: 0x111111,
      roughness: 0.4,
      metalness: 0.5
    })
  );
  orbitRing.rotation.set(1.12, 0.08, -0.18);
  orbitRing.castShadow = true;
  root.add(orbitRing);

  fineRing = new THREE.Mesh(
    new THREE.TorusGeometry(2.72, 0.005, 6, 230),
    new THREE.MeshBasicMaterial({
      color: 0xd21f1a,
      transparent: true,
      opacity: 0.32
    })
  );
  fineRing.rotation.set(-0.65, 0.48, 0.95);
  root.add(fineRing);

  var nodeMaterial = new THREE.MeshStandardMaterial({
    color: 0x111111,
    roughness: 0.35,
    metalness: 0.4
  });

  [[2.42, 0.1, 0.04], [1.5, 1.86, 0.2]].forEach(function (position, index) {
    var node = new THREE.Mesh(
      new THREE.SphereGeometry(index === 0 ? 0.05 : 0.035, 16, 16),
      nodeMaterial
    );
    node.position.set(position[0], position[1], position[2]);
    node.castShadow = true;
    root.add(node);
  });

  /* Grounding shadow */
  var shadowPlane = new THREE.Mesh(
    new THREE.PlaneGeometry(12, 12),
    new THREE.ShadowMaterial({ color: 0x111111, opacity: 0.1 })
  );
  shadowPlane.rotation.x = -Math.PI / 2;
  shadowPlane.position.y = -1.96;
  shadowPlane.receiveShadow = true;
  scene.add(shadowPlane);

  /* Dust */
  function createDust(count, color, size, opacity, spread) {
    var positions = new Float32Array(count * 3);
    for (var i = 0; i < count; i += 1) {
      var theta = Math.random() * Math.PI * 2;
      var phi = Math.acos(2 * Math.random() - 1);
      var radius = spread[0] + Math.random() * (spread[1] - spread[0]);
      positions[i * 3] = Math.sin(phi) * Math.cos(theta) * radius;
      positions[i * 3 + 1] = Math.cos(phi) * radius * 0.78;
      positions[i * 3 + 2] = Math.sin(phi) * Math.sin(theta) * radius * 0.48;
    }

    var geometry = new THREE.BufferGeometry();
    geometry.setAttribute("position", new THREE.BufferAttribute(positions, 3));

    return new THREE.Points(
      geometry,
      new THREE.PointsMaterial({
        color: color,
        size: size,
        sizeAttenuation: true,
        transparent: true,
        opacity: opacity,
        depthWrite: false
      })
    );
  }

  particles = createDust(window.innerWidth < 760 ? 240 : 380, 0x171717, 0.02, 0.24, [3.4, 6.4]);
  particles.rotation.z = 0.15;
  scene.add(particles);

  redParticles = createDust(60, 0xd21f1a, 0.026, 0.42, [2.9, 5.8]);
  redParticles.rotation.z = -0.55;
  scene.add(redParticles);

  /* Render */
  function markLive() {
    if (live) return;
    live = true;
    stage.classList.add("is-live");
  }

  function renderFrame(time) {
    root.rotation.y = -0.35 + time * 0.075 + smoothX * 0.18;
    root.rotation.x = Math.sin(time * 0.3) * 0.025 + smoothY * 0.04;

    balance.rotation.z = Math.sin(time * 0.38) * 0.012;

    crossbeam.rotation.z = Math.sin(time * 0.45) * 0.018;

    pans.forEach(function (pan, index) {
      pan.position.y = -0.42 + Math.sin(time * 0.55 + index * Math.PI) * 0.012;
      pan.rotation.z = Math.sin(time * 0.45) * 0.018;
    });

    orbitRing.rotation.z = -0.18 + time * 0.07;
    orbitRing.rotation.y = 0.08 + Math.sin(time * 0.24) * 0.03;
    fineRing.rotation.z = 0.95 - time * 0.05;

    particles.rotation.y = time * 0.011;
    redParticles.rotation.y = -time * 0.014;

    camera.position.x = smoothX * 0.2;
    camera.position.y = 0.15 - smoothY * 0.12;
    camera.lookAt(0, 0.05, 0);

    renderer.render(scene, camera);
    markLive();
  }

  function tick() {
    if (!running) return;
    frameId = window.requestAnimationFrame(tick);
    var time = clock.getElapsedTime();
    smoothX += (pointerX - smoothX) * 0.045;
    smoothY += (pointerY - smoothY) * 0.045;
    renderFrame(time);
  }

  function start() {
    if (running || reduceMotion.matches) return;
    running = true;
    clock.start();
    tick();
  }

  function stop() {
    running = false;
    window.cancelAnimationFrame(frameId);
  }

  function renderStill() {
    renderer.render(scene, camera);
    markLive();
  }

  function resize() {
    var rect = stage.getBoundingClientRect();
    var nextWidth = Math.max(1, Math.round(rect.width));
    var nextHeight = Math.max(1, Math.round(rect.height));

    if (nextWidth === width && nextHeight === height) return;
    width = nextWidth;
    height = nextHeight;

    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, width < 780 ? 1.5 : 2));
    renderer.setSize(width, height, false);
    camera.aspect = width / height;
    camera.fov = width < 360 ? 45 : width < 760 ? 42 : 38;
    camera.updateProjectionMatrix();

    if (reduceMotion.matches) renderStill();
  }

  window.addEventListener(
    "pointermove",
    function (event) {
      if (event.pointerType === "touch") return;
      pointerX = (event.clientX / window.innerWidth) * 2 - 1;
      pointerY = (event.clientY / window.innerHeight) * 2 - 1;
    },
    { passive: true }
  );

  document.addEventListener("pointerleave", function () {
    pointerX = 0;
    pointerY = 0;
  });

  if ("IntersectionObserver" in window) {
    var bannerObserver = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          visible = entry.isIntersecting;
          if (visible && !document.hidden) {
            start();
          } else {
            stop();
          }
        });
      },
      { threshold: 0.02 }
    );
    bannerObserver.observe(stage);
  }

  document.addEventListener("visibilitychange", function () {
    if (document.hidden) {
      stop();
    } else if (visible) {
      start();
    }
  });

  if ("ResizeObserver" in window) {
    var resizeObserver = new ResizeObserver(resize);
    resizeObserver.observe(stage);
  } else {
    window.addEventListener("resize", resize, { passive: true });
  }

  resize();

  if (reduceMotion.matches) {
    renderStill();
  } else {
    start();
  }

  if (typeof reduceMotion.addEventListener === "function") {
    reduceMotion.addEventListener("change", function (event) {
      pointerX = 0;
      pointerY = 0;
      smoothX = 0;
      smoothY = 0;
      if (event.matches) {
        stop();
        renderStill();
      } else if (visible) {
        start();
      }
    });
  }

  canvas.addEventListener("webglcontextlost", function (event) {
    event.preventDefault();
    stop();
    enterFallback();
  });
})();
