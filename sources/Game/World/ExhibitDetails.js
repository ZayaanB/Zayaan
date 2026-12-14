import * as THREE from 'three/webgpu'

function ring(k, name, radius, tube, position, material, parent = k.root)
{
    return k.mesh(name, new THREE.TorusGeometry(radius, tube, 6, 48), position, material, parent)
}

function path(k, name, points, material, radius = 0.025)
{
    const curve = new THREE.CatmullRomCurve3(points.map(p => new THREE.Vector3(...p)))
    return k.mesh(name, new THREE.TubeGeometry(curve, 24, radius, 5, false), [0, 0, 0], material)
}

export function workshopDetails(k)
{
    k.box('labDeck', [5.05, 0.06, 5.45], [0, 0.055, -0.3], 'steel')
    k.profile('vaultCrown', [[-2.42, 0], [-1.86, 0.47], [1.86, 0.47], [2.42, 0], [1.9, -0.17], [-1.9, -0.17]], 0.55, [0, 4.43, -2.74], 'steel')
    k.box('vaultCrownLight', [3.53, 0.055, 0.035], [0, 4.63, -2.45], 'glow')
    for(const side of [-1, 1])
    {
        const x = side * 2.35
        k.box('vaultColumn', [0.32, 4.45, 0.43], [side * 2.23, 2.225, -2.74], 'steel', true)
        k.box('vaultColumnInlay', [0.07, 3.5, 0.025], [side * 2.23, 2.32, -2.51], 'glow')
        k.box('vaultDeckApron', [0.13, 0.47, 4.9], [side * 2.46, -0.24, -0.3], 'steel')
        k.box('rackEdgeLight', [0.035, 0.025, 4.9], [x, 0.1, -0.3], 'glow')
        path(k, 'coolantLoop', [[side * 2.17, 0.2, -1.9], [side * 2.17, 2.85, -2.1], [side * 1.71, 3.26, -2.1], [side * 1.2, 2.77, -2.1]], 'iceBlue', 0.075)
        for(const y of [0.5, 1.15, 1.8, 2.45])
            k.box('coolantCoupling', [0.18, 0.08, 0.18], [side * 2.17, y, -2.0], 'white')
    }
    for(const x of [-1.2, 1.2])
    {
        k.profile('rackHood', [[-0.63, 0], [-0.43, 0.33], [0.43, 0.33], [0.63, 0]], 0.82, [x, 2.69, -2], 'steel')
        k.box('rackHoodLight', [0.72, 0.055, 0.04], [x, 2.83, -1.57], 'iceBlue')
        ring(k, 'fanHousing', 0.24, 0.035, [x, 2.51, -1.51], 'teal')
        for(const side of [-1, 1])
            k.box('rackStatusStrip', [0.025, 2.15, 0.025], [x + side * 0.55, 1.45, -1.54], 'glow')
        for(let row = 0; row < 6; row++)
            for(let vent = 0; vent < 4; vent++)
                k.box('serverVent', [0.09, 0.025, 0.025], [x - 0.37 + vent * 0.12, 0.48 + row * 0.36, -1.51], 'dark')
    }
    const shards = [], drawers = []
    for(let i = 0; i < 16; i++)
    {
        const x = (i % 8 - 3.5) * 0.49, y = 0.46 + Math.floor(i / 8) * 0.36
        k.box('shardSocket', [0.46, 0.32, 0.5], [x, y, 1.47], 'steel')
        const drawer = new THREE.Group()
        drawer.position.set(x, y, 1.74)
        k.root.add(drawer)
        k.mesh('shardDrawer', new THREE.BoxGeometry(0.39, 0.24, 0.42), [0, 0, 0], 'blue', drawer)
        k.mesh('drawerPull', new THREE.BoxGeometry(0.2, 0.04, 0.05), [0, 0, 0.23], 'white', drawer)
        shards.push(k.mesh('shardActivity', new THREE.BoxGeometry(0.28, 0.045, 0.035), [0, 0.074, 0.226], 'glow', drawer))
        drawers.push(drawer)
    }
    const gantry = new THREE.Group()
    gantry.position.set(2.05, 1.16, 1.74)
    k.root.add(gantry)
    k.box('recoveryRail', [4.45, 0.09, 0.18], [0.08, 1.24, 1.74], 'steel')
    for(const x of [-2.1, 2.25])
        k.box('recoveryRailPost', [0.085, 1.22, 0.14], [x, 0.65, 1.74], 'steel')
    k.mesh('recoveryCarriage', new THREE.BoxGeometry(0.26, 0.18, 0.28), [0, 0, 0], 'amberGlow', gantry)
    const carrier = new THREE.Group()
    gantry.add(carrier)
    k.mesh('recoveryArm', new THREE.BoxGeometry(0.08, 0.31, 0.08), [0, 0.18, 0], 'steel', carrier)
    const spare = k.mesh('replacementShard', new THREE.BoxGeometry(0.39, 0.24, 0.42), [0, 0, 0], 'teal', carrier)
    const journal = new THREE.Group()
    journal.position.set(1.85, 0.62, 0.65)
    k.root.add(journal)
    for(let i = 0; i < 4; i++)
        k.mesh('journalPlatter', new THREE.CylinderGeometry(0.35, 0.35, 0.055, 24), [0, i * 0.15, 0], i % 2 ? 'amberGlow' : 'dark', journal)
    k.box('journalCradle', [0.85, 0.12, 0.85], [1.85, 0.23, 0.65], 'white')
    const journalLabel = k.display('journalLabel', [1.28, 0.69], [1.8, 1.46, 0.87])
    journalLabel.parent.rotation.x = -0.28
    const shardLabel = k.display('shardLabel', [2.2, 0.55], [0, 0.72, 1.31])
    k.box('vaultSignBacking', [3.43, 0.93, 0.19], [0, 3.8, -3.17], 'steel')
    return { shards, drawers, gantry, carrier, spare, journal, journalLabel, shardLabel }
}

export function contextDetails(k, cards)
{
    k.box('bridgeDeck', [6.95, 0.06, 5.5], [0, 0.07, 0], 'steel')
    const gateArm = [[2.9, 0], [3.42, 0], [3.42, 3.34], [2.08, 4.69], [1.45, 4.69], [2.9, 3.05]]
    const gateInlay = [[3.12, 0.45], [3.2, 0.45], [3.2, 3.24], [1.97, 4.49], [1.86, 4.49], [3.12, 3.21]]
    k.box('gatewayCrown', [4.17, 0.36, 0.42], [0, 4.51, -1.9], 'steel')
    for(const side of [-1, 1])
    {
        const accent = side < 0 ? 'glow' : 'amberGlow'
        k.profile('gatewayArm', gateArm.map(([x, y]) => [side * x, y]), 0.45, [0, 0, -1.9], 'steel')
        k.profile('gatewayInlay', gateInlay.map(([x, y]) => [side * x, y]), 0.028, [0, 0, -1.67], accent)
        k.box('gatewayFoot', [0.56, 0.2, 0.56], [side * 3.16, 0.13, -1.9], 'steel', true)
        k.box('bridgeEdgeLight', [0.045, 0.03, 4.9], [side * 3.22, 0.12, 0], accent)
        k.box('gatewayCrownLight', [1.88, 0.055, 0.025], [side, 4.51, -1.68], accent)
    }
    const portals = []
    for(const [i, x] of [-2.35, 2.35].entries())
    {
        ring(k, 'terminalPortalFrame', 1.03, 0.085, [x, 2, -0.2], 'dark')
        ring(k, 'terminalPortalRim', 1.12, 0.045, [x, 2, -0.24], 'iceBlue')
        const portal = ring(k, 'terminalPortal', 1.03, 0.025, [x, 2, -0.09], i ? 'amberGlow' : 'glow')
        portals.push(portal)
        for(let tick = 0; tick < 8; tick++)
        {
            const angle = tick * Math.PI / 4
            const mark = k.box('portalIndex', [0.12, 0.04, 0.055], [x + Math.cos(angle) * 1.03, 2 + Math.sin(angle) * 1.03, -0.04], 'white')
            mark.rotation.z = angle
        }
        for(let slot = 0; slot < 4; slot++)
            k.box('terminalVent', [0.65, 0.04, 0.035], [x, 0.5 + slot * 0.12, 0.62], 'teal')
    }
    cards.forEach(card => {
        card.geometry.dispose()
        card.geometry = new THREE.BoxGeometry(0.34, 0.43, 0.035)
        card.material = k.materials.white
        for(let line = 0; line < 3; line++)
            k.mesh('documentLine', new THREE.BoxGeometry(line === 2 ? 0.12 : 0.22, 0.022, 0.008), [-0.02, 0.1 - line * 0.09, 0.022], 'teal', card)
    })
    for(const x of [-1.75, 1.75])
        path(k, 'contextConduit', [[x, 0.13, 1.1], [x, 0.13, 1.65], [0, 0.13, 1.65], [0, 0.13, 0.7]], 'teal', 0.035)
    k.box('gatewaySignMount', [3.94, 0.17, 0.25], [0, 4.35, -1.93], 'steel')
    const press = []
    for(const side of [-1, 1])
    {
        k.box('pressGuide', [0.16, 1.45, 0.15], [side * 0.73, 1.76, 0.83], 'steel')
        const jaw = new THREE.Group()
        k.root.add(jaw)
        k.mesh('pressJaw', new THREE.BoxGeometry(0.96, 0.13, 0.56), [0, 0, 0], 'steel', jaw)
        k.mesh('pressJawStripe', new THREE.BoxGeometry(0.78, 0.06, 0.04), [0, 0, 0.3], 'amberGlow', jaw)
        press.push(jaw)
    }
    const sorter = ring(k, 'documentScanner', 0.42, 0.055, [-1.28, 1.62, 0.83], 'iceBlue')
    sorter.rotation.y = Math.PI / 2
    const cartridge = k.box('contextCartridge', [0.48, 0.24, 0.36], [0, 1.62, 0.83], 'amberGlow')
    k.mesh('cartridgeGrip', new THREE.BoxGeometry(0.31, 0.09, 0.035), [0, 0, 0.195], 'steel', cartridge)
    k.box('sortingTray', [0.68, 0.07, 0.47], [-1.22, 1.22, 1.12], 'steel')
    k.box('cartridgeRail', [4.7, 0.06, 0.11], [0, 1.21, 0.83], 'teal')
    return { portals, press, sorter, cartridge }
}

export function healthcareDetails(k)
{
    k.box('clinicDeck', [7.5, 0.14, 6.4], [0, 0.07, 0], 'white')
    for(const x of [-3.55, 3.55]) k.box('clinicFloorLight', [0.045, 0.025, 5.9], [x, 0.145, 0], 'glow')
    for(const z of [-2.95, 2.95]) k.box('clinicFloorLight', [7.1, 0.025, 0.045], [0, 0.145, z], 'glow')
    k.root.traverse(child => {
        if(child.name === 'pavilionPost') child.material = k.materials.white
        if(child.name === 'pavilionBeam') child.material = k.materials.teal
    })
    for(const x of [-3.4, 3.4])
        k.box('pavilionLight', [0.025, 2.7, 0.025], [x, 2.2, 2.7], 'glow')
    const scannerHalo = new THREE.Group()
    scannerHalo.position.set(-0.9, 1.6, 0.2)
    k.root.add(scannerHalo)
    ring(k, 'scannerBore', 1.18, 0.13, [0, 0, 0], 'white', scannerHalo)
    ring(k, 'scannerInnerLight', 1.05, 0.025, [0, 0, 0.12], 'glow', scannerHalo)
    const rotor = new THREE.Group()
    scannerHalo.add(rotor)
    for(let i = 0; i < 8; i++)
    {
        const a = i * Math.PI / 4
        const sensor = k.mesh('scanSensor', new THREE.BoxGeometry(0.13, 0.07, 0.05), [Math.cos(a) * 1.18, Math.sin(a) * 1.18, 0.14], i % 2 ? 'teal' : 'amberGlow', rotor)
        sensor.rotation.z = a
    }
    for(const x of [-1.65, -0.15]) k.box('bedSafetyRail', [0.045, 0.045, 2.2], [x, 1.4, -0.2], 'teal')
    for(const x of [-1.65, -0.15]) for(const z of [-1.15, 0.7])
        k.box('bedRailPost', [0.04, 0.23, 0.04], [x, 1.27, z], 'white')
    k.box('medicalCrossBacking', [0.75, 0.75, 0.1], [-2.8, 3.15, -2.63], 'teal')
    k.box('medicalCrossVertical', [0.13, 0.5, 0.025], [-2.8, 3.15, -2.56], 'glow')
    k.box('medicalCrossHorizontal', [0.5, 0.13, 0.025], [-2.8, 3.15, -2.56], 'glow')
    const waveform = new THREE.Group()
    waveform.position.set(2.1, 2.63, 0.64)
    k.root.add(waveform)
    k.mesh('vitalsBacking', new THREE.BoxGeometry(1.42, 0.42, 0.08), [0, 0, -0.05], 'screen', waveform)
    const points = [[-0.6, 0], [-0.35, 0], [-0.25, 0.07], [-0.14, -0.08], [-0.05, 0.15], [0.06, -0.11], [0.16, 0], [0.6, 0]]
    const geometry = new THREE.BufferGeometry().setFromPoints(points.map(([x, y]) => new THREE.Vector3(x, y, 0)))
    const material = new THREE.LineBasicMaterial({ color: '#8fffe4' })
    material.userData.prevent = true
    waveform.add(new THREE.Line(geometry, material))
    const sweep = k.mesh('vitalsSweep', new THREE.BoxGeometry(0.025, 0.32, 0.015), [-0.6, 0, 0.02], 'amberGlow', waveform)
    for(let i = 0; i < 3; i++)
    {
        k.box('medicalDrawer', [1.1, 0.16, 0.48], [2.1, 0.43 + i * 0.2, -1.8], 'mint')
        k.box('drawerGrip', [0.28, 0.035, 0.035], [2.1, 0.43 + i * 0.2, -1.54], 'white')
    }
    for(const side of [-1, 1])
    {
        k.mesh('scannerCarriageLeg', new THREE.BoxGeometry(0.16, 1.16, 0.26), [side * 1.25, -0.69, 0], 'steel', scannerHalo)
        k.mesh('scannerCarriageShoe', new THREE.BoxGeometry(0.27, 0.15, 0.4), [side * 1.25, -1.17, 0], 'teal', scannerHalo)
    }
    k.box('sampleCard', [0.62, 0.045, 0.82], [-0.9, 1.18, 0.25], 'teal')
    for(let i = 0; i < 3; i++)
        k.box('sampleTrace', [0.41 - i * 0.09, 0.01, 0.045], [-0.93, 1.208, 0.02 + i * 0.16], 'white')
    const resultLayers = ['iceBlue', 'glow', 'amberGlow'].map((material, i) =>
        k.box('scanResultLayer', [0.87 - i * 0.17, 0.045, 0.29], [2.1, 2.92 + i * 0.115, 0.59], material))
    return { scannerHalo, rotor, sweep, resultLayers }
}

export function courtDetails(k)
{
    k.box('courtDeck', [9, 0.1, 8], [0, 0.05, 0], 'steel')
    k.box('playingArea', [5.6, 0.025, 6.65], [0, 0.11, 0], 'dark')
    k.profile('broadcastGantry', [[-3.69,0],[-3.29,0.44],[3.29,0.44],[3.69,0],[3.28,-0.16],[-3.28,-0.16]], 0.54, [0, 5.11, -2.81], 'steel')
    k.box('broadcastStrip', [6.35, 0.065, 0.03], [0, 5.24, -2.53], 'amberGlow')
    for(const x of [-4.2, 4.2]) k.box('courtBoundaryLight', [0.04, 0.025, 7.4], [x, 0.11, 0], 'glow')
    for(const z of [-3.7, 3.7]) k.box('courtBoundaryLight', [8.4, 0.025, 0.04], [0, 0.11, z], 'glow')
    for(const x of [-1.68, 1.68])
    {
        k.box('tableEdgeLight', [0.025, 0.035, 5.35], [x, 1.55, 0], 'glow')
        for(const z of [-1.9, 1.9])
        {
            const brace = k.box('tableDiagonalBrace', [0.08, 1.25, 0.08], [x * 0.72, 0.7, z], 'teal')
            brace.rotation.z = Math.sign(x) * 0.4
        }
    }
    const cameraLabels = [], cameraLights = []
    for(const x of [-3.3, 3.3])
    {
        k.box('cameraPylonCap', [0.34, 1.39, 0.54], [x, 4.425, -2.65], 'steel')
        k.box('cameraPylonLight', [0.11, 1.0, 0.035], [x, 4.43, -2.363], 'glow')
        const lensX = x - Math.sign(x) * 1.2
        const lens = ring(k, 'trackingLensRing', 0.14, 0.022, [lensX, 3.44, -2.5], 'glow')
        lens.rotation.x = Math.PI / 2
        cameraLights.push(k.box('cameraStatus', [0.065, 0.045, 0.045], [lensX + 0.12, 3.62, -2.33], 'amberGlow'))
        cameraLabels.push(k.display('trackingStation', [1.32, 0.64], [x, 2.7, -2.35]))
        k.box('sensorPostStripe', [0.04, 2.5, 0.035], [x, 1.9, -2.37], 'glow')
        for(let i = 0; i < 4; i++)
        {
            const dash = k.box('serviceLaneDash', [0.36, 0.014, 0.09], [x, 0.114, 0.35 + i * 0.73], 'iceBlue')
            dash.rotation.y = Math.sign(x) * Math.PI / 4
        }
    }
    const target = new THREE.Group()
    k.root.add(target)
    for(let i = 0; i < 4; i++)
    {
        const angle = i * Math.PI / 2
        const corner = new THREE.Group()
        corner.rotation.z = angle
        target.add(corner)
        k.mesh('trackingBracket', new THREE.BoxGeometry(0.15, 0.02, 0.02), [0.17, 0.24, 0], 'amberGlow', corner)
        k.mesh('trackingBracket', new THREE.BoxGeometry(0.02, 0.15, 0.02), [0.24, 0.17, 0], 'amberGlow', corner)
    }
    const landingRing = ring(k, 'ballProjection', 0.28, 0.016, [0, 1.65, 0], 'amberGlow')
    landingRing.rotation.x = -Math.PI / 2
    const geometry = new THREE.BufferGeometry()
    geometry.setAttribute('position', new THREE.BufferAttribute(new Float32Array(12), 3))
    const material = new THREE.LineBasicMaterial({ color: '#8fffe4', transparent: true, opacity: 0.4, depthWrite: false })
    material.userData.prevent = true
    const trackingRays = new THREE.LineSegments(geometry, material)
    trackingRays.frustumCulled = false
    k.root.add(trackingRays)
    for(const x of [-1.55, 1.55]) k.box('scoreboardSupport', [0.1, 3.15, 0.1], [x, 1.65, -3.65], 'steel')
    k.box('scoreboardAccent', [3.2, 0.035, 0.025], [0, 4.35, -3.53], 'amberGlow')
    return { cameraLabels, cameraLights, target, landingRing, trackingRays }
}

export function sentinelDetails(k, torso, head, arms, legs)
{
    const reactorRing = ring(k, 'reactorContainment', 0.35, 0.035, [0, -0.35, 0.84], 'amberGlow', torso)
    for(const side of [-1, 1])
    {
        for(let i = 0; i < 3; i++)
        {
            k.mesh('ribVent', new THREE.BoxGeometry(0.38, 0.04, 0.065), [side * 0.81, -0.1 - i * 0.13, 0.7], 'white', torso)
            k.mesh('helmetVent', new THREE.BoxGeometry(0.14, 0.035, 0.04), [side * 0.35, -0.17 - i * 0.08, 0.59], 'dark', head)
        }
        const leg = legs[side === -1 ? 0 : 1]
        for(const z of [-0.25, 0.25])
        {
            const piston = k.mesh('legHydraulic', new THREE.CylinderGeometry(0.045, 0.045, 0.9, 8), [side * 0.37, -1.6, z], 'white', leg)
            piston.rotation.z = side * 0.14
        }
        for(let i = 0; i < 4; i++)
            k.mesh('bootTread', new THREE.BoxGeometry(1.02, 0.04, 0.06), [0, -3.27, 0.85 - i * 0.25], 'white', leg)
    }
    arms.forEach((arm, i) => {
        const side = i ? 1 : -1
        k.mesh('shoulderStripe', new THREE.BoxGeometry(0.08, 0.65, 0.035), [side * 0.3, 0, 0.65], 'glow', arm)
        for(const z of [-0.22, 0.22])
            k.mesh('armHydraulic', new THREE.CylinderGeometry(0.04, 0.04, 0.65, 8), [side * 0.33, -0.9, z], 'white', arm)
    })
    const shield = new THREE.Group()
    shield.position.set(0, -0.5, 0.65)
    arms[0].userData.forearm.add(shield)
    ring(k, 'wristShieldOuter', 0.65, 0.022, [0, 0, 0], 'glow', shield)
    ring(k, 'wristShieldInner', 0.48, 0.015, [0, 0, 0], 'amberGlow', shield)
    const shieldMaterial = new THREE.MeshBasicMaterial({ color: '#8fffe4', side: THREE.DoubleSide, transparent: true, opacity: 0.16, depthWrite: false })
    shieldMaterial.userData.prevent = true
    const shieldSurface = new THREE.Mesh(new THREE.CircleGeometry(0.64, 24), shieldMaterial)
    shieldSurface.name = 'wristShieldSurface'
    shield.add(shieldSurface)
    for(let i = 0; i < 6; i++)
    {
        const a = i * Math.PI / 3
        const segment = k.mesh('shieldIndex', new THREE.BoxGeometry(0.14, 0.045, 0.025), [Math.cos(a) * 0.56, Math.sin(a) * 0.56, 0], 'white', shield)
        segment.rotation.z = a
    }
    const thrusters = []
    for(const side of [-1, 1])
    {
        const jet = k.mesh('turbineExhaust', new THREE.ConeGeometry(0.25, 0.8, 10), [side * 0.6, 0.5, -1.5], 'glow', torso)
        jet.rotation.x = -Math.PI / 2
        thrusters.push(jet)
    }
    const pylons = []
    for(const x of [-2.7, 2.7])
    {
        k.box('chargingPylon', [0.3, 1.35, 0.4], [x, 1.04, -1.9], 'teal', true)
        k.box('pylonCap', [0.42, 0.12, 0.5], [x, 1.75, -1.9], 'white')
        pylons.push(k.box('pylonCharge', [0.09, 0.95, 0.03], [x, 1.04, -1.68], 'glow'))
    }
    const chargingRing = ring(k, 'chargingSweep', 2.2, 0.022, [0, 0.5, 0], 'amberGlow')
    chargingRing.rotation.x = Math.PI / 2
    const chestDoors = [-1, 1].map(side => {
        const hinge = new THREE.Group()
        hinge.position.set(side * 0.35, -0.35, 1.06)
        torso.add(hinge)
        k.mesh('reactorArmorDoor', new THREE.BoxGeometry(0.36, 0.51, 0.12), [-side * 0.17, 0, 0], 'steel', hinge)
        k.mesh('reactorArmorStripe', new THREE.BoxGeometry(0.045, 0.4, 0.03), [-side * 0.04, 0, 0.072], 'amberGlow', hinge)
        return hinge
    })
    const stageLights = Array.from({length: 7}, (_, i) => {
        const angle = (i - 3) * Math.PI / 15
        const light = k.box('stageChargeSegment', [0.26, 0.025, 0.095],
            [Math.sin(angle) * 2.48, 0.372, Math.cos(angle) * 2.38], 'amberGlow')
        light.rotation.y = angle
        return light
    })
    return { reactorRing, shield, thrusters, pylons, chargingRing, chestDoors, stageLights }
}
