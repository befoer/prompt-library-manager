const LIBRARY_VIEW = `
<style>
#library{inset:0;max-width:none;border-radius:0;border:none;box-shadow:none;overflow:hidden;--tint:color-mix(in srgb,var(--accent) 12%,var(--field));--rim:color-mix(in srgb,var(--line) 65%,transparent);font-size:13px}
#library :is(button,select){max-width:none;font-size:13px;padding:6px 10px;line-height:1.45}
#library :is(button,select,input):focus-visible{outline:1px solid var(--accent);outline-offset:-1px}
#library .libPrimary{background:var(--accent);color:var(--field);font-weight:600}
#library .libPrimary:enabled:hover{filter:brightness(1.12)}
#libMain{height:100%;display:flex;flex-direction:column}
#libBar{padding:12px 15px;border-bottom:1px solid var(--line);user-select:none;gap:9px;flex-wrap:wrap}
#libBar b{font-size:16px}
#libBar svg{color:var(--accent)}
#libModified,.libStar{color:#f3b253}
#libWork{display:flex;flex:1;min-height:0}
#libSide{width:clamp(185px,17vw,292px);overflow:auto;padding:7px 9px 14px;flex:none;border-right:1px solid var(--line)}
#libSide .libHeading{display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;row-gap:4px;color:var(--sub);font-size:12px;padding:6px 0 4px 9px}
#libSide .libHeading button{font-size:13px;padding:5px;color:var(--accent)}
#libSide #foldAllFolders{flex:0 0 100%;border:1px solid var(--line);border-radius:6px;background:transparent;color:var(--sub)}
#libSide #foldAllFolders:hover{background:var(--field)}
#libSide .treeLine{display:flex;align-items:center}
#libSide .treeLine button[aria-expanded]{color:var(--accent);padding:5px;flex:0 0 21px}
#libSide .treeLine .libNav{flex:1 1 auto;padding-left:3px!important;min-width:0;font-weight:600}
#libSide .treeBook span::before{
  content:"";display:inline-block;width:15px;height:15px;vertical-align:-2px;
  margin-right:7px;background:var(--sub);
  mask:url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24'%3E%3Cpath fill='none' stroke='black' stroke-width='2' stroke-linejoin='round' d='M4 2H11.2Q12 2 12.6 2.6L21.3 11.3Q23 13 21.3 14.7L14.7 21.3Q13 23 11.3 21.3L2.6 12.6Q2 12 2 11.2V4Q2 2 4 2Z'/%3E%3Ccircle cx='7.5' cy='7.5' r='1.5'/%3E%3C/svg%3E") center/contain no-repeat;
}
#libSide .libNav.dropHere{outline:1px solid var(--accent);background:var(--tint)}
#libSide .libNav.treeBefore{box-shadow:inset 0 2px var(--accent)}
#libSide .libNav.treeAfter{box-shadow:inset 0 -2px var(--accent)}
#libSide .libNav small{flex:none}
#libSide .treeLine .treeBook{font-weight:400}
#treeMenu{position:absolute;z-index:30;display:grid;min-width:170px;padding:5px;border:1px solid var(--line);border-radius:9px;background:var(--field);box-shadow:0 8px 28px #0006;overflow:auto;max-height:95%}
#library #treeMenu button{text-align:left;padding:8px 12px}
#treeMenu button:hover{background:var(--tint)}
#library #treeMenu .danger{color:#fa947e;border-top:1px solid var(--line)}
#libSide .libHeading:not(:first-child){border-top:1px solid var(--line);margin-top:14px;padding-top:13px}
#libSide .libNav{display:flex;width:100%;gap:8px;align-items:center;justify-content:space-between;margin:1px 0;padding-block:8px;text-align:left}
#libSide .libNav.picked{background:var(--tint)}
#libSide .libNav span,#libChips button,#libScope,#libStatus{white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
#libContent{flex:1;min-width:0;display:flex;flex-direction:column;background:var(--field)}
#libQuery{padding:13px 15px 7px;gap:8px}
#libQuery .libInput{display:flex;align-items:center;gap:6px;padding:2px 8px;background:var(--bg);border:1px solid var(--line);border-radius:8px;color:var(--sub)}
#libQuery .libInput:focus-within{border-color:var(--accent)}
#libQuery #libQ{outline:0;color:var(--ink);padding:6px;font-size:14px}
#libContent select,#libActions button:not(.libPrimary){background:var(--bg);border:1px solid var(--line)}
#library #libActions button:not(.libPrimary):enabled:hover{background:var(--hover)}
#libCommands,#libActions,#libPages,#libBasket{gap:5px;padding:4px 14px 9px;flex-wrap:wrap}
#libCommands #libScope{font-size:14px;max-width:160px;padding-left:2px}
#libCommands #libManage{font-size:12px;color:var(--sub)}
#libCommands #libAdd,#libChecked,.libJump{color:var(--accent)}
#library #libCommands button{padding:4px 8px}
#libList,#libSide,#libFields,#libChips{overscroll-behavior:contain;scrollbar-width:thin;scrollbar-color:var(--line) transparent}
#libList{overflow-y:auto;flex:1;min-height:60px;outline:0}
.libRow{display:grid;grid-template-columns:21px minmax(100px,1.35fr) minmax(84px,1fr) 28px;align-items:center;padding:9px 14px;gap:9px;font-size:14px;line-height:1.55;border-bottom:1px solid var(--rim);cursor:pointer}
#library .libRow button{padding:4px;color:var(--accent)}
#library .libRow .libStar{color:#ebb04f;font-size:16px}
#library .libRow input{width:15px;height:15px;accent-color:var(--accent);cursor:pointer}
.libRow:hover{background:var(--bg)}
.libRow[aria-selected=true]{background:var(--tint);box-shadow:inset 3px 0 var(--accent)}
.libRow.libLabels{background:var(--bg);color:var(--sub);font-size:12px;padding-block:5px;cursor:default;border-top:1px solid var(--line)}
.libText{display:block;overflow-wrap:anywhere;white-space:pre-wrap}
.libText mark{background:#f6ce69;color:#302205;border-radius:2px}
.libLeft small{display:block;white-space:normal;margin-top:3px}
.libZh{color:color-mix(in srgb,var(--ink) 82%,var(--sub))}
#libFilters{padding:0 var(--gutter,14px) 10px;gap:6px;flex-wrap:wrap}
#library #libFilters button{border-radius:7px;padding:4px 10px;color:var(--sub);font-size:12px}
#library #libFilters button[aria-pressed=true]{background:var(--tint);color:var(--accent);font-weight:600}
#libFilters button span{margin-left:6px;font-variant-numeric:tabular-nums;opacity:.85}
#library #libFilters #libReview{color:var(--accent)}
#libReview:disabled{display:none}
#library .libRow .libHint{white-space:normal;text-align:left;overflow-wrap:anywhere;line-height:1.5;padding:2px 6px;border-radius:5px;color:var(--accent);background:var(--tint);margin-block:2px;font-size:13px}
#library .libRow .libHint:hover{background:var(--hover);text-decoration:underline}
.libHint .libText{display:inline}
#library .libRow .tagPicker{background:var(--tint);font-size:12px;padding:2px 7px;margin-right:7px}
#libList .libLeft>.libText{display:inline}
.libQuickActions{display:inline-flex;vertical-align:middle;margin-left:3px;gap:2px}
.libMini::before,.libMini::after{content:"";position:absolute;width:14px;height:2px;border-radius:1px;background:currentColor}
.libMini::after{transform:rotate(90deg)}
.libMini[aria-pressed=true]::after{display:none}
#library .libRow .libQuickActions .libMini[aria-pressed=true]{color:var(--accent)}
#library .libRow .libQuickActions button{display:inline-grid;place-items:center;position:relative;width:24px;height:24px;padding:0;border:0;background:transparent;color:var(--sub);border-radius:5px;cursor:pointer}
#library .libRow .libQuickActions button:is(:hover,:focus-visible,.copied){color:var(--accent);background:var(--tint)}
.libQuickCopy::before,.libQuickCopy::after{content:"";position:absolute;width:10px;height:11px;border:1.5px solid currentColor;border-radius:2px;box-sizing:border-box}
.libQuickCopy::before{left:5px;top:4px;clip-path:polygon(0 0,100% 0,100% 25%,25% 25%,25% 100%,0 100%)}
.libQuickCopy::after{left:9px;top:8px}
.libQuickCopy.copied::before{display:none}
.libQuickCopy.copied::after{left:6px;top:7px;width:13px;height:7px;border-width:0 0 2px 2px;border-radius:0;transform:rotate(-45deg)}
#libFields .tagChoices label{display:flex;align-items:center;gap:10px;padding:7px;margin:0;overflow-wrap:anywhere;color:var(--ink)}
#library #libFields .tagChoices input{flex:none;width:16px;margin:0}
#libFields .tagChoices label:hover{background:var(--tint)}
.libFlag{color:var(--sub);font-size:12px;margin-inline-end:7px}
#libSheet:has(.libReviewList){width:min(94%,780px)}
.libReviewList{border-block:1px solid var(--line);margin-top:10px}
#libFields .libReviewList label{display:grid;grid-template-columns:20px 1fr 1fr;align-items:center;gap:10px;margin:0;padding:9px 6px;border-bottom:1px solid var(--rim);cursor:pointer;overflow-wrap:anywhere;color:var(--ink);font-size:13px}
#libFields .libReviewList label:hover{background:var(--hover)}
#library #libFields .libReviewList input{margin:0;width:16px;height:16px;accent-color:var(--accent);cursor:pointer}
.libReviewList del{display:block;color:var(--sub);font-size:12px;text-decoration:none}
.libReviewList strong{font-weight:500;color:var(--accent)}
#libFields .libReviewList .libReviewToggle{grid-template-columns:20px 1fr;position:sticky;top:0;background:var(--bg);color:var(--accent)}
#libFields .libReviewList .libReviewToggle:hover{background:var(--bg)}
.libEmpty{padding:60px 12px;text-align:center;color:var(--sub)}
#libPages{padding:4px 14px;color:var(--sub);font-size:12px;border-top:1px solid var(--line)}
#libPages button{padding:3px 6px}
#libPager:not([hidden]){display:flex;align-items:center;gap:10px;margin-left:auto;padding-block:4px;flex-wrap:wrap}
#library #libPager button{min-height:38px;min-width:104px;padding:7px 14px;font-size:14px;font-weight:600;border-radius:7px;border:1px solid var(--accent);background:var(--tint);color:var(--accent)}
#library #libPager button:enabled:hover{background:var(--accent);color:var(--field)}
#library #libPager button:disabled{background:transparent;color:var(--sub);border-color:var(--line);opacity:.65}
#library #libPager select{min-height:38px;padding:6px 9px;color:var(--ink);font-size:14px;font-weight:600;font-variant-numeric:tabular-nums}
@container(max-width:440px){#library #libPager button{min-width:0;padding-inline:7px}#libPager:not([hidden]){gap:4px}}
#libActions{border-top:1px solid var(--line);padding-block:11px;gap:7px}
#libBrowse{display:flex;flex-direction:column;flex:1;min-height:0;overflow:auto}
#libBrowse>:not(#libList),#libBasket,#libActions{flex:none}
#libBasket{border-top:1px solid var(--line);padding-block:6px;background:var(--bg);gap:8px}
#libBasketCount{font-weight:600;color:var(--ink);font-variant-numeric:tabular-nums}
#libChips{display:flex;align-items:center;overflow:auto hidden;gap:4px;height:40px}
#libChips:empty::before{content:"点击复制图标旁的 ＋ 或按 Shift+Enter 收集";font-size:12px;color:var(--sub);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
#libBasketCopy:enabled{background:var(--tint);color:var(--accent)}
@container(max-width:520px){#libBasket{gap:3px 6px}#libChips{flex-basis:calc(100% - 100px)}#libBasket button{padding-inline:6px}#libBasketEdit{margin-left:auto}}
#libChips button{max-width:155px;flex:none;background:var(--tint);color:var(--accent)}
#libBottom{padding:6px 14px 8px;min-height:33px;border-top:1px solid var(--line);font-size:12px;color:var(--sub);gap:12px}
#libStatus{color:var(--accent)}
#libStatus.bad,#libError{color:#f18e7e}
#libStatus.bad{white-space:normal}
#libForm{position:absolute;inset:0;background:#07091188;display:grid;grid-template:minmax(0,1fr)/minmax(0,1fr);place-items:center;z-index:3}
#libSheet{background:var(--bg);padding:19px;border:1px solid var(--line);width:min(92%,490px);border-radius:12px;box-shadow:0 12px 50px #0005;max-height:95%;display:flex;flex-direction:column}
#libTitle{font-size:16px}
#libDesc{color:var(--sub);margin:8px 0 0;overflow-wrap:anywhere;max-height:90px;overflow:auto}
#libFields{overflow:auto;min-height:0}
#libTitle,#libDesc,#libSheet>.row{flex:none}
#libError{overflow-wrap:anywhere;max-height:66px;overflow:auto}
#libSheet:has(.libReviewList){max-height:min(90%,850px)}
#libFields label{display:block;color:var(--sub);font-size:12px;margin-top:12px}
#library #libFields :is(input,select,textarea){display:block;width:100%;padding:7px 10px;background:var(--field);color:var(--ink);font-size:14px;margin-top:4px;border:1px solid var(--line)}
#libFields textarea{height:100px}
#libFields :is(#lib-diff,#lib-stats,#lib-text,#lib-combo){height:260px}
#libCombined{display:block;overflow-wrap:anywhere;white-space:pre-wrap;max-height:120px;overflow:auto;padding:9px 12px;margin-top:8px;color:var(--accent);background:var(--tint);border-radius:7px}
#libSheet .row{margin-top:16px}
@media(max-width:860px){#libSide{width:135px}#libCommands{gap:2px}#libBar{gap:3px}#libBottom small{display:none}#libQuery{flex-wrap:wrap}#libTarget{display:none}}
@media(max-width:620px){#libSide{width:112px}.libRow{grid-template-columns:18px minmax(65px,1fr) minmax(50px,1fr);padding:6px}.libRow button,.libLabels small,#libBar small,#libScope{display:none}#libQuery .libInput{flex-basis:100%}#libContent{overflow:auto}#libList{min-height:130px}#libBottom{display:flex}}
</style>
<div id="libMain">
  <div id="libBar" class="row">
    <svg viewBox="0 0 24 24" width="21" height="21" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round" aria-hidden="true"><path d="M12 6c-3-2.1-6-2.4-10-1.7v14C6 17.5 9 18 12 20c3-2 6-2.5 10-1.7v-14C18 3.6 15 4 12 6Zm0 0v14"/></svg>
    <b>词库管理器</b><small>Alt + W</small><small id="libModified" hidden>● 未保存</small><span class="grow"></span>
    <button id="libUndo" title="撤销 Ctrl+Z">撤销</button><button id="libRedo" title="重做 Ctrl+Shift+Z">重做</button>
    <button id="libReload" title="从本地重新载入">刷新</button>
    <button id="libExit" title="返回之前的工作流 (Esc)">↩ 返回画布</button>
  </div>
  <div id="libWork">
    <div id="libSide" aria-label="选择目录与词库"></div>
    <div id="libContent">
      <div id="libBrowse">
      <div id="libQuery" class="row">
        <div class="libInput grow"><svg width="17" height="17" viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.7" aria-hidden="true"><circle cx="8.5" cy="8.5" r="6"/><path d="m13 13 4 4"/></svg>
          <input id="libQ" type="search" class="grow" placeholder="搜索原文、中文、拼音或首字母" aria-label="搜索词库" autocomplete="off" spellcheck="false"><small id="libCount"></small>
        </div>
        <select id="libRule" aria-label="匹配方式"><option value="contains">包含</option><option value="prefix">前缀</option><option value="equal">精确</option></select>
        <select id="libSort" aria-label="显示顺序"><option value="natural">原始顺序</option><option value="asc">A → Z</option><option value="desc">Z → A</option><option value="zh">中文拼音</option><option value="length">按长度</option><option value="shuffle">随机排序</option></select>
      </div>
      <div id="libCommands" class="row">
        <b id="libScope">全部词条</b><button id="libManage" hidden>管理</button>
        <span class="grow"></span><button id="libAdd">＋ 词条</button>
        <button id="libEdit" title="编辑词条、别名、备注和收藏">详情</button><button id="libDelete">移除</button>
        <button id="libRandom" title="从匹配结果中随机抽取 Ctrl+R">随机</button>
        <select id="libTools" aria-label="词库工具"><option value="">更多工具</option><option value="offline">离线翻译</option><option value="transfer">复制或移动到…</option><option value="replaceText">批量替换</option><option value="deduplicate">去重</option><option value="compare">比较或合并</option><option value="stats">标签统计</option><option value="importFile">导入 TXT / CSV</option><option value="txt">导出 TXT</option><option value="csv">导出双语 CSV</option></select>
      </div>
      <div id="libFilters" class="row" hidden role="group" aria-label="词条筛选">
        <button data-mode="all">全部<span></span></button>
        <button data-mode="missing" title="尚未保存中文译文的行">未译<span></span></button>
        <button data-mode="pending" title="有名称但没有英文提示词，双击原文栏补全">待补英文<span></span></button>
        <button data-mode="suggest" title="本地补充词典提供的补译或修正">有建议<span></span></button>
        <button data-mode="dup" title="同一词库中原文完全相同的所有行，包含首次出现">重复行<span></span></button>
        <span class="grow"></span><button id="libReview">核对译文建议</button>
      </div>
      <div class="libRow libLabels"><input id="libAll" type="checkbox" aria-label="全选当前搜索结果"><span>原文</span><span>中文</span><small></small></div>
      <div id="libList" tabindex="0" role="listbox" aria-label="词库结果"></div>
      <div class="row" id="libPages"><button id="libChecked" hidden></button><span class="grow" id="libTarget"></span>
        <div id="libPager" hidden>
          <button id="libBack" aria-label="上一页" title="上一页 · PageUp">‹　上一页</button>
          <select id="libPage" aria-label="跳转到指定页"></select>
          <button id="libNext" aria-label="下一页" title="下一页 · PageDown">下一页　›</button>
        </div>
      </div>
      </div>
      <div class="row" id="libBasket" role="region" aria-label="收集篮"><small id="libBasketCount" aria-live="polite">收集篮 0</small><div class="grow" id="libChips"></div>
        <button id="libBasketEdit">整理组合</button><button id="libBasketClear" disabled>清空</button><button id="libBasketCopy" disabled>全部复制</button><button id="libBasketInsert" disabled>全部插入</button>
      </div>
      <div class="row" id="libActions">
        <button id="libFind">在节点中查找</button><button id="libTranslate" title="打开翻译面板，不自动联网">翻译</button>
        <span class="grow"></span><select id="libSeparator" aria-label="多条分隔符"><option value="comma">逗号分隔</option><option value="lines">换行分隔</option></select>
        <button id="libCollect">加入收集篮</button><button id="libCopy">复制</button><button id="libInsert" class="libPrimary">插入节点</button>
      </div>
    </div>
  </div>
  <div id="libBottom" class="row"><span id="libStatus" class="grow" role="status"></span><small>↑ ↓ 选择　Enter 复制　Shift+Enter 收集　Ctrl+Enter 插入</small></div>
</div>
<form id="libForm" hidden>
  <div id="libSheet" role="dialog" aria-modal="true" aria-labelledby="libTitle">
    <b id="libTitle"></b><div id="libDesc"></div><div id="libFields"></div>
    <div class="row"><span id="libError" role="alert" class="grow"></span><button type="button" id="libCancel">取消</button><button type="submit" id="libOK" class="libPrimary">确定</button></div>
  </div>
</form>
`

function mountLibrary({ui,on,$,close,showFind,showTranslate,showLibrary,desktop}) {
  const box=document.createElement('section')
  box.id='library'
  box.hidden=true
  box.setAttribute('role',desktop?'region':'tabpanel')
  box.setAttribute('aria-label','词库管理器')
  box.innerHTML=LIBRARY_VIEW
  ui.append(box)
  const tab=document.createElement('button')
  tab.id='kqt-library-tab'
  tab.type='button'
  tab.setAttribute('role','tab')
  tab.setAttribute('aria-selected','false')
  tab.title='词库管理器 · Alt+W'
  tab.className='no-drag'
  tab.append($('libBar').querySelector('svg').cloneNode(true),'词库')
  const style=document.createElement('style')
  style.textContent=`
    #kqt-library-tab{display:inline-flex;align-items:center;justify-content:center;align-self:center;flex:none;gap:7px;height:calc(100% - 6px);padding:0 15px;color:var(--muted-foreground,#b8bac4);font:500 14px/1.2 "Segoe UI","Microsoft YaHei UI",sans-serif;border:0;border-radius:7px;cursor:pointer;background:transparent;white-space:nowrap;-webkit-app-region:no-drag}
    #kqt-library-tab svg{width:16px;height:16px}
    #kqt-library-tab:hover{background:color-mix(in srgb,currentColor 8%,transparent)}
    #kqt-library-tab[aria-selected=true]{background:var(--secondary,#303641);color:var(--foreground,#f4f6fa);box-shadow:inset 0 -2px #83b7ff}
    #kqt-library-tab[data-edited]::after{content:"";width:6px;height:6px;border-radius:50%;background:#efac4b}
    .workflow-tabs-container:has(> #kqt-library-tab[aria-selected=true]) .workflow-tab [data-state=active]{background:transparent!important;box-shadow:none!important;color:var(--muted-foreground,#a6a8b4)!important}
  `
  function layout(){
    const bar=tab.parentElement
    const top=bar?.getBoundingClientRect().bottom||0
    box.style.top=Math.max(0,Math.min(innerHeight-120,Math.ceil(top)))+'px'
  }
  const sizeObserver=new ResizeObserver(()=>{if(!box.hidden)layout()})
  function attachTab(){
    const anchor=document.querySelector('.workflow-tabs-container .new-blank-workflow-button')
    if(!anchor||anchor.previousElementSibling===tab)return
    anchor.before(tab)
    sizeObserver.disconnect()
    sizeObserver.observe(tab.parentElement)
    if(!box.hidden)layout()
  }
  const tabObserver=new MutationObserver(()=>{
    if(!tab.isConnected)attachTab()
  })
  if(!desktop){
    document.head.append(style)
    tabObserver.observe(document.body,{childList:true,subtree:true})
    attachTab()
  }
  // Keep the original textarea and its exact caret when switching with the mouse.
  on(tab,'pointerdown',e=>{if(e.button===0)e.preventDefault()})
  on(tab,'click',()=>{
    if(box.hidden)showLibrary()
    else if(!modal)focusQuery()
  })
  if(!desktop)on(document,'click',e=>{
    if(!box.hidden&&e.target.closest?.('.workflow-tab,.new-blank-workflow-button'))close(false)
  },true)
  const q=$('libQ'), list=$('libList'), form=$('libForm')
  let pageSize=60
  const node=(tag,text,cls='')=>{
    const el=document.createElement(tag)
    if(text!=null)el.textContent=text
    if(cls)el.className=cls
    return el
  }
  function button(label,click,title='',cls=''){
    const b=node('button',label,cls)
    b.type='button'
    b.title=title
    b.addEventListener('click',click)
    return b
  }
  function announce(message='',error=false){
    $('libStatus').textContent=message
    $('libStatus').classList.toggle('bad',error)
    $('libStatus').title=message
  }
  if(desktop){
    for(const key of ['libExit','libFind','libInsert','libBasketInsert'])$(key).hidden=true
    $('libBar').querySelector('small').textContent='本地词库'
    $('libBar').querySelector('.grow').after(button('翻译　Alt+S',()=>showTranslate(''),'在线翻译与离线查词','libJump'))
    $('libBottom').querySelector('small').textContent='Ctrl+F 搜索　↑ ↓ 选择　Enter 复制　Shift+Enter 收集'
    $('libCopy').classList.add('libPrimary')
    $('libCopy').textContent='复制原文'
    $('libTranslate').textContent='翻译所选'
    $('libTarget').title=desktop.path
  }else $('query').before(button('词库',()=>{q.value=$('query').value;showLibrary()},'带着关键词打开词库 (Alt+W)','libJump'))
  $('translate').querySelector('header small').before(button('词库',()=>showLibrary(),'打开词库 (Alt+W)','libJump'))
  $('translate').querySelector('footer small').after(button('存入词库',()=>{
    const src=$('source').value.trim(),dst=$('result').value.trim()
    if(!src){ $('source').focus();return }
    const reversed=dst && (translatedRow?.pending===src||/[\u3400-\u9fff]/.test(src) && !/[\u3400-\u9fff]/.test(dst))
    showLibrary(reversed?[dst,src]:[src,dst])
  },'在词库里预填原文和译文','libJump'))
  let db, pinyin=[], active='*', lastBook='', dirty=false, busy=false, modal=false, translatedRow
  let savedState,saveTimer,saveFailed=false,nextBookId=0
  let page=0, rows=[], filtered=[], cursor=0, field, target, submit, targetNode, lastFilter=''
  let history=[],future=[], basket=[], checked=new Set(), useMap={}, lastUse={}
  let basketTexts=new Set()
  let mode='all',suggestions=new Map(),highlight=null,submitting=false
  let inline,dragRow,regexStop,regexHighlights,matchedRows=[]
  const hints=new Map()
  const hintKey=r=>JSON.stringify([r.book.name,r.text,r.zh])
  const jobs=desktop?deskTranslations({$,on,node,button,dialog,service:desktop.service,call,announce,
    getRows:scroll=>scroll||!checked.size?filtered:selected(),publish}):null
  if(desktop)installDeskControls({$,box,on,button,importFile,download,...jobs})
  const norm=s=>s.trim().toLowerCase().replace(/\\([()])/g,'$1').replace(/[_\s]+/g,' ')
  function phonetic(s){
    const sounds=[]
    for(const c of s){
      const v=pinyin[c.codePointAt(0)-0x4e00]
      if(v)sounds.push(v)
    }
    return sounds.length?[sounds.join(''),sounds.map(v=>v[0]).join('')]:[]
  }
  const clean=s=>s.split(/\r\n?|\n/).map(x=>x.trim()).filter(Boolean)
  function partsOf(r){
    const tags=r.info?.parts
    return Array.isArray(tags)&&tags.length>1&&tags.join(', ')===r.text?tags:[r.text]
  }
  const current=()=>db?.books.find(b=>b.name===active && !b.archive)
  const books=()=>db?.books.filter(b=>!b.archive)||[]
  const rowNow=()=>filtered[cursor]
  const selected=()=>checked.size?filtered.filter(r=>checked.has(r)):(rowNow()?[rowNow()]:[])
  const separator=()=>({lines:'\n',space:' '})[$('libSeparator').value]||', '
  const content=()=>selected().map(r=>r.text).filter(Boolean).join(separator())
  const focusQuery=()=>{q.focus();q.select()}
  let workflow,removeDivider
  if(desktop){
    removeDivider=installColumnDivider({$,box,on})
    workflow=installWorkflow({$,box,on,link:desktop.link,dialog,announce,content,
      basketText:()=>basket.map(r=>r.text).join(separator()),options:()=>options(),
      book:()=>current()?.name||lastBook,
      addRows(name,items){
        const b=books().find(b=>b.name===name)
        if(!b)throw Error('请先选择一个文本词库')
        const seen=new Set(b.rows.map(x=>x[0]))
        const add=items.filter(t=>t&&!seen.has(t)&&seen.add(t))
        if(!add.length)throw Error('没有新词条，所选内容已在词库中')
        mutate(()=>{
          b.rows.push(...add.map(text=>[text,'']))
          b.changed=true;active=lastBook=b.name;mode='all';q.value=''
          $('libSort').value='natural'
        },'已提取 '+add.length+' 条')
        select(filtered.length-1)
      }
    })
  }
  const editable=()=>!busy && !!db
  const fail=err=>announce(err.message||'操作失败，请重试',true)
  async function call(action,body={}){
    if(desktop)return desktop.call(action,body)
    if(!['localhost','127.0.0.1'].includes(location.hostname))throw Error('词库仅在本机 ComfyUI 中可用')
    const res=await fetch('/kano-quick-tools/library',{
      method:'POST',cache:'no-store',credentials:'omit',
      headers:{'Content-Type':'application/json','X-Kano-Quick-Tools':'library'},
      body:JSON.stringify({action,...body}),signal:AbortSignal.timeout(25000)
    })
    if([404,405].includes(res.status))throw Error('请重启 ComfyUI 后刷新 WebUI，载入词库服务')
    const data=await res.json()
    if(!res.ok)throw Error(data.error||'无法访问本地词库')
    return data
  }
  function updateState(){
    tab.toggleAttribute('data-edited',dirty)
    $('libUndo').disabled=!history.length||busy
    $('libRedo').disabled=!future.length||busy
    $('libModified').hidden=!dirty
    $('libModified').textContent=busy?'正在保存…':saveFailed?'● 保存失败':'● 待保存'
    $('libWork').inert=busy||!db
    $('libEdit').disabled=!editable()||!rowNow()
    $('libReload').disabled=busy
  }
  async function sync(save=false,resume=false){
    if(busy)return
    clearTimeout(saveTimer)
    const libraryIds=new Map(books().map(b=>[b.name,b.localId]))
    jobs?.stop()
    saveFailed=false
    busy=true
    updateState()
    announce(save?'正在保存…':'正在读取本地词库…')
    try{
      const data=await call(save?'save':'load',save?{
        books:db.books.filter(b=>b.changed),
        ...(db.tree.changed?{tree:db.tree}:{})
      }:{})
      if(resume && db && data.tree.rev===db.tree.rev && data.books.length===db.books.length &&
        JSON.stringify(data.extra)===JSON.stringify(db.extra) &&
        data.books.every((b,i)=>b.name===db.books[i].name && b.rev===db.books[i].rev)){
        resumeView()
        announce(data.warning,!!data.warning)
        return true
      }
      pinyin=data.pinyin.split(' ')
      db={books:data.books.map(b=>({...b,original:b.name,localId:save?libraryIds.get(b.name)??++nextBookId:++nextBookId})), tree:data.tree,extra:data.extra}
      suggestions=new Map(Object.entries(data.extra||{}).map(([k,v])=>[norm(k),v.trim()]))
      savedState=structuredClone(db)
      if(!save){history=[];future=[]}
      dirty=false
      if(!books().some(b=>b.name===lastBook))lastBook=books()[0]?.name||''
      if(!current()&&!folders().includes(activeFolder())&&![':star',':used'].includes(active))active='*'
      if(!save&&folders().length>12){
        try{if(!localStorage.getItem('word.folds'))folded=new Set(folders())}catch{}
      }
      refresh(save)
      announce(data.warning||(save?'已保存至本地词库':''),!!data.warning)
      return true
    }catch(e){
      saveFailed=save
      if(save)announce('自动保存失败，修改仍在当前页面。可按 Ctrl+S 重试。'+e.message,true)
      else fail(e)
      return false
    }
    finally{busy=false;updateState()}
  }
  function mutate(action,message){
    if(!editable())return
    history.push({db:structuredClone(db),active})
    if(history.length>25)history.shift()
    future=[]
    action()
    for(const b of books())b.localId??=++nextBookId
    dirty=true
    refresh(true)
    announce(message||'已更新')
    scheduleSave()
  }
  function undo(from,to){
    if(!from.length||busy)return
    to.push({db,active})
    ;({db,active}=from.pop())
    const desired=db.books.filter(b=>!b.archive)
    const remaining=new Map(savedState.books.map(b=>[b.localId,b]))
    for(const b of desired){
      const saved=remaining.get(b.localId)
      remaining.delete(b.localId)
      b.original=saved?.name||b.name
      b.rev=saved?.rev
      b.changed=!saved||b.name!==saved.name||JSON.stringify([b.rows,b.stale||[]])!==JSON.stringify([saved.rows,saved.stale||[]])
    }
    db.books=desired.concat([...remaining.values()].map(b=>({...b,archive:true,changed:true})))
    db.tree.rev=savedState.tree.rev
    db.tree.changed=JSON.stringify(db.tree.data)!==JSON.stringify(savedState.tree.data)
    dirty=db.tree.changed||db.books.some(b=>b.changed)
    refresh(true)
    announce(from===history?'已撤销':'已重做')
    scheduleSave()
  }
  const parentOf=p=>p.split('/').slice(0,-1).join('/')
  const leaf=p=>p.split('/').at(-1)
  const inside=(p,root)=>!root||p===root||p.startsWith(root+'/')
  const join=(a,b)=>a?a+'/'+b:b
  const folderKey=p=>':dir:'+p
  const activeFolder=()=>active.startsWith(':dir:')?active.slice(5):''
  const destination=()=>current()?.folder||activeFolder()
  const folders=()=>db.tree.data.folders
  const folderOptions=(except)=>[['','根目录'],...folders().filter(p=>!except||!inside(p,except)).sort((a,b)=>a.localeCompare(b,'zh-CN')).map(p=>[p,p])]
  const bookPath=b=>join(b.folder||'',b.name)
  let dragged,folded=new Set()
  try{folded=new Set(JSON.parse(localStorage.getItem('word.folds')||'[]'))}catch{}
  function reveal(p){
    while(p){folded.delete(p);p=parentOf(p)}
    persistFolds()
  }
  function persistFolds(){try{localStorage.setItem('word.folds',JSON.stringify([...folded]))}catch{}}
  function treeChanged(){
    db.tree.changed=true
    db.tree.data.locations=Object.fromEntries(books().filter(b=>b.folder).map(b=>[b.name,b.folder]))
    const valid=new Set([...folders().map(folderKey),...books().map(b=>b.name)])
    if(db.tree.data.order)db.tree.data.order=db.tree.data.order.filter(key=>valid.has(key))
  }
  function remapTreeOrder(rename){
    if(db.tree.data.order)db.tree.data.order=db.tree.data.order.map(rename)
  }
  function siblings(parent){
    const items=[
      ...folders().filter(p=>parentOf(p)===parent).sort((a,b)=>a.localeCompare(b,'zh-CN')).map(folder=>({key:folderKey(folder),folder})),
      ...books().filter(b=>b.folder===parent).map(book=>({key:book.name,book}))
    ]
    const rank=new Map((db.tree.data.order||[]).map((key,index)=>[key,index]))
    return items.sort((a,b)=>(rank.get(a.key)??Infinity)-(rank.get(b.key)??Infinity))
  }
  function changeFolder(old,parent,name,remove=false){
    if(!name||/[\\/\x00-\x1f]/.test(name)||['.','..'].includes(name))throw Error('请输入有效的目录名')
    const next=join(parent,name)
    if(old&&inside(parent,old))throw Error('不能移动到自身或下级目录')
    if(!remove&&next!==old&&folders().includes(next))throw Error('目标位置已有同名目录')
    if(remove&&(folders().some(p=>parentOf(p)===old)||books().some(b=>b.folder===old)))throw Error('只能删除空目录，请先移出内容')
    mutate(()=>{
      if(remove)db.tree.data.folders=folders().filter(p=>p!==old)
      else if(!old)folders().push(next)
      else{
        const replace=p=>inside(p,old)?next+p.slice(old.length):p
        remapTreeOrder(key=>key.startsWith(':dir:')?folderKey(replace(key.slice(5))):key)
        db.tree.data.folders=folders().map(replace)
        for(const b of books())b.folder=replace(b.folder||'')
      }
      treeChanged()
      reveal(next)
      active=remove?'*':folderKey(next)
      mode='all';q.value=''
    })
  }
  function folderDialog(old='',parentPath=destination()){
    const fields=[['name','目录名称',leaf(old)],['parent','上级目录',old?parentOf(old):parentPath,folderOptions(old)]]
    if(old)fields.push(['action','操作','edit',[['edit','重命名或移动'],['remove','删除空目录']]])
    dialog(old?'管理目录':'新建目录',fields,({name,parent,action})=>changeFolder(old,parent,name,action==='remove'),'应用')
  }
  function dragSource(el,payload){
    el.draggable=true
    el.ondragstart=e=>{dragged=payload;e.dataTransfer.effectAllowed='move';e.dataTransfer.setData('application/x-kano-tree','move')}
    el.ondragend=()=>{
      dragged=null
      for(const target of $('libSide').querySelectorAll('.treeBefore,.treeAfter,.dropHere'))target.classList.remove('treeBefore','treeAfter','dropHere')
    }
  }
  function dropTarget(el,parent,book){
    const valid=()=>book?dragRow&&dragRow.book!==book:dragged&&(dragged.book?dragged.book.folder!==parent:!inside(parent,dragged.folder)&&parentOf(dragged.folder)!==parent)
    const targetKey=book?.name||(parent?folderKey(parent):'')
    const targetParent=book?book.folder:parentOf(parent||'')
    function placement(e){
      if(!targetKey||!dragged||dragged.key===targetKey)return ''
      const sourceParent=dragged.book?dragged.book.folder:parentOf(dragged.folder)
      if(sourceParent!==targetParent)return ''
      const rect=el.getBoundingClientRect(),fraction=(e.clientY-rect.top)/rect.height
      if(book)return fraction<0.5?'treeBefore':'treeAfter'
      return fraction<0.28?'treeBefore':fraction>0.72?'treeAfter':''
    }
    const clear=()=>el.classList.remove('dropHere','treeBefore','treeAfter')
    el.ondragover=e=>{
      clear()
      const edge=placement(e)
      if(edge||valid()){e.preventDefault();el.classList.add(edge||'dropHere');e.dataTransfer.dropEffect='move'}
    }
    el.ondragleave=clear
    el.ondrop=e=>{
      clear()
      const edge=placement(e)
      if(!edge&&!valid())return
      e.preventDefault()
      try{
        if(edge){
          const keys=siblings(targetParent).map(item=>item.key)
          const reordered=keys.filter(key=>key!==dragged.key)
          reordered.splice(reordered.indexOf(targetKey)+(edge==='treeAfter'?1:0),0,dragged.key)
          if(keys.some((key,index)=>key!==reordered[index]))mutate(()=>{
            const group=new Set(keys)
            db.tree.data.order=(db.tree.data.order||[]).filter(key=>!group.has(key)).concat(reordered)
            treeChanged()
          },'已调整侧栏顺序 · Ctrl+Z 撤销')
        }else if(book){
          const values=checked.has(dragRow)?selected():[dragRow]
          moveRows(values.filter(r=>r.book!==book),book,true)
        }else if(dragged.book){
          const b=dragged.book
          mutate(()=>{b.folder=parent;treeChanged();reveal(parent);active=lastBook=b.name;q.value='';mode='all'})
        }else changeFolder(dragged.folder,parent,leaf(dragged.folder))
      }catch(err){fail(err)}
      finally{dragged=dragRow=null}
    }
  }
  let treeMenu
  function closeTreeMenu(){treeMenu?.remove();treeMenu=null}
  on(window,'pointerdown',e=>{if(treeMenu&&!e.composedPath().includes(treeMenu))closeTreeMenu()},true)
  on(window,'blur',closeTreeMenu)
  on($('libSide'),'scroll',closeTreeMenu)
  function deleteTreeItem(p,book){
    const affected=book?[book]:books().filter(b=>inside(b.folder,p))
    const count=affected.reduce((n,b)=>n+b.rows.length,0)
    const title=book?'删除词库':'删除目录'
    const label=book?bookPath(book):p
    const fields=!book&&(affected.length||folders().some(x=>parentOf(x)===p))?
      [['action','处理目录内容','keep',[['keep','保留内容，移至上一级'],['all','连同所有子目录和词库一起删除']]]]:[]
    dialog(title,fields,({action})=>{
      const keep=action==='keep',parent=parentOf(p)
      const lift=x=>[parent,x.slice(p.length+1)].filter(Boolean).join('/')
      const dirs=book?folders():folders().filter(x=>x!==p&&(!inside(x,p)||keep)).map(x=>inside(x,p)?lift(x):x)
      if(new Set(dirs).size!==dirs.length)throw Error('上一级有同名子目录，请先重命名')
      mutate(()=>{
        db.tree.data.folders=dirs
        for(const b of affected){
          if(keep)b.folder=lift(b.folder)
          else if(b.rev){b.name=b.original;b.archive=b.changed=true}
          else db.books.splice(db.books.indexOf(b),1)
        }
        treeChanged()
        active=parent?folderKey(parent):'*'
        reveal(parent);lastBook=books()[0]?.name||'';q.value='';mode='all'
      },'已移除「'+label+'」 · Ctrl+Z 撤销')
    },'确认删除','「'+label+'」包含 '+affected.length+' 个词库、'+count+' 条词条。确认后自动保存并备份原文件，可按 Ctrl+Z 撤销。删除的内容中未保存的编辑不会进入备份。')
  }
  function treeActions(line,b,p,book){
    function open(e){
      e?.preventDefault();e?.stopPropagation()
      closeTreeMenu()
      if(!editable()||inline||modal)return
      const menu=treeMenu=node('div')
      menu.id='treeMenu'
      function action(label,fn,cls){
        menu.append(button(label,()=>{closeTreeMenu();fn()},label,cls))
      }
      const manageItem=()=>book?bookDialog(book):folderDialog(p)
      action('重命名',manageItem)
      action('移动到…',()=>{manageItem();$(book?'lib-folder':'lib-parent').focus()})
      if(!book)action('新建子目录',()=>folderDialog('',p))
      action('新建词库',()=>bookDialog(null,p))
      action(book?'删除词库':'删除目录',()=>deleteTreeItem(p,book),'danger')
      box.append(menu)
      const rect=box.getBoundingClientRect(),anchor=b.getBoundingClientRect()
      menu.style.left=Math.max(0,Math.min((e?.clientX||anchor.right)-rect.left,box.clientWidth-menu.offsetWidth-5))+'px'
      menu.style.top=Math.max(0,Math.min((e?.clientY||anchor.top)-rect.top,box.clientHeight-menu.offsetHeight-5))+'px'
      menu.firstChild.focus({preventScroll:true})
    }
    line.oncontextmenu=open
    b.onkeydown=e=>{
      if(e.key==='Delete'||e.key==='F2'){
        e.stopPropagation();e.preventDefault();closeTreeMenu()
        if(e.key==='Delete')deleteTreeItem(p,book)
        else if(book)bookDialog(book)
        else folderDialog(p)
      }
    }
  }
  function navigation(all){
    closeTreeMenu()
    const side=$('libSide'),top=side.scrollTop
    side.replaceChildren()
    function nav(key,name,count,depth=0){
      const b=button('',()=>choose(key),name,'libNav')
      b.classList.toggle('picked',key===active)
      b.style.paddingLeft=(9+Math.min(7,depth)*13)+'px'
      b.append(node('span',name),node('small',count))
      side.append(b)
      return b
    }
    const root=nav('*','全部词条',all.length)
    dropTarget(root,'')
    nav(':star','★ 我的收藏',all.filter(r=>r.info.starred).length)
    nav(':used','最近使用',all.filter(r=>r.recent||r.count).length).id='recentWords'
    const h=node('div',null,'libHeading')
    const addDir=button('＋ 目录',()=>folderDialog(),'在当前目录下新建目录')
    addDir.id='newFolder'
    const addBook=button('＋ 词库',()=>bookDialog(),'在当前目录下新建 TXT 词库')
    addBook.id='newBook'
    h.append(addDir,addBook)
    if(folders().length){
      const foldAll=button('折叠全部目录',()=>{
        folded=new Set(folders())
        persistFolds()
        navigation(all)
        $('foldAllFolders').focus({preventScroll:true})
      })
      foldAll.id='foldAllFolders'
      h.append(foldAll)
    }
    side.append(h)
    function branch(parent,depth){
      for(const {key,folder:p,book} of siblings(parent)){
        if(!book){
          const line=node('div',null,'treeLine'),open=!folded.has(p)
          const toggle=button(open?'▾':'▸',()=>{
            if(open)folded.add(p);else folded.delete(p)
            persistFolds();navigation(all)
          },(open?'折叠 ':'展开 ')+p)
          toggle.setAttribute('aria-expanded',String(open))
          const b=nav(folderKey(p),leaf(p),books().reduce((n,x)=>n+(inside(x.folder,p)?x.rows.length:0),0))
          b.title=p
          line.style.paddingLeft=Math.min(7,depth)*13+'px'
          line.append(toggle,b);side.append(line)
          treeActions(line,b,p)
          dragSource(b,{key,folder:p});dropTarget(b,p)
          if(open)branch(p,depth+1)
          continue
        }
        const b=nav(book.name,book.name,book.rows.length,depth)
        b.classList.add('treeBook')
        const line=node('div',null,'treeLine')
        line.style.paddingLeft=(8+Math.min(7,depth)*13)+'px'
        line.append(b);side.append(line)
        treeActions(line,b,parent,book)
        if(book.changed)b.firstChild.append(' *')
        dragSource(b,{key,book});dropTarget(b,null,book)
      }
    }
    branch('',0)
    side.scrollTop=top
  }
  function choose(key){
    active=key;mode='all'
    if(current())lastBook=key
    if(activeFolder())reveal(activeFolder())
    q.value=''
    $('libSort').value='natural'
    refresh()
    focusQuery()
  }
  function refresh(restore=false){
    if(!db)return
    jobs?.stop()
    dragRow=dragged=null
    const prev=rowNow(),pos=cursor,scroll=list.scrollTop
    const all=[]
    for(const book of books()){
      book.folder??=''
      const counts=new Map()
      for(const [s] of book.rows)counts.set(s,(counts.get(s)||0)+1)
      book.rows.forEach((row,i)=>{
        const [text,zh]=row,info=row[2]??={id:crypto.randomUUID()}
        const hint=hints.get(hintKey({book,text,zh}))||suggestions.get(norm(text))
        all.push({text,zh,book,i,info,path:bookPath(book),dup:!!text&&counts.get(text)>1,
          find:[...(info.aliases||[]),info.note||''].join(' '),
          count:(info.count||0)+(useMap[info.id]||0),recent:lastUse[info.id]||info.recent||0,
          hint:hint&&hint!==zh?hint:''})
      })
    }
    navigation(all)
    pageSize=current()?300:60
    rows=all.filter(r=>current()?r.book===current():active===':star'?r.info.starred:active===':used'?r.count||r.recent:inside(r.book.folder,activeFolder()))
    if(active===':used')rows.sort((a,b)=>b.recent-a.recent||b.count-a.count)
    $('libFilters').hidden=false
    for(const r of rows)indexRow(r)
    $('libScope').textContent=activeFolder()||current()?.name||({':used':'最近使用',':star':'我的收藏'})[active]||'全部词条'
    $('libScope').title=current()?bookPath(current()):$('libScope').textContent
    $('libManage').hidden=!current()&&!activeFolder()
    $('libTools').hidden=false
    $('deskTools').hidden=false
    $('libAdd').textContent='＋ 新增'

    checked.clear()
    filter()
    if(restore&&prev&&filtered.length){
      const index=filtered.findIndex(r=>r.info.id===prev.info.id)
      const target=index<0?Math.min(pos,filtered.length-1):index
      if(Math.floor(target/pageSize)!==page){page=Math.floor(target/pageSize);render()}
      list.scrollTop=scroll
      select(target)
    }
    updateState()
  }
  function resumeView(){
    if(active===':used')refresh()
    else if(q.value!==lastFilter)filter()
    else updateSelection()
  }
  function indexRow(r){
    r.terms=[norm(r.text),norm(r.zh),...(r.info.aliases||[]).map(norm)]
    if(r.info.parts)r.terms.push(...partsOf(r).map(norm))
    if(r.hint)r.terms.push(norm(r.hint))
    r.terms.push(...phonetic(r.zh),...phonetic(r.hint))
    r.words=r.terms.concat(norm(r.find||'')).join(' ')
  }
  function publish(changes){
    for(const [r,value] of changes){
      hints.set(hintKey(r),value)
      r.hint=value!==r.zh?value:''
      indexRow(r)
      const row=list.querySelector('[data-index="'+filtered.indexOf(r)+'"]')
      if(row&&row.querySelector('.libZh'))row.querySelector('.libZh').replaceWith(translationCell(r))
    }
    $('libFilters').querySelector('[data-mode="suggest"] span').textContent=matchedRows.filter(r=>r.hint).length
    updateSelection()
  }
  function filter(){
    jobs?.stop()
    regexStop?.();regexStop=null;regexHighlights=null
    if(q.getAttribute('aria-invalid')==='true'){q.removeAttribute('aria-invalid');announce()}
    lastFilter=q.value
    const needle=norm(q.value), rule=$('libRule').value
    if(desktop&&rule==='regex'&&q.value){
      highlight=null
      filtered=[];matchedRows=[];page=cursor=0
      render()
      list.firstChild.textContent='正在匹配正则…'
      regexStop=searchRegex(q.value,rows,({matches,error})=>{
        regexStop=null
        if(error){
          q.setAttribute('aria-invalid','true')
          announce(error,true)
          finishFilter([])
          list.firstChild.textContent=error
          return
        }
        regexHighlights=new Map(matches.flatMap(([,spans])=>spans))
        finishFilter(matches.map(([i])=>rows[i]))
      })
      return
    }
    const tokens=needle.split(/[\s,，、]+/).filter(Boolean)
    if(!tokens.length&&needle)tokens.push(needle)
    const terms=(rule==='contains'?tokens:[needle]).filter(Boolean).slice(0,24).sort((a,b)=>b.length-a.length)
    highlight=terms.length?new RegExp(terms.map(t=>t.replace(/[.*+?^$(){}|[\]\\]/g,'\\$&').replaceAll(' ','[_\\s]+')).join('|'),'giu'):null
    const matching=!needle?rows:rows.filter(r=>{
      if(rule==='equal')return r.terms.includes(needle)
      if(rule==='prefix')return r.terms.some(t=>t.startsWith(needle))
      return tokens.every(t=>r.words.includes(t))
    })
    finishFilter(matching)
  }
  function finishFilter(matching){
    matchedRows=matching
    const matches={all:()=>true,missing:r=>!r.zh,pending:r=>!r.text,suggest:r=>r.hint,dup:r=>r.dup}
    if(!$('libFilters').hidden)for(const b of $('libFilters').querySelectorAll('[data-mode]')){
      b.setAttribute('aria-pressed',String(mode===b.dataset.mode))
      b.querySelector('span').textContent=matching.filter(matches[b.dataset.mode]).length
    }
    filtered=matching.filter(matches[mode])
    if(checked.size){
      const before=checked.size
      checked=new Set(filtered.filter(r=>checked.has(r)))
      if(before!==checked.size)announce('已取消勾选 '+(before-checked.size)+' 条不在当前结果中的词条')
    }
    const order=$('libSort').value
    if(order==='length')filtered.sort((a,b)=>a.text.length-b.text.length)
    if(order==='zh')filtered.sort((a,b)=>a.zh.localeCompare(b.zh,'zh-CN'))
    if(order==='asc'||order==='desc')filtered.sort((a,b)=>(order==='asc'?1:-1)*a.text.localeCompare(b.text))
    if(order==='shuffle')for(let i=filtered.length-1;i>0;i--){
      const j=Math.floor(Math.random()*(i+1))
      ;[filtered[j],filtered[i]]=[filtered[i],filtered[j]]
    }
    cursor=0;page=0
    render()
  }
  function marked(text){
    const span=node('span',null,'libText')
    if(regexHighlights){
      let last=0
      for(const [i,end] of regexHighlights.get(text)||[]){
        if(i===end)continue
        span.append(text.slice(last,i),node('mark',text.slice(i,end)))
        last=end
      }
      span.append(text.slice(last))
      return span
    }
    if(!highlight){span.textContent=text;return span}
    let start=0
    for(const m of text.matchAll(highlight)){
      span.append(text.slice(start,m.index),node('mark',m[0]))
      start=m.index+m[0].length
    }
    span.append(text.slice(start))
    return span
  }
  function translationCell(r){
    const right=node('div',null,'libZh')
    if(r.zh)right.append(marked(r.zh))
    if(r.hint&&(!r.zh||mode==='suggest'||q.value.trim()||hints.has(hintKey(r)))){
      const hint=button('',()=>review([r]),'查看并采用译文建议','libHint')
      hint.append('建议 · ',marked(r.hint))
      right.append(hint)
    }else if(!r.zh)right.append(node('span','未译','libFlag'))
    right.title=[r.zh,r.info?.note,...(r.info?.aliases||[])].filter(Boolean).join('\n')
    return right
  }
  function pickTags(r,parts){
    const panel=node('div',null,'tagChoices')
    const boxes=[]
    const chosen=()=>parts.filter((_,i)=>boxes[i].checked).map(text=>({text,info:r.info}))
    dialog(r.zh||'选择标签',[],async()=>{
      const items=chosen()
      if(!items.length)throw Error('请先勾选标签')
      await copy(items)
    },'复制勾选项','勾选需要的英文标签，或点击全选使用整组。')
    const controls=node('div',null,'row')
    const toggle=button('全选',()=>{
      const value=!boxes.every(input=>input.checked)
      for(const input of boxes)input.checked=value
      update()
    })
    const collect=button('加入收集篮',()=>{
      const items=chosen()
      if(!items.length){$('libError').textContent='请先勾选标签';return}
      addBasket(items);dismiss()
    })
    function update(){
      toggle.textContent=boxes.every(input=>input.checked)?'清空':'全选'
      $('libOK').textContent='复制勾选项（'+chosen().length+'）'
      $('libError').textContent=''
    }
    controls.append(toggle,collect)
    for(const text of parts){
      const label=node('label'),input=node('input')
      input.type='checkbox'
      input.onchange=update
      boxes.push(input)
      label.append(input,text);panel.append(label)
    }
    $('libFields').append(controls,panel)
    boxes[0].focus()
  }
  function render(){
    list.replaceChildren()
    const start=page*pageSize
    $('libCount').textContent=filtered.length+' / '+rows.length
    const pages=Math.ceil(filtered.length/pageSize)
    const picker=$('libPage')
    $('libPager').hidden=pages<=1
    if(picker.options.length!==pages){
      picker.replaceChildren()
      for(let i=0;i<pages;i++)picker.add(new Option((i+1)+' / '+pages,String(i)))
    }
    picker.value=String(page)
    $('libBack').disabled=page===0
    $('libNext').disabled=start+pageSize>=filtered.length
    if(!filtered.length)list.append(node('div',mode!=='all'?'没有符合筛选条件的词条，点击「全部」或按 Esc 返回':q.value?'没有匹配的词条，换个关键词试试':'这里暂无词条','libEmpty'))
    filtered.slice(start,start+pageSize).forEach((r,offset)=>{
      const i=start+offset
      const row=node('div',null,'libRow')
      row.dataset.index=i
      row.setAttribute('role','option')
      row.setAttribute('aria-selected',String(cursor===i))
      const tick=node('input')
      tick.type='checkbox'
      tick.checked=checked.has(r)
      tick.setAttribute('aria-label','勾选第 '+(i+1)+' 行')
      tick.addEventListener('change',()=>{
        if(tick.checked)checked.add(r);else checked.delete(r)
        select(i)
      })
      const left=node('div',null,'libLeft')
      const parts=partsOf(r)
      if(parts.length>1)left.append(button(parts.length+' 个标签',()=>pickTags(r,parts),'选择部分标签复制或收集','tagPicker'))
      left.append(r.text?marked(r.text):node('span','待补英文 · 双击填写','libFlag'))
      if(r.text){
        const label=parts.length>1?'复制整组原文':'复制原文'
        let reset
        const quick=button('',async()=>{
          if(!await copy([r]))return
          quick.classList.add('copied')
          clearTimeout(reset)
          reset=setTimeout(()=>quick.classList.remove('copied'),1200)
        },label,'libQuickCopy')
        quick.setAttribute('aria-label',label)
        const actions=node('span',null,'libQuickActions')
        const collect=button('',()=>{
          const index=basket.findIndex(item=>item.text===r.text)
          if(index<0)return addBasket([r])
          basket.splice(index,1)
          addBasket([])
        },'','libMini')
        syncCollect(collect,basketTexts.has(r.text))
        actions.append(quick,collect)
        left.append(actions)
      }
      if(!current()&&r.path)left.append(node('small',r.path))
      const zh=translationCell(r)
      if(box.classList.contains('zhFirst'))row.append(tick,zh,left)
      else row.append(tick,left,zh)
      if(desktop){
        if(!current()&&r.path)row.append(node('small',r.path,'deskPath'))
        if(r.book)decorateRow(row,r,i)
      }
      row.append(button(r.info.starred?'★':'☆',()=>{
        mutate(()=>{r.info.starred=!r.info.starred;r.book.changed=true},'收藏已更新')
      },r.info.starred?'取消收藏':'加入收藏','libStar'))
      row.addEventListener('click',e=>{if(!inline&&!e.target.closest('button,input,textarea')){select(i);list.focus({preventScroll:true})}})
      row.addEventListener('dblclick',e=>{if(!inline&&!e.target.closest('button,input,textarea'))edit(r,e.target.closest('.libZh')!==null)})
      list.append(row)
    })
    list.scrollTop=0
    updateSelection()
    jobs?.schedule()
  }
  function select(i){
    cursor=Math.max(0,Math.min(filtered.length-1,i))
    if(Math.floor(cursor/pageSize)!==page){page=Math.floor(cursor/pageSize);render()}
    for(const row of list.children){
      const current=Number(row.dataset.index)===cursor
      row.setAttribute('aria-selected',String(current))
      if(current)row.scrollIntoView({block:'nearest'})
    }
    updateSelection()
  }
  function updateSelection(){
    const values=selected()
    const some=filtered.some(r=>checked.has(r))
    $('libAll').checked=!!filtered.length&&filtered.every(r=>checked.has(r))
    $('libAll').indeterminate=some&&!$('libAll').checked
    $('libChecked').textContent=checked.size?'已选 '+checked.size+' · 清除':''
    $('libChecked').hidden=!checked.size
    $('libReview').disabled=!(checked.size?values:filtered).some(r=>r.hint)
    $('libEdit').disabled=!rowNow()
    for(const id of ['libCopy','libCollect','libDelete','libTranslate','libFind'])$(id).disabled=!values.length
    $('libInsert').disabled=!values.length||!field
    $('libRandom').disabled=!filtered.length
    $('libInsert').textContent=field&&target.start!==target.end?'替换选区':'插入节点'
    $('libTarget').textContent=desktop?desktop.path:field?'目标  #'+targetNode.id:'先点击提示词框，再按 Alt+W 可插入'
    $('libBasketInsert').disabled=!field||!basket.length
  }

  function remember(values){
    let added=0
    for(const r of values)if(r.info){
      if(!lastUse[r.info.id]&&!useMap[r.info.id]&&!r.info.count&&!r.info.recent)added++
      useMap[r.info.id]=(useMap[r.info.id]||0)+1
      lastUse[r.info.id]=Date.now()/1000
    }
    const count=$('recentWords')?.querySelector('small')
    if(count)count.textContent=Number(count.textContent)+added
    try{localStorage.setItem('kqt.tagUsage',JSON.stringify({useMap,lastUse}))}catch{}
  }
  async function copy(values=selected()){
    const text=values.map(r=>r.text).filter(Boolean).join(separator())
    if(!text)return announce('请先补充英文提示词')
    try{
      await navigator.clipboard.writeText(text)
      const copied=values.filter(r=>r.text)
      remember(copied)
      announce('已复制 '+copied.length+' 条'+(copied.length===values.length?'':'，已跳过待补英文的词条'))
      return true
    }catch{dialog('复制词条',[['text','按 Ctrl+C 复制',text,'area']],null,'关闭');$('lib-text').select()}
  }
  function syncCollect(btn,inBasket){
    btn.title=inBasket?'从收集篮移除':'加入收集篮'
    btn.setAttribute('aria-label',btn.title)
    btn.setAttribute('aria-pressed',String(inBasket))
  }
  function addBasket(values){
    const exists=new Set(basket.map(x=>x.text))
    for(const r of values)if(r.text&&!exists.has(r.text)){
      basket.push({text:r.text,zh:r.zh||r.hint,info:r.info?{id:r.info.id}:null})
      exists.add(r.text)
    }
    basketTexts=exists
    for(const btn of list.querySelectorAll('.libMini')){
      const item=filtered[Number(btn.closest('.libRow').dataset.index)]
      syncCollect(btn,exists.has(item?.text))
    }
    const chips=$('libChips')
    chips.replaceChildren()
    basket.forEach((r,i)=>chips.append(button((r.zh||r.text)+'  ×',()=>{
      basket.splice(i,1);addBasket([])
    },r.text+' · 点击移除')))
    $('libBasketCopy').disabled=$('libBasketClear').disabled=!basket.length
    $('libBasketInsert').disabled=!field||!basket.length
    $('libBasketCount').textContent='收集篮 '+basket.length
    if(values.length){chips.scrollLeft=chips.scrollWidth;remember(values.filter(r=>r.text))}
    if(values.some(r=>!r.text))announce('已跳过待补英文的词条')
  }
  function arrangeBasket(){
    const old=new Map(basket.map(item=>[item.text,item]))
    const lines=text=>[...new Set(clean(text))]
    dialog('整理收集篮',[['combo','每行一项，可调整顺序、添加权重或粘贴新词',basket.map(r=>r.text).join('\n'),'area']],({combo})=>{
      const items=lines(combo)
      if(!items.length)throw Error('请保留至少一行，或取消后点击清空')
      basket=items.map(text=>old.get(text)||{text})
      addBasket([])
      announce('已更新收集篮，点击「全部复制」取用')
    },'更新收集篮','只修改当前组合，原词库保持不变。忽略空行及完全重复的行。')
    const preview=node('output')
    preview.id='libCombined'
    const input=$('lib-combo')
    const update=()=>{
      const items=lines(input.value)
      preview.textContent='复制预览 · '+items.length+' 项\n'+items.join(separator())
    }
    $('libFields').append(preview)
    input.addEventListener('input',update)
    update()
  }
  function resolveTarget(el){
    const app=window.comfyAPI?.app?.app||window.app
    const graph=app?.canvas?.graph||app?.graph
    if(!el?.matches?.('textarea,input[type=text]')||el.disabled||el.readOnly||!el.isConnected)return
    return graph?._nodes?.find(n=>n.widgets?.some(w=>{
      if(w.hidden||/password|api.?key|token_secret/i.test(w.name))return false
      const host=w.element||w.inputEl
      return host===el||host?.contains?.(el)
    }))
  }
  function insert(values=selected()){
    if(!field||resolveTarget(field)!==targetNode||field.value!==target.value){
      announce('目标已变化，请重新点击节点中的提示词框，再按 Alt+W',true)
      return
    }
    const {value,start,end}=target
    let text=values.map(r=>r.text).join($('libSeparator').value==='lines'?'\n':', ')
    if(!text)return
    if(start===end){
      const left=value.slice(0,start),right=value.slice(end)
      if(left&&!/[,，;；\n(\[]\s*$/.test(left)&&left.trim())text=', '+text
      else if(/[,，]$/.test(left))text=' '+text
      if(right&&!/^\s*[,，;；\n)\]]/.test(right)&&right.trim())text+=', '
    }
    if(field.maxLength>0 && value.length+text.length-(end-start)>field.maxLength){
      announce('插入后会超过节点的字数限制，可改用复制',true);return
    }
    const el=field
    close()
    el.focus({preventScroll:true})
    el.setSelectionRange(start,end)
    // insertText preserves the editor's native undo history.
    if(!document.execCommand('insertText',false,text) && el.value===value){
      el.setRangeText(text,start,end,'end')
      el.dispatchEvent(new InputEvent('input',{bubbles:true,inputType:'insertText',data:text}))
    }
    remember(values)
  }
  function toTranslation(r){
    const values=r?[r]:selected()
    const entry=values[0]
    const pending=values.length===1&&!entry.text?entry.zh:''
    const text=pending||(r?r.text:content())
    if(!text&&values.length)return announce('请选择单条待补英文的词条翻译')
    if(text.length>5000){announce('翻译窗口一次最多 5000 字，请减少勾选数量',true);return}
    translatedRow=entry?.book&&values.length===1?{name:entry.book.name,text:entry.text,pending,index:entry.i,rev:entry.book.rev}:null
    showTranslate(text)
  }
  function dialog(title,fields,fn,ok='确定',detail=''){
    jobs?.stop()
    $('libTitle').textContent=title
    $('libDesc').textContent=detail
    $('libDesc').hidden=!detail
    $('libError').textContent=''
    $('libOK').textContent=ok
    $('libCancel').hidden=!fn
    $('libFields').replaceChildren()
    $('libFields').scrollTop=0
    const inputs={}
    for(const [id,caption,value='',type='input'] of fields){
      const label=node('label',caption)
      const el=node(Array.isArray(type)?'select':type==='area'?'textarea':'input')
      if(Array.isArray(type))for(const item of type)el.add(new Option(item[1],item[0]))
      if(type==='file'){el.type='file';el.accept='.txt,.csv'}
      if(type==='password'){el.type='password';el.autocomplete='off'}
      el.value=value
      el.id='lib-'+id
      el.spellcheck=false
      inputs[id]=el
      label.append(el)
      $('libFields').append(label)
    }
    submit=async()=>{
      if(submitting)return
      submitting=true
      const data={}
      for(const [k,el] of Object.entries(inputs))data[k]=el.type==='file'?el.files[0]:el.value.trim()
      try{
        $('libOK').disabled=$('libCancel').disabled=true
        const original=submit
        if(fn)await fn(data)
        if(submit===original)dismiss()
      }catch(e){$('libError').textContent=e.message}
      finally{submitting=false;$('libOK').disabled=$('libCancel').disabled=false}
    }
    modal=true
    $('libMain').inert=true
    form.hidden=false
    const first=Object.values(inputs)[0]||$('libOK')
    first.focus()
    if(first.tagName==='INPUT'&&first.type!=='file')first.select()
  }
  function dismiss(){
    for(const el of $('libFields').querySelectorAll('input[type=password]'))el.value=''
    form.hidden=true
    modal=false
    submit=null
    $('libMain').inert=false
    focusQuery()
  }
  function applyTranslations(values){
    for(const r of values){
      r.book.rows[r.i][1]=r.hint
      if(r.book.stale)r.book.stale=r.book.stale.filter(k=>k!==r.text)
      r.book.changed=true
    }
  }
  function review(values=checked.size?selected():filtered,title='核对译文建议'){
    const items=values.filter(r=>r.hint&&r.hint!==r.zh)
    if(!items.length){announce('当前结果没有新的译文建议');return}
    reviewChanges(title,items,false)
  }
  function reviewChanges(title,items,replacing){
    dialog(title,[],()=>{
      const changes=items.filter((_,i)=>ticks[i].checked)
      if(!changes.length)throw Error('请勾选要应用的项目')
      if(replacing){
        mutate(()=>{
          for(const r of changes){
            r.book.rows[r.i][0]=r.hint
            r.book.rows[r.i][2].parts=r.newParts
            if(r.zh)(r.book.stale??=[]).push(r.hint)
            r.book.changed=true
          }
        },'替换了 '+changes.length+' 条，可继续核对中文译文')
      }else mutate(()=>applyTranslations(changes),'已采用 '+changes.length+' 项译文 · Ctrl+Z 撤销')
    },replacing?'替换勾选项':'采用勾选项',replacing?'左侧为原文，右侧为替换后内容。译文保持不变。':'仅预选缺少译文的项目。已有译文显示在建议上方。仅修改勾选的行。')
    const panel=node('div',null,'libReviewList')
    const head=node('label',null,'libReviewToggle'),all=node('input'),count=node('span')
    all.type='checkbox'
    head.append(all,count)
    panel.append(head)
    function update(){
      const n=ticks.filter(t=>t.checked).length
      all.checked=n===ticks.length
      all.indeterminate=n>0&&!all.checked
      count.textContent='全选　已选 '+n+' / '+items.length+' 项'
    }
    const ticks=items.map(r=>{
      const line=node('label'),tick=node('input'),text=node('span',r.text),zh=node('span')
      tick.type='checkbox'
      tick.checked=replacing||!r.zh
      text.prepend(node('del',r.book.name+(r.dup?' · 重复行':'')))
      if(!replacing&&r.zh)zh.append(node('del',r.zh))
      zh.append(node('strong',r.hint))
      line.append(tick,text,zh)
      panel.append(line)
      return tick
    })
    panel.addEventListener('change',e=>{
      if(e.target===all)ticks.forEach(t=>t.checked=all.checked)
      update()
    })
    $('libFields').append(panel)
    update()
    all.focus()
  }
  function ask(title,detail,fn,ok='确认'){
    dialog(title,[],fn,ok,detail)
  }
  function checkName(name,skip){
    safeName(name)
    if(db.books.some(b=>b!==skip&&[b.name,b.original].some(s=>s?.toLowerCase()===name.toLowerCase())))throw Error('该名称已被使用')
  }
  function bookDialog(book,parentPath=destination()){
    const fields=[['name','词库名（无需 .txt）',book?.name],['folder','所属目录',book?.folder??parentPath,folderOptions()]]
    if(book?.rev)fields.push(['action','操作','rename',[['rename','重命名'],['archive','归档到本地备份，移出列表']]])
    dialog(book?'管理词库':'新建词库',fields,({name,action,folder})=>{
      name=name.replace(/\.txt$/i,'')
      checkName(name,book)
      if(action==='archive'&&book.original!==book.name)throw Error('请先保存重命名的词库')
      mutate(()=>{
        if(book){
          if(action==='archive'){
            book.archive=true
            active='*'
          }else {
            remapTreeOrder(key=>key===book.name?name:key)
            active=book.name=name
            book.folder=folder
          }
          book.changed=true
        }else{
          db.books.push({name,folder,rows:[],changed:true})
          active=name
        }
        treeChanged();reveal(folder)
        lastBook=current()?.name||books()[0]?.name||''
        mode='all';q.value=''
      })
    },'应用','应用后会自动保存。')
  }
  const options=()=>books().map(b=>[b.name,bookPath(b)]).sort((a,b)=>a[1].localeCompare(b[1],'zh-CN'))
  const defaultBook=()=>current()?.name||(activeFolder()?books().find(b=>inside(b.folder,activeFolder()))?.name:lastBook)||''
  function entryDialog(r=null,draft=null){
    if(!r&&(!books().length||activeFolder()&&!defaultBook())){bookDialog();return}
    let confirmedDuplicate
    const fields=[]
    if(!r)fields.push(['book','保存到',defaultBook(),options()])
    if(!r)fields.push(['group','多行原文的用法','rows',[['rows','每行一个词条'],['tags','一个中文名对应多个标签']]])
    const original=r&&r.text?partsOf(r).join('\n'):draft?.[0]||''
    fields.push(['source',r?'原文（每行一个标签，行内逗号保留）':'原文（可留空，稍后补英文）',original,'area'],
      ['zh','中文译文（可选）',draft?.[1]||r?.zh||'','area'])
    const info=r?.book.rows[r.i][2]||{}
    fields.push(['aliases','别名（逗号分隔）',info.aliases?.join(', ')],['note','备注',info.note],['star','收藏',info.starred?'yes':'no',[['no','未收藏'],['yes','★ 我的收藏']]])
    dialog(r?'编辑词条 · '+r.book.name:'添加词条',fields,({book,source,zh,aliases,note,star,group})=>{
      const parts=r||group==='tags'?clean(source):[]
      if(parts.length)source=parts.join(', ')
      const attributes=()=>({parts:parts.length>1?parts:undefined,aliases:aliases.split(/[,，]/).map(v=>v.trim()).filter(Boolean),note,starred:star==='yes'})
      const lines=clean(source), translations=zh.split(/\r?\n/)
      if(!source&&zh)lines.push('')
      if(!lines.length||r&&lines.length!==1)throw Error('请输入有效原文，编辑单条时仅支持一行')
      if(lines.length>1&&zh&&translations.length!==lines.length)throw Error('多条原文和译文的行数应一致')
      const dest=r?.book||books().find(b=>b.name===book)
      if(!dest)throw Error('请选择词库')
      if(source&&(!r||source!==r.text)){
        const existing=new Map(dest.rows.map(row=>[row[0],row[1]]))
        let duplicates=0
        for(const [i,s] of lines.entries()){
          const t=lines.length===1?zh:translations[i]||''
          if(existing.has(s)){
            duplicates++
          }
          existing.set(s,t)
        }
        if(duplicates&&confirmedDuplicate!==JSON.stringify([book,source,zh])){
          confirmedDuplicate=JSON.stringify([book,source,zh])
          throw Error('有 '+duplicates+' 行原文重复。要保留为独立词条，请再次点击「应用」。')
        }
      }
      mutate(()=>{
        if(r){
          dest.rows[r.i]=[source,zh,{...info,...attributes()}]
          if(dest.stale)dest.stale=dest.stale.filter(k=>k!==source)
        }else{
          lines.forEach((line,i)=>dest.rows.push([line,lines.length===1?zh:translations[i]||'',{id:crypto.randomUUID(),...attributes()}]))
          active=lastBook=dest.name
          mode='all';q.value=''
        }
        dest.changed=true
      })
      if(!r)select(filtered.length-1)
    },'应用',r?.dup?'只修改当前词条。':'')
  }
  function canMove(){
    return desktop&&current()&&!q.value&&mode==='all'&&$('libSort').value==='natural'&&!inline&&!busy
  }
  function reorder(r,at){
    if(!canMove()||r.book!==current())return
    const book=r.book
    const dest=Math.max(0,Math.min(at,book.rows.length-1))
    if(dest===r.i)return
    mutate(()=>{book.rows.splice(dest,0,...book.rows.splice(r.i,1));book.changed=true},'已调整原文顺序 · Ctrl+Z 撤销')
    select(dest)
    list.focus({preventScroll:true})
  }
  function decorateRow(row,r,i){
    const stale=r.book.stale?.includes(r.text)||/[a-z]{2}/i.test(r.zh)
    const dot=node('span',null,'deskDot'+(!r.text?' stale':r.zh?(stale?' stale':' ok'):''))
    const status=!r.text?'待补英文':!r.zh?'未译':stale?'原文已修改或译文含英文，请复核':'已翻译'
    dot.title=status+' · 选择单个词库并恢复原始顺序即可拖拽'
    dot.setAttribute('aria-label',status)
    row.prepend(dot)
    row.draggable=true
    dot.title=status+' · 拖到左侧词库可移动，单库原始顺序下可拖动排序'
    row.addEventListener('dragstart',e=>{
      if(!editable()||e.target!==row){e.preventDefault();return}
      dragRow=r
      e.dataTransfer.effectAllowed='move'
      e.dataTransfer.setData('application/x-kano-row',String(i))
    })
    const reset=()=>row.classList.remove('dropBefore','dropAfter')
    const after=e=>e.clientY>row.getBoundingClientRect().top+row.offsetHeight/2
    row.addEventListener('dragover',e=>{
      if(!canMove()||!dragRow||dragRow===r)return
      e.preventDefault()
      e.dataTransfer.dropEffect='move'
      reset()
      row.classList.add(after(e)?'dropAfter':'dropBefore')
    })
    row.addEventListener('dragleave',reset)
    row.addEventListener('dragend',()=>{dragRow=null;for(const el of list.children)el.classList.remove('dropBefore','dropAfter')})
    row.addEventListener('drop',e=>{
      if(!dragRow)return
      e.preventDefault()
      reset()
      const from=dragRow
      dragRow=null
      if(from!==r)reorder(from,r.i+Number(after(e))-Number(from.i<r.i))
    })
  }
  function startInline(r,chinese){
    if(busy||modal)return
    const row=list.querySelector('[data-index="'+filtered.indexOf(r)+'"]')
    if(!row||inline)return
    jobs?.stop()
    const src=node('textarea'),zh=node('textarea'),msg=node('small','Enter 应用 · Esc 取消 · Tab 切换原文与中文')
    src.value=partsOf(r).join('\n');zh.value=r.zh
    msg.textContent+=' · Shift+Enter 新增同组标签'
    src.id='deskSrc';zh.id='deskZh'
    src.setAttribute('aria-label','行内编辑原文')
    zh.setAttribute('aria-label','行内编辑中文')
    src.spellcheck=zh.spellcheck=false
    const locked=[...$('libMain').children,...$('libWork').children,...$('libContent').children,...$('libBrowse').children,...list.children]
      .filter(el=>!el.contains(row))
    for(const el of locked)el.inert=true
    function finish(apply){
      const parts=clean(src.value),text=parts.join(', '),translation=zh.value.trim()
      if(apply&&(!text&&!translation||/[\r\n\0]/.test(text))){msg.textContent='至少填写一栏，原文须为单行';src.focus();return false}
      if(apply&&text&&text!==r.text&&r.book.rows.some(a=>a[0]===text)){
        msg.textContent='此原文已存在，请修改或取消';src.focus();return false
      }
      for(const el of locked)el.inert=false
      inline=null
      if(apply&&(text!==r.text||translation!==r.zh||parts.length!==partsOf(r).length)){
        mutate(()=>{
          r.book.rows[r.i]=[text,translation,{...r.info,parts:parts.length>1?parts:undefined}]
          const stale=new Set(r.book.stale)
          if(r.text&&text!==r.text&&translation&&translation===r.zh)stale.add(text)
          else stale.delete(text)
          r.book.stale=[...stale]
          r.book.changed=true
        },'词条已更新')
      }else{
        const top=list.scrollTop
        render();list.scrollTop=top
      }
      list.focus({preventScroll:true})
      return true
    }
    inline={finish,src,zh}
    row.classList.add('deskEditing')
    row.draggable=false
    row.replaceChildren(...(box.classList.contains('zhFirst')?[zh,src]:[src,zh]),button('应用',()=>finish(true),'Enter','libPrimary'),button('取消',()=>finish(false),'Esc'),msg)
    if(r.dup)msg.textContent+=' · 同原文词条可单独编辑'
    const focus=chinese?zh:src
    focus.focus();focus.select()
    row.scrollIntoView({block:'nearest'})
  }
  function edit(r,chinese=false){
    if(!r)return
    if(desktop)startInline(r,chinese)
    else entryDialog(r)
  }
  function remove(values=selected()){
    if(!values.length)return
    ask('移除所选内容','将移除 '+values.length+' 项，应用后仍可撤销。',()=>mutate(()=>eraseRows(values)),'移除')
  }
  function eraseRows(values){
    for(const row of [...values].sort((a,b)=>b.i-a.i)){
      row.book.rows.splice(row.i,1)
      row.book.changed=true
    }
  }
  async function offline(){
    const values=checked.size?selected().filter(r=>r.text):filtered.filter(r=>!r.zh)
    if(!values.length){announce('当前结果都已有译文，勾选后可重新查词');return}
    busy=true;updateState();announce('正在查本地词典…')
    try{
      const {translations}=await call('offline',{lines:values.map(r=>r.text)})
      announce('离线词典命中 '+translations.filter(Boolean).length+' / '+values.length+' 行')
      review(values.map((r,i)=>({...r,hint:translations[i]})),'核对离线翻译')
    }catch(e){fail(e)}
    finally{busy=false;updateState()}
  }
  function moveRows(values,b,move){
    if(!b||!values.length||values.some(r=>r.book===b))throw Error('请选择不同的词库')
    mutate(()=>{
      for(const r of values)b.rows.push([r.text,r.zh,move?r.info:{...r.info,id:crypto.randomUUID(),count:0,recent:0}])
      b.changed=true
      if(move)eraseRows(values)
      reveal(b.folder);active=lastBook=b.name;mode='all';q.value='';$('libSort').value='natural'
    },(move?'移动':'复制')+'了 '+values.length+' 条至 '+bookPath(b)+' · Ctrl+Z 撤销')
    select(filtered.length-1)
  }
  function transfer(){
    const values=selected()
    if(!values.length)return
    dialog('复制或移动词条',[['dest','目标词库','',options()],['action','操作','copy',[['copy','复制'],['move','移动']]]],({dest,action})=>{
      moveRows(values,books().find(x=>x.name===dest),action==='move')
    },'应用','已选 '+values.length+' 条')
  }
  function deduplicate(){
    const b=current()
    if(!b){announce('请先在左侧选择一个文本词库',true);return}
    const seen=new Set(), keep=b.rows.filter(([s,t,m])=>{
      const key=JSON.stringify([s,t,m?.aliases||[],m?.note||'',!!m?.starred])
      return !seen.has(key)&&seen.add(key)
    })
    if(keep.length===b.rows.length){announce('没有重复词条');return}
    ask('去除重复行','将移除 '+(b.rows.length-keep.length)+' 行，保留译文、别名、备注或收藏状态不同的词条。',()=>{
      mutate(()=>{b.rows=keep;b.changed=true})
    },'去重')
  }
  function replaceText(){
    const source=checked.size?selected():filtered
    dialog('批量替换',[['before','查找原文'],['after','替换为']],({before,after})=>{
      if(!before)throw Error('请输入待替换文字')
      const pattern=new RegExp(before.replace(/[.*+?^$(){}|[\]\\]/g,'\\$&'),'giu')
      const changed=source.map(r=>{
        const parts=partsOf(r).map(tag=>tag.replace(pattern,()=>after).trim()).filter(Boolean)
        return {...r,hint:parts.join(', '),newParts:parts.length>1?parts:undefined}
      }).filter(r=>r.hint!==r.text)
      if(!changed.length)throw Error('没有匹配的原文')
      if(changed.some(r=>!r.hint))throw Error('替换后将出现空行，请另行移除')
      reviewChanges('预览批量替换',changed,true)
    },'预览','范围为'+(checked.size?'已勾选':'当前搜索结果')+'的 '+source.length+' 条原文，不区分大小写。')
  }

  function csvRows(s){
    const rows=[]
    let col='', row=[], quoted=false
    for(let i=0;i<=s.length;i++){
      const c=s[i]
      if(c==='"'){
        if(quoted&&s[i+1]==='"'){col+='"';i++}
        else quoted=!quoted
      }else if(!quoted&&(c===','||c==='\n'||c==='\r'||i===s.length)){
        row.push(col.trim());col=''
        if(c!==','){
          if((row[0]||row[1]) && !(rows.length===0&&/^(English|原文)$/i.test(row[0])&&/^(Chinese|中文)$/i.test(row[1])))rows.push([row[0],row[1]||''])
          row=[]
        }
      }else col+=c
    }
    if(quoted||rows.some(([s])=>/[\r\n]/.test(s)))throw Error('CSV 引号或换行有误')
    return rows
  }
  function importFile(){
    dialog('导入文本或双语 CSV',[['file','选择 TXT 或 CSV','','file'],['book','添加到',current()?.name||'',[['','新建词库'],...options()]],['folder','新词库所属目录',destination(),folderOptions()],['newName','新词库名称（留空使用文件名）']],async({file,book,folder,newName})=>{
      if(!file||!/\.(csv|txt)$/i.test(file.name))throw Error('请选择 TXT 或 CSV 文件')
      const name=newName||file.name.replace(/\.(csv|txt)$/i,'')
      if(!book)checkName(name)
      if(file.size>24*1024*1024)throw Error('文件过大，请分批导入')
      const raw=await file.arrayBuffer(), head=new Uint8Array(raw)
      const encoding=head[0]===0xff&&head[1]===0xfe?'utf-16le':head[0]===0xfe&&head[1]===0xff?'utf-16be':'utf-8'
      let text
      try{text=new TextDecoder(encoding,{fatal:true}).decode(raw)}
      catch{text=new TextDecoder('gb18030',{fatal:true}).decode(raw)}
      const lines=/\.csv$/i.test(file.name)?csvRows(text):clean(text).map(s=>[s,''])
      if(!lines.length)throw Error('文件中没有有效行')
      const b=book?books().find(x=>x.name===book):{name,folder,rows:[]}
      mutate(()=>{
        if(!book){db.books.push(b);treeChanged()}
        reveal(b.folder)
        b.rows=b.rows.concat(lines);b.changed=true;active=lastBook=b.name;mode='all';q.value=''
      },'导入 '+lines.length+' 条')
    },'导入','TXT 每行一条，CSV 首列为原文，第二列为译文。')
    const toggle=()=>{for(const id of ['lib-folder','lib-newName'])$(id).parentElement.hidden=!!$('lib-book').value}
    $('lib-book').onchange=toggle;toggle()
  }
  function download(csv){
    const values=checked.size?selected():filtered
    if(!values.length)return
    const quote=s=>'"'+s.replaceAll('"','""')+'"'
    if(!csv&&values.some(r=>!r.text)){
      if(!values.some(r=>r.text))return announce('没有可导出的原文，请选择双语 CSV')
      announce('TXT 会跳过待补英文的词条，双语 CSV 可保留全部词条')
    }
    const data=csv?'\ufeffEnglish,Chinese\r\n'+values.map(r=>quote(r.text)+','+quote(r.zh)).join('\r\n'):values.map(r=>r.text).filter(Boolean).join('\n')
    if(desktop)return desktop.download($('libScope').textContent+(csv?'.csv':'.txt'),data+'\n',csv?'text/csv;charset=utf-8':'text/plain;charset=utf-8')
    const a=node('a')
    a.download=$('libScope').textContent+(csv?'.csv':'.txt')
    a.href=URL.createObjectURL(new Blob([data+'\n'],{type:csv?'text/csv;charset=utf-8':'text/plain;charset=utf-8'}))
    a.click()
    setTimeout(()=>URL.revokeObjectURL(a.href),60000)
  }
  function compare(){
    const b=current()
    if(!b||books().length<2){announce('请先从左侧选择要比较的文本词库');return}
    const others=options().filter(([name])=>name!==b.name)
    dialog('比较或合并词库',[['other','对照词库',others[0][0],others],['action','操作','compare',[['compare','查看差异'],['merge','合并缺少的词条到当前词库']]]],({other,action})=>{
      const otherRows=books().find(x=>x.name===other).rows
      const key=([s,t])=>s||'\0'+t
      const existing=new Set(b.rows.map(key)), incoming=new Set(otherRows.map(key))
      const added=otherRows.filter(r=>!existing.has(key(r))&&existing.add(key(r)))
      const missing=b.rows.filter(r=>!incoming.has(key(r)))
      if(action==='compare'){
        const diff=['仅「'+other+'」有 '+added.length+' 条',...added.map(r=>'+ '+r[0]),'','仅「'+b.name+'」有 '+missing.length+' 条',...missing.map(r=>'- '+r[0])].join('\n')
        setTimeout(()=>dialog('差异预览',[['diff','按原文比较',diff,'area']],null,'关闭'),0)
      }else if(added.length){
        mutate(()=>{b.rows=b.rows.concat(added.map(([s,t,info])=>[s,t,{...info,id:crypto.randomUUID(),count:0,recent:0}]));b.changed=true},'合并了 '+added.length+' 条')
      }else announce('当前词库已包含全部词条')
    },'继续')
  }
  function stats(){
    const counts=new Map()
    for(const r of filtered)for(const s of r.text.split(',').map(s=>s.trim()).filter(Boolean))counts.set(s,(counts.get(s)||0)+1)
    const text=[...counts].sort((a,b)=>b[1]-a[1]).map(([s,n])=>n+'    '+s).join('\n')
    dialog('标签频率',[['stats',counts.size+' 个不同标签，按逗号统计',text,'area']],null,'关闭')
  }
  function scheduleSave(){
    clearTimeout(saveTimer)
    if(dirty)saveTimer=setTimeout(save,350)
  }
  function save(){
    if(!dirty||busy)return
    if(inline||modal||submitting){scheduleSave();return}
    return sync(true)
  }
  function reload(){
    if(dirty)dialog('词库有待保存的修改',[
      ['action','操作','retry',[['retry','重试保存'],['reload','放弃修改并重新载入']]]
    ],({action})=>{if(action==='retry')scheduleSave();else return sync()},'应用')
    else sync()
  }
  function random(){
    if(!filtered.length)return
    checked.clear()
    select(Math.floor(Math.random()*filtered.length))
    render()
    select(cursor)
    announce('已随机选中一条，可继续抽取或加入收集篮')
  }
  function manage(){
    if(activeFolder())folderDialog(activeFolder())
    else bookDialog(current())
  }
  function onClick(id,fn){on($(id),'click',()=>fn())}
  const add=()=>entryDialog()
  const handlers={
    libExit:close,libReload:reload,libCancel:dismiss,
    libEdit:()=>rowNow()&&entryDialog(rowNow()),libDelete:remove,libAdd:add,libManage:manage,
    libBack:()=>select((page-1)*pageSize),libNext:()=>select((page+1)*pageSize),
    libRandom:random,libChecked:()=>{checked.clear();render()},
    libCopy:copy,libCollect:()=>addBasket(selected()),libInsert:insert,
    libTranslate:toTranslation,libFind:()=>showFind(rowNow()?.text||q.value),
    libBasketCopy:()=>copy(basket),libBasketInsert:()=>insert(basket),
    libBasketEdit:arrangeBasket,libBasketClear:()=>{basket=[];addBasket([])},
    libUndo:()=>undo(history,future),libRedo:()=>undo(future,history)
  }
  for(const [id,fn] of Object.entries(handlers))onClick(id,fn)
  onClick('libReview',()=>review())
  for(const btn of $('libFilters').querySelectorAll('[data-mode]'))on(btn,'click',()=>{
    mode=btn.dataset.mode
    filter()
    focusQuery()
  })
  on(form,'submit',e=>{e.preventDefault();submit?.()})
  on($('libAll'),'change',()=>{
    for(const r of filtered)if($('libAll').checked)checked.add(r);else checked.delete(r)
    render()
  })
  on(q,'input',e=>{if(!e.isComposing)filter()})
  on(q,'compositionend',()=>{if(lastFilter!==q.value)filter()})
  on($('libRule'),'change',filter)
  on($('libSort'),'change',filter)
  on($('libPage'),'change',()=>select(Number($('libPage').value)*pageSize))
  on($('libTools'),'change',e=>{
    const tool=e.target.value
    e.target.value=''
    const actions={offline,transfer,replaceText,deduplicate,importFile,compare,stats,txt:()=>download(false),csv:()=>download(true)}
    actions[tool]?.()
  })
  on(box,'wheel',e=>e.stopPropagation())
  on(window,'beforeunload',e=>{if(dirty){e.preventDefault();e.returnValue=''}})
  try{
    const stored=JSON.parse(localStorage.getItem('kqt.tagUsage')||'{}')
    useMap=stored.useMap||{};lastUse=stored.lastUse||{}
  }catch{}
  return {
    layout,
    ownsTab:e=>e.composedPath().includes(tab),
    blocked:()=>!!(busy||dirty||inline||modal),
    pauseTranslation(){jobs?.stop()},
    afterExternalSave(){if(!busy&&!dirty&&!inline&&!modal&&db)return sync(false,true)},
    suspend(){jobs?.stop();workflow?.suspend()},
    dispose(){clearTimeout(saveTimer);if(dirty&&editable()&&!inline&&!modal)void save();jobs?.stop();workflow?.suspend();removeDivider?.();regexStop?.();tabObserver.disconnect();sizeObserver.disconnect();tab.remove();style.remove()},
    hide(){box.hidden=true;tab.setAttribute('aria-selected','false')},
    async show(el,selectedText,draft){
      workflow?.resume()
      if(inline){inline.src.focus();return}
      tab.setAttribute('aria-selected','true')
      targetNode=desktop?null:resolveTarget(el)
      field=targetNode?el:null
      target=field?{value:el.value,start:el.selectionStart,end:el.selectionEnd}:null
      if(modal){$('libOK').focus();return}
      if(selectedText.trim()&&!selectedText.includes('\n')&&selectedText.length<120)q.value=selectedText.trim()
      if(!dirty&&!busy)await sync(false,true)
      else if(db)resumeView()
      if(box.hidden)return
      if(draft&&db&&!busy){
        const ref=translatedRow
        const book=books().find(b=>b.name===ref?.name && b.rev===ref.rev)
        const original=book?.rows[ref.index]
        const match=original && original[0]===ref.text && (ref.pending?draft[1]===ref.pending&&original[1]===ref.pending:draft[0]===ref.text)
        entryDialog(match?{book,i:ref.index,text:ref.text,zh:original[1]}:null,draft)
        translatedRow=null
        return
      }
      translatedRow=null
      if(!busy&&db)focusQuery()
      else $(desktop?'libReload':'libExit').focus()
    },
    keydown(e){
      const key=e.key?.toLowerCase()
      const consume=()=>{e.preventDefault();e.stopImmediatePropagation();return true}
      if(treeMenu){
        if(key==='escape'){closeTreeMenu();return consume()}
        if(key==='enter'||key===' ')return false
        closeTreeMenu()
      }
      if(e.isComposing)return false
      if(inline){
        if(key==='escape'){inline.finish(false);return consume()}
        if(e.ctrlKey&&key==='s'){if(inline.finish(true))save();return consume()}
        if(key==='enter'&&!e.shiftKey&&[inline.src,inline.zh].includes(ui.activeElement)){inline.finish(true);return consume()}
        if(e.ctrlKey&&['f','n','r'].includes(key)||e.altKey&&key==='s')return consume()
        return false
      }
      if(modal){
        if(key==='escape'){if(!busy&&!submitting)dismiss();return consume()}
        if(e.ctrlKey&&key==='enter'){if(!busy)submit?.();return consume()}
        if(e.altKey&&['s','w'].includes(key)||e.ctrlKey&&['s','f','enter'].includes(key))return consume()
        return false
      }
      if(key==='escape'){
        if(desktop){q.value='';mode='all';filter();focusQuery()}
        else close()
        return consume()
      }
      if(!editable())return false
      if(e.altKey&&key==='w'||e.ctrlKey&&key==='f'){focusQuery();return consume()}
      if(e.ctrlKey&&key==='s'){save();return consume()}
      if(e.ctrlKey&&key==='n'){add();return consume()}
      if(e.ctrlKey&&key==='r'){random();return consume()}
      if(e.altKey&&key==='s'){toTranslation();return consume()}
      const focused=ui.activeElement
      if(e.ctrlKey&&key==='z'&&(focused!==q||!q.value)){e.shiftKey?undo(future,history):undo(history,future);return consume()}
      if(focused!==q&&focused!==list)return false
      if(desktop&&e.altKey&&['arrowup','arrowdown'].includes(key)){
        if(canMove()&&rowNow())reorder(rowNow(),cursor+(key==='arrowup'?-1:1))
        else announce('请先选择单个词库，清空筛选并恢复原始顺序')
        return consume()
      }
      if(desktop&&focused===list&&key==='a'&&e.ctrlKey){$('libAll').click();return consume()}
      if(key==='f2'){edit(rowNow());return consume()}
      if(key==='pageup'||key==='pagedown'){select(cursor+(key==='pagedown'?pageSize:-pageSize));return consume()}
      if(key==='arrowdown'||key==='arrowup'){select(cursor+(key==='arrowdown'?1:-1));return consume()}
      if(key==='enter'){
        if(e.ctrlKey&&!desktop)insert()
        else if(e.shiftKey)addBasket(selected())
        else copy()
        return consume()
      }
      if(focused===list&&key==='delete'){remove();return consume()}
      return false
    }
  }
}

