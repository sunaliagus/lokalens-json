#!/usr/bin/env node
'use strict'
const fs = require('node:fs')
const {parseArgs} = require('node:util')
const {audit} = require('./core')
const usage = 'lokalens SOURCE.json TARGET.json --locale id [--literal] [--json] [--strict] [--version]'
try {
  const {values, positionals} = parseArgs({allowPositionals:true, options:{
    locale:{type:'string'}, literal:{type:'boolean'}, json:{type:'boolean'},
    strict:{type:'boolean'}, help:{type:'boolean'}, version:{type:'boolean'}
  }})
  if (values.version) console.log(require('./package.json').version)
  else if (values.help) console.log(usage)
  else {
    if (positionals.length !== 2 || !values.locale) throw Error(usage)
    const [a,b] = positionals.map(file => {
      const info = fs.statSync(file)
      if (!info.isFile() || info.size > 8_000_000) throw Error('Expected a regular file up to 8 MB')
      return new TextDecoder('utf-8', {fatal:true}).decode(fs.readFileSync(file))
    })
    const result = audit(a,b,values.locale,!values.literal)
    if (values.json) console.log(JSON.stringify(result,null,2))
    else {
      for (const issue of result.issues)
        console.log(issue.severity,issue.code,JSON.stringify(issue.path),issue.message)
      console.log(result.checked,'checked |',result.errors,result.errors===1?'error |':'errors |',result.warnings,result.warnings===1?'warning':'warnings')
    }
    if (result.errors || (values.strict && result.warnings)) process.exitCode = 1
  }
} catch (e) {
  console.error('LokaLens:', JSON.stringify(e.message))
  process.exitCode = 2
}
