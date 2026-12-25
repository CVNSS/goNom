const entries=`tâm|心|Tim, lòng, tâm trí.
tâm|芯|Lõi, ruột bên trong.
tâm|忄|Bộ tâm đứng, thường ở bên trái chữ.
tâm|㣺|Dạng biến thể của bộ tâm.
tâm|伈|Dáng sợ hãi, lo lắng.
tâm|沁|Thấm vào, ngấm vào.
tâm hồn|心魂|Tâm tư và tình cảm.
an tâm|安心|Yên lòng.
thiện tâm|善心|Lòng tốt.
nhất tâm|一心|Một lòng.
việt nam|越南|Tên nước Việt Nam.
việt|越|Vượt qua, Việt.
việt|粵|Việt, vùng Quảng Đông.
nam|南|Phương nam.
nam|男|Người nam.
hán nôm|漢喃|Chữ Hán và chữ Nôm.
hán|漢|Chữ Hán, nhà Hán.
nôm|喃|Chữ Nôm.
quốc ngữ|國語|Ngôn ngữ quốc gia.
quốc|國|Nước, quốc gia.
ngữ|語|Lời nói, ngôn ngữ.
chữ|𡨸|Chữ viết (Nôm).
trời|𡗶|Bầu trời (Nôm).
người|𠊛|Con người (Nôm).
nước|渃|Nước (Nôm).
năm|𢆥|Năm tháng (Nôm).
một|𠬠|Số một (Nôm).
trăm|𤾓|Một trăm (Nôm).
trăm năm|𤾓𢆥|Trăm năm (Nôm).
thiên|天|Trời.
thiên|千|Một nghìn.
thiên|遷|Di chuyển.
địa|地|Đất.
nhân|人|Người.
nhân|仁|Lòng nhân ái.
nhân|因|Nguyên do.
nhân|姻|Quan hệ hôn nhân.
nhân|核|Hạt, lõi.
nhân nghĩa|仁義|Lòng nhân và lẽ phải.
nghĩa|義|Lẽ phải, nghĩa lý.
đức|德|Phẩm hạnh.
đạo|道|Đường, đạo lý.
đạo đức|道德|Phẩm chất và cách ứng xử.
văn|文|Văn chương.
văn|聞|Nghe.
học|學|Học tập.
văn học|文學|Nghệ thuật ngôn từ.
đại học|大學|Bậc đại học.
đại|大|Lớn.
học sinh|學生|Người đi học.
sinh|生|Sinh ra, sống.
minh|明|Sáng, rõ.
minh|鳴|Kêu, hót.
minh|銘|Khắc ghi.
nhật|日|Mặt trời, ngày.
nguyệt|月|Mặt trăng, tháng.
sơn|山|Núi.
thủy|水|Nước.
sơn thủy|山水|Núi và nước.
kim|金|Vàng, kim loại.
mộc|木|Cây, gỗ.
hỏa|火|Lửa.
thổ|土|Đất.
phúc|福|Điều may lành.
lộc|祿|Bổng lộc.
thọ|壽|Tuổi thọ.
phúc lộc thọ|福祿壽|Phúc lành, bổng lộc và tuổi thọ.
an|安|Yên ổn.
bình|平|Bằng phẳng, yên ổn.
bình an|平安|Yên lành.
hòa|和|Hòa thuận.
hòa bình|和平|Yên bình, không chiến tranh.
long|龍|Rồng.
long|隆|Thịnh vượng.
xuân|春|Mùa xuân.
hạ|夏|Mùa hè.
thu|秋|Mùa thu.
đông|冬|Mùa đông.
đông|東|Phương đông.
tây|西|Phương tây.
bắc|北|Phương bắc.
hà|河|Sông.
nội|內|Bên trong.
hà nội|河內|Tên thủ đô Hà Nội.
gia|家|Nhà.
gia đình|家庭|Gia đình.
tự|字|Chữ viết.
tự|寺|Chùa.
hán tự|漢字|Chữ Hán.
tình|情|Tình cảm.
yêu cầu|要求|Yêu cầu (cụm từ).
thiện|善|Tốt lành.
nhất|一|Một.
nhị|二|Hai.
tam|三|Ba.`.split('\n').map(line=>{
 const [sound,char,meaning]=line.split('|')
 return {sound,char,meaning}
})
function plain(s){return s.normalize('NFD').replace(/\p{M}/gu,'').replaceAll('đ','d')}
function telex(s){
 return s.split(' ').map(word=>{
 const n=word.normalize('NFD')
 const tone=['̀','́','̉','̃','̣'].findIndex(mark=>n.includes(mark))
 return plain(n.replace(/[̣̀́̉̃]/g,'').replace(/([aeo])̂/g,'$1$1').replace(/([auo])[̛̆]/g,'$1w').replaceAll('đ','dd'))+('fsrxj'[tone]||'')
 }).join(' ')
}
function search(raw){
 const q=raw.trim().toLowerCase().normalize().replace(/\s+/g,' ')
 if(!q)return []
 const exact=entries.filter(e=>[e.sound,e.char,telex(e.sound)].includes(q))
 if(q===plain(q))for(const e of entries)if(plain(e.sound)===q&&!exact.includes(e))exact.push(e)
 if(exact.length)return exact
 const loose=entries.filter(e=>plain(e.sound)===q)
 return loose.length?loose:entries.filter(e=>plain(e.sound).startsWith(plain(q))).slice(0,9)
}
const doc=$('doc'),query=$('query'),tabs=[...document.querySelectorAll('nav button')]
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
 $('glyph').textContent=e.char
 $('glyph').style.fontSize=105/Array.from(e.char).length+'px'
 $('reading').textContent=e.sound
 $('meaning').textContent=e.meaning
 $('unicode').textContent=Array.from(e.char,c=>'U+'+c.codePointAt(0).toString(16).toUpperCase()).join(' ')
 $('save').setAttribute('aria-pressed',stars.has(e.char))
 $('save').querySelector('svg').style.fill=stars.has(e.char)?'currentColor':'none'
 const pairs=entries.filter(other=>other.char!==e.char&&other.char.includes(e.char))
 $('related').textContent=pairs.length?'Cụm từ liên quan':'Gợi ý thường dùng'
 $('examples').replaceChildren()
 for(const item of (pairs.length?pairs:search('việt nam').concat(search('hán nôm'),search('học')))){
  const b=document.createElement('button')
  b.className='chip'
  const glyph=document.createElement('b')
  glyph.textContent=item.char
  b.append(glyph,item.sound)
  b.onclick=()=>{query.value=item.sound;show();query.select()}
  $('examples').append(b)
 }
}
function choose(i){
 selected=i
 if(mode===1){details(results[i]);highlight()}
 else insert(results[i])
}
function highlight(){
 Array.from($('choices').children).forEach((b,i)=>b.classList.toggle('picked',i===selected))
}
function show(){
 selected=0
 results=mode===2?entries.filter(e=>stars.has(e.char)):search(query.value)
 const box=$('choices')
 box.replaceChildren()
 if(!results.length){
  box.textContent=mode===2?'Bấm ☆ trong Chi tiết chữ để lưu.':query.value.trim()?'Chưa tìm thấy trong từ điển mẫu.':'Thử nhập “tâm”, “trời” hoặc “việt nam”.'
  $('add').hidden=true
  return
 }
 results.forEach((e,i)=>{
  const b=document.createElement('button')
  b.title=e.sound+' — '+e.meaning
  b.textContent=e.char
  if(i<9&&mode!==2){
   const n=document.createElement('sup')
   n.textContent=i+1
   b.append(n)
  }
  b.onclick=()=>choose(i)
  b.onmouseenter=()=>{if(mode!==1)details(e)}
  b.onfocus=()=>{if(mode!==1)details(e)}
  box.append(b)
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
  highlight();details(results[selected])
 }else if(key==='Enter'||/^[1-9]$/.test(key)){
  event.preventDefault()
  const i=key==='Enter'?selected:Number(key)-1
  if(results[i])choose(i)
 }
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
persist();show();query.focus({preventScroll:true});query.select()

// Return all known readings, retaining punctuation and unrecognized characters.
function transcribe(text){
 const index=new Map()
 for(const e of entries){
  if(!index.has(e.char))index.set(e.char,new Set())
  index.get(e.char).add(e.sound)
 }
 const chars=Array.from(text),words=[]
 for(let i=0;i<chars.length;){
  let n=Math.min(3,chars.length-i)
  while(n>1&&!index.has(chars.slice(i,i+n).join('')))n--
  const key=chars.slice(i,i+n).join('')
  words.push(index.has(key)?[...index.get(key)].join('/'):key)
  i+=n
 }
 return words.join(' ').replace(/ +([,.!?。，])/g,'$1')
}
$('read').onclick=()=>{
 if(!doc.value)return notify('Hãy nhập văn bản trước')
 $('transcript').textContent=transcribe(doc.value)
}
