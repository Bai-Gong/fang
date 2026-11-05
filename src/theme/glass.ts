/** Opt-in glass theme runtime. Native APIs are supplied by the application adapter. */
export type ResolvedTheme = "light" | "dark";
export type ThemePreference = ResolvedTheme | "system";
export type NativeThemeSetter = (theme: ResolvedTheme | null) => Promise<void>;

export function initializeGlassTheme(native: boolean): void {
  const root = document.documentElement;
  root.dataset.fangGlass = "";
  if (native && /Macintosh|MacIntel/.test(navigator.userAgent + navigator.platform)) {
    root.dataset.nativeMaterial = "macos";
  } else {
    delete root.dataset.nativeMaterial;
  }
}
export function systemPrefersDark(): boolean {
  return typeof window !== "undefined" && typeof window.matchMedia === "function"
    ? window.matchMedia("(prefers-color-scheme: dark)").matches : false;
}
export function resolveTheme(preference: ThemePreference): ResolvedTheme {
  return preference === "system" ? (systemPrefersDark() ? "dark" : "light") : preference;
}
export function applyResolvedTheme(theme: ResolvedTheme): void {
  document.documentElement.dataset.theme = theme;
  document.documentElement.style.colorScheme = theme;
}
export function watchSystemTheme(listener: (dark: boolean) => void): () => void {
  if (typeof window === "undefined" || typeof window.matchMedia !== "function") return () => {};
  const query = window.matchMedia("(prefers-color-scheme: dark)");
  const onChange = (event: MediaQueryListEvent) => listener(event.matches);
  query.addEventListener("change", onChange);
  return () => query.removeEventListener("change", onChange);
}
/** Browser previews pass no setter. Applications own Tauri and its permissions. */
export async function applyNativeTheme(preference: ThemePreference, setter?: NativeThemeSetter): Promise<void> {
  await setter?.(preference === "system" ? null : preference);
}
