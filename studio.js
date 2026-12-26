function hideImage(){
 $('ocr').hidden=true
 $('ocrTab').classList.remove('on')
 $('splitLabel').hidden=false
 $('ai').parentElement.hidden=false
}
$('ocrTab').onclick=()=>{
 editor.hidden=converter.hidden=true
 $('ocr').hidden=false
 $('splitLabel').hidden=$('ai').parentElement.hidden=true
 tabs.forEach(t=>t.classList.remove('on'))
 $('convertTab').classList.remove('on')
 $('ocrTab').classList.add('on')
 $('subtitle').textContent='Nhận dạng chữ in, sửa bản đọc và xuất Word song ngữ.'
}
async function copyText(value){
 if(!value)return notify('Ô chưa có nội dung')
 try{await navigator.clipboard.writeText(value)}
 catch{
  const tmp=document.createElement('textarea')
  tmp.value=value;document.body.append(tmp);tmp.select()
  const copied=document.execCommand('copy')
  tmp.remove()
  if(!copied)return notify('Trình duyệt chưa cho phép sao chép')
 }
 notify('Đã sao chép')
}
for(const el of document.querySelectorAll('[data-copy]'))el.onclick=()=>{
 const field=$(el.dataset.copy)
 copyText(field.value??field.textContent)
}
$('font').onchange=()=>{
 document.documentElement.style.setProperty('--han','"'+$('font').value+'", "Nom Na Tong", "NomNaTong", "Noto Serif TC", "Noto Serif CJK TC", SimSun, serif')
 if($('font').value!=='goNomLocal')try{localStorage.setItem('gn.font',$('font').value)}catch{}
}
try{$('font').value=localStorage.getItem('gn.font')||'Nom Na Tong'}catch{}
$('font').onchange()
$('ai').onchange=()=>{show();$('run').click()}
$('split').onchange=()=>{
 if(tokens.some(t=>t.reviewed)&&!confirm('Tách lại sẽ đặt lại phần hiệu đính. Tiếp tục?')){
  $('split').checked=!$('split').checked;return
 }
 run()
}
$('wordExport').onclick=()=>downloadWord(original.value,renderText(tokens),'goNom · Unihan 15.1 · Nôm Na Việt | '+tokens.filter(t=>t.reviewed).length+' mục đã duyệt')
$('editorWord').onclick=()=>downloadWord(transcribe(doc.value),doc.value,'goNom · Phiên âm tự động theo từ điển')
$('ocrWord').onclick=()=>downloadWord($('roman').value,$('recognized').value,'goNom · Nhận dạng từ ảnh và phiên âm')
$('reRead').onclick=()=>{$('roman').value=transcribe($('recognized').value)}
$('convertTab').addEventListener('click',()=>{$('splitLabel').hidden=false})
tabs.forEach(t=>t.addEventListener('click',()=>{$('splitLabel').hidden=true}))
$('actual').textContent=entries.length.toLocaleString('vi-VN')+' mục'
if(entries.length<132589)notify('Một phần từ điển chưa tải được. Hãy tải lại trang.')
$('copyPair').onclick=()=>copyText(active?.t.value)
$('loadFont').onclick=()=>$('fontFile').click()
let customFont
$('fontFile').onchange=async event=>{
 const file=event.target.files[0]
 if(!file)return
 try{
  const face=await new FontFace('goNomLocal',await file.arrayBuffer()).load()
  if(customFont)document.fonts.delete(customFont)
  document.fonts.add(face);customFont=face
  const menu=$('font')
  menu.querySelector('[value="goNomLocal"]')?.remove()
  menu.add(new Option(file.name,'goNomLocal'))
  menu.value='goNomLocal';menu.onchange()
  cache=null
  notify('Đã nạp phông cho phiên này')
 }catch{notify('Không đọc được phông. Thử tệp TTF, OTF hoặc WOFF.')}
}
