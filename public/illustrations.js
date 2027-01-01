// Five independent paintings per manicure, pinky to thumb. Drawing coordinates
// stay in the shared 100 × 190 space so the hand, PDF and thumbnails agree.
const wine='#701129',ivory='#FFF1D6',blue='#19387B',sky='#A3CEE8',milk='#FFFCF5',
  red='#CD2F38',honey='#EAA830',sage='#8B9F76',pine='#174841',rose='#EFA3A1',
  sand='#E1B786',cocoa='#62382C',ink='#201C2A',lilac='#C6AFE8',blush='#F4CCC5';
const art='Nail art',geo='Grafisch',french='French',flora='Bloemen',wild='Animal',abstract='Abstract',
  view='Landschap',food='Fruit',ocean='Aan zee';
const series=(name,colors,keywords,shape,length,rows)=>({name,colors:colors.split(' '),keywords,shape,length,rows});
const illustrations=[
  series('Kersencrème','Rood Nude Blauw','bordeaux botergeel retro polka dot sterren streepjes mix match','almond','medium',[
    ['Kersenmaan',wine,abstract,({dot})=>dot(50,188,23,sky)],
    ['Blauw email',sky,geo,({border})=>border(wine,14)],
    ['Retroster',ivory,geo,({star})=>star(52,97,51,5,wine,-.22)],
    ['Confetti crème',wine,geo,({grid,dot})=>grid(25,27,(x,y)=>dot(x,y,5,ivory))],
    ['Circustent',ivory,geo,({rect})=>{for(let y=13;y<195;y+=41)rect(-3,y,106,17,wine)}]
  ]),
  series('Zomer in Capri','Blauw Geel Wit Groen','amalfi limoncello citroen porselein zee tegel zomer mediterraan','almond','medium',[
    ['Kobaltrand',blue,french,({base,tip,line,t})=>{base(milk);tip('M-3 80Q49 -7 103 80',t);line('M-3 96Q49 8 103 96',t,3)}],
    ['Citroentak',ivory,food,({path,line,oval,dot})=>{
      line('M-3 124 Q29 83 63 77T99 44',pine,3);
      path('M60 77Q35 36 15 62Q24 82 60 77M36 97Q14 108 23 141Q47 125 36 97',pine);
      path('M61 71Q97 97 71 123L65 131L56 127Q26 120 40 87Q42 78 61 71','#FFBF09');
      oval(49,92,4,10,'#FFF390',.42);dot(75,50,5,honey);dot(23,152,5,blue)
    }],
    ['Majolica',blue,geo,({base,grid,rotate,path,dot,t})=>{
      base(milk);grid(56,58,(x,y)=>{rotate(x,y,4,()=>path('M0 0Q-16 -13 0 -27Q16 -13 0 0',t));dot(x,y,5,honey)},false)
    }],
    ['Olijfolie',ivory,flora,({line,path,oval})=>{
      line('M33 166Q34 114 66 44',pine,2);
      path('M47 98Q18 89 21 51Q41 58 47 98M39 132Q54 98 88 110Q66 129 39 132M57 67Q60 33 83 30Q77 54 57 67',sage);
      oval(61,90,8,14,pine,.53);oval(30,119,8,13,pine,-.37)
    }],
    ['Rivièra',blue,geo,({rect,line,dot})=>{rect(20,0,9,192,milk);rect(73,0,3,192,milk);line('M42 129Q66 89 43 58Q23 77 60 115Q73 130 51 149',honey,3);dot(52,43,5,honey)}]
  ]),
  series('Koivijver','Groen Wit Oranje Roze','Japan waterlelie vis mist vijver koi water','oval','medium',[
    ['Rietpluim',pine,flora,({line,oval})=>{line('M18 178Q27 109 68 48M34 168L20 86',sage,2);oval(63,57,6,25,ivory,.52);oval(20,95,5,15,sand,-.17)}],
    ['Japanse koi','#80B5AB',wild,({line,path,dot})=>{
      line('M-5 75Q38 86 43 45T112 50M-5 139Q68 170 117 117','#DBF4E7',2);
      path('M46 111Q83 104 70 70Q47 70 46 111M48 94Q3 91 19 63Q44 62 48 94','#FFFADEB5');
      path('M46 40C82 52 24 95 60 123Q75 134 88 122Q77 151 85 168Q60 163 55 133C50 111 19 93 26 61Q26 37 46 40',milk);
      path('M34 56Q48 38 56 60L45 80Q23 76 34 56M36 98Q43 78 47 92L51 116Z','#F25B25');
      dot(33,51,2,ink);dot(51,48,2,ink)
    }],
    ['Waterlelie',pine,flora,({oval,path,line})=>{
      oval(38,129,50,19,sage,-.13);line('M14 142L44 124L27 151',pine,3);
      path('M53 117Q15 99 21 73Q43 77 54 110Q32 86 55 47Q73 78 55 111Q65 78 87 76Q85 105 53 117',blush);
      path('M53 119Q19 122 9 97Q53 103 53 119Q71 91 96 101Q88 122 53 119',rose)
    }],
    ['Waterkringen','#568C81',abstract,({ring})=>{for(const r of [6,14,27,42,61])ring(66,72,r,'#DEFBEBB5',2);ring(13,163,25,'#DBFFDD',2)}],
    ['Lotusblad','#A8C5AE',flora,({path,line,dot})=>{path('M36 94L81 48A57 57 0 1 0 92 110Z',pine);line('M36 94L8 138M36 94L42 34M36 94L-4 72M36 94L55 161',sage,2);dot(38,94,5,ivory)}]
  ]),
  series('Fluweel & goud','Rood Goud Nude','bordeaux wine goud bloem dieprood vintage','almond','long',[
    ['Robijnflits',wine,art,({shine,g})=>shine(70,123,12,g),1],
    ['Dahlia',blush,flora,({rotate,path,line,g})=>rotate(80,105,6,()=>{const p='M0 0Q-43 -29 -16 -53Q-5 -59 0 -50Q6 -67 21 -49Q35 -27 0 0';path(p,wine);line(p,g,2)}),1],
    ['Zegelring',wine,art,({oval,line,g,gem})=>{oval(50,92,29,44,g);oval(50,92,24,39,blush);line('M50 68V112M38 90H62',g,2);gem(50,91,7)},1],
    ['Karmijnpunt',wine,french,({base,tip,line,g,t})=>{base(blush);const p='M-5 122C21 2 82 1 105 122';tip(p,t);line(p,g,4)},1],
    ['Goudreliëf',wine,abstract,({line,g})=>{for(const y of [65,86,107]){line('M-4 '+y+'q54 -35 109 9','#370417',10);line('M-4 '+(y-3)+'q54 -35 109 9',g,7)}},1]
  ]),
  series('Getijden','Blauw Nude Wit Goud','oester schelp zeester strand zee vakantie parel','almond','medium',[
    ['Zeeschuim','#5DA9B3',ocean,({path,line,dot})=>{path('M-3 74Q23 50 42 100T105 105V196H0Z',sand);line('M-3 71Q23 47 42 97T105 102',milk,7);for(let i=0;i<30;i++)dot((17*i)%104,77+i%13+Math.sin(i*17/104*6-2)*22+16,1.8,milk)}],
    ['Venusschelp',blush,ocean,({rotate,line,g,gem})=>{rotate(50,148,11,i=>{line('M0 0Q-5 -54 0 -'+(97-Math.abs(i-5)*7),'#BC8678',8);line('M-2 0V-'+(94-Math.abs(i-5)*7),milk,6)},.16,-.8);gem(50,147,10)},4],
    ['Zeester',sky,ocean,({rotate,path,dot})=>rotate(48,99,5,()=>{path('M-12 0Q-4 -46 1 -47Q6 -47 12 0Z','#BA653E');for(let i=0;i<5;i++)dot(0,-i*8,3-i*.38,ivory)} )],
    ['Zeeglas','#60A4B1',abstract,({path,line})=>{path('M-5 34L46 66L19 109L-8 124M109 55L64 78L79 134L99 126',pine);path('M0 175L33 114L83 183Z',sky);line('M24 -4L47 63L107 39M50 68L29 111L82 140L73 165',ivory,2)}],
    ['Parelvisser','#F3E2CB',art,({gem,line,g})=>{line('M-10 56Q48 180 110 88',g,2);for(let i=-3;i<=3;i++)gem(50+i*12,125-i*i*3+i*3,7-Math.abs(i))},4]
  ]),
  series('Vlindertuin','Paars Roze Groen Wit','vlinder veldbloem lente weide lila tuin lavendel','oval','medium',[
    ['Lavendel',ivory,flora,({line,oval})=>{line('M35 185Q30 100 59 32',pine,2);for(let i=0;i<13;i++)oval(57-i*1.7+(i%2?9:-9),42+5*i,6,13,i%2?lilac:'#855788',i%2?.78:-.68)}],
    ['Pauwoog',lilac,wild,({base,mirror,path,dot,t,line})=>{base(blush);mirror(()=>{path('M50 109C41 126 5 147 16 101L28 93Q0 91 8 45Q39 46 50 85Z',ink);path('M48 95Q25 89 15 56Q42 63 48 95M47 98Q16 91 23 119Q40 124 47 98',t);dot(24,72,5,milk);dot(31,110,4,rose);line('M50 88Q50 68 39 61',ink,2)});line('M50 83V113',ink,4)}],
    ['Klaverweide','#A1B792',flora,({rotate,path,line})=>{line('M52 86Q44 127 67 151',pine,3);rotate(51,86,4,i=>{path('M0 0C-33 -34 -8 -55 0 -33C10 -55 29 -31 0 0',i%2?pine:'#286449');line('M0 -3V-22',sage,1)},Math.PI/2,.32)}],
    ['Paardenbloem',lilac,flora,({rotate,line,dot})=>{line('M67 190Q34 138 43 90',pine,2);rotate(43,86,24,i=>{let y=27+i%4*3;line('M0 0V-'+y,ivory,1);dot(0,-y,3,milk)});dot(43,86,7,cocoa)}],
    ['Bloesemregen','#E1C6EC',flora,({oval})=>{for(let i=0;i<24;i++)oval((i*37)%109,i*6.4,4,10,i%3?milk:'#A06BA8',i*1.3)}]
  ]),
  series('Grand Hôtel','Groen Goud Zwart','art deco waaier design retro geometrisch jaren twintig','coffin','medium',[
    ['Messing lift',pine,geo,({line,g})=>line('M32 0V145L50 167L68 145V0M50 0V144',g,3),1],
    ['Pauwenveer',ink,art,({oval,line,g,rotate})=>{line('M32 190L57 53',g,3);for(let y=155;y>81;y-=8)line('M17 '+(y-23)+'q17 27 27 24t44 -33',sage,2);oval(56,70,26,38,g,.2);oval(57,66,21,30,pine,.2);oval(57,72,11,15,sky);oval(58,76,8,9,ink)},1],
    ['Gatsby',pine,geo,({rotate,line,g,path})=>{path('M50 94L0 22V190H100V22Z',ink);rotate(50,151,11,()=>line('M0 0V-118',g,2),.15,-.75);line('M0 80L50 152L100 80M0 112L50 184L100 112',g,4)},1],
    ['Jadevenster',pine,geo,({path,line,g})=>{const p='M50 39L87 96L50 151L13 96Z';path(p,sage);line(p,g,4);line('M0 0L100 190M100 0L0 190',g,2)},1],
    ['Gouden boog',ink,geo,({line,g})=>{for(let i=0;i<4;i++){const x=i*9+5;line('M'+x+' 200V91A'+(50-x)+' '+(50-x)+' 0 0 1 '+(100-x)+' 91V200',g,3)}},1]
  ]),
  series('Sterrenwacht','Blauw Goud Wit','hemel sterren sterrenbeeld nacht maan heelal saturnus','almond','long',[
    ['Zuidkruis','#101C43',art,({line,shine})=>{line('M55 32L27 83L46 149L77 98L27 83',ivory,1);for(const [x,y] of [[55,32],[27,83],[46,149],[77,98]])shine(x,y,7,ivory)}],
    ['Saturnus',blue,art,({dot,oval,line,g})=>{oval(50,98,55,14,g,-.4);oval(50,98,50,11,blue,-.4);dot(50,98,28,sand);line('M12 124Q66 111 97 82',g,5)},1],
    ['Maanstand','#172243',art,({dot})=>{for(let i=-2;i<=2;i++){let y=97+i*32;dot(50,y,12,ivory);if(i)dot(50+Math.sign(i)*(22-6*Math.abs(i)),y,12,'#172243')}}],
    ['Poollicht','#0F244C',view,({line,shine,vertical})=>{for(let i=0;i<52;i++){const h=121+Math.sin(i*.12)*31;line('M'+(i*2+9)+' -5L'+i*2+' '+h,vertical('#94FFFF00',i<26?'#73E9DB99':'#AC83E899','#94FFFF00'),3)}shine(71,133,10,ivory);shine(23,33,5,milk)}],
    ['Komeet',blue,art,({line,star})=>{line('M-5 15Q52 32 69 143M-5 33Q59 68 69 143M-3 69Q51 89 69 143',sand,3);star(68,139,19,5,milk)}]
  ]),
  series('Boswandeling','Bruin Wit Rood Groen','bos herfst paddenstoel hert varen dennen sprookje','oval','short',[
    ['Sporen',sand,wild,({oval})=>{for(const [x,y] of [[30,73],[67,118],[28,158]]){oval(x,y,11,9,cocoa);for(let i=-1;i<=1;i++)oval(x+i*10,y-15+Math.abs(i)*3,4,5,cocoa,i*.4)}}],
    ['Vliegenzwam',pine,flora,({path,dot,oval})=>{path('M41 88L59 88L66 147Q50 156 33 147Z',ivory);oval(50,88,40,9,sand);path('M9 88Q54 -7 91 88Z',red);for(const [x,y] of [[33,68],[75,80],[56,52],[50,83],[16,80]])dot(x,y,5,ivory)}],
    ['Adelaarsvaren',ivory,flora,({line,oval})=>{line('M11 174L73 35',pine,2);for(let i=0;i<11;i++){const x=70-i*5,y=42+i*11;oval(x-6,y-3,4,8+i*.8,sage,-.51);oval(x+11,y+4,4,8+i,pine,1.36)}}],
    ['Hertenvacht','#985936',wild,({oval})=>{for(let i=0;i<28;i++)oval((i*33+12)%99+i%3*3,18+i*5.7,3+i%3,6,ivory,.25)}],
    ['Dennenmist','#A4B4A6',view,({tree})=>{tree(12,65,112,sage);tree(74,49,139,pine);tree(38,99,100,'#26594D');tree(87,131,64,ink)}]
  ]),
  series('Bruidszijde','Wit Nude Goud','bruiloft ivoor goudrand french bride minimal','square','short',[
    ['Ivoorsnede',milk,french,({base,tip,t,g,line})=>{base(blush);tip('M-3 72L103 11',t);line('M-3 29L82 57',g,3)},1],
    ['Sluier',blush,geo,({grid,dot,line})=>grid(44,40,(x,y)=>{line('M'+x+' '+y+'l22 40m-22 -40l-22 40','#FFFFFAAF',1.8);dot(x,y,3,milk)})],
    ['Trouwband',ivory,art,({ring,g,gem})=>{ring(41,88,23,g,5);ring(61,117,23,g,5);gem(40,64,7)},1],
    ['Parelboog',blush,french,({tip,gem})=>{tip('M-3 56Q50 12 104 56',milk);for(let i=-3;i<=3;i++)gem(50+i*12,43+i*i*2,4.2)},4],
    ['Kanten zoom',milk,french,({base,tip,t,ring,line,g})=>{base(blush);tip('M-3 31H103',t);for(let i=0;i<6;i++)ring(i*20,30,10,t,4);line('M0 29H100',g,3)},1]
  ]),
  series('Zandsteen','Oranje Bruin Geel Groen Nude','woestijn sunset bergen cactus terracotta zonsondergang','squoval','medium',[
    ['Woestijnzon','#E4B08F',view,({dot,path})=>{dot(50,74,27,ivory);path('M0 84Q49 99 100 134V190H0Z','#B65B39');path('M0 146Q65 139 100 87V190H0Z',cocoa)}],
    ['Saguaro',sand,view,({line,dot})=>{line('M49 172V61M49 125Q20 122 22 96V85M50 104Q75 101 75 84V65',pine,14);line('M48 166V58',sage,2);dot(75,54,9,red)}],
    ['Rotslagen','#D17449',abstract,({line})=>{for(let i=0;i<10;i++)line('M-4 '+(32+i*14)+'q45 '+(-50+i*10)+' 110 -16',[sand,cocoa,ivory,'#B74F2C'][i%4],i%2?4:9)}],
    ['Oase',ivory,view,({path,line,dot})=>{path('M8 152V92C8 27 89 27 89 92V152Z',sand);dot(65,84,12,ivory);line('M26 151Q23 100 37 88',cocoa,4);path('M37 89Q7 64 6 101Q21 84 37 89Q6 111 19 124Q24 103 37 89Q60 89 64 110Q65 79 37 89Q45 57 56 65Q39 48 37 89',pine)}],
    ['Terracotta','#B85F43',geo,({line})=>{for(let i=0;i<3;i++)line('M-8 '+(81+i*15)+'l31 -29 30 29 30 -29 31 29',i===1?ivory:cocoa,5)}]
  ]),
  series('Havenlicht','Blauw Wit Rood Geel','kust vakantie sardientje vis zeilboot touw zeeman zee','oval','medium',[
    ['Meertouw',blue,ocean,({line})=>{line('M8 25C91 148 96 17 51 71S12 159 54 128L92 79',ivory,8);line('M8 25C91 148 96 17 51 71S12 159 54 128L92 79',sand,2)}],
    ['Sardientjes',ivory,ocean,({path,dot,at,line})=>{for(const [x,y,a] of [[37,76,.32],[65,115,3.43]])at(x,y,a,()=>{path('M0 -46Q24 -22 1 32L13 48L-12 48L-1 32Q-24 -22 0 -46',blue);path('M0 -38Q17 -19 0 25Z',sky);dot(0,-29,3,milk);line('M-10 -18Q-1 -11 10 -18',ivory,2)})}],
    ['Vuurtoren',sky,view,({path,rect,line})=>{path('M23 154L37 60H63L77 154Z',milk);path('M30 98L64 80L68 97L28 117M26 135L71 113L73 130L37 154H23Z',red);rect(37,43,26,17,honey);path('M30 43L50 22L70 43Z',blue);line('M31 60H69',blue,5);rect(0,150,105,50,blue)}],
    ['Zeiltocht',blue,ocean,({line,path})=>{path('M45 39V110H9ZM51 66L89 110H51Z',ivory);path('M9 115H91L72 132H23Z',red);line('M5 145Q24 134 43 145T94 145',sky,3)}],
    ['Reddingsboei',ivory,ocean,({ring,rotate,line})=>{ring(50,96,31,red,16);rotate(50,96,4,()=>line('M0 -36V-26',milk,10));ring(50,96,44,blue,2)}]
  ]),
  series('Popatelier','Roze Rood Geel Zwart Wit','pop art strip retro lippen bliksem vrolijk grafisch','square','medium',[
    ['Inktlijn',rose,geo,({border,line})=>{border(ink,10);line('M18 45V85M18 98V103',milk,6)}],
    ['Kusmond',blush,art,({path,line})=>{path('M6 97Q33 49 50 71Q67 54 94 98Q58 157 6 97',red);path('M10 97Q46 83 92 97Q54 113 10 97',wine);line('M39 115Q50 121 63 114',rose,4)}],
    ['Hoogspanning',honey,geo,({path,line})=>{const p='M56 33L17 103H45L29 168L87 77H56L75 33Z';path(p,milk);line(p,ink,5)}],
    ['Zonnebril',rose,art,({path,line})=>{path('M2 81Q20 72 46 89Q36 133 7 110ZM98 81Q80 72 54 89Q64 133 93 110Z',ink);line('M38 95Q50 87 62 95',ink,4);line('M17 101L28 88M66 103L81 87',milk,3)}],
    ['Halftoon',red,geo,({grid,dot})=>grid(18,18,(x,y)=>dot(x,y,Math.max(1.2,8-y*.04),ivory))]
  ]),
  series('Fruitkraam','Roze Groen Rood Geel Wit','fruit picknick aardbei meloen sinaasappel kiwi zomer','round','short',[
    ['Meloen',rose,food,({path,oval,line})=>{path('M-5 88Q50 200 105 88V210H-5Z',pine);line('M-5 86Q50 199 105 86',ivory,10);for(const [x,y] of [[33,67],[65,73],[50,104]])oval(x,y,3,7,ink)}],
    ['Aardbei',ivory,food,({path,oval})=>{path('M50 68C99 40 95 120 50 148C3 120 3 39 50 68',red);path('M50 60L24 44L33 63L10 81L44 72L49 91L57 70L82 76L66 59L73 41L52 55L47 36Z',pine);for(let i=-2;i<=2;i++)for(let j=0;j<3-Math.abs(i);j++)oval(50+i*13,91+j*19,2,4,ivory)}],
    ['Kiwi','#99B943',food,({oval,rotate,line})=>{oval(50,95,16,30,ivory);rotate(50,95,24,i=>line('M0 -27V-'+(33+i%3),ink,3))}],
    ['Mandarijn',ivory,food,({dot,rotate,line,path})=>{dot(51,111,42,honey);rotate(51,111,9,()=>line('M0 0V-36',milk,2));path('M50 69Q20 65 21 41Q40 37 50 69Q57 33 84 43Q76 72 50 69',pine)}],
    ['Picknickkleed',milk,geo,({rect})=>{for(let i=0;i<198;i+=31){rect(i,0,15,198,'#E626337D');rect(0,i,105,15,'#E626337D')}}]
  ]),
  series('Oktoberzon','Bruin Goud Groen Oranje','herfst esdoorn bladeren gebreid trui eikel','almond','medium',[
    ['Honingraat','#BF6927',geo,({grid,line,g})=>grid(45,39,(x,y)=>line('M'+x+' '+(y-26)+'l22.5 13v26l-22.5 13 -22.5 -13v-26Z',g,2)),1],
    ['Esdoorn',ivory,flora,({path,line})=>{path('M47 135L17 134L21 123L3 97L14 95L13 76L35 86L28 54L41 58L51 31L61 59L74 49L66 86L89 79L86 98L99 100L80 121L83 134Z','#C35325');line('M50 159V63M50 118L19 99M50 118L80 99',cocoa,2)}],
    ['Eikeltje',sage,flora,({oval,path,line})=>{oval(47,113,22,32,sand);path('M18 103Q45 41 77 103Z',cocoa);line('M45 85Q38 58 51 50',cocoa,6);line('M34 112L36 126',ivory,3)}],
    ['Kabeltrui',cocoa,abstract,({oval,line})=>{line('M15 0V190M85 0V190',sand,4);for(let i=0;i<10;i++){oval(38,i*22,6,16,'#AF7854',-.61);oval(62,i*22,6,16,'#AF7854',.61)}}],
    ['Ginkgo','#735142',flora,({rotate,line,g})=>{rotate(50,125,23,i=>line('M0 0V-'+(73-Math.abs(i-11)*2+Math.cos(i)*4),g,5),.09,-1);line('M50 125Q49 161 59 174',g,3)},1]
  ]),
  series('Delfts atelier','Blauw Wit','delfts blauw porselein holland tulp molen nederland tegels','squoval','medium',[
    ['Tegenstippen',blue,geo,({rect,grid,dot})=>{rect(50,0,50,195,milk);grid(25,27,(x,y)=>dot(x+12,y,5,x<50?milk:blue),false)}],
    ['Delftse tulp',milk,flora,({path,line})=>{line('M52 87L45 170',blue,3);path('M18 45L36 59L51 34L64 58L85 42Q74 104 48 102Q24 96 18 45M46 156Q47 125 82 106Q80 136 46 156M46 165Q19 157 12 113Q37 120 46 165',blue)}],
    ['Poldermolen',milk,view,({path,rotate,rect,line})=>{path('M30 147L41 76L59 76L70 147ZM28 81L50 57L72 81Z',blue);rect(46,125,10,20,milk);rotate(50,80,4,()=>{rect(-5,-52,10,38,sky);line('M0 0V-52',blue,3)},Math.PI/2,.67);line('M-3 150H104M23 162H86',blue,3)}],
    ['Korenbloem',blue,flora,({rotate,path,dot})=>{rotate(50,105,9,()=>path('M0 0L-11 -29L-5 -26L0 -43L4 -28L12 -34Z',milk));dot(50,105,9,sky)}],
    ['Tegelrand',milk,geo,({grid,line,dot})=>{grid(44,57,(x,y)=>{line('M'+x+' '+y+'q19 -18 23 0t21 0',blue,3);dot(x+23,y+17,3,blue)},false);line('M0 42H100M0 147H100',blue,4)}]
  ]),
  series('Na het sneeuwen','Blauw Wit Zilver','winter sneeuw ijskristal berghut bergen ijs','almond','medium',[
    ['IJspegels',sky,french,({path})=>path('M0 0H100V49L83 104L69 43L54 74L44 25L19 91L12 39L0 55Z',milk)],
    ['Rijpkristal','#49637B',art,({rotate,line})=>rotate(49,95,6,()=>line('M0 0V-47M-11 -37L0 -26L11 -37M-8 -21L0 -13L8 -21',milk,3))],
    ['Bergpas','#C7DDDE',view,({path})=>{path('M-5 138L29 69L48 109L69 44L108 138V201H-5Z','#54617A');path('M-5 173L67 107L107 177V199H-5Z',blue);path('M19 90L29 69L41 95L30 86L27 97M54 91L69 44L87 87L72 78L68 95L62 78M43 129L67 107L82 134L65 125L58 140Z',milk)}],
    ['Sneeuwval','#6B8C99',abstract,({dot,path})=>{path('M-5 109Q56 185 106 122V190H-5Z',milk);for(let i=0;i<38;i++)dot(51+47*Math.sin(i*12.934),8+(83*i%127),1+(i*7%5)*.8,milk)}],
    ['IJsbloem',blue,abstract,({path,line})=>{path('M50 0L80 96L24 167ZM5 55L50 113L15 152M65 118L100 67L90 147',sky);line('M26 166L80 96L46 14M50 113L86 139',milk,2)}]
  ]),
  series('Op safari','Bruin Zwart Groen Goud','dierenprint krokodil slangenprint giraffe safari reptiel','coffin','medium',[
    ['Giraffe',sand,wild,({grid,path})=>grid(53,50,(x,y)=>path('M'+x+' '+y+'l23 -5 16 21 -10 19 -28 4 -8 -20Z',cocoa))],
    ['Krokodil','#2A5145',wild,({grid,rect,round})=>grid(48,33,(x,y)=>{round(x+3,y+3,42,27,8,'#122D23');round(x+4,y+4,38,22,7,'#406C57')},false)],
    ['Cobra',ink,wild,({line,dot,g})=>{line('M39 40Q98 67 52 96T32 147Q67 168 84 138',g,12);line('M39 40Q98 67 52 96T32 147Q67 168 84 138',sage,6);dot(40,40,9,g);dot(37,36,2,ink)},1],
    ['Tijgeroog','#CD8643',wild,({mirror,path})=>mirror(i=>{for(let j=0;j<5;j++)path('M0 '+(15+j*36+i*16)+'q28 14 '+(30+j*5)+' 7q-20 21 -53 11Z',ink)})],
    ['Verenkleed',pine,geo,({grid,oval})=>grid(40,32,(x,y)=>{oval(x,y,21,29,ink);oval(x,y,18,24,sage);oval(x,y+5,9,14,pine);oval(x,y+9,4,7,honey)})]
  ]),
  series('Papieren hart','Roze Rood Wit Goud','valentijn liefde liefdesbrief tattoo hartje romantisch','almond','medium',[
    ['Fluweelkoord',blush,abstract,({line})=>line('M-9 44C76 36 105 145 38 132C-7 121 51 24 104 135',wine,6)],
    ['Liefdesbrief',rose,art,({rect,line,dot})=>{rect(12,70,76,51,ivory);line('M12 71L50 101L88 71M13 120L37 91M63 91L87 120',wine,2);dot(50,99,10,red)}],
    ['Medaillon',wine,art,({path,line,g})=>{line('M5 5L50 78L95 5',g,3);const p='M50 143C-21 94 28 58 50 89C71 55 120 94 50 143';path(p,rose);line(p,g,5);line('M50 91V139',g,2)},1],
    ['Zwanen',blush,wild,({mirror,path,line,dot})=>mirror(()=>{path('M48 129Q19 127 4 106Q4 147 44 148Z',milk);line('M41 135C52 109 7 70 34 62Q45 57 47 73',milk,10);dot(41,63,2,ink);line('M46 72L49 77',honey,4)} )],
    ['Cupido',wine,art,({line,g})=>line('M26 151L76 46M75 68L76 46L60 57M21 129L27 146L45 140M16 141L21 158L41 152',g,4),1]
  ]),
  series('Latte op zondag','Bruin Nude Wit','koffie cappuccino latte amandel croissant café koffieboon','oval','short',[
    ['Espressoboon',ivory,art,({oval,line})=>{oval(49,98,25,38,cocoa,.41);line('M65 62C20 89 83 105 33 135',sand,3)}],
    ['Melkschuim','#8B4F38',abstract,({path,line,mirror,oval})=>{oval(50,95,44,70,'#BB8961');mirror(()=>{for(let i=0;i<6;i++){const y=65+i*12,r=22-Math.abs(2-i)*4;oval(50-r*.72,y,r,5,ivory,.52)}});path('M50 68C20 52 38 32 50 46C65 32 78 52 50 68',ivory);line('M50 62V146',ivory,3)}],
    ['Croissant',blush,food,({path,line})=>{path('M15 135C-14 40 112 39 85 135Q52 72 15 135','#CA7326');line('M23 90L34 111M42 66L48 102M65 70L57 101M80 91L69 112',ivory,4)}],
    ['Barista',ivory,art,({path,line,ring})=>{ring(74,114,14,cocoa,5);path('M14 92H77Q77 145 44 145Q14 142 14 92',cocoa);line('M9 151H88M39 80Q55 67 38 60T39 38M58 78Q67 68 56 56',cocoa,3)}],
    ['Chocolat','#542F26',geo,({grid,round})=>grid(49,54,(x,y)=>{round(x+4,y+3,42,48,5,'#A6644D');round(x+6,y+6,38,43,4,cocoa)},false)]
  ]),
  series('Vrije kunst','Roze Geel Blauw','vrij ontwerp studio','oval','medium',[
    ['Oog van glas',blue,art,({path,dot,line})=>{path('M6 97Q51 38 94 97Q51 146 6 97',milk);dot(50,96,20,sky);dot(50,96,11,ink);dot(46,90,4,milk);line('M50 61V45M28 66L19 50M71 66L80 50',milk,3)}],
    ['Lijnportret',sand,abstract,({line})=>line('M28 161Q75 154 80 114L89 91Q78 69 75 37M62 50Q39 34 19 75Q42 91 45 80M53 75Q31 114 57 107Q76 101 46 97M67 125Q46 118 36 127Q57 139 67 125',ink,3)],
    ['Origami',rose,art,({path,line})=>{path('M4 78L26 84L51 43L61 86L99 59L64 125L19 146L41 114Z',milk);line('M26 84L61 86L41 114L64 125L61 86L99 59',wine,2)}],
    ['Lavalampe','#D35D76',abstract,({path,dot})=>{path('M0 40Q18 -6 44 49T63 106Q19 140 -5 111ZM42 193Q33 129 104 113V201Z',honey);dot(80,51,12,lilac);dot(24,141,11,ivory)}],
    ['Muziekdoos',lilac,art,({line,oval})=>{line('M27 130V75L74 57V112',ink,6);line('M27 86L74 68',ink,4);oval(19,133,14,9,ink,-.31);oval(65,118,14,9,ink,-.31)}]
  ])
];

// Keep captions and renderers together. Only the integer ID and the selected
// polish need to travel with a saved design.
export const paintedLooks=illustrations.flatMap(({name:theme,rows,keywords},group)=>
  rows.map(([name,hex,category,draw,finish=0],finger)=>({
    name,hex,category,draw,finish,keywords:theme+' '+keywords,group,finger,layout:0,
    motif:'painting-'+name,collection:'Nieuw'
  })));
export const paintedSets=illustrations.slice(0,-1).map(({rows,...entry},group)=>({
  ...entry,looks:paintedLooks.filter(d=>d.group===group)
}));

export function paintIllustration(c,d,t,outline,stretch,tools){
  const {box,shape:path,line,oval,disk:dot,spark:shine,gem,vertical,light,dark}=tools;
  const g=c.createLinearGradient(0,0,85,180);
  ['#975315','#FFF1A9','#BE843F','#FFE6A5','#BF8740','#FFF2BD','#A55C1F'].forEach((col,i)=>g.addColorStop(i/6,col));
  const rect=(x,y,w,h,fill)=>{c.fillStyle=fill;c.fillRect(x,y,w,h)};
  const round=(x,y,w,h,r,fill)=>{c.fillStyle=fill;c.beginPath();c.roundRect(x,y,w,h,r);c.fill()};
  const ring=(x,y,r,stroke,w)=>{c.strokeStyle=stroke;c.lineWidth=w;c.beginPath();c.arc(x,y,r,0,Math.PI*2);c.stroke()};
  const border=(stroke,w)=>{c.strokeStyle=stroke;c.lineWidth=w;c.stroke(outline)};
  const at=(x,y,a,fn)=>{c.save();c.translate(x,y);c.rotate(a);fn();c.restore()};
  const rotate=(x,y,n,fn,step=Math.PI*2/n,start=0)=>{
    c.save();c.translate(x,y);c.scale(1,1/stretch);
    for(let i=0;i<n;i++)at(0,0,start+i*step,()=>fn(i));
    c.restore();
  };
  const star=(x,y,r,n,col,angle=0)=>rotate(x,y,n,()=>path('M-'+r*.32+' '+r*.14+'L0 -'+r+'L'+r*.32+' '+r*.14+'Z',col),Math.PI*2/n,angle);
  const mirror=fn=>{fn(0);c.save();c.translate(100,0);c.scale(-1,1);fn(1);c.restore()};
  const grid=(dx,dy,fn,offset=true)=>{
    for(let i=-1;i*dy<220;i++)
      for(let j=-1;j*dx<135;j++)fn(j*dx+(offset&&i%2?dx/2:0),i*dy);
  };
  const tree=(x,y,h,col)=>at(x,y,0,()=>{
    rect(-2,0,4,h,col);
    for(let i=0;i<6;i++)path('M0 '+i*h*.12+'l'+(10+i*5)+' '+h*.3+'h-'+(20+i*10)+'Z',col);
  });
  const tip=(edge,col)=>path(edge+'V-20H-5Z',col);
  box(vertical(light(t,.08),t,dark(t,.05)));
  c.save();
  c.shadowColor='#43221E20';c.shadowOffsetY=1;c.shadowBlur=1;
  d.draw({vertical,path,line,dot,ring,oval,border,base:box,rect,round,tip,rotate,at,mirror,grid,gem,shine,star,tree,g,t});
  c.restore();
}
