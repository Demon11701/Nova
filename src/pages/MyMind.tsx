import { useState, useRef } from 'react';
import { useLiveQuery } from 'dexie-react-hooks';
import { db } from '../store/db';
import { getWeeklyInsights } from '../services/patternEngine';
import styles from './MyMind.module.css';
import { MoodSlider } from '../components/MoodSlider';
import { Lock, Unlock, Feather, BookOpen, Star, BarChart2 } from 'lucide-react';

export function MyMind() {
  // --- Security State ---
  const [isLocked, setIsLocked] = useState(true);
  const [pin, setPin] = useState('');
  
  // --- Journal State ---
  const [quickThought, setQuickThought] = useState('');
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  
  // --- Mood Tracker State ---
  const [dayName, setDayName] = useState('');
  const [energy, setEnergy] = useState(3);
  const [anxiety, setAnxiety] = useState(3);
  const [selfEsteem, setSelfEsteem] = useState(3);
  const [motivation, setMotivation] = useState(3);
  const [sociability, setSociability] = useState(3);

  // --- Database Queries (Dexie) ---
  const journalEntries = useLiveQuery(
    () => db.journalEntries.orderBy('timestamp').reverse().toArray()
  ) || [];

  const moodEntries = useLiveQuery(
    () => db.moodEntries.orderBy('timestamp').toArray()
  ) || [];

  // --- Derived Data ---
  const insights = getWeeklyInsights(moodEntries);

  const prompts = [
    "¿Qué te está drenando la energía hoy?",
    "¿Cuáles fueron tus 'main character moments' esta semana?",
    "Escribe 3 cosas que amas de ti misma."
  ];

  // --- Handlers ---
  const handleUnlock = (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = e.target.value;
    setPin(val);
    if (val === '0000') {
      setIsLocked(false);
    }
  };

  const handleSaveJournal = async () => {
    if (!quickThought.trim()) return;
    
    const text = quickThought.trim();
    const title = text.length > 25 ? text.substring(0, 25) + '...' : text;
    
    const now = new Date();
    const rawDate = new Intl.DateTimeFormat('es-MX', { 
      weekday: 'long', hour: 'numeric', minute: 'numeric' 
    }).format(now);
    const dateFormatted = rawDate.charAt(0).toUpperCase() + rawDate.slice(1);

    await db.journalEntries.add({
      timestamp: now.getTime(),
      date: dateFormatted,
      title: title,
      preview: text,
      tags: ['desahogo'],
    });

    setQuickThought('');
  };

  const handleSaveMood = async () => {
    if (!dayName.trim()) return;

    const now = new Date();
    const rawDate = new Intl.DateTimeFormat('es-MX', { 
      weekday: 'long', month: 'long', day: 'numeric'
    }).format(now);
    
    await db.moodEntries.add({
      timestamp: now.getTime(),
      date: rawDate,
      dayName: dayName.trim(),
      energy,
      anxiety,
      selfEsteem,
      motivation,
      sociability
    });

    // Reset mood form intentionally to default
    setDayName('');
    setEnergy(3);
    setAnxiety(3);
    setSelfEsteem(3);
    setMotivation(3);
    setSociability(3);
  };

  const handlePromptClick = (prompt: string) => {
    setQuickThought(prompt + "\n\n");
    if (textareaRef.current) {
      textareaRef.current.focus();
    }
  };

  // --- Views ---

  if (isLocked) {
    return (
      <div className={`${styles.container} ${styles.lockScreen}`}>
        <div className={`glass-panel-darker ${styles.lockBox}`}>
          <div className={styles.lockIconBox}>
            <Lock size={40} className={styles.lockIcon} />
          </div>
          <h1 className="serif-text">My Mind</h1>
          <p className={styles.lockSubtitle}>Tu espacio íntimo y seguro. Usa FaceID, Huella o tu PIN.</p>
          <input 
            type="password" 
            maxLength={4}
            value={pin}
            onChange={handleUnlock}
            placeholder="PIN"
            className={styles.pinInput}
          />
        </div>
      </div>
    );
  }

  return (
    <div className={styles.container}>
      <header className={styles.header}>
        <div className={styles.titleBox}>
          <h1 className="serif-text">My Mind</h1>
          <p className={styles.subtitle}><Unlock size={14} style={{display:'inline'}}/> Desbloqueado y seguro.</p>
        </div>
      </header>

      <div className={styles.contentGrid}>
        
        {/* COL 1: MOOD & INSIGHTS */}
        <div className={styles.columnGroup}>
          <section className={styles.section}>
            <h2 className={styles.sectionTitle}>
              <BarChart2 size={18} className={styles.sectionIcon} /> 
              How I Feel
            </h2>
            <div className={`glass-panel ${styles.moodCard}`}>
              <div className={styles.moodNameGroup}>
                 <label className={styles.label}>Nombra tu día</label>
                 <input 
                    className={styles.dayNameInput} 
                    placeholder="Ej. Día de recarga total ✨" 
                    value={dayName}
                    onChange={(e) => setDayName(e.target.value)}
                 />
              </div>

              <div className={styles.slidersGroup}>
                <MoodSlider 
                  label="Energía" value={energy} onChange={setEnergy} 
                  emojiArray={['🔋','🪫','🔌','⚡️','🔥']} 
                />
                <MoodSlider 
                  label="Ansiedad" value={anxiety} onChange={setAnxiety} 
                  emojiArray={['🧘‍♀️','☁️','🌧','🌩','🌪']} 
                />
                <MoodSlider 
                  label="Autoestima" value={selfEsteem} onChange={setSelfEsteem} 
                  emojiArray={['🥀','🌱','🌿','🌸','✨']} 
                />
                <MoodSlider 
                  label="Motivación" value={motivation} onChange={setMotivation} 
                  emojiArray={['🫠','🥱','🤔','🏃‍♀️','🚀']} 
                />
                <MoodSlider 
                  label="Sociabilidad" value={sociability} onChange={setSociability} 
                  emojiArray={['🔕','🎧','☕️','🥂','🪩']} 
                />
              </div>

              <button 
                className={`${styles.saveBtn} hover-lift`} style={{marginTop: '16px', width: '100%', opacity: dayName ? 1 : 0.5}}
                onClick={handleSaveMood} disabled={!dayName.trim()}
              >
                Registrar Mood
              </button>
            </div>
          </section>

          <section className={styles.section}>
            <h2 className={styles.sectionTitle}>
              <Star size={18} className={styles.sectionIcon} /> 
              Patrones & Insights
            </h2>
            <div className={`glass-panel-darker ${styles.insightsCard}`}>
               {insights.map((insight, idx) => (
                 <p key={idx} className={styles.insightText}>{insight}</p>
               ))}
               <span className={styles.insightDisclaimer}>Análisis basado en tus últimos 7 días.</span>
            </div>
          </section>
        </div>

        {/* COL 2: JOURNALING */}
        <div className={styles.columnGroup}>
          <section className={styles.section}>
             <h2 className={styles.sectionTitle}>
              <Feather size={18} className={styles.sectionIcon} /> 
              Journaling Liberta
             </h2>
             
             {/* Prompts Quick Actions */}
             <div className={styles.promptsScroller + " no-scrollbar"}>
                {prompts.map(prompt => (
                  <button 
                    key={prompt}
                    className={`${styles.promptPill} hover-lift`}
                    onClick={() => handlePromptClick(prompt)}
                  >
                    {prompt}
                  </button>
                ))}
             </div>

             <div className={`glass-panel ${styles.editorCard}`}>
                <textarea 
                  ref={textareaRef}
                  className={`${styles.textarea} no-scrollbar`}
                  placeholder="El papel lo soporta todo. ¿Qué te drena, qué te llena?"
                  value={quickThought}
                  onChange={(e) => setQuickThought(e.target.value)}
                />
                <div className={styles.editorActions}>
                  <span className={styles.charCount}>{quickThought.length} let it go...</span>
                  <button 
                    className={`${styles.saveBtn} hover-lift`}
                    onClick={handleSaveJournal}
                    disabled={!quickThought.trim()}
                    style={{ opacity: quickThought.trim() ? 1 : 0.5 }}
                  >
                    Desahogar
                  </button>
                </div>
              </div>
          </section>

          {/* Recent Entries */}
          <section className={styles.section}>
            <div className={styles.sectionHeader}>
              <h2 className={styles.sectionTitle}>
                <BookOpen size={18} className={styles.sectionIcon} /> 
                Archivos Privados
              </h2>
            </div>
            
            <div className={styles.entriesList}>
              {journalEntries.length === 0 ? (
                <p style={{ color: 'var(--text-secondary)', textAlign: 'center', margin: '20px 0' }}>
                  Aún no tienes registros en tu diario.
                </p>
              ) : (
                journalEntries.map((entry) => (
                <div key={entry.id} className={`glass-panel ${styles.entryCard} hover-lift`}>
                  <div className={styles.entryHeader}>
                    <h3 className={styles.entryTitle}>{entry.title}</h3>
                    <span className={styles.entryDate}>{entry.date}</span>
                  </div>
                  <p className={styles.entryPreview}>{entry.preview}</p>
                  <div className={styles.entryTags}>
                    {entry.tags?.map(tag => (
                      <span key={tag} className={styles.tag}>#{tag}</span>
                    ))}
                  </div>
                </div>
              )))}
            </div>
          </section>
        </div>

      </div>
    </div>
  );
}
