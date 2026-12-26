const fs=require('node:fs')
const assert=require('node:assert/strict')
const prefix=fs.existsSync('dist/index.html')?'dist/':''
const code='const nomData=[];'+['unihan.js',...fs.readdirSync(prefix||'.').filter(f=>/^nom-.*js$/.test(f)).sort(),'dictionary.js'].map(f=>fs.readFileSync(prefix+f,'utf8')).join('\n')
const {entries,byChar,convert,renderText,search}=new Function(code+'\nreturn {entries,byChar,convert,renderText,search}')()
console.log(entries.length);assert.ok(entries.length>100000)
assert.equal(new Set(entries.map(e=>e.sound+'|'+e.char)).size,entries.length)
for(const [q,v] of Object.entries({'vieetj nam':'越南','quoocs nguwx':'國語','taam':'心','trời':'𡗶','han nom':'漢喃','học':'學','dduwcs':'德','U+2029B':'𠊛'}))assert.equal(search(q)[0].char,v)
for(const [q,v] of [
 ['Học sinh nghiên cứu văn học Việt Nam.','學生研究文學越南.'],
 ['Trăm năm trong cõi người ta,\nChữ tài chữ mệnh khéo là ghét nhau.','𤾓𢆥𥪝𡎝𠊛些,\n𡨸才𡨸命巧羅𢢂𠑬.'],
 ['Việt Nam'.normalize('NFD'),'越南'],
 ['XYZ 2026!\n漢喃','XYZ 2026!\n漢喃'],
 ['Tiên học lễ, hậu học văn.','先學禮, 後學文.'],
 ['Việt\nNam','越\n南'],
 ['','']
])assert.equal(renderText(convert(q)),v)
const t=convert('nhân tâm',true,true)
assert.ok(t[0].options.length>1)
t[0].value='仁'
assert.equal(renderText(t),'仁心')
assert.equal(search('di').length,100)
console.log('OK',entries.length,byChar.size)
assert.equal(renderText(convert('nhân quả',true,true)),'因果')
assert.equal(renderText(convert('nhân nghĩa',true,true)),'仁義')
assert.equal(renderText(convert('nhân quả',false,true)),'人果')
assert.equal(renderText(convert('nhà đường',true,true)),'茹唐')
assert.equal(new Set(search('di').map(e=>e.char)).size,100)
