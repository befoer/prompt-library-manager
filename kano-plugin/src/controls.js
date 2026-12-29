function bindTranslationControls($,on,run,resetTranslation){
    const source=$('source'),result=$('result')
    function focus(el){el.focus();el.select()}
    const languages={'zh-CN':'简体中文','zh-TW':'繁體中文',en:'英语',ja:'日语',ko:'韩语',fr:'法语',de:'德语',es:'西班牙语',ru:'俄语'}
    for (const id of ['from','to']) for(const [val,name] of Object.entries(languages)) $(id).add(new Option(name,val))

    on(source,'input',resetTranslation)
    on($('to'),'change',resetTranslation)
    on($('from'),'change',resetTranslation)
    on($('go'),'click',run)
    on($('swap'),'click',()=>{
      const from=$('from'),to=$('to')
      const before=from.value, after=targetLanguage(source.value,to.value)
      from.value=after
      to.value=before==='auto'?(after==='en'?'zh-CN':'en'):before
      if(result.value)source.value=result.value
      resetTranslation()
      source.focus()
    })
    on($('clear'),'click',()=>{source.value='';resetTranslation();source.focus()})
    on($('copy'),'click',async()=>{
      try{
        await navigator.clipboard.writeText(result.value)
        $('copy').textContent='已复制'
      }catch{focus(result);$('status').textContent='请按 Ctrl+C 复制选中的译文'}
    })

    return languages
}
