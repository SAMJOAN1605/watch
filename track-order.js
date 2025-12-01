// Simple client-side order tracking using localStorage
const TRACK_KEY = 'waynesOrders';

function getOrders() {
  try { return JSON.parse(localStorage.getItem(TRACK_KEY) || '[]'); } catch(e) { return []; }
}

function findOrder(orderId) {
  if (!orderId) return null;
  const orders = getOrders();
  return orders.find(o => o.orderId === orderId) || null;
}

function formatDateShort(iso) {
  try { return new Date(iso).toLocaleString('en-IN'); } catch(e) { return iso; }
}

function computeStatus(order) {
  const now = Date.now();
  const placed = new Date(order.orderDate).getTime();
  const hours = Math.max(0, (now - placed) / (1000 * 60 * 60));
  // Four-step flow: 1 = Placed, 2 = Shipping, 3 = Out for Delivery, 4 = Delivered
  if (hours < 1) return { step: 1, label: 'Placed' };
  if (hours < 24) return { step: 2, label: 'Shipping' };
  if (hours < 48) return { step: 3, label: 'Out for Delivery' };
  return { step: 4, label: 'Delivered' };
}

function renderTimeline(order) {
  const status = computeStatus(order);
  // Primary visual steps (4-step flow)
  const labels = ['Placed', 'Shipping', 'Out for Delivery', 'Delivered'];
  const container = document.getElementById('timeline');
  container.innerHTML = '';

  // Render horizontal track steps
  const stepsContainer = document.getElementById('track-steps');
  const trackLabels = [];
  stepsContainer.innerHTML = '';
  labels.forEach((lbl, idx) => {
    const stepNum = idx + 1;
    const dot = document.createElement('div');
    dot.className = stepNum <= status.step ? 'track-step active' : 'track-step';
    dot.setAttribute('data-step', stepNum);
    stepsContainer.appendChild(dot);

    // invisible label used for keyboard/screen readers (also visible on wide screens)
    const labelEl = document.createElement('div');
    labelEl.className = 'label';
    labelEl.textContent = lbl;
    trackLabels.push(labelEl);
  });

  // append labels row under the dots
  const labelsRow = document.createElement('div');
  labelsRow.className = 'labels';
  labelsRow.style.pointerEvents = 'none';
  labelsRow.style.display = 'flex';
  labelsRow.style.justifyContent = 'space-between';
  labelsRow.style.width = '100%';
  labelsRow.style.padding = '0 2%';
  trackLabels.forEach(l => {
    const w = document.createElement('div');
    w.className = 'label';
    w.textContent = l.textContent;
    labelsRow.appendChild(w);
  });
  // Add to horizontal track parent (if available)
  const hWrap = document.querySelector('.horizontal-track');
  if (hWrap) {
    // remove any existing .labels row then append
    const existing = hWrap.querySelector('.labels');
    if (existing) existing.remove();
    hWrap.appendChild(labelsRow);
  }

  // Render vertical step details as before but match four steps
  labels.forEach((lbl, idx) => {
    const stepNum = idx + 1;
    const active = stepNum <= status.step;
    const step = document.createElement('div');
    step.className = active ? 'timeline-step active' : 'timeline-step';

    const dot = document.createElement('div');
    dot.className = 'dot-inline';
    dot.style.background = active ? '#ff4757' : '#eee';

    const text = document.createElement('div');
    text.className = 'content';
    const title = document.createElement('div');
    title.className = 'step-title';
    title.textContent = lbl;
    const sub = document.createElement('div');
    sub.className = 'step-sub';
    // show timestamps for placed, then approximate times otherwise
    if (stepNum === 1) sub.textContent = formatDateShort(order.orderDate);
    else if (active) sub.textContent = 'Completed';
    else sub.textContent = 'Pending';

    text.appendChild(title);
    text.appendChild(sub);
    step.appendChild(dot);
    step.appendChild(text);
    container.appendChild(step);
  });

  // move the truck icon to the current step position
  requestAnimationFrame(() => {
    const truck = document.getElementById('truck');
    const truckContainer = document.querySelector('.truck-container');
    const dots = Array.from(document.querySelectorAll('#track-steps .track-step'));
    if (!truck || !truckContainer || !dots.length) return;

    // pick the last active dot (current progress)
    const activeDots = dots.filter((d, i) => i + 1 <= status.step);
    const targetDot = activeDots.length ? activeDots[activeDots.length - 1] : dots[0];

    // compute center position relative to horizontal-track element
    const parent = document.querySelector('.horizontal-track');
    const parentRect = parent.getBoundingClientRect();
    const dotRect = targetDot.getBoundingClientRect();
    const truckRect = truck.getBoundingClientRect();
    const centerX = dotRect.left + dotRect.width / 2;

    const leftInParent = centerX - parentRect.left - (truckRect.width / 2);
    truckContainer.style.left = leftInParent + 'px';

    // add short moving animation class
    truckContainer.classList.remove('truck-moving');
    // force reflow then add again to trigger animation
    void truckContainer.offsetWidth;
    truckContainer.classList.add('truck-moving');
  });
}

function renderOrderInfo(order) {
  const info = document.getElementById('track-info');
  info.innerHTML = `
    <div style="flex:1; min-width:200px;">
      <div style="color:#666">Order ID</div>
      <div style="font-weight:700;">${order.orderId}</div>
    </div>
    <div style="flex:1; min-width:200px;">
      <div style="color:#666">Status</div>
      <div id="track-status" style="font-weight:700;">${computeStatus(order).label}</div>
    </div>
    <div style="flex:1; min-width:200px; text-align:right;">
      <div style="color:#666">Estimated Delivery</div>
      <div style="font-weight:700;">${new Date(order.orderDate).toLocaleDateString('en-IN')}</div>
    </div>
  `;
}

function showNotFound() {
  document.getElementById('track-result').style.display = 'none';
  document.getElementById('not-found').style.display = 'block';
}

function showResult(order) {
  document.getElementById('not-found').style.display = 'none';
  document.getElementById('track-result').style.display = 'block';
  renderOrderInfo(order);
  renderTimeline(order);
}

document.addEventListener('DOMContentLoaded', () => {
  const params = new URLSearchParams(location.search);
  const q = params.get('order');

  const form = document.getElementById('track-form');
  const input = document.getElementById('order-input');

  if (q) input.value = q;

  function doFind(val) {
    const orderId = val?.trim();
    if (!orderId) return showNotFound();
    const ord = findOrder(orderId);
    if (!ord) return showNotFound();
    showResult(ord);
  }

  if (input.value) doFind(input.value);

  form.addEventListener('submit', (e) => {
    e.preventDefault();
    doFind(input.value);
  });
});
