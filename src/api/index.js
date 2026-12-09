/**
 * Barrel export for the API layer.
 * Feature code imports from here (`import { listPosts } from '../api'`), never
 * from the Axios instance directly.
 */

export { default as api, SESSION_EXPIRED_EVENT } from "./axios";
export { queryKeys } from "./queryKeys";

export * from "./auth";
export * from "./comments";
export * from "./contactMessages";
export * from "./dashboard";
export * from "./education";
export * from "./experience";
export * from "./posts";
export * from "./profile";
export * from "./projects";
export * from "./skills";
export * from "./taxonomy";
