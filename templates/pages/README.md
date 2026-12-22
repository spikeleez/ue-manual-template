# Page templates

Starting points for pages in `src/content/docs/`. Copy one, then replace every `TODO` and
delete every `GUIDE` comment: `npm run docs:check` reports the ones that are left.

| Template | Use it for |
| --- | --- |
| `overview.mdx` | First page of a manual: what it is, when to use it, where to go next |
| `installation.mdx` | Requirements, installing, checking that it works |
| `quickstart.mdx` | The shortest path to a first visible result |
| `feature.mdx` | One feature or one task |
| `reference.mdx` | Classes, nodes, properties and settings to look up |
| `console-variables.mdx` | Console variables |
| `performance.mdx` | Measured cost and how to lower it |
| `troubleshooting.mdx` | Problems by symptom |
| `release.mdx` | A version, for `src/content/changelog/` |

A page keeps only the parts it has real content for. Delete the others.
