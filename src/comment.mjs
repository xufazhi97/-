// Build the comment body and detect / replace prior comments posted by this bot.

const FOOTER_PREFIX = "<!-- ";

/**
 * Build a Markdown comment that links a PR to a Linear issue.
 *
 * @param {object} args
 * @param {string} args.prUrl
 * @param {string} args.prTitle
 * @param {string} args.prNumber
 * @param {string} args.prAuthor
 * @param {string} args.prState - "open" | "closed" | "merged".
 * @param {string} args.repoFull - e.g. "owner/repo".
 * @param {string} args.botName - identifier in the comment footer.
 * @param {string} args.action  - "opened" | "edited" | "reopened" | "closed" | "merged".
 * @returns {string} Markdown body.
 */
export function buildComment({
  prUrl, prTitle, prNumber, prAuthor, prState, repoFull, botName, action,
}) {
  const stateLabel = prState === "merged" ? "Merged" : prState === "closed" ? "Closed" : "Open";
  const lines = [
    `Linked [PR #${prNumber}](${prUrl}) (${stateLabel}) in **${repoFull}**.`,
    "",
    `> ${prTitle.replace(/\r?\n/g, " ").trim()}`,
    "",
    `- Author: @${prAuthor}`,
    `- Action: ${action}`,
  ];
  const footer = `${FOOTER_PREFIX}${botName} v1 -- do not edit below this line -->`;
  return [...lines, "", footer].join("\n");
}

/**
 * Return true if `body` was posted by this bot (matches the footer marker).
 *
 * @param {string} body
 * @param {string} botName
 * @returns {boolean}
 */
export function isFromBot(body, botName) {
  if (!body) return false;
  return body.includes(`${FOOTER_PREFIX}${botName}`);
}