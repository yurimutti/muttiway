export const folders = ["Work", "Home"] as const;

export type Folder = (typeof folders)[number];

export type Note = { id: number; folder: Folder; text: string; createdAt: string };
