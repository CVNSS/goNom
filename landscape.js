// Ink landscape with a fixed seed, drawn once at double resolution.
{
const c=document.querySelector('canvas').getContext('2d')
let seed=21
function rand(){seed=seed*16807%2147483647;return seed/2147483647}
c.fillStyle='#c76246'
c.beginPath();c.arc(785,110,63,0,Math.PI*2);c.fill()
function ridge(points,color,trees){
 const g=c.createLinearGradient(0,110,0,368)
 g.addColorStop(0,color);g.addColorStop(1,'#f8f6ef00')
 c.fillStyle=g;c.beginPath();c.moveTo(0,380)
 let drift=0
 for(let x=0;x<1300;x+=2){
  const i=Math.floor(x/100)
  drift=drift*.89+rand()*7-3.5
  let y=points[i]+(points[i+1]-points[i])*(x%100)/100+drift+Math.sin(x/13)*5
  c.lineTo(x,y)
  if(trees&&rand()<.28){
   let h=rand()*35
   for(let j=0;j<h;j+=3)c.fillRect(x-rand()*j/3,y-h+j,rand()*j*.68,4)
  }
 }
 c.lineTo(1300,380);c.fill()
}
ridge([250,218,240,160,180,92,162,192,179,91,129,57,140,99],'#cdc9bb')
ridge([249,240,204,244,214,171,219,243,199,161,175,117,87,115],'#949c91')
ridge([320,254,273,201,228,259,301,294,266,229,180,210,141,169],'#64766e',true)
ridge([350,310,285,298,315,333,354,355,310,282,249,232,187,241],'#344e48',true)
c.fillStyle=c.strokeStyle='#37453f'
for(let j=0;j<3;j++){
 let x=1010,y=149+29*j,w=36+j*10
 c.fillRect(x-w*.51,y,w*1.02,27)
 c.beginPath();c.moveTo(x-w,y-8);c.quadraticCurveTo(x-w*.6,y+1,x,y-25);c.quadraticCurveTo(x+w*.6,y+1,x+w,y-8);c.quadraticCurveTo(x,y+17,x-w,y-8);c.fill()
 c.fillStyle='#bfbca6'
 for(let k=-1;k<=1;k++)c.fillRect(x+k*11-2,y+6,4,13)
 c.fillStyle='#37453f'
}
c.fillRect(1008,106,3,25)
c.lineWidth=3
for(const [x,y,s] of [[545,62,14],[598,80,11],[628,49,8],[466,99,8]]){
 c.beginPath();c.moveTo(x-s,y-5);c.lineTo(x,y);c.lineTo(x+s,y-7);c.stroke()
}
}
