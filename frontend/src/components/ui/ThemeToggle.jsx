import { useTheme } from '../../context/ThemeContext';
import { Sun, Moon } from 'lucide-react';

export default function ThemeToggle({ className = '' }) {
  const { dark, toggle } = useTheme();

  return (
    <button
      onClick={toggle}
      className={`theme-toggle ${className}`}
      aria-label={dark ? 'Switch to light mode' : 'Switch to dark mode'}
      title={dark ? 'Light mode' : 'Dark mode'}
    >
      {/* Sliding icon inside the pill */}
      <span className={`absolute top-[3px] flex items-center justify-center w-[18px] h-[18px] transition-all duration-300 text-[var(--ink)] ${dark ? 'left-[3px]' : 'left-[27px]'}`}>
        {dark
          ? <Moon  size={10} strokeWidth={2.5} className="text-[var(--ink)]" />
          : <Sun   size={10} strokeWidth={2.5} className="text-[var(--ink)]" />
        }
      </span>
    </button>
  );
}
