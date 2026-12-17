# Circuit-Master agent workflow

Read and follow [AGENT.md](AGENT.md) for project constraints and required checks.

- Task approval authorizes implementation, testing, commits, pushes to the task branch, and creating or updating pull requests. Do not ask again for routine operations.
- Obtain Director approval before merging into `main`, making major architectural changes, or performing destructive operations.
- Before pushing completed work, update [STATUS.md](STATUS.md) and commit it with the task changes.
- When work is ready for review, push the branch and automatically open a pull request. For continued work on the same task, reuse its branch and update the existing PR.
- Confirm the push succeeded before reporting work as published. Distinguish a successful push from a merge or deployment.
- Keep reports concise. Include the PR link, branch, commit hash, test results and known issues.
