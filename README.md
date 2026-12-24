# LokaLens

Catch broken translation variables before a release. Translators can open a local HTML page, while maintainers can run the same checks in CI. No install, account, API key or network request is needed after download.

[**Try the live demo**](https://sunaliagus.github.io/lokalens-json/) · [Versi Indonesia](README.id.md) · [Field test](FIELD-TEST.md) · [Contribute](CONTRIBUTING.md) · [Security](SECURITY.md) · [MIT](LICENSE)

[![Translation checks](https://github.com/sunaliagus/lokalens-json/actions/workflows/check.yml/badge.svg)](https://github.com/sunaliagus/lokalens-json/actions/workflows/check.yml) [![npm](https://img.shields.io/npm/v/lokalens-json.svg)](https://www.npmjs.com/package/lokalens-json)

![LokaLens reviewing an Indonesian checkout translation](https://raw.githubusercontent.com/sunaliagus/lokalens-json/main/demo.png)

## Use in your project

Open the [online checker](https://sunaliagus.github.io/lokalens-json/) and click **Try fixed example** to compare a broken checkout with its corrected translation. Files are processed in your browser. [Download a single offline HTML file](https://sunaliagus.github.io/lokalens-json/LokaLens.html) for disconnected work.

Install [LokaLens from npm](https://www.npmjs.com/package/lokalens-json) with Node 20+. Substitute the paths to your own locale files.

```sh
npm install --save-dev lokalens-json
npx lokalens locales/en.json locales/id.json --locale id
```

In CI, run the second command after `npm ci`. The library includes TypeScript declarations. For a real-world use case or false positive, [share feedback](https://github.com/sunaliagus/lokalens-json/issues/new/choose) using synthetic data.

## Try the checkout example

[Download the source ZIP](https://github.com/sunaliagus/lokalens-json/archive/refs/heads/main.zip) and extract it. To share a single offline page with a translator, run `node bundle.js > LokaLens.html` in a UTF-8 shell or use `node bundle.js LokaLens.html`. The file contains both the app and the checker.

Open **index.html** beside **core.js** in a modern browser. The example loses `{{name}}`, leaves the payment button blank and omits Cancel. Replace the target with **examples/id.json** and run again. Download a JSON report to share with a reviewer.

Or use Node.js 20+ with full ICU data from the repository root:

```sh
node cli.js examples/en.json examples/broken.json --locale id
# 4 checked | 3 errors | 1 warning  (exit 1)
node cli.js examples/en.json examples/id.json --locale id --strict
# 4 checked | 0 errors | 0 warnings  (exit 0)
node --test
```

## Why locale matters

A raw key diff would flag a missing `items_one` in our Indonesian example. Indonesian only needs the cardinal category `other`. LokaLens recognizes a source family when string keys include `_other` and at least one other cardinal suffix. It asks the runtime's Intl.PluralRules for target categories and compares new forms with the source's `_other`. Source-only categories and an explicit `_zero` are optional but checked if present. If a source has only `_other`, no family is inferred. Use **--literal** for unrelated suffixes or exact key matching.

## Add a pull request check

Copy core.js, cli.js and LICENSE to tools/lokalens/ in your repository. After checkout and Node setup, add this step to your existing workflow:

```yaml
- name: Check Indonesian translations
  run: node tools/lokalens/cli.js locales/en.json locales/id.json --locale id
```

Use `--json` for machine-readable output. Exit **0** means no blocking issues, **1** means failed checks, **2** means invalid input or usage. Extra keys warn unless `--strict` is set. The [included workflow](.github/workflows/check.yml) runs the project tests and a known-good example.

## API

```js
const {audit} = require('lokalens-json')
const result = audit('{"hello":"Hello {{name}}"}', '{"hello":"Halo"}', 'id')
console.log(result.issues[0]) // path /hello, code lost-token, severity error
```

Paths use JSON Pointer escaping. Checked counts comparisons of leaf strings. A wrong container type produces one type error at that branch. Each distinct missing or unexpected placeholder produces a separate error. Reports contain key paths and token names. Review them before sharing.

## Scope and limitations

- UTF-8 JSON objects with nested string leaves, up to 2 million UTF-16 units per file and 64 levels. Duplicate keys are rejected. Empty source catalogs are allowed. Extra target branches are reported at the top of the branch.
- Recognizes simple `{{name}}`, `{{- name}}`, `{name}` and `${name}` tokens with ASCII identifiers, printf-style placeholders (`%s`, `%1$d`, `%(name)s`), and HTML tag names. Order, repetition and formatter changes are ignored. No ICU MessageFormat, ordinal or full framework parsing; HTML attributes are not compared, only tag names.
- Missing keys can be intentional fallbacks. A passing result cannot establish fluency, accuracy or complete coverage. The browser shows the first 200 issues and exports all of them.
- Early preview. Next priorities are real-world false-positive reports, explicit plural family configuration and checks for changes against a baseline.
