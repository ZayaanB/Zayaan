import * as THREE from 'three/webgpu'
import { Game } from '../Game.js'
import { buildAtlas, atlasCities } from './AtlasModel.js'
import { mountExhibit, exhibitPoint, screenLabel } from './PersonalExhibits.js'
import { atlasSite } from '../../data/exhibits.js'

export class AtlasExhibit
{
    constructor()
    {
        this.game = Game.getInstance()
        this.origin = new THREE.Vector3(atlasSite.x, atlasSite.y, atlasSite.z)
        const earthTexture = this.game.resourcesLoader.getLoader('texture').load('atlas/earth.png')
        earthTexture.colorSpace = THREE.SRGBColorSpace
        this.model = mountExhibit(this.game, buildAtlas(earthTexture), this.origin)
        this.model.globe.rotation.y = 0.3
        this.lastUpdateAt = null
        this.observer = new THREE.Vector3()
        this.inverseTilt = this.model.tilted.quaternion.clone().invert()
        this.game.respawns.items.set('atlas', {
            name: 'atlas',
            position: this.origin.clone().add(new THREE.Vector3(0, 4, 6)),
            rotation: Math.PI,
        })
        const at = (x, y, z) => this.origin.clone().add(new THREE.Vector3(x, y, z))
        exhibitPoint(this.game, at(-2.6, 1.5, 4.2), 'Scan Atlas stories', () => {
            if(this.startedAt !== null) return
            this.startedAt = this.game.ticker.elapsedScaled
            this.phase = -1
        })
        exhibitPoint(this.game, at(2.6, 1.5, 4.2), 'Explore Atlas', () => this.game.modals.open('atlas'))
        this.reset()
        this.game.ticker.events.on('tick', () => this.update(), 10)
    }

    reset()
    {
        this.startedAt = null
        this.phase = -1
        this.model.tile.visible = false
        this.model.cities.forEach(city => city.visible = false)
        screenLabel(this.model.sign, ['ATLAS', 'SCAN STORIES'], '#ffc878', '#102c40')
    }

    update()
    {
        if(this.game.player.position.distanceTo(this.origin) > 65) return
        const time = this.game.ticker.elapsedScaled
        const deltaTime = this.lastUpdateAt === null ? 0 : THREE.MathUtils.clamp(time - this.lastUpdateAt, 0, 0.1)
        this.lastUpdateAt = time
        const elapsed = this.startedAt === null ? null : time - this.startedAt
        const activeIndex = elapsed === null ? -1 : Math.floor(elapsed / 1.5)
        if(elapsed !== null && activeIndex >= atlasCities.length)
            this.reset()
        else if(activeIndex >= 0 && activeIndex !== this.phase)
        {
            this.phase = activeIndex
            screenLabel(this.model.sign, [atlasCities[activeIndex].name, 'STORY SCAN'], '#ffc878', '#102c40')
        }

        const scanning = this.startedAt !== null
        const roofTarget = scanning ? 1.15 : 0
        this.model.roof.forEach((leaf, i) => {
            leaf.rotation.z = THREE.MathUtils.damp(leaf.rotation.z, (i === 0 ? 1 : -1) * roofTarget, 4, deltaTime)
        })
        this.model.meridian.rotation.y += deltaTime * (scanning ? 0.85 : 0.12)
        this.model.tile.visible = scanning
        if(scanning)
        {
            const cityTime = elapsed - activeIndex * 1.5
            this.model.tile.position.y = 0.32 + 0.86 * THREE.MathUtils.smoothstep(cityTime, 0, 0.38)
            this.model.cities.forEach((city, i) => city.visible = i === this.phase)
        }

        const globeRotation = this.model.globe.rotation
        if(this.startedAt === null)
        {
            globeRotation.y += deltaTime * 0.075
        }
        else
        {
            const marker = this.model.hotspots[this.phase].marker.position
            this.observer.copy(this.game.view.camera.position).sub(this.origin).sub(this.model.tilted.position).applyQuaternion(this.inverseTilt)
            const bearing = Math.atan2(marker.z, marker.x) - Math.atan2(this.observer.z, this.observer.x)
            const difference = bearing - globeRotation.y
            const shortestTurn = Math.atan2(Math.sin(difference), Math.cos(difference))
            globeRotation.y += shortestTurn * (1 - Math.exp(-5 * deltaTime))
        }

        this.model.hotspots.forEach(({ marker, ring }, i) => {
            const selected = this.startedAt !== null && i === this.phase
            const pulse = (time * 0.55 + i / atlasCities.length) % 1
            marker.scale.setScalar(selected ? 1.8 : 0.85 + Math.sin(time * 2.5 + i) * 0.15)
            ring.scale.setScalar(1 + pulse * (selected ? 4 : 2.5))
            ring.material.opacity = (1 - pulse) * (selected ? 0.95 : 0.6)
        })
        this.model.routes.forEach(({ curve, packet }, i) => {
            packet.position.copy(curve.getPoint((time * 0.15 + i / 4) % 1))
        })
    }
}
