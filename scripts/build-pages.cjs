'use strict'
// Build two independent documents so the demo also works under a subdirectory.
const fs = require('node:fs')
const path = require('node:path')
const {execFileSync} = require('node:child_process')
const root = path.resolve(__dirname,'..')
const out = path.join(root,'dist','lokalens-json')
const bundle = execFileSync(process.execPath,[path.join(root,'bundle.js')],{encoding:'utf8'})
const license = fs.readFileSync(path.join(root,'LICENSE'),'utf8')
const offline = bundle.replace('<html lang="en">', () => '<html lang="en">\n<!--\n'+license+'-->')
const nav = '<nav class="bar">'
if (!offline.includes(nav) || !offline.includes(license) || /<script[^>]+src=/i.test(offline))
  throw Error('Check the offline bundle and navigation before deploying')
const online = offline.replace(nav,nav+'<a href="./LokaLens.html" download="LokaLens.html">Download offline app</a><a href="https://www.npmjs.com/package/lokalens-json">npm</a>')
fs.mkdirSync(out,{recursive:true})
fs.writeFileSync(path.join(out,'index.html'),online)
fs.writeFileSync(path.join(out,'LokaLens.html'),offline)
