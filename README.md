# github-linear-pr

GitHub Action that reads a pull request title and body, finds any **Linear issue IDs** (e.g. `ENG-123`, `ABC-42`) and posts a comment on each linked Linear issue with a link back to the PR.

## Inputs

| Name | Required | Default | Description |
| --- | --- | --- | --- |
| `linear-api-key` | yes | — | Linear personal API key. Store it as a repo / org secret. |
| `linear-api-url` | no | `https://api.linear.app/graphql` | Override the GraphQL endpoint. |
| `issue-prefixes` | no | `ENG` | Comma-separated team key prefixes to match (`ENG,ABC`). |
| `comment-on` | no | `opened,edited,reopened,closed` | PR events that trigger a comment. |
| `skip-drafts` | no | `true` | Skip draft PRs. |
| `bot-name` | no | `github-linear-pr` | Identifier used to detect / replace prior comments. |

## Outputs

| Name | Description |
| --- | --- |
| `linked-issues` | JSON array of Linear issue IDs that were linked. |
| `skipped-reason` | If nothing was posted, a short reason. |

## Example

```yaml
# .github/workflows/linear-sync.yml
name: linear-sync
on:
  pull_request:
    types: [opened, edited, reopened, closed]

jobs:
  sync:
    runs-on: ubuntu-latest
    steps:
      - uses: xufazhi97/github-linear-pr@v1
        with:
          linear-api-key: ${{ secrets.LINEAR_API_KEY }}
          issue-prefixes: ENG,ABC
```

## Recognising IDs

A Linear ID is matched as the **prefix** (configurable, default `ENG`) followed by `-` and 1-6 digits, in the PR title **or** body. Case is preserved but matched case-insensitively.

## Local development

```bash
npm install
npm test
```

## License

MIT