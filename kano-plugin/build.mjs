import {readFileSync, writeFileSync, mkdirSync, copyFileSync} from 'node:fs'
import {fileURLToPath} from 'node:url'

process.chdir(fileURLToPath(new URL('.', import.meta.url)))
// Kano loads a single ES module. The fragments share its lexical scope.
const parts = [
  'vue', 'pinyin', 'store', 'translation', 'md5', 'service',
  'controls', 'desk', 'workflow', 'library', 'page', 'entry'
]
const source = parts.map(name =>
  readFileSync('src/' + name + '.js', 'utf8').replaceAll('\r\n', '\n')
).join('')
mkdirSync('dist', {recursive: true})
writeFileSync('dist/entry.js', source)
for (const file of ['LICENSE-PromptLibrary.txt', 'LICENSE-pypinyin.txt']) {
  copyFileSync(file, 'dist/' + file)
}
