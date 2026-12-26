const doc=$('doc'),query=$('query'),tabs=[...document.querySelectorAll('nav button:not(#convertTab):not(#ocrTab)')]
let mode=0,selected=0,results=[],current=entries[0],timer,stars=new Set(),historyStack=[]
function notify(text){
 $('notice').textContent=text
 $('notice').hidden=false
 clearTimeout(timer)
 timer=setTimeout(()=>$('notice').hidden=true,2200)
}
try{
 doc.value=localStorage.getItem('gn.draft')||''
 stars=new Set(JSON.parse(localStorage.getItem('gn.stars')||'[]'))
}catch{}
function persist(){
 if($('transcript').textContent)$('transcript').textContent=transcribe(doc.value)
 $('count').textContent=Array.from(doc.value).length+' ký tự'
 try{
  localStorage.setItem('gn.draft',doc.value)
  localStorage.setItem('gn.stars',JSON.stringify([...stars]))
 }catch{$('status').textContent='Không thể lưu trên thiết bị'}
}
function remember(){
 historyStack.push(doc.value)
 if(historyStack.length>50)historyStack.shift()
}
doc.onbeforeinput=remember
doc.oninput=persist
$('undo').onclick=()=>{if(historyStack.length){doc.value=historyStack.pop();persist()}else notify('Chưa có thay đổi')}
$('clear').onclick=()=>{remember();doc.value='';persist()}
function insert(e){
 remember()
 doc.setRangeText(e.char,doc.selectionStart,doc.selectionEnd,'end')
 persist()
 query.value=''
 query.focus()
 show()
 details(e)
}
function details(e){
 current=e
 const meta=metadata.get(e.char)
 $('source').textContent=e.source+(meta?.[3]?' · '+meta[3]+' nét':'')+(meta?.[4]?' · Bộ số '+meta[4].split('.')[0]:'')
 $('glyph').textContent=e.char
 $('glyph').style.fontSize=105/Array.from(e.char).length+'px'
 $('reading').textContent=e.sound
 $('meaning').textContent=e.meaning
 $('unicode').textContent=Array.from(e.char,c=>'U+'+c.codePointAt(0).toString(16).toUpperCase()).join(' ')
 $('save').setAttribute('aria-pressed',stars.has(e.char))
 $('save').querySelector('svg').style.fill=stars.has(e.char)?'currentColor':'none'
 const pairs=curated.filter(other=>other.char!==e.char&&other.char.includes(e.char))
 $('related').textContent=pairs.length?'Cụm từ liên quan':'Gợi ý thường dùng'
 $('examples').replaceChildren()
 for(const item of (pairs.length?pairs.slice(0,5):[bySound.get('việt nam')[0],bySound.get('hán nôm')[0],bySound.get('học')[0]])){
  const b=document.createElement('button')
  b.className='chip'
  const glyph=document.createElement('b')
  glyph.textContent=item.char
  b.append(glyph,item.sound)
  b.onclick=()=>{if(mode===2)tabs[0].click();query.value=item.sound;show();query.select()}
  $('examples').append(b)
 }
}
function choose(i){
 selected=i
 if(mode===1){details(results[i]);highlight()}
 else insert(results[i])
}
function highlight(){
 Array.from($('choices').children).forEach((b,i)=>b.firstElementChild?.classList.toggle('picked',i===selected))
}
function previousSound(){
 if(!$('ai').checked||mode!==0)return ''
 const priorChar=Array.from(doc.value.slice(0,doc.selectionStart)).at(-1)
 return byChar.get(priorChar)?.[0]?.sound||''
}
function show(){
 selected=0
 results=mode===2?entries.filter(e=>stars.has(e.char)):search(query.value,previousSound())
 results=results.slice(0,mode===2?results.length:100)
 $('number').value=''
 $('howMany').textContent=results.length+' lựa chọn'
 const box=$('choices')
 box.replaceChildren()
 if(!results.length){
  box.textContent=mode===2?'Bấm ☆ trong Chi tiết chữ để lưu.':query.value.trim()?'Chưa tìm thấy trong từ điển.':'Thử nhập “tâm”, “trời” hoặc “việt nam”.'
  $('add').hidden=true
  return
 }
 results.forEach((e,i)=>{
  const b=document.createElement('button')
  b.title=e.sound+' — '+e.meaning
  b.textContent=e.char
  if(mode!==2)b.append(Object.assign(document.createElement('small'),{textContent:e.sound,style:'font:13px system-ui'}))
  if(mode!==2){
   const n=document.createElement('sup')
   n.textContent=i+1
   b.append(n)
  }
  b.onclick=()=>choose(i)
  b.onmouseenter=()=>{if(mode!==1)details(e)}
  b.onfocus=()=>{if(mode!==1)details(e)}
  const cell=document.createElement('div'),copy=document.createElement('button')
  cell.className='cell';b.className='candidate'
  copy.className='cellCopy'
  copy.setAttribute('aria-label','Sao chép '+e.char)
  copy.innerHTML='<svg viewBox="0 0 24 24"><path d="'+icons.copy+'"/></svg>'
  copy.onclick=()=>copyText(e.char)
  cell.append(b,copy);box.append(cell)
 })
 details(results[0]);highlight()
 $('add').hidden=mode!==1
}
const add=document.createElement('button')
add.id='add';add.className='primary';add.textContent='Chèn chữ'
add.onclick=()=>insert(current)
$('meaning').after(add)
$('save').onclick=()=>{
 if(stars.has(current.char))stars.delete(current.char)
 else stars.add(current.char)
 persist();details(current)
 if(mode===2)show()
}
tabs.forEach((tab,i)=>tab.onclick=()=>{
 openEditor()
 mode=i
 tabs.forEach((t,j)=>t.classList.toggle('on',i===j))
 $('label').textContent=['Âm Quốc ngữ','Tra âm hoặc chữ Hán Nôm','Chữ đã lưu'][i]
 query.parentElement.hidden=i===2
 $('hint').hidden=i!==0
 if(!query.value)query.value=current.sound
 show()
 if(i!==2)query.select()
})
query.oninput=show
query.onkeydown=event=>{
 if(event.isComposing||event.ctrlKey||event.altKey||event.metaKey||!results.length)return
 const key=event.key
 if(key==='ArrowRight'||key==='ArrowLeft'){
  event.preventDefault()
  selected=(selected+(key==='ArrowRight'?1:-1)+results.length)%results.length
  highlight();details(results[selected]);$('choices').children[selected].scrollIntoView({block:'nearest'})
 }else if(key==='Enter'){
  event.preventDefault();choose(selected)
 }else if(/^[0-9]$/.test(key)&&!/^u\+/i.test(query.value)){
  event.preventDefault();$('number').focus();$('number').value=key;previewNumber()
 }
}
function previewNumber(){
 const n=Number($('number').value)
 if(Number.isInteger(n)&&n>=1&&n<=results.length&&n<=100){
  selected=n-1;highlight();details(results[selected])
  $('choices').children[selected].scrollIntoView({block:'nearest'})
 }
}
$('number').oninput=previewNumber
$('number').onkeydown=e=>{
 if(e.key==='Enter')$('pick').click()
 if(e.key==='Escape'||(e.key==='Backspace'&&!e.target.value)){e.target.value='';query.focus()}
}
$('pick').onclick=()=>{
 const n=Number($('number').value)
 if(!/^([1-9]\d?|100)$/.test($('number').value)||!results[n-1]){
  $('number').select();return notify('Hãy chọn một số đang hiển thị')
 }
 choose(n-1)
}
$('reset').onclick=()=>{query.value='';show();query.focus()}
$('copy').onclick=async()=>{
 if(!doc.value)return notify('Văn bản còn trống')
 try{await navigator.clipboard.writeText(doc.value);notify('Đã sao chép')}
 catch{doc.select();notify('Nhấn Ctrl+C để sao chép')}
}
$('download').onclick=()=>{
 if(!doc.value)return notify('Văn bản còn trống')
 const a=document.createElement('a')
 a.href=URL.createObjectURL(new Blob([doc.value],{type:'text/plain;charset=utf-8'}))
 a.download='Han-Nom.txt';a.click()
 setTimeout(()=>URL.revokeObjectURL(a.href),1000)
}
$('help').onclick=()=>document.querySelector('dialog').showModal()
$('close').onclick=()=>document.querySelector('dialog').close()
persist();show()

// Return all known readings, retaining punctuation and unrecognized characters.
function transcribe(text){
 if(text.includes('\n'))return text.split('\n').map(transcribe).join('\n')
 const index=byChar
 const chars=Array.from(text),words=[]
 for(let i=0;i<chars.length;){
  let n=Math.min(maxGlyphs,chars.length-i)
  while(n>1&&!index.has(chars.slice(i,i+n).join('')))n--
  const key=chars.slice(i,i+n).join('')
  words.push(index.has(key)?index.get(key)[0].sound:key)
  i+=n
 }
 return words.join(' ').replace(/ +([,.!?。，])/g,'$1')
}
$('read').onclick=()=>{
 if(!doc.value)return notify('Hãy nhập văn bản trước')
 $('transcript').textContent=transcribe(doc.value)
}
