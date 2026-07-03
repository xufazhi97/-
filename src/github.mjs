// Helpers for reading PR data via the @actions/github context.

import * as github from "@actions/github";

/**
 * Extract a {action, pr} pair from the current workflow context. Throws if the
 * event is not a pull_request-style event.
 */
export function getPullRequestContext() {
  const ctx = github.context;
  const pr = ctx.payload?.pull_request;
  if (!pr) {
    throw new Error(`This action only runs on pull_request events. Got: ${ctx.eventName}`);
  }
  return {
    action: ctx.payload.action,
    pr,
  };
}

/**
 * Concatenate PR title and body for ID scanning. Returns a single string.
 */
export function prText(pr) {
  return [pr.title ?? "", pr.body ?? ""].join("\n");
}

/**
 * True if this is a draft PR. Drafts don't have a real flag, but `draft: true`
 * is set on the PR object.
 */
export function isDraft(pr) {
  return Boolean(pr?.draft);
}

/**
 * "open" | "closed" | "merged" - normalises the PR state.
 */
export function prState(pr) {
  if (pr?.merged) return "merged";
  return pr?.state === "closed" ? "closed" : "open";
}

/**
 * Whether a given action should trigger a comment, given the configured list.
 *
 * @param {string} action - the raw action from the webhook ("opened", "closed", ...).
 * @param {string} prStateValue - "open" | "closed" | "merged".
 * @param {string[]} triggerList - list of triggers ("opened", "edited", ..., "all").
 */
export function shouldComment(action, prStateValue, triggerList) {
  if (triggerList.includes("all")) return true;
  if (prStateValue === "merged" && (triggerList.includes("merged") || triggerList.includes("closed"))) {
    return true;
  }
  return triggerList.includes(action);
}