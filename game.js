import * as THREE from 'https://cdn.jsdelivr.net/npm/three@0.164.1/build/three.module.js';

const canvas = document.querySelector('#scene');
const renderer = new THREE.WebGLRenderer({canvas, antialias:true, alpha:false});
renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.7));
renderer.setSize(canvas.clientWidth, canvas.clientHeight, false);
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.22;
const scene = new THREE.Scene();
scene.background = new THREE.Color('#a5b8bd');
scene.fog = new THREE.Fog('#a5b8bd', 13, 30);
const camera = new THREE.PerspectiveCamera(43, 1, .1, 60);
const defaultCamera = new THREE.Vector3(0, 2.55, 8.4);
camera.position.copy(defaultCamera);
camera.lookAt(0, 1.25, -.9);
scene.add(new THREE.HemisphereLight('#e7eee8','#42483b',3.1));
const keyLight = new THREE.DirectionalLight('#fff1d2',4.0); keyLight.position.set(-4,8,5); keyLight.castShadow=true; keyLight.shadow.mapSize.set(1024,1024); scene.add(keyLight);
const fill = new THREE.PointLight('#d4e4e6',1.8,18); fill.position.set(0,3,-4); scene.add(fill);
const aisleLight = new THREE.PointLight('#dfbf87',.65,13); aisleLight.position.set(0,.35,1); scene.add(aisleLight);
const mat=(color,roughness=.72,metalness=0)=>new THREE.MeshStandardMaterial({color,roughness,metalness});
const materials={floor:mat('#343c37'),wall:mat('#e4dfd1'),dark:mat('#222c27'),gold:mat('#bd9c66',.35,.55),seat:mat('#4b5c4d',.56),seatLight:mat('#657765',.58),trim:mat('#bc9c69',.32,.5),cream:mat('#e8e1d3'),glass:new THREE.MeshStandardMaterial({color:'#a7c6d2',roughness:.22,metalness:.1,emissive:'#5c8793',emissiveIntensity:.28}),screen:new THREE.MeshStandardMaterial({color:'#10191a',roughness:.25,metalness:.15,emissive:'#25434a',emissiveIntensity:.5})};
function box(parent,name,pos,size,material,opts={}){const m=new THREE.Mesh(new THREE.BoxGeometry(...size),material);m.name=name;m.position.set(...pos);m.castShadow=opts.cast!==false;m.receiveShadow=true;parent.add(m);return m}
function sphere(parent,pos,r,material){const m=new THREE.Mesh(new THREE.SphereGeometry(r,20,16),material);m.position.set(...pos);parent.add(m);return m}
function cylinder(parent,pos,r1,r2,h,material,rotation=[0,0,0]){const m=new THREE.Mesh(new THREE.CylinderGeometry(r1,r2,h,20),material);m.position.set(...pos);m.rotation.set(...rotation);m.castShadow=true;parent.add(m);return m}
// A quiet, warm cabin: polished floor, side walls, sculpted windows and soft coves.
box(scene,'cabin floor',[0,-.18,-2],[7.3,.35,15],materials.floor);
box(scene,'left cabin wall',[-3.72,1.6,-2],[.24,3.8,15],materials.wall);
box(scene,'right cabin wall',[3.72,1.6,-2],[.24,3.8,15],materials.wall);
box(scene,'ceiling fascia',[0,3.85,-2],[7.5,.18,15],materials.dark);
box(scene,'front bulkhead',[0,1.65,-9.45],[7.35,3.8,.22],materials.wall);
box(scene,'front panel',[0,2.08,-9.31],[2.25,2.9,.05],mat('#33443a'));
box(scene,'bulkhead gold line',[0,3.04,-9.26],[1.5,.018,.02],materials.gold,{cast:false});
// cabin windows
for(const side of [-1,1]){
  for(let i=0;i<5;i++){
    const z=4.1-i*2.65;
    const windowFrame=box(scene,'window surround',[side*3.57,2.15,z],[.09,1.24,1.35],materials.gold,{cast:false});
    const window=box(scene,'window',[side*3.505,2.15,z],[.045,1.08,1.19],materials.glass,{cast:false});
    const rim=box(scene,'window ledge',[side*3.45,1.53,z],[.2,.08,1.42],materials.cream,{cast:false});
    const glow=new THREE.PointLight('#b9dbe0',.7,3);glow.position.set(side*3.1,2.2,z);scene.add(glow);
  }
  box(scene,'side console trim',[side*3.48,.9,-1],[.18,.16,13],materials.gold,{cast:false});
}
// overhead sculptural panels and discreet aisle lights
for(let row=0;row<8;row++){
  const z=5-row*1.7;
  box(scene,'suite overhead',[0,3.63,z],[6.55,.19,1.24],mat(row%2?'#314037':'#39443a'),{cast:false});
  box(scene,'cove light',[-.2,3.52,z],[3.1,.035,.94],mat('#c5aa79',.45,.1),{cast:false});
  for(const x of [-2.8,2.8]){const lamp=new THREE.PointLight('#d5b987',.28,2.8);lamp.position.set(x,3.25,z);scene.add(lamp)}
}
// endless sky outside the windows: soft cloudlike billboards behind the cabin windows
const skyMat=new THREE.MeshBasicMaterial({color:'#b8ccd0',transparent:true,opacity:.65});
for(let i=0;i<12;i++){const cloud=new THREE.Mesh(new THREE.SphereGeometry(.48+Math.random()*.55,12,10),skyMat);cloud.scale.set(1.7,.28,.7);cloud.position.set((Math.random()-.5)*8,4.7+Math.random()*1.7,-8+Math.random()*17);scene.add(cloud)}
const seatData=[];
const seatPositions=[{x:-2.48,letter:'A',kind:'WINDOW'},{x:-.86,letter:'D',kind:'CENTER'},{x:.86,letter:'G',kind:'CENTER'},{x:2.48,letter:'K',kind:'WINDOW'}];
function createSeat(row,z,spot){
  const group=new THREE.Group();group.position.set(spot.x,0,z);group.userData={row,letter:spot.letter,kind:spot.kind};scene.add(group);
  const selected=mat('#d7ba82',.44,.15);const shell=box(group,'seat shell',[0,.83,0],[1.14,1.65,1.17],materials.dark);shell.userData.selectable=true;
  box(group,'seat outer',[0,.96,-.03],[1.02,1.43,1.04],materials.seat);
  box(group,'seat cushion',[0,.57,.17],[.91,.24,.77],materials.seatLight);
  const back=box(group,'reclining seat back',[0,1.4,-.34],[.9,1.05,.25],materials.seatLight);back.userData.back=true;
  box(group,'headrest',[0,2.02,-.31],[.67,.31,.3],materials.cream);
  box(group,'left wing',[-.52,1.35,-.32],[.12,.84,.42],materials.seat);
  box(group,'right wing',[.52,1.35,-.32],[.12,.84,.42],materials.seat);
  box(group,'ottoman',[0,.37,1.07],[.83,.3,.64],materials.seat);
  box(group,'ottoman seam',[0,.53,1.07],[.75,.025,.5],materials.trim,{cast:false});
  // side console on aisle-facing edge
  const consoleX=spot.x<0?.69:-.69;
  box(group,'personal console',[consoleX,.57,.14],[.35,.32,1.5],mat('#4a5147'));
  box(group,'console inset',[consoleX,.745,.1],[.28,.018,.89],mat('#27302a'),{cast:false});
  const screen=box(group,'4K display',[consoleX,.98,-.38],[.28,.38,.045],materials.screen);screen.rotation.y=spot.x<0?.12:-.12;
  box(group,'display bezel',[consoleX,.98,-.405],[.3,.4,.026],materials.gold,{cast:false});
  box(group,'suite lamp stem',[consoleX,.99,.42],[.035,.34,.035],materials.gold);
  sphere(group,[consoleX,.82,.42],.105,materials.gold);
  box(group,'privacy screen',[spot.x<0?.55:-.55,1.25,.04],[.06,1.27,1.5],mat('#2c3b32'),{cast:false});
  box(group,'suite side wall',[spot.x<0?.59:-.59,.8,-.52],[.08,1.5,.13],materials.trim,{cast:false});
  // subtle suite number on the aisle console
  const plaque=box(group,'suite plaque',[consoleX,.77,-.32],[.17,.085,.12],materials.gold,{cast:false});
  const seat={group,row,letter:spot.letter,kind:spot.kind,back,screen,consoleX,selected:false};seatData.push(seat);
  return seat;
}
for(let row=1;row<=2;row++)for(const spot of seatPositions)createSeat(row,row===1?-2.65:.55,spot);
// aisle runner and decorative floor details
box(scene,'aisle runner',[0,.008,-1.05],[.55,.025,8.5],mat('#6a6654'),{cast:false});
for(let z=-5;z<3;z+=.55)box(scene,'runner stitch',[0,.023,z],[.48,.006,.012],mat('#aa936a'),{cast:false});
// small brass service carts at the galley, kept visually quiet
for(const x of [-2.4,2.4]){box(scene,'galley credenza',[x,.67,-7.95],[1.35,1.2,.85],mat('#303a32'));box(scene,'galley top',[x,1.3,-7.95],[1.42,.09,.91],materials.gold);}
// selectable suite highlighting
let currentSeat=seatData[0]; currentSeat.selected=true;
const haloGeo=new THREE.BoxGeometry(1.2,.025,1.2);const haloMat=new THREE.MeshBasicMaterial({color:'#d7b777',transparent:true,opacity:.8});const halo=new THREE.Mesh(haloGeo,haloMat);scene.add(halo);
function placeHalo(seat){halo.position.set(seat.group.position.x,.035,seat.group.position.z+.06)}placeHalo(currentSeat);
const raycaster=new THREE.Raycaster(),pointer=new THREE.Vector2();let dragging=false,lastX=0,cameraYaw=0;
function onResize(){const w=canvas.clientWidth,h=canvas.clientHeight;if(!w||!h)return;renderer.setSize(w,h,false);camera.aspect=w/h;camera.updateProjectionMatrix()}
new ResizeObserver(onResize).observe(canvas);onResize();
canvas.addEventListener('pointerdown',e=>{dragging=true;lastX=e.clientX;canvas.setPointerCapture(e.pointerId)});
canvas.addEventListener('pointermove',e=>{if(dragging){cameraYaw=Math.max(-.35,Math.min(.35,cameraYaw+(e.clientX-lastX)*.004));lastX=e.clientX}});
canvas.addEventListener('pointerup',e=>{if(dragging&&Math.abs(e.clientX-lastX)<5){const r=canvas.getBoundingClientRect();pointer.set((e.clientX-r.left)/r.width*2-1,-((e.clientY-r.top)/r.height*2-1));raycaster.setFromCamera(pointer,camera);const hits=raycaster.intersectObjects(scene.children,true);for(const hit of hits){let obj=hit.object;while(obj&& !obj.userData.selectable)obj=obj.parent;if(obj?.userData.selectable){const s=seatData.find(item=>item.group===obj.parent);if(s){setSeat(s);document.querySelector('#seatMap').classList.add('open')}break}}}dragging=false});
function animate(){requestAnimationFrame(animate);const targetX=Math.sin(cameraYaw)*1.5;camera.position.x+=(targetX-camera.position.x)*.04;camera.lookAt(Math.sin(cameraYaw)*.35,1.35,-1);renderer.render(scene,camera)}animate();

// Playable passenger journey
let selectedSeat='1A',elapsed=0,flightStarted=Date.now(),modalMode='',servedCaviar=false,servedDinner=false,wearingPajamas=false,bedMode=false,privacyOn=false,lightsOn=true;
const $=s=>document.querySelector(s);
function showToast(message){const t=$('#toast');t.textContent=message;t.classList.add('show');clearTimeout(showToast.timer);showToast.timer=setTimeout(()=>t.classList.remove('show'),2800)}
function setSeat(seat){currentSeat=seat;seatData.forEach(s=>s.selected=s===seat);selectedSeat=`${seat.row}${seat.letter}`;$('#seatLabel').textContent=`${selectedSeat} · ${seat.kind}`;placeHalo(seat);$('#seatMap').classList.remove('open');$('#seatMap').setAttribute('aria-hidden','true');showToast(`Suite ${selectedSeat} is yours. Make yourself at home.`)}
function makeMap(){for(const row of [1,2]){const holder=document.querySelector(`.map-seats[data-row="${row}"]`);for(const spot of seatPositions){const button=document.createElement('button');const name=`${row}${spot.letter}`;button.textContent=name;button.setAttribute('aria-label',`Select suite ${name}, ${spot.kind.toLowerCase()}`);button.addEventListener('click',()=>setSeat(seatData.find(s=>s.row===row&&s.letter===spot.letter)));holder.append(button)}}}
makeMap();
$('#mapToggle').addEventListener('click',()=>{const map=$('#seatMap');map.classList.toggle('open');map.setAttribute('aria-hidden',String(!map.classList.contains('open')))});
$('#closeMap').addEventListener('click',()=>$('#seatMap').classList.remove('open'));
const modal=$('#modalBackdrop');
function openModal(mode){modalMode=mode;const title=$('#modalTitle'),intro=$('#modalIntro'),eyebrow=$('#modalEyebrow'),content=$('#modalContent'),action=$('#modalAction');content.innerHTML='';
 if(mode==='dining'){eyebrow.textContent='A SEVEN-COURSE JOURNEY';title.textContent='The chef’s table';intro.textContent='A little theatre, a lot of care. Served when you are ready.';const courses=[['01','Amuse-bouche','Comté gougère · garden herbs','Champagne'],['02','The first taste','Hand-dived scallop · yuzu · caviar','Chablis'],['03','From the garden','White asparagus · morels · vin jaune','Burgundy'],['04','A pause','Lemon verbena granita',''],['05','The centrepiece','Wagyu · black truffle · pomme purée','Bordeaux'],['06','A cheese course','Aged Brie de Meaux · honeycomb','Sauternes'],['07','Something sweet','Valrhona chocolate · hazelnut · gold','Espresso']];content.innerHTML=courses.map(c=>`<div class="menu-course"><span class="course-no">${c[0]}</span><span class="course-name">${c[1]}<small class="course-note">${c[2]}</small></span><span class="course-pair">${c[3]}</span></div>`).join('');action.innerHTML='Begin my tasting <span>↗</span>'}
 else {eyebrow.textContent='A MOMENT TO SAVOUR';title.textContent=servedCaviar?'Your next pour?':'A little caviar, a little celebration';intro.textContent='Presented at your suite, with time to enjoy every detail.';content.innerHTML='<div class="ritual-plate"><strong>Golden Ossetra caviar</strong><span>Delicate, nutty pearls · blinis · crème fraîche</span></div><div class="ritual-plate"><strong>Krug Grande Cuvée</strong><span>Chilled to perfection · poured tableside</span></div>';action.innerHTML=servedCaviar?'Another glass, please <span>↗</span>':'Serve my caviar & champagne <span>↗</span>'}
 modal.classList.add('open');modal.setAttribute('aria-hidden','false')}
function closeModal(){modal.classList.remove('open');modal.setAttribute('aria-hidden','true')}
document.querySelectorAll('[data-service]').forEach(button=>button.addEventListener('click',()=>openModal(button.dataset.service)));
$('#modalClose').addEventListener('click',closeModal);modal.addEventListener('click',e=>{if(e.target===modal)closeModal()});document.addEventListener('keydown',e=>{if(e.key==='Escape'){closeModal();$('#seatMap').classList.remove('open')}});
$('#modalAction').addEventListener('click',()=>{if(modalMode==='dining'){servedDinner=true;$('#diningState').textContent='ON ITS WAY';addTableSetting();showToast('Your seven-course tasting is underway. Bon appétit.')}else{servedCaviar=true;$('#caviarState').textContent='SERVED TO YOUR SUITE';addCaviarService();showToast('A chilled glass and Golden Ossetra, just for you.')}closeModal()});
function addTableSetting(){addTray('dinner')};function addCaviarService(){addTray('caviar')}
function addTray(type){const existing=scene.getObjectByName('active service tray');if(existing)scene.remove(existing);const g=new THREE.Group();g.name='active service tray';const x=currentSeat.group.position.x+(currentSeat.consoleX<0?-.95:.95),z=currentSeat.group.position.z+.66;g.position.set(x,.88,z);scene.add(g);box(g,'service tray',[0,0,0],[.9,.055,.59],mat('#ded8c8',.36,.1));box(g,'tray gold rim',[0,.031,0],[.92,.012,.61],materials.gold,{cast:false});cylinder(g,[0,.09,0],.22,.22,.025,mat('#f3eee1'));cylinder(g,[0,.105,0],.17,.17,.008,materials.gold);if(type==='caviar'){cylinder(g,[0,.18,0],.105,.09,.12,mat('#222923'));cylinder(g,[0,.245,0],.093,.09,.018,mat('#222923'));cylinder(g,[.29,.19,-.08],.075,.07,.18,mat('#dacb9b',.15));cylinder(g,[.29,.285,-.08],.075,.075,.009,mat('#eee5d1',.12));}else{cylinder(g,[0,.18,0],.12,.12,.1,mat('#e5dfd1'));cylinder(g,[.28,.2,-.08],.07,.06,.2,mat('#eee8da',.22));}showToast(type==='caviar'?'Your service has arrived at your suite.':'Your table is set. Enjoy every course.')}
function togglePrivacy(){privacyOn=!privacyOn;$('#privacyButton .switch').classList.toggle('on',privacyOn);let panel=currentSeat.group.children.find(c=>c.name==='privacy screen');if(panel){panel.material=privacyOn?mat('#19251e'):mat('#2c3b32');panel.scale.y=privacyOn?1.12:1;panel.position.y=privacyOn?1.35:1.25}showToast(privacyOn?'Privacy screen raised. Your suite, your world.':'Your suite is open to the cabin.')}
function toggleLight(){lightsOn=!lightsOn;$('#lightButton .switch').classList.toggle('on',lightsOn);keyLight.intensity=lightsOn?3.3:.85;fill.intensity=lightsOn?1.8:.65;aisleLight.intensity=lightsOn?.65:.12;showToast(lightsOn?'Warm suite lighting restored.':'Lights softened for a little evening calm.')}
$('#privacyButton').addEventListener('click',togglePrivacy);$('#lightButton').addEventListener('click',toggleLight);
$('#bedButton').addEventListener('click',()=>{bedMode=!bedMode;const back=currentSeat.back;back.rotation.x=bedMode?-.68:0;back.position.y=bedMode?1.02:1.4;currentSeat.group.children.find(c=>c.name==='seat cushion').material=bedMode?mat('#d9d4c7'):materials.seatLight;let overlay=document.querySelector('.sleep-overlay');if(!overlay){overlay=document.createElement('div');overlay.className='sleep-overlay';$('.world').append(overlay)}overlay.style.display=bedMode?'block':'none';$('#bedButton strong').textContent=bedMode?'Return seat upright':'Turndown service';showToast(bedMode?'Your lie-flat bed is ready, with crisp Frette linens.':'Your suite is back in lounge mode.')});
$('#pajamaButton').addEventListener('click',()=>{wearingPajamas=!wearingPajamas;$('#pajamaButton strong').textContent=wearingPajamas?'Pajamas are yours':'Cashmere sleepwear';let badge=document.querySelector('.pajama-badge');if(wearingPajamas&&!badge){badge=document.createElement('div');badge.className='pajama-badge';badge.innerHTML='<b>♧</b> CASHMERE, FOR THE NIGHT';$('.world').append(badge)}if(!wearingPajamas&&badge)badge.remove();showToast(wearingPajamas?'Your soft cashmere sleepwear has arrived.':'Sleepwear returned to your personal wardrobe.')});
$('#callCrew').addEventListener('click',()=>showToast('Your cabin crew has been notified. They’ll be with you shortly.'));
let audioContext=null,ambient=null;$('#soundToggle').addEventListener('click',()=>{if(!audioContext){audioContext=new AudioContext();ambient=audioContext.createOscillator();const gain=audioContext.createGain();const filter=audioContext.createBiquadFilter();ambient.type='sawtooth';ambient.frequency.value=55;filter.type='lowpass';filter.frequency.value=95;gain.gain.value=.018;ambient.connect(filter).connect(gain).connect(audioContext.destination);ambient.start()}if(audioContext.state==='suspended')audioContext.resume();const on=$('#soundToggle').classList.toggle('muted');audioContext.suspend();if(!on)audioContext.resume();$('#soundToggle').textContent=on?'♪':'♫';showToast(on?'Cabin ambience muted.':'A quiet cabin hum, restored.')});
setInterval(()=>{elapsed=Math.floor((Date.now()-flightStarted)/1000);const h=String(Math.floor(elapsed/3600)).padStart(2,'0'),m=String(Math.floor(elapsed/60)%60).padStart(2,'0');$('#flightTime').textContent=`${h}:${m}`},1000);
