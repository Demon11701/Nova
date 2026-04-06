import type { MoodEntry } from '../store/db';

export function getWeeklyInsights(entries: MoodEntry[]): string[] {
  if (entries.length < 3) {
    return ["Necesitas reunir al menos 3 días de registros para que podamos analizar tus patrones y encontrar conexiones significativas. ¡Sigue así!"];
  }

  const sorted = [...entries].sort((a, b) => a.timestamp - b.timestamp);
  
  let totalEnergy = 0, totalAnxiety = 0;
  
  sorted.forEach(e => {
    totalEnergy += e.energy;
    totalAnxiety += e.anxiety;
  });

  const avgEnergy = totalEnergy / sorted.length;
  const avgAnxiety = totalAnxiety / sorted.length;

  const insights: string[] = [];

  // Correlation Examples
  
  // 1. Energía y Ansiedad baja vs Sociabilidad
  // Buscamos los "mejores días" (energía alta o ansiedad baja)
  const bestDays = sorted.filter(e => e.energy >= 4 && e.anxiety <= 3);
  if (bestDays.length > 0) {
    const avgSocInBestDays = bestDays.reduce((acc, curr) => acc + curr.sociability, 0) / bestDays.length;
    if (avgSocInBestDays < 3) {
      insights.push("Últimamente te sientes más plena y con mejor vibra cuando tu nivel de sociabilidad es bajo. Son evidentes tus días de recarga introspectiva ✨.");
    } else if (avgSocInBestDays > 3.5) {
      insights.push("Tus días con mejor energía suelen estar conectados a los días en los que socializas más. Claramente recargas tu energía con tu gente cercana ✨.");
    }
  }

  // 2. Ansiedad vs Autoestima
  const highAnxietyDays = sorted.filter(e => e.anxiety >= 4);
  if (highAnxietyDays.length > 0) {
    const avgEsteemHighAnx = highAnxietyDays.reduce((acc, curr) => acc + curr.selfEsteem, 0) / highAnxietyDays.length;
    if (avgEsteemHighAnx < 3) {
      insights.push("Hemos notado que en tus picos de ansiedad, tiendes a ser un poco dura contigo misma sobre tu autoestima. Es momento de ser más gentil contigo ☁️.");
    }
  }

  // General trend
  if (avgEnergy <= 2.5 && avgAnxiety >= 3.5) {
    insights.push("Ha sido una semana emocionalmente demandante. Está bien poner pausa, bajar la velocidad y darle prioridad a que tu mente descanse.");
  } else if (avgEnergy > 3.5 && avgAnxiety < 3) {
    insights.push("Tus niveles de energía están brillantes últimamente y tu mente está calmada. Aprovecha este *main character momentum* 💅.");
  }

  if (insights.length === 0) {
    insights.push("Tienes un equilibrio hermoso en estos días. No hay picos de tensión, estás manteniendo una estabilidad emocional que debes celebrar 🪴.");
  }

  return insights;
}
