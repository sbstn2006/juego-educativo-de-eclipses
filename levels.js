/**
 * Datos de niveles, carteles y preguntas — Aventura Eclipse
 */
const GameData = (function () {
  "use strict";

  const SIGNS = {
    l1_intro: {
      title: "Bienvenido, explorador",
      body: "Un eclipse ocurre cuando un astro tapa la luz de otro visto desde la Tierra. ¡En esta aventura lo descubrirás saltando!",
    },
    l1_tipos: {
      title: "Dos tipos de eclipse",
      body: "Eclipse solar: la Luna tapa al Sol. Eclipse lunar: la Tierra tapa la luz que llega a la Luna. ¡Memorízalo!",
    },
    l2_solar: {
      title: "Eclipse solar",
      body: "La Luna se coloca ENTRE la Tierra y el Sol. El día se oscurece. Nunca mires el Sol sin protección certificada.",
    },
    l3_lunar: {
      title: "Eclipse lunar",
      body: "La Tierra se interpone entre el Sol y la Luna. La Luna puede verse rojiza: la llaman «Luna de sangre».",
    },
    l4_orbita: {
      title: "¿Por qué no cada mes?",
      body: "La órbita de la Luna está inclinada. La mayoría de veces la Luna pasa «arriba» o «abajo» del Sol y no hay eclipse.",
    },
    l4_seguridad: {
      title: "Protege tus ojos",
      body: "Gafas certificadas para eclipse, proyección en caja o filtros especiales. Gafas de sol normales NO sirven.",
    },
    l5_final: {
      title: "Hangar del guardián",
      body: "Tu nave está lista. Antes del combate final deberás demostrar lo aprendido en el hangar (botón 👾 del menú).",
    },
  };

  const QUESTIONS = {
    l1q: {
      q: "Según el cartel: ¿qué es un eclipse?",
      options: [
        "Un astro tapa la luz de otro visto desde la Tierra",
        "Cuando llueve de noche",
        "Cuando la Luna desaparece para siempre",
      ],
      correct: 0,
      tip: "Lee el cartel de bienvenida: es un tapón de luz entre astros.",
    },
    l2q: {
      q: "En un eclipse solar, ¿qué tapa al Sol?",
      options: ["La Luna", "La Tierra", "Marte"],
      correct: 0,
      tip: "La Luna está entre nosotros y el Sol.",
    },
    l3q: {
      q: "En un eclipse lunar, ¿quién proyecta sombra sobre la Luna?",
      options: ["La Luna", "La Tierra", "Júpiter"],
      correct: 1,
      tip: "La Tierra bloquea la luz del Sol hacia la Luna.",
    },
    l4q: {
      q: "¿Por qué no hay eclipse todos los meses?",
      options: [
        "La órbita lunar está inclinada",
        "El Sol se apaga un día al mes",
        "La Luna no gira",
      ],
      correct: 0,
      tip: "La Luna suele pasar al lado del Sol visto desde aquí.",
    },
    l4q2: {
      q: "¿Qué es seguro para ver un eclipse solar?",
      options: [
        "Gafas certificadas para eclipse",
        "Gafas de sol normales",
        "Mirar directo sin nada",
      ],
      correct: 0,
      tip: "Hace falta protección especial certificada.",
    },
    l5q: {
      q: "¿Cómo se llama a veces la Luna en eclipse lunar total?",
      options: ["Luna de sangre", "Luna verde", "Luna invisible"],
      correct: 0,
      tip: "Puede verse rojiza por la atmósfera terrestre.",
    },
  };

  const BOSS_UNLOCK_QUESTIONS = [
    {
      q: "¿Qué tapa al Sol en un eclipse solar?",
      options: ["La Luna", "La Tierra", "Una nube"],
      correct: 0,
      tip: "Repasa el nivel de la costa solar.",
    },
    {
      q: "¿Qué color puede tener la Luna en eclipse lunar total?",
      options: ["Rojiza", "Azul eléctrico", "Transparente"],
      correct: 0,
      tip: "La atmósfera filtra la luz del Sol.",
    },
    {
      q: "¿Puedes mirar un eclipse solar sin protección?",
      options: ["No, daña los ojos", "Sí, un segundo", "Solo con binoculares normales"],
      correct: 0,
      tip: "¡Cuidado con tus ojos!",
    },
    {
      q: "¿Por qué no hay eclipse en cada luna llena?",
      options: [
        "La órbita lunar está inclinada",
        "El Sol es más pequeño",
        "Porque hace frío",
      ],
      correct: 0,
      tip: "La alineación no ocurre siempre.",
    },
    {
      q: "¿Cuántos tipos principales de eclipse estudiaste?",
      options: ["Solar y lunar", "Solo solar", "Ninguno"],
      correct: 0,
      tip: "Dos tipos: solar y lunar.",
    },
  ];

  const LEVELS = [
    {
      id: 1,
      name: "Observatorio estelar",
      theme: "observatory",
      width: 3400,
      spawn: { x: 80, y: 380 },
      signs: [
        { x: 120, y: 300, w: 70, h: 90, id: "l1_intro" },
        { x: 520, y: 250, w: 70, h: 90, id: "l1_tipos" },
      ],
      platforms: [
        { x: 0, y: 420, w: 520, h: 120 },
        { x: 580, y: 420, w: 2780, h: 120 },
        { x: 700, y: 330, w: 100, h: 26 },
        { x: 900, y: 280, w: 90, h: 26 },
        { x: 1100, y: 340, w: 100, h: 26 },
        { x: 1350, y: 300, w: 90, h: 26 },
        { x: 1550, y: 250, w: 100, h: 26 },
        { x: 1800, y: 320, w: 110, h: 26 },
        { x: 2050, y: 270, w: 100, h: 26 },
        { x: 2300, y: 340, w: 120, h: 26 },
        { x: 2550, y: 290, w: 100, h: 26 },
        { x: 2800, y: 350, w: 100, h: 26 },
      ],
      movingPlatforms: [
        { x: 1250, y: 360, w: 90, h: 22, minX: 1250, maxX: 1450, dir: 1, speed: 2.2 },
        { x: 2100, y: 380, w: 85, h: 22, minX: 2100, maxX: 2280, dir: -1, speed: 2.8 },
      ],
      hazards: [
        { type: "spike", x: 650, y: 400, w: 40, h: 20 },
        { type: "spike", x: 1680, y: 400, w: 50, h: 20 },
        { type: "spike", x: 2650, y: 400, w: 60, h: 20 },
        { type: "meteor", x: 1000, y: 0, vx: 0.8, vy: 2.5, r: 14 },
        { type: "meteor", x: 2000, y: -80, vx: -1.2, vy: 3, r: 12 },
        { type: "meteor", x: 2900, y: -40, vx: 0.5, vy: 2.8, r: 16 },
      ],
      gates: [{ x: 440, y: 358, w: 70, h: 64, q: "l1q" }],
      barriers: [{ x: 520, y: 0, w: 56, h: 540, gate: 0, full: true }],
      exit: { x: 3250, y: 360, w: 60, h: 70 },
      decor: [
        { type: "telescope", x: 200, y: 350 },
        { type: "dome", x: 50, y: 280 },
      ],
    },
    {
      id: 2,
      name: "Costa del eclipse solar",
      theme: "solar",
      width: 3800,
      spawn: { x: 60, y: 380 },
      signs: [{ x: 100, y: 310, w: 70, h: 90, id: "l2_solar" }],
      platforms: [
        { x: 0, y: 420, w: 920, h: 120 },
        { x: 1000, y: 420, w: 2800, h: 120 },
        { x: 1150, y: 330, w: 100, h: 26 },
        { x: 1380, y: 280, w: 90, h: 26 },
        { x: 1600, y: 350, w: 110, h: 26 },
        { x: 1850, y: 300, w: 100, h: 26 },
        { x: 2100, y: 250, w: 90, h: 26 },
        { x: 2350, y: 320, w: 110, h: 26 },
        { x: 2600, y: 270, w: 100, h: 26 },
        { x: 2850, y: 340, w: 120, h: 26 },
        { x: 3100, y: 290, w: 100, h: 26 },
        { x: 3350, y: 350, w: 100, h: 26 },
      ],
      movingPlatforms: [
        { x: 1500, y: 370, w: 95, h: 22, minX: 1500, maxX: 1720, dir: 1, speed: 2.5 },
        { x: 2450, y: 360, w: 90, h: 22, minX: 2450, maxX: 2680, dir: -1, speed: 3 },
      ],
      hazards: [
        { type: "spike", x: 1050, y: 400, w: 45, h: 20 },
        { type: "spike", x: 1950, y: 400, w: 55, h: 20 },
        { type: "spike", x: 3000, y: 400, w: 50, h: 20 },
        { type: "meteor", x: 1300, y: -60, vx: 1, vy: 2.8, r: 15 },
        { type: "meteor", x: 2200, y: -100, vx: -0.9, vy: 3.2, r: 13 },
        { type: "meteor", x: 3200, y: -30, vx: 0.6, vy: 2.6, r: 14 },
      ],
      gates: [{ x: 840, y: 358, w: 70, h: 64, q: "l2q" }],
      barriers: [{ x: 920, y: 0, w: 56, h: 540, gate: 0, full: true }],
      exit: { x: 3650, y: 360, w: 60, h: 70 },
      decor: [
        { type: "sun", x: 3000, y: 80 },
        { type: "palm", x: 300, y: 380 },
      ],
    },
    {
      id: 3,
      name: "Caverna luna roja",
      theme: "lunar",
      width: 4000,
      spawn: { x: 60, y: 380 },
      signs: [{ x: 90, y: 300, w: 70, h: 90, id: "l3_lunar" }],
      platforms: [
        { x: 0, y: 420, w: 960, h: 120 },
        { x: 1040, y: 420, w: 2960, h: 120 },
        { x: 1200, y: 330, w: 100, h: 26 },
        { x: 1450, y: 280, w: 90, h: 26 },
        { x: 1700, y: 350, w: 110, h: 26 },
        { x: 1950, y: 300, w: 100, h: 26 },
        { x: 2200, y: 250, w: 90, h: 26 },
        { x: 2450, y: 320, w: 110, h: 26 },
        { x: 2700, y: 270, w: 100, h: 26 },
        { x: 2950, y: 340, w: 120, h: 26 },
        { x: 3200, y: 290, w: 100, h: 26 },
        { x: 3450, y: 350, w: 100, h: 26 },
      ],
      movingPlatforms: [
        { x: 1600, y: 365, w: 88, h: 22, minX: 1600, maxX: 1820, dir: 1, speed: 2.4 },
        { x: 2550, y: 355, w: 92, h: 22, minX: 2550, maxX: 2780, dir: -1, speed: 3.2 },
      ],
      hazards: [
        { type: "spike", x: 1100, y: 400, w: 50, h: 20 },
        { type: "spike", x: 2100, y: 400, w: 55, h: 20 },
        { type: "spike", x: 3300, y: 400, w: 60, h: 20 },
        { type: "meteor", x: 1400, y: -50, vx: 0.7, vy: 3, r: 14 },
        { type: "meteor", x: 2400, y: -90, vx: -1.1, vy: 2.9, r: 16 },
        { type: "meteor", x: 3500, y: -20, vx: 0.9, vy: 3.1, r: 12 },
      ],
      gates: [{ x: 880, y: 358, w: 70, h: 64, q: "l3q" }],
      barriers: [{ x: 960, y: 0, w: 56, h: 540, gate: 0, full: true }],
      exit: { x: 3850, y: 360, w: 60, h: 70 },
      decor: [{ type: "crystal", x: 400, y: 350 }],
    },
    {
      id: 4,
      name: "Puente orbital",
      theme: "orbit",
      width: 4200,
      spawn: { x: 60, y: 380 },
      signs: [
        { x: 80, y: 300, w: 70, h: 90, id: "l4_orbita" },
        { x: 1400, y: 260, w: 70, h: 90, id: "l4_seguridad" },
      ],
      platforms: [
        { x: 0, y: 420, w: 1120, h: 120 },
        { x: 1200, y: 420, w: 880, h: 120 },
        { x: 2160, y: 420, w: 880, h: 120 },
        { x: 3120, y: 420, w: 1080, h: 120 },
        { x: 1300, y: 330, w: 100, h: 26 },
        { x: 1750, y: 280, w: 90, h: 26 },
        { x: 2500, y: 320, w: 110, h: 26 },
        { x: 2900, y: 270, w: 100, h: 26 },
        { x: 3400, y: 340, w: 110, h: 26 },
      ],
      movingPlatforms: [
        { x: 1550, y: 360, w: 90, h: 22, minX: 1550, maxX: 1780, dir: 1, speed: 2.6 },
        { x: 2650, y: 350, w: 88, h: 22, minX: 2650, maxX: 2880, dir: -1, speed: 2.9 },
      ],
      hazards: [
        { type: "spike", x: 1250, y: 400, w: 45, h: 20 },
        { type: "spike", x: 2200, y: 400, w: 50, h: 20 },
        { type: "spike", x: 3500, y: 400, w: 55, h: 20 },
        { type: "meteor", x: 1500, y: -70, vx: 1.2, vy: 2.7, r: 15 },
        { type: "meteor", x: 2800, y: -50, vx: -0.8, vy: 3, r: 14 },
        { type: "meteor", x: 3700, y: -80, vx: 0.5, vy: 2.9, r: 13 },
      ],
      gates: [
        { x: 1040, y: 358, w: 70, h: 64, q: "l4q" },
        { x: 2080, y: 358, w: 70, h: 64, q: "l4q2" },
      ],
      barriers: [
        { x: 1120, y: 0, w: 56, h: 540, gate: 0, full: true },
        { x: 2160, y: 0, w: 56, h: 540, gate: 1, full: true },
      ],
      exit: { x: 4050, y: 360, w: 60, h: 70 },
      decor: [{ type: "orbitRing", x: 600, y: 120 }],
    },
    {
      id: 5,
      name: "Torre del guardián",
      theme: "tower",
      width: 3200,
      spawn: { x: 60, y: 380 },
      signs: [{ x: 100, y: 300, w: 70, h: 90, id: "l5_final" }],
      platforms: [
        { x: 0, y: 420, w: 760, h: 120 },
        { x: 840, y: 420, w: 2360, h: 120 },
        { x: 1000, y: 330, w: 100, h: 26 },
        { x: 1250, y: 280, w: 90, h: 26 },
        { x: 1500, y: 350, w: 110, h: 26 },
        { x: 1750, y: 300, w: 100, h: 26 },
        { x: 2000, y: 250, w: 90, h: 26 },
        { x: 2250, y: 320, w: 110, h: 26 },
        { x: 2500, y: 270, w: 100, h: 26 },
        { x: 2750, y: 340, w: 120, h: 26 },
      ],
      movingPlatforms: [
        { x: 1350, y: 365, w: 90, h: 22, minX: 1350, maxX: 1580, dir: 1, speed: 2.7 },
        { x: 2350, y: 355, w: 88, h: 22, minX: 2350, maxX: 2580, dir: -1, speed: 3.1 },
      ],
      hazards: [
        { type: "spike", x: 900, y: 400, w: 50, h: 20 },
        { type: "spike", x: 1900, y: 400, w: 55, h: 20 },
        { type: "spike", x: 2900, y: 400, w: 60, h: 20 },
        { type: "meteor", x: 1200, y: -40, vx: 0.9, vy: 3, r: 14 },
        { type: "meteor", x: 2100, y: -90, vx: -1, vy: 2.8, r: 15 },
        { type: "meteor", x: 3000, y: -60, vx: 0.7, vy: 3.2, r: 13 },
      ],
      gates: [{ x: 680, y: 358, w: 70, h: 64, q: "l5q" }],
      barriers: [{ x: 760, y: 0, w: 56, h: 540, gate: 0, full: true }],
      exit: { x: 3050, y: 360, w: 60, h: 70 },
      decor: [{ type: "rocket", x: 2700, y: 320 }],
    },
  ];

  return { SIGNS, QUESTIONS, BOSS_UNLOCK_QUESTIONS, LEVELS };
})();
