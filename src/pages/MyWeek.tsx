import styles from './MyWeek.module.css';
import { usePomodoro } from '../store/PomodoroContext';
import { PomodoroTimer } from '../components/PomodoroTimer';
import { TaskBoard } from '../components/TaskBoard';
import { DeadlineList } from '../components/DeadlineList';
import { motion, AnimatePresence } from 'framer-motion';

export function MyWeek() {
  const { isActive, mode } = usePomodoro();
  const isFocusMode = isActive && mode === 'focus';

  return (
    <div className={`${styles.container} ${isFocusMode ? styles.focusMode : ''}`}>
      <AnimatePresence>
        {!isFocusMode && (
          <motion.header 
            initial={{ opacity: 1, y: 0 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            className={styles.header}
          >
            <h1 className="serif-text">My Week</h1>
            <p className={styles.subtitle}>Prioriza tu paz, luego tus pendientes.</p>
          </motion.header>
        )}
      </AnimatePresence>

      <div className={styles.gridContainer}>
        <div className={styles.timerSection}>
          <PomodoroTimer />
        </div>

        <AnimatePresence>
          {!isFocusMode && (
            <motion.div 
              initial={{ opacity: 1, scale: 1 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className={styles.tasksSection}
            >
              <TaskBoard />
            </motion.div>
          )}
        </AnimatePresence>

        <AnimatePresence>
          {!isFocusMode && (
            <motion.div 
              initial={{ opacity: 1, scale: 1 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className={styles.deadlinesSection}
            >
              <DeadlineList />
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
