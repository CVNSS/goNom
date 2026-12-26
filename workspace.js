const original=$('original'),converter=$('converter'),editor=document.querySelector('main')
const example='Tiên học lễ, hậu học văn.\nHọc sinh nghiên cứu văn học Việt Nam.'
let tokens=[],active=null
function openEditor(){
 hideImage();
 converter.hidden=true
 editor.hidden=false
 $('convertTab').classList.remove('on')
 $('subtitle').textContent='Nhập âm Quốc ngữ, chọn chữ và soạn văn bản.'
}
$('convertTab').onclick=()=>{
 hideImage();
 editor.hidden=true
 converter.hidden=false
 tabs.forEach(t=>t.classList.remove('on'))
 $('convertTab').classList.add('on')
 $('subtitle').textContent='Chuyển đoạn văn, đối chiếu và hiệu đính từng chữ.'
}
function storeDraft(){
 const changes=tokens.flatMap((t,i)=>t.reviewed?[[i,t.raw,t.value]]:[])
 try{localStorage.setItem('gn.converter3',JSON.stringify({text:original.value,changes,ai:$('ai').checked,split:$('split').checked}))}
 catch{$('status').textContent='Không thể lưu bản nháp chuyển đoạn'}
}
function update(){
 const words=tokens.filter(t=>t.options)
 const pending=words.filter(t=>!t.reviewed&&t.options.length>1).length
 const unknown=words.filter(t=>!t.reviewed&&!t.options.length).length
 $('stats').textContent=tokens.length?pending+' cụm cần chọn · '+unknown+' chưa rõ':''
 $('out').textContent=renderText(tokens)
 $('length').textContent=Array.from(original.value).length+' ký tự'
 $('printSource').textContent=original.value
 for(const id of ['wordExport','copyResult','export','print','send'])$(id).disabled=!tokens.length
 storeDraft()
}
function styleToken(t,b){
 b.className=t.reviewed?'done':!t.options.length?'unknown':t.options.length>1?'ambiguous':''
 b.firstChild.textContent=t.value
}
function resolve(value){
 if(!active||!value)return
 const {t,b}=active
 t.reviewed=true
 t.value=value
 styleToken(t,b)
 $('edit').hidden=true
 active=null
 update()
}
function editToken(t,b){
 active?.b.classList.remove('active')
 active={t,b}
 b.classList.add('active')
 $('edit').hidden=false
 $('word').textContent=t.raw+' · '+t.options.length+' cách viết'
 $('custom').value=''
 $('variants').replaceChildren()
 for(const e of t.options){
  const option=document.createElement('button'),glyph=document.createElement('b')
  glyph.textContent=e.char
  option.append(glyph,e.source+' · '+Array.from(e.char,c=>'U+'+c.codePointAt(0).toString(16).toUpperCase()).join(' '))
  option.title=e.meaning
  option.onclick=()=>resolve(e.char)
  $('variants').append(option)
 }
 $('edit').scrollIntoView({block:'nearest'})
}
function run(changes=[]){
 active=null
 $('edit').hidden=true
 tokens=original.value.trim()?convert(original.value,$('ai').checked,$('split').checked):[]
 for(const [i,raw,value] of changes){
  const t=tokens[i]
  if(t?.options&&t.raw===raw&&typeof value==='string')Object.assign(t,{value,reviewed:true})
 }
 const frag=document.createDocumentFragment()
 for(const t of tokens){
  if(!t.options)continue
  const b=document.createElement('button')
  b.append(document.createElement('b'),t.raw)
  styleToken(t,b)
  b.onclick=()=>editToken(t,b)
  frag.append(b)
 }
 $('tokens').replaceChildren(frag)
 update()
}
original.oninput=()=>{
 tokens=[];active=null
 $('tokens').replaceChildren()
 $('edit').hidden=true
 update()
}
original.onkeydown=e=>{
 if((e.ctrlKey||e.metaKey)&&e.key==='Enter'){e.preventDefault();$('run').click()}
}
$('run').onclick=()=>{
 if(!original.value.trim())return notify('Nhập đoạn văn cần chuyển')
 run(tokens.flatMap((t,i)=>t.reviewed?[[i,t.raw,t.value]]:[]))
}
$('erase').onclick=()=>{
 if(original.value&&!confirm('Xóa đoạn văn và các hiệu đính?'))return
 original.value='';run();original.focus()
}
$('demo').onclick=()=>{
 if(original.value&&!confirm('Thay văn bản và các hiệu đính bằng đoạn mẫu?'))return
 original.value=example;run()
}
$('keep').onclick=()=>resolve(active.t.raw)
$('apply').onclick=()=>resolve($('custom').value.trim())
$('custom').onkeydown=e=>{if(e.key==='Enter'&&!e.isComposing)$('apply').click()}
$('copyResult').onclick=async()=>{
 try{await navigator.clipboard.writeText($('out').textContent);notify('Đã sao chép bản chuyển')}
 catch{window.getSelection().selectAllChildren($('out'));notify('Nhấn Ctrl+C để sao chép')}
}
$('send').onclick=()=>{
 remember()
 doc.value+=(doc.value?'\n':'')+$('out').textContent
 persist();tabs[0].click()
 doc.focus();doc.selectionStart=doc.selectionEnd=doc.value.length
}
$('print').onclick=()=>window.print()
$('export').onclick=()=>{
 const rows=tokens.filter(t=>t.options).map(t=>[
  t.raw,t.value,t.reviewed?'Đã duyệt':!t.options.length?'Chưa có':t.options.length>1?'Nhiều cách viết':'Gợi ý',
  t.options.find(e=>e.char===t.value)?.source||'Người dùng / nguyên văn',
  t.options.map(e=>e.char).join(' / ')
 ].join('\t'))
 const text=['goNom 3.0 · Nôm Na Việt · Unihan 15.1 · Bản chuyển theo âm','QUỐC NGỮ',original.value,'HÁN NÔM',renderText(tokens),'ĐỐI CHIẾU','Âm\tChữ\tTrạng thái\tNguồn\tCác phương án',...rows].join('\n')
 const a=document.createElement('a')
 a.download='goNom-doi-chieu.txt'
 a.href=URL.createObjectURL(new Blob(['\uFEFF',text],{type:'text/plain;charset=utf-8'}))
 a.click();setTimeout(()=>URL.revokeObjectURL(a.href),1500)
}
let draft
try{
 draft=JSON.parse(localStorage.getItem('gn.converter3'))
 if(!draft){
  draft=JSON.parse(localStorage.getItem('gn.converter2'))
  if(draft?.changes?.length){
   draft.split=true
   notify('Đã giữ bản nháp cũ riêng. Kiểm tra lại cách tách âm trong bản 3.0.')
  }
 }
}catch{}
$('ai').checked=draft?.ai??true
$('split').checked=draft?.split??false
original.value=draft?.text??example
run(draft?.changes)
