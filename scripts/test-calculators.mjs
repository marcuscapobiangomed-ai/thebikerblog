import assert from 'node:assert/strict'
import '../assets/js/calculator-core.js'

const { estimateRoadSize, calculateGears, calculateTirePressure, parseTeethList } = globalThis.TheBikerBlogCalculators

const size = estimateRoadSize({
  height: 175,
  inseam: 82,
  flexibility: 'medium',
  experience: 'intermediate',
  goal: 'performance',
})
assert.equal(size.size, 'M')
assert.equal(size.traditionalFrameCm, 55)
assert.equal(size.positionProfile.label, 'Equilibrado')
assert.throws(() => estimateRoadSize({ height: 175, inseam: 60 }), /proporção/)

assert.deepEqual(parseTeethList('50,34,50', { label: 'Coroas', min: 20, max: 70, maxItems: 3 }), [50, 34])
assert.throws(() => parseTeethList('50,abc', { label: 'Coroas', min: 20, max: 70, maxItems: 3 }), /inteiros/)

const gears = calculateGears({
  chainrings: '50,34',
  cassette: '11,12,13,14,15,17,19,21,24,27,30,34',
  wheelDiameter: 622,
  tireWidth: 28,
  cadence: 80,
})
assert.equal(gears.ratios.length, 24)
assert.equal(gears.highest.chainring, 50)
assert.equal(gears.highest.cog, 11)
assert.equal(gears.highest.speed.toFixed(1), '46.5')
assert.equal(gears.lowest.chainring, 34)
assert.equal(gears.lowest.cog, 34)
assert.equal(gears.lowest.speed.toFixed(1), '10.2')
assert.throws(() => calculateGears({ chainrings: '50', cassette: '8', wheelDiameter: 622, tireWidth: 28, cadence: 90 }), /entre 9 e 60/)
assert.throws(() => calculateGears({ chainrings: '50', cassette: '11', wheelDiameter: 622, tireWidth: 28, cadence: 200 }), /30 e 180/)

const road = calculateTirePressure({ riderKg: 75, bikeKg: 8, tireWidth: 28, terrain: 'road-smooth', setup: 'tubeless' })
assert.equal(road.front.psi, 47)
assert.equal(road.rear.psi, 58)
assert.ok(road.rear.psi > road.front.psi, 'traseira recebe mais carga')
assert.equal(road.rear.bar, 4)
const roadTube = calculateTirePressure({ riderKg: 75, bikeKg: 8, tireWidth: 28, terrain: 'road-smooth', setup: 'tube' })
assert.ok(roadTube.rear.psi > road.rear.psi, 'tubeless usa pressão menor que câmara')
const wide = calculateTirePressure({ riderKg: 75, bikeKg: 8, tireWidth: 32, terrain: 'road-smooth', setup: 'tubeless' })
assert.ok(wide.rear.psi < road.rear.psi, 'pneu mais largo usa pressão menor')
const heavy = calculateTirePressure({ riderKg: 95, bikeKg: 8, tireWidth: 28, terrain: 'road-smooth', setup: 'tubeless' })
assert.ok(heavy.rear.psi > road.rear.psi, 'ciclista mais pesado usa pressão maior')
const wet = calculateTirePressure({ riderKg: 75, bikeKg: 8, tireWidth: 28, terrain: 'road-smooth', setup: 'tubeless', wet: true })
assert.ok(wet.rear.psi < road.rear.psi, 'piso molhado reduz a pressão')
const trail = calculateTirePressure({ riderKg: 60, bikeKg: 12, tireWidth: 60, terrain: 'trail', setup: 'tubeless' })
assert.ok(trail.front.psi >= 12, 'pressão mínima de segurança')
assert.throws(() => calculateTirePressure({ riderKg: 20, bikeKg: 8, tireWidth: 28, terrain: 'road-smooth', setup: 'tube' }), /peso do ciclista/)
assert.throws(() => calculateTirePressure({ riderKg: 75, bikeKg: 8, tireWidth: 10, terrain: 'road-smooth', setup: 'tube' }), /largura/)
assert.throws(() => calculateTirePressure({ riderKg: 75, bikeKg: 8, tireWidth: 28, terrain: 'lua', setup: 'tube' }), /terreno/)

console.log('✅ Calculator math tests passed')
