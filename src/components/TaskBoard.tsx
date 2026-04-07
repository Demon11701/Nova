import { useState } from 'react';
import { useLiveQuery } from 'dexie-react-hooks';
import { db } from '../store/db';
import { Check, Plus, Circle, Trash2, X } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import confetti from 'canvas-confetti';
import styles from './TaskBoard.module.css';

type Priority = 'Urgente' | 'Chill' | 'Para mañana';

export function TaskBoard() {
  const [newTaskTitle, setNewTaskTitle] = useState('');
  const [description, setDescription] = useState('');
  const [priority, setPriority] = useState<Priority>('Chill');
  const [isAdding, setIsAdding] = useState(false);

  const tasks = useLiveQuery(() => 
    db.tasks
      .orderBy('timestamp')
      .reverse()
      .toArray()
  ) || [];

  const handleAddTask = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTaskTitle.trim()) return;

    await db.tasks.add({
      timestamp: Date.now(),
      title: newTaskTitle.trim(),
      description: description.trim() || undefined,
      priority,
      isCompleted: false
    });

    setNewTaskTitle('');
    setDescription('');
    setPriority('Chill');
    setIsAdding(false);
  };

  const toggleTask = async (id: number, currentStatus: boolean) => {
    const newStatus = !currentStatus;
    await db.tasks.update(id, { isCompleted: newStatus });
    
    if (newStatus) {
      confetti({
        particleCount: 100,
        spread: 70,
        origin: { y: 0.6 },
        colors: ['#FFD1DC', '#B19CD9', '#AEC6CF', '#FFB347']
      });
    }
  };

  const deleteTask = async (id: number) => {
    await db.tasks.delete(id);
  };

  const pendingTasks = tasks.filter(t => !t.isCompleted);
  const completedTasks = tasks.filter(t => t.isCompleted);

  const stickers = ['✨', '🌸', '🎀', '🧸', '🍭', '👒', '🎐', '🍰', '🦢', '☁️'];
  const unlockedStickers = stickers.slice(0, Math.min(completedTasks.length, stickers.length));

  return (
    <div className={`glass-panel-darker ${styles.container}`}>
      <div className={styles.header}>
        <h2 className={styles.sectionTitle}>Vibe Check: To-Do</h2>
        <button 
          className={styles.addTrigger}
          onClick={() => setIsAdding(!isAdding)}
        >
          {isAdding ? <X size={20} /> : <Plus size={20} />}
        </button>
      </div>

      {unlockedStickers.length > 0 && (
        <div className={styles.stickersContainer}>
          <p className={styles.stickersLabel}>Tu progreso: Stickers desbloqueados</p>
          {unlockedStickers.map((s, i) => (
            <motion.span 
              key={i} 
              initial={{ scale: 0, rotate: -20 }}
              animate={{ scale: 1, rotate: 0 }}
              className={styles.sticker}
            >
              {s}
            </motion.span>
          ))}
        </div>
      )}
      
      <AnimatePresence>
        {isAdding && (
          <motion.form 
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            onSubmit={handleAddTask} 
            className={styles.addForm}
          >
            <input 
              type="text"
              placeholder="¿Qué tienes en mente? ✨"
              value={newTaskTitle}
              onChange={(e) => setNewTaskTitle(e.target.value)}
              className={styles.input}
              required
            />
            <textarea 
              placeholder="Añade una descripción (opcional)..."
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className={styles.textarea}
            />
            <div className={styles.prioritySelector}>
              <button 
                type="button" 
                className={`${styles.prioBtn} ${priority === 'Urgente' ? styles.activeUrg : ''}`}
                onClick={() => setPriority('Urgente')}
              >
                Urgente
              </button>
              <button 
                type="button" 
                className={`${styles.prioBtn} ${priority === 'Chill' ? styles.activeChill : ''}`}
                onClick={() => setPriority('Chill')}
              >
                Chill
              </button>
              <button 
                type="button" 
                className={`${styles.prioBtn} ${priority === 'Para mañana' ? styles.activeTmrw : ''}`}
                onClick={() => setPriority('Para mañana')}
              >
                Mañana
              </button>
              <button type="submit" className={styles.submitBtn} disabled={!newTaskTitle.trim()}>
                Guardar
              </button>
            </div>
          </motion.form>
        )}
      </AnimatePresence>

      <div className={styles.list}>
        <AnimatePresence mode="popLayout">
          {pendingTasks.map(task => (
             <motion.div 
               key={task.id} 
               layout
               initial={{ opacity: 0, x: -10 }}
               animate={{ opacity: 1, x: 0 }}
               exit={{ opacity: 0, x: 10 }}
               className={styles.taskItem}
             >
                <button className={styles.checkbox} onClick={() => toggleTask(task.id!, task.isCompleted)}>
                   <Circle size={22} className={styles.circleIcon} />
                </button>
                <div className={styles.taskDetails}>
                  <p className={styles.taskTitle}>{task.title}</p>
                  {task.description && <p className={styles.taskDesc}>{task.description}</p>}
                  <span className={`${styles.tag} ${styles['priority' + task.priority.replace(/\s+/g, '')]}`}>
                    {task.priority}
                  </span>
                </div>
                <button className={styles.deleteBtn} onClick={() => deleteTask(task.id!)}>
                   <Trash2 size={16} />
                </button>
             </motion.div>
          ))}
        </AnimatePresence>
        
        <AnimatePresence>
          {completedTasks.length > 0 && (
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className={styles.completedSection}
            >
              <p className={styles.completedHeader}>Completed ✨</p>
              {completedTasks.map(task => (
               <motion.div 
                 key={task.id} 
                 layout
                 className={`${styles.taskItem} ${styles.completed}`}
               >
                  <button className={styles.checkbox} onClick={() => toggleTask(task.id!, task.isCompleted)}>
                     <Check size={22} className={styles.checkIcon} />
                  </button>
                  <div className={styles.taskDetails}>
                    <p className={styles.taskTitle}>{task.title}</p>
                    <motion.div 
                      className={styles.strikethrough}
                      initial={{ width: 0 }}
                      animate={{ width: '100%' }}
                    />
                  </div>
                  <button className={styles.deleteBtn} onClick={() => deleteTask(task.id!)}>
                     <Trash2 size={16} />
                  </button>
               </motion.div>
              ))}
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}

