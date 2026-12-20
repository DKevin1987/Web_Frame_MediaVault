import React, { createContext, useContext, useState } from 'react';
import { NavigationBar } from 'expo-navigation-bar';

interface NavigationBarContextType {
  isHidden: boolean;
  hideBar: () => void;
  showBar: () => void;
  toggleBar: () => void;
}

const NavigationBarContext = createContext<NavigationBarContextType | undefined>(undefined);

export const NavigationBarProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [isHidden, setIsHidden] = useState(false);

  const hideBar = () => setIsHidden(true);
  const showBar = () => setIsHidden(false);
  const toggleBar = () => setIsHidden((prev) => !prev);

  return (
    <NavigationBarContext.Provider value={{ isHidden, hideBar, showBar, toggleBar }}>
      {/* Deze component handelt Android automatisch af zonder TS-errors */}
      <NavigationBar hidden={isHidden} />
      {children}
    </NavigationBarContext.Provider>
  );
};

export const useSystemNavigationBar = (): NavigationBarContextType => {
  const context = useContext(NavigationBarContext);
  if (!context) {
    throw new Error('useSystemNavigationBar moet binnen een NavigationBarProvider gebruikt worden');
  }
  return context;
};