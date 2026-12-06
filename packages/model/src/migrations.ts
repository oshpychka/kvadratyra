import { FORMAT_VERSION, projectSchema, type Project } from "./schema/project";

export const MAX_PROJECT_FILE_BYTES = 20 * 1024 * 1024;

type RawProject = Record<string, unknown> & { formatVersion: number };

type Migration = (project: RawProject) => RawProject;

type RawRecord = Record<string, unknown>;

const finishV2 = (finish: unknown) =>
  finish && typeof finish === "object"
    ? {
        gloss: null,
        pattern: "straight",
        scale: 100,
        rotation: 0,
        tile: null,
        ...(finish as RawRecord),
      }
    : finish;

const mapValues = (
  record: unknown,
  update: (value: RawRecord) => RawRecord,
): unknown =>
  record && typeof record === "object"
    ? Object.fromEntries(
        Object.entries(record as RawRecord).map(([key, value]) => [
          key,
          value && typeof value === "object"
            ? update(value as RawRecord)
            : value,
        ]),
      )
    : record;

const planV2 = (plan: RawRecord): RawRecord => ({
  ...plan,
  walls: mapValues(plan.walls, (wall) => ({
    ...wall,
    finishLeft: finishV2(wall.finishLeft),
    finishRight: finishV2(wall.finishRight),
  })),
  openings: mapValues(plan.openings, (opening) => ({
    sillDepth: null,
    sashes: [],
    ...opening,
  })),
  rooms: mapValues(plan.rooms, (room) => ({
    ceiling: {
      kind: "flat",
      boxWidth: 600,
      boxDrop: 100,
      ledOn: true,
      ledTemperature: 3000,
    },
    baseboard: { kind: "mdf", height: 80, color: "#f4f2ee" },
    ...room,
    floorFinish: finishV2(room.floorFinish),
    ceilingFinish: finishV2(room.ceilingFinish),
  })),
  items: mapValues(plan.items, (item) => ({
    ...item,
    parts: mapValues(item.parts, (finish) => finishV2(finish) as RawRecord),
  })),
});

const planV3 = (plan: RawRecord): RawRecord => ({
  ...plan,
  items: mapValues(plan.items, (item) => ({
    host: { kind: "floor" },
    ...item,
  })),
  lights: mapValues(plan.lights, (light) => ({
    kind: "chandelier",
    rotation: 0,
    host: { kind: "ceiling" },
    points: [],
    ...light,
  })),
});

const planV4 = (plan: RawRecord): RawRecord => ({
  cameraPath: { points: [], speed: 700 },
  ...plan,
});

const migratePlans =
  (update: (plan: RawRecord) => RawRecord, formatVersion: number): Migration =>
  (project) => ({
    ...project,
    formatVersion,
    variants: Array.isArray(project.variants)
      ? project.variants.map((variant: RawRecord) => ({
          ...variant,
          plan:
            variant.plan && typeof variant.plan === "object"
              ? update(variant.plan as RawRecord)
              : variant.plan,
        }))
      : project.variants,
  });

const migrations: Record<number, Migration> = {
  1: migratePlans(planV2, 2),
  2: migratePlans(planV3, 3),
  3: migratePlans(planV4, 4),
};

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
