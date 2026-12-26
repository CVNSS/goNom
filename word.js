// Minimal uncompressed ZIP for a standards-based, macro-free Word document.
function pack(files){
 const encoder=new TextEncoder(),pieces=[],directory=[]
 let offset=0,size=0
 function record(...list){
  const buffer=new Uint8Array(list.reduce((n,[width])=>n+width,0))
  let i=0
  for(const [width,n] of list)for(let j=0;j<width;j++)buffer[i++]=n>>>(8*j)
  return buffer
 }
 for(const [path,body] of Object.entries(files)){
  const name=encoder.encode(path),data=encoder.encode(body)
  let crc=-1
  for(const byte of data){
   crc^=byte
   for(let i=0;i<8;i++)crc=(crc>>>1)^((crc&1)?0xedb88320:0)
  }
  const common=[[2,20],[2,0],[2,0],[2,0],[2,33],[4,~crc],[4,data.length],[4,data.length],[2,name.length],[2,0]]
  const local=record([4,0x04034b50],...common)
  const central=record([4,0x02014b50],[2,20],...common,[2,0],[2,0],[2,0],[4,0],[4,offset])
  pieces.push(local,name,data)
  directory.push(central,name)
  offset+=local.length+name.length+data.length
  size+=central.length+name.length
 }
 const count=directory.length/2
 return new Blob([...pieces,...directory,record([4,0x06054b50],[2,0],[2,0],[2,count],[2,count],[4,size],[4,offset],[2,0])],
 {type:'application/vnd.openxmlformats-officedocument.wordprocessingml.document'})
}
function makeWord(left,right,source,hanFont='Nom Na Tong'){
 const esc=s=>s.replace(/[^\u0009\u000a\u000d\u0020-\ud7ff\ue000-\ufffd\u{10000}-\u{10ffff}]/gu,'').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
 const p=(s,pt=13,color='312F2B',bold=false)=>'<w:p><w:pPr><w:spacing w:before="90" w:after="100"/></w:pPr><w:r><w:rPr><w:rFonts w:ascii="Times New Roman" w:hAnsi="Times New Roman" w:eastAsia="'+esc(hanFont)+'"/>'+(bold?'<w:b/>':'')+'<w:color w:val="'+color+'"/><w:sz w:val="'+pt*2+'"/></w:rPr><w:t xml:space="preserve">'+esc(s)+'</w:t></w:r></w:p>'
 const row=(a,b,head=false)=>'<w:tr>'+(head?'<w:trPr><w:tblHeader/></w:trPr>':'')+[a,b].map((s,i)=>'<w:tc><w:tcPr><w:tcW w:w="4750" w:type="dxa"/><w:shd w:fill="'+(head?'8F3529':'FCFAF5')+'"/></w:tcPr>'+p(s,head?13:i?17:13,head?'FFFFFF':'292623',head)+'</w:tc>').join('')+'</w:tr>'
 const a=left.split(/\r?\n/),b=right.split(/\r?\n/)
 const table='<w:tbl><w:tblPr><w:tblW w:w="9500" w:type="dxa"/><w:tblBorders>'+['bottom','insideH','insideV'].map(k=>'<w:'+k+' w:val="single" w:sz="5" w:color="DDD6C8"/>').join('')+'</w:tblBorders><w:tblCellMar><w:left w:w="120" w:type="dxa"/><w:right w:w="120" w:type="dxa"/></w:tblCellMar></w:tblPr><w:tblGrid><w:gridCol w:w="4750"/><w:gridCol w:w="4750"/></w:tblGrid>'+row('Quốc ngữ','Hán Nôm',true)+Array.from({length:Math.max(a.length,b.length)},(_,i)=>row(a[i]||'',b[i]||'')).join('')+'</w:tbl>'
 return pack({
 '[Content_Types].xml':'<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Override PartName="/word/document.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.document.main+xml"/></Types>',
 '_rels/.rels':'<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="word/document.xml"/></Relationships>',
 'word/document.xml':'<w:document xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main"><w:body>'+p('goNom 3.0   /   VĂN BẢN ĐỐI CHIẾU',11,'913728',true)+p('Quốc ngữ và Hán Nôm',23,'312F2B',true)+table+p(source,10,'705E53')+p('Bản hỗ trợ học tập. Cần đối chiếu nguyên bản trước khi trích dẫn.',10,'705E53')+'<w:sectPr><w:pgSz w:w="11906" w:h="16838"/><w:pgMar w:top="1200" w:bottom="1200" w:left="1200" w:right="1200"/></w:sectPr></w:body></w:document>'
 })
}
function downloadWord(left,right,source){
 if(!right.trim())return notify('Chưa có nội dung để xuất')
 const a=document.createElement('a')
 a.href=URL.createObjectURL(makeWord(left,right,source,$('font').value==='goNomLocal'?'Nom Na Tong':$('font').value))
 a.download='goNom-song-ngu.docx';a.click()
 setTimeout(()=>URL.revokeObjectURL(a.href),5000)
}
