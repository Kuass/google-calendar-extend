const mainSelector = '[role="main"]';
const monthSelector = '.nfCJAf:has(> .kbf0gd .PTdDEc)';
const weekSelector = '.FLFkR';
const gridSelector = '.PTdDEc';
const cellSelector = '.qLWd9c';
const containerSelector = '[data-stacked-layout-chip-container]';
const moreSelector = '[data-stacked-layout-chip][data-opens-day-overview]';
const overviewSelector = '.uW2Fw-P5QLlc[role="dialog"]';
const detailsSelector = '[role="dialog"][data-chips-dialog]';
const detailCloseSelector = 'button[jsname="LgbsSe"]';
const eventSelector = '[data-eventid]';
const calendarToggleSelector = 'input[type="checkbox"][data-tab-target][aria-label]';
let root;
const removedOverflowNodes = new WeakSet();
let startupGridPending = true;
let startupDeadline;
let startupMonthSeen = false;
let startupReadyAt = 0;


function addStyles() {
  const style = document.createElement('style');
  style.textContent = `
    :root {
      --gce-sunday: rgb(170 76 90 / 7%);
      --gce-saturday: rgb(68 113 174 / 7%);
    }
    :root[data-gce-theme="dark"] {
      --gce-sunday: rgb(211 153 160 / 8%);
      --gce-saturday: rgb(137 166 210 / 8%);
    }
    @media (prefers-color-scheme: dark) {
      :root:not([data-gce-theme]) {
        --gce-sunday: rgb(211 153 160 / 8%);
        --gce-saturday: rgb(137 166 210 / 8%);
      }
    }

    /* The month header, date numbers and event rows overlap in separate grids. */
    [role="main"] .nfCJAf:has(> .kbf0gd .PTdDEc) {
      background-image: linear-gradient(to right,
        var(--gce-sunday) 0 14.285714%,
        transparent 14.285714% 85.714286%,
        var(--gce-saturday) 85.714286% 100%);
    }

    [role="main"]:not(:has(.nfCJAf > .kbf0gd .PTdDEc)) .wuX2hf > [role="columnheader"]:nth-child(2),
    [role="main"]:not(:has(.nfCJAf > .kbf0gd .PTdDEc)) .PTdDEc > .qLWd9c:nth-child(1) {
      background-image: linear-gradient(var(--gce-sunday), var(--gce-sunday));
    }
    [role="main"]:not(:has(.nfCJAf > .kbf0gd .PTdDEc)) .wuX2hf > [role="columnheader"]:nth-child(8),
    [role="main"]:not(:has(.nfCJAf > .kbf0gd .PTdDEc)) .PTdDEc > .qLWd9c:nth-child(7) {
      background-image: linear-gradient(var(--gce-saturday), var(--gce-saturday));
    }
    [data-gce-hidden] { display: none !important; }
    [data-gce-office-stack] {
      display: grid !important;
      grid-template-columns: max-content minmax(0, 1fr);
      column-gap: 3px;
      row-gap: 4px;
      align-items: center;
    }
    [data-gce-office-stack] > [data-gce-location-row] {
      grid-row: var(--gce-location-row);
      grid-column: 1 / -1;
      min-width: 0;
      margin-block-start: 0 !important;
    }
    [data-gce-office-stack] > [data-gce-office-generic] { grid-column: 1; }
    [data-gce-office-stack] > [data-gce-office-headquarters] { grid-column: 2; }
    [data-gce-office-stack] > :is([data-gce-office-generic], [data-gce-office-headquarters]),
    [data-gce-office-stack] > :is([data-gce-office-generic], [data-gce-office-headquarters]) > .ZWvbTe {
      display: flex;
      align-items: center;
      align-self: center;
    }
    [data-gce-office-generic] > :not(.ZWvbTe) { display: none !important; }
    [data-gce-location-compact] { margin-top: var(--gce-location-margin) !important; }
    [data-gce-opening] {
      top: var(--gce-opening-top) !important;
      opacity: 0;
      pointer-events: none !important;
    }
    [data-gce-consumed-overview] { visibility: hidden !important; }
    :root[data-gce-opening-details] .uW2Fw-Sx9Kwc,
    .uW2Fw-Sx9Kwc:has([data-gce-consumed-overview]) {
      opacity: 0 !important;
      pointer-events: none !important;
      transition: none !important;
      animation: none !important;
    }
    [data-gce-pill] {
      background-image: var(--gce-gradient) !important;
      background-size: 100% 3px;
      background-position: bottom;
      background-repeat: no-repeat;
    }
    [data-gce-dot] {
      background: var(--gce-gradient);
      border-radius: 3px;
      width: 12px;
      height: 6px;
    }
    [data-gce-dot] .VlNR9e { visibility: hidden; }
    [data-gce-position] { top: var(--gce-top) !important; }
    [data-gce-expanded] {
      overflow-y: auto;
      overscroll-behavior-y: contain;
    }
    :root[data-gce-starting] [role="main"] .nfCJAf > .kbf0gd:has(.PTdDEc),
    :root[data-gce-starting] .gce-overflow-root {
      visibility: hidden;
    }
    [data-gce-rows] { margin-bottom: var(--gce-height); }
    [data-gce-scroll-content] { position: relative; }
    .gce-overflow-root {
      position: absolute;
      inset: 0;
      z-index: 6;
      pointer-events: none;
    }
    .gce-overflow-content { position: absolute; inset: 0; pointer-events: none; }
    .gce-overflow-layer { position: absolute; pointer-events: none; }
    .gce-overflow-event {
      position: absolute;
      box-sizing: border-box;
      height: 1em;
      padding: 0 6px;
      border: 0;
      background: transparent;
      display: flex;
      align-items: center;
      gap: 4px;
      font: inherit;
      text-align: start;
      color: inherit;
      cursor: pointer;
      pointer-events: auto;
    }
    .gce-overflow-event:hover, .gce-overflow-event:focus-visible,
    .gce-overflow-event[data-gce-switch-hover] {
      background-color: rgb(128 128 128 / 14%);
      border-radius: 4px;
    }
    .gce-overflow-event::before, .gce-overflow-event > span {
      opacity: var(--gce-opacity, 1);
    }
    [data-gce-switch-pointer] { cursor: pointer !important; }
    .gce-overflow-event::before {
      content: "";
      flex: none;
      width: 9px;
      height: 6px;
      border-radius: 3px;
      background: var(--gce-gradient, currentColor);
    }
    .gce-overflow-event span {
      font-size: 0.6em;
      overflow: hidden;
      white-space: nowrap;
      text-overflow: ellipsis;
    }
  `;
  (document.head ?? root).appendChild(style);
}

function updateTheme() {
  const surface = document.querySelector(`${mainSelector} .nfCJAf, .nfCJAf`);
  for (let element = surface; element; element = element.parentElement) {
    const background = getComputedStyle(element).backgroundColor;
    const channels = background.match(/[\d.]+/g)?.map(Number);
    if (!channels || !background.startsWith('rgb') || (channels.length === 4 && channels[3] < 0.8)) {
      continue;
    }

    const [red, green, blue] = channels;
    const dark = red * 0.2126 + green * 0.7152 + blue * 0.0722 < 128;
    root.dataset.gceTheme = dark ? 'dark' : 'light';
    return;
  }
  delete root.dataset.gceTheme;
}

function readEvent(element) {
  const id = element.dataset.eventid;
  if (!id) return null;
  const chip = element.querySelector('.KF4T6b') ?? element;
  const titleElement = chip.querySelector('.WBi6vc, [data-is-pill][data-text]');
  const title = (titleElement?.dataset.text ?? titleElement?.textContent)?.trim();
  const time = chip.querySelector('.DvyQhe')?.textContent.trim() ?? '';
  const label = chip.getAttribute('aria-label') ?? element.getAttribute('aria-label') ?? '';
  const titleIndex = title ? label.indexOf(title) : -1;
  const timeRange = time && titleIndex > 0 ? label.slice(0, titleIndex).replace(/[,\s]+$/, '') : time;
  const { start, end, calendarid: calendar } = element.dataset;
  const key = title && (titleElement.classList.contains('WBi6vc') || (start && end))
    ? JSON.stringify([title, start && end ? [start, end] : timeRange])
    : id;
  const dot = chip.querySelector('.VlNR9e');
  const pill = chip.querySelector('[data-is-pill][data-text]');
  const view = element.ownerDocument.defaultView;
  const color = (dot && view.getComputedStyle(dot).borderTopColor)
    || element.style.borderColor || pill?.style.backgroundColor || chip.style.backgroundColor;
  const opacity = view.getComputedStyle(chip.querySelector('.nHqeVd') ?? chip).opacity;
  return { id, key, title, time, label, color, opacity, calendar, element };
}

function groupEvents(events) {
  const groups = new Map();
  for (const event of events) {
    const groupsForKey = groups.get(event.key) ?? [];
    const compatible = groupsForKey.find(group => !event.calendar
      || group.every(member => member.calendar !== event.calendar));
    if (compatible) compatible.push(event);
    else groupsForKey.push([event]);
    groups.set(event.key, groupsForKey);
  }
  return [...groups.values()].flat();
}

function eventGradient(events) {
  const colors = [...new Set(events.map(event => event.color).filter(Boolean))];
  if (colors.length < 2) return colors[0];
  return `linear-gradient(to right, ${colors.join(', ')})`;
}

function decorateEvent(event, group) {
  const chip = event.element.querySelector('.KF4T6b, [data-is-pill][data-text]');
  const dot = event.element.querySelector('.ZWOtn');
  const target = event.time ? dot : chip;
  const gradient = eventGradient(group);
  if (!target || !gradient?.startsWith('linear-gradient')) return;
  target.setAttribute(event.time ? 'data-gce-dot' : 'data-gce-pill', '');
  target.style.setProperty('--gce-gradient', gradient);
}

function clearDecorations(scope) {
  for (const element of scope.querySelectorAll('[data-gce-hidden], [data-gce-pill], [data-gce-dot], [data-gce-position], [data-gce-rows], [data-gce-expanded]')) {
    for (const attribute of ['hidden', 'pill', 'dot', 'position', 'rows', 'expanded']) {
      element.removeAttribute(`data-gce-${attribute}`);
    }
    for (const property of ['gradient', 'top', 'height']) element.style.removeProperty(`--gce-${property}`);
  }
}

function setRow(element, row) {
  const top = `${row}em`;
  if (top === element.style.top) return;
  element.setAttribute('data-gce-position', '');
  element.style.setProperty('--gce-top', top);
}

function packRows(entries, columns) {
  const occupied = Array.from({ length: columns }, () => new Set());
  const bars = entries.filter(entry => entry.span > 1 && entry.count === undefined);
  const singles = entries.filter(entry => entry.span === 1 && entry.count === undefined);
  const overflow = entries.filter(entry => entry.count !== undefined);
  // Lay out continuous bars first, then let one-day events fill the free rows in native order.
  return [...bars, ...singles, ...overflow].map(entry => {
    const slots = occupied.slice(entry.column, entry.column + entry.span);
    let row = entry.count === undefined ? 0 : Math.max(-1, ...slots.flatMap(rows => [...rows])) + 1;
    while (slots.some(rows => rows.has(row))) row++;
    for (const rows of slots) rows.add(row);
    return { ...entry, row };
  });
}

function readLayout(element, columns) {
  const { left, width, top } = element.style;
  if (!left.endsWith('%') || !width.endsWith('%') || !top.endsWith('em')) return null;
  const column = Math.round(parseFloat(left) * columns / 100);
  const span = Math.round(parseFloat(width) * columns / 100);
  const order = parseFloat(top);
  if (column < 0 || span < 1 || column + span > columns || !Number.isFinite(order)) return null;
  return { element, column, span, order };
}

function removeContinuations(events) {
  const byOccurrenceAndRow = new Map();
  for (const event of events) {
    const key = JSON.stringify([event.id, event.order]);
    const candidates = byOccurrenceAndRow.get(key) ?? [];
    candidates.push(event);
    byOccurrenceAndRow.set(key, candidates);
  }
  const continuations = new Set();
  for (const candidates of byOccurrenceAndRow.values()) {
    for (const event of candidates) {
      if (candidates.some(bar => bar.span > event.span && bar.column <= event.column
          && bar.column + bar.span >= event.column + event.span)) continuations.add(event);
    }
  }
  return { events: events.filter(event => !continuations.has(event)), continuations: [...continuations] };
}

function weekDates(week) {
  return [...new Set([...week.querySelectorAll('.umyEjb [data-datekey]')].map(date => date.dataset.datekey))];
}

const locationRowHeights = new WeakMap();

function mergeWorkingLocations(week) {
  let originalRows = 0;
  let compactedRows = 0;
  let rowPitch = 0;
  for (const stack of week.querySelectorAll('.POl43c .NFVL1c .JrER3d')) {
    const rows = [...stack.querySelectorAll(':scope > .f4OLac')];
    const label = row => row.querySelector('[data-is-pill][data-text]')?.dataset.text.trim();
    const headquarters = rows.find(row => ['SK일렉링크 본사', '본사'].includes(label(row)));
    const generic = rows.find(row => label(row) === '직장');
    const combined = !!headquarters && !!generic;
    originalRows = Math.max(originalRows, rows.length);
    compactedRows = Math.max(compactedRows, rows.length - Number(combined));
    if (combined) {
      if (!stack.hasAttribute('data-gce-office-stack')) {
        const originalPitch = Math.abs(rows[1].getBoundingClientRect().top - rows[0].getBoundingClientRect().top);
        if (originalPitch > 0) locationRowHeights.set(stack, originalPitch);
      }
      rowPitch = Math.max(rowPitch, locationRowHeights.get(stack) ?? 0);
    }
    stack.toggleAttribute('data-gce-office-stack', combined);
    let nextRow = 1;
    let sharedRow;
    for (const row of rows) {
      row.toggleAttribute('data-gce-location-row', combined);
      row.toggleAttribute('data-gce-office-generic', combined && row === generic);
      row.toggleAttribute('data-gce-office-headquarters', combined && row === headquarters);
      if (combined) {
        const track = row === headquarters || row === generic ? (sharedRow ??= nextRow++) : nextRow++;
        row.style.setProperty('--gce-location-row', track);
      } else row.style.removeProperty('--gce-location-row');
    }
  }
  const schedule = week.querySelector('.T3BIT');
  if (!schedule) return;
  const nativeMargin = parseFloat(schedule.style.marginTop);
  const saving = Math.round((originalRows - compactedRows) * rowPitch);
  const compacted = saving > 0 && nativeMargin >= saving;
  schedule.toggleAttribute('data-gce-location-compact', compacted);
  if (compacted) schedule.style.setProperty('--gce-location-margin', `${nativeMargin - saving}px`);
  else schedule.style.removeProperty('--gce-location-margin');
}

function readWeek(week) {
  const grid = week.querySelector(gridSelector);
  if (!grid) return null;
  const cells = [...grid.querySelectorAll(`:scope > ${cellSelector}`)];
  const columns = cells.length;
  if (!columns) return null;
  const dates = weekDates(week);
  const key = dates.length === columns ? dates.join(',') : null;
  const events = [];
  const more = [];
  for (const element of grid.querySelectorAll(containerSelector)) {
    const layout = readLayout(element, columns);
    if (!layout) return null;
    const trigger = element.querySelector(moreSelector);
    if (trigger) {
      const count = Number((trigger.getAttribute('aria-label') ?? trigger.textContent).match(/\d+/)?.[0]);
      more.push({ ...layout, count });
    } else {
      const event = readEvent(element);
      if (event) events.push({ ...event, ...layout, key: JSON.stringify([event.key, layout.column, layout.span]) });
    }
  }
  return { week, grid, columns, key, ...removeContinuations(events), more };
}

function mergeOverview(overview) {
  clearDecorations(overview);
  const groups = groupEvents([...overview.querySelectorAll(eventSelector)].map(readEvent).filter(Boolean));
  const hidden = new Set();
  for (const [first, ...copies] of groups) {
    if (!copies.length) continue;
    decorateEvent(first, [first, ...copies]);
    for (const copy of copies) hidden.add(copy.element);
  }

  // The overview stacks its positioned items independently of pills in normal flow.
  const rows = new Map();
  for (const element of overview.querySelectorAll(eventSelector)) {
    if (element.style.top.endsWith('em')) {
      const siblings = rows.get(element.parentElement) ?? [];
      siblings.push(element);
      rows.set(element.parentElement, siblings);
    }
  }
  for (const siblings of rows.values()) {
    siblings.sort((a, b) => parseFloat(a.style.top) - parseFloat(b.style.top));
    const slots = siblings.map(element => parseFloat(element.style.top));
    siblings.filter(element => !hidden.has(element)).forEach((element, index) => setRow(element, slots[index]));
  }
  for (const element of hidden) element.setAttribute('data-gce-hidden', '');
}

function occurrenceKey(event) {
  return JSON.stringify([event.id, event.column, event.span]);
}

function completeWeek(visible, full) {
  if (!visible.more.length || !full || full.more.length || full.columns !== visible.columns) return false;
  const occurrences = new Set(full.events.map(occurrenceKey));
  if (visible.events.some(event => !occurrences.has(occurrenceKey(event)))) return false;

  return visible.more.every(({ column, count }) => {
    const covers = event => event.column <= column && column < event.column + event.span;
    const rendered = visible.events.filter(covers).length;
    return count > 0 && full.events.filter(covers).length >= rendered + count;
  });
}

const overflowLayers = new Map();
const overflowGrids = new WeakMap();
let overflowRoot;
let overflowContent;
let overflowMonth;
let overflowMount;
let overflowRoute;
let overlayFrame;
let overlayResizeObserver;

function setOverflowMonth(month) {
  const mount = month?.querySelector(':scope > .kbf0gd');
  if (month === overflowMonth && mount === overflowMount && location.href === overflowRoute) return;
  if (location.href !== overflowRoute || !month) {
    overflowLayers.clear();
    if (overflowRoot) removeOverflowNode(overflowRoot);
    overflowRoot = null;
    overflowContent = null;
  }
  overlayResizeObserver?.disconnect();
  overflowMount?.removeAttribute('data-gce-scroll-content');
  overflowMonth = month;
  overflowMount = mount;
  overflowRoute = location.href;
  if (mount) {
    overlayResizeObserver = new ResizeObserver(scheduleOverlayPosition);
    overlayResizeObserver.observe(mount);
  }
}

function overflowLayer(week) {
  const key = week.key ?? week.grid;
  let layer = overflowLayers.get(key);
  if (!layer) {
    if (!overflowRoot) {
      overflowRoot = document.createElement('div');
      overflowRoot.className = 'gce-overflow-root';
      overflowRoot.hidden = true;
      overflowContent = document.createElement('div');
      overflowContent.className = 'gce-overflow-content';
      overflowRoot.appendChild(overflowContent);
    }
    layer = document.createElement('div');
    layer.className = 'gce-overflow-layer';
    overflowContent.appendChild(layer);
    overflowLayers.set(key, layer);
  }
  if (layer.parentElement !== overflowContent) overflowContent.appendChild(layer);
  overflowGrids.set(layer, week.grid);
  return layer;
}

function syncOverlayPosition() {
  if (overlayFrame !== undefined) cancelAnimationFrame(overlayFrame);
  overlayFrame = undefined;
  if (!overflowRoot) {
    setDetailPointerTarget(null);
    return;
  }
  if (!overflowMount?.isConnected || location.href !== overflowRoute) {
    overflowRoot.hidden = true;
    setDetailPointerTarget(null);
    return;
  }

  overflowMount.setAttribute('data-gce-scroll-content', '');
  if (overflowRoot.parentElement !== overflowMount) overflowMount.appendChild(overflowRoot);
  const origin = overflowMount.getBoundingClientRect();
  const details = visibleDetails();
  const modalOpen = !!visibleOverview() || !!details || openingOverflow;
  overflowRoot.inert = modalOpen;
  let currentGrids;
  for (const [key, layer] of overflowLayers) {
    if (layer.parentElement !== overflowContent) overflowContent.appendChild(layer);
    let grid = overflowGrids.get(layer);
    if (!grid?.isConnected || !overflowMount.contains(grid)) {
      currentGrids ??= new Map([...overflowMount.querySelectorAll(weekSelector)]
        .map(week => [weekDates(week).join(','), week.querySelector(gridSelector)]));
      grid = currentGrids.get(key);
      if (!grid) {
        // Keep the last visible position only behind a modal while Calendar remounts its grid.
        layer.hidden = !modalOpen;
        continue;
      }
      overflowGrids.set(layer, grid);
    }
    layer.hidden = false;
    const position = grid.getBoundingClientRect();
    const gridStyle = getComputedStyle(grid);
    Object.assign(layer.style, {
      left: `${position.left - origin.left}px`, top: `${position.top - origin.top}px`,
      width: `${position.width}px`, fontSize: gridStyle.fontSize,
      fontFamily: gridStyle.fontFamily, color: gridStyle.color, direction: gridStyle.direction,
    });
  }
  overflowRoot.hidden = false;
  updateDetailPointer(details);
}

function scheduleOverlayPosition() {
  if (overflowRoot && overlayFrame === undefined) overlayFrame = requestAnimationFrame(syncOverlayPosition);
}

function removeOverflowNode(node) {
  removedOverflowNodes.add(node);
  node.remove();
}

function dayOverviewTrigger(grid, occurrence) {
  const [, column, span] = occurrence;
  const columns = grid.querySelectorAll(`:scope > ${cellSelector}`).length;
  for (const trigger of grid.querySelectorAll(moreSelector)) {
    const container = trigger.closest(containerSelector);
    const layout = container && readLayout(container, columns);
    if (layout && layout.column >= column && layout.column < column + span) return { trigger, container };
  }
  return null;
}

function activateCalendarChip(chip) {
  const { left, top, width, height } = chip.getBoundingClientRect();
  chip.dispatchEvent(new MouseEvent('click', {
    bubbles: true,
    cancelable: true,
    composed: true,
    view: window,
    clientX: left + width / 2,
    clientY: top + height / 2,
    detail: 1,
  }));
}

function visibleOverview() {
  return [...document.querySelectorAll(overviewSelector)].find(overview =>
    overview.checkVisibility({ visibilityProperty: true }));
}

function visibleDetails(requireOpacity = false) {
  return [...document.querySelectorAll(detailsSelector)].find(dialog =>
    dialog.checkVisibility({ visibilityProperty: true, opacityProperty: requireOpacity }));
}

function waitForOverviewEvent(id, signal) {
  return new Promise(resolve => {
    let overview;
    const finish = event => {
      observer.disconnect();
      clearTimeout(timeout);
      signal.removeEventListener('abort', cancel);
      resolve(event);
    };
    const cancel = () => finish(null);
    const check = () => {
      const current = visibleOverview();
      if (signal.aborted || (overview && current !== overview)) return cancel();
      overview ??= current;
      if (!overview) return;
      const event = [...overview.querySelectorAll(eventSelector)].find(item => item.dataset.eventid === id);
      if (event) finish(event);
    };
    const observer = new MutationObserver(check);
    const timeout = setTimeout(cancel, 1000);
    signal.addEventListener('abort', cancel, { once: true });
    observer.observe(document.body, {
      childList: true,
      subtree: true,
      attributeFilter: ['class', 'data-eventid', 'hidden', 'aria-hidden'],
    });
    check();
  });
}

function releaseDetailHandoff(handoff) {
  if (root.dataset.gceOpeningDetails === handoff) delete root.dataset.gceOpeningDetails;
}

function closeOverviewAfterDetails(overview, route, handoff) {
  let details;
  let openingFrame;
  let closingTimer;
  let finished = false;
  const finish = (closeOverview = false) => {
    finished = true;
    observer.disconnect();
    clearTimeout(openingTimer);
    clearTimeout(closingTimer);
    if (openingFrame !== undefined) cancelAnimationFrame(openingFrame);
    const release = () => {
      overview.removeAttribute('data-gce-consumed-overview');
      releaseDetailHandoff(handoff);
    };
    if (closeOverview) {
      overview.querySelector('.uW2Fw-zMU9ub')?.click();
      // Keep the intermediate layer hidden during Calendar's dismissal animation.
      if (overview.isConnected && overview.checkVisibility()) setTimeout(release, 240);
      else release();
    } else release();
    scheduleOverlayPosition();
  };
  const check = () => {
    if (!overview.isConnected || location.href !== route) return finish();
    const shown = visibleDetails(true);
    if (shown) {
      details = shown;
      clearTimeout(openingTimer);
      clearTimeout(closingTimer);
      closingTimer = undefined;
      overview.setAttribute('data-gce-consumed-overview', '');
    } else if (details && closingTimer === undefined) {
      closingTimer = setTimeout(() => {
        closingTimer = undefined;
        if (visibleDetails(true)) check();
        else finish(true);
      }, 48);
    }
  };
  const observer = new MutationObserver(check);
  const openingTimer = setTimeout(finish, 1000);
  observer.observe(document.body, {
    childList: true,
    subtree: true,
    attributeFilter: ['class', 'style', 'hidden', 'aria-hidden'],
  });
  const waitForPaint = () => {
    check();
    if (!finished && !details) openingFrame = requestAnimationFrame(waitForPaint);
  };
  waitForPaint();
}

let openingOverflow = false;
let handoffSequence = 0;

async function openOverflowEvent(button) {
  if (openingOverflow || visibleOverview()) return;
  const occurrence = JSON.parse(button.dataset.gceOccurrence);
  const grid = overflowGrids.get(button.closest('.gce-overflow-layer'));
  const native = grid && dayOverviewTrigger(grid, occurrence);
  if (!native) return;

  const { trigger, container } = native;
  const route = location.href;
  const hidden = container.hasAttribute('data-gce-hidden');
  const pending = new AbortController();
  const input = new AbortController();
  for (const type of ['pointerdown', 'keydown']) {
    window.addEventListener(type, event => {
      if (event.isTrusted) pending.abort();
    }, { capture: true, signal: input.signal });
  }
  openingOverflow = true;
  const handoff = String(++handoffSequence);
  root.dataset.gceOpeningDetails = handoff;
  let handedOff = false;
  container.setAttribute('data-gce-opening', '');
  container.style.setProperty('--gce-opening-top', button.style.top);
  container.removeAttribute('data-gce-hidden');
  try {
    activateCalendarChip(trigger);
    const event = await waitForOverviewEvent(occurrence[0], pending.signal);
    if (event?.isConnected && !pending.signal.aborted && location.href === route) {
      const overview = event.closest(overviewSelector);
      activateCalendarChip(event.querySelector('.KF4T6b, [data-opens-details]') ?? event);
      if (overview) {
        handedOff = true;
        closeOverviewAfterDetails(overview, route, handoff);
      }
    }
  } finally {
    input.abort();
    container.toggleAttribute('data-gce-hidden', hidden);
    container.removeAttribute('data-gce-opening');
    container.style.removeProperty('--gce-opening-top');
    if (!handedOff) releaseDetailHandoff(handoff);
    openingOverflow = false;
    scheduleOverlayPosition();
  }
}

function detailSwitchTarget(event, detail) {
  const target = event.target;
  if (!overflowMonth || !target?.closest || target.closest('[role="dialog"], [role="menu"], [role="listbox"]')) return null;

  const { clientX: x, clientY: y } = event;
  const containsPoint = ({ left, top, right, bottom }) => x >= left && x < right && y >= top && y < bottom;
  if (!containsPoint(overflowMonth.getBoundingClientRect()) || containsPoint(detail.getBoundingClientRect())) return null;

  // The calendar background is inert during a modal, so its buttons cannot be click targets yet.
  for (const layer of overflowLayers.values()) {
    const button = [...layer.querySelectorAll('.gce-overflow-event')].find(element =>
      element.checkVisibility({ visibilityProperty: true, opacityProperty: true })
      && containsPoint(element.getBoundingClientRect()));
    if (button) {
      const grid = overflowGrids.get(layer);
      const week = grid?.closest(weekSelector);
      return { button, grid, weekKey: week && weekDates(week).join(','), occurrence: button.dataset.gceOccurrence };
    }
  }

  // Google already switches between native appointments unless our hidden day overview is open.
  if (!root.hasAttribute('data-gce-opening-details')) return null;
  const selector = `${containerSelector}${eventSelector}`;
  const native = target.closest(selector) ?? [...overflowMonth.querySelectorAll(selector)].find(element => {
    const chip = element.querySelector('.KF4T6b, [data-opens-details]');
    return chip?.checkVisibility({ visibilityProperty: true, opacityProperty: true })
      && containsPoint(chip.getBoundingClientRect());
  });
  const grid = native?.closest(gridSelector);
  const layout = grid && readLayout(native, grid.querySelectorAll(`:scope > ${cellSelector}`).length);
  const week = grid?.closest(weekSelector);
  return layout ? { native, grid, weekKey: week && weekDates(week).join(','),
    occurrence: occurrenceKey({ ...layout, id: native.dataset.eventid }) } : null;
}

let detailPointerPosition;
let detailPointerTarget;
let detailHoverButton;
let detailPointerFrame;

function setDetailPointerTarget(target, button = null) {
  if (target !== detailPointerTarget) {
    detailPointerTarget?.removeAttribute('data-gce-switch-pointer');
    detailPointerTarget = target;
    detailPointerTarget?.setAttribute('data-gce-switch-pointer', '');
  }
  if (button !== detailHoverButton) {
    detailHoverButton?.removeAttribute('data-gce-switch-hover');
    detailHoverButton = button;
    detailHoverButton?.setAttribute('data-gce-switch-hover', '');
  }
}

function updateDetailPointer(detail) {
  if (!detailPointerPosition || !detail?.querySelector(detailCloseSelector)) return setDetailPointerTarget(null);
  const { clientX, clientY } = detailPointerPosition;
  const target = document.elementFromPoint(clientX, clientY);
  const request = detailSwitchTarget({ target, clientX, clientY }, detail);
  // Inert appointments have no native hover state while a detail dialog is open.
  setDetailPointerTarget(request ? target : null, request?.button);
}

function trackDetailPointer(event) {
  if (event.pointerType === 'touch') return;
  detailPointerPosition = { clientX: event.clientX, clientY: event.clientY };
  if (detailPointerFrame !== undefined) return;
  detailPointerFrame = requestAnimationFrame(() => {
    detailPointerFrame = undefined;
    updateDetailPointer(visibleDetails());
  });
}

function clearDetailPointer() {
  detailPointerPosition = undefined;
  setDetailPointerTarget(null);
}

function openSwitchedEvent(request) {
  const original = request.button ?? request.native;
  const key = request.weekKey;
  if (request.button) {
    const layer = overflowLayers.get(key || request.grid);
    const button = original.isConnected ? original : [...(layer?.querySelectorAll('.gce-overflow-event') ?? [])]
      .find(element => element.dataset.gceOccurrence === request.occurrence);
    if (button?.isConnected) void openOverflowEvent(button);
    return;
  }
  const currentWeek = key && [...overflowMonth.querySelectorAll(weekSelector)].find(candidate => weekDates(candidate).join(',') === key);
  const grid = currentWeek?.querySelector(gridSelector) ?? request.grid;
  const columns = grid.querySelectorAll(`:scope > ${cellSelector}`).length;
  const native = original.isConnected ? original : [...grid.querySelectorAll(`${containerSelector}${eventSelector}`)]
    .find(element => {
      const layout = readLayout(element, columns);
      return layout && occurrenceKey({ ...layout, id: element.dataset.eventid }) === request.occurrence;
    });
  if (native?.isConnected) activateCalendarChip(native.querySelector('.KF4T6b, [data-opens-details]') ?? native);
}

function switchOpenDetails(event) {
  if (!event.isTrusted || event.button !== 0 || !event.detail || event.ctrlKey || event.metaKey
      || event.altKey || event.shiftKey) return;
  const detail = visibleDetails();
  const close = detail?.querySelector(detailCloseSelector);
  const request = close && detailSwitchTarget(event, detail);
  if (!request) return;

  event.preventDefault();
  event.stopImmediatePropagation();
  const route = location.href;
  const deadline = performance.now() + 1200;
  const pending = new AbortController();
  for (const type of ['pointerdown', 'keydown']) {
    window.addEventListener(type, input => {
      if (input.isTrusted) pending.abort();
    }, { capture: true, signal: pending.signal });
  }
  const showNext = () => {
    if (pending.signal.aborted || location.href !== route || performance.now() > deadline) {
      pending.abort();
      return;
    }
    if (visibleDetails() || visibleOverview() || root.hasAttribute('data-gce-opening-details') || openingOverflow) {
      requestAnimationFrame(showNext);
      return;
    }
    pending.abort();
    openSwitchedEvent(request);
  };
  close.click();
  requestAnimationFrame(showNext);
}

function addOverflowEvent(week, entry, columns, gradient, previousLinks) {
  const key = occurrenceKey(entry);
  let link = previousLinks.get(key);
  if (link) previousLinks.delete(key);
  else {
    link = document.createElement('button');
    link.type = 'button';
    link.className = 'gce-overflow-event';
    link.dataset.gceOccurrence = key;
    link.appendChild(document.createElement('span'));
    link.addEventListener('click', event => {
      event.stopPropagation();
      void openOverflowEvent(link);
    });
    overflowLayer(week).appendChild(link);
  }
  link.style.left = `${entry.column * 100 / columns}%`;
  link.style.width = `${entry.span * 100 / columns}%`;
  link.style.top = `${entry.row}em`;
  link.style.setProperty('--gce-gradient', gradient ?? '');
  link.style.setProperty('--gce-opacity', entry.opacity && entry.opacity !== '1' ? entry.opacity : '');
  const text = [entry.time, entry.title].filter(Boolean).join(' ');
  if (link.firstElementChild.textContent !== text) link.firstElementChild.textContent = text;
}

function renderWeek(visible, full, previousLinks = new Map()) {
  for (const copy of visible.continuations ?? []) copy.element.setAttribute('data-gce-hidden', '');
  const expanded = completeWeek(visible, full);
  const fullByOccurrence = new Map(expanded ? full.events.map(event => [occurrenceKey(event), event]) : []);
  const original = visible.events.map(native => {
    const key = occurrenceKey(native);
    const order = fullByOccurrence.get(key)?.order ?? native.order;
    fullByOccurrence.delete(key);
    return { ...native, order, native };
  });
  const extra = [...fullByOccurrence.values()];
  if (extra.some(event => !event.title)) return renderWeek(visible, null, previousLinks);
  original.push(...extra);

  const groups = groupEvents(original.sort((a, b) => a.order - b.order || a.column - b.column));
  const representatives = groups.map(group => ({
    ...group[0],
    representative: group.find(member => member.native) ?? group[0],
    group,
  }));
  if (representatives.some(entry => !entry.representative.native && !visible.more.some(more =>
    more.column >= entry.column && more.column < entry.column + entry.span))) {
    return renderWeek(visible, null, previousLinks);
  }
  const entries = [...representatives, ...(expanded ? [] : visible.more)]
    .sort((a, b) => a.order - b.order || a.column - b.column);
  const rows = packRows(entries, visible.columns);

  for (const entry of rows) {
    if (!entry.group) {
      setRow(entry.element, entry.row);
      continue;
    }
    const representative = entry.representative;
    for (const event of entry.group) {
      if (event !== representative && event.native) event.native.element.setAttribute('data-gce-hidden', '');
    }
    if (representative.native) {
      setRow(representative.native.element, entry.row);
      decorateEvent(representative.native, entry.group);
    } else {
      addOverflowEvent(visible, entry, visible.columns, eventGradient(entry.group), previousLinks);
    }
  }
  if (!expanded || !visible.more.length) return false;
  for (const { element } of visible.more) element.setAttribute('data-gce-hidden', '');
  const rowCount = Math.max(...rows.map(entry => entry.row)) + 1;
  const gridStyle = getComputedStyle(visible.grid);
  const requiredHeight = Math.ceil(rowCount * parseFloat(gridStyle.fontSize));
  const extraHeight = requiredHeight - visible.grid.offsetHeight;
  // Leave the grid's measured height intact so Calendar keeps its native layout.
  if (extraHeight > 0) {
    visible.grid.setAttribute('data-gce-rows', '');
    visible.grid.style.setProperty('--gce-height', `${extraHeight}px`);
  }
  return true;
}

let reader;
let readContext;
let stopReader;
let readAt = 0;
let refreshTimer;
let refreshNeeded = false;
const refreshInterval = 180000;
const cachePrefix = 'gce-week-v1:';
const checkedSuffix = ':checked';
const cacheAge = 7 * 24 * 60 * 60 * 1000;
const cacheLimit = 48;
let overflowWeeks = new Map();
const renderedWeeks = new WeakMap();

function weekSignature(week) {
  return week && [week.key, week.columns, week.events.map(event => [
    event.id, event.key, event.order, event.title, event.time, event.color, event.opacity,
  ]), week.more.map(more => [more.column, more.order, more.count])];
}

function renderChangedWeek(visible, full) {
  const signature = JSON.stringify([weekSignature(visible), weekSignature(full)]);
  const elements = visible.events.flatMap(({ element }) => [
    element, element.querySelector('.KF4T6b'), element.querySelector('.ZWOtn'),
  ]).concat([...(visible.continuations ?? []), ...visible.more].map(entry => entry.element));
  const previous = renderedWeeks.get(visible.grid);
  const key = visible.key ?? visible.grid;
  const layer = overflowLayers.has(key) ? overflowLayer(visible) : null;
  if (previous?.signature === signature
      && elements.length === previous.elements.length
      && elements.every((element, index) => element === previous.elements[index])
      && previous.links.every(link => layer?.contains(link))) return previous.expanded;

  const previousLinks = new Map([...(layer?.querySelectorAll('.gce-overflow-event') ?? [])]
    .map(link => [link.dataset.gceOccurrence, link]));
  clearDecorations(visible.week);
  const expanded = renderWeek(visible, full, previousLinks);
  for (const link of previousLinks.values()) removeOverflowNode(link);
  const currentLayer = overflowLayers.get(key);
  if (currentLayer && !currentLayer.childElementCount) {
    removeOverflowNode(currentLayer);
    overflowLayers.delete(key);
  }
  const links = [...(overflowLayers.get(key)?.querySelectorAll('.gce-overflow-event') ?? [])];
  renderedWeeks.set(visible.grid, { signature, elements, links, expanded });
  return expanded;
}

function calendarSelection(doc) {
  const toggles = [...(doc?.querySelectorAll(calendarToggleSelector) ?? [])];
  return toggles.length
    ? JSON.stringify(toggles.map(toggle => [toggle.getAttribute('aria-label'), toggle.checked]))
    : null;
}

function nativeSignature(week) {
  return JSON.stringify([
    week.events.map(event => [event.id, event.key]).sort(),
    week.more.map(more => [more.column, more.count]).sort(),
  ]);
}

function scheduleRefresh(delay = refreshInterval) {
  refreshTimer = setTimeout(() => {
    refreshNeeded = true;
    if (!document.hidden) scheduleMerge();
  }, delay);
}

async function loadWeekCache(selection, weeks) {
  const storage = globalThis.chrome?.storage?.local;
  if (!storage) return { records: {}, keys: new Map() };
  const account = location.pathname.match(/^\/calendar(?:\/u\/\d+)?/)?.[0];
  const digest = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(JSON.stringify([account, selection])));
  const scope = Array.from(new Uint8Array(digest), byte => byte.toString(16).padStart(2, '0')).join('');
  const keys = new Map(weeks.map(week => [week.key, cachePrefix + scope + ':' + week.key]));
  const requested = [...keys.values()].flatMap(key => [key, key + checkedSuffix]);
  return { storage, keys, records: await storage.get(requested) };
}

async function saveChangedWeeks(cache, visibleWeeks, capturedWeeks) {
  if (!cache.storage || !capturedWeeks.size) return;
  const updates = {};
  const checked = {};
  const now = Date.now();
  for (const visible of visibleWeeks) {
    const week = capturedWeeks.get(visible.key);
    if (!week) continue;
    const key = cache.keys.get(visible.key);
    const signature = nativeSignature(visible);
    const previous = cache.records[key];
    const changed = previous?.signature !== signature
      || JSON.stringify(previous?.week) !== JSON.stringify(week);
    if (changed) updates[key] = { signature, week };
    checked[key + checkedSuffix] = now;
  }
  const changedKeys = Object.keys(updates);
  if (changedKeys.length) {
    const records = await cache.storage.get(null);
    const expired = Object.keys(records)
      .filter(key => key.startsWith(cachePrefix) && !key.endsWith(checkedSuffix)
        && !Object.hasOwn(checked, key + checkedSuffix))
      .sort((a, b) => (records[b + checkedSuffix] ?? 0) - (records[a + checkedSuffix] ?? 0))
      .filter((key, index) => now - (records[key + checkedSuffix] ?? 0) >= cacheAge
        || index >= cacheLimit - Object.keys(checked).length)
      .flatMap(key => [key, key + checkedSuffix]);
    if (expired.length) await cache.storage.remove(expired);
  }
  await cache.storage.set({ ...updates, ...checked });
}

let readerGeneration = 0;
let readerRoute;
let readerSelection;
let cacheReadPending = false;

async function updateReader(month, selection, weeks) {
  const route = month && location.pathname.match(/^\/calendar(?:\/u\/\d+)?(?:\/r(?:\/month(?:\/|$)|\/?$)|\/?$)/)
    ? location.href : null;
  const crowdedWeeks = weeks.filter(week => week.key && week.more.length);
  const signatures = new Map(crowdedWeeks.map(week => [week.key, nativeSignature(week)]));
  const context = route && selection && crowdedWeeks.length ? JSON.stringify([
    route, selection, [...signatures],
  ]) : null;
  const sameContext = context === readContext;
  if (sameContext && (!context || !refreshNeeded)) return;
  refreshNeeded = false;
  readContext = context;
  const generation = ++readerGeneration;
  stopReader?.();
  clearTimeout(refreshTimer);
  if (route !== readerRoute || selection !== readerSelection) overflowWeeks = new Map();
  else {
    const visibleWeeks = new Map(crowdedWeeks.map(week => [week.key, week]));
    for (const [key, full] of overflowWeeks) {
      const visible = visibleWeeks.get(key);
      if (!visible || !completeWeek(visible, full)) overflowWeeks.delete(key);
    }
  }
  readerRoute = route;
  readerSelection = selection;
  cacheReadPending = !!context;
  if (!context) {
    overflowWeeks = new Map();
    return;
  }

  const cache = await loadWeekCache(selection, crowdedWeeks)
    .catch(() => ({ records: {}, keys: new Map() }));
  if (generation !== readerGeneration || location.href !== route) return;
  cacheReadPending = false;
  const now = Date.now();
  if (!sameContext) {
    const restored = new Map(overflowWeeks);
    const deadlines = [];
    for (const visible of crowdedWeeks) {
      const key = cache.keys.get(visible.key);
      const record = cache.records[key];
      const checkedAt = cache.records[key + checkedSuffix];
      if (!record || !checkedAt || now - checkedAt >= cacheAge) continue;
      const full = { ...record.week, events: removeContinuations(record.week.events).events };
      if (!completeWeek(visible, full)) continue;
      if (!restored.has(visible.key)) restored.set(visible.key, full);
      if (record.signature === signatures.get(visible.key)) deadlines.push(checkedAt + refreshInterval);
    }
    overflowWeeks = restored;
    scheduleMerge();
    if (deadlines.length === crowdedWeeks.length && Math.min(...deadlines) > now) {
      readAt = Math.min(...deadlines) - refreshInterval;
      scheduleRefresh(Math.min(...deadlines) - now);
      return;
    }
  }

  const frame = document.createElement('iframe');
  frame.id = 'gce-month-reader';
  frame.tabIndex = -1;
  frame.setAttribute('aria-hidden', 'true');
  frame.style.cssText = 'position:fixed;left:-10000px;top:0;width:1280px;height:5400px;opacity:0;pointer-events:none;border:0';
  let observer;
  let readTimer;
  const expiration = setTimeout(() => capture(true), 8000);
  stopReader = () => {
    clearTimeout(expiration);
    clearTimeout(readTimer);
    observer?.disconnect();
    frame.remove();
    reader = null;
    stopReader = null;
  };

  function capture(expired = false) {
    if (reader !== frame) return;
    const capturedWeeks = new Map();
    const source = frame.contentDocument;
    if (source && selection === calendarSelection(source) && selection === calendarSelection(document)) {
      const fullWeeks = new Map([...source.querySelectorAll(weekSelector)]
        .map(readWeek).filter(week => week?.key).map(week => [week.key, week]));
      const completed = crowdedWeeks.filter(visible => completeWeek(visible, fullWeeks.get(visible.key)));
      if (completed.length === crowdedWeeks.length || expired) {
        for (const visible of completed) {
          const full = fullWeeks.get(visible.key);
          const events = full.events.map(({ element, label, ...event }) => event);
          capturedWeeks.set(visible.key, { columns: full.columns, events, more: [] });
        }
      }
    }
    if (expired || capturedWeeks.size === crowdedWeeks.length) {
      for (const [key, week] of capturedWeeks) overflowWeeks.set(key, week);
      readAt = Date.now();
      stopReader();
      scheduleRefresh(capturedWeeks.size === crowdedWeeks.length ? refreshInterval : 30000);
      void saveChangedWeeks(cache, crowdedWeeks, capturedWeeks).catch(() => {});
      scheduleMerge();
    }
  }

  const queueCapture = () => {
    clearTimeout(readTimer);
    readTimer = setTimeout(capture, 100);
  };
  frame.addEventListener('load', () => {
    if (reader !== frame || !frame.contentDocument?.body) return;
    observer?.disconnect();
    observer = new MutationObserver(queueCapture);
    observer.observe(frame.contentDocument.body, {
      childList: true,
      subtree: true,
      characterData: true,
      attributeFilter: ['aria-label', 'data-eventid', 'checked'],
    });
    queueCapture();
  });
  reader = frame;
  frame.src = route;
  document.body.appendChild(frame);
}

function revealStartupGrid() {
  if (!startupGridPending) return;
  startupGridPending = false;
  clearTimeout(startupDeadline);
  root.removeAttribute('data-gce-starting');
}

function mergeCalendar() {
  updateTheme();
  const main = document.querySelector(mainSelector);
  const month = main?.querySelector(monthSelector);
  const overview = visibleOverview();
  const details = visibleDetails();
  setOverflowMonth(month);
  if (month && !openingOverflow && !overview && !details && !overflowRoot?.querySelector('.gce-overflow-event:focus')) {
    if (startupGridPending && !startupMonthSeen) {
      startupMonthSeen = true;
      startupReadyAt = performance.now() + 32;
      setTimeout(scheduleMerge, 32);
      clearTimeout(startupDeadline);
      startupDeadline = setTimeout(revealStartupGrid, 240);
    }
    const scroll = month.scrollTop;
    const weeks = [...month.querySelectorAll(weekSelector)].map(readWeek).filter(Boolean);
    void updateReader(month, calendarSelection(document), weeks);
    if (startupGridPending && (cacheReadPending || performance.now() < startupReadyAt
        || !weeks.some(week => week.events.length || week.more.length))) return;
    let expanded = false;
    for (const visible of weeks) {
      mergeWorkingLocations(visible.week);
      const full = overflowWeeks.get(visible.key);
      // Keep an untouched week in its native layout until the first cache/read decision completes.
      if (!full && visible.more.length && (cacheReadPending || reader) && !renderedWeeks.has(visible.grid)) continue;
      expanded = renderChangedWeek(visible, full) || expanded;
    }
    month.toggleAttribute('data-gce-expanded', expanded);
    if (expanded && month.scrollTop !== scroll) month.scrollTop = scroll;
    revealStartupGrid();
  }
  if (!month) void updateReader(null, null, []);
  if (overview && !openingOverflow && !details) mergeOverview(overview);
  syncOverlayPosition();
}

let timer;
function scheduleMerge() {
  clearTimeout(timer);
  timer = setTimeout(mergeCalendar, startupGridPending ? 0 : 80);
}

function keepWheelInExpandedMonth(event) {
  if (event.ctrlKey || event.metaKey || Math.abs(event.deltaY) <= Math.abs(event.deltaX)) return;
  const target = event.target;
  const month = target.closest?.('[data-gce-expanded]');
  if (!month || month.scrollHeight <= month.clientHeight || target.closest('[role="dialog"]')) return;

  event.stopImmediatePropagation();
}

function observeCalendar() {
  window.addEventListener('wheel', keepWheelInExpandedMonth, { capture: true, passive: true });
  window.addEventListener('click', switchOpenDetails, { capture: true });
  window.addEventListener('pointermove', trackDetailPointer, { capture: true, passive: true });
  window.addEventListener('pointerout', event => {
    if (!event.relatedTarget) clearDetailPointer();
  }, { capture: true, passive: true });
  window.addEventListener('blur', clearDetailPointer);
  new MutationObserver(records => {
    if (records.some(record => {
      if (record.type !== 'childList') return !record.target.closest?.('.gce-overflow-event');
      if (record.target.closest?.('.gce-overflow-event')) return false;
      return [...record.addedNodes].some(node =>
        !node.matches?.('.gce-overflow-event, .gce-overflow-layer, .gce-overflow-root, #gce-month-reader'))
        || [...record.removedNodes].some(node =>
          !node.matches?.('#gce-month-reader') && !removedOverflowNodes.has(node));
    })) {
      if (overflowRoot && !overflowRoot.isConnected && overflowMonth) {
        setOverflowMonth(document.querySelector(mainSelector)?.querySelector(monthSelector));
        syncOverlayPosition();
      } else scheduleOverlayPosition();
      scheduleMerge();
    }
  }).observe(document.body, {
    childList: true,
    subtree: true,
    characterData: true,
    attributeFilter: ['aria-label', 'data-eventid', 'data-text', 'checked'],
  });
  new MutationObserver(updateTheme).observe(root, { attributes: true,
    attributeFilter: ['class', 'style', 'data-theme', 'data-darkreader-mode'] });
  new MutationObserver(updateTheme).observe(document.body, { attributes: true,
    attributeFilter: ['class', 'style', 'data-theme'] });
  matchMedia('(prefers-color-scheme: dark)').addEventListener('change', updateTheme);
  window.addEventListener('resize', scheduleMerge);
  window.addEventListener('focus', () => {
    if (readContext && !reader && Date.now() - readAt >= refreshInterval) refreshNeeded = true;
    scheduleMerge();
  });
  document.addEventListener('change', event => {
    if (event.target.matches?.(calendarToggleSelector)) scheduleMerge();
  }, true);
  scheduleMerge();
}

function start() {
  root = document.documentElement;
  root.setAttribute('data-gce-starting', '');
  addStyles();
  // Leave Calendar usable if the page never renders a month grid.
  startupDeadline = setTimeout(revealStartupGrid, 5000);
  if (document.body) observeCalendar();
  else document.addEventListener('DOMContentLoaded', observeCalendar, { once: true });
}

if (document.documentElement) start();
else {
  const rootObserver = new MutationObserver(() => {
    if (!document.documentElement) return;
    rootObserver.disconnect();
    start();
  });
  rootObserver.observe(document, { childList: true });
}
