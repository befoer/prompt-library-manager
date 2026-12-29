// User regexes only run inside a terminable worker.
function searchWorker(){
  self.onmessage=({data:{pattern,fields}})=>{
    try{
      const re=new RegExp(pattern,'giu')
      const matches=[]
      for(let i=0;i<fields.length;i++){
        const highlights=[]
        for(const text of fields[i]){
          if(!text)continue
          const ranges=[]
          for(const m of text.matchAll(re)){
            ranges.push([m.index,m.index+m[0].length])
            if(ranges.length>=100)break
          }
          if(ranges.length)highlights.push([text,ranges])
        }
        if(highlights.length)matches.push([i,highlights])
      }
      self.postMessage({matches})
    }catch{self.postMessage({error:'正则表达式有误，请检查括号和转义字符'})}
  }
}
function searchRegex(pattern,rows,finish){
  const url=URL.createObjectURL(new Blob(['('+searchWorker.toString()+')()'],{type:'text/javascript'}))
  let worker,timer,closed=false
  function close(){
    closed=true
    clearTimeout(timer)
    worker?.terminate()
    URL.revokeObjectURL(url)
  }
  function done(result){
    if(closed)return
    close()
    finish(result)
  }
  try{
    worker=new Worker(url)
    worker.onmessage=e=>done(e.data)
    worker.onerror=()=>done({error:'当前窗口无法运行正则搜索'})
    timer=setTimeout(()=>done({error:'正则匹配超时，请简化表达式'}),1400)
    worker.postMessage({pattern,fields:rows.map(r=>[r.text,r.zh,r.hint,r.info?.note,...(r.info?.aliases||[])])})
  }catch{queueMicrotask(()=>done({error:'无法启动正则搜索'}))}
  return close
}

function deskTranslations({$,on,node,button,dialog,service,call,announce,getRows,publish}){
  let job,timer
  const list=$('libList')
  function configure(){
    stop()
    const c=service.config
    dialog('翻译设置',[
      ['provider','在线服务',c.provider,Object.entries(providerNames)],
      ...providerFields.map(([id,label,,secret])=>[id,label,c[id],secret?'password':'input'])
    ],data=>{
      service.set(data)
      announce('当前在线服务 · '+service.label)
    },'应用','设置用于 Alt+S 和在线批量翻译，仅在本次插件会话有效。密钥不写入词库。')
    const provider=$('lib-provider'),base=$('lib-base'),token=$('lib-token'),model=$('lib-model')
    const azure=azureLinks(service)
    provider.parentNode.after(azure)
    const note=node('div',null,'deskNote'),result=node('span')
    const test=button('测试连接',async()=>{
      const cfg={provider:provider.value,...Object.fromEntries(providerFields.map(([id])=>[id,$('lib-'+id).value.trim()]))}
      test.disabled=true
      result.textContent='正在测试…'
      try{
        const [value]=await service.request(['blue sky'],cfg)
        result.textContent='连接成功 · '+value.slice(0,90)
      }catch(e){result.textContent=e.message}
      finally{test.disabled=false}
    },'仅发送示例 blue sky')
    note.append(test,result)
    $('libFields').append(note)
    function toggle(){
      azure.hidden=provider.value!=='ms'
      for(const [id,,p] of providerFields)$('lib-'+id).parentNode.hidden=provider.value!==p
      result.textContent='仅向所选服务发送示例 blue sky'
    }
    base.addEventListener('input',()=>{token.value=''})
    provider.addEventListener('change',toggle)
    toggle()
  }
  function stop(message){
    if(!job)return
    const completed=job.count
    job=null
    clearTimeout(timer)
    $('deskProgress').hidden=true
    $('deskScroll').classList.remove('active')
    announce(message||'翻译已停止 · 已处理 '+completed+' 项，已生成的建议仍可核对')
  }
  function start(scroll){
    if(job){stop();return}
    const source=getRows(scroll).filter(r=>r.text)
    if(!source.length){announce('当前没有可翻译的文本词条');return}
    const label=service.label
    dialog(scroll?'滚动翻译':'批量翻译',[
      ['sourceMode','翻译方式','local',[['local','仅查离线词典（不联网）'],['smart','离线优先，未命中再用 '+label],['online','直接用 '+label]]],
      ['range','处理范围','missing',[['missing','仅未译'],['partial','未译及中英混杂的译文'],['all','含已有译文，重新翻译']]]
    ],({sourceMode,range})=>{
      const targets=source.filter(r=>range==='all'||!r.zh||range==='partial'&&/[a-z]{2}/i.test(r.zh))
      if(!targets.length)throw Error('范围内没有待翻译项，请更换处理范围')
      job={scroll,targets:new Set(targets),done:new Set(),sourceMode,count:0,hits:0,busy:false}
      $('deskProgress').hidden=false
      $('deskScroll').classList.toggle('active',scroll)
      timer=setTimeout(run,100)
    },'开始',(scroll?'按当前筛选逐屏翻译，翻页可继续。':'勾选优先，否则使用全部搜索结果。')+
      '共 '+source.length+' 行。选择联网方式会把相应原文发往 '+label+'，可能产生费用。结果仅作建议，点击「核对译文建议」采用。')
  }
  function visible(){
    const bounds=list.getBoundingClientRect()
    const rows=getRows(true)
    return [...list.querySelectorAll('[data-index]')].filter(el=>{
      const rect=el.getBoundingClientRect()
      return rect.bottom>bounds.top&&rect.top<bounds.bottom
    }).map(el=>rows[Number(el.dataset.index)])
  }
  async function run(){
    const active=job
    if(!active||active.busy||!list.isConnected)return
    const valid=()=>active===job
    active.busy=true
    const report=()=>{ $('deskIndicator').textContent=(active.scroll?'滚动翻译':'批量翻译')+' '+active.count+' / '+active.targets.size+' · 命中 '+active.hits }
    const seen=active.done
    try{
      while(valid()){
        report()
        const chunk=[]
        const limit=active.sourceMode==='local'?60:service.config.provider==='ai'?8:1
        for(const r of active.scroll?visible():active.targets){
          if(!active.targets.has(r)||seen.has(r.text)||chunk.includes(r.text))continue
          chunk.push(r.text)
          if(chunk.length>=limit)break
        }
        if(!chunk.length){
          if(!active.scroll||active.count>=active.targets.size)stop('翻译完成 · 命中 '+active.hits+' / '+active.count+' 行，请核对译文建议')
          break
        }
        let values=chunk.map(()=>'')
        if(active.sourceMode!=='online'){
          values=(await call('offline',{lines:chunk})).translations
          if(!valid())return
        }
        const pending=chunk.filter((_,i)=>!values[i])
        if(pending.length&&active.sourceMode!=='local'){
          const result=await service.request(pending,service.config,'简体中文',valid)
          if(!valid())return
          values=values.map((s,i)=>s||result[pending.indexOf(chunk[i])])
        }
        const changes=[]
        for(const text of chunk)seen.add(text)
        for(const row of active.targets){
          const i=chunk.indexOf(row.text)
          if(i<0)continue
          active.count++
          if(values[i]){
            active.hits++
            changes.push([row,values[i]])
          }
        }
        publish(changes)
        report()
        await new Promise(resolve=>setTimeout(resolve,active.sourceMode==='local'?20:250))
      }
    }catch(e){if(valid())stop('翻译中断 · '+(e.publicMessage||'请检查网络或改用离线词典')+' · 已处理 '+active.count+' 行')}
    finally{active.busy=false}
  }
  function schedule(){
    if(!job?.scroll)return
    clearTimeout(timer)
    timer=setTimeout(run,160)
  }
  on(list,'scroll',schedule)
  return {configure,start,stop,schedule}
}

// The sidebar owns these controls. The ComfyUI guest has no launcher HTTP API.
function installDeskControls({$,box,on,button,importFile,download,configure,start,stop}){
  const style=document.createElement('style')
  style.textContent=deskStyles
  box.append(style)
  $('libRule').add(new Option('正则','regex'))
  $('libSeparator').add(new Option('空格分隔','space'))
  const tools=$('libTools')
  tools.options[0].textContent='批量'
  tools.title='批量操作与更多工具'
  const controls=document.createElement('div')
  controls.id='deskTools'
  controls.className='row'
  controls.innerHTML=deskView
  tools.before(controls)
  $('deskBatch').before(tools)
  $('libAdd').textContent='＋ 新增'
  on($('deskImport'),'click',importFile)
  on($('deskExport'),'change',e=>{
    const type=e.target.value
    e.target.value=''
    if(type)download(type==='csv')
  })
  on($('deskSettings'),'click',configure)
  on($('deskBatch'),'click',()=>start(false))
  on($('deskScroll'),'click',()=>start(true))
  on($('deskStop'),'click',()=>stop())
  $('libPages').prepend($('deskProgress'))
  $('libBottom').querySelector('small').textContent='Ctrl+F 搜索　F2 行内编辑　Enter 复制　Shift+Enter 收集'
  const compact=$('deskCompact')
  const order=document.createElement('button')
  order.id='deskOrder'
  order.title='交换中文和原文的左右位置'
  controls.after(order,compact)
  function setOrder(zhFirst){
    box.classList.toggle('zhFirst',zhFirst)
    order.textContent=zhFirst?'中文在左 ⇄':'原文在左 ⇄'
    const labels=box.querySelectorAll('.libLabels > span')
    labels[0].firstChild.nodeValue=zhFirst?'中文':'原文'
    labels[1].firstChild.nodeValue=zhFirst?'原文':'中文'
    for(const src of $('libList').querySelectorAll('.libLeft')){
      const zh=src.parentElement.querySelector('.libZh')
      if(zhFirst)src.before(zh)
      else src.after(zh)
    }
  }
  let chinese=true
  try{chinese=localStorage.getItem('kqt.desk.order')!=='source'}catch{}
  setOrder(chinese)
  on(order,'click',()=>{
    const next=!box.classList.contains('zhFirst')
    setOrder(next)
    try{localStorage.setItem('kqt.desk.order',next?'zh':'source')}catch{}
  })
  function layout(value){
    box.classList.toggle('compact',value)
    compact.setAttribute('aria-pressed',String(value))
    compact.title=value?'切换为左右分栏':'紧凑布局，英文紧邻中文'
  }
  let initial=true
  try{initial=localStorage.getItem('kqt.desk.compact')!=='false'}catch{}
  layout(initial)
  on(compact,'click',()=>{
    layout(!box.classList.contains('compact'))
    try{localStorage.setItem('kqt.desk.compact',String(box.classList.contains('compact')))}catch{}
    $('libList').querySelector('[aria-selected=true]')?.scrollIntoView({block:'nearest'})
  })
}

const deskView='<button id="deskImport">导入</button>'+
  '<select id="deskExport" aria-label="导出"><option value="">导出</option><option value="txt">原文 TXT</option><option value="csv">双语 CSV</option></select>'+
  '<button id="deskBatch" title="翻译勾选项或当前搜索结果">批量翻译</button>'+
  '<button id="deskScroll" title="翻译可见词条，滚动时继续">滚动翻译</button>'+
  '<button id="deskSettings" title="配置在线翻译接口">翻译设置</button>'+
  '<button id="deskCompact" title="紧凑布局"><svg width="15" height="15" viewBox="0 0 16 16" fill="currentColor" aria-hidden="true"><path d="M2 8l5-4v8zM9 2h2v12H9zM13 2h1v12h-1z"/></svg>紧凑</button>'+
  '<div id="deskProgress" class="row" hidden><span id="deskIndicator" role="status"></span><button id="deskStop">停止</button></div>'

const deskStyles=String.raw`#libCommands{row-gap:6px}
#libCommands #deskTools{flex-wrap:wrap;gap:5px}
#libCommands #deskTools :is(button,select){background:var(--bg);border:1px solid var(--line);font-size:12px;line-height:20px;padding:4px 8px}
#libCommands #deskTools select{width:69px}
#libCommands #deskTools #deskExport{width:65px}
#libCommands #deskTools button:enabled:hover{background:var(--hover)}
#libCommands :is(#deskOrder,#deskCompact){display:inline-flex;align-items:center;gap:5px;font-size:12px;border:1px solid var(--line)}
#libCommands #deskCompact[aria-pressed=true],#libCommands #deskTools #deskScroll.active{background:var(--tint);color:var(--accent);border-color:color-mix(in srgb,var(--accent) 45%,var(--line))}
#deskProgress{font-size:12px;color:var(--accent)}
#deskProgress #deskStop{color:var(--ink);border:1px solid var(--line)}
#libList .libRow{position:relative}
#libList .libRow .libLeft>.libText{font-family:Consolas,"Microsoft YaHei UI",monospace}
#libList .deskDot{position:absolute;width:7px;height:7px;border-radius:50%;left:calc(var(--gutter) - 12px);background:#818692}
#libList .deskDot.ok{background:#45bea7}
#libList .deskDot.stale{background:#ebaa52}
#libList .libRow[draggable=true] .deskDot{cursor:grab}
#libList .libRow[draggable=true]:hover .deskDot{border-radius:0;background:radial-gradient(currentColor 1.2px,transparent 1.6px) 0 0/5px 5px;width:10px;height:15px;color:var(--accent)}
#libList .dropBefore{box-shadow:inset 0 2px var(--accent)}
#libList .dropAfter{box-shadow:inset 0 -2px var(--accent)}
#library.compact #libList .libRow:not(.deskEditing){display:flex;padding-block:3px;gap:8px;min-height:32px}
#library.compact .libRow input{flex:none;margin:0 3px 0 0;width:14px;height:14px}
#library.compact .libRow .libLeft{max-width:52%;min-width:0}
#library.compact .libRow .libLeft small{display:none}
#library.compact .libRow .libZh{border-left:1px solid var(--line);padding-left:9px;color:var(--sub);flex:1;min-width:0}
#library.compact.zhFirst .libRow .libZh{border:0;padding:0;flex:0 1 auto;max-width:48%;color:var(--ink)}
#library.compact.zhFirst .libRow .libLeft{border-left:1px solid var(--line);padding-left:9px;flex:1;max-width:none}
#library.compact .libRow>.libMini,#library.compact .libRow>.libStar{padding:1px 6px;width:27px}
#library.compact .libLabels{display:flex;gap:10px;min-height:30px}
#library.compact .libLabels span+span{border-left:1px solid var(--line);padding-left:10px}
#library.compact .deskPath{max-width:16%;overflow:hidden;text-overflow:ellipsis;font-size:11px;color:var(--sub)}
#library:not(.compact) .deskPath{display:none}
#libList .deskEditing{display:grid;grid-template-columns:minmax(90px,1fr) minmax(90px,1fr) auto auto;align-items:center;padding-block:6px}
#libList .deskEditing textarea{width:100%;font-size:14px;padding:6px 8px;min-height:40px;height:62px;resize:vertical}
#libList .deskEditing button{display:block;padding:6px 9px}
#libList .deskEditing .libPrimary{color:var(--field)}
#libList .deskEditing small{grid-column:1/-1;white-space:normal}
#libFields .deskNote{margin-top:14px;color:var(--sub);font-size:12px;overflow-wrap:anywhere}
#libFields .deskNote button{color:var(--accent);background:var(--tint);margin-right:8px}
#libSheet:has(#lib-provider){width:min(96%,550px)}
@container(max-width:990px){#libCommands #deskTools{flex-basis:100%}#libBottom small{display:none}}
@container(max-width:670px){#libList .deskEditing{grid-template-columns:1fr 1fr}#library.compact .deskPath{display:none}#libContent{overflow:auto}#libList{min-height:145px}}`

