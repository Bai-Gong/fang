import { afterEach, describe, expect, it, vi } from "vitest";
import { applyNativeTheme, applyResolvedTheme, initializeGlassTheme, resolveTheme, watchSystemTheme } from "../src/theme/glass";

afterEach(() => { vi.unstubAllGlobals(); vi.restoreAllMocks(); delete document.documentElement.dataset.nativeMaterial; delete document.documentElement.dataset.fangGlass; delete document.documentElement.dataset.theme; document.documentElement.style.colorScheme = ""; });

describe("shared glass runtime", () => {
  it("does not enable native material in a browser, including macOS previews", () => {
    vi.spyOn(navigator, "platform", "get").mockReturnValue("MacIntel");
    initializeGlassTheme(false);
    expect(document.documentElement.dataset.fangGlass).toBe("");
    expect(document.documentElement.dataset.nativeMaterial).toBeUndefined();
    initializeGlassTheme(true);
    expect(document.documentElement.dataset.nativeMaterial).toBe("macos");
    initializeGlassTheme(false);
    expect(document.documentElement.dataset.nativeMaterial).toBeUndefined();
  });
  it("keeps non-macOS native windows on the fallback material", () => {
    vi.spyOn(navigator, "platform", "get").mockReturnValue("Win32");
    vi.spyOn(navigator, "userAgent", "get").mockReturnValue("Windows");
    initializeGlassTheme(true);
    expect(document.documentElement.dataset.nativeMaterial).toBeUndefined();
  });
  it("resolves system preference and unregisters the exact listener", () => {
    const addEventListener = vi.fn(); const removeEventListener = vi.fn();
    vi.stubGlobal("matchMedia", vi.fn(() => ({ matches: true, addEventListener, removeEventListener })));
    expect(resolveTheme("system")).toBe("dark");
    expect(resolveTheme("light")).toBe("light");
    const listener = vi.fn(); const dispose = watchSystemTheme(listener);
    const callback = addEventListener.mock.calls[0]![1]; callback({ matches: false });
    expect(listener).toHaveBeenCalledWith(false);
    dispose(); expect(removeEventListener).toHaveBeenCalledWith("change", callback);
  });
  it("applies both DOM theme and native color-scheme", () => {
    applyResolvedTheme("dark");
    expect(document.documentElement.dataset.theme).toBe("dark");
    expect(document.documentElement.style.colorScheme).toBe("dark");
  });
  it("maps system to native null; browsers need no adapter, adapter errors remain visible", async () => {
    const setter = vi.fn().mockResolvedValue(undefined);
    await applyNativeTheme("system", setter); expect(setter).toHaveBeenCalledWith(null);
    await applyNativeTheme("dark", setter); expect(setter).toHaveBeenLastCalledWith("dark");
    await expect(applyNativeTheme("light")).resolves.toBeUndefined();
    await expect(applyNativeTheme("dark", () => Promise.reject(new Error("denied")))).rejects.toThrow("denied");
  });
});
