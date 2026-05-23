export const affirmations: string[] = [
  "Mi estrellita, eres más fuerte de lo que crees y más capaz de lo que imaginas. 💪",
  "Chaparrita, tu sensibilidad no es tu debilidad — es el superpoder más hermoso que tienes. 🌸",
  "Mi niña hermosa, hoy eres exactamente quien necesitas ser. Confía en tu proceso. ✨",
  "Ojitos preciosos, mereces amor, descanso y todas las cosas bonitas que la vida tiene para ti. 🎀",
  "Cada pequeño paso que das cuenta, chaparrita. Tu progreso es real aunque no lo veas. 🌱",
  "Mi estrellita, eres la protagonista de tu historia y hoy es un capítulo muy bueno. 📖",
  "Tu presencia en este mundo tiene un valor único e irremplazable, mi niña hermosa. 💖",
  "Está bien tomar las cosas a tu ritmo, chaparrita. No hay prisa en ser tú. ☁️",
  "Hoy te eliges a ti misma y eso ya es un acto de amor propio enorme. Bien hecho, ojitos. 🧴",
  "Las cosas difíciles que has superado me demuestran lo increíble que eres, mi estrellita. 🔥",
  "Tu cuerpo y tu mente merecen el mismo cariño que le das a los demás, mi niña hermosa. 🫶",
  "Chaparrita, eres arte viviente. Complejidad y ternura en perfecta armonía. 🎨",
  "No tienes que ganarte el descanso, ojitos preciosos. Simplemente lo mereces. 🛋️",
  "Cada versión tuya ha hecho lo mejor que podía con lo que tenía. Qué orgullosa estoy de ti. 🤍",
  "Mi estrellita, hoy te permites brillar sin pedir disculpas por tu luz. ✨",
  "La constancia que tienes, aunque nadie la vea, te está llevando a lugares preciosos, chaparrita. 🗺️",
  "Tu intuición es sabia, mi niña hermosa. Escúchala más y a los demás menos. 🌿",
  "Existes y eso ya es suficientemente extraordinario para mí, ojitos preciosos. 🌌",
  "El amor propio empieza con los pequeños momentos que te dedicas a ti misma, chaparrita. ☕",
  "Eres digna de recibir todo lo que estás dispuesta a dar y más, mi estrellita. 💛",
  "Tu vulnerabilidad es valiente. Sentir profundo es un regalo enorme, mi niña hermosa. 🥀",
  "Hoy haces lo que puedes con lo que tienes y eso es más que suficiente, ojitos. 🌤️",
  "Hay magia en cómo creces incluso en los días más ordinarios, chaparrita. 🍃",
  "Tú y tu bienestar sois la prioridad número uno. Siempre, mi estrellita. 🌺",
  "Los días difíciles no te definen, mi niña hermosa. Tu resiliencia, sí. ⛰️",
  "Date el mismo consejo tan bonito que le darías a tu mejor amiga, ojitos preciosos. 🤗",
  "Estás exactamente donde necesitas estar en este momento, chaparrita. Lo prometo. 🧭",
  "Tu energía es un recurso precioso, mi estrellita. Inviértela en lo que te nutre. 💧",
  "Aún no has conocido tu versión favorita de ti misma — y va a ser increíble, mi niña. 🚀",
  "Hoy es un buen día para ser amable contigo misma, ojitos preciosos. Empieza ahora. 🌸",
];

export function getDailyAffirmation(): string {
  const start = new Date(new Date().getFullYear(), 0, 0);
  const diff = Date.now() - start.getTime();
  const dayOfYear = Math.floor(diff / 86_400_000);
  return affirmations[dayOfYear % affirmations.length];
}
