// Cart-pole: the real equations, balanced by a linear policy.
// The four weights were learned with the cross-entropy method, a simple reinforcement learning baseline.
const POLICY = [14.58, 14.25, 76.98, 16.44];
const GRAVITY = 9.8, CART = 1, POLE = 0.1, HALF_LENGTH = 0.5, MAX_FORCE = 10;
const DT = 1 / 60, PIXELS_PER_METER = 40;

const button = document.querySelector(".cartpole");
const cart = button.querySelector(".cart");
const pole = button.querySelector(".pole");

let state = [0, 0, 0, 0]; // position, speed, angle, angular speed
let running = false, last = 0, pending = 0;

function step([x, v, a, w]) {
  const wanted = POLICY[0] * x + POLICY[1] * v + POLICY[2] * a + POLICY[3] * w;
  const force = Math.max(-MAX_FORCE, Math.min(MAX_FORCE, wanted));
  const mass = CART + POLE, sin = Math.sin(a), cos = Math.cos(a);
  const push = (force + POLE * HALF_LENGTH * w * w * sin) / mass;
  const angular = (GRAVITY * sin - cos * push) / (HALF_LENGTH * (4 / 3 - (POLE * cos * cos) / mass));
  v += DT * (push - (POLE * HALF_LENGTH * angular * cos) / mass);
  w += DT * angular;
  return [x + DT * v, v, a + DT * w, w];
}

function draw() {
  cart.setAttribute("transform", `translate(${(state[0] * PIXELS_PER_METER).toFixed(2)} 0)`);
  pole.setAttribute("transform", `rotate(${((state[2] * 180) / Math.PI).toFixed(2)} 0 15)`);
}

function animate(now) {
  pending = Math.min(0.1, pending + (now - last) / 1000);
  last = now;
  for (; pending >= DT; pending -= DT) state = step(state);
  if (state.every((value) => Math.abs(value) < 0.004)) {
    state = [0, 0, 0, 0];
    running = false;
  }
  draw();
  if (running) requestAnimationFrame(animate);
}

function kick() {
  const [x, v, a, w] = state;
  if (Math.abs(x) > 0.1 || Math.abs(v) > 0.1 || Math.abs(a) > 0.05 || Math.abs(w) > 0.1) return; // still recovering
  state = [x, v, a, w + (Math.random() < 0.5 ? -1 : 1) * (0.8 + 0.2 * Math.random())];
  if (running) return;
  running = true;
  last = performance.now();
  pending = 0;
  requestAnimationFrame(animate);
}

button.addEventListener("click", kick);
if (!matchMedia("(prefers-reduced-motion: reduce)").matches) setTimeout(kick, 600);
