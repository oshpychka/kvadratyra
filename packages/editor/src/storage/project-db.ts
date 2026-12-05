import { migrateProject, type Project } from "@kvadratura/model";
import { openDB, type DBSchema } from "idb";

const DB_NAME = "kvadratura";
const LAST_PROJECT_KEY = "lastProjectId";

type EditorDb = DBSchema & {
  projects: { key: string; value: Project };
  meta: { key: string; value: string };
};

const openEditorDb = () =>
  openDB<EditorDb>(DB_NAME, 1, {
    upgrade(db) {
      db.createObjectStore("projects", { keyPath: "id" });
      db.createObjectStore("meta");
    },
  });

export const saveProject = async (project: Project) => {
  const db = await openEditorDb();
  const tx = db.transaction(["projects", "meta"], "readwrite");
  await Promise.all([
    tx.objectStore("projects").put(project),
    tx.objectStore("meta").put(project.id, LAST_PROJECT_KEY),
    tx.done,
  ]);
  db.close();
};

export const loadLastProject = async (): Promise<Project | null> => {
  const db = await openEditorDb();
  const id = await db.get("meta", LAST_PROJECT_KEY);
  const stored = id ? await db.get("projects", id) : undefined;
  db.close();
  return stored ? migrateProject(stored) : null;
};

export const loadProject = async (id: string): Promise<Project | null> => {
  const db = await openEditorDb();
  const stored = await db.get("projects", id);
  db.close();
  return stored ? migrateProject(stored) : null;
};
