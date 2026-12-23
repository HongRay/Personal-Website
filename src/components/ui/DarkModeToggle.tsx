import { Moon, SunMedium } from 'lucide-react';
import { useTheme } from 'next-themes';

const DarkModeToggleButton = () => {
  const { resolvedTheme, setTheme } = useTheme();
  const isDark = resolvedTheme !== 'light';

  return (
    <button
      type="button"
      onClick={() => setTheme(isDark ? 'light' : 'dark')}
      className="flex h-8 w-16 items-center border-4 border-border bg-muted p-0.5"
      aria-label={isDark ? 'Switch to day' : 'Switch to night'}
    >
      <span
        className={`grid h-5 w-5 place-items-center transition-transform duration-200 ${
          isDark ? 'translate-x-8 bg-[#dfe6ff] text-[#141a3a]' : 'translate-x-0 bg-[#fabc2d] text-[#141a3a]'
        }`}
      >
        {isDark ? <Moon className="h-4 w-4" /> : <SunMedium className="h-4 w-4" />}
      </span>
    </button>
  );
};

export default DarkModeToggleButton;
