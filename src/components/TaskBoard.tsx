import { useState } from 'react';
import { useLiveQuery } from 'dexie-react-hooks';
import { db, TaskEntry } from '../store/db';
import { Check, Plus, Circle, Trash2 } from 'lucide-react';
import styles from './TaskBoard.module.css';

type Priority = 'Urgente' | 'Chill' | 'Para mañana';

export function TaskBoard() {
  const [newTaskTitle, setNewTaskTitle] = useState('');
  const [priority, setPriority] = useState<Priority>('Chill');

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
      priority,
      isCompleted: false
    });

    setNewTaskTitle('');
    setPriority('Chill');
  };

  const toggleTask = async (id: number, currentStatus: boolean) => {
    await db.tasks.update(id, { isCompleted: !currentStatus });
  };

  const deleteTask = async (id: number) => {
    await db.tasks.delete(id);
  };

  const pendingTasks = tasks.filter(t => !t.isCompleted);
  const completedTasks = tasks.filter(t => t.isCompleted);

  return (
    <div className={`glass-panel-darker ${styles.container}`}>
      <h2 className={styles.sectionTitle}>Vibe Check: To-Do</h2>
      
      <form onSubmit={handleAddTask} className={styles.addForm}>
        <input 
          type="text"
          placeholder="Añade una tarea pendiente..."
          value={newTaskTitle}
          onChange={(e) => setNewTaskTitle(e.target.value)}
          className={styles.input}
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
            <Plus size={16} />
          </button>
        </div>
      </form>

      <div className={styles.list}>
        {pendingTasks.map(task => (
           <div key={task.id} className={styles.taskItem}>
              <button className={styles.checkbox} onClick={() => toggleTask(task.id!, task.isCompleted)}>
                 <Circle size={22} className={styles.circleIcon} />
              </button>
              <div className={styles.taskDetails}>
                <p className={styles.taskTitle}>{task.title}</p>
                <span className={`${styles.tag} ${styles['priority' + task.priority.replace(/\s+/g, '')]}`}>
                  {task.priority}
                </span>
              </div>
              <button className={styles.deleteBtn} onClick={() => deleteTask(task.id!)}>
                 <Trash2 size={16} />
              </button>
           </div>
        ))}
        
        {completedTasks.length > 0 && (
          <div className={styles.completedSection}>
            <p className={styles.completedHeader}>Completed ✨</p>
            {completedTasks.map(task => (
             <div key={task.id} className={`${styles.taskItem} ${styles.completed}`}>
                <button className={styles.checkbox} onClick={() => toggleTask(task.id!, task.isCompleted)}>
                   <Check size={22} className={styles.checkIcon} />
                </button>
                <div className={styles.taskDetails}>
                  <p className={styles.taskTitle}>{task.title}</p>
                </div>
                <button className={styles.deleteBtn} onClick={() => deleteTask(task.id!)}>
                   <Trash2 size={16} />
                </button>
             </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
