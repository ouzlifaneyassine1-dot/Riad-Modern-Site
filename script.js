function ouvrirMenu() {
  document.getElementById("menu").classList.toggle("ouvert");
}

document.querySelectorAll(".tilt").forEach(function (el) {
  el.addEventListener("pointermove", function (e) {
    var r = el.getBoundingClientRect();
    var x = (e.clientX - r.left) / r.width;
    var y = (e.clientY - r.top) / r.height;
    el.style.setProperty("--rx", ((0.5 - y) * 11).toFixed(2) + "deg");
    el.style.setProperty("--ry", ((x - 0.5) * 11).toFixed(2) + "deg");
    el.style.setProperty("--mx", (x * 100).toFixed(1) + "%");
    el.style.setProperty("--my", (y * 100).toFixed(1) + "%");
  });
  el.addEventListener("pointerleave", function () {
    el.style.setProperty("--rx", "0deg");
    el.style.setProperty("--ry", "0deg");
    el.style.setProperty("--mx", "50%");
    el.style.setProperty("--my", "50%");
  });
});

var CARACTERES = "!<>-_\\/[]{}—=+*^?#01";
var mouvementReduit = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

function scrambler(el, nouveauTexte, depuisVide) {
  var cible = nouveauTexte !== undefined ? nouveauTexte : (el.dataset.texte || el.textContent);
  el.dataset.texte = cible;

  if (mouvementReduit) {
    el.textContent = cible;
    return;
  }

  if (el._rafScramble) {
    cancelAnimationFrame(el._rafScramble);
  }

  var ancien = depuisVide ? "" : el.textContent;
  var longueur = Math.max(ancien.length, cible.length);
  var queue = [];

  for (var i = 0; i < longueur; i++) {
    var de = ancien[i] || "";
    var vers = cible[i] || "";
    var debut = Math.floor(Math.random() * 10);
    var fin = debut + 9 + Math.floor(Math.random() * 12);
    queue.push({ de: de, vers: vers, debut: debut, fin: fin, car: "" });
  }

  var frame = 0;

  function etape() {
    var sortie = "";
    var fini = 0;

    for (var i = 0; i < queue.length; i++) {
      var item = queue[i];
      if (frame >= item.fin) {
        fini++;
        sortie += item.vers;
      } else if (frame >= item.debut) {
        if (item.vers === " ") {
          sortie += " ";
        } else {
          if (!item.car || Math.random() < 0.55) {
            item.car = CARACTERES[Math.floor(Math.random() * CARACTERES.length)];
          }
          sortie += item.car;
        }
      } else {
        sortie += item.de;
      }
    }

    el.textContent = sortie;
    if (fini === queue.length) {
      el._rafScramble = null;
      return;
    }
    frame++;
    el._rafScramble = requestAnimationFrame(etape);
  }

  etape();
}

document.querySelectorAll(".scramble").forEach(function (el) {
  el.dataset.texte = el.textContent;
});

document.querySelectorAll(".barre .scramble").forEach(function (el) {
  scrambler(el, el.dataset.texte, false);
});

var observateur = new IntersectionObserver(
  function (entries) {
    entries.forEach(function (entry) {
      if (entry.isIntersecting) {
        entry.target.classList.add("vu");
        if (entry.target.classList.contains("scramble")) {
          scrambler(entry.target, entry.target.dataset.texte, false);
        } else {
          entry.target.querySelectorAll(".scramble").forEach(function (el) {
            scrambler(el, el.dataset.texte, false);
          });
        }
        observateur.unobserve(entry.target);
      }
    });
  },
  { threshold: 0.15 }
);

document.querySelectorAll(".levrer, .cycles h2").forEach(function (el) {
  observateur.observe(el);
});

var audioCtx = null;
var dernierSonHover = 0;

function activerAudio() {
  if (!audioCtx) {
    var Ctx = window.AudioContext || window.webkitAudioContext;
    if (Ctx) {
      audioCtx = new Ctx();
    }
  }
  if (audioCtx && audioCtx.state === "suspended") {
    audioCtx.resume();
  }
}

["pointerdown", "keydown", "touchstart", "click"].forEach(function (ev) {
  window.addEventListener(ev, activerAudio, { passive: true });
});

function jouerNote(freqDebut, freqFin, duree, type, volume, delai) {
  if (!audioCtx || audioCtx.state !== "running" || mouvementReduit) return;
  var t0 = audioCtx.currentTime + (delai || 0);
  var osc = audioCtx.createOscillator();
  var filtre = audioCtx.createBiquadFilter();
  var gain = audioCtx.createGain();

  osc.type = type || "sine";
  osc.frequency.setValueAtTime(freqDebut, t0);
  if (freqFin && freqFin !== freqDebut) {
    osc.frequency.exponentialRampToValueAtTime(freqFin, t0 + duree);
  }

  filtre.type = "lowpass";
  filtre.frequency.setValueAtTime(1900, t0);

  gain.gain.setValueAtTime(0.0001, t0);
  gain.gain.linearRampToValueAtTime(volume || 0.04, t0 + 0.018);
  gain.gain.exponentialRampToValueAtTime(0.0001, t0 + duree);

  osc.connect(filtre);
  filtre.connect(gain);
  gain.connect(audioCtx.destination);
  osc.start(t0);
  osc.stop(t0 + duree + 0.02);
}

function sonTransistor(index, actif) {
  var notesOn = [329.63, 392.0, 493.88, 659.25];
  var notesOff = [261.63, 293.66, 329.63, 392.0];
  if (actif) {
    jouerNote(notesOn[index], notesOn[index] * 1.015, 0.45, "sine", 0.045, 0);
  } else {
    jouerNote(notesOff[index], notesOff[index] * 0.94, 0.22, "sine", 0.02, 0);
  }
}

function sonMessage(type) {
  if (type === "hello") {
    jouerNote(493.88, 523.25, 0.42, "sine", 0.042, 0);
    jouerNote(659.25, 659.25, 0.58, "sine", 0.045, 0.09);
  } else if (type === "bye") {
    jouerNote(659.25, 659.25, 0.45, "sine", 0.042, 0);
    jouerNote(493.88, 493.88, 0.65, "sine", 0.045, 0.11);
  }
}

document.querySelectorAll(".carte, .bouton, nav a").forEach(function (el) {
  el.addEventListener("pointerenter", function () {
    var maintenant = performance.now();
    if (maintenant - dernierSonHover < 90) return;
    dernierSonHover = maintenant;
    jouerNote(540, 640, 0.1, "sine", 0.022, 0);
  });
});

document.querySelectorAll(".bouton, .bouton-menu, nav a").forEach(function (el) {
  el.addEventListener("click", function () {
    activerAudio();
    jouerNote(420, 580, 0.12, "triangle", 0.036, 0);
  });
});

var messageFond = document.getElementById("message-fond");
var etatsTransistors = [false, false, false, false];
var impulsions = [0, 0, 0, 0];
var dernierEtatFin = "";
var helloVu = false;
var tempsHello = 0;
var byeVisible = false;
var timerBye = null;
var sourisX = 0;
var sourisY = 0;

document.addEventListener("pointermove", function (e) {
  document.body.style.setProperty("--px", e.clientX + "px");
  document.body.style.setProperty("--py", e.clientY + "px");
  sourisX = (e.clientX / window.innerWidth - 0.5) * 2;
  sourisY = (e.clientY / window.innerHeight - 0.5) * 2;
});

function afficherHello() {
  helloVu = true;
  tempsHello = performance.now();
  byeVisible = false;
  messageFond.classList.add("visible");
  scrambler(messageFond, "Hello world", false);
  sonMessage("hello");
}

function afficherBye() {
  var choix = Math.random() < 0.5 ? "Bye :)" : "Bye ^^";
  byeVisible = true;
  messageFond.classList.add("visible");
  scrambler(messageFond, choix, false);
  sonMessage("bye");
}

function majEtatScroll() {
  var max = document.documentElement.scrollHeight - window.innerHeight;
  var p = max > 0 ? window.scrollY / max : 0;

  for (var i = 0; i < 4; i++) {
    var actif = p >= (i + 1) * 0.2;
    if (actif !== etatsTransistors[i]) {
      if (actif) impulsions[i] = 1;
      sonTransistor(i, actif);
    }
    etatsTransistors[i] = actif;
  }

  var etatFin = "";
  if (p >= 0.95) {
    etatFin = "bye";
  } else if (p >= 0.78) {
    etatFin = "hello";
  }

  if (etatFin === "") {
    if (dernierEtatFin !== "") {
      dernierEtatFin = "";
      if (timerBye) {
        clearTimeout(timerBye);
        timerBye = null;
      }
      helloVu = false;
      byeVisible = false;
      messageFond.classList.remove("visible");
      scrambler(messageFond, "", false);
    }
    return;
  }

  if (etatFin === "hello") {
    if (dernierEtatFin !== "hello") {
      dernierEtatFin = "hello";
      if (timerBye) {
        clearTimeout(timerBye);
        timerBye = null;
      }
      if (!helloVu || byeVisible) {
        afficherHello();
      }
    }
    return;
  }

  if (etatFin === "bye" && dernierEtatFin !== "bye") {
    dernierEtatFin = "bye";
    if (timerBye) {
      clearTimeout(timerBye);
      timerBye = null;
    }
    var ecoule = helloVu ? performance.now() - tempsHello : 0;
    if (!helloVu) {
      afficherHello();
      timerBye = setTimeout(function () {
        timerBye = null;
        if (dernierEtatFin === "bye") {
          afficherBye();
        }
      }, 1400);
    } else if (ecoule < 1300) {
      timerBye = setTimeout(function () {
        timerBye = null;
        if (dernierEtatFin === "bye") {
          afficherBye();
        }
      }, 1300 - ecoule);
    } else {
      afficherBye();
    }
  }
}

var pret = false;

window.addEventListener(
  "scroll",
  function () {
    if (!pret) {
      pret = true;
      requestAnimationFrame(function () {
        majEtatScroll();
        pret = false;
      });
    }
  },
  { passive: true }
);

majEtatScroll();

async function chargerThree() {
  var urls = [
    "https://cdn.jsdelivr.net/npm/three@0.170.0/build/three.module.js",
    "https://unpkg.com/three@0.170.0/build/three.module.js"
  ];
  for (var i = 0; i < urls.length; i++) {
    try {
      return await import(urls[i]);
    } catch (err) {}
  }
  return null;
}

chargerThree().then(function (THREE) {
  if (!THREE) return;

  var canvas = document.getElementById("scene-3d");
  var renderer = new THREE.WebGLRenderer({ canvas: canvas, alpha: true, antialias: true });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.15;

  var scene = new THREE.Scene();

  var camera = new THREE.OrthographicCamera(-10, 10, 6, -6, 0.1, 100);
  camera.position.set(14, 12.2, 14);

  function redimensionner() {
    var w = window.innerWidth;
    var h = window.innerHeight;
    var aspect = w / h;
    var demiLargeur = Math.max(8.2, 7.0 * aspect);
    var demiHauteur = demiLargeur / aspect;

    camera.left = -demiLargeur;
    camera.right = demiLargeur;
    camera.top = demiHauteur;
    camera.bottom = -demiHauteur;
    camera.lookAt(0, demiHauteur * 0.24, 0);
    camera.updateProjectionMatrix();
    renderer.setSize(w, h, false);
  }

  redimensionner();
  window.addEventListener("resize", redimensionner);

  var lumiereHemi = new THREE.HemisphereLight(0xdce8ff, 0x0b1016, 1.15);
  scene.add(lumiereHemi);

  var lumierePrincipale = new THREE.DirectionalLight(0xffffff, 1.85);
  lumierePrincipale.position.set(8, 16, 10);
  lumierePrincipale.castShadow = true;
  lumierePrincipale.shadow.mapSize.set(2048, 2048);
  lumierePrincipale.shadow.camera.left = -9;
  lumierePrincipale.shadow.camera.right = 9;
  lumierePrincipale.shadow.camera.top = 7;
  lumierePrincipale.shadow.camera.bottom = -7;
  lumierePrincipale.shadow.camera.near = 2;
  lumierePrincipale.shadow.camera.far = 40;
  lumierePrincipale.shadow.bias = -0.0005;
  scene.add(lumierePrincipale);

  var lumiereContour = new THREE.DirectionalLight(0x88b8ff, 0.55);
  lumiereContour.position.set(-10, 6, -8);
  scene.add(lumiereContour);

  var carte = new THREE.Group();
  scene.add(carte);

  var matChassis = new THREE.MeshStandardMaterial({ color: 0x0b0f14, roughness: 0.78, metalness: 0.15 });
  var matFibre = new THREE.MeshStandardMaterial({ color: 0x1c382f, roughness: 0.65, metalness: 0.08 });
  var matSurface = new THREE.MeshStandardMaterial({ color: 0x111d19, roughness: 0.72, metalness: 0.08 });
  var matOr = new THREE.MeshStandardMaterial({ color: 0xd9b54a, roughness: 0.28, metalness: 0.85 });
  var matMetal = new THREE.MeshStandardMaterial({ color: 0xc2ccd9, roughness: 0.26, metalness: 0.84 });
  var matRadiateur = new THREE.MeshStandardMaterial({ color: 0x8d99a8, roughness: 0.34, metalness: 0.78 });
  var matBoitier = new THREE.MeshStandardMaterial({ color: 0x1a222d, roughness: 0.48, metalness: 0.14 });
  var matNoir = new THREE.MeshStandardMaterial({ color: 0x0d1218, roughness: 0.6, metalness: 0.1 });
  var matCondo = new THREE.MeshStandardMaterial({ color: 0x1b2b3d, roughness: 0.42, metalness: 0.25 });

  var base = new THREE.Mesh(new THREE.BoxGeometry(11.6, 0.22, 5.4), matChassis);
  base.position.y = -0.02;
  base.receiveShadow = true;
  carte.add(base);

  var coeur = new THREE.Mesh(new THREE.BoxGeometry(11.64, 0.08, 5.44), matFibre);
  coeur.position.y = 0.12;
  carte.add(coeur);

  var dessus = new THREE.Mesh(new THREE.BoxGeometry(11.6, 0.12, 5.4), matSurface);
  dessus.position.y = 0.21;
  dessus.receiveShadow = true;
  carte.add(dessus);

  var pointsGrille = [];
  var yGrille = 0.273;
  for (var gx = -5.4; gx <= 5.41; gx += 0.6) {
    pointsGrille.push(new THREE.Vector3(gx, yGrille, -2.4), new THREE.Vector3(gx, yGrille, 2.4));
  }
  for (var gz = -2.4; gz <= 2.41; gz += 0.6) {
    pointsGrille.push(new THREE.Vector3(-5.4, yGrille, gz), new THREE.Vector3(5.4, yGrille, gz));
  }
  var geoGrille = new THREE.BufferGeometry().setFromPoints(pointsGrille);
  var matGrille = new THREE.LineBasicMaterial({ color: 0x203a31, transparent: true, opacity: 0.72 });
  carte.add(new THREE.LineSegments(geoGrille, matGrille));

  var contour = new THREE.LineLoop(
    new THREE.BufferGeometry().setFromPoints([
      new THREE.Vector3(-5.55, yGrille + 0.002, -2.5),
      new THREE.Vector3(5.55, yGrille + 0.002, -2.5),
      new THREE.Vector3(5.55, yGrille + 0.002, 2.5),
      new THREE.Vector3(-5.55, yGrille + 0.002, 2.5)
    ]),
    new THREE.LineBasicMaterial({ color: 0x355b4e, transparent: true, opacity: 0.75 })
  );
  carte.add(contour);

  var geoAnneau = new THREE.CylinderGeometry(0.22, 0.22, 0.03, 20);
  var geoTrou = new THREE.CylinderGeometry(0.11, 0.11, 0.036, 16);
  [[-5.25, -2.15], [5.25, -2.15], [-5.25, 2.15], [5.25, 2.15]].forEach(function (c) {
    var anneau = new THREE.Mesh(geoAnneau, matOr);
    anneau.position.set(c[0], 0.28, c[1]);
    carte.add(anneau);
    var trou = new THREE.Mesh(geoTrou, matChassis);
    trou.position.set(c[0], 0.28, c[1]);
    carte.add(trou);
  });

  var connecteur = new THREE.Mesh(new THREE.BoxGeometry(0.48, 0.36, 1.8), matNoir);
  connecteur.position.set(-5.45, 0.45, 0.25);
  connecteur.castShadow = true;
  connecteur.receiveShadow = true;
  carte.add(connecteur);

  for (var p = 0; p < 4; p++) {
    var brocheConn = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.06, 0.06), matOr);
    brocheConn.position.set(-5.78, 0.45, -0.35 + p * 0.4);
    carte.add(brocheConn);
  }

  var puce = new THREE.Mesh(new THREE.BoxGeometry(1.75, 0.26, 1.25), matBoitier);
  puce.position.set(3.45, 0.4, -1.35);
  puce.castShadow = true;
  puce.receiveShadow = true;
  carte.add(puce);

  var reperePuce = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.08, 0.02, 16), matRadiateur);
  reperePuce.position.set(2.8, 0.535, -1.72);
  carte.add(reperePuce);

  for (var k = 0; k < 6; k++) {
    var px = 2.82 + k * 0.25;
    [-0.72, 0.72].forEach(function (dz) {
      var pattePuce = new THREE.Mesh(new THREE.BoxGeometry(0.09, 0.08, 0.22), matMetal);
      pattePuce.position.set(px, 0.31, -1.35 + dz);
      carte.add(pattePuce);
    });
  }

  [[-4.15, -1.45, 0.28, 0.68], [-2.05, -1.55, 0.24, 0.56]].forEach(function (cfg) {
    var condo = new THREE.Group();
    condo.position.set(cfg[0], 0.27, cfg[1]);
    var corpsC = new THREE.Mesh(new THREE.CylinderGeometry(cfg[2], cfg[2], cfg[3], 24), matCondo);
    corpsC.position.y = cfg[3] / 2;
    corpsC.castShadow = true;
    corpsC.receiveShadow = true;
    condo.add(corpsC);
    var sommetC = new THREE.Mesh(new THREE.CylinderGeometry(cfg[2] * 0.84, cfg[2] * 0.84, 0.03, 24), matMetal);
    sommetC.position.y = cfg[3] + 0.01;
    condo.add(sommetC);
    carte.add(condo);
  });

  [[-3.1, -1.3], [-0.5, -1.4], [0.85, -1.25], [1.65, -1.55]].forEach(function (pos) {
    var smd = new THREE.Group();
    smd.position.set(pos[0], 0.27, pos[1]);
    var corpsSmd = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.1, 0.18), matNoir);
    corpsSmd.position.y = 0.05;
    corpsSmd.castShadow = true;
    smd.add(corpsSmd);
    [-0.17, 0.17].forEach(function (dx) {
      var cap = new THREE.Mesh(new THREE.BoxGeometry(0.07, 0.11, 0.19), matMetal);
      cap.position.set(dx, 0.05, 0);
      smd.add(cap);
    });
    carte.add(smd);
  });

  var matPistes = [];
  var posX = [-3.45, -1.15, 1.15, 3.45];

  function ajouterPiste(points, matPiste) {
    for (var i = 0; i < points.length - 1; i++) {
      var a = points[i];
      var b = points[i + 1];
      var dx = b[0] - a[0];
      var dz = b[1] - a[1];
      var dist = Math.hypot(dx, dz);
      var seg = new THREE.Mesh(new THREE.BoxGeometry(dist + 0.07, 0.024, 0.075), matPiste);
      seg.position.set((a[0] + b[0]) / 2, 0.282, (a[1] + b[1]) / 2);
      seg.rotation.y = -Math.atan2(dz, dx);
      seg.receiveShadow = true;
      carte.add(seg);
    }
  }

  for (var i = 0; i < 4; i++) {
    var matPiste = new THREE.MeshStandardMaterial({
      color: 0x2b4b40,
      emissive: 0x4ef5cf,
      emissiveIntensity: 0,
      roughness: 0.35,
      metalness: 0.65
    });
    matPistes.push(matPiste);

    if (i === 0) {
      ajouterPiste([[-5.2, 0.25], [-4.4, 0.25], [-4.4, 1.35], [-3.45, 1.35]], matPiste);
    } else {
      ajouterPiste([
        [posX[i - 1] + 0.32, 1.35],
        [posX[i - 1] + 0.65, 1.35],
        [posX[i - 1] + 0.85, 1.65],
        [posX[i] - 0.55, 1.65],
        [posX[i] - 0.35, 1.35],
        [posX[i], 1.35]
      ], matPiste);
    }

    if (i === 3) {
      ajouterPiste([[3.77, 1.35], [4.55, 1.35], [4.55, -0.63], [3.82, -0.63]], matPiste);
    }
  }

  var transistors3D = [];

  posX.forEach(function (tx) {
    var groupe = new THREE.Group();
    groupe.position.set(tx, 0.27, 0.45);
    carte.add(groupe);

    [-0.32, 0, 0.32].forEach(function (px) {
      var pad = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.12, 0.025, 16), matOr);
      pad.position.set(px, 0.012, 0.9);
      groupe.add(pad);

      var patteV = new THREE.Mesh(new THREE.CylinderGeometry(0.042, 0.042, 0.52, 12), matMetal);
      patteV.position.set(px, 0.27, 0.9);
      patteV.castShadow = true;
      groupe.add(patteV);

      var patteH = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.08, 0.72), matMetal);
      patteH.position.set(px, 0.52, 0.56);
      patteH.castShadow = true;
      groupe.add(patteH);
    });

    var blocMobile = new THREE.Group();
    groupe.add(blocMobile);

    var radiateur = new THREE.Mesh(new THREE.BoxGeometry(0.98, 1.38, 0.14), matRadiateur);
    radiateur.position.set(0, 0.96, -0.25);
    radiateur.castShadow = true;
    radiateur.receiveShadow = true;
    blocMobile.add(radiateur);

    var trouTab = new THREE.Mesh(new THREE.CylinderGeometry(0.13, 0.13, 0.15, 18), matNoir);
    trouTab.rotation.x = Math.PI / 2;
    trouTab.position.set(0, 1.44, -0.25);
    blocMobile.add(trouTab);

    var boitier = new THREE.Mesh(new THREE.BoxGeometry(1.02, 0.96, 0.56), matBoitier);
    boitier.position.set(0, 0.74, 0.06);
    boitier.castShadow = true;
    boitier.receiveShadow = true;
    blocMobile.add(boitier);

    var cadreLed = new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.1, 0.34), matNoir);
    cadreLed.position.set(0, 1.24, 0.08);
    blocMobile.add(cadreLed);

    var matLed = new THREE.MeshStandardMaterial({
      color: 0x26323e,
      emissive: 0x6fffdc,
      emissiveIntensity: 0,
      roughness: 0.22,
      metalness: 0.1
    });

    var ledDessus = new THREE.Mesh(new THREE.BoxGeometry(0.44, 0.12, 0.22), matLed);
    ledDessus.position.set(0, 1.28, 0.08);
    blocMobile.add(ledDessus);

    var ledFace = new THREE.Mesh(new THREE.BoxGeometry(0.66, 0.1, 0.06), matLed);
    ledFace.position.set(0, 0.94, 0.34);
    blocMobile.add(ledFace);

    var pointLumiere = new THREE.PointLight(0x78ffe2, 0, 4.2, 1.8);
    pointLumiere.position.set(0, 1.62, 0.35);
    blocMobile.add(pointLumiere);

    transistors3D.push({
      bloc: blocMobile,
      matLed: matLed,
      lumiere: pointLumiere,
      niveau: 0
    });
  });

  var matOrbe = new THREE.MeshStandardMaterial({
    color: 0xeafff9,
    emissive: 0x78ffe2,
    emissiveIntensity: 2.2,
    roughness: 0.1
  });
  var orbeSignal = new THREE.Mesh(new THREE.SphereGeometry(0.085, 14, 14), matOrbe);
  orbeSignal.visible = false;
  carte.add(orbeSignal);

  var couleurEteinte = new THREE.Color(0x26323e);
  var couleurAllumee = new THREE.Color(0xeafff9);
  var tempsPrecedent = performance.now();

  function animer(maintenant) {
    var dt = Math.min((maintenant - tempsPrecedent) / 1000, 0.05);
    tempsPrecedent = maintenant;

    var cibleRotY = sourisX * 0.045;
    var cibleRotX = sourisY * 0.028;
    carte.rotation.y += (cibleRotY - carte.rotation.y) * Math.min(1, dt * 1.8);
    carte.rotation.x += (cibleRotX - carte.rotation.x) * Math.min(1, dt * 1.8);
    carte.position.y = Math.sin(maintenant * 0.0009) * 0.06;

    var nbActifs = 0;
    for (var i = 0; i < transistors3D.length; i++) {
      var t = transistors3D[i];
      var cible = 0;
      if (byeVisible) {
        var onde = Math.pow(0.5 + 0.5 * Math.sin(maintenant * 0.0065 + i * 0.45), 1.8);
        cible = 0.06 + 0.94 * onde;
      } else {
        cible = etatsTransistors[i] ? 1 : 0;
      }
      if (etatsTransistors[i]) nbActifs++;

      var vitesse = byeVisible ? dt * 6.5 : dt * 2.2;
      t.niveau += (cible - t.niveau) * Math.min(1, vitesse);

      impulsions[i] = Math.max(0, impulsions[i] - dt * 0.85);
      var saut = Math.sin(impulsions[i] * Math.PI) * 0.14;
      t.bloc.position.y = saut + t.niveau * 0.04;

      t.matLed.color.copy(couleurEteinte).lerp(couleurAllumee, t.niveau);
      t.matLed.emissiveIntensity = t.niveau * 2.1;
      t.lumiere.intensity = t.niveau * 2.8;
      matPistes[i].emissiveIntensity = t.niveau * 1.35;
    }

    if (nbActifs > 0) {
      orbeSignal.visible = true;
      var prog = (maintenant * 0.00032) % 1;
      var xMax = posX[Math.min(nbActifs - 1, 3)];
      orbeSignal.position.set(-4.4 + (xMax + 4.4) * prog, 0.31, 1.35 + Math.sin(prog * Math.PI * 6) * 0.18);
    } else {
      orbeSignal.visible = false;
    }

    renderer.render(scene, camera);
    requestAnimationFrame(animer);
  }

  requestAnimationFrame(animer);
});
