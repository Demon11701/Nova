import { NavLink } from 'react-router-dom';
import { Home, BookHeart, CalendarHeart, Sparkles, UserRound } from 'lucide-react';
import styles from './BottomNav.module.css';

export function BottomNav() {
  const navItems = [
    { name: 'For You', path: '/', icon: Home },
    { name: 'My Mind', path: '/mind', icon: BookHeart },
    { name: 'My Week', path: '/week', icon: CalendarHeart },
    { name: 'Soft Care', path: '/care', icon: Sparkles },
    { name: 'Profile', path: '/profile', icon: UserRound },
  ];

  return (
    <nav className={styles.bottomNav}>
      <ul className={styles.navList}>
        {navItems.map((item) => (
          <li key={item.path} className={styles.navItem}>
            <NavLink
              to={item.path}
              className={({ isActive }) =>
                `${styles.navLink} ${isActive ? styles.active : ''}`
              }
            >
              <item.icon size={22} className={styles.icon} />
              <span className={styles.label}>{item.name}</span>
            </NavLink>
          </li>
        ))}
      </ul>
    </nav>
  );
}
