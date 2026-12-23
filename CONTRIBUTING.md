# Contributing

Reproduce the problem with two small, fictional JSON objects. Open an issue explaining the locale, runtime and expected output. For plural rules, include the result of `new Intl.PluralRules(locale).resolvedOptions()` and the actual file naming convention.

Run `node --test` from the project root. Add a regression case that fails before your change and a valid translation that still passes afterward. Keep the core compatible with plain browser scripts and Node. For UI changes, open index.html offline, test file import and download, and check keyboard navigation at narrow widths.

Maintainers should review changes to reported severity, locale behavior and exit codes explicitly. Before tagging a release, verify examples, review CI and document behavior changes. Avoid collecting user translations in issues or analytics.
