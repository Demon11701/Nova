import { Play, Pause, RotateCcw, Brain, Coffee, Wind, X } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import styles from './PomodoroTimer.module.css';
import { usePomodoro } from '../store/PomodoroContext';

export function PomodoroTimer() {
  const { mode, timeLeft, isActive, notification, start, pause, reset, setMode, clearNotification } = usePomodoro();

  const minutes = Math.floor(timeLeft / 60);
  const seconds = timeLeft % 60;
  
  const maxTime = mode === 'focus' ? 25*60 : mode === 'shortBreak' ? 5*60 : 15*60;
  const percentage = maxTime === 0 ? 0 : (timeLeft / maxTime) * 100;
  const circumference = 2 * Math.PI * 120;
  const strokeDashoffset = circumference - (percentage / 100) * circumference;

  return (
    <div className={`glass-panel ${styles.container} ${isActive ? styles.isActive : ''}`}>
      <div className={styles.header}>
        <div className={styles.modeTabs}>
          <button 
            className={`${styles.tab} ${mode === 'focus' ? styles.activeTab : ''}`}
            onClick={() => setMode('focus')}
          >
            <Brain size={16} /> Focus
          </button>
          <button 
            className={`${styles.tab} ${mode === 'shortBreak' ? styles.activeTab : ''}`}
            onClick={() => setMode('shortBreak')}
          >
            <Coffee size={16} /> Short
          </button>
          <button 
            className={`${styles.tab} ${mode === 'longBreak' ? styles.activeTab : ''}`}
            onClick={() => setMode('longBreak')}
          >
            <Wind size={16} /> Long
          </button>
        </div>
      </div>

      <div className={styles.timerCircle}>
        <div className={styles.pulseBg} />
        <motion.div 
          key={timeLeft}
          initial={{ scale: 0.9, opacity: 0.8 }}
          animate={{ scale: 1, opacity: 1 }}
          className={styles.timeDisplay}
        >
          {String(minutes).padStart(2, '0')}:{String(seconds).padStart(2, '0')}
        </motion.div>
        
        <svg width="280" height="280" className={styles.svg}>
          <circle 
            r="120" cx="140" cy="140" 
            className={styles.bgCircle} 
          />
          <motion.circle 
            r="120" cx="140" cy="140" 
            className={`${styles.progressCircle} ${styles[mode]}`}
            strokeDasharray={circumference}
            initial={{ strokeDashoffset: circumference }}
            animate={{ strokeDashoffset: strokeDashoffset }}
            transition={{ duration: 1, ease: "linear" }}
          />
        </svg>
      </div>

      <div className={styles.controls}>
        <AnimatePresence mode="wait">
          {!isActive ? (
            <motion.button 
              key="play"
              initial={{ scale: 0.8, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.8, opacity: 0 }}
              className={`${styles.btn} ${styles.startBtn} hover-lift`} 
              onClick={start}
            >
              <Play size={24} fill="currentColor" />
            </motion.button>
          ) : (
            <motion.button 
              key="pause"
              initial={{ scale: 0.8, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.8, opacity: 0 }}
              className={`${styles.btn} ${styles.pauseBtn} hover-lift`} 
              onClick={pause}
            >
              <Pause size={24} fill="currentColor" />
            </motion.button>
          )}
        </AnimatePresence>
        
        <button className={`${styles.btn} ${styles.resetBtn} hover-lift`} onClick={reset}>
           <RotateCcw size={20} />
        </button>
      </div>

      <AnimatePresence>
        {notification && (
          <motion.div 
            initial={{ y: 20, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: 20, opacity: 0 }}
            className={styles.notificationToast}
          >
            <p>{notification}</p>
            <button onClick={clearNotification} className={styles.closeToast}>
              <X size={14} />
            </button>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
