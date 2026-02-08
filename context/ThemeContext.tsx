import React, { createContext, useContext, useState, useEffect } from 'react';

type ThemeMode = 'light' | 'dark' | 'auto';

interface ThemeContextType {
  mode: ThemeMode;
  isDarkMode: boolean;
  toggleTheme: () => void;
}

const ThemeContext = createContext<ThemeContextType>({
  mode: 'auto',
  isDarkMode: false,
  toggleTheme: () => {},
});

export const ThemeProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [mode, setMode] = useState<ThemeMode>('auto');
  const [isDarkMode, setIsDarkMode] = useState(false);

  useEffect(() => {
    const calculateTheme = () => {
      if (mode === 'light') return false;
      if (mode === 'dark') return true;
      
      // Auto mode: Sync with time (6 PM to 6 AM is dark)
      const hour = new Date().getHours();
      return hour >= 18 || hour < 6;
    };

    setIsDarkMode(calculateTheme());

    // If auto, update on interval to catch time changes
    let interval: any;
    if (mode === 'auto') {
      interval = setInterval(() => {
        const hour = new Date().getHours();
        setIsDarkMode(hour >= 18 || hour < 6);
      }, 60000); // Check every minute
    }

    return () => {
      if (interval) clearInterval(interval);
    };
  }, [mode]);

  const toggleTheme = () => {
    setMode((prev) => {
      if (prev === 'auto') return 'light';
      if (prev === 'light') return 'dark';
      return 'auto';
    });
  };

  return (
    <ThemeContext.Provider value={{ mode, isDarkMode, toggleTheme }}>
      {children}
    </ThemeContext.Provider>
  );
};

export const useTheme = () => useContext(ThemeContext);