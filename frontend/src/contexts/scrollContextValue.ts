import { createContext } from "react";

export interface ScrollContextType {
  updateScroll: () => void;
  scrollToSection: (id: string) => void;
}

export const ScrollContext = createContext<ScrollContextType | undefined>(undefined);
