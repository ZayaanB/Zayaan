import assert from 'node:assert/strict'
import {build} from 'esbuild'
import {Minimap} from '../sources/Game/Minimap.js'

const bundle=await build({
 entryPoints:['sources/Game/Map.js'],bundle:true,format:'esm',platform:'node',write:false,
 plugins:[{name:'map-harness',setup(build){
  build.onResolve({filter:/^\.\/Game\.js$/},()=>({path:'game',namespace:'stub'}))
  build.onLoad({filter:/.*/,namespace:'stub'},()=>({contents:'export class Game {}'}))
 }}],
})
const {Map:WorldMap,mapLocations}=await import('data:text/javascript;base64,'+Buffer.from(bundle.outputFiles[0].text).toString('base64'))

function element(){return {style:{},handlers:{},attributes:{},children:[],classList:{toggle(){},add(){}},addEventListener(name,fn){this.handlers[name]=fn},setAttribute(name,value){this.attributes[name]=value},append(child){this.children.push(child)}}}
globalThis.document={createElement:element}
for(const mobile of [false,true]){
 globalThis.window={matchMedia:()=>({matches:mobile})}
 const elements=Object.fromEntries(['toggle','panel','player','texture','pool','landmarks','expand'].map(name=>[name,element()]))
 const root=element();root.querySelector=selector=>elements[selector.replace('.js-minimap-','')]
 const ticks=[],opened=[]
 const game={domElement:{querySelector:()=>root},terrain:{size:192},respawns:{getByName:name=>name==='sentinel'?{position:{x:3,z:70.9}}:null},
  player:{position:{x:0,z:0}},physicalVehicle:{yRotation:0},dayCycles:{intervalEvents:new Map([['night',{inInterval:false}]])},ticker:{events:{on:(name,fn)=>ticks.push(fn)}},modals:{open:name=>opened.push(name)}}
 const map=Object.assign(Object.create(WorldMap.prototype),{game})
 const minimap=new Minimap(map,[mapLocations.find(location=>location.respawnName==='sentinel'),{name:'missing',respawnName:'missing'}])
 assert.equal(minimap.opened,!mobile);assert.equal(elements.panel.hidden,mobile)
 assert.equal(elements.toggle.attributes['aria-expanded'],String(!mobile))
 assert.equal(elements.landmarks.children.length,1)
 assert.equal(elements.landmarks.children[0].title,'ZB Robot')
 assert.equal(elements.landmarks.children[0].style.left,`${(-7/192+0.5)*100}%`)
 assert.equal(elements.landmarks.children[0].style.top,`${(66/192+0.5)*100}%`)
 if(mobile)elements.toggle.handlers.click()
 assert.equal(elements.player.style.left,'50%');assert.equal(elements.player.style.top,'50%')
 game.player.position={x:48,z:-48};game.physicalVehicle.yRotation=Math.PI/2;ticks[0]()
 assert.equal(elements.player.style.left,'75%');assert.equal(elements.player.style.top,'25%')
 assert(elements.player.style.transform.includes(String(-Math.PI/2)))
 game.physicalVehicle.yRotation=0.75;ticks[0]()
 assert(elements.player.style.transform.includes('-0.75'),'Heading updates even without movement')
 game.dayCycles.intervalEvents.get('night').inInterval=true;ticks[0]()
 assert.equal(elements.texture.src,elements.pool.src);assert(elements.texture.src.includes('map-night'))
 elements.expand.handlers.click();assert.equal(opened.at(-1),'map')
 elements.toggle.handlers.click();assert.equal(elements.panel.hidden,true)
 game.player.position.x=0;ticks[0]();assert.equal(elements.player.style.left,'75%','Collapsed map stops updating')
 elements.toggle.handlers.click();assert.equal(elements.player.style.left,'50%','Reopening refreshes position immediately')
 assert.equal(ticks.length,1,'Toggling never duplicates tick listeners')
}
console.log('Passed: desktop/mobile defaults, accessible toggle, live position/heading, day/night layers, robot marker, collapse/reopen and full-map action.')

const customLocations=[
 ['bowling',14,68,74],
 ['sentinel',-7,66,70.9],
 ['healthcare',12.2511625289917,32.0008544921875,37.0008544921875],
 ['contextsync',70,-70,-65],
 ['atlas',-53,56,62],
 ['workshop',-60,-40,-35.2],
]
const respawned=[]
const map=Object.assign(Object.create(WorldMap.prototype),{
 element:element(),
 game:{
  terrain:{size:192},
  respawns:{getByName:name=>{
   const location=customLocations.find(([key])=>key===name)
   return location&&{position:{x:location[1],z:location[3]}}
  }},
  player:{respawn:name=>respawned.push(name)},
  modals:{close(){}},
 },
})
map.setLocations()
for(const [key,x,z] of customLocations){
 const location=mapLocations.find(item=>item.respawnName===key)
 const pin=map.element.children.find(child=>child.innerHTML.includes(location.name))
 assert.deepEqual(map.locationToMap(location),{x:x/192+0.5,y:z/192+0.5})
 assert.equal(pin.style.left,`${(x/192+0.5)*100}%`)
 assert.equal(pin.style.top,`${(z/192+0.5)*100}%`)
 pin.handlers.click()
 assert.equal(respawned.at(-1),key)
}
console.log('Passed: six custom pins use exhibit centers and still travel to their entrance spawns.')
