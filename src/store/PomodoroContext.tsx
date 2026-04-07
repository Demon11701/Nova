import React, { createContext, useContext, useState, useEffect, useRef } from 'react';

type Mode = 'idle' | 'focus' | 'shortBreak' | 'longBreak';

const MODE_TIMES: Record<Mode, number> = {
  idle: 25 * 60,
  focus: 25 * 60,
  shortBreak: 5 * 60,
  longBreak: 15 * 60,
};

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
  const [mode, setModeState] = useState<Mode>('focus');
  const [timeLeft, setTimeLeft] = useState(MODE_TIMES['focus']);
  const [isActive, setIsActive] = useState(false);
  const [notification, setNotification] = useState<string | null>(null);
  const endTimeRef = useRef<number | null>(null);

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
  }, [isActive, timeLeft, mode]);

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

  const start = () => setIsActive(true);
  const pause = () => setIsActive(false);
  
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
