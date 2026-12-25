import { ReactNode, useMemo, useState } from 'react';
import { ThemeProvider, useTheme } from 'next-themes';
import { Sky, SkyContext, SkyControl } from './sky-context';

const SkyControls = ({ scene, setScene, children }: Pick<SkyControl, 'setScene'> & { scene: Sky | null; children: ReactNode }) => {
  const { resolvedTheme, setTheme } = useTheme();
  const isNight = (scene ?? resolvedTheme) === 'dark';
  const sky = useMemo<SkyControl>(() => ({
    isNight,
    setScene,
    // A press during a staged scene only lasts as long as the scene does.
    toggle: () => (scene ? setScene : setTheme)(isNight ? 'light' : 'dark'),
  }), [isNight, scene, setScene, setTheme]);
  return <SkyContext.Provider value={sky}>{children}</SkyContext.Provider>;
};

/** Day or night for the whole site. A zone can stage its own sky without touching the saved choice. */
const SkyProvider = ({ children }: { children: ReactNode }) => {
  const [scene, setScene] = useState<Sky | null>(null);
  return (
    <ThemeProvider attribute="class" defaultTheme="light" enableSystem={false} forcedTheme={scene ?? undefined}>
      <SkyControls scene={scene} setScene={setScene}>{children}</SkyControls>
    </ThemeProvider>
  );
};

export default SkyProvider;
