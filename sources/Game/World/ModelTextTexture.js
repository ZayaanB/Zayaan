import * as THREE from 'three/webgpu'

export function modelTextTexture(canvas, renderer)
{
    const map = new THREE.CanvasTexture(canvas)
    map.colorSpace = THREE.SRGBColorSpace
    map.anisotropy = Math.min(8, renderer?.getMaxAnisotropy() || 1)
    return map
}
