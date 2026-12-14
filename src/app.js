import * as THREE from 'three';

const $ = s => document.querySelector(s);
const state = {mode:'3d', preset:'room', duration:8, fps:30, frames:[null], frame:0, tool:'pen', drawing:false, start:null, sceneData:{}};
const status = msg => $('#status').textContent = msg;
const host = $('#threeHost');
let renderer, scene, camera, objects=[], animationId=null, recording=false, recorder=null, chunks=[];
const sceneColors = {room:0x171c29,underwater:0x031b2d,forest:0x15251b,street:0x17121d};
function init3D(){
 scene = new THREE.Scene(); scene.background = new THREE.Color(sceneColors.room); scene.fog = new THREE.Fog(sceneColors.room,8,28);
 camera = new THREE.PerspectiveCamera(72,1,.1,100); camera.position.set(0,1.65,5);
 renderer = new THREE.WebGLRenderer({antialias:false,powerPreference:'low-power',preserveDrawingBuffer:true});
 renderer.setPixelRatio(Math.min(devicePixelRatio,1.5)); renderer.outputColorSpace=THREE.SRGBColorSpace;
 host.appendChild(renderer.domElement); resize(); window.addEventListener('resize',resize);
 buildPreset('room'); animate();
}
function resize(){if(!renderer)return; const w=host.clientWidth||320,h=host.clientHeight||180; renderer.setSize(w,h,false); camera.aspect=w/h; camera.updateProjectionMatrix();}
function mat(color,rough=.85){return new THREE.MeshStandardMaterial({color,roughness:rough});}
function addBox(x,y,z,sx,sy,sz,color){const m=new THREE.Mesh(new THREE.BoxGeometry(sx,sy,sz),mat(color));m.position.set(x,y,z);scene.add(m);objects.push(m);return m;}
function buildPreset(type){
 state.preset=type; objects.forEach(o=>scene.remove(o)); objects=[];
 const bg=sceneColors[type];scene.background.setHex(bg);scene.fog=new THREE.Fog(bg,type==='underwater'?4:8,type==='underwater'?20:32);
 scene.add(new THREE.HemisphereLight(0xaecbff,0x25202a,Number($('#brightness').value)));
 const key=new THREE.DirectionalLight(type==='street'?0x9abaff:0xffd8a1,Number($('#brightness').value));key.position.set(-3,7,5);scene.add(key);
 if(type==='room'){
  addBox(0,-.12,0,10,.2,12,0x393b43);addBox(0,2.7,-5,10,5.5,.2,0x55515a);
  addBox(-5,2.7,0,.2,5.5,10,0x48434b);addBox(5,2.7,0,.2,5.5,10,0x48434b);
  addBox(0,5.4,0,10,.2,10,0x292d37);addBox(-2,2.2,-4.82,2.2,2.5,.12,0x243c55);
  const glow=new THREE.PointLight(0xffc58c,2.5,9);glow.position.set(-2,3.4,-3.8);scene.add(glow);
 }else if(type==='underwater'){
  addBox(0,-2,0,35,.3,35,0x123a48);
  for(let i=0;i<18;i++){let x=(Math.random()-.5)*22,z=-Math.random()*24;let h=1+Math.random()*3;addBox(x,h/2,z,.15,h,.15,0x1b6b68);}
  for(let i=0;i<14;i++){let g=new THREE.SphereGeometry(.06+Math.random()*.09,8,8),m=new THREE.MeshBasicMaterial({color:0x83d9ed,transparent:true,opacity:.45});let b=new THREE.Mesh(g,m);b.position.set((Math.random()-.5)*14,Math.random()*5-1,-Math.random()*18);scene.add(b);objects.push(b);}
 }else if(type==='forest'){
  addBox(0,-.2,-5,28,.3,35,0x263c2b);
  for(let i=0;i<26;i++){let x=(Math.random()-.5)*18,z=-Math.random()*24-1;addBox(x,1.5,z,.35,3,.35,0x493a2b);let crown=new THREE.Mesh(new THREE.ConeGeometry(1.2,3,7),mat(0x294b36));crown.position.set(x,3.5,z);scene.add(crown);objects.push(crown);}
 }else{
  addBox(0,-.2,-6,24,.3,38,0x282a34);
  for(let i=0;i<8;i++){let x=(i%2?1:-1)*(4+Math.floor(i/2)*2.5),z=-3-Math.floor(i/2)*7;addBox(x,2,z,2.5,4,2,0x353440);let win=addBox(x,2.2,z+1.01,.8,1.1,.04,0x6b7895);win.material.emissive=new THREE.Color(0x344d82);}
  const lamp=new THREE.PointLight(0xffb66b,3,14);lamp.position.set(0,3,-4);scene.add(lamp);
 }
 camera.position.set(0,1.65,5);camera.rotation.set(0,0,0);$('#look').value=0;
 state.sceneData={preset:type,camera:{position:[...camera.position.toArray()],rotation:[...camera.rotation.toArray()]},duration:state.duration,fps:state.fps};
 render();
}
function render(){if(renderer&&scene&&camera)renderer.render(scene,camera);}
let dragging=false,lastPointer=null;
renderer.domElement.addEventListener('pointerdown',e=>{dragging=true;lastPointer={x:e.clientX,y:e.clientY};renderer.domElement.setPointerCapture(e.pointerId);});
renderer.domElement.addEventListener('pointermove',e=>{if(!dragging||!lastPointer)return;const dx=e.clientX-lastPointer.x,dy=e.clientY-lastPointer.y;camera.rotation.order='YXZ';camera.rotation.y-=dx*.004;camera.rotation.x=Math.max(-1.2,Math.min(1.2,camera.rotation.x-dy*.004));lastPointer={x:e.clientX,y:e.clientY};$('#look').value=Math.round(THREE.MathUtils.radToDeg(camera.rotation.y));render();});
renderer.domElement.addEventListener('pointerup',()=>{dragging=false;lastPointer=null;});
renderer.domElement.addEventListener('pointercancel',()=>{dragging=false;lastPointer=null;});
function animate(){animationId=requestAnimationFrame(animate);render();}
function move(dir){const v=new THREE.Vector3();camera.getWorldDirection(v);v.y=0;v.normalize();const side=new THREE.Vector3().crossVectors(v,camera.up).normalize();const step=.45;if(dir==='forward')camera.position.addScaledVector(v,step);if(dir==='back')camera.position.addScaledVector(v,-step);if(dir==='left')camera.position.addScaledVector(side,step);if(dir==='right')camera.position.addScaledVector(side,-step);render();}
document.querySelectorAll('[data-move]').forEach(b=>b.addEventListener('click',()=>move(b.dataset.move)));
$('#brightness').addEventListener('input',()=>{buildPreset(state.preset);});
$('#look').addEventListener('input',e=>{camera.rotation.y=THREE.MathUtils.degToRad(Number(e.target.value));render();});
$('#quality').addEventListener('change',e=>{renderer.setPixelRatio(Math.min(devicePixelRatio*Number(e.target.value),1.5));render();});
$('#applyPreset').addEventListener('click',()=>buildPreset($('#preset').value));
$('#resetCamera').addEventListener('click',()=>{camera.position.set(0,1.65,5);camera.rotation.set(0,0,0);$('#look').value=0;render();});
$('#applyPrompt').addEventListener('click',()=>{
 const p=$('#prompt').value.toLowerCase();
 let type=p.includes('underwater')||p.includes('ocean')||p.includes('deep sea')?'underwater':p.includes('forest')||p.includes('tree')?'forest':p.includes('street')||p.includes('city')||p.includes('night')?'street':'room';
 $('#preset').value=type;buildPreset(type);
 status('Basic preset selected from keywords. This is rule-based, not AI image or 3D generation.');
});
function setMode(mode){
 state.mode=mode;document.querySelectorAll('.tab').forEach(t=>t.classList.toggle('active',t.dataset.mode===mode));
 const is3d=mode==='3d';host.classList.toggle('hide',!is3d);$('#drawCanvas').classList.toggle('hide',is3d);
 $('#cameraPanel').classList.toggle('hide',!is3d);$('#drawPanel').classList.toggle('hide',is3d);
 $('#stageTitle').textContent=is3d?'3D preview':'2D frame canvas';$('#stageHint').textContent=is3d?'Tap movement controls · drag to rotate':'Draw with your finger · select a tool';
 if(!is3d)drawFrame();
}
document.querySelectorAll('.tab').forEach(t=>t.addEventListener('click',()=>setMode(t.dataset.mode)));

// Basic 2D frame-by-frame canvas
const canvas=$('#drawCanvas'),ctx=canvas.getContext('2d');let frames=[null];state.frames=frames;
function blank(){const c=document.createElement('canvas');c.width=960;c.height=540;return c;}
function ensureFrame(i){if(!frames[i]){frames[i]=blank();}return frames[i];}
function drawFrame(){ctx.clearRect(0,0,canvas.width,canvas.height);ctx.fillStyle='#111827';ctx.fillRect(0,0,canvas.width,canvas.height);if(frames[state.frame])ctx.drawImage(frames[state.frame],0,0);renderTimeline();}
function saveFrame(){const c=ensureFrame(state.frame);c.getContext('2d').clearRect(0,0,960,540);c.getContext('2d').drawImage(canvas,0,0);}
function renderTimeline(){const t=$('#timeline');t.innerHTML='';frames.forEach((f,i)=>{const b=document.createElement('button');b.className='frame'+(i===state.frame?' active':'');b.textContent='Frame '+(i+1);b.onclick=()=>{saveFrame();state.frame=i;drawFrame();};t.appendChild(b);});}
function point(e){const r=canvas.getBoundingClientRect();return {x:(e.clientX-r.left)*canvas.width/r.width,y:(e.clientY-r.top)*canvas.height/r.height};}
let startPoint=null;
canvas.addEventListener('pointerdown',e=>{e.preventDefault();canvas.setPointerCapture(e.pointerId);saveFrame();state.drawing=true;startPoint=point(e);ctx.strokeStyle=$('#color').value;ctx.fillStyle=$('#color').value;ctx.lineWidth=Number($('#size').value);ctx.lineCap='round';ctx.lineJoin='round';if(state.tool==='pen'||state.tool==='erase'){ctx.beginPath();ctx.moveTo(startPoint.x,startPoint.y);}});
canvas.addEventListener('pointermove',e=>{if(!state.drawing)return;e.preventDefault();const p=point(e);if(state.tool==='pen'||state.tool==='erase'){ctx.globalCompositeOperation=state.tool==='erase'?'destination-out':'source-over';ctx.lineTo(p.x,p.y);ctx.stroke();}});
canvas.addEventListener('pointerup',e=>{if(!state.drawing)return;const p=point(e);ctx.globalCompositeOperation='source-over';if(state.tool==='line'){ctx.beginPath();ctx.moveTo(startPoint.x,startPoint.y);ctx.lineTo(p.x,p.y);ctx.stroke();}if(state.tool==='rect')ctx.strokeRect(startPoint.x,startPoint.y,p.x-startPoint.x,p.y-startPoint.y);if(state.tool==='circle'){ctx.beginPath();ctx.ellipse((p.x+startPoint.x)/2,(p.y+startPoint.y)/2,Math.abs(p.x-startPoint.x)/2,Math.abs(p.y-startPoint.y)/2,0,0,Math.PI*2);ctx.stroke();}state.drawing=false;saveFrame();});
document.querySelectorAll('[data-tool]').forEach(b=>b.onclick=()=>{state.tool=b.dataset.tool;document.querySelectorAll('[data-tool]').forEach(x=>x.classList.toggle('active',x===b));});
$('#clear2d').onclick=()=>{ctx.clearRect(0,0,960,540);ctx.fillStyle='#111827';ctx.fillRect(0,0,960,540);saveFrame();};
$('#addFrame').onclick=()=>{saveFrame();frames.splice(state.frame+1,0,null);state.frame++;drawFrame();};
$('#duplicateFrame').onclick=()=>{saveFrame();const c=blank();c.getContext('2d').drawImage(frames[state.frame],0,0);frames.splice(state.frame+1,0,c);state.frame++;drawFrame();};
$('#deleteFrame').onclick=()=>{if(frames.length===1){frames[0]=null;}else{frames.splice(state.frame,1);state.frame=Math.max(0,state.frame-1);}drawFrame();};
function canvasStream(c,fps){return c.captureStream(fps);}
function downloadBlob(blob,name){const url=URL.createObjectURL(blob),a=document.createElement('a');a.href=url;a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(url),1500);}
function startRecording(sourceCanvas,name,fps,duration){
 if(!window.MediaRecorder||!sourceCanvas.captureStream){status('Recording is not supported in this browser. Try Chrome.');return;}
 const stream=sourceCanvas.captureStream(fps);let mime='video/webm;codecs=vp9';if(!MediaRecorder.isTypeSupported(mime))mime='video/webm';
 try{recorder=new MediaRecorder(stream,{mimeType:mime});chunks=[];recorder.ondataavailable=e=>{if(e.data.size)chunks.push(e.data);};recorder.onstop=()=>{downloadBlob(new Blob(chunks,{type:'video/webm'}),name);status('Recording exported.');recording=false;$('#record').textContent='● Record WebM';};recorder.start();recording=true;setTimeout(()=>{if(recorder?.state==='recording')recorder.stop();},duration*1000);status('Recording for '+duration+' seconds…');}catch(err){status('Could not start recording: '+err.message);}
}
$('#record').onclick=()=>{if(recording){recorder.stop();return;}startRecording(renderer.domElement,'anim-studio-3d.webm',Number($('#fps').value),Math.min(30,Number($('#duration').value)||8));$('#record').textContent='■ Stop recording';};
$('#play2d').onclick=()=>{if(!frames.some(Boolean)){status('Draw at least one frame first.');return;}let i=0;const fps=Number($('#fps').value);const timer=setInterval(()=>{state.frame=i%frames.length;drawFrame();i++;if(i>=frames.length*3)clearInterval(timer);},1000/fps);};
$('#export2d').onclick=()=>{const out=document.createElement('canvas');out.width=960;out.height=540;const c=out.getContext('2d');let i=0;const fps=Number($('#fps').value),duration=Math.max(1,Number($('#duration').value)||8);const stream=out.captureStream(fps);if(!window.MediaRecorder){status('MediaRecorder unavailable.');return;}let rec=new MediaRecorder(stream);let data=[];rec.ondataavailable=e=>{if(e.data.size)data.push(e.data);};rec.onstop=()=>downloadBlob(new Blob(data,{type:'video/webm'}),'anim-studio-2d.webm');rec.start();const timer=setInterval(()=>{c.fillStyle='#111827';c.fillRect(0,0,960,540);if(frames[i%frames.length])c.drawImage(frames[i%frames.length],0,0);i++;if(i>=duration*fps){clearInterval(timer);rec.stop();}},1000/fps);status('Rendering 2D frame sequence…');};
$('#exportFrame').onclick=()=>{if(state.mode==='3d'){renderer.render(scene,camera);renderer.domElement.toBlob(b=>downloadBlob(b,'anim-studio-frame.png'));}else canvas.toBlob(b=>downloadBlob(b,'anim-studio-frame.png'));};
function projectJSON(){return {app:'Anim Studio Mobile',version:'0.2.0',mode:state.mode,preset:state.preset,duration:Number($('#duration').value),fps:Number($('#fps').value),camera:camera?{position:camera.position.toArray(),rotation:camera.rotation.toArray(),fov:camera.fov}:null,frames:frames.map(c=>c?c.toDataURL('image/png'):null)};}
$('#exportJson').onclick=()=>downloadBlob(new Blob([JSON.stringify(projectJSON(),null,2)],{type:'application/json'}),'anim-studio-project.json');
$('#saveProject').onclick=()=>{try{localStorage.setItem('animStudioProject',JSON.stringify(projectJSON()));status('Project saved in this browser.');}catch(e){status('Local save failed. Export JSON instead.');}};
$('#newProject').onclick=()=>{if(confirm('Start a new scene? Export your current project first if needed.')){frames=[null];state.frames=frames;state.frame=0;buildPreset('room');drawFrame();status('New scene created.');}};
$('#importJson').onclick=()=>$('#fileInput').click();
$('#fileInput').onchange=async e=>{const f=e.target.files[0];if(!f)return;try{const d=JSON.parse(await f.text());$('#duration').value=d.duration||8;$('#fps').value=d.fps||30;if(d.preset){$('#preset').value=d.preset;buildPreset(d.preset);}if(d.frames){frames=d.frames.map(url=>{if(!url)return null;const c=blank(),im=new Image();im.src=url;im.onload=()=>{c.getContext('2d').drawImage(im,0,0);};return c;});state.frames=frames;state.frame=0;drawFrame();}status('Project imported.');}catch(err){status('Invalid project JSON: '+err.message);}};
$('#duration').onchange=e=>state.duration=Math.max(1,Math.min(30,Number(e.target.value)||8));
$('#fps').onchange=e=>state.fps=Number(e.target.value);
init3D();drawFrame();
if('serviceWorker' in navigator && location.protocol.startsWith('http'))navigator.serviceWorker.register('./sw.js').catch(()=>{});
