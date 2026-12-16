/**
 * "The landing engine is up and running (or will not run)". The background 3D scene waits for this, so the two never set
 * themselves up at the same time: that overlap was the longest freeze at startup, and the engine covers the background
 * completely anyway.
 */
export const ENGINE_SETTLED_EVENT = "aero:settled";

export function markEngineSettled(): void {
  const root = document.documentElement;
  if (root.dataset.engineSettled === "true") return;
  root.dataset.engineSettled = "true";
  window.dispatchEvent(new Event(ENGINE_SETTLED_EVENT));
}

/** Whether there is a landing engine on this page that has not settled yet. */
export function engineStillStarting(): boolean {
  return !!document.querySelector("[data-intro-engine]") && document.documentElement.dataset.engineSettled !== "true";
}
