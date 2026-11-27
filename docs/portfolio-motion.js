(() => {
  const section = document.querySelector(".projects-section");
  const canvas = document.querySelector("[data-epoch-canvas]");
  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
  const coarsePointer = window.matchMedia("(pointer: coarse)");
  const mobileViewport = window.matchMedia("(max-width: 760px)");

  const epochs = [
    { id: "classical", title: "Antichità classica", image: "assets/arte.jpeg" },
    { id: "renaissance", title: "Rinascimento", image: "assets/donna.jpeg" },
    { id: "roots", title: "Radici culturali & esplorazione", image: "assets/africa.jpeg" },
    { id: "street", title: "Età contemporanea · Street art", image: "assets/murale.jpeg" },
    { id: "digital", title: "Era digitale · Futuro", image: "assets/podcast.jpeg" },
  ];

  const palettes = {
    classical: { carta: "#e9dfcb", lastra: "#f6efdf", inchiostro: "#30271c", grigio: "#74644c", blu: "#765628", filo: "#cbbd9f" },
    renaissance: { carta: "#dfd0b0", lastra: "#f1e6cc", inchiostro: "#36291d", grigio: "#77664b", blu: "#794b24", filo: "#c3ad83" },
    roots: { carta: "#30251f", lastra: "#48352a", inchiostro: "#f5ecdc", grigio: "#d0bda5", blu: "#a56a18", filo: "#75604e" },
    street: { carta: "#252426", lastra: "#383438", inchiostro: "#f4efeb", grigio: "#c7b9b3", blu: "#a83c32", filo: "#615257" },
    digital: { carta: "#11131d", lastra: "#202333", inchiostro: "#f0f1ff", grigio: "#b7bbd0", blu: "#5939bd", filo: "#42445c" },
  };
  let activateThreeEpoch = () => {};

  function prepareCard(card) {
    const media = [...card.children].find((child) => child.classList.contains("project-image"));
    let copy = [...card.children].find((child) => child.classList.contains("project-copy"));
    if (!media) return;
    if (!copy) {
      copy = document.createElement("div");
      copy.className = "project-copy";
      for (const child of [...card.children]) {
        if (child !== media) copy.append(child);
      }
    }
    card.append(media, copy);
  }

  function buildTimeline() {
    if (!section) return [];

    const featuredCards = [...section.querySelectorAll(".project-featured")];
    const grid = section.querySelector(".project-grid");
    if (!featuredCards.length || !grid) return [];

    const cards = [...featuredCards, ...grid.querySelectorAll(":scope > article")];
    const findByImage = (path) => cards.find((card) =>
      [...card.querySelectorAll("img")].some((image) => image.getAttribute("src") === path)
    );
    const caseStudy = featuredCards.find((card) => card.querySelector('a[href="ca-del-bosco.html"]'))
      || grid.querySelector('article a[href="ca-del-bosco.html"]')?.closest("article");
    const entries = epochs.map((epoch) => ({ ...epoch, card: findByImage(epoch.image) })).filter((epoch) => epoch.card);

    const timeline = document.createElement("ol");
    timeline.className = "epoch-timeline";
    timeline.setAttribute("aria-label", "Linea del tempo dei progetti");

    const graphicTrack = document.createElement("div");
    graphicTrack.className = "portfolio-track portfolio-track-graphic";
    graphicTrack.append(makeTrackHeading("Il mio lavoro di grafico", "Linguaggio visivo · 5 progetti"));
    graphicTrack.append(timeline);

    const analyticalTrack = document.createElement("div");
    analyticalTrack.className = "portfolio-track portfolio-track-analytical";
    analyticalTrack.append(makeTrackHeading("La mia parte analitica", "Strategia · esperienza · contenuti"));
    const analysisProjects = document.createElement("div");
    analysisProjects.className = "analysis-projects";
    analysisProjects.setAttribute("aria-label", "Progetti analitici");
    for (const card of featuredCards) {
      prepareCard(card);
      card.classList.add("analysis-card");
      card.setAttribute("data-tilt-card", "");
      analysisProjects.append(card);
    }

    for (const [index, epoch] of entries.entries()) {
      const item = document.createElement("li");
      item.className = "epoch-item";
      item.dataset.epoch = epoch.id;

      prepareCard(epoch.card);
      epoch.card.classList.add("epoch-card");
      epoch.card.dataset.epoch = epoch.id;
      epoch.card.setAttribute("data-tilt-card", "");

      item.append(epoch.card);
      timeline.append(item);
    }

    const graphicCards = new Set(entries.map((epoch) => epoch.card));
    for (const card of [...grid.querySelectorAll(":scope > article")]) {
      if (card === caseStudy || graphicCards.has(card)) continue;
      prepareCard(card);
      card.classList.add("analysis-card");
      card.setAttribute("data-tilt-card", "");
      analysisProjects.append(card);
    }
    analyticalTrack.append(analysisProjects);

    const heading = section.querySelector(".projects-heading");
    heading?.after(analyticalTrack, graphicTrack);
    grid.remove();
    for (const card of featuredCards) {
      if (card.parentElement === section) card.remove();
    }
    return [...timeline.querySelectorAll(".epoch-item")];
  }

  function makeTrackHeading(title, kicker) {
    const heading = document.createElement("div");
    heading.className = "portfolio-track-heading";
    heading.innerHTML = `<p class="portfolio-track-kicker">${kicker}</p><h3>${title}</h3>`;
    return heading;
  }

  const timelineItems = buildTimeline();
  const root = document.documentElement;
  let activeEpoch = "classical";

  function setPalette(id) {
    const colors = palettes[id];
    if (!colors) return;
    activeEpoch = id;
    root.dataset.epoch = id;
    activateThreeEpoch(id);
    if (window.gsap) {
      window.gsap.to(root, { ...Object.fromEntries(Object.entries(colors).map(([key, value]) => [`--${key}`, value])), duration: 1.25, ease: "power2.inOut", overwrite: "auto" });
    } else {
      for (const [key, value] of Object.entries(colors)) root.style.setProperty(`--${key}`, value);
    }
  }

  function setupScroll() {
    const { gsap, ScrollTrigger } = window;
    if (!gsap || !ScrollTrigger) return;
    gsap.registerPlugin(ScrollTrigger);

    const lenis = window.Lenis ? new window.Lenis({
      autoRaf: false,
      anchors: true,
      lerp: 0.085,
      smoothWheel: true,
      respectReducedMotion: true,
    }) : null;

    if (lenis) {
      lenis.on("scroll", ScrollTrigger.update);
      gsap.ticker.add((time) => lenis.raf(time * 1000));
      gsap.ticker.lagSmoothing(0);
    }

    if (reducedMotion.matches) return;

    gsap.fromTo(".hero-copy > *", { y: 24, opacity: 0 }, {
      y: 0, opacity: 1, duration: 0.85, stagger: 0.1, ease: "power3.out", clearProps: "transform",
    });

    gsap.utils.toArray(".about-section .section-heading, .about-grid, .skills-row, .experience-section .section-heading, .resume-grid, .projects-heading, .contact-grid").forEach((element) => {
      gsap.fromTo(element, { y: 28, opacity: 0 }, {
        y: 0, opacity: 1, duration: 0.8, ease: "power2.out",
        scrollTrigger: { trigger: element, start: "top 88%", once: true },
      });
    });

    for (const item of timelineItems) {
      const epoch = item.dataset.epoch;
      ScrollTrigger.create({
        trigger: item,
        start: "top 58%",
        end: "bottom 42%",
        onEnter: () => setPalette(epoch),
        onEnterBack: () => setPalette(epoch),
      });
      gsap.fromTo(item, { y: 44, opacity: 0 }, {
        y: 0, opacity: 1, duration: 0.9, ease: "power3.out",
        scrollTrigger: { trigger: item, start: "top 86%", once: true },
      });
    }

    const analyticalTrack = section?.querySelector(".portfolio-track-analytical");
    if (analyticalTrack) {
      gsap.fromTo(analyticalTrack, { y: 28, opacity: 0 }, {
        y: 0, opacity: 1, duration: 0.8, ease: "power2.out",
        scrollTrigger: { trigger: analyticalTrack, start: "top 88%", once: true },
      });
    }

    const contact = document.querySelector("#contatti");
    if (contact) ScrollTrigger.create({ trigger: contact, start: "top 72%", onEnter: () => setPalette("digital"), onEnterBack: () => setPalette(activeEpoch) });
    ScrollTrigger.refresh();
  }

  function makeThreeScene() {
    if (!canvas || !window.THREE || mobileViewport.matches || coarsePointer.matches || reducedMotion.matches) return;

    const THREE = window.THREE;
    let renderer;
    try {
      renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: false, powerPreference: "low-power" });
    } catch {
      canvas.hidden = true;
      return;
    }

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(36, 1, 0.1, 100);
    camera.position.set(0, 0, 8.5);
    scene.add(new THREE.AmbientLight(0xffffff, 1.55));
    const keyLight = new THREE.PointLight(0xffd58a, 32, 20);
    keyLight.position.set(3.5, 3.5, 5);
    scene.add(keyLight);
    const fillLight = new THREE.PointLight(0x8c79ff, 13, 18);
    fillLight.position.set(-3, -1.5, 3);
    scene.add(fillLight);

    const groups = {};
    const material = (color, extra = {}) => new THREE.MeshStandardMaterial({ color, roughness: 0.48, metalness: 0.24, transparent: true, opacity: 0, ...extra });
    const addMesh = (group, geometry, mat, position = [0, 0, 0]) => {
      const mesh = new THREE.Mesh(geometry, mat);
      mesh.position.set(...position);
      group.add(mesh);
      return mesh;
    };

    function makeColumn() {
      const group = new THREE.Group();
      const stone = material(0xc5a46b, { metalness: 0.42, roughness: 0.32 });
      addMesh(group, new THREE.CylinderGeometry(0.62, 0.72, 0.28, 12), stone, [0, -1.42, 0]);
      addMesh(group, new THREE.CylinderGeometry(0.47, 0.58, 2.35, 12, 1), stone, [0, -0.1, 0]);
      addMesh(group, new THREE.CylinderGeometry(0.76, 0.54, 0.32, 12), stone, [0, 1.25, 0]);
      addMesh(group, new THREE.TorusGeometry(0.5, 0.045, 8, 24), material(0xf5d489, { metalness: 0.75 }), [0, -1.0, 0]);
      const particles = new Float32Array(210);
      for (let i = 0; i < 70; i++) {
        const angle = Math.random() * Math.PI * 2;
        const radius = 0.78 + Math.random() * 0.55;
        particles[i * 3] = Math.cos(angle) * radius;
        particles[i * 3 + 1] = Math.random() * 3.8 - 1.9;
        particles[i * 3 + 2] = Math.sin(angle) * radius;
      }
      const geometry = new THREE.BufferGeometry();
      geometry.setAttribute("position", new THREE.BufferAttribute(particles, 3));
      group.add(new THREE.Points(geometry, new THREE.PointsMaterial({ color: 0xffd56b, size: 0.045, transparent: true, opacity: 0 })));
      return group;
    }

    function makeRenaissance() {
      const group = new THREE.Group();
      const gold = material(0xb18a4f, { metalness: 0.5 });
      const canvasMat = material(0x9a7851, { roughness: 0.8 });
      addMesh(group, new THREE.BoxGeometry(2.25, 2.95, 0.16), gold, [0, 0, -0.18]);
      addMesh(group, new THREE.BoxGeometry(1.98, 2.66, 0.12), canvasMat, [0, 0, -0.06]);
      addMesh(group, new THREE.TorusGeometry(0.9, 0.07, 10, 36, Math.PI), gold, [0, 0.68, 0.14]).rotation.z = Math.PI;
      addMesh(group, new THREE.CylinderGeometry(0.17, 0.25, 0.48, 18), material(0xd8b67a), [0, 0.58, 0.3]);
      addMesh(group, new THREE.SphereGeometry(0.43, 20, 16), material(0xd9c09a), [0, 0.05, 0.28]);
      addMesh(group, new THREE.ConeGeometry(0.62, 1.1, 8), material(0x70513a), [0, -0.84, 0.2]);
      addMesh(group, new THREE.BoxGeometry(0.13, 1.42, 0.14), gold, [-1.04, 0, 0.1]);
      addMesh(group, new THREE.BoxGeometry(0.13, 1.42, 0.14), gold, [1.04, 0, 0.1]);
      return group;
    }

    function makeTotem() {
      const group = new THREE.Group();
      const red = material(0x9e3026, { roughness: 0.58 });
      const gold = material(0xd49a24, { metalness: 0.26 });
      const green = material(0x346c43, { roughness: 0.6 });
      const dark = material(0x241c18, { roughness: 0.75 });
      addMesh(group, new THREE.BoxGeometry(1.7, 2.8, 0.38), dark, [0, 0, 0]);
      addMesh(group, new THREE.ConeGeometry(0.86, 0.72, 4), red, [0, 1.56, 0.05]);
      addMesh(group, new THREE.BoxGeometry(1.34, 0.56, 0.12), gold, [0, 0.78, 0.25]);
      addMesh(group, new THREE.BoxGeometry(1.18, 0.52, 0.14), green, [0, -0.05, 0.26]);
      addMesh(group, new THREE.BoxGeometry(1.38, 0.62, 0.12), red, [0, -0.87, 0.23]);
      addMesh(group, new THREE.SphereGeometry(0.11, 12, 10), material(0xffe4a1), [-0.38, 0.18, 0.38]);
      addMesh(group, new THREE.SphereGeometry(0.11, 12, 10), material(0xffe4a1), [0.38, 0.18, 0.38]);
      addMesh(group, new THREE.ConeGeometry(0.2, 0.42, 5), gold, [0, -0.25, 0.4]);
      addMesh(group, new THREE.TorusGeometry(1.08, 0.035, 7, 36), gold, [0, 0, -0.2]);
      return group;
    }

    function makeStreetArt() {
      const group = new THREE.Group();
      const concrete = material(0x68615f, { roughness: 0.95, metalness: 0.02 });
      addMesh(group, new THREE.BoxGeometry(3.1, 2.5, 0.28), concrete, [0, 0, -0.22]);
      const colors = [0xdb4438, 0xe6a53b, 0x45a889];
      const paths = [
        [[-1.15, -0.55, 0.03], [-0.5, 0.75, 0.08], [0.15, -0.4, 0.08], [0.9, 0.72, 0.07], [1.15, 0.25, 0.05]],
        [[-1.2, 0.45, 0.1], [-0.55, -0.05, 0.1], [0.25, 0.45, 0.1], [0.85, -0.55, 0.1]],
        [[-0.8, -0.92, 0.12], [-0.15, -0.45, 0.12], [0.65, -0.74, 0.12], [1.15, -0.3, 0.12]],
      ];
      paths.forEach((points, index) => {
        const curve = new THREE.CatmullRomCurve3(points.map((p) => new THREE.Vector3(...p)));
        addMesh(group, new THREE.TubeGeometry(curve, 32, 0.055, 8, false), material(colors[index], { emissive: colors[index], emissiveIntensity: 0.28 }));
      });
      return group;
    }

    function makeDigital() {
      const group = new THREE.Group();
      const geometry = new THREE.SphereGeometry(1.38, 36, 24);
      geometry.userData.basePositions = geometry.attributes.position.array.slice();
      const sphere = addMesh(group, geometry, material(0x8c5cff, { roughness: 0.22, metalness: 0.52, emissive: 0x3a147f, emissiveIntensity: 0.65 }));
      const wire = new THREE.Mesh(geometry.clone(), new THREE.MeshBasicMaterial({ color: 0x56d8ff, wireframe: true, transparent: true, opacity: 0 }));
      wire.scale.setScalar(1.008);
      group.add(wire);
      group.userData.deformMeshes = [sphere, wire];
      return group;
    }

    const makeGroup = { classical: makeColumn, renaissance: makeRenaissance, roots: makeTotem, street: makeStreetArt, digital: makeDigital };
    for (const epoch of epochs) {
      const group = makeGroup[epoch.id]();
      group.visible = false;
      group.position.set(window.innerWidth > 1100 ? 2.55 : 1.42, 0.05, 0);
      group.userData.materials = [];
      group.traverse((object) => {
        if (!object.material) return;
        const list = Array.isArray(object.material) ? object.material : [object.material];
        group.userData.materials.push(...list);
      });
      scene.add(group);
      groups[epoch.id] = group;
    }

    const pointer = { x: 0, y: 0, smoothX: 0, smoothY: 0 };
    const clock = new THREE.Clock();
    const resize = () => {
      const width = window.innerWidth;
      const height = window.innerHeight;
      camera.aspect = width / height;
      camera.updateProjectionMatrix();
      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.35));
      renderer.setSize(width, height, false);
      for (const group of Object.values(groups)) group.position.x = width > 1100 ? 2.55 : 1.42;
    };
    resize();

    const setObject = (id) => {
      const lightColors = { classical: 0xffd58a, renaissance: 0xeac58d, roots: 0xf2a93d, street: 0xe75443, digital: 0x8e79ff };
      const lightColor = new THREE.Color(lightColors[id] || lightColors.classical);
      if (window.gsap) window.gsap.to(keyLight.color, { r: lightColor.r, g: lightColor.g, b: lightColor.b, duration: 1.2, ease: "power2.inOut", overwrite: true });
      else keyLight.color.copy(lightColor);
      for (const [name, group] of Object.entries(groups)) {
        const active = name === id;
        group.visible = active;
        for (const mat of group.userData.materials) mat.opacity = active ? 0.78 : 0;
        if (active && window.gsap) window.gsap.fromTo(group.scale, { x: 0.84, y: 0.84, z: 0.84 }, { x: 1, y: 1, z: 1, duration: 1.1, ease: "power3.out", overwrite: true });
      }
    };
    activateThreeEpoch = setObject;
    setObject(activeEpoch);

    window.addEventListener("pointermove", (event) => {
      if (event.pointerType === "touch") return;
      pointer.x = (event.clientX / window.innerWidth) * 2 - 1;
      pointer.y = 1 - (event.clientY / window.innerHeight) * 2;
    }, { passive: true });
    window.addEventListener("resize", resize, { passive: true });

    let frame = 0;
    const animate = () => {
      pointer.smoothX = THREE.MathUtils.lerp(pointer.smoothX, pointer.x, 0.045);
      pointer.smoothY = THREE.MathUtils.lerp(pointer.smoothY, pointer.y, 0.045);
      const time = clock.getElapsedTime();
      const group = groups[activeEpoch];
      if (group) {
        group.rotation.y = THREE.MathUtils.lerp(group.rotation.y, pointer.smoothX * 0.28 + Math.sin(time * 0.22) * 0.12, 0.035);
        group.rotation.x = THREE.MathUtils.lerp(group.rotation.x, pointer.smoothY * 0.18, 0.035);
        group.position.y = Math.sin(time * 0.45) * 0.08 + pointer.smoothY * 0.12;
        if (group.userData.deformMeshes) {
          for (const mesh of group.userData.deformMeshes) {
            const position = mesh.geometry.attributes.position;
            const base = mesh.geometry.userData.basePositions;
            for (let i = 0; i < position.count; i++) {
              const offset = i * 3;
              const x = base[offset];
              const y = base[offset + 1];
              const z = base[offset + 2];
              const wave = Math.sin(x * 3.2 + time * 1.4 + pointer.smoothX) * Math.cos(y * 2.8 - time + pointer.smoothY) * 0.085;
              const scale = (1 + wave) / Math.sqrt(x * x + y * y + z * z);
              position.array[offset] = x * scale;
              position.array[offset + 1] = y * scale;
              position.array[offset + 2] = z * scale;
            }
            position.needsUpdate = true;
            mesh.geometry.computeVertexNormals();
          }
        }
      }
      renderer.render(scene, camera);
      frame = window.requestAnimationFrame(animate);
    };

    const start = () => { if (!frame) animate(); };
    const stop = () => { if (frame) window.cancelAnimationFrame(frame); frame = 0; };
    document.addEventListener("visibilitychange", () => document.hidden ? stop() : start());
    start();
  }

  function setupTilt() {
    if (!window.gsap || reducedMotion.matches || mobileViewport.matches || coarsePointer.matches) return;
    for (const card of document.querySelectorAll("[data-tilt-card]")) {
      card.addEventListener("pointermove", (event) => {
        if (event.pointerType === "touch") return;
        const rect = card.getBoundingClientRect();
        const x = (event.clientX - rect.left) / rect.width;
        const y = (event.clientY - rect.top) / rect.height;
        card.style.setProperty("--pointer-x", `${x * 100}%`);
        card.style.setProperty("--pointer-y", `${y * 100}%`);
        window.gsap.to(card, {
          rotationY: (x - 0.5) * 7,
          rotationX: (0.5 - y) * 6,
          transformPerspective: 1000,
          duration: 0.38,
          ease: "power2.out",
          overwrite: true,
        });
      }, { passive: true });
      card.addEventListener("pointerleave", () => window.gsap.to(card, {
        rotationX: 0, rotationY: 0, duration: 0.55, ease: "power3.out", overwrite: true,
      }));
    }
  }

  setupScroll();
  makeThreeScene();
  setupTilt();
})();
