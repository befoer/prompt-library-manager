function targetLanguage(text, target) {
  if (target !== 'smart') return target
  const han = (text.match(/\p{Script=Han}/gu)||[]).length
  const latin = (text.match(/[a-z]/gi)||[]).length
  return !/[\u3040-\u30ff]/.test(text) && han > 0 && han*3 >= latin ? 'en' : 'zh-CN'
}

function splitText(text) {
  const parts = []
  let chunk = ''
  for (const ch of text) {
    if (chunk.length >= 380 && (chunk.length >= 460 || /[\s。！？；.?!]/.test(ch))) {
      parts.push(chunk)
      chunk = ''
    }
    chunk += ch
  }
  if (chunk) parts.push(chunk)
  return parts
}

async function translate(http,text,source,target,valid) {
  const language = targetLanguage(text, target)
  if (source === language) return text
  const results = []
  for (const part of splitText(text)) {
    if (!valid()) return ''
    const args = new URLSearchParams({client:'gtx',sl:source,tl:language,dt:'t',q:part})
    let timer
    try {
      const data = await Promise.race([
        http.getJson('https://translate.googleapis.com/translate_a/single?'+args),
        new Promise((_,reject)=>{timer=setTimeout(()=>reject(new Error('timeout')),15000)})
      ])
      const result = data?.[0]?.map(item=>item?.[0]||'').join('')
      if (!result) throw Error('empty')
      results.push(result)
    } finally { clearTimeout(timer) }
  }
  return results.join('')
}

const view = `
<style>
:host{all:initial;position:fixed;inset:0;display:block;z-index:2147483600;pointer-events:none;--bg:#25262a;--field:#191a1e;--ink:#f3f4f6;--sub:#a9abb4;--line:#414249;--accent:#9bc3ff;--hover:#383a41;color-scheme:dark;font:14px/1.5 "Segoe UI","Microsoft YaHei UI",sans-serif;color:var(--ink)}
:host([light]){--bg:#fff;--field:#f5f6f8;--ink:#15171c;--sub:#666b77;--line:#daddE5;--accent:#235db2;--hover:#e9ecf0;color-scheme:light}
*,*:before,*:after{box-sizing:border-box}
[hidden]{display:none!important}
section{pointer-events:auto;position:absolute;background:var(--bg);color:var(--ink);border:1px solid var(--line);border-radius:13px;box-shadow:0 10px 46px #0004,0 2px 5px #0002;max-width:calc(100vw - 20px)}
button,input,textarea,select{font:inherit;color:inherit;border:0;background:none;outline:none;border-radius:7px}
button,select{cursor:pointer;padding:5px 9px;white-space:nowrap}
button:hover:enabled,select:hover{background:var(--hover)}
button:focus-visible,select:focus-visible,textarea:focus{outline:2px solid var(--accent);outline-offset:-2px}
button:disabled{opacity:.45;cursor:default}
button.picked{background:var(--hover);color:var(--accent)}
button.icon{width:30px;height:30px;font:20px/18px "Segoe UI";padding:2px}
.row,header,footer{display:flex;align-items:center;gap:5px}
.grow{flex:1;min-width:0}
small,output{color:var(--sub);font-size:12px;white-space:nowrap}
#find{width:490px;padding:7px}
#find input{padding:4px 7px;font-size:14px;min-width:55px}
#find output{padding:0 7px;border-right:1px solid var(--line);font-variant-numeric:tabular-nums}
#find button:not(.icon){font-size:12px;padding:4px 6px}
#preview{margin:6px 5px 1px;color:var(--sub);font-size:12px;overflow:hidden;white-space:nowrap;text-overflow:ellipsis}
#translate{width:476px;padding:14px;overflow:auto;max-height:calc(100vh - 30px)}
header{cursor:move;user-select:none;margin:-4px -3px 9px 2px}
header b{font-size:15px;font-weight:600}
.lang{margin-bottom:7px}
select{background:var(--field);font-size:13px;max-width:33%}
option{background:var(--bg)}
textarea{display:block;width:100%;resize:vertical;min-height:68px;height:clamp(80px,16vh,170px);background:var(--field);border:1px solid var(--line);padding:10px 12px;font-size:15px;line-height:1.6}
#result{color:var(--ink)}
.status{min-height:39px;font-size:12px;color:var(--sub)}
.status button{color:var(--accent);font-size:13px}
footer{margin-top:13px}
footer small{white-space:normal}
#go{color:#12243b;background:#a5caff;font-weight:600;padding:7px 16px}
#go:hover{background:#bedaff}
</style>
<section id="find" role="search" aria-label="页内查找" hidden>
  <div class="row">
    <button id="page" class="picked" title="查找网页文字">页面</button>
    <button id="graph" title="查找当前画布的节点名、编号和文本">节点</button>
    <input id="query" class="grow" type="text" placeholder="查找文字" aria-label="查找文字" autocomplete="off" spellcheck="false">
    <output id="count" aria-live="polite"></output>
    <button id="prev" class="icon" title="上一个 (Shift+Enter)" aria-label="上一个">↑</button>
    <button id="next" class="icon" title="下一个 (Enter)" aria-label="下一个">↓</button>
    <button class="icon close" title="关闭 (Esc)" aria-label="关闭查找">×</button>
  </div>
  <div id="preview" hidden></div>
</section>
<section id="translate" role="dialog" aria-label="在线翻译" hidden>
  <header><b class="grow">在线翻译</b><small>Alt + S</small><button class="icon close" aria-label="关闭翻译" title="关闭 (Esc)">×</button></header>
  <div class="row lang">
    <select id="from" aria-label="原文语言"><option value="auto">自动检测</option></select>
    <button id="swap" title="交换语言和文本" aria-label="交换语言和文本">⇄</button>
    <select id="to" aria-label="译文语言"><option value="smart">中英互译</option></select>
    <span class="grow"></span><button id="clear">清空</button>
  </div>
  <textarea id="source" aria-label="原文" placeholder="输入文字，或选中文字后按 Alt + S" maxlength="5000" spellcheck="false"></textarea>
  <div class="row status"><span id="status" class="grow" role="status">译文</span><button id="copy" disabled>复制译文</button></div>
  <textarea id="result" readonly aria-label="译文" placeholder="翻译结果" spellcheck="false"></textarea>
  <footer><small class="grow">提交时仅将原文发送给 Google 翻译</small><button id="go">翻译　Ctrl + Enter</button></footer>
</section>
`;


