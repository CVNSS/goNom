// Offline OCR for high-contrast horizontal type. Normalize each ink box to a
// grayscale 16x16 grid and compare it to locally rendered glyph prototypes.
function surface(width,height){
 const canvas=document.createElement('canvas')
 canvas.width=width;canvas.height=height
 const ctx=canvas.getContext('2d',{willReadFrequently:true})
 ctx.fillStyle='white';ctx.fillRect(0,0,width,height);ctx.fillStyle='black'
 return ctx
}
function ink(ctx){
 const {width:w,height:h}=ctx.canvas
 const rgb=ctx.getImageData(0,0,w,h).data,mask=new Uint8Array(w*h)
 for(let i=0;i<mask.length;i++)mask[i]=(rgb[4*i]+rgb[4*i+1]*2+rgb[4*i+2])<655?1:0
 return {w,h,mask}
}
function vector({mask,w},x,y,width,height){
 let l=x+width,r=x,t=y+height,b=y
 for(let j=y;j<y+height;j++)for(let i=x;i<x+width;i++)if(mask[j*w+i]){
  l=Math.min(l,i);r=Math.max(r,i);t=Math.min(t,j);b=Math.max(b,j)
 }
 if(r<l||b<t)return
 const code=new Float32Array(256)
 const dx=16/(r-l+1),dy=16/(b-t+1)
 for(let j=t;j<=b;j++)for(let i=l;i<=r;i++)if(mask[j*w+i]){
  const u=(i-l+.5)*dx-.5,v=(j-t+.5)*dy-.5
  for(let a=Math.floor(u);a<=u+1;a++)for(let d=Math.floor(v);d<=v+1;d++){
   if(a>=0&&a<16&&d>=0&&d<16)code[16*d+a]+=(1-Math.abs(u-a))*(1-Math.abs(v-d))
  }
 }
 const norm=Math.sqrt(code.reduce((s,x)=>s+x*x,0))
 for(let i=0;i<256;i++)code[i]/=norm
 return code
}
function ranges(arr,gap){
 const out=[]
 for(let i=0;i<arr.length;i++)if(arr[i]){
  if(!out.length||i-out.at(-1)[1]>gap)out.push([i,i+1])
  else out.at(-1)[1]=i+1
 }
 return out
}
function segment(img){
 const {w,h,mask}=img,rows=new Uint32Array(h)
 for(let i=0;i<mask.length;i++)rows[Math.floor(i/w)]+=mask[i]
 const lines=[]
 for(const [top,end] of ranges(rows,2)){
  const height=end-top
  if(height<5)continue
  const cols=new Uint32Array(w)
  for(let i=top;i<end;i++)for(let j=0;j<w;j++)cols[j]+=mask[i*w+j]
  const cells=[]
  for(const [x,r] of ranges(cols,Math.max(1,Math.floor(height*.05)))){
   const n=Math.max(1,Math.round((r-x)/height*.95))
   for(let k=0;k<n;k++){
    const l=x+Math.round(k*(r-x)/n)
    const v=vector(img,l,top,x+Math.round((k+1)*(r-x)/n)-l,height)
    if(v)cells.push(v)
   }
  }
  if(cells.length)lines.push(cells)
 }
 return lines
}
function similarity(a,b){
 let s=0
 for(let i=0;i<256;i++)s+=a[i]*b[i]
 return s
}
function localFamily(){
 return ($('font').value==='Noto Serif TC'?'':('"'+$('font').value+'", '))+'"Nom Na Tong","NomNaTong","Noto Serif CJK TC","SimSun","MingLiU",serif'
}
function drawText(ctx){
 ctx.font='44px '+localFamily()
 ctx.textAlign='center';ctx.textBaseline='middle'
}
let cache
async function prototypes(){
 if(cache?.name===localFamily())return cache.items
 const chars=[...byChar.keys()].filter(c=>/^\p{Script=Han}$/u.test(c))
 const ctx=surface(56*16,56*16)
 drawText(ctx)
 ctx.fillText('\u{10FFFF}',28,28)
 const missing=vector(ink(ctx),0,0,56,56),items=[]
 for(let p=0;p<chars.length;p+=256){
  ctx.fillStyle='white';ctx.fillRect(0,0,896,896);ctx.fillStyle='black'
  const batch=chars.slice(p,p+256)
  batch.forEach((c,i)=>ctx.fillText(c,28+56*(i%16),28+56*Math.floor(i/16)))
  const img=ink(ctx)
  batch.forEach((c,i)=>{
   const v=vector(img,56*(i%16),56*Math.floor(i/16),56,56)
   if(v&&(!missing||similarity(missing,v)<.9999))items.push([c,v])
  })
  if(p%1024===0){
   $('progress').textContent='Đang tạo mẫu chữ trên máy · '+Math.floor(100*p/chars.length)+'%'
   await new Promise(r=>setTimeout(r,0))
  }
 }
 cache={name:localFamily(),items}
 return items
}
async function readLocal(image){
 const scale=Math.min(1,2400/Math.max(image.naturalWidth,image.naturalHeight))
 const ctx=surface(Math.max(1,Math.round(image.naturalWidth*scale)),Math.max(1,Math.round(image.naturalHeight*scale)))
 ctx.drawImage(image,0,0,ctx.canvas.width,ctx.canvas.height)
 const lines=segment(ink(ctx)),count=lines.flat().length
 if(!count||count>400)throw Error('Hãy cắt ảnh còn 1–400 chữ in ngang rõ nét.')
 const items=await prototypes(),output=[]
 let done=0
 for(const line of lines){
  let result=''
  for(const v of line){
   let best=.79,found='□'
   for(const [char,template] of items){
    const s=similarity(v,template)
    if(s>best){best=s;found=char}
   }
   result+=found
   if(++done%8===0){
    $('progress').textContent='Đang đối chiếu '+done+'/'+count
    await new Promise(r=>setTimeout(r,0))
   }
  }
  output.push(result)
 }
 return output.join('\n')
}
async function tesseractOCR(image,lang){
 if(!window.Tesseract)await new Promise((resolve,reject)=>{
  const script=document.createElement('script')
  script.src='https://cdn.jsdelivr.net/npm/tesseract.js@6.0.1/dist/tesseract.min.js'
  script.onload=resolve;script.onerror=()=>reject(Error('Không tải được Tesseract. Kiểm tra mạng hoặc dùng chế độ chữ in rời.'))
  document.head.append(script)
 })
 const worker=await Tesseract.createWorker(lang,1,{logger:m=>{
  $('progress').textContent='Tesseract · '+m.status+' '+Math.round(100*m.progress)+'%'
 }})
 try{return (await worker.recognize(image)).data.text.trim()}
 finally{await worker.terminate()}
}
const preview=$('preview')
let objectURL,busy=false
function showImage(src){
 if(busy)return
 if(objectURL)URL.revokeObjectURL(objectURL)
 objectURL=src.startsWith('blob:')?src:null
 preview.src=src;preview.hidden=false
 $('progress').textContent='Ảnh đã chọn. Nhấn Nhận dạng để đọc chữ.'
}
function acceptImage(file){
 if(!file||busy)return
 if(!/^image\/(jpeg|png|webp|bmp)$/.test(file.type)||file.size>20*1024*1024)return notify('Chọn PNG, JPEG, BMP hoặc WebP tối đa 20 MB')
 showImage(URL.createObjectURL(file))
}
$('imageInput').onchange=e=>acceptImage(e.target.files[0])
$('drop').ondragover=e=>e.preventDefault()
$('drop').ondrop=e=>{e.preventDefault();acceptImage(e.dataTransfer.files[0])}
$('sampleImage').onclick=()=>{
 const ctx=surface(360,80);drawText(ctx)
 Array.from('越南漢喃').forEach((c,i)=>ctx.fillText(c,60+80*i,40))
 showImage(ctx.canvas.toDataURL())
}
$('recognize').onclick=async()=>{
 if(preview.hidden)return notify('Chọn ảnh trước')
 if($('recognized').value&&!confirm('Thay kết quả và phiên âm hiện tại?'))return
 busy=true
 const controls=['recognize','engine','font','sampleImage','imageInput','recognized','roman','reRead','ocrWord']
 controls.forEach(id=>$(id).disabled=true)
 $('progress').textContent='Đang chuẩn bị nhận dạng…'
 try{
  await preview.decode()
  const engine=$('engine').value
  const text=engine==='local'?await readLocal(preview):await tesseractOCR(preview,engine)
  if(!text)throw Error('Chưa nhận được chữ. Thử cắt ảnh rõ hơn.')
  $('recognized').value=text;$('roman').value=transcribe(text)
  $('progress').textContent='Đã đọc ảnh. Kiểm tra từng chữ và sửa các ô □ trước khi dùng.'
 }catch(error){$('progress').textContent='Không đọc được ảnh. '+error.message}
 finally{busy=false;controls.forEach(id=>$(id).disabled=false)}
}
