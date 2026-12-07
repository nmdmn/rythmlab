import { defaults, validateProject, type Project } from "../domain/model";

export const storageKey = "euclidean-rhythm-lab";
export const importLimit = 1024 * 1024;
export function parseProject(text: string): Project {
  if (new TextEncoder().encode(text).length > importLimit) throw new Error("Project exceeds the 1 MiB import limit.");
  return validateProject(JSON.parse(text));
}
export function loadProject(storage: Pick<Storage, "getItem">): { project: Project; warning: string } {
  try {
    const saved = storage.getItem(storageKey);
    return { project: saved === null ? defaults() : parseProject(saved), warning: "" };
  } catch (error) {
    return { project: defaults(), warning: `Saved project could not be loaded; safe defaults are shown. ${error instanceof Error ? error.message : String(error)}` };
  }
}
export function saveProject(storage: Pick<Storage, "setItem">, project: Project): void {
  storage.setItem(storageKey, JSON.stringify(validateProject(project)));
}
export function downloadProject(project: Project): void {
  const blob = new Blob([JSON.stringify(validateProject(project), null, 2)], { type: "application/json" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url; link.download = "euclidean-rhythm.json"; document.body.append(link);
  link.click(); link.remove(); setTimeout(() => URL.revokeObjectURL(url), 1000);
}
