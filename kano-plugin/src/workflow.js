let bridgeFile=''
function wordTools(link,store,getLibrary){
  const tools=[]
  const string={type:'string'},book={...string,description:'Exact TXT library name, without .txt'}
  const node_id={type:'string'},widget=string,canvas_id=string
  let saving=false
  function tool(name,description,properties,required,fn,mutating=false){
    const def={name:'wordlib_'+name,description,pluginId:'prompt-library',mutating,
      inputSchema:{type:'object',properties,required,additionalProperties:false}}
    tools.push([def,args=>{
      if(Object.keys(args).some(k=>!Object.hasOwn(properties,k))||required.some(k=>args[k]==null))throw Error('请检查词库工具参数')
      return fn(args)
    }])
  }
  const limited=(n,fallback,max=50)=>Math.max(1,Math.min(max,Number.isInteger(n)?n:fallback))
  const norm=s=>String(s).trim().replace(/[_\s]+/g,' ').toLowerCase()
  tool('search','Search saved prompt books by source, Chinese or pinyin. Empty query lists books and sample entries.',
    {book,query:string,limit:{type:'integer'},offset:{type:'integer'}},[],async a=>{
      const db=await store('load')
      const tokens=norm(a.query||'').split(' ')
      const py=db.pinyin.split(' ')
      const extras=new Map(Object.entries(db.extra).map(([k,v])=>[norm(k),v]))
      const results=[],offset=Math.max(0,Number.isInteger(a.offset)?a.offset:0)
      let count=0
      for(const b of db.books){
        if(a.book&&b.name!==a.book)continue
        for(const [text,zh,info] of b.rows){
          const suggestion=extras.get(norm(text))||''
          const sounds=[...zh+suggestion].map(c=>py[c.codePointAt(0)-0x4e00]).filter(Boolean)
          const key=norm([text,zh,suggestion,b.folder,b.name,info?.note,...(info?.aliases||[]),sounds.join(''),sounds.map(s=>s[0]).join('')].join(' '))
          if(tokens.every(s=>key.includes(s))&&count++>=offset&&results.length<limited(a.limit,12))results.push({book:b.name,text,zh,suggestion})
        }
      }
      return {books:db.books.map(b=>({name:b.name,folder:b.folder,count:b.rows.length})),count,results}
    })
  tool('random','Sample unique whole entries from the specified saved books, preserving commas within each entry.',
    {books:{type:'array',items:string},per_book:{type:'integer'}},['books'],async a=>{
      if(!Array.isArray(a.books)||!a.books.length||a.books.length>20)throw Error('请选择 1 至 20 个词库')
      const db=await store('load'),items=[]
      for(const name of new Set(a.books)){
        const b=db.books.find(b=>b.name===name)
        if(!b)throw Error('找不到指定词库')
        const pool=[...new Map(b.rows.filter(row=>row[0])).entries()]
        for(let i=0;i<limited(a.per_book,1,10)&&pool.length;i++){
          const [text,zh]=pool.splice(Math.floor(Math.random()*pool.length),1)[0]
          items.push({book:name,text,zh})
        }
      }
      return {items,prompt:items.map(r=>r.text).join(', ')}
    })
  tool('translate','Offline batch dictionary lookup (English to Chinese, or reverse). No network request and no writes.',
    {lines:{type:'array',items:string},to_english:{type:'boolean'}},['lines'],async a=>{
      if(!Array.isArray(a.lines)||a.lines.length>200||!a.lines.every(s=>typeof s==='string'&&s.length<10000))throw Error('一次最多 200 行')
      await store('load')
      return store('offline',{lines:a.lines,toEnglish:a.to_english===true})
    })
  tool('add','Preview appending entries to one saved book. Set apply=true only when requested. Skips exact duplicates. Backs up before writing.',
    {book,entries:{type:'array',items:{type:'object',properties:{text:string,zh:string},required:['text']}},apply:{type:'boolean'}},['book','entries'],async a=>{
      if(!Array.isArray(a.entries)||a.entries.length<1||a.entries.length>200)throw Error('一次可添加 1 至 200 条')
      if(saving)throw Error('请等待上次词库保存完成')
      saving=true
      try{
        const db=await store('load'),b=db.books.find(b=>b.name===a.book)
        if(!b)throw Error('请指定现有词库')
        const seen=new Set(b.rows.map(row=>row[0])),added=[]
        for(const item of a.entries){
          if(typeof item?.text!=='string'||typeof (item.zh??'')!=='string'||/[\r\n\0]/.test(item.text)||!item.text.trim())throw Error('请输入有效的单行原文')
          const text=item.text.trim()
          if(!seen.has(text)){seen.add(text);added.push([text,(item.zh||'').trim()])}
        }
        const applied=a.apply===true&&added.length>0
        if(applied){
          if(getLibrary()?.blocked())throw Error('词库界面正在编辑，请先完成编辑，等待自动保存')
          b.rows.push(...added)
          await store('save',{books:[b]})
          await getLibrary()?.afterExternalSave()
        }
        return {book:a.book,applied,added:added.length,skipped:a.entries.length-added.length}
      }finally{saving=false}
    },true)
  tool('nodes','List prompt fields on an authorized canvas. Only prompt nodes, no LoRA controls.',{canvas_id},[],a=>link.scan(a.canvas_id))
  tool('extract','Read one prompt widget. Returns original text, candidate tags, and a short-lived edit snapshot.',
    {canvas_id,node_id,widget},['node_id','widget'],async a=>{
      const scope=await link.scan(a.canvas_id)
      const item=scope.nodes.find(n=>n.node_id===String(a.node_id)&&n.widget===a.widget)
      if(!item)throw Error('找不到此提示词字段')
      const r=await link.read(scope,item)
      return {...r,items:splitPrompt(r.text)}
    })
  tool('send','Send to the single node just read by wordlib_extract. Default append. Replace only on explicit request. Does not run generation.',
    {snapshot:string,text:string,mode:{enum:['append','replace'],type:'string'}},['snapshot','text'],a=>link.send(a.snapshot,a.text,a.mode),true)
  return tools
}

function checkPrompt(text){
  const normalized=splitPrompt(text,false).map(s=>s.toLowerCase().replace(/[_\s]+/g,' '))
  const terms=new Set(normalized)
  const messages=[]
  const repeats=normalized.length-terms.size
  if(repeats)messages.push('重复标签 '+repeats+' 项')
  for(const [a,b] of [['day','night'],['indoors','outdoors'],['open eyes','closed eyes'],['open mouth','closed mouth'],['standing','sitting']]){
    if(terms.has(a)&&terms.has(b))messages.push('可能冲突 '+a+' / '+b)
  }
  const weights=[...text.matchAll(/:\s*([+-]?(?:\d+(?:\.\d*)?|\.\d+))\s*\)/g)].map(m=>Number(m[1]))
  if(weights.length)messages.push('显式权重 '+weights.length+' 处，范围 '+Math.min(...weights)+' – '+Math.max(...weights))
  return messages.join(' · ')
}

function installWorkflow({$,box,on,link,dialog,content,basketText,book,options,addRows}){
  const css=document.createElement('style')
  css.textContent=workflowCss
  box.append(css)
  const toggle=document.createElement('button')
  toggle.id='workflowToggle'
  toggle.className='libJump'
  toggle.textContent='工作流'
  toggle.setAttribute('aria-controls','workflowPanel')
  toggle.setAttribute('aria-expanded','false')
  $('libBar').querySelector('.grow').after(toggle)
  const side=document.createElement('aside')
  side.id='workflowPanel'
  side.hidden=true
  side.setAttribute('aria-label','工作流联动')
  side.innerHTML=workflowView
  $('libWork').append(side)
  const select=$('wfNode'),original=$('wfPrompt'),status=$('wfStatus'),origin=$('wfSource')
  let scope,record,pending=false,version=0,inactive=false
  const note=(message,bad=false)=>{status.textContent=message;status.classList.toggle('bad',bad)}
  if(link.choosePairing){
    const choose=document.createElement('button')
    choose.textContent='选择配对文件'
    on(choose,'click',async()=>{
      if(pending)return
      try{if(await link.choosePairing())scan()}
      catch(error){note(error.message,true)}
    })
    side.append(choose)
  }
  function controls(){
    select.disabled=pending||!scope?.nodes.length
    $('wfRefresh').disabled=pending
    for(const id of ['wfRead','wfAdd','wfReplace','wfExtract'])$(id).disabled=pending||!record
    $('wfExtract').disabled||=!record?.text.trim()
    $('wfGenerate').disabled=pending||!record
    original.value=record?.text||''
    $('wfChecks').textContent=checkPrompt(original.value)
    $('wfChecks').hidden=!$('wfChecks').textContent
  }
  function attempt(task){
    if(pending||inactive)return
    pending=true;controls()
    const id=++version
    return Promise.resolve().then(task).catch(e=>{
      if(id===version){record=null;note(e.message,true)}
    }).finally(()=>{if(id===version){pending=false;controls()}})
  }
  function display(value,message){
    record=value
    note(message||('已读取 #'+value.node_id+' · '+value.text.length+' 字符'))
    controls()
  }
  const selectedItem=()=>scope?.nodes[select.selectedIndex]
  async function read(){
    const current=version,item=selectedItem()
    note('正在读取所选字段…')
    const result=await link.read(scope,item)
    if(current===version)display(result)
  }
  function scan(){
    const prev=selectedItem()
    return attempt(async()=>{
      const current=version
      scope=null;record=null;select.replaceChildren()
      note('正在连接本机画布…')
      $('wfName').textContent='ComfyUI'
      const data=await link.scan()
      if(current!==version)return
      scope=data
      $('wfName').textContent=data.workflow||'当前工作流'
      if(!data.nodes.length){note('此画布未找到可编辑的提示词节点');return}
      for(const n of data.nodes)select.add(new Option('#'+n.node_id+' · '+n.title+' / '+n.widget))
      const index=prev?data.nodes.findIndex(n=>n.node_id===prev.node_id&&n.widget===prev.widget):0
      select.selectedIndex=Math.max(0,index)
      await read()
    })
  }
  function togglePanel(open){
    if(pending)return
    side.hidden=!open
    toggle.setAttribute('aria-expanded',String(open))
    if(open)scan()
  }
  function transfer(mode){
    if(!record||pending)return
    const text=origin.value==='basket'?basketText():content()
    if(!text.trim()){note(origin.value==='basket'?'收集篮为空，请先收集词条':'请先选择词条',true);return}
    const prev=record,replace=mode==='replace'
    const next=joinPrompt(prev.text,text,replace)
    dialog((replace?'替换':'追加至')+' #'+prev.node_id+' · '+prev.widget,[
      ['preview','写入后的提示词',next,'area']
    ],async()=>{
      if(inactive||disposedPanel()||prev!==record)throw Error('请重新打开并读取工作流')
      const value=await link.send(prev.snapshot,text,mode)
      display(value,'已写入并回读 #'+value.node_id+' · 可在画布 Ctrl+Z 撤销')
    },replace?'确认替换':'确认追加','只修改「'+prev.workflow+'」中这一个字段，不会自动出图。'+checkPrompt(next))
    $('lib-preview').readOnly=true
  }
  function disposedPanel(){return !side.isConnected}
  function extract(){
    if(!record?.text)return
    const choices=options()
    if(!choices.length){note('请先新建文本词库',true);return}
    dialog('提取 #'+record.node_id+' 到词库',[
      ['targetBook','添加到',book()||choices[0][0],choices],
      ['extracted','每行一条，可先修改或删除',record.text,'area']
    ],data=>addRows(data.targetBook,data.extracted.split(/\r?\n/).map(s=>s.trim()).filter(Boolean)),
    '加入词库','默认保留行内逗号。也可按标签拆分，括号内的逗号和权重会保留。应用后自动保存。')
    const input=$('lib-extracted'),split=document.createElement('button')
    split.type='button'
    split.textContent='按标签拆分'
    split.className='libJump'
    split.onclick=()=>{input.value=splitPrompt(input.value).join('\n')}
    $('libFields').append(split)
  }
  on(toggle,'click',()=>togglePanel(side.hidden))
  on($('wfClose'),'click',()=>togglePanel(false))
  on($('wfRefresh'),'click',scan)
  on(select,'change',()=>attempt(read))
  on($('wfRead'),'click',()=>attempt(read))
  on($('wfExtract'),'click',extract)
  on($('wfAdd'),'click',()=>transfer('append'))
  on($('wfReplace'),'click',()=>transfer('replace'))
  on($('wfGenerate'),'click',()=>{
    const prev=record
    if(!prev)return
    dialog('提交当前工作流',[],async()=>{
      if(inactive||prev!==record)throw Error('请重新读取画布')
      await link.generate(prev.snapshot)
      note('已提交 1 次生成任务，请到 ComfyUI 查看队列')
    },'提交一次','运行「'+prev.workflow+'」当前整个工作流，使用画布现有设置。未发送的词条不会自动写入。')
  })
  controls()
  return {
    suspend(){version++;pending=false;inactive=true},
    resume(){inactive=false;if(!side.hidden&&$('libForm').hidden)scan()}
  }
}

const workflowView='<div class="row"><b class="grow">工作流联动</b><button id="wfRefresh">刷新</button><button id="wfClose" aria-label="收起工作流">×</button></div>'+
  '<div id="wfName">ComfyUI</div><label for="wfNode">提示词节点</label><select id="wfNode"></select>'+
  '<div class="row"><label class="grow" for="wfPrompt">画布原文</label><button id="wfRead">重新读取</button></div>'+
  '<textarea id="wfPrompt" readonly placeholder="打开工作流后点击刷新"></textarea>'+
  '<div id="wfChecks" hidden></div><button id="wfExtract">提取到词库</button><hr><label for="wfSource">发送内容</label>'+
  '<select id="wfSource"><option value="selection">当前行或勾选的词条</option><option value="basket">收集篮全部内容</option></select>'+
  '<div class="row"><button class="grow libPrimary" id="wfAdd">追加到节点</button><button class="grow" id="wfReplace">替换此字段</button></div>'+
  '<div id="wfStatus" role="status"></div><button id="wfGenerate">运行当前工作流…</button>'

const workflowCss=`
#library:not(.compact) :is(.libLabels,#libList .libRow:not(.deskEditing)){
  grid-template-columns:21px minmax(54px,var(--wordLeft)) minmax(54px,var(--wordRight)) 28px 28px}
.libLabels>span:first-of-type{position:relative;overflow:visible}
#wordDivider{position:absolute;top:-5px;bottom:-5px;right:-12px;width:15px;cursor:col-resize;touch-action:none;z-index:1}
#wordDivider:after{content:"";position:absolute;top:10%;bottom:10%;left:6px;width:3px;background:var(--sub);border-radius:3px}
#wordDivider:hover:after,#wordDivider:focus-visible:after,.wordDragging #wordDivider:after{background:var(--accent)}
#library.compact #wordDivider{display:none}
#library.wordDragging,#library.wordDragging *{user-select:none;cursor:col-resize}
#workflowPanel{display:flex;flex-direction:column;width:clamp(300px,23vw,420px);flex:none;padding:14px;gap:9px;overflow:auto;background:var(--bg);border-left:1px solid var(--line);scrollbar-width:thin}
#workflowPanel>*{flex-shrink:0}
#workflowPanel #wfChecks{font-size:12px;color:var(--sub);overflow-wrap:anywhere}
#library #libContent .libRow{padding-inline:var(--gutter)}
#library:not(.compact) #libContent .libLabels{padding-right:calc(var(--gutter) + var(--scrollbar,0px))}
#workflowPanel b{font-size:15px}
#workflowPanel label,#wfStatus{font-size:12px;color:var(--sub)}
#workflowPanel #wfName{overflow-wrap:anywhere;color:var(--accent);margin-bottom:4px}
#workflowPanel #wfPrompt{flex:1;min-height:116px;resize:none;font-size:13px;line-height:1.55;white-space:pre-wrap}
#workflowPanel :is(select,button){background:var(--field);border:1px solid var(--line)}
#workflowPanel select{width:100%;text-overflow:ellipsis}
#workflowPanel #wfAdd{background:var(--accent);color:var(--field)}
#workflowPanel button:enabled:hover{border-color:var(--accent)}
#workflowPanel hr{width:100%;border:0;border-top:1px solid var(--line)}
#workflowPanel #wfStatus{overflow-wrap:anywhere;min-height:36px;color:var(--accent)}
#workflowPanel #wfStatus.bad{color:#ee9479}
#workflowToggle[aria-expanded=true]{box-shadow:inset 0 0 0 1px var(--accent)}
#libFields :is(#lib-preview,#lib-extracted){height:230px}
#libContent{container-type:inline-size}
@container (max-width:760px){#libQuery{flex-wrap:wrap}#libCommands #deskTools{flex-basis:100%}#libTarget{display:none}}
@container (max-width:520px){#library:not(.compact) :is(.libLabels,#libList .libRow:not(.deskEditing)){grid-template-columns:18px minmax(45px,var(--wordLeft)) minmax(45px,var(--wordRight))}#libList .libRow:not(.deskEditing)>button,.libLabels small{display:none}}
@container (max-width:1040px){#workflowPanel{position:absolute;top:60px;bottom:0;right:0;z-index:2;box-shadow:-10px 6px 25px #0004;max-width:95%}}
`

function installColumnDivider({$,box,on}){
  const heading=box.querySelector('.libLabels'),left=heading.querySelector('span')
  const bar=document.createElement('span')
  bar.id='wordDivider'
  bar.tabIndex=0
  bar.setAttribute('role','separator')
  bar.setAttribute('aria-label','调整中文显示距离')
  bar.setAttribute('aria-orientation','vertical')
  bar.setAttribute('aria-valuemin','12')
  bar.setAttribute('aria-valuemax','88')
  bar.title='左右拖动调整列宽 · 双击恢复默认'
  left.append(bar)
  const list=$('libList')
  const size=new ResizeObserver(()=>box.style.setProperty('--scrollbar',Math.max(0,list.offsetWidth-list.clientWidth)+'px'))
  size.observe(list)
  let percent=45
  function apply(value,persist=false){
    percent=Math.min(88,Math.max(12,Math.round(value)))
    box.style.setProperty('--wordLeft',percent+'fr')
    box.style.setProperty('--wordRight',(100-percent)+'fr')
    bar.setAttribute('aria-valuenow',String(percent))
    if(persist)try{localStorage.setItem('kqt.wordDivider',String(percent))}catch{}
  }
  try{apply(Number(localStorage.getItem('kqt.wordDivider'))||45)}catch{apply(45)}
  let drag
  on(bar,'pointerdown',e=>{
    if(e.button!==0)return
    e.preventDefault()
    bar.setPointerCapture(e.pointerId)
    const a=left.getBoundingClientRect(),b=left.nextElementSibling.getBoundingClientRect()
    drag={id:e.pointerId,x:e.clientX,p:percent,width:a.width+b.width}
    box.classList.add('wordDragging')
  })
  on(bar,'pointermove',e=>{
    if(e.pointerId===drag?.id)apply(drag.p+(e.clientX-drag.x)*100/drag.width)
  })
  on(bar,'lostpointercapture',()=>{drag=null;box.classList.remove('wordDragging');apply(percent,true)})
  on(bar,'dblclick',()=>apply(45,true))
  on(bar,'keydown',e=>{
    if(['ArrowLeft','ArrowRight'].includes(e.key)){
      e.preventDefault()
      apply(percent+(e.key==='ArrowLeft'?-2:2),true)
    }
  })
  return ()=>size.disconnect()
}

function splitPrompt(text,dedup=true){
  const items=[],stack=[]
  const pairs={'(':')','[':']','{':'}','<':'>'}
  let part='',escaped=false
  for(const ch of text){
    if(!escaped){
      if(pairs[ch])stack.push(pairs[ch])
      else if(stack.at(-1)===ch)stack.pop()
      if(ch==='\n'||(!stack.length&&'，,'.includes(ch))){
        if(part.trim())items.push(part.trim())
        part='';stack.length=0;continue
      }
    }
    part+=ch
    escaped=ch==='\\'&&!escaped
  }
  if(part.trim())items.push(part.trim())
  return dedup?[...new Set(items)]:items
}

function joinPrompt(before,addition,replace){
  if(!addition.trim())throw Error('请先选择词条或添加到收集篮')
  if(replace||!before.trim())return addition.trim()
  return before+(/[\r\n]\s*$/.test(before)?'':/[,，]\s*$/.test(before)?(/\s$/.test(before)?'':' '):', ')+addition.trim()
}

function connectWordBridge(api,store,getLibrary){
  let service,registrations=[],disposed=false,writing=false
  const snapshots=new Map()
  const state=()=>{
    if(disposed||!service)throw Error('Agent Bridge 未连接，请检查 Kano 插件')
    if(api.meta.isRemoteServer())throw Error('请切换至本机工作区')
    const status=service.getStatus()
    if(!status.bridgeConnected||status.paused)throw Error(status.paused?'Agent Bridge 已暂停':'请连接 Agent Bridge')
    return status
  }
  // The service supplies the port. Read the existing pairing only for loopback
  // calls. Never expose credentials in the panel, tool responses or diagnostics.
  async function call(tool,args={}){
    const {port}=state()
    if(!bridgeFile)throw Error('请先选择 Agent Bridge 配对文件')
    let cfg
    try{cfg=JSON.parse((await api.fs.readFile(bridgeFile)).replace(/^\uFEFF/,''))}
    catch{throw Error('未找到本机 Agent Bridge 配对信息')}
    if(!Number.isInteger(port)||port!==cfg.port||!cfg.masterToken)throw Error('桥接配对已变化，请检查连接')
    let reply
    try{
      const r=await api.http.postJson('http://127.0.0.1:'+port+'/api/v1/tools/'+tool,args,
        {headers:{Authorization:'Bearer '+cfg.masterToken,'X-Agent-Client':'kano-word-library'},no_redirect:true,timeout:20})
      reply=JSON.parse(r.body)
    }catch{throw Error('无法访问本机画布，请检查 Agent Bridge 连接')}
    if(!reply.ok)throw Error('画布调用失败 · '+(reply.error?.code||'请重新读取'))
    return reply.result
  }
  const accept=(node,name)=>{
    if(/password|secret|token|adaptor|api.?key/i.test(node.type)||/lora/i.test(node.type)&&!/^weilinprompt/i.test(node.type))return false
    if(!/^(?:text(?:_[gl])?|prompt|positive|negative|positive_prompt|negative_prompt|prompt_text)$/i.test(name))return false
    return /cliptext|prompt|textencode|textinput|multiline|primitive(?:string|text)|^string$/i.test(node.type)
  }
  async function target(id){
    const status=await call('canvas_status',id?{canvas_id:id}:{})
    const list=(status.canvases||[]).filter(c=>c.authorized!==false)
    const active=list.filter(c=>c.isActiveTab)
    const selected=id?list.find(c=>c.canvasId===id):list.length===1?list[0]:active.length===1?active[0]:null
    if(!selected)throw Error(list.length?'请选择明确的画布，或在桥接中仅授权一个画布':'未发现授权画布，请打开 ComfyUI 工作流')
    return {canvas_id:selected.canvasId,workflow:status.active?.workflowName||selected.workflowName||'',path:selected.workflowPath||'',targetId:selected.targetId}
  }
  async function scan(canvas_id){
    const scope=await target(canvas_id),nodes=[]
    let offset=0
    for(;;){
      const data=await call('canvas_outline',{canvas_id:scope.canvas_id,limit:100,offset})
      if(data.workflowName!==scope.workflow)throw Error('工作流已切换，请刷新')
      for(const node of data.nodes){
        for(const w of node.widgetSummary||[])if(typeof w.value==='string'&&accept(node,w.name)){
          nodes.push({node_id:String(node.id),type:node.type,title:node.title,widget:w.name})
        }
      }
      if(!data.hasMore||!data.nodes.length)break
      offset+=data.nodes.length
    }
    return {...scope,nodes}
  }
  async function inspect(scope,item){
    const data=await call('canvas_inspect_node',{canvas_id:scope.canvas_id,node_ids:[String(item.node_id)]})
    const n=data.nodes?.[0],w=n?.widgets.find(w=>w.name===item.widget)
    if(data.workflowName!==scope.workflow||!n||String(n.id)!==String(item.node_id)||n.type!==item.type||
      !accept(n,item.widget)||!w||typeof w.value!=='string'||w.hidden||w.type==='converted-widget')
      throw Error('工作流或节点已变化，请刷新后重选')
    return {canvas_id:scope.canvas_id,workflow:scope.workflow,path:scope.path,targetId:scope.targetId,...item,title:n.title,text:w.value}
  }
  async function read(scope,item){
    const data=await inspect(scope,item)
    const snapshot=crypto.randomUUID()
    if(snapshots.size>=24)snapshots.delete(snapshots.keys().next().value)
    snapshots.set(snapshot,{data,created:Date.now()})
    return {...data,snapshot}
  }
  async function send(snapshot,text,mode='append'){
    if(writing)throw Error('已有写入正在进行')
    const record=snapshots.get(snapshot)
    if(!record||Date.now()-record.created>900000)throw Error('请先重新读取节点')
    if(typeof text!=='string'||text.length>64000||!['append','replace'].includes(mode))throw Error('请提供一个节点的有效提示词及写入方式')
    writing=true
    try{
      const prev=record.data
      const value=joinPrompt(prev.text,text,mode==='replace')
      const now=await target(prev.canvas_id)
      if(now.workflow!==prev.workflow||now.path!==prev.path||now.targetId!==prev.targetId)throw Error('工作流已变化，请重新读取')
      const live=await inspect(now,prev)
      if(live.text!==prev.text||live.title!==prev.title)throw Error('节点内容已变化，未写入。请重新读取')
      if(value===live.text)throw Error('提示词没有变化')
      snapshots.delete(snapshot)
      await call('canvas_set_widgets',{canvas_id:prev.canvas_id,updates:[{node_id:prev.node_id,widget:prev.widget,value}]})
      const result=await read(now,prev)
      if(result.text!==value)throw Error('写入后回读不一致，请检查画布，不要重复追加')
      return result
    }finally{writing=false}
  }
  async function generate(snapshot){
    const record=snapshots.get(snapshot)
    if(!record||Date.now()-record.created>900000)throw Error('请先重新读取节点')
    const prev=record.data,now=await target(prev.canvas_id)
    if(now.workflow!==prev.workflow||now.path!==prev.path||now.targetId!==prev.targetId||(await inspect(now,prev)).text!==prev.text)throw Error('当前工作流或提示词已变化，请重新读取')
    await call('canvas_run',{canvas_id:prev.canvas_id,batch_count:1,wait:false})
  }
  const bridge={state,scan,read,send,generate}
  function release(){
    for(const r of registrations.splice(0))try{r.dispose()}catch{}
    snapshots.clear()
    service=null
  }
  const watch=api.services?.watch?.({id:'kano:agent-bridge'},providers=>{
    release()
    if(!providers.length||disposed)return
    service=providers[0]
    for(const [def,handler] of wordTools(bridge,store,getLibrary)){
      registrations.push(service.registerTool(def,async args=>{
        state()
        return handler(args||{})
      }))
    }
  })
  return {...bridge,dispose(){disposed=true;watch?.dispose?.();release()}}
}

