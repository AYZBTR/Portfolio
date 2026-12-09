import type { ReactNode } from "react";
import { ScrollContext } from "./scrollContextValue";

interface ScrollProviderProps {
  children: ReactNode;
  updateScroll: () => void;
  scrollToSection: (id: string) => void;
}

export const ScrollProvider = ({
  children,
  updateScroll,
  scrollToSection,
}: ScrollProviderProps) => {
  return (
    <ScrollContext.Provider value={{ updateScroll, scrollToSection }}>
      {children}
    </ScrollContext.Provider>
  );
};

export default ScrollProvider;
