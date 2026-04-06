import { useState } from 'react';
import styles from './MyWeek.module.css';
import { usePomodoro } from '../store/PomodoroContext';

export function MyWeek() {
  const { isActive, mode } = usePomodoro();

  return (
    <div className={`${styles.container} ${isActive && mode === 'focus' ? styles.focusMode : ''}`}>
      <header className={styles.header}>
        <h1 className="serif-text">My Week</h1>
        <p className={styles.subtitle}>Prioriza tu paz, luego tus pendientes.</p>
      </header>

      <div className={styles.gridContainer}>
        {/* TODO: Add components */}
      </div>
    </div>
  );
}
