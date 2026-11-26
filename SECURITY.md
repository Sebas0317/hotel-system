# Security Policy

## Supported Versions

| Version | Supported |
| ------- | --------- |
| `1.x` (`main`) | Yes |

## Reporting a Vulnerability

We take the security of hospitality guest data and financial records seriously.

If you discover a security vulnerability in **EcoBosque PMS**, please **do not** open a public GitHub issue. Instead:

1. Use GitHub's **Private Vulnerability Reporting** ("Report a vulnerability" under the **Security** tab of this repository), or
2. Contact the maintainers directly via the GitHub profile listed in the repository.

Please include:
- A clear description of the issue and potential impact
- Steps to reproduce or a minimal proof of concept
- Affected endpoints or files

We aim to acknowledge reports within **48 hours** and provide a fix or mitigation plan promptly.

## Built-In Security Architecture

- `httpOnly`, `SameSite=Strict` JWT cookies + `bcryptjs` (12 salt rounds)
- Constant-time 6-digit room PIN validation (`crypto.timingSafeEqual`) with exponential backoff lockout
- 5-tier Express rate limiting (`global`, `auth`, `login`, `write`, `pin`)
- Helmet CSP, HSTS, `X-Frame-Options: DENY`, and `nosniff` headers
- Recursive prototype-pollution-safe input sanitization
- Automated Semgrep SAST scanning on every push and Pull Request
