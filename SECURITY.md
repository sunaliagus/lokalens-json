# Security Policy

## Supported versions

Only the latest published version of LokaLens receives security fixes.

| Version | Supported |
| --- | --- |
| 0.3.x | Yes |
| < 0.3 | No |

## Reporting a vulnerability

Please do not open a public issue for a security problem.

Report it privately through GitHub: open the repository's **Security** tab
and choose **Report a vulnerability** (private vulnerability reporting).
Include a small, fictional example that reproduces the problem. Never include
customer data, credentials, or private translation strings.

You can expect an acknowledgement within 7 days. If the report is confirmed,
a fix will be released as a new version and credited in the changelog unless
you prefer to remain anonymous.

## Design notes

LokaLens runs entirely offline: the browser page, CLI, and Node API make no
network requests and need no account or API key. Input is treated as
untrusted — file size, nesting depth, duplicate keys, and malformed UTF-8
are all rejected before checks run.
