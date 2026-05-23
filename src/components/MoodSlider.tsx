import styles from './MoodSlider.module.css';

interface MoodSliderProps {
  label: string;
  value: number;
  emojiArray: string[]; // Length 5 (1 to 5)
  onChange: (val: number) => void;
}

export function MoodSlider({ label, value, emojiArray, onChange }: MoodSliderProps) {
  return (
    <div className={styles.container}>
      <div className={styles.header}>
        <span className={styles.label}>{label}</span>
        <span className={styles.emoji} aria-label="mood state">
          {emojiArray[Math.max(0, Math.min(4, value - 1))]}
        </span>
      </div>
      <input 
        type="range" 
        min="1" 
        max="5" 
        step="1"
        value={value} 
        onChange={(e) => onChange(Number(e.target.value))}
        className={styles.slider}
        style={{ '--fill': `${((value - 1) / 4) * 100}%` } as React.CSSProperties}
      />
      <div className={styles.ticks}>
        <span>1</span>
        <span>2</span>
        <span>3</span>
        <span>4</span>
        <span>5</span>
      </div>
    </div>
  );
}
