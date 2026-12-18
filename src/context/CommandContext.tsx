import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
  type ReactNode,
} from 'react';

interface CommandContextValue {
  isOpen: boolean;
  open: () => void;
  close: () => void;
  toggle: () => void;
  isPassOpen: boolean;
  openPass: () => void;
  closePass: () => void;
}

const CommandContext = createContext<CommandContextValue | null>(null);

export function CommandProvider({ children }: { children: ReactNode }) {
  const [isOpen, setIsOpen] = useState(false);
  const [isPassOpen, setIsPassOpen] = useState(false);
  const lastActiveRef = useRef<HTMLElement | null>(null);
  const lastPassActiveRef = useRef<HTMLElement | null>(null);

  const open = useCallback(() => {
    lastActiveRef.current = document.activeElement as HTMLElement | null;
    setIsPassOpen(false);
    setIsOpen(true);
  }, []);

  const close = useCallback(() => {
    setIsOpen(false);
    requestAnimationFrame(() => {
      lastActiveRef.current?.focus();
    });
  }, []);

  const toggle = useCallback(() => {
    setIsPassOpen(false);
    setIsOpen((prev) => {
      if (!prev) {
        lastActiveRef.current = document.activeElement as HTMLElement | null;
        return true;
      }
      requestAnimationFrame(() => {
        lastActiveRef.current?.focus();
      });
      return false;
    });
  }, []);

  const openPass = useCallback(() => {
    lastPassActiveRef.current = document.activeElement as HTMLElement | null;
    setIsOpen(false);
    setIsPassOpen(true);
  }, []);

  const closePass = useCallback(() => {
    setIsPassOpen(false);
    requestAnimationFrame(() => {
      lastPassActiveRef.current?.focus();
    });
  }, []);

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'k') {
        event.preventDefault();
        toggle();
      } else if (event.key === 'Escape' && isOpen) {
        event.preventDefault();
        close();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, toggle, close]);

  return (
    <CommandContext.Provider
      value={{
        isOpen,
        open,
        close,
        toggle,
        isPassOpen,
        openPass,
        closePass,
      }}
    >
      {children}
    </CommandContext.Provider>
  );
}

export function useCommand() {
  const ctx = useContext(CommandContext);
  if (!ctx) {
    throw new Error('useCommand must be used within a CommandProvider');
  }
  return ctx;
}
