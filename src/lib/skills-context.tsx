import { createContext, useCallback, useContext, useMemo, useState, type ReactNode } from "react";

type SkillsState = { userSkills: string[]; toggleSkill: (id: string) => void };

const SkillsContext = createContext<SkillsState | null>(null);

/** The person's selected skills, shared by every page of the dashboard. */
export function SkillsProvider({ children }: { children: ReactNode }) {
  const [userSkills, setUserSkills] = useState<string[]>(["python", "data", "react"]);
  const toggleSkill = useCallback(
    (id: string) =>
      setUserSkills((prev) => (prev.includes(id) ? prev.filter((s) => s !== id) : [...prev, id])),
    [],
  );
  const value = useMemo(() => ({ userSkills, toggleSkill }), [userSkills, toggleSkill]);
  return <SkillsContext.Provider value={value}>{children}</SkillsContext.Provider>;
}

export function useUserSkills(): SkillsState {
  const ctx = useContext(SkillsContext);
  if (!ctx) throw new Error("useUserSkills must be used inside SkillsProvider");
  return ctx;
}
