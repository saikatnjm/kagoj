"use client";
/**
 * Page-specific client components, each in its own chunk. Imported directly from pages.tsx they
 * were bundled together and shipped to every page (home included); through next/dynamic a page
 * downloads only the ones it renders. Still server-rendered, so the HTML and SEO are unchanged.
 */
import dynamic from "next/dynamic";

export const AdmissionCalendar = dynamic(() => import("./AdmissionCalendar"));
export const EligibilityChecker = dynamic(() => import("./tools/EligibilityChecker"));
export const UpdatesBoard = dynamic(() => import("./UpdatesBoard"));
export const KitChecklist = dynamic(() => import("./KitChecklist"));
export const FileTray = dynamic(() => import("./FileTray"));
