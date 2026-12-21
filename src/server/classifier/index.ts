import { getConfig } from "../config";
import type { Classifier } from "./contract";
import { createClassifier } from "./factory";

let instance: Classifier | null = null;

/** El clasificador del proceso: se construye una vez con la configuración validada. */
export function getClassifier(): Classifier {
  instance ??= createClassifier(getConfig().classifier);
  return instance;
}

/** Solo para pruebas: la siguiente llamada a `getClassifier` construye otro. */
export function resetClassifierForTests(): void {
  instance = null;
}
