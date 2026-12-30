const turn=2*Math.PI;
const heart='M0 8 C-18 -3 -5 -12 0 -5 C5 -12 18 -3 0 8Z';
const bow='M0 0 C-12 -14 -15 10 0 0 C15 10 12 -14 0 0 M-1 0 Q-1 5 -6 8 M1 0 Q1 5 6 8';
const twinkle='M0 -10 Q1 -1 8 0 Q1 1 0 10 Q-1 1 -8 0 Q-1 -1 0 -10Z';
function gradient(g,...colors){
  colors.forEach((v,i)=>g.addColorStop(i/(colors.length-1),v));
  return g;
}
function circle(c,x,y,r,fill){
  c.fillStyle=fill;c.beginPath();c.arc(x,y,r,0,turn);c.fill();
}
function stroke(c,path,color,width){
  c.strokeStyle=color;c.lineWidth=width;c.stroke(new Path2D(path));
}
export function drawPattern(c,[type,ink],stretch=1){
  c.save();
  c.fillStyle=ink;c.lineJoin=c.lineCap='round';
  if(type===0)c.fill(new Path2D('M-3 -5H103V84 Q50 3 -3 84Z'));
  if(type===1){
    stroke(c,'M-8 38 C82 168 20 52 114 163',ink,12);
    stroke(c,'M-8 56 C82 186 20 70 114 181',ink,3);
  }
  if(type===5){
    c.fillStyle=gradient(c.createLinearGradient(0,0,0,167),ink,ink+'aa',ink+'00');
    c.fillRect(0,0,100,190);
  }
  if(type===6)for(let y=0;y<10;y++)for(let x=y%2;x<5;x+=2)c.fillRect(20*x,20*y,20,20);
  if(type===8)for(let i=-40;i<280;i+=24)stroke(c,'M-5 '+i+'l110 -76',ink,3.8);
  if(type===10){
    let seed=37;
    const random=()=>((seed=seed*16807%2147483647)/2147483647);
    for(let i=0;i<750*stretch;i++){
      const x=random()*100,y=random()*190;
      c.globalAlpha=.4+random()*.6;
      c.save();c.translate(x,y);c.scale(1,1/stretch);
      circle(c,0,0,.3+random()**3*1.9,i%7?ink:'#fffdf4');c.restore();
    }
  }
  if([2,3,4,7,9,11].includes(type)){
    const step=type===2?24:type===9?25:39;
    c.scale(1,1/stretch);
    for(let row=0;row<190*stretch/(step*.94)+1;row++)for(let col=0;col<5;col++){
      c.save();c.translate(11+step*(col+row%2*.5),15+row*step*.94);
      c.rotate(Math.sin(2*col+row)*.42);
      c.fillStyle=ink;
      if(type===2)circle(c,0,0,3.4,ink);
      if(type===3){
        for(let i=0;i<5;i++){
          c.beginPath();c.ellipse(0,-6,3.3,5.6,0,0,turn);c.fill();c.rotate(turn/5);
        }
        circle(c,0,0,2.7,'#dea950');
      }
      if(type===4||type===7)c.fill(new Path2D(type===4?heart:twinkle));
      if(type===9){
        c.globalAlpha=.32;circle(c,0,0,7,ink);c.globalAlpha=1;
        stroke(c,'M-7 2 Q-10 -7 -1 -6 M4 -5 Q12 0 3 6',ink,3.5);
        circle(c,10,10,1.9,ink);
      }
      if(type===11)stroke(c,bow,ink,2.3);
      c.restore();
    }
  }
  c.restore();
}
export function drawCharm(c,[type,x,y,r],stretch=1){
  c.save();c.translate(x,y);c.scale(r/10,r/(10*stretch));
  c.lineCap=c.lineJoin='round';
  const gold=gradient(c.createLinearGradient(-7,-8,6,9),'#9d5322','#ffe19d','#fff8dc','#cb7d29','#ffdf87','#995517');
  const pearl=(x,y,r)=>circle(c,x,y,r,gradient(c.createRadialGradient(x-r*.36,y-r*.46,.2,x,y,r),'#ffffff','#fff9ed','#ead4cc','#9a7371','#fff2dd'));
  c.shadowColor='#46142488';c.shadowBlur=3;c.shadowOffsetY=2;
  if(type===0)pearl(0,0,9);
  if(type===1||type===7){
    const tones=type===1?['#b6afa8','#faf7ff','#b8cedf','#fff','#796780']:['#900d38','#ff5471','#ffc3c2','#c40a37','#620d32'];
    circle(c,0,0,10,gold);c.shadowColor='transparent';
    for(let i=0;i<12;i++){
      c.fillStyle=tones[i%5];c.fill(new Path2D('M0 0L-2.34 -8.45L2.34 -8.45Z'));c.rotate(turn/12);
    }
    circle(c,0,0,4.6,gradient(c.createLinearGradient(-3,-4,4,5),tones[1],tones[2],tones[3]));
  }
  if(type===2||type===4){
    const p=new Path2D(type===2?heart:'M0 -10L3 -3.4L10 -3L5 2L6 9L0 5.7L-6 9L-5 2L-10 -3L-3 -3.4Z');
    c.fillStyle=gold;c.fill(p);c.lineWidth=.6;c.strokeStyle='#ffefb9';c.stroke(p);
  }
  if(type===3){
    for(let i=0;i<5;i++){pearl(0,-6,4);c.rotate(turn/5)}
    circle(c,0,0,3.8,gold);
  }
  if(type===5){stroke(c,bow,gold,3.2);pearl(0,0,2.8)}
  if(type===6){
    for(const side of [-1,1]){
      c.save();c.scale(side,1);c.fillStyle=gold;
      c.fill(new Path2D('M0 1C-5 -14 -16 -12 -8 0C-13 9 -3 12 0 1Z'));
      c.fillStyle='#ffefdf';c.fill(new Path2D('M-2 0 Q-12 -12 -7 -1Z'));c.restore();
    }
    for(let y=-3;y<=3;y+=3)pearl(0,y,1.9);
  }
  c.shadowColor='transparent';circle(c,-3,-4,1.3,'#ffffffcc');c.restore();
}
