/**
 * Provides shared SOS state so multiple components can react to the
 * current emergency status consistently.
 */
import { createContext, useState, useMemo } from "react";

export const SOSContext = createContext(null);

export function SOSProvider({ children }) {
  const [sosActive, setSosActive] = useState(false);

  const value = useMemo(
    () => ({
      sosActive,
      triggerSOS: () => setSosActive(true),
      cancelSOS: () => setSosActive(false),
      setSosActive,
    }),
    [sosActive]
  );
  return <SOSContext.Provider value={value}>{children}</SOSContext.Provider>;
}
