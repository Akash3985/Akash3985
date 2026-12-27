const $ = id => document.getElementById(id);
const stages = ['Backlog', 'In progress', 'Ready', 'Released'];
let releases = [], deliveries = [];
async function api(url, options = {}) {
  const response = await fetch(url, { ...options, headers: { 'content-type': 'application/json', ...options.headers } });
  const data = await response.json();
  if (!response.ok) throw new Error(data.error || 'Request failed.');
  return data;
}
function el(tag, text, className) {
  const node = document.createElement(tag);
  if (text !== undefined) node.textContent = text;
  if (className) node.className = className;
  return node;
}
function notify(message = '') { $('notice').textContent = message; }
function drawBoard() {
  $('stats').replaceChildren(...stages.map(stage => {
    const card = el('div', undefined, 'stat');
    card.append(el('small', stage), el('strong', String(releases.filter(r => r.stage === stage).length)));
    return card;
  }));
  const rows = releases.filter(r => !$('filter').value || r.stage === $('filter').value).map(r => {
    const tr = el('tr'); tr.append(el('td', r.title));
    const stageCell = el('td'), stage = el('select');
    stage.setAttribute('aria-label', 'Stage for ' + r.title);
    stages.forEach(s => { const o = el('option', s); o.value = s; o.selected = s === r.stage; stage.append(o); });
    stage.addEventListener('change', async () => {
      try {
        const updated = await api('/api/releases/' + r.id, { method: 'PATCH', body: JSON.stringify({ stage: stage.value }) });
        releases = releases.map(item => item.id === r.id ? updated : item); drawBoard(); notify('Stage updated.');
      } catch (error) { stage.value = r.stage; notify(error.message); }
    });
    stageCell.append(stage);
    const priority = el('td'); priority.append(el('span', r.priority, 'pill ' + (r.priority === 'High' ? 'high' : '')));
    const action = el('td'); action.append(el('span', r.stage === 'Ready' ? 'Ready for review' : 'Tracked', 'pill ' + (r.stage === 'Ready' ? 'ready' : '')));
    tr.append(stageCell, priority, action); return tr;
  });
  if (!rows.length) { const tr = el('tr'), td = el('td', 'No items in this stage.'); td.colSpan = 4; tr.append(td); rows.push(tr); }
  $('rows').replaceChildren(...rows);
}
function drawHistory() {
  if (!deliveries.length) { $('history').replaceChildren(el('p', 'Run a simulation to see the attempt timeline.')); return; }
  $('history').replaceChildren(...deliveries.map(d => {
    const card = el('div', undefined, 'delivery');
    card.append(el('strong', d.event), el('p', d.outcome + ' · ' + new Date(d.createdAt).toLocaleString()));
    const attempts = el('div', undefined, 'attempts');
    d.attempts.forEach(a => attempts.append(el('span', '#' + a.attempt + ' · HTTP ' + a.status + ' · ' + a.delayMs + 'ms', 'attempt ' + (a.status === 200 ? 'ok' : ''))));
    card.append(attempts); return card;
  }));
}
function tab(lab) {
  $('board').hidden = lab; $('lab').hidden = !lab;
  $('boardTab').classList.toggle('active', !lab); $('labTab').classList.toggle('active', lab);
  $('heading').textContent = lab ? 'Webhook lab' : 'Release board';
  $('subtitle').textContent = lab ? 'Explore delivery retries in a safe simulation.' : 'Track release work from backlog to launch.';
  notify();
}
$('boardTab').onclick = () => tab(false); $('labTab').onclick = () => tab(true);
$('filter').onchange = drawBoard;
$('add').onclick = () => { $('formWrap').hidden = false; $('releaseForm').elements.title.focus(); };
$('cancel').onclick = () => { $('formWrap').hidden = true; $('releaseForm').reset(); };
$('releaseForm').onsubmit = async event => {
  event.preventDefault();
  try {
    const item = await api('/api/releases', { method: 'POST', body: JSON.stringify(Object.fromEntries(new FormData(event.target))) });
    releases.push(item); $('filter').value = ''; drawBoard(); event.target.reset(); $('formWrap').hidden = true; notify('Release item created.');
  } catch (error) { notify(error.message); }
};
$('deliveryForm').onsubmit = async event => {
  event.preventDefault();
  try {
    const item = await api('/api/deliveries', { method: 'POST', body: JSON.stringify(Object.fromEntries(new FormData(event.target))) });
    deliveries.unshift(item); drawHistory(); notify('Simulation complete.');
  } catch (error) { notify(error.message); }
};
try { [releases, deliveries] = await Promise.all([api('/api/releases'), api('/api/deliveries')]); drawBoard(); drawHistory(); }
catch (error) { notify(error.message); }
