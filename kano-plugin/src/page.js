function installTranslator(api,$,on,life,store,service){
  const source=$('source'),result=$('result'),status=$('status')
  const local=document.createElement('button')
  local.textContent='离线查词'
  local.title='本地中英词典 · Ctrl+Shift+Enter'
  $('clear').before(local)
  $('translate').querySelector('header b').textContent='翻译与查词'
  $('go').textContent='在线翻译　Ctrl + Enter'
  $('translate').querySelector('footer small').textContent='仅在线翻译时向 Google 发送原文'
  const languages=bindTranslationControls($,on,()=>run(),resetTranslation)
  let revision=0
  const settings=providerPanel($,on,service,resetTranslation)
  function cancel(){
    revision++
    if($('go').disabled||local.disabled)status.textContent='已取消'
    $('go').disabled=local.disabled=false
  }
  function resetTranslation(){
    cancel()
    result.value=''
    $('copy').disabled=true
    $('copy').textContent='复制译文'
    status.textContent=source.value.length+' / 5000'
  }
  async function run(offline=false){
    const text=source.value.trim()
    if(!text){source.focus();return}
    if(offline?local.disabled:$('go').disabled)return
    if(!offline&&!settings.sync(false))return
    resetTranslation()
    const id=revision,valid=()=>id===revision&&!life.signal.aborted
    const from=$('from').value,to=$('to').value,lang=targetLanguage(text,to)
    const supported=['en','zh-CN'].includes(lang)&&['auto','en','zh-CN'].includes(from)
    try{
      if(!offline){
        $('go').disabled=true
        status.textContent='正在联网翻译…'
        try{
          const value=(await service.request([text],service.config,languages[lang],valid,from))[0]
          if(!valid())return
          result.value=value
          $('copy').disabled=false
          status.textContent=service.label+' · '+languages[lang]
          return
        }catch(e){
          if(!valid())return
          if(e.publicMessage){status.textContent=e.publicMessage;return}
        }
      }
      if(!supported){
        status.textContent=offline?'离线词典仅支持中英互查':'在线翻译失败，请检查网络后重试'
        return
      }
      local.disabled=true
      const label=offline?'离线查词':'联网失败，已改查本地词典'
      status.textContent=label+'…'
      const lines=text.split(/\r?\n/)
      const {translations,hits,total}=await store('offline',{lines,toEnglish:lang==='en'})
      if(!valid())return
      if(hits){
        result.value=translations.map((v,i)=>v||lines[i]).join('\n')
        $('copy').disabled=false
      }
      status.textContent=label+(hits?' · 命中 '+hits+' / '+total+(hits<total?'，未命中保留原文':''):' · 未命中')
    }catch(err){if(valid())status.textContent='查词失败 · '+err.message}
    finally{if(valid())$('go').disabled=local.disabled=false}
  }
  on(local,'click',()=>run(true))
  return {cancel,run,resetTranslation,settings}
}

function createPanel(api,link,store) {
  const host=document.createElement('div')
  const life=new AbortController()
  const ui=host.attachShadow({mode:'open'})
  ui.innerHTML=view
  const $=id=>ui.getElementById(id)
  const on=(el,event,fn,capture=false)=>el.addEventListener(event,fn,{capture,signal:life.signal})
  const css=document.createElement('style')
  css.textContent=`
    :host{position:absolute;inset:0;display:block;isolation:isolate;z-index:0;pointer-events:auto;overflow:hidden;
      --bg:#202125;--field:#18191c;--line:#373940;--accent:#a8cbff;--ink:#f1f3f7;--sub:#abaeb9;--hover:#33363f}
    #library{container-type:inline-size}
    #libBar{padding:15px 19px;gap:9px}
    #libBar b{font-size:17px}
    #libBar .libJump{background:var(--tint);color:var(--accent)}
    #libBar svg{height:23px;width:23px}
    #libSide{width:clamp(198px,16.5vw,280px);padding:10px 12px 18px}
    #libSide .libNav{padding-block:9px;font-size:14px}
    #libSide .libHeading{padding-block:9px}
    #libContent{--gutter:clamp(14px,1.3vw,28px)}
    #libCommands,#libQuery,#libPages,#libActions,#libBasket,.libRow{padding-inline:var(--gutter)}
    #libQuery{padding-top:17px}
    #libCommands{padding-block:7px 12px}
    #libActions{padding-block:12px}
    #libActions #libCopy{min-width:116px}
    #libActions #libCopy:enabled:hover{background:var(--accent);color:var(--field)}
    #libBottom{padding-inline:19px}
    #libTarget{overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
    #word-translate{position:absolute;inset:0;background:#090b10a1;display:grid;place-items:center;z-index:2}
    #word-translate #translate{position:relative;width:540px;max-width:calc(100% - 28px);max-height:calc(100% - 28px)}
    #translate .lang,#translate footer{flex-wrap:wrap}
    #translate header{cursor:default}
    #translate .libJump{color:var(--accent)}
    @container (max-width:840px){#libSide{width:152px;padding-inline:6px}#libBar{gap:4px;padding-inline:10px}#libTarget{display:none}}
    @container (max-width:620px){#libSide{width:115px}#libQuery{flex-wrap:wrap}#libQuery .libInput{flex-basis:100%}#libBottom small{display:none}}
  `
  ui.append(css)
  const translation=$('translate')
  const mask=document.createElement('div')
  mask.id='word-translate'
  mask.hidden=true
  mask.append(translation)
  ui.append(mask)
  $('find').remove()
  const service=deskService(api)
  const translator=installTranslator(api,$,on,life,store,service)
  const source=$('source')
  function dismiss(){
    mask.hidden=translation.hidden=true
    $('library').inert=false
    translator.cancel()
    $('libQ').focus()
  }
  function showTranslate(text){
    library.pauseTranslation()
    translator.settings.load()
    if(text){source.value=text;translator.resetTranslation()}
    $('library').inert=true
    mask.hidden=translation.hidden=false
    source.focus()
    source.select()
  }
  function showLibrary(draft){
    dismiss()
    $('library').hidden=false
    return library.show(null,'',draft)
  }
  const library=mountLibrary({ui,on,$,close:dismiss,showFind:()=>$('libQ').focus(),showTranslate,showLibrary,
    desktop:{link,service,path:libraryRoot,call:store,download:(...args)=>api.ui.downloadTextFile(...args)}
  })
  on(translation.querySelector('.close'),'click',dismiss)
  on(mask,'click',e=>{if(e.target===mask)dismiss()})
  on(ui,'keydown',e=>{
    if(e.isComposing)return
    const key=e.key.toLowerCase()
    if(!mask.hidden){
      if(key==='escape')dismiss()
      else if(e.ctrlKey&&key==='enter')translator.run(e.shiftKey)
      else if(e.altKey&&key==='w')showLibrary()
      else return
    }else if(e.target.closest('#workflowPanel')&&!(e.ctrlKey&&key==='f')&&!(e.altKey&&key==='s')){
      return
    }else if(e.altKey&&key==='s'&&$('libForm').hidden&&!ui.querySelector('.deskEditing')){
      const el=ui.activeElement
      const selected=typeof el?.selectionStart==='number'?el.value.slice(el.selectionStart,el.selectionEnd):''
      showTranslate(selected)
    }else {
      library.keydown(e)
      return
    }
    e.preventDefault()
    e.stopPropagation()
  },true)
  on(ui,'keydown',e=>e.stopPropagation())
  const matchTheme=()=>host.toggleAttribute('light',document.documentElement.classList.contains('light')||
      getComputedStyle(document.documentElement).colorScheme==='light')
  const themeObserver=new MutationObserver(matchTheme)
  themeObserver.observe(document.documentElement,{attributes:true,attributeFilter:['class','style']})
  return {
    library,
    attach(parent) {
      if(!parent||host.parentElement===parent)return
      parent.append(host)
      matchTheme()
      if(mask.hidden)showLibrary()
      else source.focus()
    },
    detach(){library.suspend();host.remove()},
    destroy(){
      themeObserver.disconnect()
      life.abort()
      library.dispose()
      host.remove()
    }
  }
}

