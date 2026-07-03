// Thin wrapper over Linear's GraphQL API. We deliberately avoid the SDK to keep
// this action's install footprint small and to make the network calls obvious.

const DEFAULT_URL = "https://api.linear.app/graphql";

/**
 * @param {string} query - GraphQL query or mutation string.
 * @param {object} variables
 * @param {object} opts
 * @param {string} opts.apiKey
 * @param {string} [opts.apiUrl]
 * @returns {Promise<object>} the `data` field of the GraphQL response.
 */
export async function linearGraphQL(query, variables, { apiKey, apiUrl = DEFAULT_URL }) {
  if (!apiKey) throw new Error("linear-api-key is required");
  const res = await fetch(apiUrl, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: apiKey,
    },
    body: JSON.stringify({ query, variables }),
  });
  if (!res.ok) {
    const text = await res.text().catch(() => "");
    throw new Error(`Linear API HTTP ${res.status}: ${text.slice(0, 300)}`);
  }
  const json = await res.json();
  if (json.errors?.length) {
    throw new Error(`Linear API error: ${json.errors.map((e) => e.message).join("; ")}`);
  }
  return json.data;
}

/**
 * Look up the issue id (Linear's internal UUID) from a human-readable identifier
 * like "ENG-123". Returns null when the issue is not found / not visible.
 *
 * @param {string} identifier - e.g. "ENG-123".
 * @param {object} opts
 * @returns {Promise<string|null>} the UUID, or null.
 */
export async function resolveIssueId(identifier, opts) {
  const query = `
    query ResolveIssue($id: String!) {
      issue(id: $id) { id identifier }
    }`;
  const data = await linearGraphQL(query, { id: identifier }, opts);
  return data?.issue?.id ?? null;
}

/**
 * List existing comments on an issue. Returns at most `limit` newest.
 */
export async function listIssueComments(issueUuid, opts, { limit = 50 } = {}) {
  const query = `
    query ListComments($id: String!, $first: Int!) {
      issue(id: $id) {
        comments(first: $first, orderBy: createdAt) {
          nodes { id body createdAt user { name } }
        }
      }
    }`;
  const data = await linearGraphQL(query, { id: issueUuid, first: limit }, opts);
  return data?.issue?.comments?.nodes ?? [];
}

/**
 * Create a comment on an issue.
 */
export async function createIssueComment(issueUuid, body, opts) {
  const mutation = `
    mutation CommentCreate($input: CommentCreateInput!) {
      commentCreate(input: $input) { success comment { id } }
    }`;
  const data = await linearGraphQL(mutation, { input: { issueId: issueUuid, body } }, opts);
  return data?.commentCreate?.comment?.id;
}

/**
 * Replace the body of an existing comment.
 */
export async function updateIssueComment(commentUuid, body, opts) {
  const mutation = `
    mutation CommentUpdate($id: String!, $input: CommentUpdateInput!) {
      commentUpdate(id: $id, input: $input) { success }
    }`;
  const data = await linearGraphQL(mutation, { id: commentUuid, input: { body } }, opts);
  return data?.commentUpdate?.success === true;
}