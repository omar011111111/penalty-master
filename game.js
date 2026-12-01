import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';

const wrap = document.querySelector('#sceneWrap');
const loading = document.querySelector('#loading');
const aimHint = document.querySelector('#aimHint');
const toast = document.querySelector('#toast');
const overlay = document.querySelector('#resultOverlay');
const playerScoreEl = document.querySelector('#playerScore');
const keeperScoreEl = document.querySelector('#keeperScore');
const statusText = document.querySelector('#statusText');
const shotsText = document.querySelector('#shotsText');
const roundLabel = document.querySelector('#roundLabel');
const actionButton = document.querySelector('#actionButton');
const powerSlider = document.querySelector('#powerSlider');
const powerValue = document.querySelector('#powerValue');
const difficultyOptions = [...document.querySelectorAll('[data-difficulty]')];
const settingsDialog = document.querySelector('#settingsDialog');
const soundButton = document.querySelector('#soundButton');

const scene = new THREE.Scene();
scene.background = new THREE.Color('#122019');
scene.fog = new THREE.Fog('#122019', 13, 32);
const camera = new THREE.PerspectiveCamera(42, 1, .1, 80);
camera.position.set(0, 5.2, 12.8);
camera.lookAt(0, 2.2, -2);
const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: false });
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.15;
wrap.prepend(renderer.domElement);

scene.add(new THREE.HemisphereLight('#d9f5df', '#18251c', 2));
const keyLight = new THREE.DirectionalLight('#f1ffe5', 3.4);
keyLight.position.set(-5, 10, 7); keyLight.castShadow = true;
keyLight.shadow.mapSize.set(1024, 1024); scene.add(keyLight);
const stadiumLight = new THREE.PointLight('#c7ff75', 25, 18); stadiumLight.position.set(0, 6, -4); scene.add(stadiumLight);

const grass = new THREE.Mesh(new THREE.PlaneGeometry(60, 60), new THREE.MeshStandardMaterial({ color: '#254c2f', roughness: .98 }));
grass.rotation.x = -Math.PI / 2; grass.position.set(0, -.03, -6); grass.receiveShadow = true; scene.add(grass);
for (let i = 0; i < 9; i++) {
  const stripe = new THREE.Mesh(new THREE.PlaneGeometry(60, 1.5), new THREE.MeshStandardMaterial({ color: i % 2 ? '#2a5633' : '#22472d', roughness: 1 }));
  stripe.rotation.x = -Math.PI / 2; stripe.position.set(0, -.015, -19 + i * 3.1); scene.add(stripe);
}
// Pitch markings
const lineMat = new THREE.MeshBasicMaterial({ color: '#c9e7c8', transparent: true, opacity: .42 });
function groundLine(w, h, x, z) { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), lineMat); m.rotation.x = -Math.PI / 2; m.position.set(x, .005, z); scene.add(m); }
groundLine(10, .035, 0, 1.2); groundLine(.035, 7, -5, -2.3); groundLine(.035, 7, 5, -2.3); groundLine(10, .035, 0, -5.8);
const circle = new THREE.Mesh(new THREE.RingGeometry(1.46, 1.49, 64), lineMat); circle.rotation.x = -Math.PI / 2; circle.position.set(0, .01, 1.2); scene.add(circle);

// Goal frame and subtle net grid.
const goal = new THREE.Group(); scene.add(goal);
const postMat = new THREE.MeshStandardMaterial({ color: '#f4f6ee', metalness: .15, roughness: .3 });
function bar(a, b, radius = .075, material = postMat, target = goal) {
  const start = new THREE.Vector3(...a), end = new THREE.Vector3(...b), dir = end.clone().sub(start);
  const mesh = new THREE.Mesh(new THREE.CylinderGeometry(radius, radius, dir.length(), 10), material);
  mesh.position.copy(start.clone().add(end).multiplyScalar(.5)); mesh.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir.normalize()); mesh.castShadow = true; target.add(mesh); return mesh;
}
const gx = 4.35, gy = 3.05, gz = -5.4, depth = 1.45;
bar([-gx, .05, gz], [-gx, gy, gz]); bar([gx, .05, gz], [gx, gy, gz]); bar([-gx, gy, gz], [gx, gy, gz]);
bar([-gx, .05, gz], [-gx, .05, gz - depth], .045); bar([gx, .05, gz], [gx, .05, gz - depth], .045); bar([-gx, gy, gz], [-gx, gy, gz-depth], .045); bar([gx, gy, gz], [gx, gy, gz-depth], .045); bar([-gx, gy, gz-depth], [gx, gy, gz-depth], .045);
const netMat = new THREE.LineBasicMaterial({ color: '#d9e6da', transparent: true, opacity: .19 });
for (let i=1;i<12;i++){let x=-gx+2*gx*i/12;const pts=[new THREE.Vector3(x,.05,gz),new THREE.Vector3(x,gy,gz),new THREE.Vector3(x,gy,gz-depth),new THREE.Vector3(x,.05,gz-depth)];scene.add(new THREE.Line(new THREE.BufferGeometry().setFromPoints(pts),netMat));}
for (let j=1;j<7;j++){let y=gy*j/7;scene.add(new THREE.Line(new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(-gx,y,gz),new THREE.Vector3(gx,y,gz)]),netMat));}
for(let i=1;i<6;i++){let x=-gx+2*gx*i/6;scene.add(new THREE.Line(new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(x,.05,gz-depth),new THREE.Vector3(x,gy,gz-depth)]),netMat));}
for(let j=1;j<5;j++){let y=gy*j/5;scene.add(new THREE.Line(new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(-gx,y,gz-depth),new THREE.Vector3(gx,y,gz-depth)]),netMat));}

// A broad stadium bowl surrounds the far end and both touchlines.
const standMat=new THREE.MeshStandardMaterial({color:'#25332d',roughness:.92});
const seatMats=['#b9493f','#d7d6c5','#305b9a','#d39c36','#47704e'].map(color=>new THREE.MeshStandardMaterial({color,roughness:.86}));
const seatGeo=new THREE.BoxGeometry(.66,.15,.42);
const crowdBodyGeo=new THREE.CylinderGeometry(.105,.14,.37,7);
const crowdHeadGeo=new THREE.SphereGeometry(.105,8,7);
const crowdArmGeo=new THREE.CylinderGeometry(.035,.052,.31,5);
const backSeats=[], crowdRows=[], sideSeats=[], sideCrowd=[];
// Rear grandstand rows curve around the goal in a wide arc.
for(let row=0;row<22;row++){
  const radius=8.6+row*.42, y=2.25+row*.19;
  for(let seat=0;seat<84;seat++){
    const angle=-1.16+seat*(2.32/83), x=radius*Math.sin(angle), z=-5.7-radius*Math.cos(angle);
    const spot={x,y,z,rotation:angle};backSeats.push(spot);crowdRows.push({...spot,y:y+.47});
  }
}
// Side grandstands continue the bowl along the pitch edges.
for(const side of [-1,1])for(let row=0;row<17;row++)for(let seat=0;seat<25;seat++){
  const x=side*(8.3+row*.43),z=-8.2+seat*.52,y=1.85+row*.19;
  const spot={x,y,z,rotation:side<0?Math.PI/2:-Math.PI/2};sideSeats.push(spot);sideCrowd.push({...spot,y:y+.47});
}
function addSeats(spots){
  const groups=seatMats.map(material=>new THREE.InstancedMesh(seatGeo,material,spots.length));
  const dummy=new THREE.Object3D();
  const byColor=seatMats.map(()=>[]);spots.forEach(spot=>byColor[Math.floor(Math.random()*byColor.length)].push(spot));
  groups.forEach((mesh,colorIndex)=>{mesh.count=byColor[colorIndex].length;byColor[colorIndex].forEach((spot,i)=>{dummy.position.set(spot.x,spot.y,spot.z);dummy.rotation.y=spot.rotation;dummy.updateMatrix();mesh.setMatrixAt(i,dummy.matrix);});mesh.instanceMatrix.needsUpdate=true;scene.add(mesh);});
}
function addCrowd(spots){
  const bodyGroups=seatMats.map(material=>new THREE.InstancedMesh(crowdBodyGeo,material,spots.length));
  const heads=new THREE.InstancedMesh(crowdHeadGeo,new THREE.MeshStandardMaterial({color:'#b57c57',roughness:.95}),spots.length);
  const arms=new THREE.InstancedMesh(crowdArmGeo,new THREE.MeshStandardMaterial({color:'#b57c57',roughness:.95}),spots.length*2);
  const dummy=new THREE.Object3D(),counts=seatMats.map(()=>0);let headIndex=0,armIndex=0;
  for(const spot of spots){
    const colorIndex=Math.floor(Math.random()*seatMats.length),body=bodyGroups[colorIndex],index=counts[colorIndex]++;
    dummy.position.set(spot.x,spot.y-.17,spot.z);dummy.rotation.set(0,spot.rotation,0);dummy.updateMatrix();body.setMatrixAt(index,dummy.matrix);
    dummy.position.set(spot.x,spot.y+.08,spot.z);dummy.scale.set(1,1.05,1);dummy.updateMatrix();heads.setMatrixAt(headIndex++,dummy.matrix);
    for(const side of [-1,1]){dummy.position.set(spot.x+side*.15,spot.y+.19,spot.z);dummy.rotation.set(0,spot.rotation,side*.2);dummy.scale.set(1,1,1);dummy.updateMatrix();arms.setMatrixAt(armIndex++,dummy.matrix);}
  }
  heads.count=spots.length;heads.instanceMatrix.needsUpdate=true;arms.count=spots.length*2;arms.instanceMatrix.needsUpdate=true;bodyGroups.forEach((mesh,i)=>{mesh.count=counts[i];mesh.instanceMatrix.needsUpdate=true;scene.add(mesh);});scene.add(heads,arms);
}
// Tier rails and a dark upper fascia make the crowd read as a continuous stand.
addSeats(backSeats);addSeats(sideSeats);addCrowd(crowdRows);addCrowd(sideCrowd);
const railMat=new THREE.MeshStandardMaterial({color:'#46534b',roughness:.84});
for(let row=0;row<22;row++){
  const radius=8.6+row*.42,y=2.25+row*.19+.13,points=[];
  for(let n=0;n<=36;n++){const angle=-1.16+n*(2.32/36);points.push(new THREE.Vector3(radius*Math.sin(angle),y,-5.7-radius*Math.cos(angle)));}
  scene.add(new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(points),72,.045,5,false),railMat));
}
for(const side of [-1,1])for(let row=0;row<17;row++){
  const step=new THREE.Mesh(new THREE.BoxGeometry(.24,.16,13.5),railMat);step.position.set(side*(8.35+row*.43),1.78+row*.19,-1.7);scene.add(step);
}
const rearFascia=new THREE.Mesh(new THREE.BoxGeometry(29,.48,1.1),standMat);rearFascia.position.set(0,6.75,-18.5);scene.add(rearFascia);
for(const side of [-1,1]){const fascia=new THREE.Mesh(new THREE.BoxGeometry(1.1,.48,18),standMat);fascia.position.set(side*16,5.6,-1.3);scene.add(fascia);}
const roofMaterial=new THREE.MeshStandardMaterial({color:'#19231f',metalness:.3,roughness:.68});
for(const side of [-1,1]){const mast=new THREE.Mesh(new THREE.BoxGeometry(.22,8.5,.22),roofMaterial);mast.position.set(side*14,4.1,-9);scene.add(mast);const lamp=new THREE.Mesh(new THREE.BoxGeometry(2.4,.18,.7),new THREE.MeshBasicMaterial({color:'#e4ffc4'}));lamp.position.set(side*14,8.35,-9);scene.add(lamp);const glow=new THREE.PointLight('#d9ffb1',32,24);glow.position.set(side*13,8,-8);scene.add(glow);}
const stadiumConcrete=new THREE.MeshStandardMaterial({color:'#202c27',roughness:.94});
const backWall=new THREE.Mesh(new THREE.BoxGeometry(34,8,.8),stadiumConcrete);backWall.position.set(0,4.5,-25.2);scene.add(backWall);
for(const side of [-1,1]){const wall=new THREE.Mesh(new THREE.BoxGeometry(.8,8,36),stadiumConcrete);wall.position.set(side*18,4.5,-7);scene.add(wall);}
const roofRim=new THREE.MeshStandardMaterial({color:'#121a17',metalness:.25,roughness:.8});
const rearRoof=new THREE.Mesh(new THREE.BoxGeometry(36,.35,1.1),roofRim);rearRoof.position.set(0,9,-24.8);scene.add(rearRoof);
for(const side of [-1,1]){const roofSide=new THREE.Mesh(new THREE.BoxGeometry(1.1,.35,38),roofRim);roofSide.position.set(side*18,9,-7);scene.add(roofSide);}

function makeActor(position,yaw=0){const actor=new THREE.Group();actor.position.copy(position);actor.rotation.y=yaw;scene.add(actor);return actor;}
const keeper=makeActor(new THREE.Vector3(0,0,gz+.35));

function makeBall(){const group=new THREE.Group();const white=new THREE.MeshStandardMaterial({color:'#f2f3ec',roughness:.42});const black=new THREE.MeshStandardMaterial({color:'#202820',roughness:.5});const ball=new THREE.Mesh(new THREE.SphereGeometry(.24,24,18),white);ball.castShadow=true;group.add(ball);for(let i=0;i<5;i++){const p=new THREE.Mesh(new THREE.CircleGeometry(.08,5),black);p.position.set(Math.sin(i*1.256)*.17,Math.cos(i*1.256)*.16,.16);p.lookAt(0,0,1);group.add(p);}group.position.set(0,.25,4.5);scene.add(group);return group;}
const ball=makeBall();
const striker=makeActor(new THREE.Vector3(-.85,0,5.5),Math.PI);
const opponentStriker=makeActor(new THREE.Vector3(.85,0,5.5),Math.PI);opponentStriker.visible=false;
const uniformTextures=new Map();
function recolorFabricTexture(texture,hue){
  if(!texture?.image||hue===0)return texture;
  const key=`${texture.uuid}:${hue}`;if(uniformTextures.has(key))return uniformTextures.get(key);
  const source=texture.image,canvas=document.createElement('canvas');canvas.width=source.width;canvas.height=source.height;
  const ctx=canvas.getContext('2d');ctx.filter=`hue-rotate(${hue}deg) saturate(1.18)`;ctx.drawImage(source,0,0,canvas.width,canvas.height);ctx.filter='none';
  const tinted=new THREE.CanvasTexture(canvas);tinted.colorSpace=texture.colorSpace;tinted.wrapS=texture.wrapS;tinted.wrapT=texture.wrapT;tinted.flipY=texture.flipY;tinted.channel=texture.channel;tinted.offset.copy(texture.offset);tinted.repeat.copy(texture.repeat);tinted.center.copy(texture.center);tinted.rotation=texture.rotation;tinted.matrixAutoUpdate=texture.matrixAutoUpdate;tinted.updateMatrix();tinted.needsUpdate=true;uniformTextures.set(key,tinted);return tinted;
}
function makeDressedModel(template,hue){
  const model=template.clone(true);
  model.traverse(part=>{if(part.isMesh&&/soccer ball/i.test(part.name)){part.removeFromParent();return;}if(!part.isMesh)return;part.castShadow=true;part.receiveShadow=true;const dress=material=>{const copy=material.clone();if(copy.name==='Micah | top'){copy.map=recolorFabricTexture(copy.map,hue);copy.color.set('#ffffff');}copy.needsUpdate=true;return copy;};part.material=Array.isArray(part.material)?part.material.map(dress):dress(part.material);});
  const bounds=new THREE.Box3().setFromObject(model),height=bounds.getSize(new THREE.Vector3()).y,scale=1.95/height;model.scale.setScalar(scale);model.position.y=-bounds.min.y*scale;return model;
}
function setActorPose(actor,pose){const next=actor.userData[`${pose}Model`];if(!next)return;const previous=actor.userData.activeModel;if(previous===next)return;if(previous)actor.remove(previous);actor.add(next);actor.userData.activeModel=next;}
const modelLoadingText=loading.querySelector('span:last-child');
actionButton.disabled=true;modelLoadingText.textContent='LOADING MATCH PLAYERS';
Promise.all([new GLTFLoader().loadAsync('./assets/professional-soccer-standing.glb'),new GLTFLoader().loadAsync('./assets/professional-soccer-kicking.glb')]).then(([standing,kicking])=>{
  for(const [actor,hue] of [[striker,220],[opponentStriker,0],[keeper,105]]){actor.userData.idleModel=makeDressedModel(standing.scene,hue);actor.userData.kickModel=makeDressedModel(kicking.scene,hue);setActorPose(actor,'idle');}
  actionButton.disabled=false;loading.classList.add('hidden');setTimeout(()=>loading.remove(),450);setPhase('player-aim');
}).catch(error=>{console.error('Unable to load footballer models',error);modelLoadingText.textContent='PLAYER MODEL DID NOT LOAD';statusText.textContent='CHECK THE LOCAL SERVER';commentate('loadError');});

const raycaster=new THREE.Raycaster();const pointer=new THREE.Vector2();const target=new THREE.Vector3(0,1.5,gz);const aimMarker=new THREE.Group();
const ring=new THREE.Mesh(new THREE.RingGeometry(.1,.13,32),new THREE.MeshBasicMaterial({color:'#d5ff75',side:THREE.DoubleSide}));aimMarker.add(ring);const dot=new THREE.Mesh(new THREE.CircleGeometry(.045,20),new THREE.MeshBasicMaterial({color:'#d5ff75',side:THREE.DoubleSide}));dot.position.z=.005;aimMarker.add(dot);scene.add(aimMarker);aimMarker.position.copy(target);aimMarker.visible=true;
let playerScore=0,keeperScore=0,shot=0,team='player',suddenDeath=false,phase='player-aim',animation=null,soundOn=true,toastTimer,saveLocked=false,hasAimed=false;
let difficulty='easy';try{difficulty=localStorage.getItem('penaltyMasterDifficulty')==='tough'?'tough':'easy';}catch{}
let audioContext,crowdGain,chantGain,noiseBuffer,crowdSource,chantOscillators=[],crowdPulseTimer,cheerTimer;
const ksLines={
  ready:'وُچیو! یِیہ شاٹ آو۔',
  kick:'شاٹ آو! عمر چھُ گول منز۔',
  aiTurn:'عمر چھُ تیار۔ وُچیو شاٹ کَتھ پٮ۪ٹھ آو۔',
  savedByUmar:'عمر چھُ شاٹ بچاوُن! کِتھ زبردست سیو۔',
  goal:'گول! گول! عمر ہیکُن نہٕ تھاوِتھ۔',
  greatSave:'واہ! بہترین سیو۔ اے آئی شاٹ چھُ ناکام۔',
  aiGoal:'اے آئی ٹیم چھُ گول کران۔',
  suddenDeath:'سکور برابر چھُ۔ ہاوی آو سڈن ڈیتھ۔',
  nextRound:'اَگلی راؤنڈس منز یِیہ شاٹ۔',
  win:'فائنل سیٹی! توہیہ چھِ شوٹ آؤٹ جیتن۔',
  lose:'فائنل سیٹی! اے آئی ٹیم چھِ شوٹ آؤٹ جیتان۔',
  loadError:'پلیئر لوڈ گژھِ نہٕ۔ وی ایس کوڈ منز لائیو سرور شروع کٔریو۔'
};
let ksVoice=null;
function selectKashmiriVoice(){if(!('speechSynthesis'in window))return null;ksVoice=speechSynthesis.getVoices().find(v=>/^ks([_-]|$)/i.test(v.lang))||null;return ksVoice;}
if('speechSynthesis'in window){selectKashmiriVoice();speechSynthesis.addEventListener('voiceschanged',selectKashmiriVoice);}
function commentate(key){const line=ksLines[key];if(!line||!ksVoice||!('speechSynthesis'in window))return;speechSynthesis.cancel();const utterance=new SpeechSynthesisUtterance(line);utterance.voice=ksVoice;utterance.lang=ksVoice.lang;utterance.rate=.9;utterance.pitch=.95;speechSynthesis.speak(utterance);}
function startCrowdAudio(){
  if(!soundOn)return;
  try{
    audioContext??=new(window.AudioContext||window.webkitAudioContext)();
    if(audioContext.state==='suspended')audioContext.resume();
    if(crowdSource){crowdGain.gain.setTargetAtTime(.024,audioContext.currentTime,.4);return;}
    const length=audioContext.sampleRate*3;noiseBuffer=audioContext.createBuffer(1,length,audioContext.sampleRate);const samples=noiseBuffer.getChannelData(0);for(let i=0;i<length;i++)samples[i]=(Math.random()*2-1)*.72;
    crowdSource=audioContext.createBufferSource();crowdSource.buffer=noiseBuffer;crowdSource.loop=true;
    const lowpass=audioContext.createBiquadFilter();lowpass.type='lowpass';lowpass.frequency.value=880;lowpass.Q.value=.55;
    crowdGain=audioContext.createGain();crowdGain.gain.value=.024;crowdSource.connect(lowpass);lowpass.connect(crowdGain);crowdGain.connect(audioContext.destination);crowdSource.start();
    crowdPulseTimer=setInterval(()=>{if(!soundOn||audioContext.state!=='running')return;const now=audioContext.currentTime;crowdGain.gain.setTargetAtTime(.035+Math.random()*.018,now,.22);clearTimeout(cheerTimer);cheerTimer=setTimeout(()=>{if(!soundOn)return;const t=audioContext.currentTime;crowdGain.gain.setTargetAtTime(.024,t,.48);},720);},1650);
  }catch{}
}
function crowdCheer(){if(!soundOn)return;startCrowdAudio();if(!audioContext||!crowdGain)return;const now=audioContext.currentTime;crowdGain.gain.setTargetAtTime(.095,now,.07);setTimeout(()=>{if(soundOn&&crowdGain){const t=audioContext.currentTime;crowdGain.gain.setTargetAtTime(.025,t,.7);}},1300);}
function beep(freq=500,duration=.09,type='sine'){if(!soundOn)return;try{audioContext??=new(window.AudioContext||window.webkitAudioContext)();const osc=audioContext.createOscillator(),gain=audioContext.createGain();osc.type=type;osc.frequency.value=freq;gain.gain.setValueAtTime(.045,audioContext.currentTime);gain.gain.exponentialRampToValueAtTime(.001,audioContext.currentTime+duration);osc.connect(gain);gain.connect(audioContext.destination);osc.start();osc.stop(audioContext.currentTime+duration);}catch{}}
function showToast(text){toast.textContent=text;toast.classList.add('show');clearTimeout(toastTimer);toastTimer=setTimeout(()=>toast.classList.remove('show'),1000);}
function updateHud(){
  playerScoreEl.textContent=playerScore;keeperScoreEl.textContent=keeperScore;
  const label=suddenDeath?'SUDDEN DEATH':`${team==='player'?'YOU':'UMAR'} · SHOT ${shot+1} / 5`;
  shotsText.textContent=label;roundLabel.textContent=suddenDeath?'SUDDEN DEATH':`${team==='player'?'YOU':'UMAR'} · ${shot+1}/5`;
}
function aimAt(event){
  if(!['player-aim','ai-flight'].includes(phase)||saveLocked)return;
  const rect=renderer.domElement.getBoundingClientRect();pointer.x=((event.clientX-rect.left)/rect.width)*2-1;pointer.y=-((event.clientY-rect.top)/rect.height)*2+1;raycaster.setFromCamera(pointer,camera);
  const plane=new THREE.Plane(new THREE.Vector3(0,0,1),-gz),hit=new THREE.Vector3();
  if(raycaster.ray.intersectPlane(plane,hit)){target.set(THREE.MathUtils.clamp(hit.x,-4.05,4.05),THREE.MathUtils.clamp(hit.y,.25,2.85),gz);if(phase==='ai-flight')hasAimed=true;aimMarker.position.copy(target);aimMarker.visible=true;aimHint.classList.add('hidden');}
}
renderer.domElement.addEventListener('pointermove',aimAt);renderer.domElement.style.touchAction='none';
renderer.domElement.addEventListener('pointerleave',event=>{if(event.pointerType==='mouse'&&phase==='player-aim')aimMarker.visible=false;});
renderer.domElement.addEventListener('pointerenter',()=>{if(['player-aim','ai-flight'].includes(phase))aimMarker.visible=true;});
renderer.domElement.addEventListener('pointerdown',event=>{if(event.button===0){startCrowdAudio();renderer.domElement.setPointerCapture?.(event.pointerId);aimAt(event);}});
function setPhase(next){
  phase=next;const saving=next==='ai-flight';statusText.textContent=next==='player-aim'?'YOUR SHOT':saving?'UMAR SHOOTING · TOUCH TO DIVE':'BALL IN PLAY';
  actionButton.innerHTML=saving?'DIVE TO SAVE <span aria-hidden="true">↙</span>':'SHOOT <span aria-hidden="true">↗</span>';actionButton.disabled=!['player-aim','ai-flight'].includes(next);actionButton.classList.toggle('is-save',saving);
  aimHint.textContent=saving?'TOUCH WHERE YOU WILL DIVE':'TOUCH THE GOAL TO AIM';aimHint.classList.toggle('hidden',next==='player-flight'||next==='ai-wait'||next==='done');aimMarker.visible=['player-aim','ai-flight'].includes(next);
}
function resetActors(){keeper.position.set(0,0,gz+.35);keeper.rotation.set(0,0,0);setActorPose(striker,'idle');setActorPose(opponentStriker,'idle');striker.rotation.set(0,Math.PI,0);opponentStriker.rotation.set(0,Math.PI,0);striker.visible=true;opponentStriker.visible=false;ball.position.set(0,.25,4.5);ball.rotation.set(0,0,0);target.set(0,1.5,gz);aimMarker.position.copy(target);}
function advancePlayerShot(){
  shot++;resetActors();saveLocked=false;hasAimed=false;
  if(suddenDeath){team='ai';shot=0;updateHud();startAiShot();return;}
  if(shot>=5){team='ai';shot=0;showToast('YOUR FIVE SHOTS ARE DONE');updateHud();startAiShot();return;}
  team='player';updateHud();setPhase('player-aim');
}
function beginPlayerShot(){
  if(phase!=='player-aim')return;startCrowdAudio();commentate('kick');setPhase('player-flight');setActorPose(striker,'kick');striker.rotation.x=-.25;beep(180,.07,'triangle');
  const power=Number(powerSlider.value)/100,end=target.clone(),spread=power*.32;end.x=THREE.MathUtils.clamp(end.x+(Math.random()-.5)*spread,-4.15,4.15);end.y=THREE.MathUtils.clamp(end.y+(Math.random()-.5)*spread,.18,2.95);end.z=gz+.18;
  const tough=difficulty==='tough',readChance=tough?.82:.4,errorX=tough?1.7:3.1,errorY=tough?1.15:1.85;
  const keeperGuess=Math.random()<readChance?{x:THREE.MathUtils.clamp(target.x+(Math.random()-.5)*errorX,-3.4,3.4),y:THREE.MathUtils.clamp(target.y+(Math.random()-.5)*errorY,.5,2.4)}:{x:(Math.random()-.5)*2,y:.8+Math.random()};
  animation={type:'player',start:ball.position.clone(),end,elapsed:0,duration:1.05-power*.42,keeperStart:keeper.position.clone(),keeperEnd:new THREE.Vector3(keeperGuess.x,0,gz+.35),keeperTarget:keeperGuess};
}
function startAiShot(){
  team='ai';updateHud();ball.position.set(0,.25,4.5);setActorPose(striker,'idle');setActorPose(opponentStriker,'kick');striker.visible=false;opponentStriker.visible=true;opponentStriker.rotation.x=-.25;commentate('aiTurn');
  target.set(0,1.5,gz);aimMarker.position.copy(target);aimMarker.visible=true;saveLocked=false;hasAimed=false;
  const tough=difficulty==='tough',aiTarget={x:(Math.random()-.5)*(tough?7.8:5.6),y:(tough?.32:.48)+Math.random()*(tough?2.55:1.9)};
  animation={type:'ai',start:ball.position.clone(),end:new THREE.Vector3(aiTarget.x,aiTarget.y,gz+.18),elapsed:0,duration:tough?.68:1.18,keeperStart:keeper.position.clone(),keeperEnd:keeper.position.clone(),aiTarget};setPhase('ai-flight');
}
function finishShot(){
  const current=animation;animation=null;
  if(current.type==='player'){
    const tough=difficulty==='tough',caught=Math.abs(current.keeperTarget.x-current.end.x)<(tough?1.02:.72)&&Math.abs(current.keeperTarget.y-current.end.y)<(tough?.74:.52);
    if(caught){showToast('SAVED BY UMAR');commentate('savedByUmar');crowdCheer();beep(140,.3,'sawtooth');}else{playerScore++;showToast('GOAL!');commentate('goal');crowdCheer();beep(720,.22);setTimeout(()=>beep(920,.25),120);}
    updateHud();setTimeout(advancePlayerShot,720);return;
  }
  const tough=difficulty==='tough',saved=saveLocked&&hasAimed&&Math.abs(target.x-current.aiTarget.x)<(tough?.8:1.38)&&Math.abs(target.y-current.aiTarget.y)<(tough?.62:.98);
  if(saved){showToast('GREAT SAVE!');commentate('greatSave');crowdCheer();beep(620,.25);}else{keeperScore++;showToast('UMAR SCORES');commentate('aiGoal');crowdCheer();beep(150,.25,'sawtooth');}
  setPhase('ai-wait');setTimeout(()=>{
    resetActors();
    if(suddenDeath){if(playerScore!==keeperScore){endGame();return;}team='player';shot=0;updateHud();setPhase('player-aim');return;}
    shot++;
    if(shot>=5){if(playerScore!==keeperScore){endGame();return;}suddenDeath=true;team='player';shot=0;showToast('SUDDEN DEATH');commentate('suddenDeath');updateHud();setPhase('player-aim');return;}
    updateHud();setTimeout(startAiShot,420);
  },820);
}function activate(){if(phase==='player-aim'){beginPlayerShot();return;}if(phase==='ai-flight'){saveLocked=true;aimMarker.visible=false;if(animation)animation.keeperEnd.set(target.x,0,gz+.35);statusText.textContent='DIVE COMMITTED';actionButton.disabled=true;beep(300,.08,'triangle');}}
actionButton.addEventListener('click',activate);
function updatePowerUI(){powerValue.textContent=`${powerSlider.value}%`;const ratio=(Number(powerSlider.value)-25)/75*100;powerSlider.style.background=`linear-gradient(90deg,#d6f579 0 ${ratio}%,#44514a ${ratio}% 100%)`;}
powerSlider.addEventListener('input',updatePowerUI);
function setDifficulty(level){difficulty=level==='tough'?'tough':'easy';difficultyOptions.forEach(option=>option.setAttribute('aria-pressed',String(option.dataset.difficulty===difficulty)));try{localStorage.setItem('penaltyMasterDifficulty',difficulty);}catch{}}
setDifficulty(difficulty);updatePowerUI();updateHud();
document.querySelector('#settingsButton').addEventListener('click',()=>settingsDialog.showModal());
document.querySelector('#closeSettings').addEventListener('click',()=>settingsDialog.close());
document.querySelector('#settingsDone').addEventListener('click',()=>settingsDialog.close());
difficultyOptions.forEach(option=>option.addEventListener('click',()=>setDifficulty(option.dataset.difficulty)));
settingsDialog.addEventListener('click',event=>{if(event.target===settingsDialog)settingsDialog.close();});
function endGame(){phase='done';actionButton.disabled=true;const win=playerScore>keeperScore,draw=playerScore===keeperScore;document.querySelector('#resultIcon').textContent=win?'🏆':draw?'🤝':'🧤';document.querySelector('#resultTitle').textContent=win?'YOU WIN THE SHOOTOUT.':draw?'SHOOTOUT DRAW.':'UMAR WINS THE SHOOTOUT.';document.querySelector('#resultMessage').textContent=`Final score: ${playerScore} - ${keeperScore}.`;commentate(win?'win':draw?'suddenDeath':'lose');crowdCheer();overlay.classList.add('show');overlay.setAttribute('aria-hidden','false');}
function reset(){playerScore=0;keeperScore=0;shot=0;team='player';suddenDeath=false;animation=null;hasAimed=false;saveLocked=false;resetActors();aimHint.classList.remove('hidden');overlay.classList.remove('show');overlay.setAttribute('aria-hidden','true');setPhase('player-aim');updateHud();}
document.querySelector('#restartButton').addEventListener('click',reset);document.querySelector('#playAgain').addEventListener('click',reset);
soundButton.addEventListener('click',()=>{soundOn=!soundOn;document.querySelector('#soundIcon').textContent=soundOn?'♫':'♪';soundButton.setAttribute('aria-label',soundOn?'Mute sound':'Turn sound on');if(soundOn){startCrowdAudio();beep(550);}else if(audioContext){const now=audioContext.currentTime;crowdGain?.gain.setTargetAtTime(.0001,now,.15);if('speechSynthesis'in window)speechSynthesis.cancel();}});

function resize(){const r=wrap.getBoundingClientRect();renderer.setSize(r.width,r.height,false);camera.aspect=r.width/r.height;camera.updateProjectionMatrix();}
new ResizeObserver(resize).observe(wrap);resize();
const clock=new THREE.Clock();function animate(){requestAnimationFrame(animate);const dt=Math.min(clock.getDelta(),.05);if(animation){animation.elapsed+=dt;const t=Math.min(animation.elapsed/animation.duration,1);const eased=t*t*(3-2*t);ball.position.lerpVectors(animation.start,animation.end,eased);ball.position.y=THREE.MathUtils.lerp(animation.start.y,animation.end.y,eased)+Math.sin(t*Math.PI)*1.15;ball.rotation.x+=dt*7;ball.rotation.z+=dt*4;keeper.position.lerpVectors(animation.keeperStart,animation.keeperEnd,eased);const diveX=animation.type==='player'?animation.keeperTarget.x:target.x;const lean=diveX>0?-.36:.36;keeper.rotation.z=lean*eased;keeper.rotation.x=-.2*eased;if(t>=1)finishShot();}else{ball.rotation.y+=dt*.35;}renderer.render(scene,camera);}animate();
