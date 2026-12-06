declare global {
  interface Window {
    locoScroll?: {
      update: () => void;
      scrollTo: (target: Element | string | number, options?: { offset?: number }) => void;
    };
    Clerk?: {
      session?: {
        getToken: () => Promise<string | null>;
      } | null;
    };
  }
}

export {};
