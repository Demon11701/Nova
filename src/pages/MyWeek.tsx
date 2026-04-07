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
            exit={{ opacity: 0, y: -40 }}
            className={styles.header}
          >
            <h1 className="serif-text">My Week</h1>
            <p className={styles.subtitle}>Prioriza tu paz, luego tus pendientes.</p>
          </motion.header>
        )}
      </AnimatePresence>

      <div className={styles.gridContainer}>
        <motion.div 
          layout
          className={styles.timerSection}
          transition={{ duration: 0.8, ease: "easeInOut" }}
        >
          <PomodoroTimer />
        </motion.div>

        <AnimatePresence>
          {!isFocusMode && (
            <>
              <motion.div 
                initial={{ opacity: 1, x: 0 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: 40 }}
                className={styles.tasksSection}
              >
                <TaskBoard />
              </motion.div>

              <motion.div 
                initial={{ opacity: 1, x: 0 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: 40 }}
                className={styles.deadlinesSection}
              >
                <DeadlineList />
              </motion.div>
            </>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
