import { FORMAT_VERSION, projectSchema, type Project } from "./schema/project";

export const MAX_PROJECT_FILE_BYTES = 20 * 1024 * 1024;

type RawProject = Record<string, unknown> & { formatVersion: number };

type Migration = (project: RawProject) => RawProject;

const migrations: Record<number, Migration> = {};

export class ProjectFileError extends Error {
  constructor(
    readonly reason: "tooLarge" | "notJson" | "unknownVersion" | "invalid",
    message: string,
  ) {
    super(message);
  }
}

const isRawProject = (value: unknown): value is RawProject =>
  typeof value === "object" &&
  value !== null &&
  !Array.isArray(value) &&
  Number.isInteger((value as { formatVersion?: unknown }).formatVersion);

export const migrateProject = (value: unknown): Project => {
  if (!isRawProject(value))
    throw new ProjectFileError("invalid", "Not a project object");
  let raw = value;
  if (raw.formatVersion < 1 || raw.formatVersion > FORMAT_VERSION) {
    throw new ProjectFileError(
      "unknownVersion",
      `Unsupported format ${raw.formatVersion}`,
    );
  }
  while (raw.formatVersion < FORMAT_VERSION) {
    const migrate = migrations[raw.formatVersion];
    if (!migrate)
      throw new ProjectFileError(
        "unknownVersion",
        `No migration from ${raw.formatVersion}`,
      );
    raw = migrate(raw);
  }
  const parsed = projectSchema.safeParse(raw);
  if (!parsed.success)
    throw new ProjectFileError("invalid", parsed.error.message);
  return parsed.data;
};

export const parseProjectFile = (text: string): Project => {
  if (new TextEncoder().encode(text).byteLength > MAX_PROJECT_FILE_BYTES) {
    throw new ProjectFileError("tooLarge", "Project file is too large");
  }
  let value: unknown;
  try {
    value = JSON.parse(text);
  } catch {
    throw new ProjectFileError("notJson", "Project file is not valid JSON");
  }
  return migrateProject(value);
};
