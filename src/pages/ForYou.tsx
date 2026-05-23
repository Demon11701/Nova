import { useState, useEffect, useMemo } from 'react';
import { format } from 'date-fns';
import { es } from 'date-fns/locale';
import { Heart, Sparkles, Feather, CalendarDays, Edit2, Check, Flame, BookOpen, Smile } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useLiveQuery } from 'dexie-react-hooks';
import { db } from '../store/db';
import { getDailyAffirmation } from '../services/affirmations';
import { calculateStreak, calculateHabitsStreak } from '../services/streakUtils';
import styles from './ForYou.module.css';

const TODAY_DATE = new Date().toISOString().split('T')[0]; // 'YYYY-MM-DD'
const DAILY_AFFIRMATION = getDailyAffirmation();

export function ForYou() {
  const navigate = useNavigate();
  const [selectedMood, setSelectedMood] = useState<string | null>(null);

  const [nickname, setNickname] = useState('Preciosa');
  const [avatarUrl, setAvatarUrl] = useState('https://i.pinimg.com/736x/8f/3e/6b/8f3e6bb6adfc2c2901dbfa153fb50942.jpg');
  const [dailyGoal, setDailyGoal] = useState('Beber al menos 2 litros de agua y leer 10 páginas antes de dormir.');
  const [isEditingGoal, setIsEditingGoal] = useState(false);
  const [tempGoal, setTempGoal] = useState('');
  const [habitsStreak, setHabitsStreak] = useState(0);

  // Live DB queries
  const todayMood = useLiveQuery(() =>
    db.quickMoodEntries.where('date').equals(TODAY_DATE).first()
  );
  const pendingCount = useLiveQuery(() =>
    db.tasks.filter(t => !t.isCompleted).count()
  ) ?? 0;
  const journalTimestamps = useLiveQuery(async () => {
    const e = await db.journalEntries.toArray();
    return e.map(x => x.timestamp);
  }) ?? [];
  const moodTimestamps = useLiveQuery(async () => {
    const [q, d] = await Promise.all([db.quickMoodEntries.toArray(), db.moodEntries.toArray()]);
    return [...q, ...d].map(x => x.timestamp);
  }) ?? [];

  const journalStreak = useMemo(() => calculateStreak(journalTimestamps), [journalTimestamps]);
  const moodStreak = useMemo(() => calculateStreak(moodTimestamps), [moodTimestamps]);

  // Today's soft care progress
  const habitsToday = useMemo(() => {
    const today = new Date().toDateString();
    const am: string[] = JSON.parse(localStorage.getItem(`soft_routines_am_${today}`) ?? '[]');
    const pm: string[] = JSON.parse(localStorage.getItem(`soft_routines_pm_${today}`) ?? '[]');
    const legacy: string[] = JSON.parse(localStorage.getItem(`soft_routines_${today}`) ?? '[]');
    return am.length + pm.length + legacy.length;
  }, []);

  useEffect(() => {
    const savedName = localStorage.getItem('profile_nickname');
    const savedAvatar = localStorage.getItem('profile_avatar');
    const savedGoal = localStorage.getItem('daily_goal');
    if (savedName) setNickname(savedName);
    if (savedAvatar) setAvatarUrl(savedAvatar);
    if (savedGoal) setDailyGoal(savedGoal);
    setHabitsStreak(calculateHabitsStreak());
  }, []);

  // Auto-restore today's mood from DB
  useEffect(() => {
    if (todayMood && selectedMood === null) {
      setSelectedMood(todayMood.moodId);
    }
  }, [todayMood]);

  const today = new Date();
  const dateFormatted = format(today, "EEEE, d 'de' MMMM", { locale: es });

  const hour = today.getHours();
  let greeting = `Hola, mi ${nickname}`;
  if (hour < 12) greeting = `Buenos días, ${nickname} ☀️`;
  else if (hour < 19) greeting = `Buenas tardes, chaparrita 🌸`;
  else greeting = `Buenas noches, ojitos preciosos 🌙`;

  const moods = [
    { id: '1', emoji: '✨', label: 'radiante' },
    { id: '2', emoji: '☕', label: 'chill' },
    { id: '3', emoji: '☁️', label: 'soft' },
    { id: '4', emoji: '🥀', label: 'sensible' },
    { id: '5', emoji: '🔋', label: 'cansada' },
  ];

  const quickActions = [
    { icon: <Feather size={20} />, label: 'Journal', color: 'bg-pink', path: '/mind' },
    { icon: <CalendarDays size={20} />, label: 'Planner', color: 'bg-green', path: '/week' },
    { icon: <Sparkles size={20} />, label: 'Glow up', color: 'bg-brown', path: '/care' },
    { icon: <Heart size={20} />, label: 'Comfort', color: 'bg-dark', path: '/care' },
  ];

  const moodQuotes: Record<string, string> = {
    '1': '¡Ahí está mi estrellita! Sabía que hoy ibas a brillar así. Nadie, nadie brilla como tú, chaparrita. Disfruta cada segundo de este día tan tuyo. 💅✨',
    '2': 'Qué rico cuando estás así de tranquilita, ojitos preciosos. Un día chill es exactamente lo que mereces. Saboréalo sin culpa. ☁️☕',
    '3': 'Modo suavecita activado, mi niña hermosa. Bájale al ruido del mundo, ponte tu cobijita y date todos los mimos que puedas. Lo mereces completito. 🎀🌸',
    '4': 'Oye, mi estrellita... está bien sentir de todo. Esos ojitos preciosos pueden llorar si quieren, que no pasa nada. Tu sensibilidad te hace única y especial. 🧸🥀',
    '5': 'Chaparrita, escúchame: hoy le bajas a los pendientes y le subes al descanso. Tu cuerpo te está pidiendo una pausa y tú se la mereces. Batería en carga. 🔋💤',
  };

  const handleMoodSelect = async (moodId: string) => {
    const isDeselecting = selectedMood === moodId;
    setSelectedMood(isDeselecting ? null : moodId);

    if (isDeselecting) {
      if (todayMood?.id !== undefined) await db.quickMoodEntries.delete(todayMood.id);
      return;
    }

    const mood = moods.find(m => m.id === moodId)!;
    const payload = { timestamp: Date.now(), date: TODAY_DATE, moodId, emoji: mood.emoji, label: mood.label };

    if (todayMood?.id !== undefined) {
      await db.quickMoodEntries.update(todayMood.id, payload);
    } else {
      await db.quickMoodEntries.add(payload);
    }
  };

  const handleSaveGoal = () => {
    const cleaned = tempGoal.trim();
    if (cleaned) {
      setDailyGoal(cleaned);
      localStorage.setItem('daily_goal', cleaned);
    }
    setIsEditingGoal(false);
  };

  const streaks = [
    { icon: <BookOpen size={14} />, label: 'Diario', count: journalStreak, color: 'var(--accent-soft-pink)' },
    { icon: <Smile size={14} />, label: 'Mood', count: moodStreak, color: 'var(--accent-warm-brown)' },
    { icon: <Flame size={14} />, label: 'Mimos', count: habitsStreak, color: '#799F79' },
  ];

  return (
    <div className={styles.container}>
      {/* Header */}
      <header className={styles.header}>
        <div className={styles.greetingBox}>
          <h1 className={`${styles.greeting} serif-text`}>{greeting}</h1>
          <p className={styles.date}>{dateFormatted}</p>
        </div>
        <div className={styles.profilePic} onClick={() => navigate('/profile')} style={{ cursor: 'pointer' }}>
          <img src={avatarUrl} alt="Profile" onError={(e) => { (e.target as HTMLImageElement).src = 'https://i.pinimg.com/736x/8f/3e/6b/8f3e6bb6adfc2c2901dbfa153fb50942.jpg'; }} />
        </div>
      </header>

      {/* Streak Pills */}
      <div className={styles.streakRow}>
        {streaks.map(s => (
          <div key={s.label} className={styles.streakPill} style={{ '--streak-color': s.color } as React.CSSProperties}>
            <span className={styles.streakIcon} style={{ color: s.color }}>{s.icon}</span>
            <span className={styles.streakCount}>{s.count}</span>
            <span className={styles.streakLabel}>{s.label}</span>
          </div>
        ))}
      </div>

      <div className={styles.gridContainer}>
        {/* Motivation Widget */}
        <section className={`${styles.motivationWidget} glass-panel-darker`}>
          <p className={`${styles.quoteText} serif-text`}>
            {selectedMood ? moodQuotes[selectedMood] : DAILY_AFFIRMATION}
          </p>
        </section>

        {/* Mood Tracker */}
        <section className={styles.section}>
          <div className={styles.sectionHeader}>
            <h2 className={styles.sectionTitle}>¿Cómo te sientes hoy?</h2>
            {selectedMood && <span className={styles.savedBadge}>✓ Guardado</span>}
          </div>
          <div className={`${styles.moodContainer} no-scrollbar`}>
            {moods.map((mood) => (
              <button
                key={mood.id}
                className={`${styles.moodBtn} glass-panel ${selectedMood === mood.id ? styles.moodSelected : ''}`}
                onClick={() => handleMoodSelect(mood.id)}
              >
                <span className={styles.moodEmoji}>{mood.emoji}</span>
                <span className={styles.moodLabel}>{mood.label}</span>
              </button>
            ))}
          </div>
        </section>

        {/* Quick Actions */}
        <section className={styles.section}>
          <h2 className={styles.sectionTitle}>Tus atajos</h2>
          <div className={styles.actionsGrid}>
            {quickActions.map((action, idx) => (
              <button key={idx} className={styles.actionCard} onClick={() => navigate(action.path)}>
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
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <span className={styles.taskTag}>Prioridad</span>
                {!isEditingGoal ? (
                  <button onClick={() => { setTempGoal(dailyGoal); setIsEditingGoal(true); }}
                    style={{ color: 'var(--text-secondary)', padding: '2px', display: 'flex' }}
                    className="hover-lift">
                    <Edit2 size={12} />
                  </button>
                ) : (
                  <button onClick={handleSaveGoal} disabled={!tempGoal.trim()}
                    style={{ color: '#799F79', padding: '2px', display: 'flex' }}
                    className="hover-lift">
                    <Check size={14} />
                  </button>
                )}
              </div>
            </div>

            {isEditingGoal ? (
              <textarea
                value={tempGoal}
                onChange={e => setTempGoal(e.target.value)}
                className={styles.goalTextarea}
                maxLength={100}
              />
            ) : (
              <p className={styles.taskDesc}>{dailyGoal}</p>
            )}

            {/* Mini daily stats */}
            <div className={styles.miniStats}>
              <span className={styles.miniStat}>
                <CalendarDays size={12} />
                {pendingCount} {pendingCount === 1 ? 'tarea pendiente' : 'tareas pendientes'}
              </span>
              <span className={styles.miniStat}>
                <Heart size={12} />
                {habitsToday} {habitsToday === 1 ? 'mimo hecho' : 'mimos hechos'}
              </span>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}
