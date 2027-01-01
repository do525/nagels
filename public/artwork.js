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
  if(type>=12&&type<24){
    const pen=(path,w=1.8)=>stroke(c,path,ink,w);
    if(type===12)pen('M-3 72 Q50 -2 103 72',3);
    if(type===13)pen('M-3 88 Q50 -10 103 88 M-3 101 Q50 3 103 101',2.6);
    if(type===14)pen('M-1 35 L102 137 M0 171 L102 46 M0 161 L102 36',2.3);
    if(type===15)pen('M16 184 C39 100 -29 34 47 -10 M24 184 C45 92 -22 38 57 -10 M46 199 Q96 135 83 66',2.1);
    if(type===16)for(let y=32;y<210;y+=17)pen('M-8 '+y+'q58 -82 116 0',2.5);
    if(type===17){
      pen('M74 -8 Q104 88 -8 131',6);pen('M88 -8 Q111 90 -8 142 M101 5 Q110 107 -4 151',1.7);
    }
    if(type===18)pen('M12 -5 C167 40 -38 93 47 127 S83 67 19 90 Q-16 109 40 195',3);
    if(type===19)for(let y=0;y<220;y+=19)pen('M-5 '+y+'q14 -19 28 0t28 0t28 0t28 0',2.5);
    if(type===20)for(let i=-1;i<=9;i++)pen('M82 187 L'+(i*26-125)+' -5',i%3?1.5:4);
    if(type===21)for(let y=0;y<240;y+=22)pen('M0 '+y+'l50 -46 50 46',3.4);
    if(type===22)for(let x=0;x<100;x+=20){
      pen('M'+x+' 59 q10 25 20 0 q-10 -25 -20 0Z',2.4);circle(c,x+10,59,3.8,ink);circle(c,x+10,80,2.4,ink);
    }
    if(type===23)for(let x=-200;x<=200;x+=28)pen('M'+x+' 0l132 190 M'+(x+90)+' 0l-132 190',1.8);
  }
  if(type>=24&&type<36){
    const motifs=[
      'M-7 0a7 7 0 1 1 14 0a7 7 0 1 1 -14 0Z',
      'M-8 0a8 8 0 1 1 16 0a8 8 0 1 1 -16 0Z',
      'M-9 6L0 -9L9 6Z','M0 -15L10 0L0 15L-10 0Z','M-15 0Q0 -24 15 0',
      twinkle,'M5 -10A10 10 0 1 0 6 9Q-6 2 5 -10',
      'M-8 12Q2 5 5 -12 M-3 7Q-5 -3 -10 -3Q-9 3 -3 7 M0 2Q10 1 10 -4Q4 -4 0 2',
      'M0 10Q-16 -2 -8 -6Q-5 -12 0 -7Q7 -14 10 -3Z M0 10L0 -7 M0 10L-7 -5 M0 10L6 -6',
      'M-9 -10L-3 -6L0 -11L3 -6L9 -10Q10 4 0 4Q-10 4 -9 -10',
      'M-3 -7L3 -7L3 7L-3 7Z','M-12 -12L12 -12L-12 12Z'
    ];
    const step=[31,26,29,21,30,31,34,32,31,36,23,24][type-24];
    c.scale(1,1/stretch);
    for(let i=0;i<190*stretch/(type===28?12:step)+2;i++)for(let j=-1;j<100/step+1;j++){
      c.save();c.translate((j+.5+(type===35?0:(i%2)*.5))*step,8+i*(type===28?12:step));
      if(type===26&&i%2)c.rotate(Math.PI);
      if(type===35)c.rotate((i+j)*turn/4);
      if(type===34)c.rotate(i*9+j*3.7);
      if(type===29||type===24)c.scale((i+j)%2?.5:1,(i+j)%2?.5:1);
      const path=motifs[type-24];
      if([25,28,31,32].includes(type))stroke(c,path,ink,2.1);
      else c.fill(new Path2D(path));
      if(type===33)stroke(c,'M0 2L0 13M0 12L7 6',ink,2.2);
      c.restore();
    }
  }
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
  if(type>=36){
    const metal=gradient(c.createLinearGradient(0,0,96,26),ink,'#fff2c8',ink,'#90602b',ink,'#fff7d7',ink);
    const arch='M-2 121 C9 24 91 24 102 121';
    if(type===36)for(let x=0;x<=100;x+=26)c.fillRect(x-6,0,13,190);
    if(type===37)c.fill(new Path2D(arch+'V-2H-2Z'));
    if(type===38)stroke(c,arch,metal,2.4);
    if(type===39){
      // Alternating bands of an over-under twill.
      for(const [x,w] of [[15,10],[28,3],[59,5],[70,12],[86,2]]){
        c.globalAlpha=w>6?.89:.65;c.fillRect(x,0,w,190);
      }
      for(const [y,h] of [[47,11],[63,3],[72,8],[116,10],[132,4],[141,10]]){
        c.globalAlpha=h>5?.86:.67;c.fillRect(0,y,100,h);
      }
      c.globalAlpha=.35;
      for(let y=-104;y<192;y+=4)stroke(c,'M0 '+y+'l100 100','#fff8e6',.6);
    }
    if(type===40)stroke(c,'M7 0V190M43 0V190M94 0V190M0 33H100M0 95H100M0 165H100',metal,1.8);
    if(type===41)stroke(c,'M2 122C2 178 17 186 50 186S98 176 98 122',metal,3.8);
    if(type===42)c.fill(new Path2D('M-3 15Q48 62 103 93V-4H-3Z'));
    if(type===43)stroke(c,'M-3 15Q48 62 103 93M-3 26Q47 75 103 104',metal,2.2);
    if(type===44||type===45){
      const blue=type===44;
      const branch=blue?'M51 -2Q53 51 24 93':'M47 6Q64 53 75 127';
      stroke(c,branch,blue?'#354159':'#B78D5A',1.45);
      const leaves=blue?[[51,18,-1.06,22],[49,31,.49,27],[45,49,-1.07,29],[41,61,.38,23],[33,77,-1.24,21],[29,84,-.38,23]]:
        [[53,18,1.11,21],[58,39,1.23,31],[63,58,1.08,24],[67,74,-.62,28],[71,90,.98,22],[72,103,-.24,31]];
      for(const [x,y,a,l] of leaves){
        c.save();c.translate(x,y);c.rotate(-a);c.scale(l/26,l/26);
        c.fillStyle=gradient(c.createLinearGradient(-7,1,7,23),ink+'78',ink,ink+'af');
        c.fill(new Path2D('M0 0C-9 5 -8 19 1 27C9 18 7 3 0 0'));
        stroke(c,'M0 0Q-1 13 1 21',blue?'#192c412f':'#a5643c2b',.9);
        c.restore();
      }
    }
    if(type===46){
      c.fillStyle=metal;
      for(const [x,y,s] of [[20,53,1.1],[12,102,.6],[44,136,.75],[78,141,.6],[34,160,.8],[82,86,.7],[63,162,.45],[58,111,.48],[26,120,.4]]){
        c.save();c.translate(x,y);c.scale(s,s);
        c.fill(new Path2D('M-2 -3L2 -6L1 -1L4 2L-2 5Z M5 -9L8 -8L5 -6Z M-5 3L-6 7L-8 4Z'));c.restore();
      }
    }
    if(type===47)stroke(c,'M23 0V190 M29 0V190 M65 0V190 M71 0V190',ink,1.9);
  }
  c.restore();
}
export function drawCharm(c,[type,x,y,r,angle=0,ink='#802B41'],stretch=1){
  c.save();c.translate(x,y);c.scale(r/10,r/(10*stretch));
  c.rotate(angle*turn/360);
  c.lineCap=c.lineJoin='round';
  const gold=gradient(c.createLinearGradient(-7,-8,6,9),'#9d5322','#ffe19d','#fff8dc','#cb7d29','#ffdf87','#995517');
  const pearl=(x,y,r)=>circle(c,x,y,r,gradient(c.createRadialGradient(x-r*.36,y-r*.46,.2,x,y,r),'#ffffff','#fff9ed','#ead4cc','#9a7371','#fff2dd'));
  c.shadowColor='#46142488';c.shadowBlur=3;c.shadowOffsetY=2;
  if(type>=8){
    if(type<=11){
      const [pale,mid,dark]=[['#ffeae2','#f4acb5','#832145'],['#e4f2ff','#98a9c1','#414a60'],['#ffedb9','#d69439','#823819'],['#9892a2','#352d41','#110e1b']][type-8];
      circle(c,0,0,9,gradient(c.createRadialGradient(-3.2,-4,.2,0,0,9),'white',pale,mid,dark,pale));
      circle(c,-3,-4,1.3,'#ffffffdd');
    }
    if(type===12){pearl(-6,0,3.3);pearl(6,0,3.3);pearl(0,0,4.7)}
    if(type===13)for(let i=-2;i<=2;i++)pearl(i*4,2-i*i*1.35,2.9-Math.abs(i)*.45);
    if(type===14)for(let i=0;i<9;i++){pearl(0,-7.2,2.4);c.rotate(turn/9)}
    if(type===15){c.scale(.7,1);pearl(0,1,8.7);circle(c,0,-8,2,gold)}
    if(type>=16&&type<=23){
      const gem=['M-6 -9H6L8 -6V6L6 9H-6L-8 6V-6Z','M0 -10Q14 2 0 10Q-14 2 0 -10',
        'M0 -10L9 -2L5 8H-5L-9 -2Z','M0 -10L8 0L0 10L-8 0Z',heart,'M-8 0a8 9 0 1 0 16 0a8 9 0 1 0 -16 0',
        'M0 -10Q-14 7 0 9Q14 7 0 -10Z','M-7 -7H7V7H-7Z'][type-16];
      const [pale,mid,dark]=[['#ceffe5','#2a997a','#003734'],['#92ebff','#3853c6','#1b0f4b'],['#f5cfff','#aa59bb','#3e1a60'],
        ['#fff8c4','#f39f27','#8c390b'],['#ffedf3','#fbaccf','#ab376a'],['#ffefcb','#aadad5','#b180b2'],['#ff9174','#b52440','#520b27'],['#faffff','#72d9ed','#2367a3']][type-16];
      stroke(c,gem,gold,2);c.shadowColor='transparent';
      const path=new Path2D(gem);c.clip(path);
      c.fillStyle=mid;c.fill(path);
      c.save();
      for(let j=0;j<12;j++){
        c.fillStyle=[pale,mid,dark,'#ffffff',pale,dark,mid,pale,dark,mid,dark,mid][j];
        c.fill(new Path2D('M0 0L-3.1 -11L3.1 -11Z'));c.rotate(turn/12);
      }
      c.restore();c.scale(.57,.57);c.fillStyle=gradient(c.createLinearGradient(-5,-6,5,7),pale,mid,dark);c.fill(path);
      circle(c,-3,-4,1.4,'#ffffffdb');
    }
    if(type>=24&&type<32){
      c.fillStyle=gold;
      if(type===24){c.fill(new Path2D('M4 -9A9.6 9.6 0 1 0 6 8Q-6 4 4 -9'));pearl(5,-1,2.7)}
      if(type===25){for(let i=0;i<12;i++){stroke(c,'M0 -6V-9',gold,i%2?1.1:2.1);c.rotate(turn/12)}circle(c,0,0,4.7,gold)}
      if(type===26){
        c.fill(new Path2D('M0 9Q-16 -2 -7 -6Q-4 -11 0 -8Q5 -11 9 -4Q12 0 0 9'));
        for(let i=-2;i<=2;i++)stroke(c,'M0 7L'+(i*3.3)+' -6','#8c4a26aa',.7);
        pearl(0,5,3);
      }
      if(type===27){stroke(c,'M-6 8Q1 3 4 -9',gold,1.4);c.fill(new Path2D('M-3 5Q-10 2 -7 -5Q-1 -4 -3 5 M-1 3Q4 -3 10 0Q6 6 -1 3 M2 -3Q-4 -7 0 -10Q4 -10 2 -3'));pearl(6,-6,2.6)}
      if(type===28){c.fill(new Path2D('M-9 -5L-4 0L0 -8L4 0L9 -5L6 6H-6Z'));for(let i=-1;i<=1;i++)pearl(i*8.6,i?-5:-8,1.6);stroke(c,'M-5 8H5',gold,1.5)}
      if(type===29){for(let i=0;i<5;i++){c.fill(new Path2D('M-3 1Q0 -21 3 1Z'));circle(c,0,-5,1,'#fffae6');c.rotate(turn/5)}pearl(0,0,2.5)}
      if(type===30)for(let i=-1;i<=1;i++){c.save();c.translate(i*6,0);c.rotate(i?.55:-.55);stroke(c,'M-3 0a3 5 0 1 1 6 0a3 5 0 1 1 -6 0',gold,1.7);c.restore()}
      if(type===31){for(let i=-2;i<=2;i++){c.save();c.translate(0,5);c.rotate(i*.54);stroke(c,'M0 1Q-6 -7 0 -13Q6 -7 0 1Z',gold,1.25);c.restore()}pearl(0,5,3.2)}
    }
    if(type>=48){
      const metal=gradient(c.createLinearGradient(-6,-6,7,6),'#94622d',ink,'#fff9ce',ink,'#8e5e30');
      const bead=(x,y,r)=>{
        circle(c,x,y,r,gradient(c.createRadialGradient(x-.32*r,y-.38*r,.05,x,y,r),'#ffffff','#fff7cc',ink,'#73421b',ink));
        circle(c,x-r*.27,y-r*.31,r*.21,'#ffffff');
      };
      if(type===48)bead(0,0,9.3);
      if(type===49){bead(-5,2,4.4);bead(5,2,4.4);bead(0,-5,3)}
      if(type===50){circle(c,0,0,9.8,metal);drawCharm(c,[1,0,0,6.7])}
      if(type>=51&&type<=53){
        const leaf=(x,y,a,s)=>{
          c.save();c.translate(x,y);c.rotate(a);c.scale(s,s);
          c.fillStyle=gradient(c.createLinearGradient(-5,0,5,0),ink+'99',ink,ink+'bb');
          c.fill(new Path2D('M0 0Q-10 -10 0 -19Q10 -10 0 0'));
          stroke(c,'M0 0Q-1 -5 0 -15','#fffceb85',.75);c.restore();
        };
        if(type===51)leaf(0,9,0,1);
        if(type===52){leaf(0,6,-.64,.72);leaf(0,6,.68,.68)}
        if(type===53){
          stroke(c,'M-3 9Q3 -1 1 -8','#bb8d58',1.1);
          leaf(0,4,-1,.49);leaf(0,2,1.1,.5);leaf(1,-1,-.4,.51);
        }
      }
      if(type===54){
        c.shadowColor='transparent';c.fillStyle=metal;
        c.fill(new Path2D('M-4 -5L1 -8L0 -4L4 -1L2 4L-3 6L-2 2L-5 1Z M5 -6L9 -4L6 -3Z M4 3L6 5L4 8L2 6Z M-9 1L-7 -1L-7 4Z'));
      }
      if(type===55){c.shadowColor='transparent';stroke(c,'M-9 -4Q0 1 9 -4 M-9 0Q0 5 9 0',metal,1.3)}
    }
    if(type>=32&&type<48){
      c.shadowColor='transparent';c.fillStyle=ink;
      const shape=[heart,'M-8 0a8 8 0 1 1 16 0a8 8 0 1 1 -16 0','M-7 -7H7V7H-7Z','M0 -10L8 0L0 10L-8 0Z',twinkle,
        null,'M0 -10L8 6H-8Z','M-10 0Q-3 -7 0 -4Q3 -7 10 0Q0 12 -10 0 M-7 0Q0 3 7 0Q0 -1 -7 0'][type-32];
      if(type===37){for(let i=0;i<6;i++){circle(c,0,-6,3.3,ink);c.rotate(turn/6)}circle(c,0,0,3,gold)}
      if(shape){if(type===33)stroke(c,shape,ink,2.2);else c.fill(new Path2D(shape),'evenodd')}
      if(type>=40){
        const path=['M-9 0H9','M-9 -2H9 M-9 2H9','M-9 1Q-5 -7 0 0T9 -1','M-9 3Q0 -9 9 3','M-9 0H9','M-6 -6L6 6M-6 6L6 -6','M-8 -4L0 5L8 -4','M-9 4Q10 -10 2 -6Q-4 -4 1 0L9 5'][type-40];
        if(type===44)c.setLineDash([.2,4.1]);
        stroke(c,path,ink,type===41?1.4:2.1);
      }
    }
    c.restore();return;
  }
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
