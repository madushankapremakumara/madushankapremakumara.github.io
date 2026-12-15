/**
 * Single source of truth for the keep.
 *
 * The 3D scene, minimap, compass, project index, and flat fallback
 * all read from this file, so they can never disagree with each other.
 * Array order is the walking path: courtyard first, throne room last.
 *
 * Relic names and descriptions marked TODO are provisional and should be confirmed with before publishing.
 */

export type ChamberKind =
  | "courtyard"
  | "project"
  | "armoury"
  | "gallery"
  | "throne";

export type ChamberSide = "left" | "right" | "center";

export interface ChamberLink {
  label: string;
  href: string;
}

export interface Chamber {
  /** Stable slug. Used in URLs, minimap markers, and the 3D scene. */
  id: string;
  kind: ChamberKind;
  /** In-world chamber name, shown on the HUD and minimap. */
  name: string;
  /** Which side of the hall the chamber opens on. */
  side: ChamberSide;
  /** Signature light colour for this chamber (hex, used by Three.js). */
  accent: string;
  /** Project chambers only: the relic's in-world name. */
  relic?: string;
  /** Project chambers only: the real project name. */
  project?: string;
  /** One-line hook shown in the index and on approach. */
  tagline: string;
  /** Short paragraph for the chamber panel and flat fallback. */
  description: string;
  /** Tech stack chips. Empty for non-project chambers. */
  stack: string[];
  links: ChamberLink[];
}

export const chambers: Chamber[] = [
  {
    id: "courtyard",
    kind: "courtyard",
    name: "The Courtyard",
    side: "center",
    accent: "#c9d4e3",
    tagline: "Where every visit begins.",
    description:
      "Madushanka Premakumara — software developer. Scroll to walk the hall; every chamber holds a project.",
    stack: [],
    links: [],
  },
  {
    id: "forge",
    kind: "project",
    name: "The Forge",
    side: "left",
    accent: "#ff6b35",
    relic: "The Iron Stable Engine", // TODO: confirm relic name
    project: "Garage Management System",
    tagline: "A customisable garage platform, forged as a template.",
    description:
      "A self-hosted, customisable-for-any-garage system: commercial website, staff management, and customer portal in one mobile-first PWA, with a setup wizard and per-garage database.",
    stack: ["Next.js", "React", "TypeScript", "PostgreSQL", "Docker"],
    links: [],
  },
  {
    id: "map-room",
    kind: "project",
    name: "The Map Room",
    side: "right",
    accent: "#ffb347",
    relic: "The Wayfinder's Table", // TODO: confirm relic name
    project: "Kalubovillanz Travel Platform",
    tagline: "Journeys charted across Sri Lanka.",
    description:
      "A travel platform built with the Kalubovillanz team — destinations, packages, and booking journeys in one place.", // TODO: confirm public description
    stack: ["Next.js", "React", "TypeScript"],
    links: [],
  },
  {
    id: "scrying-hall",
    kind: "project",
    name: "The Scrying Hall",
    side: "left",
    accent: "#7fb4c7",
    relic: "The Mirror of Moving Pictures", // TODO: confirm relic name
    project: "Project Ru-Lib",
    tagline: "TODO: one-line hook.",
    description: "TODO: short project description.",
    stack: [],
    links: [],
  },
  {
    id: "scriptorium",
    kind: "project",
    name: "The Scriptorium",
    side: "right",
    accent: "#e8dcc3",
    relic: "The Self-Writing Chronicle", // TODO: confirm relic name
    project: "Blog Website",
    tagline: "TODO: one-line hook.",
    description: "TODO: short project description.",
    stack: [],
    links: [],
  },
  {
    id: "illusion-theatre",
    kind: "project",
    name: "The Illusion Theatre",
    side: "left",
    accent: "#a62b3f",
    relic: "The Phantom Playhouse", // TODO: confirm relic name
    project: "Project AnimeHub",
    tagline: "TODO: one-line hook.",
    description: "TODO: short project description.",
    stack: [],
    links: [],
  },
  {
    id: "archive-crypt",
    kind: "project",
    name: "The Archive Crypt",
    side: "right",
    accent: "#8d9b6a",
    relic: "The First Tome", // TODO: confirm relic name
    project: "Library Management System",
    tagline: "TODO: one-line hook.",
    description: "TODO: short project description.",
    stack: [],
    links: [],
  },
  {
    id: "armoury",
    kind: "armoury",
    name: "The Armoury",
    side: "left",
    accent: "#c9d4e3",
    tagline: "The tools of the trade.",
    description:
      "JavaScript, TypeScript, Java, Python, SQL, React, and Next.js — the stack behind the relics in this hall.",
    stack: ["JavaScript", "TypeScript", "Java", "Python", "SQL", "React", "Next.js"],
    links: [],
  },
  {
    id: "portrait-gallery",
    kind: "gallery",
    name: "The Portrait Gallery",
    side: "right",
    accent: "#ffb347",
    tagline: "The keeper of the keep.",
    description:
      "Software developer and undergraduate at Saegis Campus, building systems across studies, work, personal projects, and a startup with friends.",
    stack: [],
    links: [],
  },
  {
    id: "throne-room",
    kind: "throne",
    name: "The Throne Room",
    side: "center",
    accent: "#ff6b35",
    tagline: "Send a raven.",
    description: "For work, collaboration, or questions — the contact form lives here.",
    stack: [],
    links: [],
  },
];

export const projectChambers = chambers.filter(
  (chamber) => chamber.kind === "project",
);

export function chamberById(id: string): Chamber | undefined {
  return chambers.find((chamber) => chamber.id === id);
}