# DevFlow Stage 1 security changes

## Included
- Registration validates and normalizes name/email, enforces an 8–72 UTF-8 byte password range, hashes passwords with bcrypt cost 12, and handles duplicate-email races.
- Login validates inputs and returns the same `401 Invalid email or password` response for an unknown account and an incorrect password.
- Passwords are excluded from normal Mongoose queries; login explicitly selects the password hash.
- New revoked sessions store a SHA-256 digest of the JWT. The middleware also recognizes legacy raw-token records until migrated.
- Uploads are checked against file signatures (PDF/PNG/JPEG) or strict UTF-8 text validation, and the declared MIME type and extension must match detected content. Rejected files are deleted.

## Deploy / migrate
1. Back up the MongoDB database.
2. Deploy the updated backend source.
3. Run `npm run migrate:revoked-tokens` with the production `DATABASE_URL` set. This converts existing raw revoked-token records to hashes and unsets the raw token field.
4. Verify logout and subsequent requests with an old revoked token; it must remain rejected.
5. Run `npm audit` and `npm audit fix` in an environment with registry access, then run the complete test suite. Dependency remediation could not be completed in this environment because npm registry DNS/network access failed (`EAI_AGAIN registry.npmjs.org`). Do not treat dependency vulnerabilities as resolved until that audit passes.

## Validation performed in this environment
- `node --check` passed for every backend JavaScript source file.
- Smoke assertions passed for SHA-256 token hashing, password field projection, normalized email schema, and revoked-token hash schema.
- Upload middleware smoke checks passed for a valid PNG signature and rejected spoofed/mismatched image files; rejected files were deleted.
- Full Jest suite could not run: the archived `node_modules` is incomplete for this Linux runtime (`@unrs/resolver-binding-linux-x64-gnu` missing), and npm install could not reach the registry.
- MongoDB-backed end-to-end authentication/logout tests were not run in this environment.

## Operational note
The upload allow-list is deliberately limited to PDF, PNG, JPEG and plain text. The text check rejects binary control bytes but is not a malware scanner. Consider antivirus scanning and storage outside the web root before production deployment.
