# Security Policy

## Supported versions

Veyra is under active development.

At this stage, security fixes are applied to the current development branch. No formal release support policy has been established.

## Reporting a vulnerability

Do not publish sensitive vulnerability details in public issues or discussions.

Report security problems privately to the repository maintainer through an appropriate private communication channel.

Include:

- A description of the vulnerability.
- The affected component or file.
- Steps to reproduce the issue.
- Potential impact.
- Any suggested mitigation.

Do not include real user credentials, access tokens, or production secrets in a report.

## Security considerations

The current repository is a development project and is not a production-ready deployment.

Before production use, review at least the following areas.

### Authentication

- Use secure session and cookie settings.
- Enforce HTTPS.
- Validate trusted origins.
- Protect administrative endpoints.
- Prevent users from assigning privileged roles during registration.
- Review session expiration and revocation behavior.

### API security

- Validate all incoming request bodies and parameters.
- Apply authorization checks to every protected resource.
- Avoid exposing private user fields through public endpoints.
- Apply rate limiting to sensitive authentication operations.
- Review error responses to avoid leaking internal details.

### Infrastructure

- Replace development credentials.
- Restrict database and infrastructure ports.
- Use secure secrets management.
- Pin container image versions.
- Configure TLS where required.
- Review persistent storage and backup policies.

### Logging

- Never log passwords, access tokens, session cookies, or API secrets.
- Keep sensitive information redacted.
- Restrict access to application logs.

### LiveKit

The current LiveKit configuration contains development credentials.

Replace these credentials before using the server outside a local development environment.

## Secrets

Never commit:

- `.env` files.
- Database passwords.
- API keys.
- Private keys.
- Session secrets.
- Production credentials.

If a secret is committed accidentally, rotate it immediately. Removing it from the latest commit is not sufficient if it remains in Git history or has already been exposed.
