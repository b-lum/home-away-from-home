import '@fontsource/courier-prime/400.css';
import '@fontsource/courier-prime/700.css';
import '@fontsource/nanum-pen-script/400.css';
import './style.css';
import * as THREE from 'three';
import { World, wait } from './world.js';
import { buildRoom, OUR_TABLE, chair, cup, sidePlate } from './room.js';
import { makeFigure, makeBackgroundDiner, idle, nod, setGhost } from './people.js';
import { Food } from './food.js';
import { UI, TABLE_NO } from './ui.js';
import { visits, cast } from './story.js';
import { mapScreen, storefront } from './screens.js';

const world = new World(document.querySelector('#scene'));
const uiRoot = document.querySelector('#ui');
const ui = new UI(uiRoot);
const room = buildRoom(world.scene);
const food = new Food(world);

const SEAT_EYE = new THREE.Vector3(OUR_TABLE.x, 1.2, 0.86);
const SEAT_LOOK = new THREE.Vector3(OUR_TABLE.x, 0.8, -0.75);
world.setView(SEAT_EYE, SEAT_LOOK);

// Background diners fill some of the other seats.
const figures = [];
room.spots.forEach((s, i) => {
  if ((i * 7) % 10 >= 6) return;
  const f = makeBackgroundDiner(i);
  f.position.set(s.x, 0, s.z);
  f.rotation.y = s.facing;
  world.scene.add(f);
  figures.push(f);
});
world.updaters.push((dt, t) => figures.forEach((f) => idle(f, t)));

// Per-visit seating at our table.
const seatGroup = new THREE.Group();
world.scene.add(seatGroup);
let companions = {};

function place(key, x, z, rotY, { ghost = 0 } = {}) {
  const c = chair();
  c.position.set(OUR_TABLE.x + x, 0, OUR_TABLE.z + z);
  c.rotation.y = rotY + Math.PI;
  seatGroup.add(c);
  const f = makeFigure(cast[key] ?? { shirt: '#3a4a5a', hair: '#151515', skin: '#d6ad88' });
  f.position.copy(c.position);
  f.rotation.y = rotY;
  if (ghost) setGhost(f, ghost);
  seatGroup.add(f);
  figures.push(f);
  return f;
}

function setupTable(v) {
  for (const f of Object.values(companions)) figures.splice(figures.indexOf(f), 1);
  seatGroup.clear();
  companions = {};
  const xs = v.seats.length === 1 ? [0] : [-0.3, 0.3];
  v.seats.forEach((key, i) => {
    companions[key] = place(key, xs[i], -0.72, 0);
    const c = cup(); c.position.set(OUR_TABLE.x + xs[i] + 0.12, OUR_TABLE.y, OUR_TABLE.z - 0.3);
    const p = sidePlate(); p.position.set(OUR_TABLE.x + xs[i] - 0.05, OUR_TABLE.y, OUR_TABLE.z - 0.3);
    seatGroup.add(c, p);
  });
  const myCup = cup(); myCup.position.set(OUR_TABLE.x - 0.2, OUR_TABLE.y, OUR_TABLE.z + 0.3);
  seatGroup.add(myCup);
  room.setMood(v.mood, world.renderer);
  food.clear();
  world.setView(SEAT_EYE, SEAT_LOOK);
}

const DISH_NAMES = {
  noodles: 'pan fried noodles w/ beef gravy',
  duck: 'peking duck, 2 courses',
  greens: 'garlic yu choy',
  wraps: 'duck lettuce wraps',
};

// Clicks in the 3D view: noodles → take a bite; anywhere else → advance dialogue.
let biteWaiter = null;
world.clickables.push({ object: food.group, onClick: () => takeBite() });
world.onClick = (hit) => { if (!hit) ui.advance(); };
ui.onPromptKey = () => takeBite();

async function takeBite() {
  if (await food.bite()) {
    biteWaiter?.();
    biteWaiter = null;
  }
}

async function dimTo(a, ms) {
  const from = room._dim ?? 0;
  await world.tween(ms, (p) => room.setDim((room._dim = from + (a - from) * p)));
}

async function playVisit(v, i) {
  await ui.fade(false, 500);
  await mapScreen(uiRoot, v, i);
  const removeStore = await storefront(uiRoot, v, i);
  await ui.fade(true, 500);
  removeStore();

  setupTable(v);
  room._dim = 0;
  ui.setTag(`TABLE ${TABLE_NO} · VISIT ${i + 1}/${visits.length} · ${v.with}`);
  world.look.enabled = true;
  await ui.fade(false, 1000);
  await wait(500);
  const served = food.serve(v.dishes, i + 1);
  await wait(300);
  ui.caption(v.dishes.map((d) => DISH_NAMES[d]).join(' + '), 3400);
  await served;
  await wait(400);

  for (const line of v.lines) {
    if (line.pause) {
      ui.hideDialogue();
      if (line.dim) await dimTo(0.45, 1200);
      await wait(line.pause);
      if (line.dim) dimTo(0.2, 1500);
    } else if (line.bite) {
      const bitten = new Promise((r) => (biteWaiter = r));
      await ui.prompt('Click the noodles to take a bite.', bitten);
      await wait(300);
    } else {
      if (companions[line.who]) nod(world, companions[line.who]);
      await ui.say(line.who, line.text);
    }
  }
  ui.hideDialogue();
  await wait(500);
  await ui.card(v, i, { last: i === visits.length - 1 });
  world.look.enabled = false;
  await ui.fade(true, 700);
  ui.setTag('');
}

async function ending() {
  setupTable({ seats: [], mood: 'evening' });
  ui.essayBtn.hidden = true;
  // Everyone from the five visits, faintly, around the same table.
  place('mom', -0.36, -0.72, 0, { ghost: 0.5 });
  place('dad', 0, -0.72, 0, { ghost: 0.5 });
  place('friend', 0.36, -0.72, 0, { ghost: 0.5 });
  place('mentor', 0.82, -0.22, -Math.PI / 2, { ghost: 0.5 });
  place('little', 0.82, 0.24, -Math.PI / 2, { ghost: 0.5 });
  place('ex', 0.3, 0.72, Math.PI, { ghost: 0.35 });
  place('you', -0.15, 0.72, Math.PI);
  food.serve(['noodles'], 9);

  const from = SEAT_EYE.clone(), to = new THREE.Vector3(-2.7, 2.3, 2.3);
  const lookFrom = SEAT_LOOK.clone(), lookTo = new THREE.Vector3(-3.0, 0.3, 0.2);
  world.setView(from, lookFrom);
  await ui.fade(false, 900);
  const pos = new THREE.Vector3(), look = new THREE.Vector3();
  await world.tween(5000, (p) => {
    pos.lerpVectors(from, to, p);
    look.lerpVectors(lookFrom, lookTo, p);
    world.setView(pos, look);
  });
  await ui.ending();
}

async function run() {
  room.setMood('evening', world.renderer);
  await ui.title();
  for (let i = 0; i < visits.length; i++) await playVisit(visits[i], i);
  await ending();
}

// Dev shortcut: ?visit=3 jumps straight to that visit's table; ?visit=end to the ending.
const jump = new URLSearchParams(location.search).get('visit');
if (jump) {
  (async () => {
    ui.essayBtn.hidden = false;
    if (jump === 'end') return ending();
    const i = Number(jump) - 1;
    for (let k = i; k < visits.length; k++) await playVisit(visits[k], k);
    await ending();
  })();
} else {
  run();
}

if (import.meta.env.DEV) Object.assign(window, { __world: world, __ui: ui, __food: food });
