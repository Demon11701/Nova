import { useState, useEffect, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Mail, MailOpen, Sparkles, Heart, CheckCircle2, Circle, X, Plus, Sun, Moon, Trash2 } from 'lucide-react';
import { useLiveQuery } from 'dexie-react-hooks';
import { db, type CustomLetter } from '../store/db';
import { loveLetters, type Letter } from '../services/lettersConfig';
import styles from './SoftCare.module.css';

type Period = 'am' | 'pm';

const AM_HABITS = [
  { id: 'skincare_am', label: 'Skincare de mañana', desc: 'Empezar el día con la piel lista', emoji: '🧴' },
  { id: 'breakfast', label: 'Desayuno nutritivo', desc: 'Darle energía a tu cuerpo', emoji: '🥣' },
  { id: 'water_am', label: 'Primer vaso de agua', desc: 'Hidratación desde el inicio', emoji: '💧' },
  { id: 'affirmation', label: 'Afirmación del día', desc: 'Recordarte lo increíble que eres', emoji: '✨' },
  { id: 'sunscreen', label: 'Protector solar', desc: 'Cuidar tu piel del sol', emoji: '☀️' },
];

const PM_HABITS = [
  { id: 'skincare_pm', label: 'Skincare nocturno', desc: 'Ritual de noche para la piel', emoji: '🌙' },
  { id: 'stretch_pm', label: 'Estiramiento suave', desc: 'Soltar la tensión del día', emoji: '🧘‍♀️' },
  { id: 'read_pm', label: 'Lectura 10 páginas', desc: 'Desconectar con un libro', emoji: '📖' },
  { id: 'gratitude', label: 'Gratitud del día', desc: 'Anotar 3 cosas lindas de hoy', emoji: '🍃' },
  { id: 'chocolate_pm', label: 'Chocolate caliente o Café', desc: 'Tu chocolate calientito bebible o un café chill', emoji: '☕' },
];

const MOOD_OPTIONS = [
  { emoji: '✨', label: 'Radiante', bgColor: 'rgba(243, 216, 214, 0.4)' },
  { emoji: '🥀', label: 'Sensible', bgColor: 'rgba(235, 229, 217, 0.5)' },
  { emoji: '🔋', label: 'Cansada', bgColor: 'rgba(209, 217, 209, 0.5)' },
  { emoji: '⛈️', label: 'Abrumada', bgColor: 'rgba(193, 165, 148, 0.3)' },
  { emoji: '🧸', label: 'Te extraño', bgColor: 'rgba(243, 216, 214, 0.5)' },
];

const EMOJI_OPTIONS = ['🌸', '✨', '🧘‍♀️', '💧', '🛁', '🎧', '🍫', '📖', '🥛', '🧸', '🍵', '🧴'];

interface GlowUpHabit {
  id: string;
  label: string;
  desc: string;
  emoji: string;
  isCustom?: boolean;
  rawId?: number;
}

type CombinedLetter = (Letter & { isCustom?: false }) | (CustomLetter & { isCustom: true });

export function SoftCare() {
  const [activeLetter, setActiveLetter] = useState<CombinedLetter | null>(null);
  const [hoveredLetter, setHoveredLetter] = useState<string | null>(null);
  const [period, setPeriod] = useState<Period>('am');
  const [completedHabits, setCompletedHabits] = useState<string[]>([]);
  const [showAddLetter, setShowAddLetter] = useState(false);
  const [showAddRoutine, setShowAddRoutine] = useState(false);

  // New letter form state
  const [newLetterMood, setNewLetterMood] = useState(MOOD_OPTIONS[0]);
  const [newLetterTitle, setNewLetterTitle] = useState('');
  const [newLetterContent, setNewLetterContent] = useState('');

  // New routine form state
  const [newRoutineLabel, setNewRoutineLabel] = useState('');
  const [newRoutineDesc, setNewRoutineDesc] = useState('');
  const [newRoutineEmoji, setNewRoutineEmoji] = useState('🌸');

  const customLettersDB = useLiveQuery(() => db.customLetters.orderBy('timestamp').reverse().toArray()) ?? [];
  const customRoutinesDB = useLiveQuery(() => db.customRoutines.where('period').equals(period).toArray()) ?? [];

  const allLetters: CombinedLetter[] = [
    ...loveLetters.map(l => ({ ...l, isCustom: false as const })),
    ...customLettersDB.map(l => ({ ...l, isCustom: true as const })),
  ];

  const todayKey = new Date().toDateString();
  const storageKey = `soft_routines_${period}_${todayKey}`;

  useEffect(() => {
    const saved = localStorage.getItem(storageKey);
    setCompletedHabits(saved ? JSON.parse(saved) : []);
  }, [period, storageKey]);

  const habits = useMemo<GlowUpHabit[]>(() => {
    const defaultList = period === 'am' ? AM_HABITS : PM_HABITS;
    return [
      ...defaultList,
      ...customRoutinesDB.map(r => ({
        id: `custom_routine_${r.id}`,
        label: r.label,
        desc: r.desc,
        emoji: r.emoji,
        isCustom: true,
        rawId: r.id!
      }))
    ];
  }, [period, customRoutinesDB]);


  const toggleHabit = (id: string) => {
    const updated = completedHabits.includes(id)
      ? completedHabits.filter(h => h !== id)
      : [...completedHabits, id];
    setCompletedHabits(updated);
    localStorage.setItem(storageKey, JSON.stringify(updated));
  };

  const allDone = habits.length > 0 && completedHabits.length >= habits.length;

  const handleSaveCustomLetter = async () => {
    if (!newLetterTitle.trim() || !newLetterContent.trim()) return;
    await db.customLetters.add({
      timestamp: Date.now(),
      mood: newLetterMood.label,
      emoji: newLetterMood.emoji,
      title: newLetterTitle.trim(),
      content: newLetterContent.trim(),
      bgColor: newLetterMood.bgColor,
    });
    setNewLetterTitle('');
    setNewLetterContent('');
    setNewLetterMood(MOOD_OPTIONS[0]);
    setShowAddLetter(false);
  };

  const handleDeleteCustomLetter = async (id: number, e: React.MouseEvent) => {
    e.stopPropagation();
    await db.customLetters.delete(id);
    if (activeLetter && 'isCustom' in activeLetter && activeLetter.id === id) {
      setActiveLetter(null);
    }
  };

  const handleSaveCustomRoutine = async () => {
    if (!newRoutineLabel.trim()) return;
    await db.customRoutines.add({
      period,
      label: newRoutineLabel.trim(),
      desc: newRoutineDesc.trim() || 'Hábito de autocuidado',
      emoji: newRoutineEmoji,
    });
    setNewRoutineLabel('');
    setNewRoutineDesc('');
    setNewRoutineEmoji('🌸');
    setShowAddRoutine(false);
  };

  const handleDeleteCustomRoutine = async (id: number, e: React.MouseEvent) => {
    e.stopPropagation();
    await db.customRoutines.delete(id);
    const updated = completedHabits.filter(h => h !== `custom_routine_${id}`);
    setCompletedHabits(updated);
    localStorage.setItem(storageKey, JSON.stringify(updated));
  };

  const getLetterId = (l: CombinedLetter) =>
    l.isCustom ? `custom_${l.id}` : (l as Letter).id;

  return (
    <div className={styles.container}>
      <header className={styles.header}>
        <h1 className="serif-text">Soft Care</h1>
        <p className={styles.subtitle}>Tu rincón de amor propio y mimos, mi estrellita. Aquí nadie te juzga. 🌸</p>
      </header>

      <div className={styles.gridContainer}>
        {/* LOVE LETTERS SECTION */}
        <section className={`${styles.section} glass-panel-darker`}>
          <div className={styles.sectionHeader}>
            <Heart size={20} className={styles.sectionIcon} />
            <h2 className={`${styles.sectionTitle} serif-text`}>Cajita de Cartas</h2>
            <button className={styles.addLetterBtn} onClick={() => setShowAddLetter(true)} title="Escribir carta propia">
              <Plus size={16} />
            </button>
          </div>
          <p className={styles.sectionDesc}>
            Elige un sobre que hable con tu corazón ahorita, ojitos preciosos. {customLettersDB.length > 0 && `(${customLettersDB.length} tuyas 💌)`}
          </p>

          <div className={styles.envelopeGrid}>
            {allLetters.map((letter) => {
              const lid = getLetterId(letter);
              return (
                <button
                  key={lid}
                  className={`${styles.envelopeCard} hover-lift`}
                  onClick={() => setActiveLetter(letter)}
                  onMouseEnter={() => setHoveredLetter(lid)}
                  onMouseLeave={() => setHoveredLetter(null)}
                >
                  <div className={styles.envelopeIconWrapper} style={{ backgroundColor: letter.bgColor }}>
                    {hoveredLetter === lid ? (
                      <MailOpen size={32} className={styles.mailIconOpen} />
                    ) : (
                      <Mail size={32} className={styles.mailIcon} />
                    )}
                  </div>
                  <span className={styles.envelopeEmoji}>{letter.emoji}</span>
                  <span className={styles.envelopeMood}>{letter.isCustom ? letter.mood : (letter as Letter).mood}</span>
                  {letter.isCustom && (
                    <button
                      className={styles.deleteLetterBtn}
                      onClick={(e) => handleDeleteCustomLetter(letter.id!, e)}
                      title="Borrar"
                    >
                      <X size={10} />
                    </button>
                  )}
                </button>
              );
            })}
          </div>
        </section>

        {/* GLOW-UP CHECKLIST SECTION */}
        <section className={`glass-panel ${styles.section} ${styles.routineSection}`}>
          <div className={styles.sectionHeader}>
            <Sparkles size={20} className={styles.sectionIcon} />
            <h2 className={`${styles.sectionTitle} serif-text`}>Glow Up</h2>
            <button className={styles.addRoutineBtn} onClick={() => setShowAddRoutine(true)} title="Añadir rutina propia">
              <Plus size={16} />
            </button>
            {/* AM/PM Toggle */}
            <div className={styles.periodToggle}>
              <button
                className={`${styles.periodBtn} ${period === 'am' ? styles.periodActive : ''}`}
                onClick={() => setPeriod('am')}
              >
                <Sun size={14} /> AM
              </button>
              <button
                className={`${styles.periodBtn} ${period === 'pm' ? styles.periodActive : ''}`}
                onClick={() => setPeriod('pm')}
              >
                <Moon size={14} /> PM
              </button>
            </div>
          </div>
          <p className={styles.sectionDesc}>
            {period === 'am' ? 'Mimos de mañana para empezar el día amándote, chaparrita. ☀️' : 'Ritual nocturno para cerrar el día con calma y cariño, mi niña hermosa. 🌙'}
          </p>

          <div className={styles.habitsList}>
            {habits.map(habit => {
              const done = completedHabits.includes(habit.id);
              const isCustom = habit.isCustom;
              return (
                <div key={habit.id} className={styles.habitItemWrapper}>
                  <button onClick={() => toggleHabit(habit.id)}
                    className={`${styles.habitItem} ${done ? styles.habitCompleted : ''}`}>
                    <span className={styles.habitEmoji}>{habit.emoji}</span>
                    <div className={styles.habitText}>
                      <p className={styles.habitLabel}>{habit.label}</p>
                      <p className={styles.habitDesc}>{habit.desc}</p>
                    </div>
                    <div className={styles.checkbox}>
                      {done ? <CheckCircle2 size={22} className={styles.checkedIcon} /> : <Circle size={22} className={styles.uncheckedIcon} />}
                    </div>
                  </button>
                  {isCustom && (
                    <button
                      className={styles.deleteHabitBtn}
                      onClick={(e) => handleDeleteCustomRoutine(habit.rawId!, e)}
                      title="Eliminar este mimo"
                    >
                      <Trash2 size={15} />
                    </button>
                  )}
                </div>
              );
            })}
          </div>

          {allDone && (
            <motion.div initial={{ scale: 0.9, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} className={styles.completedToast}>
              {period === 'am'
                ? '☀️ ¡Mañana conquistada, mi estrellita! Tu día empieza con todo el amor del mundo.'
                : '🌙 ¡Ritual nocturno completo, chaparrita! Mereces el mejor descanso. Te lo ganaste.'}
            </motion.div>
          )}
        </section>
      </div>

      {/* ADD CUSTOM LETTER MODAL */}
      <AnimatePresence>
        {showAddLetter && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            className={styles.modalOverlay} onClick={() => setShowAddLetter(false)}>
            <motion.div
              initial={{ y: 40, scale: 0.95, opacity: 0 }}
              animate={{ y: 0, scale: 1, opacity: 1 }}
              exit={{ y: 40, scale: 0.95, opacity: 0 }}
              className={`${styles.addLetterModal} glass-panel`}
              onClick={e => e.stopPropagation()}
            >
              <div className={styles.modalHeader}>
                <h3 className="serif-text">Escribir mi propia carta 💌</h3>
                <button className={styles.closeBtn} onClick={() => setShowAddLetter(false)}><X size={18} /></button>
              </div>

              <div className={styles.moodPicker}>
                {MOOD_OPTIONS.map(m => (
                  <button key={m.label}
                    className={`${styles.moodPickerBtn} ${newLetterMood.label === m.label ? styles.moodPickerActive : ''}`}
                    onClick={() => setNewLetterMood(m)}
                  >
                    {m.emoji}
                  </button>
                ))}
              </div>

              <input
                className={styles.letterInput}
                placeholder={`Título de tu carta para "${newLetterMood.label}"...`}
                value={newLetterTitle}
                onChange={e => setNewLetterTitle(e.target.value)}
                maxLength={60}
              />
              <textarea
                className={styles.letterTextarea}
                placeholder="Escribe tu carta aquí con todo el amor que sientes..."
                value={newLetterContent}
                onChange={e => setNewLetterContent(e.target.value)}
                rows={6}
              />

              <button
                className={styles.saveLetterBtn}
                onClick={handleSaveCustomLetter}
                disabled={!newLetterTitle.trim() || !newLetterContent.trim()}
              >
                Guardar carta 💌
              </button>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* ADD CUSTOM ROUTINE MODAL */}
      <AnimatePresence>
        {showAddRoutine && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            className={styles.modalOverlay} onClick={() => setShowAddRoutine(false)}>
            <motion.div
              initial={{ y: 40, scale: 0.95, opacity: 0 }}
              animate={{ y: 0, scale: 1, opacity: 1 }}
              exit={{ y: 40, scale: 0.95, opacity: 0 }}
              className={`${styles.addLetterModal} glass-panel`}
              onClick={e => e.stopPropagation()}
            >
              <div className={styles.modalHeader}>
                <h3 className="serif-text">Añadir nuevo mimo 🌸</h3>
                <button className={styles.closeBtn} onClick={() => setShowAddRoutine(false)}><X size={18} /></button>
              </div>

              {/* Emoji Picker */}
              <div className={styles.moodPicker} style={{ flexWrap: 'wrap' }}>
                {EMOJI_OPTIONS.map(e => (
                  <button key={e}
                    className={`${styles.moodPickerBtn} ${newRoutineEmoji === e ? styles.moodPickerActive : ''}`}
                    style={{ fontSize: '1.4rem', width: '42px', height: '42px' }}
                    onClick={() => setNewRoutineEmoji(e)}
                  >
                    {e}
                  </button>
                ))}
              </div>

              <input
                className={styles.letterInput}
                placeholder="Nombre del mimo (ej. Preparar un chocolate calientito)"
                value={newRoutineLabel}
                onChange={e => setNewRoutineLabel(e.target.value)}
                maxLength={40}
              />

              <input
                className={styles.letterInput}
                placeholder="Pequeña descripción desc (ej. 5 min para respirar)"
                value={newRoutineDesc}
                onChange={e => setNewRoutineDesc(e.target.value)}
                maxLength={60}
              />

              <button
                className={styles.saveLetterBtn}
                onClick={handleSaveCustomRoutine}
                disabled={!newRoutineLabel.trim()}
              >
                Guardar mimo ✨
              </button>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* READ LETTER MODAL */}
      <AnimatePresence>
        {activeLetter && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            className={styles.modalOverlay} onClick={() => setActiveLetter(null)}>
            <motion.div
              initial={{ y: 50, scale: 0.9, opacity: 0 }}
              animate={{ y: 0, scale: 1, opacity: 1 }}
              exit={{ y: 50, scale: 0.9, opacity: 0 }}
              transition={{ type: 'spring', damping: 25, stiffness: 200 }}
              className={`${styles.letterModal} no-scrollbar`}
              style={{ backgroundColor: activeLetter.bgColor }}
              onClick={e => e.stopPropagation()}
            >
              <button className={styles.closeBtn} onClick={() => setActiveLetter(null)}><X size={20} /></button>
              {activeLetter.isCustom && (
                <span className={styles.customBadge}>💌 Tuya</span>
              )}
              <div className={styles.letterPaper}>
                <div className={styles.letterHeader}>
                  <span className={styles.letterEmoji}>{activeLetter.emoji}</span>
                  <h3 className={`${styles.letterTitle} serif-text`}>{activeLetter.title}</h3>
                </div>
                <div className={`${styles.letterContent} serif-text`}>
                  {activeLetter.content.split('\n').map((p, i) => (
                    <p key={i} className={styles.letterParagraph}>{p || <br />}</p>
                  ))}
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
