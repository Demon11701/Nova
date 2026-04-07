import React, { createContext, useContext, useState, useEffect, useRef } from 'react';

type Mode = 'idle' | 'focus' | 'shortBreak' | 'longBreak';

const MODE_TIMES: Record<Mode, number> = {
  idle: 25 * 60,
  focus: 25 * 60,
  shortBreak: 5 * 60,
  longBreak: 15 * 60,
};

const STORAGE_KEY = 'pomodoro_state';

interface PomodoroState {
  mode: Mode;
  timeLeft: number;
  isActive: boolean;
  notification: string | null;
  start: () => void;
  pause: () => void;
  reset: () => void;
  setMode: (m: Exclude<Mode, 'idle'>) => void;
  clearNotification: () => void;
}

const PomodoroContext = createContext<PomodoroState | undefined>(undefined);

export function PomodoroProvider({ children }: { children: React.ReactNode }) {
  // Try to load initial state from localStorage
  const getInitialState = () => {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved) {
      const { mode, endTime, isActive } = JSON.parse(saved);
      const now = Date.now();
      if (isActive && endTime > now) {
        return { mode, timeLeft: Math.round((endTime - now) / 1000), isActive, endTime };
      }
      return { mode, timeLeft: MODE_TIMES[mode as Mode], isActive: false, endTime: null };
    }
    return { mode: 'focus' as Mode, timeLeft: MODE_TIMES['focus'], isActive: false, endTime: null };
  };

  const initial = getInitialState();
  const [mode, setModeState] = useState<Mode>(initial.mode);
  const [timeLeft, setTimeLeft] = useState(initial.timeLeft);
  const [isActive, setIsActive] = useState(initial.isActive);
  const [notification, setNotification] = useState<string | null>(null);
  const endTimeRef = useRef<number | null>(initial.endTime);

  // Persistence effect
  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify({
      mode,
      endTime: endTimeRef.current,
      isActive
    }));
  }, [mode, isActive, timeLeft]);

  useEffect(() => {
    let interval: number;

    if (isActive) {
      if (!endTimeRef.current) {
        endTimeRef.current = Date.now() + timeLeft * 1000;
      }

      interval = window.setInterval(() => {
        const now = Date.now();
        const remaining = Math.round((endTimeRef.current! - now) / 1000);

        if (remaining <= 0) {
          setTimeLeft(0);
          setIsActive(false);
          endTimeRef.current = null;
          clearInterval(interval);
          
          triggerNotification();
        } else {
          setTimeLeft(remaining);
        }
      }, 1000);
    } else {
      endTimeRef.current = null;
    }

    return () => clearInterval(interval);
  }, [isActive, mode]);

  const triggerNotification = () => {
    let msg = "You did it, gorgeous. Take a breath ☁️";
    if (mode === 'shortBreak' || mode === 'longBreak') {
      msg = "Break is over! Ready to focus and be the main character? ✨";
    }

    if ('Notification' in window && Notification.permission === 'granted') {
      new Notification("My Week", { body: msg });
    }
    
    setNotification(msg);
  };

  useEffect(() => {
    if ('Notification' in window && Notification.permission === 'default') {
      Notification.requestPermission();
    }
  }, []);

  const start = () => {
    endTimeRef.current = Date.now() + timeLeft * 1000;
    setIsActive(true);
  };

  const pause = () => {
    setIsActive(false);
    endTimeRef.current = null;
  };
  
  const reset = () => {
    setIsActive(false);
    endTimeRef.current = null;
    setTimeLeft(MODE_TIMES[mode]);
  };
  
  const setMode = (m: Exclude<Mode, 'idle'>) => {
    setIsActive(false);
    endTimeRef.current = null;
    setModeState(m);
    setTimeLeft(MODE_TIMES[m]);
  };

  const clearNotification = () => setNotification(null);

  return (
    <PomodoroContext.Provider value={{ 
      mode, timeLeft, isActive, notification, 
      start, pause, reset, setMode, clearNotification 
    }}>
      {children}
    </PomodoroContext.Provider>
  );
}

export function usePomodoro() {
  const context = useContext(PomodoroContext);
  if (!context) throw new Error('usePomodoro must be used within PomodoroProvider');
  return context;
}

