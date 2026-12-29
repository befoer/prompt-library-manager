// All paths are relative to the user's existing desktop library.
let libraryRoot=''

function safeName(s) {
  if (typeof s !== 'string' || !s || s.length > 160 || s !== s.trim() ||
      /[<>:"/\\|?*\x00-\x1f]|^\.|\.$/.test(s) ||
      /^(con|prn|aux|nul|com[1-9¹²³]|lpt[1-9¹²³])(?:\.|$)/i.test(s))
    throw Error('词库名无效，请去掉路径和特殊字符')
  return s
}

function validateTree(data) {
  if(data?.version!==1||!Array.isArray(data.folders)||!data.locations||typeof data.locations!=='object'||Array.isArray(data.locations))throw Error('目录索引格式异常')
  if(data.order!==undefined&&(!Array.isArray(data.order)||data.order.some(key=>typeof key!=='string')||new Set(data.order).size!==data.order.length))throw Error('侧栏排序格式异常')
  const paths=new Set(data.folders)
  if(paths.size!==data.folders.length)throw Error('存在重复目录')
  for(const p of paths){
    if(typeof p!=='string'||!p||p.split('/').some(k=>!k||k.trim()!==k)||p.includes('/')&&!paths.has(p.slice(0,p.lastIndexOf('/'))))throw Error('无效目录层级')
  }
  for(const v of Object.values(data.locations))if(!paths.has(v))throw Error('找不到所属目录')
}

const lookupKey = s => s.trim().toLowerCase().replace(/\\([()])/g,'$1').replace(/[_\s]+/g,' ')
function offlineLookup(text, aliases, extra) {
  const key = lookupKey
  const dict = new Map(), reverse = new Map()
  function put(src,zh) {
    if(!src.trim()||!zh.trim())return
    dict.set(key(src),zh.trim())
    for(const label of [zh,...zh.split('|')]){
      if(label.trim()&&!reverse.has(key(label)))reverse.set(key(label),src.trim())
    }
  }
  for(const [src,zh] of Object.entries(extra))put(src,zh)
  for (const row of text.split(/\r?\n/)) {
    const i = row.indexOf('=')
    if (i > 0 && !dict.has(key(row.slice(0,i)))) put(row.slice(0,i),row.slice(i+1))
  }
  if (!dict.size) throw Error('离线词典为空，请检查 Tags/zh-CN.txt')
  for (const csv of aliases) {
    for (const row of csv.split(/\r?\n/)) {
      const match = /^([^,]+),[^,]*,[^,]*,"?([^"]+)/.exec(row)
      if (!match) continue
      const zh = dict.get(key(match[1]))
      if (!zh) continue
      for (const alias of match[2].split(',')) {
        const k = key(alias)
        if (k && !dict.has(k)) dict.set(k,zh)
      }
    }
  }
  return (s,toEnglish) => {
    const map=toEnglish?reverse:dict
    let hits=0,total=0
    function part(raw) {
      if (!raw.trim()) return raw
      total++
      const term=raw.trim()
      let value=map.get(key(term))
      // Keep ComfyUI weights and the surrounding punctuation intact.
      const group=/^\((.+?)(:\s*[+-]?(?:\d+(?:\.\d*)?|\.\d+))?\)$/.exec(term)
      if(!value && group){
        const found=map.get(key(group[1]))
        if(found)value='('+found+(group[2]||'')+')'
      }
      if(!value)return raw
      hits++
      return raw.replace(term,()=>value)
    }
    const value=map.has(key(s))?part(s):s.replace(/[^,，、]+/g,part)
    return {value:hits?value:'',hits,total}
  }
}

function makeStore(api, pinyin) {
  const fs = api.fs
  const path = rel => libraryRoot+'/'+rel
  const files = name => ['txt/'+safeName(name)+'.txt','txt/translations/'+name+'.json']
  const versions = (...docs) => JSON.stringify(docs.map(d=>d?.version ?? null))
  const parse = doc => JSON.parse(doc.content.replace(/^\uFEFF/,''))
  let lookup, extra={}
  async function read(rel) {
    if (!await fs.exists(path(rel))) return null
    const file = await fs.readTextFile(path(rel))
    if (typeof file?.content !== 'string' || file.version == null) throw Error('无法安全读取 '+rel)
    return file
  }
  async function load() {
    const dir = path('txt')
    if (!await fs.isDir(dir)) throw Error('请检查词库目录 '+dir)
    const names = (await fs.listDir(dir)).filter(x=>!x.is_dir && /\.txt$/i.test(x.name))
      .map(x=>x.name.slice(0,-4)).sort((a,b)=>a.localeCompare(b,'zh-CN'))
    const books = []
    for (const name of names) {
      const [text, side] = await Promise.all(files(name).map(read))
      if (!text) throw Error(name+' 已移动，请刷新')
      const meta=side?parse(side):{entries:{}}
      const map=meta.entries
      if (!map || typeof map !== 'object' || Array.isArray(map)) throw Error(name+' 的译文格式异常')
      // Match by original text and occurrence so external TXT reordering keeps annotations.
      const notes=new Map()
      for(const item of meta.kano_rows||[]){
        if(typeof item?.text!=='string'||typeof item.id!=='string')throw Error(name+' 的词条信息异常')
        if(!notes.has(item.text))notes.set(item.text,[])
        notes.get(item.text).push(item)
      }
      const rows = text.content.split(/\r\n?|\n/).map(s=>s.trim()).filter(Boolean)
        .map((s,i)=>{
          const item=notes.get(s)?.shift()
          const zh=item?.override??(Object.hasOwn(map,s)&&typeof map[s]==='string'?map[s]:'')
          const info=item?{...item}:{id:JSON.stringify([name,s,i])}
          delete info.text;delete info.override
          return [s,zh,info]
        })
      for(const item of meta.kano_pending||[]){
        const {index,zh,info}=item
        if(!Number.isSafeInteger(index)||index<0||typeof zh!=='string'||!zh.trim()||!info?.id)throw Error(name+' 的待补英文词条异常')
        rows.splice(index,0,['',zh,info])
      }
      const stale=Array.isArray(meta.kano_review)?meta.kano_review.filter(k=>typeof k==='string'):[]
      books.push({name,rows,stale,rev:versions(text,side)})
    }
    const index=await read('txt/kano-tree.json')
    const data=index?parse(index):{version:1,folders:[],locations:{}}
    validateTree(data)
    for(const b of books)b.folder=Object.hasOwn(data.locations,b.name)?data.locations[b.name]:''
    let warning=''
    try {
      const doc=await read('Tags/kano-zh.json')
      const entries=doc?parse(doc):{}
      if(!entries||Array.isArray(entries)||typeof entries!=='object'||
         Object.values(entries).some(v=>typeof v!=='string'))throw Error('格式错误')
      extra=entries
    } catch {
      extra={}
      warning='未能读取补充词典，请检查 Tags/kano-zh.json'
    }
    lookup=undefined
    return {books,tree:{rev:versions(index),data},pinyin,extra,warning}
  }
  async function mkdir(rel) {
    if (!await fs.exists(path(rel))) await fs.mkdir(path(rel))
  }
  async function commit({books=[],tree}) {
    const plan = new Map()
    const seen = new Set()
    const conflict = name => Error(name+' 已在外部更改，请先导出修改，再刷新词库')
    function stage(rel,before,after) {
      const key = rel.toLowerCase()
      if (seen.has(key)) throw Error('词库名重复，请分两次保存')
      seen.add(key)
      if ((before?.content??null)!==after) plan.set(rel,{before,after})
    }
    for (const book of books) {
      const {name,original=name,rows,archive,rev} = book
      const [src,side] = files(original)
      const [text,zh] = await Promise.all([read(src),read(side)])
      if (rev==null) {
        if (name!==original || text || zh || archive) throw Error('同名词库或译文已存在')
      } else if (!text || rev!==versions(text,zh)) throw conflict(original)
      const [dest,out] = files(name)
      const rename = name!==original
      if (rename && (await read(dest)||await read(out))) throw Error('重命名目标已存在')
      if (rename || archive) {
        stage(src,text,null)
        stage(side,zh,null)
      }
      if (archive) continue
      const lines = [], entries = Object.create(null)
      const annotations=[],pending=[]
      for (const [s,t,info] of rows) {
        if(!s.trim()&&t.trim()){
          pending.push({index:lines.length+pending.length,zh:t.trim(),info:{...info,id:info?.id||crypto.randomUUID()}})
          continue
        }
        if (!s.trim() || /[\0\r\n]/.test(s)) throw Error('词条的原文必须为非空单行')
        const text=s.trim()
        lines.push(text)
        const item={...info,text,id:info?.id||crypto.randomUUID()}
        if(!Object.hasOwn(entries,text))entries[text]=t.trim()
        else if(entries[text]!==t.trim())item.override=t.trim()
        annotations.push(item)
      }
      for(const key of Object.keys(entries))if(!entries[key])delete entries[key]
      const meta = zh ? parse(zh) : {version:1}
      const stale=[...new Set(book.stale||[])].filter(s=>entries[s])
      const unchanged=JSON.stringify(meta.kano_pending||[])===JSON.stringify(pending)&&JSON.stringify(meta.kano_rows)===JSON.stringify(annotations) && JSON.stringify(meta.kano_review||[])===JSON.stringify(stale) && meta.entries && Object.keys(meta.entries).length===Object.keys(entries).length &&
        Object.keys(entries).every(k=>entries[k]===meta.entries[k])
      if(stale.length)meta.kano_review=stale
      else delete meta.kano_review
      const sideText = unchanged?zh.content:zh || annotations.length || pending.length ? JSON.stringify({...meta,entries,kano_rows:annotations,kano_pending:pending},null,1) : null
      // A translation-only save must not reformat wildcard TXT files.
      const old=text?.content.split(/\r\n?|\n/).map(s=>s.trim()).filter(Boolean)
      const same=old?.length===lines.length&&lines.every((line,i)=>line===old[i])
      const eol=text?.content.match(/\r\n?|\n/)?.[0]||'\n'
      const bom=text?.content.startsWith('\uFEFF')?'\uFEFF':''
      stage(dest,rename?null:text,same?text.content:lines.length?bom+lines.join(eol)+eol:'')
      stage(out,rename?null:zh,sideText)
    }
    if(tree){
      const index=await read('txt/kano-tree.json')
      if(versions(index)!==tree.rev)throw conflict('目录索引')
      validateTree(tree.data)
      stage('txt/kano-tree.json',index,JSON.stringify(tree.data,null,2))
    }
    if (!plan.size) return
    const backup = '.kano-backups/sidebar-'+new Date().toISOString().replace(/[.:]/g,'-')+'-'+crypto.randomUUID().slice(0,6)
    for (const dir of ['.kano-backups',backup,backup+'/txt',backup+'/txt/translations']) await mkdir(dir)
    if ([...plan.keys()].some(p=>p.startsWith('txt/translations/'))) await mkdir('txt/translations')
    for (const [rel,{before}] of plan) {
      if (before) await fs.writeFile(path(backup+'/'+rel),before.content)
    }
    // Write all destinations before moving an archived or renamed original.
    const applied = []
    try {
      for (const [rel,{before,after}] of [...plan].sort((a,b)=>(a[1].after===null)-(b[1].after===null))) {
        const file = path(rel)
        if (versions(await read(rel))!==versions(before)) throw conflict(rel)
        const move = path(backup+'/'+rel+'.moved')
        if (after===null) {
          await fs.rename(file,move)
          applied.push(async()=>{if(!await fs.exists(file))await fs.rename(move,file)})
        } else {
          if (!before) await fs.createFile(file)
          const doc = before || await read(rel)
          if (!before && doc.content) throw conflict(rel)
          let last = doc.version
          applied.push(async()=>{
            const now = await read(rel)
            if (before && now?.content===before.content) return
            if (!now || JSON.stringify(now.version)!==JSON.stringify(last)) return
            if (!before) await fs.rename(file,path(backup+'/'+rel+'.incomplete'))
            else await fs.saveTextFile(file,before.content,last)
          })
          const saved = await fs.saveTextFile(file,after,doc.version)
          last = saved.version
        }
      }
    } catch (e) {
      let failed=false
      for (const rollback of applied.reverse()) {
        try { await rollback() } catch { failed=true }
      }
      throw Error((failed?'请检查保存结果。':'保存已中止。')+e.message+' · 备份在 '+backup)
    }
  }
  return async (action,body={}) => {
    if (api.meta.isRemoteServer()) throw Error('请切换至 Kano 本机工作区，再打开词库')
    if (action==='offline') {
      if (!lookup) {
        const aliases=[]
        for (const file of ['danbooru.csv','e621.csv']) {
          const src=path('Tags/'+file)
          if (await fs.exists(src)) aliases.push(await fs.readFile(src))
        }
        lookup=offlineLookup(await fs.readFile(path('Tags/zh-CN.txt')),aliases,extra)
      }
      const parts=body.lines.map(line=>lookup(line,body.toEnglish))
      return {translations:parts.map(p=>p.value),hits:parts.reduce((n,p)=>n+p.hits,0),
        total:parts.reduce((n,p)=>n+p.total,0)}
    }
    if (action==='save') await commit(body)
    else if (action!=='load') throw Error('不支持的词库操作')
    return load()
  }
}

