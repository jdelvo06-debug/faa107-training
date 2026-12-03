import type { MetadataRoute } from "next";
import { courseModuleMetadata as modules } from "@/lib/course-metadata";
import { getFlashcardsForModule } from "@/lib/flashcards";
import { getQuestionsForModule } from "@/lib/questions";

const siteUrl = "https://faa107training.org";
const lastModified = new Date("2026-07-11T00:00:00.000Z");

const staticRoutes = [
  "/",
  "/modules",
  "/flashcards",
  "/exam",
  "/cram-sheet",
  "/study-plan",
  "/resources",
  "/about",
  "/privacy",
  "/terms",
];

const moduleRoutes = modules.map(({ id }) => `/modules/${id}`);
const quizRoutes = modules.filter(({ id }) => getQuestionsForModule(id).length > 0).map(({ id }) => `/modules/${id}/quiz`);
const flashcardRoutes = modules.filter(({ id }) => getFlashcardsForModule(id).length > 0).map(({ id }) => `/modules/${id}/flashcards`);

function priorityFor(route: string) {
  if (route === "/") return 1;
  if (route === "/modules") return 0.9;
  if (/^\/modules\/\d+$/.test(route)) return 0.8;
  if (/^\/modules\/\d+\/(quiz|flashcards)$/.test(route)) return 0.7;
  return 0.6;
}

export default function sitemap(): MetadataRoute.Sitemap {
  return [...staticRoutes, ...moduleRoutes, ...quizRoutes, ...flashcardRoutes].map((route) => ({
    url: `${siteUrl}${route}`,
    lastModified: ["/about", "/privacy", "/terms"].includes(route) ? new Date("2026-10-18T00:00:00.000Z") : lastModified,
    changeFrequency: route === "/exam" ? "weekly" : "monthly",
    priority: priorityFor(route),
  }));
}
