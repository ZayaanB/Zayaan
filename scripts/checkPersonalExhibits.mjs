import { build } from 'esbuild'
import assert from 'node:assert/strict'
import {experienceCard} from '../sources/Game/World/ExperienceCards.js'
import experiences from '../sources/data/lab.js'
const result = await build({
 stdin:{
  contents:"export * from './PersonalExhibits.js'; export { AtlasExhibit } from './AtlasExhibit.js'",
  resolveDir:new URL('../sources/Game/World/',import.meta.url).pathname,
 },bundle:true,format:'esm',platform:'node',write:false,
 plugins:[{name:'game-harness',setup(b){
  b.onResolve({filter:/\/Game\.js$/},()=>({path:'game',namespace:'stub'}))
  b.onResolve({filter:/\/InteractivePoints\.js$/},()=>({path:'points',namespace:'stub'}))
  b.onLoad({filter:/.*/,namespace:'stub'},a=>({contents:a.path==='game'?'export class Game { static getInstance() { return globalThis.__exhibitGame } }':'export class InteractivePoints { static ALIGN_RIGHT=2; static STATE_CONCEALED=5 }'}))
 }}]
})
const api=await import('data:text/javascript;base64,'+Buffer.from(result.outputFiles[0].text).toString('base64'))
const THREE=await import('three/webgpu')
const labels=[]
globalThis.document={createElement:()=>({getContext:()=>({fillRect(){},drawImage(){},measureText(s){return {width:s.length*32}},fillText(s){labels.push(s)}})})}
const points=[],updates=[],progress=[],opened=[],mounted=[]
const spawns=new Map([['bowling',{position:new THREE.Vector3()}]])
const game=globalThis.__exhibitGame={
 rendering:{renderer:{getMaxAnisotropy:()=>16}},
 ticker:{elapsedScaled:0,events:{on:(name,callback)=>updates.push(callback)}},
 objects:{add:(visual,physics)=>{mounted.push({visual,physics});return {}}},
 interactivePoints:{create:(position,label,align,state,callback)=>{const p={position,label,callback};points.push(p);return p}},
 inputs:{interactiveButtons:{addItems(){},removeItems(){}}},
 respawns:{items:spawns,getByName:name=>spawns.get(name)},
 player:{position:new THREE.Vector3(14,0,68)},
 achievements:{setProgress:(...args)=>progress.push(args),addProgress:(name)=>progress.push([name,'increment'])},
 modals:{open:name=>opened.push(name)},world:{confetti:{pop(){}}},
}
const court=new api.TableTennisArea()
assert.deepEqual(spawns.get('bowling').position.toArray(),[14,4,74])
points.find(p=>p.label==='Play Ref.AI rally').callback()
game.ticker.elapsedScaled=3;court.update()
assert(court.model.trail.every(m=>m.visible))
game.ticker.elapsedScaled=5.35;court.update()
assert(labels.includes('Slow-motion replay'))
assert.notEqual(court.model.cameras[0].quaternion.w,1)
game.ticker.elapsedScaled=6.1;court.update()
assert.equal(court.points,1);assert.equal(court.startedAt,null)
assert(progress.some(p=>p[0]==='strike'&&p[1]===1))
assert(court.model.trail.every(m=>!m.visible))
court.update();assert.equal(court.points,1)
points.find(p=>p.label==='About Ref.AI').callback();assert.equal(opened.at(-1),'ref-ai')
const halo=new api.HealthcareExhibit({position:new THREE.Vector3(12.2511625289917,3.27,35.2508544921875)})
assert.equal(halo.origin.x,12.2511625289917)
assert.equal(halo.origin.z,32.0008544921875)
assert(spawns.has('healthcare'))
assert(spawns.has('cookie'))
assert.deepEqual(spawns.get('healthcare').position.toArray(),spawns.get('cookie').position.toArray())
assert.equal(spawns.get('healthcare').position.z,halo.origin.z+5)
points.find(p=>p.label==='Run Halo scan').callback()
assert(halo.model.scan.visible)
game.player.position.copy(halo.origin)
game.ticker.elapsedScaled=8;updates.at(-1)();assert(halo.model.scan.visible)
assert(halo.model.scannerHalo.position.z>-1.45)
assert.equal(halo.model.resultLayers.filter(layer=>layer.visible).length,1)
game.ticker.elapsedScaled=13;updates.at(-1)();assert(!halo.model.scan.visible);assert(labels.includes('Scan complete'))
points.find(p=>p.label==='About Halo Healthcare').callback();assert.equal(opened.at(-1),'halo-healthcare')
const area={game,model:{position:new THREE.Vector3(35.76,3.27,13.4)},navigation:{current:{title:'Embedded Key-Value Store'}}}
api.setupWorkshop(area)
assert.equal(area.workshop.model.drawers.length,16)
game.player.position.set(-60,0,-40);area.workshop.update();assert(area.workshop.model.packets.every(m=>m.visible))
area.navigation.current.title='Context Sync Extension';area.workshop.update();assert(!labels.includes('750+ DOWNLOADS'),'KV Store must stay independent of the project carousel')
game.ticker.elapsedScaled=23;area.workshop.update();assert(area.workshop.model.packets.every(m=>m.visible),'Idle data flow stays visible')
points.find(p=>p.label==='Explore the workshop').callback();assert.equal(opened.at(-1),'computing-workshop')
assert(spawns.has('workshop'))
assert(area.workshop.model.root.position.distanceTo(area.model.position)>90,'Computing props must be far from Projects')
area.workshop.model.root.updateMatrixWorld(true)
for(const rack of area.workshop.model.racks) {
 const bounds=new THREE.Box3().setFromObject(rack)
 assert(bounds.max.x < -55,'Racks belong in the race infield, not at Projects')
}
points.find(p=>p.label==='KV Store data flow').callback();area.workshop.update()
assert(!points.some(p=>p.label==='Context Sync data flow'),'No Context Sync button on KV Store')
points.find(p=>p.label==='Simulate shard failure').callback()
game.ticker.elapsedScaled=25;area.workshop.update()
assert.equal(area.workshop.model.drawers.filter(drawer=>drawer.visible).length,15)
assert(area.workshop.model.spare.visible)
assert(labels.includes('15 SHARDS READABLE'))
game.ticker.elapsedScaled=29;area.workshop.update()
assert(area.workshop.model.drawers.every(drawer=>drawer.visible))
assert(!area.workshop.model.spare.visible)
assert(labels.includes('ALL SHARDS ONLINE'))
for(const plane of [halo.model.sign,halo.model.monitor,halo.model.records]) {
 const {canvas}=plane.userData.label
 assert(Math.abs(canvas.width/canvas.height-plane.geometry.parameters.width/plane.geometry.parameters.height)<0.003,'Sign textures must preserve physical aspect ratio')
}
assert(progress.some(p=>p[0]==='cookie'&&p[1]==='increment'))
court.restart();assert.equal(court.points,0);assert.equal(court.startedAt,null)
assert(court.model.trail.every(m=>!m.visible))
points.find(p=>p.label==='Run Halo scan').callback();assert(halo.model.scan.visible)
halo.reset();assert.equal(halo.startedAt,null);assert(!halo.model.scan.visible)
for(const {physics} of mounted) assert(physics.colliders.length>0)
for(const [company,title] of [['FreshBooks','Software Developer Intern (Full Stack)'],['FlyRank AI','Software Engineer Intern (Backend AI)'],['KorraNet Creative','Software Developer Intern (Full Stack)']]) {
 const project=experiences.find(p=>p.title===company)
 assert.equal(project.subtitle,title)
 for(const size of [960,480]) {
  const source=new THREE.Texture({width:size,height:size*540/960})
  const card=experienceCard(source,project,game.rendering.renderer)
  const width=size>480?1280:960
  assert.equal(card.image.width,width);assert.equal(card.image.height,width*9/16)
  assert.equal(card.anisotropy,8)
  assert(card.generateMipmaps)
  assert(labels.includes(project.role));assert(labels.includes(`(${project.specialization})`));assert(labels.includes(project.dates))
 }
}
console.log('Passed: Ref.AI replay and scoring, staged Halo scan, KV Store failover and recovery, overview actions, map spawns and colliders.')

const bridge=new api.ContextSyncExhibit()
assert.deepEqual(spawns.get('contextsync').position.toArray(),[70,4,-65])
assert(bridge.origin.distanceTo(area.workshop.model.root.position)>100)
assert.equal(area.workshop.model.terminal.geometry.parameters.height,0.94)
assert.equal(area.workshop.model.sign.geometry.parameters.height,0.65)
for(const label of [area.workshop.model.terminal, area.workshop.model.journalLabel, halo.model.monitor])
 assert(label.parent.rotation.x<0,'Close-up displays face the elevated driving camera')
assert.equal(area.workshop.model.sign.parent.rotation.x,0)
points.find(p=>p.label==='About Context Sync').callback();assert.equal(opened.at(-1),'context-sync')
const sentinel=new api.SentinelExhibit()
assert.deepEqual(spawns.get('sentinel').position.toArray(),[-7,4,70.9])
game.player.position.copy(bridge.origin)
const syncPoint=points.find(p=>p.label==='Sync context')
game.ticker.elapsedScaled=30;syncPoint.callback()
game.ticker.elapsedScaled=32;bridge.update()
assert(bridge.model.cards.some(card=>card.visible))
assert(bridge.model.cards[5].position.z>bridge.model.cards[0].position.z,'Unselected cards move into the sorting tray')
game.ticker.elapsedScaled=34;bridge.update()
assert(bridge.model.cards.every(card=>!card.visible))
game.ticker.elapsedScaled=35;bridge.update()
assert(bridge.model.cartridge.visible&&bridge.model.cartridge.position.x>0)
game.ticker.elapsedScaled=37;bridge.update()
assert.equal(bridge.model.cards.filter(card=>card.visible).length,4)
game.ticker.elapsedScaled=39;bridge.update()
assert.equal(bridge.startedAt,null)
assert(labels.includes('SYNCED'))
assert(bridge.model.cards.every(card=>card.position.x===2.35))
syncPoint.callback();assert(bridge.model.cards.every(card=>card.position.x===-2.35))
bridge.reset();assert.equal(bridge.startedAt,null)
console.log('Passed: standalone northeastern Context Bridge spawn, gather/compress/share animation, replay and reset, readable workshop and Halo screen placement.')

assert.equal(bridge.model.terminals[0].parent.rotation.x,0)
assert.equal(bridge.model.terminals[0].parent.rotation.y,0)
assert.equal(bridge.model.terminals[0].geometry.parameters.width,1.35)
const {contextFoliageReferences}=await import('../sources/data/exhibits.js')
const refs=[{name:'Icosphere.115'},{name:'Icosphere.116'},{name:'treeBody.028'},{name:'treeBody.027'}]
assert.deepEqual(contextFoliageReferences(refs,'bush'),[refs[2],refs[3]])
assert.deepEqual(contextFoliageReferences(refs,'birch'),[refs[0],refs[1],refs[3]])
assert.deepEqual(contextFoliageReferences(refs,'oak'),refs)
console.log('Passed: smaller upright Context Sync screens; exactly two bushes and one birch excluded, all other foliage retained.')

// Exercise the exact node-name conversion performed by GLTFLoader.
const {PropertyBinding}=await import('three')
const fs=await import('node:fs')
for(const [type,kind] of [['bushes','bush'],['birchTrees','birch']]) for(const suffix of ['', '-compressed']) {
 const bytes=fs.readFileSync(new URL(`../static/${type}/${type}References${suffix}.glb`,import.meta.url))
 const gltf=JSON.parse(bytes.subarray(20,20+bytes.readUInt32LE(12)).toString())
 const loadedRefs=gltf.nodes.map(n=>({name:PropertyBinding.sanitizeNodeName(n.name||'')}))
 assert.equal(loadedRefs.length-contextFoliageReferences(loadedRefs,kind).length,kind==='bush'?2:1)
}
console.log('Passed: exactly two bushes and one birch removed using actual GLTFLoader names, in both asset variants.')

assert(!bridge.model.cartridge.visible,'Reset clears the cartridge')

const rink=new api.SkatingRink()
assert.deepEqual(rink.origin.toArray(),[11,-0.04,-1])
assert.equal(rink.model.colliders[0].shape,'hull')
assert.equal(rink.model.colliders[0].friction,0.02)
assert.equal(rink.model.ice.scale.x,8)
assert.equal(rink.model.ice.scale.z,6.5)
assert(rink.model.root.children.filter(n=>n.name==='rinkBoard').length===38)
console.log('Passed: Career pond rink location, oval ice collider, low friction and open entrance.')

assert.equal(mounted.at(-1).physics.frictionRule,'min')

const walls=rink.model.root.children.filter(n=>n.name==='rinkBoard')
assert(walls.every(w=>w.geometry.parameters.height===1.15))
assert.equal(rink.model.colliders.filter(c=>c.shape==='cuboid').length,38)
for(const wall of walls) {
 const collider=rink.model.colliders.find(c=>c.position?.x===wall.position.x&&c.position?.z===wall.position.z)
 assert(collider)
 assert(Math.abs(collider.quaternion.y-new THREE.Quaternion().setFromEuler(wall.rotation).y)<1e-8)
}
const {rinkFoliageReferences}=await import('../sources/data/exhibits.js')
assert.deepEqual(rinkFoliageReferences([{name:'Icosphere069'},{name:'Icosphere070'}]),[{name:'Icosphere069'}])
console.log('Passed: every raised rink board has a matching rotated collider; only the sign-side bush is excluded.')

for(const [type,kind,count] of [['bushes','bush',3],['cherryTrees','cherry',1]]) for(const suffix of ['', '-compressed']) {
 const bytes=fs.readFileSync(new URL(`../static/${type}/${type}References${suffix}.glb`,import.meta.url))
 const gltf=JSON.parse(bytes.subarray(20,20+bytes.readUInt32LE(12)).toString())
 const refs=gltf.nodes.map(n=>({name:PropertyBinding.sanitizeNodeName(n.name||'')}))
 assert.equal(refs.length-rinkFoliageReferences(refs,kind).length,count)
}
console.log('Passed: exactly two additional rink bushes and one cherry tree excluded in both asset variants.')

assert(!walls.some(w=>w.position.x>7.6&&Math.abs(w.position.z)<2),'Career-side entrance must have no wall or matching collider')

game.resourcesLoader={getLoader:()=>({load:()=>new THREE.Texture()})}
game.view={camera:{position:new THREE.Vector3(-53,5,62)}}
game.ticker.elapsedScaled=50
const atlas=new api.AtlasExhibit()
game.player.position.copy(atlas.origin)
atlas.update()
assert(!atlas.model.tile.visible)
assert(atlas.model.sign.parent.rotation.x<0)
for(const sign of [atlas.model.sign,area.workshop.model.terminal,area.workshop.model.shardLabel,...area.workshop.model.chats]){
 const {canvas,map}=sign.userData.label
 assert(canvas.width<=2048&&canvas.height<=512)
 assert.equal(map.anisotropy,8)
 assert.equal(sign.material.toneMapped,false)
}
const scan=points.find(point=>point.label==='Scan Atlas stories')
scan.callback()
for(let i=1;i<=8;i++){game.ticker.elapsedScaled=50+i/10;atlas.update()}
assert(atlas.model.roof.every(leaf=>Math.abs(leaf.rotation.z)>0.6))
assert(atlas.model.tile.visible&&atlas.model.tile.position.y>1)
assert(atlas.model.cities[0].visible)
game.ticker.elapsedScaled=52
atlas.update()
assert(atlas.model.cities[1].visible&&!atlas.model.cities[0].visible)
game.ticker.elapsedScaled=63
atlas.update()
assert(!atlas.model.tile.visible)
assert.equal(atlas.startedAt,null)
console.log('Passed: Atlas roof opening, city tile reveal, city changes and scan reset.')

const {racks,chats}=area.workshop.model
area.workshop.model.root.updateMatrixWorld(true)
for(const [i,sign] of chats.entries())
    assert(new THREE.Box3().setFromObject(sign.parent).min.y>new THREE.Box3().setFromObject(racks[i]).max.y)
assert(!bridge.model.root.getObjectByName('compressedMemory'))
assert(!bridge.model.root.getObjectByName('contextGyroscope'))

game.player.position.copy(sentinel.origin).add(new THREE.Vector3(2,0,4))
game.ticker.elapsedScaled=70
const powerUp=points.find(point=>point.label==='Power up ZB Sentinel')
powerUp.callback()
assert.equal(sentinel.phase,'CHARGING')
game.ticker.elapsedScaled=71.6
sentinel.update()
assert(sentinel.model.chargingRing.visible)
assert(sentinel.model.stageLights.some(light=>light.visible))
game.ticker.elapsedScaled=74
sentinel.update()
assert.equal(sentinel.phase,'SHIELD DEPLOYED')
assert(sentinel.model.shield.visible)
assert(sentinel.model.torso.rotation.y>0.3)
assert(sentinel.model.legs[0].rotation.x< -0.1)
assert(sentinel.model.arms[0].rotation.z>0.6)
const shieldFacing=sentinel.model.shield.getWorldQuaternion(new THREE.Quaternion())
assert(new THREE.Vector3(0,0,1).applyQuaternion(shieldFacing).z>0.8)
assert(sentinel.model.chestDoors.every(door=>Math.abs(door.rotation.y)>1))
game.ticker.elapsedScaled=80
sentinel.update()
assert.equal(sentinel.phase,'POWER UP')
assert.equal(sentinel.startedAt,null)
assert(!sentinel.model.shield.visible)
assert(sentinel.model.legs.every(leg=>leg.rotation.x===0))
assert.equal(sentinel.model.torso.rotation.y,0)
assert(sentinel.model.chestDoors.every(door=>door.rotation.y===0))
powerUp.callback()
assert.equal(sentinel.phase,'CHARGING')
console.log('Passed: rack signs clear the racks, Context Sync press stands alone, and Sentinel charges, deploys, resets and replays.')
