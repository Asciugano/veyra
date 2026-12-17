# Architecture Decision Records

Architecture Decision Records (ADRs) document important technical and architectural decisions made during the development of Veyra.

Each ADR should explain:

- The context behind the decision.
- The problem being addressed.
- The considered options.
- The selected solution.
- The consequences and trade-offs.

## Status values

Use one of the following statuses:

- **Proposed:** the decision is under discussion.
- **Accepted:** the decision has been approved.
- **Deprecated:** the decision is no longer recommended.
- **Superseded:** a newer ADR replaces this decision.

## ADR naming

Use sequential numbering and a short descriptive name:

```text
0001-use-pnpm-workspaces.md
0002-use-better-auth.md
```

## ADR template

Create new ADRs using this structure:

```markdown
# ADR NNNN: Decision title

- Status: Proposed
- Date: YYYY-MM-DD

## Context

Describe the problem and the context in which the decision is required.

## Decision

Describe the selected solution.

## Alternatives considered

List the alternatives and explain why they were not selected.

## Consequences

Describe the benefits, limitations, and trade-offs.

## References

Add relevant links to documentation, discussions, or implementation files.
```

## Guidelines

- Record significant architectural decisions.
- Keep each ADR focused on one decision.
- Do not rewrite accepted decisions silently.
- Create a new ADR when an existing decision changes.
- Link related ADRs when decisions depend on one another.
