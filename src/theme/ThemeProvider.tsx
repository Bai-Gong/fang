import { createContext, useContext, useMemo, useSyncExternalStore, type ReactNode } from "react";
import { resolveTheme, watchSystemTheme, type ResolvedTheme, type ThemePreference } from "./glass";

export type FangTheme = ResolvedTheme;

interface FangThemeContextValue {
  /** 当前生效主题。 */
  theme: FangTheme;
}

const FangThemeContext = createContext<FangThemeContextValue>({ theme: "dark" });

export interface ThemeProviderProps {
  children: ReactNode;
  theme?: ThemePreference;
}

const noopSubscribe = () => () => {};
const getSystemTheme = () => resolveTheme("system");
const getServerTheme = (): FangTheme => "dark";

/** Themes are scoped to this container so previews can be displayed side by side. */
export function ThemeProvider({ children, theme = "dark" }: ThemeProviderProps) {
  const systemTheme = useSyncExternalStore(
    theme === "system" ? watchSystemTheme : noopSubscribe,
    theme === "system" ? getSystemTheme : getServerTheme,
    getServerTheme,
  );
  const resolved = theme === "system" ? systemTheme : theme;
  const value = useMemo<FangThemeContextValue>(() => ({ theme: resolved }), [resolved]);
  return (
    <FangThemeContext.Provider value={value}>
      <div className={`fang-theme-${resolved}`} data-fang-theme={resolved} style={{ height: "100%", colorScheme: resolved }}>
        {children}
      </div>
    </FangThemeContext.Provider>
  );
}

/** 读取当前主题上下文（未包裹 ThemeProvider 时回退默认深色）。 */
export function useFangTheme(): FangThemeContextValue {
  return useContext(FangThemeContext);
}
