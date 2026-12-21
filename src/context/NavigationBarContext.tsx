import React, { createContext, useContext, useState } from 'react';
import { NavigationBar } from 'expo-navigation-bar';

/** De vorm van de waarde die via de `NavigationBarContext` beschikbaar wordt gesteld aan onderliggende componenten. */
interface NavigationBarContextType {
  isHidden: boolean;
  hideBar: () => void;
  showBar: () => void;
  toggleBar: () => void;
}

const NavigationBarContext = createContext<NavigationBarContextType | undefined>(undefined);


/**
 * React Context Provider die de zichtbaarheid van de systeem-navigatiebalk (op Android) beheert.
 * Biedt functies aan onderliggende componenten om de navigatiebalk te verbergen, te tonen of om te schakelen.
 *
 * @param {{ children: React.ReactNode }} props - De component-props met de onderliggende React-elementen.
 * @param {React.ReactNode} props.children - De child-componenten die toegang krijgen tot de navigatiebalkcontext.
 * @returns {React.JSX.Element} De `NavigationBarContext.Provider` inclusief de `NavigationBar`-component van Expo.
 */
export const NavigationBarProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [isHidden, setIsHidden] = useState(false);

  /**
   * Verbergt de systeem-navigatiebalk (op Android).
   */
  const hideBar = () => setIsHidden(true);
  /**
   * Maakt de systeem-navigatiebalk (op Android) weer zichtbaar.
   */
  const showBar = () => setIsHidden(false);
  /**
   * Wisselt de zichtbaarheid van de systeem-navigatiebalk tussen verborgen en zichtbaar.
   */
  const toggleBar = () => setIsHidden((prev) => !prev);

  return (
    <NavigationBarContext.Provider value={{ isHidden, hideBar, showBar, toggleBar }}>
      {/* Deze component handelt Android automatisch af zonder TS-errors */}
      <NavigationBar hidden={isHidden} />
      {children}
    </NavigationBarContext.Provider>
  );
};


/**
 * Custom React hook om toegang te krijgen tot de `NavigationBarContext` (status en bediening van de systeem-navigatiebalk).
 * Gooit een foutmelding als deze hook buiten een `NavigationBarProvider` wordt aangeroepen.
 *
 * @returns {NavigationBarContextType} De contextwaarde met `isHidden`, `hideBar`, `showBar` en `toggleBar`.
 * @throws {Error} Gooit een foutmelding (`"useSystemNavigationBar moet binnen een NavigationBarProvider gebruikt worden"`) als de hook buiten een `NavigationBarProvider` wordt gebruikt.
 */
export const useSystemNavigationBar = (): NavigationBarContextType => {
  const context = useContext(NavigationBarContext);
  if (!context) {
    throw new Error('useSystemNavigationBar moet binnen een NavigationBarProvider gebruikt worden');
  }
  return context;
};