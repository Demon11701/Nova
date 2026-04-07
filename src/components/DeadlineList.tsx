import { useLiveQuery } from 'dexie-react-hooks';
import { db } from '../store/db';
import { Calendar, AlertCircle, Plus, Trash2 } from 'lucide-react';
import styles from './DeadlineList.module.css';
import { format, differenceInDays, parseISO } from 'date-fns';
import { useState } from 'react';

export function DeadlineList() {
  const [newTitle, setNewTitle] = useState('');
  const [newDate, setNewDate] = useState('');
  const [isAdding, setIsAdding] = useState(false);

  const deadlines = useLiveQuery(() => 
    db.deadlines
      .orderBy('dueDate')
      .toArray()
  ) || [];

  const handleAdd = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTitle || !newDate) return;

    await db.deadlines.add({
      timestamp: Date.now(),
      title: newTitle,
      dueDate: newDate
    });

    setNewTitle('');
    setNewDate('');
    setIsAdding(false);
  };

  const deleteDeadline = async (id: number) => {
    await db.deadlines.delete(id);
  };

  return (
    <div className={`glass-panel ${styles.container}`}>
      <div className={styles.header}>
        <h2 className={styles.title}>Deadlines & Exams</h2>
        <button 
          className={styles.addTrigger}
          onClick={() => setIsAdding(!isAdding)}
        >
          <Plus size={20} />
        </button>
      </div>

      {isAdding && (
        <form onSubmit={handleAdd} className={styles.addForm}>
          <input 
            type="text" 
            placeholder="Título del proyecto/examen" 
            value={newTitle}
            onChange={(e) => setNewTitle(e.target.value)}
            className={styles.input}
            required
          />
          <input 
            type="date" 
            value={newDate}
            onChange={(e) => setNewDate(e.target.value)}
            className={styles.input}
            required
          />
          <div className={styles.formActions}>
            <button type="submit" className={styles.saveBtn}>Añadir</button>
            <button type="button" onClick={() => setIsAdding(false)} className={styles.cancelBtn}>Cancelar</button>
          </div>
        </form>
      )}

      <div className={styles.list}>
        {deadlines.length === 0 ? (
          <p className={styles.empty}>No hay entregas pendientes. ✨</p>
        ) : (
          deadlines.map(item => {
            const daysLeft = differenceInDays(parseISO(item.dueDate), new Date());
            const isUrgent = daysLeft <= 2;

            return (
              <div key={item.id} className={`${styles.item} ${isUrgent ? styles.urgent : ''}`}>
                <div className={styles.iconWrapper}>
                   {isUrgent ? <AlertCircle size={18} /> : <Calendar size={18} />}
                </div>
                <div className={styles.content}>
                  <p className={styles.itemTitle}>{item.title}</p>
                  <p className={styles.itemDate}>
                    {format(parseISO(item.dueDate), 'd MMM, yyyy')}
                  </p>
                </div>
                <div className={styles.meta}>
                  <span className={styles.daysBadge}>
                    {daysLeft < 0 ? 'Expirado' : daysLeft === 0 ? 'Hoy!' : `${daysLeft}d left`}
                  </span>
                  <button className={styles.delete} onClick={() => deleteDeadline(item.id!)}>
                    <Trash2 size={14} />
                  </button>
                </div>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}
