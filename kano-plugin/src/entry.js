export default {
  activate(api) {
    let panel,link,disposed=false
    const store=makeStore(api,readingTable)
    async function configure(root,initialize){
      if(api.meta.isRemoteServer())throw Error('请切换至本机工作区')
      if(!root)return false
      const dir=root.replaceAll('\\','/').replace(/\/$/,'')
      if(!dir||!await api.fs.isDir(dir))throw Error('请选择可访问的词库文件夹')
      const txt=dir+'/txt'
      if(!await api.fs.exists(txt)){
        if(!initialize)throw Error('原词库目录不可用，请重新选择')
        if((await api.fs.listDir(dir)).length)throw Error('请选择空文件夹或包含 txt 子目录的词库目录')
        await api.fs.mkdir(txt)
      }
      if(!await api.fs.isDir(txt))throw Error('txt 必须是文件夹')
      if(initialize)await api.storage.set('libraryRoot',dir)
      if(disposed)return false
      libraryRoot=dir
      link=connectWordBridge(api,store,()=>panel?.library)
      link.choosePairing=async()=>{
        const file=await api.ui.openFile({title:'选择 Agent Bridge 的 .kano-agent-bridge/config.json',filters:[{name:'JSON',extensions:['json']}]})
        if(!file)return false
        if(!/[\\/]\.kano-agent-bridge[\\/]config\.json$/i.test(file))throw Error('请选择 .kano-agent-bridge 目录中的 config.json')
        await api.storage.set('bridgeFile',file)
        bridgeFile=file
        return true
      }
      return true
    }
    let problem=''
    const ready=Promise.all([api.storage.get('libraryRoot'),api.storage.get('bridgeFile')])
      .then(([root,file])=>{
        bridgeFile=file||''
        return configure(root,false)
      }).catch(error=>{problem=error.message})
    const component={
      name:'KanoPromptLibrary',
      setup(){
        const container=ref(null)
        async function attach(){
          await ready
          const el=container.value
          if(!el||disposed)return
          if(link){
            panel??=createPanel(api,link,store)
            panel.attach(el)
            return
          }
          const welcome=document.createElement('section')
          welcome.style.cssText='max-width:460px;margin:10vh auto;padding:28px;line-height:1.8'
          const title=document.createElement('h2')
          title.textContent='设置词库目录'
          const note=document.createElement('p')
          note.textContent=problem||'选择空文件夹开始使用，或选择已有词库中包含 txt 子目录的文件夹。'
          const button=document.createElement('button')
          button.textContent='选择词库目录'
          button.style.cssText='margin-top:16px;padding:8px 16px;border-radius:7px;background:#9fc7ff;color:#142238;cursor:pointer'
          button.onclick=async()=>{
            button.disabled=true
            try{
              const root=await api.ui.openDirectory({title:'选择词库数据目录'})
              if(root&&await configure(root,true)){
                welcome.remove()
                await attach()
              }
            }catch(error){note.textContent=error.message}
            finally{button.disabled=false}
          }
          welcome.append(title,note,button)
          el.replaceChildren(welcome)
        }
        onMounted(attach)
        onActivated(attach)
        onBeforeUnmount(()=>panel?.detach())
        return ()=>h('div',{ref:container,style:{position:'relative',width:'100%',height:'100%',minHeight:'370px'}})
      }
    }
    api.contribute.page({id:'desk',label:'词库',icon:'i-lucide-book-a',entry:'sidebar',component})
    api.onDispose(()=>{disposed=true;link?.dispose();panel?.destroy();panel=null})
  }
}
