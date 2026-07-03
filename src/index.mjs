// Entry point: glue PR context, ID extraction, comment build, and Linear API.

import * as core from "@actions/core";
import { extractLinearIds } from "./parser.mjs";
import {
  buildComment,
  isFromBot,
} from "./comment.mjs";
import {
  createIssueComment,
  listIssueComments,
  resolveIssueId,
  updateIssueComment,
} from "./linear.mjs";
import {
  getPullRequestContext,
  prState,
  prText,
  isDraft,
  shouldComment,
} from "./github.mjs";

function parseList(input, fallback) {
  if (!input) return fallback;
  return input.split(",").map((s) => s.trim()).filter(Boolean);
}

async function run() {
  try {
    const apiKey = core.getInput("linear-api-key", { required: true });
    const apiUrl = core.getInput("linear-api-url");
    const prefixes = parseList(core.getInput("issue-prefixes"), ["ENG"]);
    const triggers = parseList(core.getInput("comment-on"), [
      "opened", "edited", "reopened", "closed",
    ]);
    const skipDrafts = /true/i.test(core.getInput("skip-drafts") || "true");
    const botName = core.getInput("bot-name") || "github-linear-pr";

    const { action, pr } = getPullRequestContext();
    const state = prState(pr);

    if (skipDrafts && isDraft(pr)) {
      core.setOutput("skipped-reason", "draft");
      core.info("Skipping draft PR.");
      return;
    }
    if (!shouldComment(action, state, triggers)) {
      core.setOutput("skipped-reason", `action:${action}`);
      core.info(`Skipping: action "${action}" not in triggers.`);
      return;
    }

    const ids = extractLinearIds(prText(pr), prefixes);
    if (ids.length === 0) {
      core.setOutput("skipped-reason", "no-ids");
      core.info("No Linear IDs found in PR title/body.");
      return;
    }
    core.setOutput("linked-issues", JSON.stringify(ids));

    const opts = { apiKey, apiUrl };
    const repoFull = process.env.GITHUB_REPOSITORY ?? "unknown/unknown";
    const body = buildComment({
      prUrl: pr.html_url,
      prTitle: pr.title ?? "",
      prNumber: String(pr.number),
      prAuthor: pr.user?.login ?? "unknown",
      prState: state,
      repoFull,
      botName,
      action,
    });

    const linked = [];
    for (const identifier of ids) {
      try {
        const issueUuid = await resolveIssueId(identifier, opts);
        if (!issueUuid) {
          core.warning(`Linear issue ${identifier} not found or not visible to API key.`);
          continue;
        }
        const comments = await listIssueComments(issueUuid, opts);
        const prior = comments.find((c) => isFromBot(c.body, botName));
        if (prior) {
          await updateIssueComment(prior.id, body, opts);
          core.info(`Updated prior comment on ${identifier}.`);
        } else {
          await createIssueComment(issueUuid, body, opts);
          core.info(`Posted new comment on ${identifier}.`);
        }
        linked.push(identifier);
      } catch (err) {
        core.warning(`Failed for ${identifier}: ${err?.message ?? err}`);
      }
    }

    if (linked.length === 0) {
      core.setOutput("skipped-reason", "all-issues-failed");
    }
  } catch (err) {
    core.setFailed(err?.message ?? String(err));
  }
}

run();