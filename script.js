/* ==========================================================================
   Ecoles Riad — interactions
   Menu, inclinaison 3D, effet de frappe, bilingue FR/EN, thème clair/sombre,
   sons doux, scene 3D et sons lies au defilement.
   ========================================================================== */

(function () {
  "use strict";

  /* ---------------------------------------------------------------- Menu */

  var boutonMenu = document.querySelector(".bouton-menu");
  var menu = document.getElementById("menu");

  function ouvrirMenu(ouvert) {
    if (!menu) return;
    var etat = typeof ouvert === "boolean" ? ouvert : !menu.classList.contains("ouvert");
    menu.classList.toggle("ouvert", etat);
    if (boutonMenu) boutonMenu.setAttribute("aria-expanded", String(etat));
    if (boutonMenu) {
      boutonMenu.setAttribute("aria-label", etat ? textes[langueActive].menuClose : textes[langueActive].menu);
    }

    if (etat) {
      var premier = menu.querySelector("a");
      if (premier) premier.focus();
      return;
    }

    /* A la fermeture, le focus ne doit pas rester sur un lien masque. */
    if (boutonMenu && menu.contains(document.activeElement)) boutonMenu.focus();
  }

  if (boutonMenu && menu) {
    boutonMenu.addEventListener("click", function () {
      ouvrirMenu();
    });

    menu.addEventListener("click", function (e) {
      var lien = e.target.closest("a");
      if (!lien) return;

      var ancre = lien.getAttribute("href");
      ouvrirMenu(false);

      /* La section cible devient le point de focus apres navigation. */
      if (ancre && ancre.charAt(0) === "#") {
        var cible = document.querySelector(ancre);
        if (cible && typeof cible.focus === "function") cible.focus({ preventScroll: true });
      }
    });

    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape" && menu.classList.contains("ouvert")) {
        ouvrirMenu(false);
        boutonMenu.focus();
      }
    });
  }

  /* -------------------------------------------- Inclinaison au survol (3D) */
  /* Le rectangle est mis en cache et invalide au defilement : moins de
     recalculs de mise en page pendant le mouvement de la souris. */

  var inclinables = [];

  document.querySelectorAll(".tilt").forEach(function (el) {
    var rect = null;

    function mesurer() {
      rect = el.getBoundingClientRect();
    }

    el.addEventListener("pointerenter", mesurer);

    var tiltEnAttente = false;
    var tiltX = 0;
    var tiltY = 0;

    el.addEventListener("pointermove", function (e) {
      if (!rect) mesurer();

      tiltX = e.clientX;
      tiltY = e.clientY;

      if (tiltEnAttente) return;
      tiltEnAttente = true;

      requestAnimationFrame(function () {
        tiltEnAttente = false;

        var x = (tiltX - rect.left) / rect.width;
        var y = (tiltY - rect.top) / rect.height;

        el.style.setProperty("--rx", ((0.5 - y) * 11).toFixed(2) + "deg");
        el.style.setProperty("--ry", ((x - 0.5) * 11).toFixed(2) + "deg");
        el.style.setProperty("--mx", (x * 100).toFixed(1) + "%");
        el.style.setProperty("--my", (y * 100).toFixed(1) + "%");
      });
    });

    el.addEventListener("pointerleave", function () {
      rect = null;
      el.style.setProperty("--rx", "0deg");
      el.style.setProperty("--ry", "0deg");
      el.style.setProperty("--mx", "50%");
      el.style.setProperty("--my", "50%");
    });

    inclinables.push(function () {
      rect = null;
    });
  });

  window.addEventListener(
    "scroll",
    function () {
      for (var i = 0; i < inclinables.length; i++) inclinables[i]();
    },
    { passive: true }
  );

  /* ------------------------------------------------ Effet de frappe (code) */

  var CARACTERES = "!<>-_\\/[]{}—=+*^?#01";
  var mediaMouvement = window.matchMedia("(prefers-reduced-motion: reduce)");
  var mouvementReduit = mediaMouvement.matches;

  if (mediaMouvement.addEventListener) {
    mediaMouvement.addEventListener("change", function (e) {
      mouvementReduit = e.matches;
    });
  }

  function scrambler(el, nouveauTexte, depuisVide) {
    var cible = nouveauTexte !== undefined ? nouveauTexte : el.dataset.texte || el.textContent;
    el.dataset.texte = cible;

    if (mouvementReduit) {
      el.textContent = cible;
      return;
    }

    if (el._rafScramble) cancelAnimationFrame(el._rafScramble);

    var ancien = depuisVide ? "" : el.textContent;
    var longueur = Math.max(ancien.length, cible.length);
    var queue = [];

    for (var i = 0; i < longueur; i++) {
      var debut = Math.floor(Math.random() * 10);
      queue.push({
        de: ancien[i] || "",
        vers: cible[i] || "",
        debut: debut,
        fin: debut + 9 + Math.floor(Math.random() * 12),
        car: ""
      });
    }

    var frame = 0;

    function etape() {
      var sortie = "";
      var fini = 0;

      for (var j = 0; j < queue.length; j++) {
        var item = queue[j];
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

  /* --------------------------------------------------------- Bilingue FR/EN */

  var textes = {
    fr: {
      brand: "Ecoles Riad",
      home: "Accueil",
      engagement: "Notre engagement",
      cycles: "Nos cycles",
      official: "Site officiel",
      titleFirst: "Les Ecoles",
      titleSecond: "Riad",
      description:
        "Quatre cycles, de la maternelle au lycée, à Aïn Chock depuis 2006. Les réinscriptions pour 2026–2027 sont ouvertes.",
      quote: "Chez les Ecoles Riad, on aime enseigner à notre façon.",
      signature: "Un élève des Ecoles Riad",
      commitmentTitle: "Excellence, exigence, humanité",
      commitmentOne:
        "Former des élèves exigeants et bienveillants, capables de transformer leur environnement plutôt que de le subir.",
      commitmentTwo:
        "Des cours actifs, des projets réels, le goût du dialogue : chaque élève travaille sa curiosité, son intelligence émotionnelle et son autonomie. Un suivi tout au long de l'année l'aide à avancer à son rythme.",
      pillarOne: "Exigence intellectuelle",
      pillarTwo: "Esprit d'initiative",
      pillarThree: "Humanité et respect",
      pillarsLabel: "Nos engagements",
      cyclesTitle: "Nos cycles",
      cyclesIntro:
        "Quatre cycles, une même exigence : chaque élève avance à son rythme, accompagné par une équipe qui connaît son prénom.",
      preschool: "Maternelle",
      preschoolText: "Tout commence ici : curiosité, épanouissement et premiers pas vers l'autonomie.",
      primary: "Primaire",
      primaryText: "Découvrir, expérimenter, construire : les fondations du savoir et de l'imagination.",
      middle: "Collège",
      middleText: "Réfléchir, apprendre, se construire : l'amorce d'un chemin vers la responsabilité.",
      high: "Lycée",
      highText: "Apprendre, argumenter, s'engager : le début d'un avenir prometteur.",
      heroAlt: "Classe des Ecoles Riad",
      themeSombre: "Sombre",
      themeClair: "Clair",
      themeLabel: "Thème",
      languageLabel: "Langue",
      soundLabel: "Sons",
      soundOn: "On",
      soundOff: "Off",
      preferences: "Préférences d'affichage",
      menu: "Ouvrir le menu",
      menuClose: "Fermer le menu",
      navigation: "Navigation principale",
      skipLink: "Aller au contenu",
      languageSwitched: "Langue française activée",
      messageHello: "Merci d'être là.",
      messageBye: "À bientôt !",
      docTitle: "Ecoles Riad — Quatre cycles, de la maternelle au lycée"
    },
    en: {
      brand: "Ecoles Riad",
      home: "Home",
      engagement: "Our commitment",
      cycles: "Our programs",
      official: "Official site",
      titleFirst: "The Schools",
      titleSecond: "Riad",
      description:
        "Four school stages, from preschool to high school, in Aïn Chock since 2006. Enrollment for 2026–2027 is open.",
      quote: "At Ecoles Riad, we love teaching in our own way.",
      signature: "An Ecoles Riad student",
      commitmentTitle: "Excellence, rigour, humanity",
      commitmentOne:
        "Shaping demanding and kind students who transform their environment instead of merely accepting it.",
      commitmentTwo:
        "Active lessons, real projects and a taste for discussion: every student works on curiosity, emotional intelligence and independence. Year-round support helps each one move at their own pace.",
      pillarOne: "Intellectual rigour",
      pillarTwo: "Initiative",
      pillarThree: "Humanity and respect",
      pillarsLabel: "Our commitments",
      cyclesTitle: "Our programs",
      cyclesIntro:
        "Four stages, the same high expectations: every student moves at their own pace, supported by a team that knows them by name.",
      preschool: "Preschool",
      preschoolText: "Everything starts here: curiosity, flourishing and the first steps towards independence.",
      primary: "Primary school",
      primaryText: "Discover, experiment, build: the foundations of knowledge and imagination.",
      middle: "Middle school",
      middleText: "Think, learn, shape yourself: the beginning of a path towards responsibility.",
      high: "High school",
      highText: "Learn, argue, get involved: the start of a promising future.",
      heroAlt: "A classroom at Ecoles Riad",
      themeSombre: "Dark",
      themeClair: "Light",
      themeLabel: "Theme",
      languageLabel: "Language",
      soundLabel: "Sounds",
      soundOn: "On",
      soundOff: "Off",
      preferences: "Display preferences",
      menu: "Open the menu",
      menuClose: "Close the menu",
      navigation: "Main navigation",
      skipLink: "Skip to content",
      languageSwitched: "English language enabled",
      messageHello: "Thanks for stopping by.",
      messageBye: "See you soon.",
      docTitle: "Ecoles Riad — Four school stages, from preschool to high school"
    }
  };

  function lirePreference(cle, defaut) {
    try {
      return window.localStorage.getItem(cle) || defaut;
    } catch (erreur) {
      return defaut;
    }
  }

  function ecrirePreference(cle, valeur) {
    try {
      window.localStorage.setItem(cle, valeur);
    } catch (erreur) {
      /* stockage indisponible : la preference reste en memoire */
    }
  }

  var langueActive = lirePreference("riad-langue", "fr") === "en" ? "en" : "fr";
  var themeActif = lirePreference("riad-theme", "dark") === "light" ? "light" : "dark";
  var sonActif = lirePreference("riad-son", "on") !== "off";
  var segmentTheme = document.getElementById("segment-theme");
  var segmentLangue = document.getElementById("segment-langue");
  var segmentSon = document.getElementById("segment-son");
  var controle = document.getElementById("controle");
  var controleBouton = document.getElementById("controle-bouton");
  var controlePanneau = document.getElementById("controle-panneau");
  var metaTheme = document.querySelector('meta[name="theme-color"]');
  var scene3d = null;
  var majTabindexSegments = [];

  /* Curseur du segment : largeur et decalage calcules depuis l'option active */

  function positionnerPouce(segment, valeur, attribut) {
    if (!segment) return;

    var option = segment.querySelector("[" + attribut + '="' + valeur + '"]');
    if (!option) return;

    segment.style.setProperty("--pouce-largeur", option.offsetWidth + "px");
    segment.style.setProperty("--pouce-decalage", option.offsetLeft + "px");
  }

  /* Groupe de boutons radio : un seul point de tabulation, fleches pour
     changer d'option (pattern ARIA attendu pour role="radiogroup"). */

  function connecterSegment(segment, attribut, appliquer) {
    if (!segment) return;

    var options = Array.prototype.slice.call(segment.querySelectorAll("[" + attribut + "]"));
    if (!options.length) return;

    function optionActive() {
      for (var i = 0; i < options.length; i++) {
        if (options[i].getAttribute("aria-checked") === "true") return options[i];
      }
      return options[0];
    }

    function majTabindex() {
      var active = optionActive();
      options.forEach(function (option) {
        option.tabIndex = option === active ? 0 : -1;
      });
    }

    segment.addEventListener("click", function (e) {
      var option = e.target.closest("[" + attribut + "]");
      if (!option || option.getAttribute("aria-checked") === "true") return;
      appliquer(option);
    });

    segment.addEventListener("keydown", function (e) {
      var index = options.indexOf(document.activeElement);
      if (index === -1) return;

      var cible = null;
      if (e.key === "ArrowRight" || e.key === "ArrowDown") {
        cible = options[(index + 1) % options.length];
      } else if (e.key === "ArrowLeft" || e.key === "ArrowUp") {
        cible = options[(index - 1 + options.length) % options.length];
      } else if (e.key === "Home") {
        cible = options[0];
      } else if (e.key === "End") {
        cible = options[options.length - 1];
      }

      if (!cible) return;
      e.preventDefault();

      if (cible.getAttribute("aria-checked") !== "true") appliquer(cible);
      cible.focus();
    });

    majTabindex();
    majTabindexSegments.push(majTabindex);
  }

  function positionnerPouces() {
    positionnerPouce(segmentTheme, themeActif, "data-theme-option");
    positionnerPouce(segmentLangue, langueActive, "data-lang-option");
    positionnerPouce(segmentSon, sonActif ? "on" : "off", "data-sound-option");
  }

  function mettreAJourCommandes() {
    var t = textes[langueActive];
    var nav = document.querySelector("nav");

    if (segmentTheme) {
      segmentTheme.querySelectorAll("[data-theme-option]").forEach(function (el) {
        el.setAttribute("aria-checked", String(el.dataset.themeOption === themeActif));
      });
      positionnerPouce(segmentTheme, themeActif, "data-theme-option");
    }

    if (segmentLangue) {
      segmentLangue.querySelectorAll("[data-lang-option]").forEach(function (el) {
        el.setAttribute("aria-checked", String(el.dataset.langOption === langueActive));
      });
      positionnerPouce(segmentLangue, langueActive, "data-lang-option");
    }

    if (segmentSon) {
      segmentSon.querySelectorAll("[data-sound-option]").forEach(function (el) {
        var actif = (el.dataset.soundOption === "on") === sonActif;
        el.setAttribute("aria-checked", String(actif));
      });
      positionnerPouce(segmentSon, sonActif ? "on" : "off", "data-sound-option");
    }

    majTabindexSegments.forEach(function (maj) {
      maj();
    });

    if (controlePanneau) controlePanneau.setAttribute("aria-label", t.preferences);
    if (controleBouton) {
      controleBouton.setAttribute("aria-label", t.preferences);
      controleBouton.setAttribute("aria-expanded", String(controle && controle.classList.contains("ouvert")));
    }

    if (nav) nav.setAttribute("aria-label", t.navigation);
    if (boutonMenu) {
      var menuOuvert = menu && menu.classList.contains("ouvert");
      boutonMenu.setAttribute("aria-label", menuOuvert ? t.menuClose : t.menu);
    }
  }

  function appliquerLangue(langue, animer, annoncer) {
    langueActive = langue;
    document.documentElement.lang = langue;

    document.querySelectorAll("[data-i18n]").forEach(function (element) {
      var texte = textes[langue][element.dataset.i18n];
      if (texte === undefined) return;

      if (animer && element.classList.contains("scramble")) {
        scrambler(element, texte, false);
      } else {
        if (element._rafScramble) cancelAnimationFrame(element._rafScramble);
        element.dataset.texte = texte;
        element.textContent = texte;
      }
    });

    document.querySelectorAll("[data-i18n-alt]").forEach(function (element) {
      var texte = textes[langue][element.dataset.i18nAlt];
      if (texte !== undefined) element.alt = texte;
    });

    document.querySelectorAll("[data-i18n-label]").forEach(function (element) {
      var texte = textes[langue][element.dataset.i18nLabel];
      if (texte !== undefined) element.setAttribute("aria-label", texte);
    });

    document.title = textes[langue].docTitle;
    mettreAJourCommandes();
    ecrirePreference("riad-langue", langue);

    /* On n'annonce le changement que sur action explicite, pas au chargement. */
    var annonce = document.getElementById("annonce");
    if (annonce && annoncer) annonce.textContent = textes[langue].languageSwitched;
  }

  function appliquerTheme(theme) {
    themeActif = theme;
    document.documentElement.dataset.theme = theme;
    if (metaTheme) metaTheme.setAttribute("content", theme === "light" ? "#f1f3f2" : "#000000");
    if (scene3d) scene3d.appliquerTheme(theme);
    mettreAJourCommandes();
    ecrirePreference("riad-theme", theme);
  }

  function basculerSon(wanted) {
    if (wanted === sonActif) return;

    if (wanted) {
      sonActif = true;
      activerAudio();
      ecrirePreference("riad-son", "on");
      mettreAJourCommandes();
      jouerSon("bascule", 0.3);
      return;
    }

    /* Signal grave avant de couper : on confirme la desactivation.
       Le repli synthetique est autorise juste apres la coupure. */
    jouerSon(
      "erreur",
      0.18,
      function (autorise) {
        jouerNote(330, 220, 0.3, "sine", 0.022, 0, autorise);
      },
      true
    );
    sonActif = false;
    ecrirePreference("riad-son", "off");
    mettreAJourCommandes();
  }

  connecterSegment(segmentTheme, "data-theme-option", function (option) {
    activerAudio();
    appliquerTheme(option.dataset.themeOption);
    jouerSon("bascule", 0.3);
  });

  connecterSegment(segmentLangue, "data-lang-option", function (option) {
    activerAudio();
    appliquerLangue(option.dataset.langOption, true, true);
    jouerSon("bascule", 0.3);
  });

  connecterSegment(segmentSon, "data-sound-option", function (option) {
    basculerSon(option.dataset.soundOption === "on");
  });

  /* Bouton flottant : ouvre le panneau de preferences, ferme au clic exterieur.
     Le coin bas-droit est une zone intelligente : y placer la souris
     ouvre le panneau sans clic (reserve a la souris, pas au tactile). */

  var ZONE_SURVOL = { x: 280, y: 280 };
  var ouvertParSurvol = false;
  var verrouSurvol = false;

  function ouvrirControle() {
    if (!controle || !controleBouton || controle.classList.contains("ouvert")) return false;
    controle.classList.add("ouvert");
    controleBouton.setAttribute("aria-expanded", "true");
    requestAnimationFrame(positionnerPouces);
    return true;
  }

  function fermerControle() {
    if (!controle || !controleBouton || !controle.classList.contains("ouvert")) return;
    controle.classList.remove("ouvert");
    controleBouton.setAttribute("aria-expanded", "false");
  }

  if (controle && controleBouton) {
    controleBouton.addEventListener("click", function () {
      var ouvert = controle.classList.toggle("ouvert");
      controleBouton.setAttribute("aria-expanded", String(ouvert));

      if (!ouvert) {
        /* Fermeture manuelle : le survol ne rouvre pas tant que la souris
           reste dans le coin. */
        ouvertParSurvol = false;
        verrouSurvol = true;
        return;
      }

      ouvertParSurvol = false;

      requestAnimationFrame(function () {
        positionnerPouces();

        var active = controlePanneau
          ? controlePanneau.querySelector('.segment-option[aria-checked="true"]')
          : null;
        var premiere = active || (controlePanneau ? controlePanneau.querySelector(".segment-option") : null);
        if (premiere) premiere.focus();
      });
    });

    document.addEventListener("click", function (e) {
      if (!controle.classList.contains("ouvert")) return;
      if (controleBouton.contains(e.target)) return;
      if (controlePanneau && controlePanneau.contains(e.target)) return;
      fermerControle();
      ouvertParSurvol = false;
    });

    document.addEventListener("keydown", function (e) {
      if (e.key !== "Escape" || !controle.classList.contains("ouvert")) return;
      fermerControle();
      ouvertParSurvol = false;
      verrouSurvol = true;
      controleBouton.focus();
    });

    /* Coin intelligent : la souris entre dans la zone, le panneau s'ouvre. */

    document.addEventListener(
      "pointermove",
      function (e) {
        if (e.pointerType && e.pointerType !== "mouse") return;

        /* Seul le bouton et le panneau visible comptent : le conteneur
           transparent occupe une zone invisible de 272 px de large. */
        var surControle =
          controleBouton.contains(e.target) ||
          (controlePanneau &&
            controle.classList.contains("ouvert") &&
            controlePanneau.contains(e.target));
        var dansZone =
          e.clientX >= window.innerWidth - ZONE_SURVOL.x &&
          e.clientY >= window.innerHeight - ZONE_SURVOL.y;

        if (dansZone && !surControle) {
          if (verrouSurvol) return;
          if (ouvrirControle()) ouvertParSurvol = true;
          return;
        }

        if (!dansZone && !surControle) {
          verrouSurvol = false;
          if (ouvertParSurvol) {
            fermerControle();
            ouvertParSurvol = false;
          }
        }
      },
      { passive: true }
    );
  }

  window.addEventListener("resize", positionnerPouces, { passive: true });
  window.addEventListener("load", positionnerPouces);

  if (document.fonts && document.fonts.ready) {
    document.fonts.ready.then(positionnerPouces);
  }

  appliquerTheme(themeActif);
  appliquerLangue(langueActive, false);

  /* ------------------------------------------------- Apparition au scroll */

  document.querySelectorAll(".scramble").forEach(function (el) {
    el.dataset.texte = el.textContent;
  });

  document.querySelectorAll(".barre .scramble").forEach(function (el) {
    scrambler(el, el.dataset.texte, false);
  });

  var elementsReveles = document.querySelectorAll(".levrer, .cycles h2");

  if (!("IntersectionObserver" in window)) {
    /* Sans observateur, tout le contenu est affiche immediatement. */
    elementsReveles.forEach(function (el) {
      el.classList.add("vu");
    });
  } else {
    var observateur = new IntersectionObserver(
      function (entrees) {
        entrees.forEach(function (entree) {
          if (!entree.isIntersecting) return;

          entree.target.classList.add("vu");

          if (entree.target.classList.contains("scramble")) {
            scrambler(entree.target, entree.target.dataset.texte, false);
          } else {
            entree.target.querySelectorAll(".scramble").forEach(function (el) {
              scrambler(el, el.dataset.texte, false);
            });
          }

          observateur.unobserve(entree.target);
        });
      },
      { threshold: 0.15, rootMargin: "0px 0px -8% 0px" }
    );

    elementsReveles.forEach(function (el) {
      observateur.observe(el);
    });
  }

  /* ---------------------------------- Sons : fichiers libres + repli synthetique */
  /* Sons d'interface telecharges sur Mixkit (licence Mixkit, attribution
     facultative) : survol, clic, focus, navigation, ouverture de menu,
     bascule de theme et signal positif. Si un fichier ne peut pas etre decode,
     le synthetiseur prend le relais. */

  var audioCtx = null;
  var gainMaitre = null;
  var dernierSonHover = 0;
  var tamponsSon = {};
  var sonsPrecharges = false;

  var CHEMINS_SONS = {
    survol: "sounds/survol.mp3",
    clic: "sounds/clic.mp3",
    focus: "sounds/focus.mp3",
    navigation: "sounds/navigation.mp3",
    menu: "sounds/menu.mp3",
    bascule: "sounds/bascule.mp3",
    positif: "sounds/positif.mp3",
    erreur: "sounds/erreur.mp3"
  };

  function activerAudio() {
    if (!sonActif) return;
    if (!audioCtx) {
      var Ctx = window.AudioContext || window.webkitAudioContext;
      if (!Ctx) return;

      audioCtx = new Ctx();
      gainMaitre = audioCtx.createGain();
      gainMaitre.gain.value = 0.5;
      gainMaitre.connect(audioCtx.destination);
    }

    if (audioCtx.state === "suspended") audioCtx.resume();
    prechargerSons();
  }

  function chargerSon(cle) {
    var chemin = CHEMINS_SONS[cle];
    if (!chemin || !audioCtx) return Promise.resolve(null);

    if (!Object.prototype.hasOwnProperty.call(tamponsSon, cle)) {
      tamponsSon[cle] = fetch(chemin)
        .then(function (rep) {
          if (!rep.ok) throw new Error("fichier son indisponible");
          return rep.arrayBuffer();
        })
        .then(function (donnees) {
          return audioCtx.decodeAudioData(donnees);
        })
        .catch(function () {
          return null;
        });
    }

    return tamponsSon[cle];
  }

  function prechargerSons() {
    if (sonsPrecharges || !sonActif) return;
    sonsPrecharges = true;

    var lancer = function () {
      Object.keys(CHEMINS_SONS).forEach(function (cle) {
        chargerSon(cle);
      });
    };

    if (window.requestIdleCallback) {
      window.requestIdleCallback(lancer, { timeout: 3000 });
    } else {
      window.setTimeout(lancer, 1200);
    }
  }

  function jouerSon(cle, volume, repli, autorise) {
    if (!audioCtx || (!sonActif && !autorise)) return;

    var diffuser = function () {
      Promise.resolve(chargerSon(cle)).then(function (tampon) {
        if (tampon) {
          var source = audioCtx.createBufferSource();
          var gain = audioCtx.createGain();
          source.buffer = tampon;
          gain.gain.value = volume === undefined ? 0.25 : volume;
          source.connect(gain);
          gain.connect(gainMaitre);
          source.start(audioCtx.currentTime);
          return;
        }

        if (repli) repli(Boolean(autorise));
      });
    };

    if (audioCtx.state === "suspended") {
      audioCtx
        .resume()
        .then(diffuser)
        .catch(function () {
          /* contexte bloque : aucun son */
        });
      return;
    }

    if (audioCtx.state !== "running") return;
    diffuser();
  }

  ["pointerdown", "touchstart", "click"].forEach(function (ev) {
    window.addEventListener(ev, activerAudio, { passive: true });
  });

  /* Le clavier active l'audio, mais pas la simple navigation au Tab :
     on evite de telecharger les sons pour un simple changement de focus. */

  document.addEventListener(
    "keydown",
    function (e) {
      if (e.key === "Tab" || e.key === "Shift") return;
      activerAudio();
    },
    { passive: true }
  );

  /* Enveloppe douce : attaque progressive, corps qui decroche, extinction
     progressive. Une harmonique discrete apporte de la chaleur sans durete. */

  function jouerNote(freqDebut, freqFin, duree, type, volume, delai, autorise) {
    /* Le mouvement reduit ne coupe pas le son : seuls les replis synthetiques
       dependent de sonActif, et l'autorisation forcee les laisse passer. */
    if (!audioCtx || audioCtx.state !== "running" || !gainMaitre) return;
    if (!sonActif && !autorise) return;

    var t0 = audioCtx.currentTime + (delai || 0);
    var attaque = Math.min(0.05, duree * 0.35);
    var niveau = volume || 0.035;

    var osc = audioCtx.createOscillator();
    var harmonique = audioCtx.createOscillator();
    var gainHarmonique = audioCtx.createGain();
    var filtre = audioCtx.createBiquadFilter();
    var gain = audioCtx.createGain();

    osc.type = type || "sine";
    harmonique.type = "sine";
    gainHarmonique.gain.value = 0.16;

    osc.frequency.setValueAtTime(freqDebut, t0);
    harmonique.frequency.setValueAtTime(freqDebut * 2, t0);

    if (freqFin && freqFin !== freqDebut) {
      osc.frequency.exponentialRampToValueAtTime(freqFin, t0 + duree);
      harmonique.frequency.exponentialRampToValueAtTime(freqFin * 2, t0 + duree);
    }

    filtre.type = "lowpass";
    filtre.frequency.setValueAtTime(Math.min(3200, freqDebut * 6), t0);
    filtre.Q.value = 0.7;

    gain.gain.setValueAtTime(0.0001, t0);
    gain.gain.linearRampToValueAtTime(niveau, t0 + attaque);
    gain.gain.exponentialRampToValueAtTime(niveau * 0.32, t0 + duree * 0.55);
    gain.gain.exponentialRampToValueAtTime(0.0001, t0 + duree);

    osc.connect(filtre);
    harmonique.connect(gainHarmonique);
    gainHarmonique.connect(filtre);
    filtre.connect(gain);
    gain.connect(gainMaitre);

    osc.start(t0);
    harmonique.start(t0);
    osc.stop(t0 + duree + 0.05);
    harmonique.stop(t0 + duree + 0.05);
  }

  function sonTransistor(index, actif) {
    var notesOn = [329.63, 392.0, 493.88, 659.25];
    var notesOff = [261.63, 293.66, 329.63, 392.0];

    if (actif) {
      jouerSon("positif", 0.2, function () {
        jouerNote(notesOn[index], notesOn[index] * 1.015, 0.45, "sine", 0.036, 0);
      });
    } else {
      jouerNote(notesOff[index], notesOff[index] * 0.94, 0.22, "sine", 0.015, 0);
    }
  }

  function sonMessage(type) {
    if (type === "hello") {
      jouerSon("positif", 0.22, function () {
        jouerNote(493.88, 523.25, 0.42, "sine", 0.034, 0);
        jouerNote(659.25, 659.25, 0.58, "sine", 0.036, 0.09);
      });
    } else if (type === "bye") {
      jouerNote(659.25, 659.25, 0.45, "sine", 0.034, 0);
      jouerNote(493.88, 493.88, 0.65, "sine", 0.036, 0.11);
    }
  }

  document.querySelectorAll(".carte, .bouton, nav a, .segment-option, .piliers li").forEach(function (el) {
    el.addEventListener("pointerenter", function () {
      var maintenant = performance.now();
      if (maintenant - dernierSonHover < 120) return;
      dernierSonHover = maintenant;
      jouerSon("survol", 0.09, function () {
        jouerNote(540, 620, 0.11, "sine", 0.015, 0);
      });
    });
  });

  document.querySelectorAll(".bouton, .bouton-menu, .segment-option, .bouton-controle, nav a:not([href^='#'])").forEach(function (el) {
    el.addEventListener("click", function () {
      activerAudio();
      jouerSon("clic", 0.24, function () {
        jouerNote(420, 560, 0.14, "triangle", 0.028, 0);
      });
    });
  });

  /* Navigation interne : souffle court, seul (pas de clic superpose). */

  document.querySelectorAll('a[href^="#"]').forEach(function (el) {
    el.addEventListener("click", function () {
      jouerSon("navigation", 0.16, function () {
        jouerNote(320, 520, 0.22, "sine", 0.022, 0);
      });
    });
  });

  /* Ouverture du menu et du panneau de preferences : timbre dedie. */

  if (boutonMenu) {
    boutonMenu.addEventListener("click", function () {
      jouerSon("menu", 0.2, function () {
        jouerNote(280, 460, 0.3, "sine", 0.024, 0);
      });
    });
  }

  /* Focus clavier : micro-bip, reserve au focus visible (donc au clavier). */

  document.addEventListener(
    "focusin",
    function (e) {
      var el = e.target;
      if (!el || !el.matches || !el.matches("a, button, [tabindex]")) return;

      var clavier = false;
      try {
        clavier = el.matches(":focus-visible");
      } catch (erreur) {
        clavier = false;
      }
      if (!clavier) return;

      jouerSon("focus", 0.1, function () {
        jouerNote(660, 700, 0.08, "sine", 0.012, 0);
      });
    },
    { passive: true }
  );

  /* ------------------------------------- Messages de defilement + transistors */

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
  var sourisEnAttente = false;

  document.addEventListener(
    "pointermove",
    function (e) {
      if (sourisEnAttente) return;
      sourisEnAttente = true;

      requestAnimationFrame(function () {
        sourisEnAttente = false;
        sourisX = (e.clientX / window.innerWidth - 0.5) * 2;
        sourisY = (e.clientY / window.innerHeight - 0.5) * 2;
      });
    },
    { passive: true }
  );

  function afficherHello() {
    if (!messageFond) return;
    helloVu = true;
    tempsHello = performance.now();
    byeVisible = false;
    messageFond.classList.add("visible");
    scrambler(messageFond, textes[langueActive].messageHello, false);
    sonMessage("hello");
  }

  function afficherBye() {
    if (!messageFond) return;
    byeVisible = true;
    messageFond.classList.add("visible");
    scrambler(messageFond, textes[langueActive].messageBye, false);
    sonMessage("bye");
  }

  function majEtatScroll() {
    var max = hauteurPage - window.innerHeight;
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
        if (messageFond) {
          messageFond.classList.remove("visible");
          scrambler(messageFond, "", false);
        }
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
        if (!helloVu || byeVisible) afficherHello();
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
          if (dernierEtatFin === "bye") afficherBye();
        }, 1400);
      } else if (ecoule < 1300) {
        timerBye = setTimeout(function () {
          timerBye = null;
          if (dernierEtatFin === "bye") afficherBye();
        }, 1300 - ecoule);
      } else {
        afficherBye();
      }
    }
  }

  var scrollEnAttente = false;
  var hauteurPage = 0;

  function mesurerPage() {
    hauteurPage = document.documentElement.scrollHeight;
  }

  window.addEventListener("resize", mesurerPage, { passive: true });
  window.addEventListener("load", mesurerPage);
  document.addEventListener("visibilitychange", mesurerPage);
  mesurerPage();

  window.addEventListener(
    "scroll",
    function () {
      if (scrollEnAttente) return;
      scrollEnAttente = true;

      requestAnimationFrame(function () {
        scrollEnAttente = false;
        majEtatScroll();
      });
    },
    { passive: true }
  );

  majEtatScroll();

  /* ------------------------------------------------------------- Scene 3D */

  async function chargerThree() {
    var urls = [
      "https://cdn.jsdelivr.net/npm/three@0.170.0/build/three.module.js",
      "https://unpkg.com/three@0.170.0/build/three.module.js"
    ];

    for (var i = 0; i < urls.length; i++) {
      try {
        return await import(urls[i]);
      } catch (erreur) {
        /* CDN suivant */
      }
    }

    return null;
  }

  chargerThree().then(function (THREE) {
    if (!THREE) return;

    var canvas = document.getElementById("scene-3d");
    if (!canvas) return;

    var renderer;

    try {
      renderer = new THREE.WebGLRenderer({
        canvas: canvas,
        alpha: true,
        antialias: window.devicePixelRatio <= 1.5
      });
    } catch (erreur) {
      console.warn("WebGL indisponible : la scene 3D est desactivee.", erreur);
      canvas.style.display = "none";
      return;
    }

    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.5));
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFShadowMap;
    /* La carte d'ombres ne change que lorsqu'un transistor bouge : on
       ecrase le passe d'ombre au lieu de le recalculer a chaque image. */
    renderer.shadowMap.autoUpdate = false;
    renderer.shadowMap.needsUpdate = true;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.15;

    var scene = new THREE.Scene();
    var camera = new THREE.OrthographicCamera(-10, 10, 6, -6, 0.1, 100);
    camera.position.set(14, 12.2, 14);

    var redimensionEnAttente = false;

    function redimensionner() {
      var w = window.innerWidth;
      var h = window.innerHeight;
      var aspect = w / h;
      var demiLargeur = Math.max(9.4, 8.6 * aspect);
      var demiHauteur = demiLargeur / aspect;

      camera.left = -demiLargeur;
      camera.right = demiLargeur;
      camera.top = demiHauteur;
      camera.bottom = -demiHauteur;
      /* La carte 3D reste basse dans le cadre : elle ne mord plus sur
         les cartes de cycles et la page reste courte. */
      camera.lookAt(0, demiHauteur * 0.34, 0);
      camera.updateProjectionMatrix();
      renderer.setSize(w, h, false);
    }

    redimensionner();

    window.addEventListener(
      "resize",
      function () {
        if (redimensionEnAttente) return;
        redimensionEnAttente = true;

        requestAnimationFrame(function () {
          redimensionEnAttente = false;
          redimensionner();
        });
      },
      { passive: true }
    );

    var lumiereHemi = new THREE.HemisphereLight(0xdce8ff, 0x0b1016, 1.15);
    scene.add(lumiereHemi);

    var lumierePrincipale = new THREE.DirectionalLight(0xffffff, 1.85);
    lumierePrincipale.position.set(8, 16, 10);
    lumierePrincipale.castShadow = true;
    lumierePrincipale.shadow.mapSize.set(1024, 1024);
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

    for (var gx = -5.4; gx <= 5.41; gx += 0.8) {
      pointsGrille.push(new THREE.Vector3(gx, yGrille, -2.4), new THREE.Vector3(gx, yGrille, 2.4));
    }

    for (var gz = -2.4; gz <= 2.41; gz += 0.8) {
      pointsGrille.push(new THREE.Vector3(-5.4, yGrille, gz), new THREE.Vector3(5.4, yGrille, gz));
    }

    var geoGrille = new THREE.BufferGeometry().setFromPoints(pointsGrille);
    var matGrille = new THREE.LineBasicMaterial({ color: 0x203a31, transparent: true, opacity: 0.6 });
    carte.add(new THREE.LineSegments(geoGrille, matGrille));

    var contour = new THREE.LineLoop(
      new THREE.BufferGeometry().setFromPoints([
        new THREE.Vector3(-5.55, yGrille + 0.002, -2.5),
        new THREE.Vector3(5.55, yGrille + 0.002, -2.5),
        new THREE.Vector3(5.55, yGrille + 0.002, 2.5),
        new THREE.Vector3(-5.55, yGrille + 0.002, 2.5)
      ]),
      new THREE.LineBasicMaterial({ color: 0x355b4e, transparent: true, opacity: 0.7 })
    );
    carte.add(contour);

    var geoAnneau = new THREE.CylinderGeometry(0.22, 0.22, 0.03, 16);
    var geoTrou = new THREE.CylinderGeometry(0.11, 0.11, 0.036, 12);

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

    var reperePuce = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.08, 0.02, 12), matRadiateur);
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

      var corpsC = new THREE.Mesh(new THREE.CylinderGeometry(cfg[2], cfg[2], cfg[3], 18), matCondo);
      corpsC.position.y = cfg[3] / 2;
      corpsC.castShadow = true;
      corpsC.receiveShadow = true;
      condo.add(corpsC);

      var sommetC = new THREE.Mesh(new THREE.CylinderGeometry(cfg[2] * 0.84, cfg[2] * 0.84, 0.03, 18), matMetal);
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
        ajouterPiste(
          [
            [posX[i - 1] + 0.32, 1.35],
            [posX[i - 1] + 0.65, 1.35],
            [posX[i - 1] + 0.85, 1.65],
            [posX[i] - 0.55, 1.65],
            [posX[i] - 0.35, 1.35],
            [posX[i], 1.35]
          ],
          matPiste
        );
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

      [-0.32, 0, 0.32].forEach(function (p) {
        var pad = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.12, 0.025, 12), matOr);
        pad.position.set(p, 0.012, 0.9);
        groupe.add(pad);

        var patteV = new THREE.Mesh(new THREE.CylinderGeometry(0.042, 0.042, 0.52, 8), matMetal);
        patteV.position.set(p, 0.27, 0.9);
        patteV.castShadow = true;
        groupe.add(patteV);

        var patteH = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.08, 0.72), matMetal);
        patteH.position.set(p, 0.52, 0.56);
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

      var trouTab = new THREE.Mesh(new THREE.CylinderGeometry(0.13, 0.13, 0.15, 14), matNoir);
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

    var orbeSignal = new THREE.Mesh(new THREE.SphereGeometry(0.085, 10, 10), matOrbe);
    orbeSignal.visible = false;
    carte.add(orbeSignal);

    var couleurEteinte = new THREE.Color(0x26323e);
    var couleurAllumee = new THREE.Color(0xeafff9);
    var tempsPrecedent = performance.now();
    var boucleActive = false;
    var ombreSale = true;
    var ombreRotationY = 0;
    var ombreRotationX = 0;
    var ombrePositionY = 0;
    var dernierRendu = 0;
    /* Fond 3D discret : 30 images/s suffisent et liberent la carte graphique. */
    var cadenceRendu = mouvementReduit ? 1000 / 24 : 1000 / 30;

    function animer(maintenant) {
      if (!boucleActive) return;

      var dt = Math.min((maintenant - tempsPrecedent) / 1000, 0.05);
      tempsPrecedent = maintenant;

      var cibleRotY = mouvementReduit ? 0 : sourisX * 0.045;
      var cibleRotX = mouvementReduit ? 0 : sourisY * 0.028;
      carte.rotation.y += (cibleRotY - carte.rotation.y) * Math.min(1, dt * 1.8);
      carte.rotation.x += (cibleRotX - carte.rotation.x) * Math.min(1, dt * 1.8);
      carte.position.y = mouvementReduit ? 0 : Math.sin(maintenant * 0.0009) * 0.06;

      /* L'ombre suit la carte : on ne la recalcule que lorsque le deplacement
         devient perceptible (sinon elle resterait detachee de la 3D). */
      var rotationVue = Math.abs(carte.rotation.y - ombreRotationY) +
        Math.abs(carte.rotation.x - ombreRotationX);
      var positionVue = Math.abs(carte.position.y - ombrePositionY);

      if (rotationVue > 0.002 || positionVue > 0.01) {
        ombreSale = true;
        ombreRotationY = carte.rotation.y;
        ombreRotationX = carte.rotation.x;
        ombrePositionY = carte.position.y;
      }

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

        if (byeVisible || etatsTransistors[i] || impulsions[i] > 0) ombreSale = true;
      }

      if (nbActifs > 0) {
        orbeSignal.visible = true;
        var prog = (maintenant * 0.00032) % 1;
        var xMax = posX[Math.min(nbActifs - 1, 3)];
        orbeSignal.position.set(
          -4.4 + (xMax + 4.4) * prog,
          0.31,
          1.35 + Math.sin(prog * Math.PI * 6) * 0.18
        );
      } else {
        orbeSignal.visible = false;
      }

      if (maintenant - dernierRendu >= cadenceRendu) {
        if (ombreSale) {
          renderer.shadowMap.needsUpdate = true;
          ombreSale = false;
        }
        renderer.render(scene, camera);
        dernierRendu = maintenant;
      }

      requestAnimationFrame(animer);
    }

    function demarrerBoucle() {
      if (boucleActive) return;
      boucleActive = true;
      tempsPrecedent = performance.now();
      requestAnimationFrame(animer);
    }

    document.addEventListener("visibilitychange", function () {
      if (document.hidden) {
        boucleActive = false;
      } else {
        demarrerBoucle();
      }
    });

    function appliquerTheme3D(theme) {
      if (theme === "light") {
        lumiereHemi.color.setHex(0xffffff);
        lumiereHemi.groundColor.setHex(0xb7c6c2);
        lumiereHemi.intensity = 1.55;
        lumierePrincipale.intensity = 2.1;
        lumiereContour.intensity = 0.35;
        renderer.toneMappingExposure = 1;
      } else {
        lumiereHemi.color.setHex(0xdce8ff);
        lumiereHemi.groundColor.setHex(0x0b1016);
        lumiereHemi.intensity = 1.15;
        lumierePrincipale.intensity = 1.85;
        lumiereContour.intensity = 0.55;
        renderer.toneMappingExposure = 1.15;
      }
    }

    scene3d = { appliquerTheme: appliquerTheme3D };
    appliquerTheme3D(themeActif);
    demarrerBoucle();
  }).catch(function (erreur) {
    console.warn("Scene 3D indisponible :", erreur);
  });
})();
