// Renders the illustrated project covers. Product screenshots stay local.
import sharp from 'sharp';
import { mkdir } from 'node:fs/promises';

const output = 'public/images/covers';
await mkdir(output, {recursive:true});
const repeat = (n, draw) => Array.from({length:n}, (_, i) => draw(i)).join('');
const white = '#ffffff';
const box = (x,y,w,h,color,r=0) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${color}"/>`;
const circle = (x,y,r,fill) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${fill}"/>`;
const path = (d,fill,stroke='none',sw=1) => `<path d="${d}" fill="${fill}" stroke="${stroke}" stroke-width="${sw}" stroke-linecap="round" stroke-linejoin="round"/>`;
const line = (d,color,width) => path(d,'none',color,width);
const group = (transform,content,opacity=1) => `<g transform="${transform}" opacity="${opacity}">${content}</g>`;
const label = (x,y,size,word,color,weight=700,spacing=-.045,face='Helvetica Neue,Arial,sans-serif') =>
  `<text x="${x}" y="${y}" fill="${color}" font-size="${size}" font-family="${face}" font-weight="${weight}" letter-spacing="${spacing*size}">${word}</text>`;
const title = (name,sub,color,size=90) => label(68,335,size,name,color)+label(71,389,33,sub,color,500,-.018);
const rings = (x,y,color) => group('',repeat(16,i=>`<circle cx="${x}" cy="${y}" r="${125+34*i}" stroke="${color}" stroke-width="2" fill="none"/>`),.16);
const graph = (color) => group('',repeat(30,i=>line(`M${i*44} 0v630M0 ${i*44}h1120`,color,1.4)),.13);
const soft = content=>`<g filter="url(#s)">${content}</g>`;
async function screen(file,x,y,w,h,degree=0,focus='xMidYMid') {
  const data = await sharp('public/images/projects/'+file).resize({width:1350}).png().toBuffer();
  return group(`rotate(${degree} ${x+w/2} ${y+h/2})`,soft(box(x-10,y-10,w+20,h+20,'#141518',28))+
    `<clipPath id="screen">${box(x,y,w,h,white,19)}</clipPath><image x="${x}" y="${y}" width="${w}" height="${h}" clip-path="url(#screen)" preserveAspectRatio="${focus} slice" xlink:href="data:image/png;base64,${data.toString('base64')}"/>`);
}
async function draw(name,bg,art) {
  const svg = `<svg width="1120" height="630" xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink">
    <defs><filter id="s" x="-60%" y="-60%" width="230%" height="240%" color-interpolation-filters="sRGB">
    <feGaussianBlur in="SourceAlpha" stdDeviation="16"/><feOffset dx="5" dy="20"/>
    <feComponentTransfer><feFuncA type="linear" slope=".28"/></feComponentTransfer>
    <feMerge><feMergeNode/><feMergeNode in="SourceGraphic"/></feMerge></filter>
    <linearGradient id="bg" x2="1" y2="1"><stop stop-color="${bg[0]}"/><stop offset="1" stop-color="${bg[1]}"/></linearGradient>
    </defs>${box(0,0,1120,630,'url(#bg)')}${art}</svg>`;
  await sharp(Buffer.from(svg),{density:144}).resize(1120).webp({quality:91}).toFile(output+'/'+name+'.webp');
}

const ink='#0b214f', blue='#174bec';
await draw('odrs',['#123a8b','#081738'], graph('#b4d0f8')+
  group('translate(610 82) rotate(9 200 270)',soft(box(0,0,386,496,'#f8f6eb',12)+box(26,32,328,5,ink)+
  label(30,94,30,'University of Makati',ink)+label(30,132,20,'Document request',ink,400)+
  repeat(6,i=>box(30,184+i*36,i%3===2?192:312,8,'#cfd7df',4))+
  group('rotate(-18 220 390)',line('M156 350h198v70H156z','#087654',5)+label(169,398,37,'RECEIVED','#087654'))))+
  label(65,316,146,'ODRS','#ffcd57')+label(70,380,34,'Online document requests',white,500));
await draw('merc',['#79c4ff','#d4f7ff'],rings(920,290,white)+
  group('rotate(-14 835 300)',soft(box(575,102,635,400,white,26)+box(575,102,635,93,ink,24)+box(575,152,635,43,ink)+
  label(616,164,37,'Boarding pass',white)+label(614,308,70,'MNL',ink)+label(896,308,70,'CEB',ink)+
  path('M775 269h27l-12-32h10l25 32 28 4-28 5-25 31h-10l12-31h-27z',blue)+
  repeat(58,i=>box(620+i*7,370,2+i%4,79,ink))))+
  label(64,325,128,'Merc',ink,800)+label(69,380,36,'Airline ticketing',ink,500));
const chip=box(52,106,72,55,'#efca79',10)+line('M52 125h72m-72 17h72m-51-36v55m29-55v55','#916928',2);
const card=(color,name,text=white)=>soft(box(0,0,450,278,color,28)+chip+label(49,69,34,name,text)+
  repeat(4,i=>repeat(4,j=>circle(56+i*91+16*j,220,5,text)))+circle(359,64,27,'#fd6743')+circle(388,64,27,'#ffa71e'));
await draw('atm',['#c3f1d2','#73cbac'],rings(858,420,ink)+
  group('translate(560 112) rotate(-12 210 175)',card('#133f39','ATM'))+
  group('translate(598 255) rotate(8 220 140)',card('#21262b','Debit'))+
  label(65,325,145,'ATM','#0e3d34')+label(68,383,40,'Banking simulator','#0e3d34',500));
await draw('loan',['#f4f1df','#e5d6ad'],group('rotate(11 810 300)',soft(box(615,54,390,540,'#fffefa',10)+
  label(651,128,34,'Payment schedule',ink)+repeat(5,i=>line(`M655 ${175+i*71}h300`,'#c6cfd7',2)+label(657,219+i*71,25,'0'+(i+1),ink)+box(720,201+i*71,155+i*17,19,'#b5dfbf',8))+
  circle(900,479,76,'#185944')+line('M860 477l28 28 57-60',white,13)))+
  label(65,297,101,'Loan',ink)+label(65,394,101,'System',ink)+label(70,452,32,'PHP + MySQL',ink,500));
await draw('gesture',['#171823','#172e49'],graph('#6cb6f0')+await screen('hand-gesture/thumbnail.webp',575,83,632,465,6)+
  group('translate(94 88)',line('M37 120 0 60M37 120 24 16M37 120 61 0M37 120 97 25M37 120 125 61M0 60 24 16 61 0 97 25 125 61','#59efb3',4)+
  [[0,60],[24,16],[61,0],[97,25],[125,61],[37,120]].map(([x,y])=>circle(x,y,10,white)).join(''))+
  label(68,302,91,'Gesture',white)+label(68,390,91,'Control',white)+label(70,452,33,'OpenCV + Arduino','#66ffce',500));
await draw('youtube',['#ff3835','#b20e20'],rings(852,330,white)+await screen('yt-layout/yt-layout-enhanced.webp',534,119,800,400,-6,'xMinYMin')+
  box(70,144,120,84,white,21)+path('M118 163v46l39-23z','#ea171e')+title('YouTube','Layout study',white,95));
await draw('finance',['#111834','#343162'],rings(834,375,white)+
  group('translate(575 110) rotate(-8 245 210)',soft(box(0,0,467,423,'#f6f7ff',32)+label(40,67,32,'Monthly spending',ink)+
  repeat(7,i=>box(50+i*54,352-[93,129,82,162,128,208,241][i],35,[93,129,82,162,128,208,241][i],i===6?'#14c694':'#9386ff',9))+
  line('M40 369h380','#c5c6dc',3)))+title('FinanceWise','Spending and investments','#e3dfff',78));
await draw('green',['#d8f5ed','#abe0b9'],rings(764,273,'#49a489')+
  await screen('green-pulse/green-pulse-mock.webp',564,66,499,501,6)+
  path('M75 218Q55 123 183 123Q187 234 75 218','#136a36')+line('M62 230 145 160','#d8f5ed',7)+title('Green Pulse','Carbon footprint tracker','#155334',82));
await draw('kita',['#ffe456','#ffb248'], rings(863,310,white)+
  group('rotate(11 803 331)',soft(box(658,48,298,585,'#172535',48)+box(669,59,276,565,white,38)+box(755,70,104,24,'#172535',20)+
  label(697,171,29,'Budget',ink)+label(695,234,54,'₱ 8,450',ink)+box(697,270,215,14,'#ffe9b7',7)+box(697,270,154,14,'#f8a613',7)+
  repeat(4,i=>circle(714,349+i*66,19,'#ffd659')+box(755,339+i*66,140,16,'#dae1ee',7))))+
  soft(circle(633,443,87,'#ef9f09')+circle(633,435,83,'#ffdf42')+label(594,467,98,'₱','#c07200'))+title('Kita-Kita','Pocket budgeting',ink,106));
await draw('talambuhay',['#fce5d4','#f1af96'],group('rotate(-9 770 207)',soft(path('M622 100h346q32 0 32 32v100q0 32-32 32H699l-61 63v-63h-16q-32 0-32-32V132q0-32 32-32','#9c273c')+
  label(623,205,56,'Kumusta?',white)))+group('rotate(7 844 414)',soft(path('M768 324h214q34 0 34 34v104q0 34-34 34v60l-65-60H768q-34 0-34-34V358q0-34 34-34','#fffbef')+
  label(791,434,70,'Hello!','#9c273c')))+label(54,331,92,'Talambuhay','#631d33',700,-.056,'Georgia,serif')+label(61,397,33,'Translation and language','#631d33',500));
const pin=(x,y,color)=>group(`translate(${x} ${y})`,soft(path('M0 0C-28-40-117-128-117-199a117 117 0 1 1 234 0C117-128 28-40 0 0',color)+circle(0,-201,48,white)));
await draw('barangay',['#123891','#0c65ef'],graph('#97cfff')+
  soft(path('M569 253 733 319 882 244 1023 315 1075 552 887 490 736 566 542 490Z','#e8edfa')+
  path('M733 319 882 244 887 490 736 566Z','#b9ccf8')+line('M577 411 739 474 887 399 1042 446M643 308 630 493M968 308 991 501',white,17))+
  pin(827,426,'#ffc139')+title('BarangayNav','Local services directory',white,74));
await draw('agentic',['#0a4a46','#192e29'],rings(771,261,'#b1ffbe')+await screen('agentic/kita-kita-demo.poster.jpg',553,98,666,446,-7,'xMinYMid')+
  label(70,305,103,'Kita-Kita','#aeff9a')+label(73,374,39,'AI financial co-pilot',white,500));
await draw('genesync',['#fbf8ec','#ebe6da'],group('translate(587 -102) rotate(18 201 390)',
  repeat(35,i=>{const x=175*Math.sin(i*.258),y=i*26;return line(`M${224-x} ${y}H${224+x}`,'#c6c9bf',6)+circle(224-x,y,13,'#2a6258')+circle(224+x,y,13,'#d7895c')}))+
  label(64,321,100,'GeneSync','#23483f',700,-.05,'Georgia,serif')+label(69,390,36,'Sequence alignment','#23483f',500));
await draw('worksight',['#d0dafb','#859cf2'],rings(839,359,white)+await screen('worksight/2.webp',567,92,924,449,5,'xMinYMin')+
  group('rotate(-5 780 470)',soft(box(626,404,408,123,white,19)+label(657,455,28,'Wellness',ink)+label(657,491,28,'overview',ink)+line('M816 476l29-13 27 23 33-38 35 9 40-29','#425cff',7)))+
  line('M77 145l26 72 30-48 31 48 26-72',ink,17)+title('WorkSight','Burnout risk dashboard',ink,94));
await draw('tindahan',['#ffeecf','#ffd393'],soft(box(614,194,391,345,'#e66540',13)+box(645,266,162,195,'#803638',6)+
  box(840,269,130,270,'#194548',7)+box(853,282,104,130,'#edfaf0',4)+circle(858,453,7,'#e8c379')+
  repeat(6,i=>box(571+i*79,132,79,127,i%2?'#fff9ed':'#ae3634',36)+box(571+i*79,129,79,84,i%2?'#fff9ed':'#ae3634'))+
  repeat(4,i=>box(661+i*35,399-i%2*17,24,49+i%2*17,'#ffd974',4)))+
  label(66,285,91,'Tindahan','#932733',700,-.05,'Georgia,serif')+label(67,367,70,'ni Aling Nena','#932733',700,-.055,'Georgia,serif')+label(71,430,32,'Store management','#932733',500));
await draw('dokq',['#d5efff','#7bbffa'],rings(788,301,white)+await screen('dokq/1.webp',536,87,552,484,-6,'xMinYMin')+
  soft(box(590,427,375,121,white,25)+circle(652,488,35,blue)+line('M634 486l12 14 24-27',white,6)+label(704,500,34,'Appointment',ink))+
  path('M106 115h39v37h37v39h-37v37h-39v-37H69v-39h37z',blue)+title('DokQ','Clinic queue and booking',ink,121));
await draw('fireside',['#421c39','#ad4436'],circle(828,308,230,'#cf573e')+circle(828,308,192,'#f47d45')+
  group('translate(830 304)',soft(path('M0 151C-155 151-164 22-75-91Q-81-39-50-18Q17-84-7-208C81-142 102-59 86-10Q123-42 124-75C181 57 119 151 0 151','#ffe29a')+
  path('M0 151Q-83 131-50 37L-28 58Q11 5 5-31C111 98 39 151 0 151','#fff9e9')+line('M-123 141 116 205M-123 205 116 141','#642b2d',28)))+
  label(68,282,113,'Fireside','#fff0dd',700,-.06,'Georgia,serif')+label(70,370,79,'September','#fff0dd',400,-.05,'Georgia,serif')+
  label(72,441,32,'A Pomodoro companion','#ffcea3',500));
await draw('spaces',['#101b37','#292258'],graph('#97b2ff')+
  group('translate(812 300)',line('M-251 151 249-149M-250-122 248 126M0-262V269',white,3)+
  group('',path('M-198 90 0-45 208-140 0 20Z','#84ffe3')+path('M-170-61 0-225 185 82 0 208Z','#997bff','#eee4ff',3),.85)+
  line('M0 0 183-177m-30 2 30-2-2 31','#ffbb76',8))+
  label(66,232,82,'Four',white)+label(66,315,78,'Fundamental',white)+label(66,398,82,'Spaces',white)+label(68,466,33,'Linear algebra visualizer','#bbceff',500));
await draw('veemah',['#d5c6ff','#8773ef'],rings(799,391,white)+await screen('veemah-pay/dashboard.webp',626,71,790,394,9,'xMinYMin')+
  group('translate(531 260) rotate(-12 225 139)',card('#282053','VeemahPay'))+title('VeemahPay','Digital banking','#211844',84));
await draw('subaybay',['#114663','#12639a'], group('',repeat(23,i=>line(`M${600+i*23} -20C${200+i*34} 146 ${1210-i*10} 390 ${378+i*34} 694`,'#a0ebff',2)),.5)+
  path('M622 685C1112 380 471 182 975-79H1102C592 190 1264 435 758 685Z','#54c5f1')+pin(827,446,'#ff6051')+
  label(59,328,87,'SubaybayPH',white)+label(62,392,35,'Flood control monitoring','#cdebff',500));

// Keep a compact review sheet outside the production bundle.
const sheet = ['portfolio-preview','paperazzi','sagapsat','lingaplink',
  'worksight','genesync','dokq','green','kita','agentic','finance','veemah',
  'odrs','barangay','subaybay','merc','gesture','talambuhay','tindahan','fireside',
  'atm','loan','spaces','youtube'];
const tiles = await Promise.all(sheet.map(async (slug,index) => ({
  left: 16 + index % 4 * 436,
  top: 16 + Math.floor(index / 4) * 250,
  input: await sharp(index ? output+'/'+slug+'.webp' : 'public/images/portfolio-preview.jpg')
    .resize(416,234).png().toBuffer()
})));
await sharp({create:{width:1756,height:1516,channels:3,background:'#07090d'}})
  .composite(tiles).webp({quality:91}).toFile('docs/project-covers.webp');
