import * as THREE from 'three/webgpu'
import { Game } from '../Game.js'
import { InteractivePoints } from '../InteractivePoints.js'
import { modelTextTexture } from './ModelTextTexture.js'
import { buildCourt, buildHealthcare, buildWorkshop, buildContextBridge, buildSkatingRink, buildSentinel } from './PersonalModels.js'
import { healthcareSite, workshopSite, contextSite, refAiSite, sentinelSite } from '../../data/exhibits.js'

export function mountExhibit(game, model, position, physics = {})
{
    model.root.position.copy(position)
    game.objects.add({ model: model.root }, {
        type: 'fixed', position, colliders: model.colliders, ...physics,
    })
    return model
}

export function screenLabel(mesh, lines, accent = '#87cfb2', background = '#242637')
{
    if(!mesh.userData.label)
    {
        const canvas=document.createElement('canvas')
        // Keep wide panels within the same texture budget as taller signs.
        const {width,height}=mesh.geometry.parameters
        const aspect=width/height
        canvas.height=Math.min(512,Math.floor(2048/aspect))
        canvas.width=Math.round(canvas.height*aspect)
        const map=modelTextTexture(canvas,Game.getInstance()?.rendering?.renderer)
        const material=new THREE.MeshBasicMaterial({map,toneMapped:false})
        material.userData.prevent=true
        mesh.material=material
        mesh.userData.label={canvas,map}
    }
    const {canvas,map}=mesh.userData.label, c=canvas.getContext('2d')
    c.fillStyle=background; c.fillRect(0,0,canvas.width,canvas.height)
    c.fillStyle=accent; c.fillRect(0,0,canvas.width,canvas.height*0.025)
    c.textAlign='center'; c.textBaseline='middle'
    const lineHeight=canvas.height/lines.length
    lines.forEach((line,i)=>{
        const weight=i===0?'900':'800'
        let fontSize=lineHeight*(i===0?0.78:0.7)
        c.font=`${weight} ${fontSize}px Nunito, sans-serif`
        const maxWidth=canvas.width*0.9
        const measured=c.measureText(line).width
        if(measured>maxWidth) fontSize*=maxWidth/measured
        c.font=`${weight} ${fontSize}px Nunito, sans-serif`
        c.fillStyle=i===0?accent:'#fff3e5'
        c.fillText(line,canvas.width/2,(i+0.5)*lineHeight)
    })
    map.needsUpdate=true
}

export function exhibitPoint(game, position, label, callback)
{
    return game.interactivePoints.create(position,label,InteractivePoints.ALIGN_RIGHT,InteractivePoints.STATE_CONCEALED,callback,
        ()=>game.inputs.interactiveButtons.addItems(['interact']),
        ()=>game.inputs.interactiveButtons.removeItems(['interact']),
        ()=>game.inputs.interactiveButtons.removeItems(['interact']))
}

export class TableTennisArea
{
    constructor()
    {
        this.game=Game.getInstance()
        this.origin=new THREE.Vector3(refAiSite.x,refAiSite.y,refAiSite.z)
        this.model=mountExhibit(this.game,buildCourt(),this.origin)
        this.points=0; this.startedAt=null
        this.game.respawns.getByName('bowling').position.set(14,4,74)
        this.score()
        this.model.trail.forEach(m=>m.visible=false)
        this.setTracking(false)
        const at=(x,y,z)=>this.origin.clone().add(new THREE.Vector3(x,y,z))
        exhibitPoint(this.game,at(0,1.5,3.9),'Play Ref.AI rally',()=>{
            if(this.startedAt!==null) return
            this.startedAt=this.game.ticker.elapsedScaled
            this.setTracking(true)
            this.model.cameras[0].rotation.set(0,0,0)
            this.replaying=false
            screenLabel(this.model.score,['REF.AI','Tracking rally…','Computer vision demo'])
        })
        exhibitPoint(this.game,at(4.3,1.5,0.8),'About Ref.AI',()=>this.game.modals.open('ref-ai'))
        this.game.ticker.events.on('tick',()=>this.update(),10)
    }
    score()
    {
        screenLabel(this.model.score,['REF.AI',`POINTS  ${this.points} : 0`,'Play a tracked rally'])
    }
    setTracking(active)
    {
        this.model.target.visible=active
        this.model.landingRing.visible=active
        this.model.trackingRays.visible=active
        this.model.cameraLabels.forEach((label,i)=>screenLabel(label,[`VISION ${i+1}`,active?'BALL LOCKED':'STANDBY']))
    }
    restart()
    {
        this.startedAt=null
        this.points=0
        this.model.ball.position.set(0,2.25,2.5)
        this.model.cameras[0].rotation.set(0,0,0)
        this.model.trail.forEach(mesh=>mesh.visible=false)
        this.setTracking(false)
        this.model.paddles.forEach(paddle=>{paddle.position.x=0;paddle.rotation.z=0})
        this.score()
    }
    update()
    {
        if(this.game.player.position.distanceTo(this.origin)>35) return
        const time=this.game.ticker.elapsedScaled
        this.model.cameraLights.forEach((light,i)=>light.scale.setScalar(0.7+Math.sin(time*3+i)*0.25))
        if(this.game.player.position.distanceTo(this.origin)<14) this.game.achievements.setProgress('areas','bowling')
        if(this.startedAt===null) return
        const t=this.game.ticker.elapsedScaled-this.startedAt
        const position=(time)=>{
            const phase=time*2.1
            return new THREE.Vector3(Math.sin(phase*0.7)*0.75,1.74+Math.abs(Math.sin(phase))*0.85,Math.cos(phase)*2.48)
        }
        const bounce = 3 * Math.PI / 2.1
        const replay = t >= bounce
        const replayTime = bounce - Math.max(0, 0.22 - (t - bounce) * 0.24)
        const frame = replay ? replayTime : t
        this.model.ball.position.copy(position(frame))
        if(replay)
        {
            const camera = this.model.cameras[0]
            const direction = position(bounce).sub(camera.position).normalize()
            camera.quaternion.setFromUnitVectors(new THREE.Vector3(0,-1,0),direction)
            if(!this.replaying)
            {
                this.replaying = true
                screenLabel(this.model.score,['REF.AI','Slow-motion replay','Reviewing the bounce'])
            }
        }
        this.model.target.position.copy(this.model.ball.position)
        this.model.target.rotation.z=Math.sin(t*0.8)*0.12
        const landing = replay ? position(bounce) : this.model.ball.position
        this.model.landingRing.position.set(landing.x,1.66,landing.z)
        this.model.landingRing.scale.setScalar(0.8+(this.model.ball.position.y-1.7)*0.3)
        const rays=this.model.trackingRays.geometry.attributes.position
        for(let i=0;i<2;i++)
        {
            const camera = this.model.cameras[i].position
            rays.setXYZ(i*2,camera.x,camera.y-0.18,camera.z)
            rays.setXYZ(i*2+1,this.model.ball.position.x,this.model.ball.position.y,this.model.ball.position.z)
        }
        rays.needsUpdate=true
        this.model.trail.forEach((mesh,i)=>{mesh.visible=true;mesh.position.copy(position(Math.max(0,frame-i*0.035)))})
        this.model.paddles.forEach((p,i)=>{p.position.x=Math.sin(t*1.47+(i?0:Math.PI))*0.75;p.rotation.z=Math.sin(t*2.1)*0.16})
        if(t>=6)
        {
            this.startedAt=null; this.points++
            this.setTracking(false)
            this.model.landingRing.visible=true
            this.model.trail.forEach(m=>m.visible=false)
            screenLabel(this.model.score,['REF.AI',`POINTS  ${this.points} : 0`,'Point detected · rally complete'])
            this.game.achievements.setProgress('strike',1)
            this.game.world.confetti?.pop(this.origin.clone().add(new THREE.Vector3(0,2,0)))
        }
    }
}

export class HealthcareExhibit
{
    constructor(factoryModel)
    {
        this.game=Game.getInstance()
        // The factory's original children are never mounted, so its machinery,
        // colliders and cookie interactions cannot obstruct the new pavilion.
        this.origin=new THREE.Vector3(factoryModel?.position.x ?? healthcareSite.x,0,
            (factoryModel?.position.z ?? healthcareSite.z + 3.25)-3.25)
        this.model=mountExhibit(this.game,buildHealthcare(),this.origin)
        this.reset()
        screenLabel(this.model.sign,['HALO HEALTHCARE','Clinical AI project'])
        screenLabel(this.model.records,['CLINICAL ASSISTANT','Python · OpenCV · SQL'])
        const entry=this.origin.clone().add(new THREE.Vector3(-1,4,5))
        const respawn={name:'healthcare',position:entry,rotation:Math.PI}
        this.game.respawns.items.set('healthcare',respawn)
        this.game.respawns.items.set('cookie',{...respawn,name:'cookie'})
        const at=(x,y,z)=>this.origin.clone().add(new THREE.Vector3(x,y,z))
        exhibitPoint(this.game,at(-1,1.5,3.5),'Run Halo scan',()=>{
            if(this.startedAt!==null) return
            this.startedAt=this.game.ticker.elapsedScaled
            this.model.scan.visible=true
            this.scanPhase=0
            this.model.scan.position.z=-1.45
            this.model.scannerHalo.position.z=-1.45
            this.model.resultLayers.forEach(layer=>layer.visible=false)
            screenLabel(this.model.monitor,['HALO SCAN','Scanning…'])
        })
        exhibitPoint(this.game,at(3.7,1.5,2.1),'About Halo Healthcare',()=>this.game.modals.open('halo-healthcare'))
        this.game.ticker.events.on('tick',()=>{
            if(this.game.player.position.distanceTo(this.origin)>35) return
            const time=this.game.ticker.elapsedScaled
            this.model.rotor.rotation.z=time*(this.startedAt===null?0.25:1.8)
            this.model.sweep.position.x=-0.6+(time*0.4%1)*1.2
            if(this.game.player.position.distanceTo(this.origin)<12) this.game.achievements.setProgress('areas','cookie')
            if(this.startedAt===null) return
            const t=this.game.ticker.elapsedScaled-this.startedAt
            const sweep = THREE.MathUtils.smoothstep(t, 0, 4.7)
            this.model.scan.position.z = THREE.MathUtils.lerp(-1.45, 1.1, sweep)
            this.model.scannerHalo.position.z = this.model.scan.position.z
            const phase = Math.min(Math.floor(t / 1.5), 3)
            if(phase !== this.scanPhase)
            {
                this.scanPhase = phase
                this.model.resultLayers.forEach((layer,i)=>layer.visible=i<phase)
                screenLabel(this.model.monitor,['HALO SCAN',['Scanning…','Sample captured','Features extracted','Record assembled'][phase]])
            }
            if(t>=6)
            {
                this.startedAt=null;this.model.scan.visible=false
                screenLabel(this.model.monitor,['HALO SCAN','Scan complete'])
                this.game.achievements.addProgress('cookie')
            }
        },10)
    }
    reset()
    {
        this.startedAt=null
        this.model.scan.visible=false
        this.model.scan.position.z=-1.45
        this.model.scannerHalo.position.z=-1.45
        this.model.resultLayers.forEach(layer=>layer.visible=false)
        screenLabel(this.model.monitor,['HALO SCAN','Ready to scan'])
    }
}

export function setupWorkshop(area)
{
    const game=area.game
    const origin=new THREE.Vector3(workshopSite.x,workshopSite.y,workshopSite.z)
    const model=mountExhibit(game,buildWorkshop(),origin)
    screenLabel(model.sign,['KV STORE','DATA CENTER'])
    screenLabel(model.terminal,['KV STORE','16 SHARDS'])
    screenLabel(model.chats[0],['READS'])
    screenLabel(model.chats[1],['WRITES'])
    screenLabel(model.journalLabel,['WRITE-AHEAD','LOG'],'#ffc878')
    screenLabel(model.shardLabel,['16 SHARDS ONLINE'])
    let startedAt=null, failureAt=null, failurePhase=null
    const failedShard = 11
    const drawer = model.drawers[failedShard]
    const start=()=>{startedAt=game.ticker.elapsedScaled}
    game.respawns.items.set('workshop',{name:'workshop',position:new THREE.Vector3(workshopSite.x,4,workshopSite.z+4.8),rotation:Math.PI})
    exhibitPoint(game,origin.clone().add(new THREE.Vector3(0,1.5,3.3)),'Explore the workshop',()=>{start();game.modals.open('computing-workshop')})
    exhibitPoint(game,origin.clone().add(new THREE.Vector3(-3.2,1.5,0.8)),'KV Store data flow',start)
    exhibitPoint(game,origin.clone().add(new THREE.Vector3(3.25,1.5,1.8)),'Simulate shard failure',()=>{
        if(failureAt!==null) return
        failureAt=game.ticker.elapsedScaled
        start()
    })
    area.workshop={model,update:()=>{
        const nearby=game.player.position.distanceTo(origin)<22
        if(!nearby) return
        const time=game.ticker.elapsedScaled
        model.fans.forEach(f=>f.rotation.z=time*2)
        const active=startedAt!==null&&time-startedAt<8
        model.journal.rotation.y=time*(active?2.5:0.35)
        const failure = failureAt===null ? 8 : time-failureAt
        const phase = failure<1.6 ? 'SHARD 12 OFFLINE' : failure<5.4 ? 'RESTORING SHARD 12' : failure<7 ? 'ALL SHARDS ONLINE' : null
        const unavailable = failure<5.4
        drawer.position.z=1.74+THREE.MathUtils.smoothstep(failure,0,1.6)*0.42
        drawer.visible=failure<1.6||!unavailable
        if(!unavailable) drawer.position.z=1.74
        model.gantry.position.x=THREE.MathUtils.lerp(2.05,drawer.position.x,THREE.MathUtils.smoothstep(failure,1.6,3.5)-THREE.MathUtils.smoothstep(failure,5.4,6.7))
        model.carrier.position.y=-0.12-0.22*(THREE.MathUtils.smoothstep(failure,3.5,4.7)-THREE.MathUtils.smoothstep(failure,5.4,6))
        model.spare.visible=failure>=1.6&&unavailable
        if(phase!==failurePhase)
        {
            failurePhase=phase
            screenLabel(model.shardLabel,phase?[phase,unavailable?'15 SHARDS READABLE':'16 SHARDS READABLE']:['16 SHARDS ONLINE'])
        }
        if(failure>=7) failureAt=null
        model.shards.forEach((shard,i)=>{
            const offline=i===failedShard&&unavailable
            shard.material=offline?model.materials.coral:model.materials.glow

            const lit=(Math.floor(time*(active?8:2))+i*3)%16<4
            shard.scale.set(lit||offline?1:0.65,1,lit||offline?1:0.65)
        })
        model.indicators.forEach((m,i)=>{m.visible=true;m.scale.setScalar(Math.sin(time*(active?9:2.5)+i*2.3)>0.2?1:0.45)})
        model.packets.forEach((m,i)=>{
            m.visible=true
            const t=(time*(active?0.5:0.14)+i/6)%1
            m.scale.setScalar(active?1.25:0.75)
            m.position.set((i%2?1:-1)*t*1.2,1.8+Math.sin(t*Math.PI)*0.6,0.5-t*2.05)
        })
    }}
    game.ticker.events.on('tick',()=>area.workshop.update(),10)
}


export class ContextSyncExhibit
{
    constructor()
    {
        this.game=Game.getInstance()
        this.origin=new THREE.Vector3(contextSite.x,contextSite.y,contextSite.z)
        this.model=mountExhibit(this.game,buildContextBridge(),this.origin)
        this.startedAt=null
        screenLabel(this.model.sign,['CONTEXT SYNC','CONTEXT BRIDGE'])
        this.game.respawns.items.set('contextsync',{name:'contextsync',position:new THREE.Vector3(contextSite.x,4,contextSite.z+5),rotation:Math.PI})
        exhibitPoint(this.game,this.origin.clone().add(new THREE.Vector3(0,1.5,3.4)),'Sync context',()=>{
            if(this.startedAt!==null) return
            this.reset()
            this.startedAt=this.game.ticker.elapsedScaled
        })
        exhibitPoint(this.game,this.origin.clone().add(new THREE.Vector3(4.1,1.5,2.4)),'About Context Sync',()=>this.game.modals.open('context-sync'))
        this.reset()
        this.game.ticker.events.on('tick',()=>this.update(),10)
    }
    reset()
    {
        this.startedAt=null
        screenLabel(this.model.terminals[0],['SOURCE','VS CODE'])
        screenLabel(this.model.terminals[1],['TARGET','READY'])
        this.phase=null
        this.model.press.forEach((jaw,i)=>jaw.position.set(0,1.62+(i?0.55:-0.55),0.83))
        this.model.cartridge.visible=false
        this.model.sorter.scale.setScalar(1)
        this.model.cards.forEach((card,i)=>{
            card.position.set(-2.35,1.5+i*0.09,0.83)
            card.rotation.z=(i-2.5)*0.11
            card.scale.setScalar(1)
            card.visible=false
        })
    }
    update()
    {
        if(this.game.player.position.distanceTo(this.origin)>40) return
        const time=this.game.ticker.elapsedScaled
        const active=this.startedAt!==null
        this.model.portals.forEach((portal,i)=>portal.scale.setScalar(1+Math.sin(time*2+i*Math.PI)*(active?0.035:0.012)))
        this.model.pulses.forEach((pulse,i)=>{
            const progress=(time*(active?0.65:0.16)+i/10)%1
            pulse.position.set(-2.3+progress*4.6,1.08,0.25)
            pulse.scale.setScalar(active?1.4:0.8)
        })
        if(!active) return
        const t=time-this.startedAt
        const phase = t<3 ? 0 : t<4.2 ? 1 : t<5.6 ? 2 : t<8 ? 3 : 4
        if(phase!==this.phase)
        {
            this.phase=phase
            const source=['SORTING NOTES','PACKING','CARTRIDGE SENT','CARTRIDGE SENT','READY'][phase]
            const target=['WAITING','WAITING','IN TRANSIT','UNPACKING','SYNCED'][phase]
            screenLabel(this.model.terminals[0],['SOURCE',source])
            screenLabel(this.model.terminals[1],['TARGET',target])
        }
        const pressure = THREE.MathUtils.smoothstep(t,3,3.8)-THREE.MathUtils.smoothstep(t,4.1,4.55)
        this.model.press.forEach((jaw,i)=>jaw.position.y=1.62+(i?1:-1)*(0.55-pressure*0.39))
        this.model.sorter.scale.setScalar(phase===0?1+Math.sin(t*16)*0.09:1)
        this.model.cartridge.visible=t>=3.8&&t<6.05
        this.model.cartridge.position.x=2.35*THREE.MathUtils.smoothstep(t,4.25,5.6)
        this.model.cards.forEach((card,i)=>{
            const relevant=i<4
            const sorted=THREE.MathUtils.smoothstep(t-i*0.19,0,1.65)
            const unpacked=THREE.MathUtils.smoothstep(t,5.6+i*0.13,6.75+i*0.13)
            const incoming=t<3.8
            card.visible=incoming || (relevant&&t>=5.6)
            card.position.set(
                incoming?THREE.MathUtils.lerp(-2.35,relevant?0:-1.22,sorted):2.35,
                incoming?THREE.MathUtils.lerp(1.5+i*0.09,relevant?1.59+i*0.035:1.27,sorted):1.54+i*0.08+Math.sin(unpacked*Math.PI)*0.55,
                incoming?THREE.MathUtils.lerp(0.83,relevant?0.83:1.12,sorted):0.83+unpacked*0.4
            )
            card.rotation.z=incoming?(i-2.5)*0.11*(1-sorted):0
            card.scale.setScalar(incoming?1:Math.max(0.15,unpacked))
        })
        if(phase===4) this.startedAt=null
    }
}


export class SkatingRink
{
    constructor()
    {
        this.game=Game.getInstance()
        this.origin=new THREE.Vector3(11,-0.04,-1)
        this.model=mountExhibit(this.game,buildSkatingRink(),this.origin,{friction:0.02,frictionRule:'min'})
        screenLabel(this.model.sign,['SKATING','RINK'],'#fff3df','#87543b')
    }
}


export class SentinelExhibit
{
    constructor()
    {
        this.game=Game.getInstance()
        // Western clearing, with a wide gap to the Ref.AI platform.
        this.origin=new THREE.Vector3(sentinelSite.x,sentinelSite.y,sentinelSite.z)
        this.model=mountExhibit(this.game,buildSentinel(),this.origin)
        this.game.respawns.items.set('sentinel',{name:'sentinel',position:this.origin.clone().add(new THREE.Vector3(0,4,4.9)),rotation:Math.PI})
        screenLabel(this.model.badge,['ZB'],'#bdf7de','#153c49')
        this.shieldSpin=new THREE.Quaternion()
        this.shieldAxis=new THREE.Vector3(0,0,1)
        this.reset()
        exhibitPoint(this.game,this.origin.clone().add(new THREE.Vector3(0,1.5,3.8)),'Power up ZB Sentinel',()=>{
            if(this.startedAt!==null) return
            this.startedAt=this.game.ticker.elapsedScaled
            this.setPhase('CHARGING')
        })
        this.game.ticker.events.on('tick',()=>this.update(),10)
    }
    setPhase(phase)
    {
        if(phase===this.phase) return
        this.phase=phase
        screenLabel(this.model.sign,['ZB SENTINEL',phase])
    }
    reset()
    {
        this.startedAt=null
        this.model.shield.visible=false
        this.model.chargingRing.visible=false
        this.model.thrusters.forEach(jet=>jet.visible=false)
        this.model.chestDoors.forEach(door=>door.rotation.y=0)
        this.model.stageLights.forEach(light=>light.visible=false)
        this.model.legs.forEach(leg=>leg.rotation.x=0)
        this.model.torso.rotation.y=0
        this.model.torso.position.set(0,4.65,0)
        this.setPhase('POWER UP')
    }
    update()
    {
        if(this.game.player.position.distanceTo(this.origin)>38) return
        const time=this.game.ticker.elapsedScaled
        const t=this.startedAt===null?0:time-this.startedAt
        const active=this.startedAt!==null
        const charge = THREE.MathUtils.smoothstep(t, 0, 2.1)
        const power = THREE.MathUtils.smoothstep(t, 2.1, 3.5) - THREE.MathUtils.smoothstep(t, 7, 9)
        const doorTravel = THREE.MathUtils.smoothstep(t, 1.2, 2.9) - THREE.MathUtils.smoothstep(t, 7.2, 9)
        if(active)
        {
            const phase=t<2.1?'CHARGING':t<3.5?'CORE ONLINE':t<7?'SHIELD DEPLOYED':'COOLING DOWN'
            this.setPhase(phase)
        }
        this.model.chestDoors.forEach((door,i)=>door.rotation.y=(i===0?-1:1)*doorTravel*1.45)
        this.model.stageLights.forEach((light,i)=>light.visible=active&&charge>(i+0.2)/7&&t<9-i*0.24)
        this.model.reactorRing.rotation.z=time*(0.7+power)
        this.model.shield.visible=power>0.03
        this.model.shield.scale.setScalar(0.35+power*1.45)
        this.model.chargingRing.visible=active&&t<2.1
        this.model.chargingRing.position.y=0.5+charge*4.5
        this.model.chargingRing.scale.setScalar(0.9+Math.sin(t*2)*0.05)
        this.model.thrusters.forEach((jet,i)=>{
            jet.visible=power>0.03
            jet.scale.set(0.7+power*0.5,0.4+power*(1.3+Math.sin(time*18+i)*0.18),0.7+power*0.5)
        })
        this.model.pylons.forEach((light,i)=>light.scale.y=0.4+power*0.6+Math.sin(time*3+i)*0.1)
        const stance = THREE.MathUtils.smoothstep(t, 2.05, 3.5) - THREE.MathUtils.smoothstep(t, 7, 9)
        const {x,z}=this.game.player.position
        const facing=THREE.MathUtils.clamp(Math.atan2(x-this.origin.x,z-this.origin.z),-0.55,0.55)
        this.model.torso.position.set(-0.14*stance,4.65-0.1*stance+Math.sin(time*1.4)*0.045*(1-stance),0.14*stance)
        this.model.torso.rotation.y=facing*stance
        this.model.legs[0].rotation.x=-0.16*stance
        this.model.legs[1].rotation.x=0.045*stance
        this.model.head.rotation.y=Math.sin(time*0.4)*0.28*(1-stance)
        this.model.head.rotation.x=-power*0.12
        this.model.reactor.rotation.set(time,time*0.7,0)
        this.model.reactor.scale.setScalar(1+Math.sin(time*(active?8:2))*0.12+power*0.6)
        const [shieldArm,freeArm]=this.model.arms
        shieldArm.rotation.set(-0.78*stance,0,-0.08+0.86*stance)
        freeArm.rotation.set(-0.25*stance,0,0.08-0.36*stance)
        const shieldForearm=shieldArm.userData.forearm
        shieldForearm.rotation.x=-0.12-0.9*stance
        freeArm.userData.forearm.rotation.x=-0.12-0.43*stance
        this.shieldSpin.setFromAxisAngle(this.shieldAxis,time*0.8)
        this.model.shield.quaternion.copy(shieldArm.quaternion).multiply(shieldForearm.quaternion).invert().multiply(this.shieldSpin)
        this.model.wings.forEach((wing,i)=>wing.rotation.z=(i===0?1:-1)*(0.35+power*0.65))
        this.model.turbines.forEach(rotor=>rotor.rotation.z=time*(active?8:2))
        this.model.wheels.forEach(wheel=>wheel.rotation.y=time*0.3)
        this.model.halo.scale.setScalar(1+power*0.12+Math.sin(time*2)*0.025)
        this.model.sparks.forEach((spark,i)=>{
            const angle=time*(active?1.8:0.35)+i/8*Math.PI*2
            const radius=2.6+power*0.35
            spark.position.set(Math.cos(angle)*radius,0.5+power*(1+Math.sin(angle*2))*1.7,Math.sin(angle)*radius)
        })
        if(active&&t>=9)
        {
            this.reset()
        }
    }
}
