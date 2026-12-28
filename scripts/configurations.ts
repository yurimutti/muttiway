import { BACKENDS, DATABASES, FRONTENDS } from "./starters.ts";

export interface Configuration {
  frontend?: string;
  backend?: string;
  database?: string;
  openSource: boolean;
}

const shapes: Pick<Configuration, "frontend" | "backend" | "database">[] = [
  ...FRONTENDS.map((frontend) => ({ frontend })),
  ...BACKENDS.map((backend) => ({ backend })),
  ...BACKENDS.flatMap((backend) => DATABASES.map((database) => ({ backend, database }))),
  ...FRONTENDS.flatMap((frontend) =>
    BACKENDS.flatMap((backend) =>
      DATABASES.map((database) => ({ frontend, backend, database })),
    ),
  ),
];

export const CONFIGURATIONS: Configuration[] = shapes.flatMap((shape) =>
  [false, true].map((openSource) => ({ ...shape, openSource })),
);

export function label({ frontend, backend, database, openSource }: Configuration): string {
  return [frontend, backend, database, openSource && "open-source"]
    .filter(Boolean)
    .join("+");
}

export function flags(configuration: Configuration): string[] {
  return [
    ...(configuration.frontend ? ["--frontend", configuration.frontend] : []),
    ...(configuration.backend ? ["--backend", configuration.backend] : []),
    ...(configuration.database ? ["--database", configuration.database] : []),
    ...(configuration.openSource
      ? ["--open-source", "--license", "MIT", "--owner", "example"]
      : []),
  ];
}
