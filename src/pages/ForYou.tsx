import { useState } from 'react';
import { format } from 'date-fns';
import { es } from 'date-fns/locale';
import { Heart, Sparkles, Feather, CalendarDays } from 'lucide-react';
import styles from './ForYou.module.css';

export function ForYou() {
  const [selectedMood, setSelectedMood] = useState<string | null>(null);

  const today = new Date();
  const dateFormatted = format(today, "EEEE, d 'de' MMMM", { locale: es });
  
  // A simple greeting logic based on time could be added, for now static:
  const hour = today.getHours();
  let greeting = "Hello, pretty";
  if (hour < 12) greeting = "Good morning, pretty";
  else if (hour < 19) greeting = "Good afternoon, pretty";
  else greeting = "Good evening, gorgeous";

  const moods = [
    { id: '1', emoji: '✨', label: 'radiante' },
    { id: '2', emoji: '☕', label: 'chill' },
    { id: '3', emoji: '☁️', label: 'soft' },
    { id: '4', emoji: '🥀', label: 'sensible' },
    { id: '5', emoji: '🔋', label: 'cansada' },
  ];

  const quickActions = [
    { icon: <Feather size={20} />, label: 'Journal', color: 'bg-pink' },
    { icon: <CalendarDays size={20} />, label: 'Planner', color: 'bg-green' },
    { icon: <Sparkles size={20} />, label: 'Glow up', color: 'bg-brown' },
    { icon: <Heart size={20} />, label: 'Comfort', color: 'bg-dark' },
  ];

  return (
    <div className={styles.container}>
      {/* Header Section */}
      <header className={styles.header}>
        <div className={styles.greetingBox}>
          <h1 className={`${styles.greeting} serif-text`}>{greeting}</h1>
          <p className={styles.date}>{dateFormatted}</p>
        </div>
        <div className={styles.profilePic}>
          <img src="https://i.pinimg.com/736x/8f/3e/6b/8f3e6bb6adfc2c2901dbfa153fb50942.jpg" alt="Profile" />
        </div>
      </header>

      <div className={styles.gridContainer}>
        {/* Motivation Widget */}
        <section className={`${styles.motivationWidget} glass-panel-darker`}>
          <p className={`${styles.quoteText} serif-text`}>
            ✨ Hoy toca brillar un poquito. Eres la *main character* de esta historia, no lo olvides.
          </p>
        </section>

        {/* Mood Tracker Quick */}
        <section className={styles.section}>
          <div className={styles.sectionHeader}>
            <h2 className={styles.sectionTitle}>¿Cómo te sientes hoy?</h2>
          </div>
          <div className={`${styles.moodContainer} no-scrollbar`}>
            {moods.map((mood) => (
              <button
                key={mood.id}
                className={`${styles.moodBtn} glass-panel ${selectedMood === mood.id ? styles.moodSelected : ''}`}
                onClick={() => setSelectedMood(mood.id)}
              >
                <span className={styles.moodEmoji}>{mood.emoji}</span>
                <span className={styles.moodLabel}>{mood.label}</span>
              </button>
            ))}
          </div>
        </section>

        {/* Quick Shortcuts */}
        <section className={styles.section}>
          <h2 className={styles.sectionTitle}>Tus atajos</h2>
          <div className={styles.actionsGrid}>
            {quickActions.map((action, idx) => (
              <button key={idx} className={styles.actionCard}>
                <div className={`${styles.actionIcon} glass-panel ${styles[action.color]}`}>
                  {action.icon}
                </div>
                <span className={styles.actionLabel}>{action.label}</span>
              </button>
            ))}
          </div>
        </section>

        {/* Daily Summary */}
        <section className={`${styles.section} ${styles.summarySection}`}>
          <h2 className={styles.sectionTitle}>Resumen del día</h2>
          <div className={`${styles.taskCard} glass-panel`}>
            <div className={styles.taskCardHeader}>
              <h3>Meta del día</h3>
              <span className={styles.taskTag}>Prioridad</span>
            </div>
            <p className={styles.taskDesc}>Beber al menos 2 litros de agua y leer 10 páginas antes de dormir.</p>
          </div>
        </section>
      </div>
    </div>
  );
}
