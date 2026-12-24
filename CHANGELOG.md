# Changelog

## 0.3.0

- New checks: printf-style placeholders (`%s`, `%1$d`, `%(name)s`) must survive
  translation, and lost or unexpected HTML markup (`<b>`, `<a>`, ...) is now
  reported as `lost-tag` / `new-tag`.
- CLI: `lokalens --version` prints the installed version.
- Clearer error when the locale argument is not a string.
- SECURITY.md, bug/feature issue templates, pull request template, and a
  code of conduct.

## 0.2.0

- Hosted demo, corrected checkout example and offline download.
- TypeScript declarations and a test that installs the packed library and checks both the API and CLI.
- Weekly CI and GitHub Actions dependency checks.

## 0.1.0

- Initial browser, CLI and Node API with plural awareness, bilingual guides and JSON reporting.
