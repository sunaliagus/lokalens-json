'use strict'
// Shared by the standalone page and Node. No network or file access.
const LokaLens = (() => {
  const pointer = (parent, key) => parent + '/' + key.replaceAll('~', '~0').replaceAll('/', '~1')
  const object = x => x !== null && typeof x === 'object' && !Array.isArray(x)
  const category = /^(.+)_(zero|one|two|few|many|other)$/
  function parse(text, label) {
    if (typeof text !== 'string' || text.length > 2_000_000)
      throw Error(label + ': expected JSON text up to 2 million characters')
    text = text.replace(/^\uFEFF/, '')
    let tree
    try { tree = JSON.parse(text) } catch { throw Error(label + ': invalid JSON') }
    if (!object(tree)) throw Error(label + ': expected an object at the root')
    // JSON.parse silently overwrites duplicates. Scan validated tokens before using its result.
    const stack = []
    for (const match of text.matchAll(/"(?:[^"\\]|\\.)*"|[{}\[\]]/g)) {
      const token = match[0]
      if (token === '{' || token === '[') {
        stack.push(new Set())
        if (stack.length > 64) throw Error(label + ': nesting exceeds 64 levels')
      } else if (token === '}' || token === ']') stack.pop()
      else {
        let i = match.index + token.length
        while (/\s/.test(text[i])) i++
        if (text[i] !== ':') continue
        const key = JSON.parse(token)
        if (stack.at(-1).has(key)) throw Error(label + ': duplicate key ' + JSON.stringify(key))
        stack.at(-1).add(key)
      }
    }
    return tree
  }
  function tokens(value) {
    const found = [...value.matchAll(/\{\{\s*(?:(-)\s*)?([\w.$-]+)\s*(?:,[^{}]*)?\}\}|\$\{([\w.$-]+)\}|(?<!\{)\{([\w.$-]+)\}(?!\})/g)]
      .map(m => m[2] ? '{{' + (m[1] || '') + m[2] + '}}' : m[0])
    // printf-style placeholders (%s, %1$d, %(name)s) break apps when dropped
    // or renumbered. %% is an escaped literal percent, not a placeholder.
    for (const m of value.matchAll(/%(?:\(([\w.$-]+)\)|(\d+)\$)?[-+0#]*\d*(?:\.\d+)?[sdifFeEgGxXoc]/g))
      found.push(m[1] ? '%(' + m[1] + ')' + m[0].at(-1)
        : '%' + (m[2] ? m[2] + '$' : '') + m[0].at(-1))
    return new Set(found)
  }
  function tags(value) {
    // Multiset of HTML tag names, so losing one of two <b> tags is caught.
    const counts = new Map()
    for (const m of value.matchAll(/<\/?([a-zA-Z][\w-]*)(?:\s[^<>]*)?\/?>/g)) {
      const name = m[1].toLowerCase()
      counts.set(name, (counts.get(name) || 0) + 1)
    }
    return counts
  }
  function audit(source, target, locale = 'id', plural = true) {
    const a = parse(source, 'Source'), b = parse(target, 'Target')
    if (typeof locale !== 'string' || !Intl.PluralRules.supportedLocalesOf([locale]).length)
      throw Error('Unsupported locale')
    const forms = new Intl.PluralRules(locale).resolvedOptions().pluralCategories
    function validateSource(node, path) {
      if (typeof node === 'string') return
      if (!object(node)) throw Error('Source: expected string at ' + path)
      for (const [k,v] of Object.entries(node)) validateSource(v, pointer(path,k))
    }
    validateSource(a, '')
    const issues = []
    let checked = 0
    function report(path, code, message, severity = 'error') {
      issues.push({path, code, severity, message})
    }
    function compare(x, y, path) {
      if (object(x)) {
        if (y !== undefined && !object(y)) return report(path, 'type', 'Expected an object')
        const expected = new Map(Object.entries(x))
        const optional = new Map()
        if (plural) {
          // Only infer a family from _other plus at least one sibling.
          for (const key of Object.keys(x)) {
            const match = key.match(category)
            if (!match || match[2] === 'other') continue
            const base = match[1] + '_'
            if (typeof x[key] !== 'string' || typeof x[base + 'other'] !== 'string') continue
            expected.delete(key)
            optional.set(key, x[key])
            optional.set(base + 'zero', x[base + 'zero'] ?? x[base + 'other'])
            for (const suffix of forms)
              expected.set(base + suffix, x[base + suffix] ?? x[base + 'other'])
          }
        }
        for (const [key, val] of expected)
          compare(val, y && Object.hasOwn(y, key) ? y[key] : undefined, pointer(path, key))
        for (const key of Object.keys(y ?? {})) {
          if (expected.has(key)) continue
          if (optional.has(key)) compare(optional.get(key), y[key], pointer(path, key))
          else report(pointer(path, key), 'extra', 'Only in target. Confirm before removing.', 'warning')
        }
        return
      }
      checked++
      if (y === undefined) return report(path, 'missing', 'Add this translation')
      if (typeof y !== 'string') return report(path, 'type', 'Expected a string')
      if (!y.trim() && x.trim()) return report(path, 'empty', 'Translation is blank')
      const left = tokens(x), right = tokens(y)
      for (const name of left) if (!right.has(name)) report(path, 'lost-token', 'Restore ' + name)
      for (const name of right) if (!left.has(name)) report(path, 'new-token', 'Verify unexpected ' + name)
      const leftTags = tags(x), rightTags = tags(y)
      for (const [name, count] of leftTags)
        if ((rightTags.get(name) || 0) < count)
          report(path, 'lost-tag', 'Restore <' + name + '> markup from the source')
      for (const [name, count] of rightTags)
        if ((leftTags.get(name) || 0) < count)
          report(path, 'new-tag', 'Verify unexpected <' + name + '> markup')
    }
    compare(a, b, '')
    const errors = issues.filter(x => x.severity === 'error').length
    return {locale, checked, errors, warnings: issues.length - errors, issues}
  }
  return {audit}
})()
if (typeof module !== 'undefined') module.exports = LokaLens
