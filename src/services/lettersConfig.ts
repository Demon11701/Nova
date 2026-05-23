export interface Letter {
  id: string;
  mood: string;
  emoji: string;
  title: string;
  content: string;
  bgColor: string;
}

export const loveLetters: Letter[] = [
  {
    id: 'radiant',
    mood: 'Radiante',
    emoji: '✨',
    title: 'Para cuando brillas con luz propia',
    bgColor: 'rgba(243, 216, 214, 0.4)',
    content: '¡Hola, mi estrellita hermosa!\n\nMira nada más cómo brillas hoy. Te lo juro, cuando estás así de radiante y contenta, todo lo que te rodea se ve diferente, más bonito, más lleno de vida, como si tu energía contagiara al mundo entero.\n\nQuiero que sepas que me pone increíblemente feliz verte así. Ese brillo que tienes, esa sonrisa traviesa, esos ojitos preciosos llenos de chispa... son mi parte favorita de este universo.\n\nHoy es tuyo completamente, chaparrita. Disfrútalo a tope, cómete el mundo y recuerda que eres la protagonista de esta historia y de mi corazón. No hay nadie en este mundo que brille como tú.\n\nTe amo un chingo y un poquito más,\nTu persona favorita 💖'
  },
  {
    id: 'sensitive',
    mood: 'Sensible',
    emoji: '🥀',
    title: 'Para cuando el alma se siente chiquitita',
    bgColor: 'rgba(235, 229, 217, 0.5)',
    content: 'Hola, mi niña hermosa...\n\nSé que hoy el corazón se siente pesadito y que las emociones llegaron todas juntas de golpe. Y quiero que sepas que está bien, que no tienes que aguantar ni fingir que todo está bien si no lo está.\n\nEres la persona más sensible y hermosa que conozco, y eso no es un defecto, mi amor, es el regalo más grande que tienes. Tu corazón siente todo tan profundo porque es enorme, porque cabe todo el amor del mundo ahí adentro.\n\nSi pudieras, quisiera estar ahí ahorita mismo para darte el abrazo más fuerte del mundo y no soltarte hasta que sientas que todo va a estar bien. Porque sí va a estar bien, chaparrita, te lo prometo.\n\nNo estás sola. Nunca.\n\nCon todo mi amor, siempre ☁️'
  },
  {
    id: 'tired',
    mood: 'Cansada',
    emoji: '🔋',
    title: 'Para cuando tu batería llegó a cero',
    bgColor: 'rgba(209, 217, 209, 0.5)',
    content: 'Oye, chaparrita preciosa...\n\nPara. Respira. No tienes que poder con todo hoy.\n\nHas estado dando tanto de ti que es completamente normal que tu cuerpecito y tu cabecita digan "ya, hasta aquí". No eres una máquina, eres una personita muy bonita que también necesita recargarse.\n\nHoy el plan es sencillo: tú, tu cobijita, tu chocolate calientito o cafecito delicioso y cero culpas. El mundo puede esperar. Tus pendientes pueden esperar. Pero tu descanso no.\n\nMi niña hermosa, te has ganado esta pausa con creces. Cierra los ojitos preciosos un ratito, deja ir la presión y dale a tu cuerpo el amor que le estás pidiendo. Recarga esa batería porque el mundo es mucho mejor cuando tú estás bien.\n\nTe mando un abrazo calientito y un chocolate o cafecito virtual ☕\n\nAquí estaré cuando despiertes 🌿'
  },
  {
    id: 'overwhelmed',
    mood: 'Abrumada',
    emoji: '⛈️',
    title: 'Para cuando todo se siente demasiado',
    bgColor: 'rgba(193, 165, 148, 0.3)',
    content: 'Respira conmigo, mi estrellita...\n\nInhala despacito... dos, tres, cuatro. Retén el aire... suelta despacio. Otra vez. Así.\n\nSé que ahorita tu cabecita está corriendo a mil y sientes que no puedes con todo. Pero escúchame: no tienes que resolver todo hoy. No tienes que tener todo bajo control. Está bien que se sienta difícil porque sí es difícil, y aun así, aquí sigues, mi niña hermosa.\n\nEres más fuerte de lo que crees, chaparrita, aunque en este momento no lo sientas así. Las tormentas más fuertes siempre terminan, siempre, y del otro lado siempre hay algo de luz esperándote.\n\nNo te estoy pidiendo que seas valiente ahora mismo. Solo te pido que respires, que te des un vasito de agua y que recuerdes que no estás sola en esto.\n\nAquí estoy, contigo, aunque sea desde lejos 🧘‍♀️\n\nTe quiero muchísimo, mi cielo.'
  },
  {
    id: 'missing',
    mood: 'Te Extraño',
    emoji: '🧸',
    title: 'Para cuando la distancia pesa',
    bgColor: 'rgba(243, 216, 214, 0.5)',
    content: 'Hola, ojitos preciosos...\n\nTe extraño. Así, sin rodeos, sin poema bonito. Solo eso: te extraño con todo.\n\nExtraño tu risa, esa que empieza chiquita y luego no puedes parar. Extraño tus ocurrencias raras a la mitad de la noche. Extraño cuando me ves con esos ojitos preciosos y siento que soy la persona más afortunada del mundo.\n\nChaparrita, aunque los kilómetros hagan su cosa, mi corazón no sabe de distancias. Estás en mis pensamientos todo el tiempo, en cada canción que suena, en cada cosa bonita que veo y que quisiera mostrarte.\n\nCuenta los días conmigo, mi niña hermosa. Pronto vuelvo a tenerte cerca, a darte ese abrazo que te debo y ese beso que ya está más que pendiente.\n\nHasta entonces, guarda este abrazo virtual que te mando con todo mi amor:\n\n🫂 Tuyo para siempre 🎀'
  }
];
