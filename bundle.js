'use strict'
// Produce a self-contained offline page without modifying the source files.
const fs = require('node:fs')
const path = require('node:path')
const read = name => fs.readFileSync(path.join(__dirname,name),'utf8')
const marker = '<script src="core.js"></script>'
const page = read('index.html')
const core = read('core.js')
if (page.split(marker).length !== 2 || /<\/script/i.test(core))
  throw Error('Cannot safely inline core.js')
const html = page.replace(marker, () => '<script>\n' + core + '\n</script>')
if (process.argv[2]) fs.writeFileSync(process.argv[2],html,{flag:'wx'})
else process.stdout.write(html)
