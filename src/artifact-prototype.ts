import type { Route } from './router.js';
import { h, icon } from './ui.js';

/** Throwaway interaction study: structural variants for a dual-mode collaborative artifact surface. */
type Variant = 'a' | 'b' | 'c' | 'd';
type SurfaceMode = 'page' | 'canvas';
type BranchState = 'pending' | 'accepted' | 'rejected';

type BlockFixture = {
  id: string;
  kind: 'text' | 'decision' | 'question' | 'task';
  title: string;
  body: string;
  x: number;
  y: number;
  w: number;
  h: number;
};

type ProtoState = {
  mode: SurfaceMode;
  modeExplicit: boolean;
  selected: string;
  branch: BranchState;
  reviewOpen: boolean;
  tool: 'select' | 'text' | 'connector' | 'agent';
  promoted: boolean;
  activity: string[];
};

const blocks: BlockFixture[] = [
  {
    id: 'block-intent',
    kind: 'text',
    title: 'Opening context',
    body: 'A workspace editing session owns one intent history. Selection stays local to a surface; accepted changes flow through document authority.',
    x: 28, y: 38, w: 225, h: 135,
  },
  {
    id: 'block-authority',
    kind: 'decision',
    title: 'Confirmed decision',
    body: 'One document authority. No hidden content mirrors. Review the exact revision before publishing.',
    x: 302, y: 42, w: 245, h: 130,
  },
  {
    id: 'block-agents',
    kind: 'question',
    title: 'Open question',
    body: 'How should two people and two agents share one artifact without hiding ownership, conflict, or review state?',
    x: 142, y: 210, w: 285, h: 140,
  },
  {
    id: 'block-next',
    kind: 'task',
    title: 'Next step',
    body: 'Run the collaboration regression suite against the chosen writer. Record evidence before considering the work complete.',
    x: 48, y: 445, w: 235, h: 140,
  },
];

const promotedBlock: BlockFixture = {
  id: 'block-promoted-note',
  kind: 'question',
  title: 'Promoted spatial note',
  body: 'Promoted into reading order.',
  x: 28, y: 348, w: 245, h: 82,
};

const initialActivity = [
  '09:42 · Reviewer agent prepared a branch proposal',
  '09:36 · Research agent acquired the mapping frame scope',
  '09:31 · Teammate edited the opening context card',
  '09:24 · You moved the decision card; page order unchanged',
];

let proto: ProtoState = {
  mode: 'page',
  modeExplicit: false,
  selected: 'block-authority',
  branch: 'pending',
  reviewOpen: false,
  tool: 'select',
  promoted: false,
  activity: initialActivity,
};

const variantNames: Record<Variant, string> = {
  a: 'Document-led',
  b: 'Canvas-led',
  c: 'Collaboration-led',
  d: 'Recommended flow',
};

const kindLabel: Record<BlockFixture['kind'], string> = {
  text: 'Text block',
  decision: 'Decision',
  question: 'Question',
  task: 'Task',
};

function artifactQuery(): URLSearchParams {
  const query = location.hash.includes('?') ? location.hash.slice(location.hash.indexOf('?') + 1) : '';
  return new URLSearchParams(query);
}

function currentVariant(): Variant {
  const value = artifactQuery().get('variant');
  return value === 'b' || value === 'c' || value === 'd' ? value : 'a';
}

export function artifactPrototypeActive(route: Route): boolean {
  return route.area === 'pages' && route.resource === 'source-rfc' && artifactQuery().get('prototype') === 'artifact';
}

function artifactPath(route: Route, variant: Variant): string {
  return `/pages/${encodeURIComponent(route.resource ?? 'source-rfc')}?prototype=artifact&variant=${variant}`;
}

function withArtifactParam(key: string, value: string): void {
  const hash = location.hash.replace(/^#/, '');
  const [path = '/', query = ''] = hash.split('?');
  const params = new URLSearchParams(query);
  params.set(key, value);
  location.hash = `${path}?${params}`;
}

function note(text: string): void {
  const time = new Date().toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' });
  proto.activity = [`${time} · ${text}`, ...proto.activity].slice(0, 7);
}

function presenceStack(compact = false): string {
  const people = [
    ['Y', 'You', 'editing decision', 'you'],
    ['M', 'Mia', 'opening context', 'human'],
    ['R', 'Research agent', 'frame lease', 'agent'],
    ['V', 'Reviewer agent', proto.branch === 'pending' ? 'proposal ready' : 'idle', 'agent-alt'],
  ] as const;
  return `<div class="presence-stack ${compact ? 'compact' : ''}" aria-label="Live collaborators">${people.map(([letter, name, action, tone]) => `<span class="presence-chip ${tone}" title="${h(name)} · ${h(action)}"><b>${letter}</b>${compact ? '' : `<span>${h(name)}<small>${h(action)}</small></span>`}</span>`).join('')}</div>`;
}


function surfaceMode(): SurfaceMode {
  return proto.modeExplicit ? proto.mode : currentVariant() === 'b' ? 'canvas' : 'page';
}

function modeToggle(): string {
  return `<div class="surface-toggle" role="group" aria-label="Artifact surface">
    <button type="button" data-artifact-action="mode:page" aria-pressed="${surfaceMode() === 'page'}">${icon('outputs', 15)}<span>Page</span></button>
    <button type="button" data-artifact-action="mode:canvas" aria-pressed="${surfaceMode() === 'canvas'}">${icon('overview', 15)}<span>Spatial</span></button>
  </div>`;
}

function statusPills(): string {
  return `<div class="artifact-status-pills">
    <span>${icon('check', 13)} synced frontier 8f42</span>
    <span>${icon('clock', 13)} one write per gesture</span>
    <span>${icon('lock', 13)} review required</span>
  </div>`;
}

function allBlocks(): BlockFixture[] {
  if (!proto.promoted) return blocks;
  return [...blocks.slice(0, 3), promotedBlock, ...blocks.slice(3)];
}

function pageBlocks(): string {
  return `<article class="artifact-page-paper" aria-label="Page representation">
    <div class="paper-meta">Same page authority · reading order preserved</div>
    ${allBlocks().map((block, index) => `<section class="linear-block ${proto.selected === block.id ? 'selected' : ''}" data-artifact-action="select:${block.id}" tabindex="0" aria-label="${h(block.title)}">
      <div class="block-gutter"><span>${index + 1}</span>${block.id === 'block-intent' ? '<i class="caret-inline human" title="Mia is editing here"></i>' : ''}</div>
      <div class="linear-block-copy">
        <strong>${h(block.title)}</strong>
        <p>${h(block.body)}</p>
        ${block.kind === 'decision' ? '<small class="confirmed-line">Confirmed · applies to every surface</small>' : ''}
      </div>
      ${proto.selected === block.id ? '<span class="selection-edge">Selected</span>' : ''}
    </section>`).join('')}
    <section class="spatial-only-strip">
      <div><strong>Spatial-only material</strong><p>${proto.promoted ? '1 sticky note and 1 connector exist only in the spatial facet.' : '2 sticky notes and 1 connector exist only in the spatial facet.'} They are never silently dropped when reading as a page.</p></div>
      <div class="spatial-strip-actions">${proto.promoted ? '' : '<button type="button" data-artifact-action="promote-note">Promote note explicitly</button>'}<button type="button" data-artifact-action="mode:canvas">Inspect in spatial view</button></div>
    </section>
  </article>`;
}

function connectorSvg(): string {
  return `<svg class="canvas-connectors" viewBox="0 0 900 560" aria-hidden="true">
    <path d="M253 104 C274 104 282 106 302 107" />
    <path d="M285 350 C314 378 292 420 282 445" />
    <path class="agent-link" d="M458 350 C505 374 500 405 478 430" />
  </svg>`;
}

function cardElement(block: BlockFixture): string {
  const selected = proto.selected === block.id;
  const leased = block.id === 'block-agents';
  const human = block.id === 'block-intent';
  return `<button type="button" class="scene-card ${block.kind} ${selected ? 'selected' : ''} ${leased ? 'agent-leased' : ''} ${human ? 'human-active' : ''}" style="left:${block.x}px;top:${block.y}px;width:${block.w}px;min-height:${block.h}px" data-artifact-action="select:${block.id}" aria-pressed="${selected}">
    <span class="scene-card-kind">${kindLabel[block.kind]}</span>
    <strong>${h(block.title)}</strong>
    <span class="scene-card-body">${h(block.body)}</span>
    ${human ? '<span class="presence-tag human">Mia editing</span>' : ''}
    ${leased ? '<span class="presence-tag agent">Research agent scope</span>' : ''}
  </button>`;
}

function branchCards(): string {
  if (proto.branch === 'rejected') return '';
  const accepted = proto.branch === 'accepted';
  return `<div class="branch-cluster ${accepted ? 'accepted' : 'pending'}" style="left:${315}px;top:${390}px;width:${238}px;height:${190}px">
    <div class="branch-frame-title">${accepted ? 'Accepted branch work' : 'Reviewer branch proposal'}<span>${accepted ? 'merged as one intent' : 'not in canonical scene'}</span></div>
    <div class="ghost-card one"><strong>Risk map</strong><span>Lease overlap stays visible before writes land.</span></div>
    <div class="ghost-card two"><strong>Review note</strong><span>Human edits continue underneath the branch.</span></div>
  </div>`;
}

function spatialOnly(): string {
  return `${proto.promoted ? '' : '<div class="sticky-note" style="left:28px;top:348px">Spatial-only note<span>not part of reading order</span></div>'}
  <div class="sticky-note alt" style="left:${440}px;top:${204}px">Open question<span>promote explicitly if needed</span></div>`;
}

function canvasScene(compact = false, zoom = compact ? 0.68 : 1): string {
  return `<div class="artifact-canvas ${compact ? 'compact' : ''}" aria-label="Spatial representation" tabindex="0">
    <div class="canvas-grid"></div>
    <div class="canvas-world" style="--scene-zoom:${zoom}">
    ${connectorSvg()}
    ${allBlocks().map(block => cardElement(block)).join('')}
    ${spatialOnly()}
    ${branchCards()}
    <div class="remote-cursor human" style="left:92px;top:186px"><span></span>Mia</div>
    <div class="remote-cursor agent" style="left:452px;top:372px"><span></span>Research agent</div>
    <div class="canvas-frame-lease">Scope lease · mapping frame<small>human edits still merge</small></div>
    </div>
  </div>`;
}

function selectedBlock(): BlockFixture {
  return allBlocks().find(block => block.id === proto.selected) ?? blocks[1]!;
}

function branchReviewPanel(): string {
  if (!proto.reviewOpen) {
    return `<div class="branch-summary ${proto.branch}"><div><strong>Branch proposal</strong><p>${proto.branch === 'pending' ? 'Two scene additions are waiting outside canonical content.' : proto.branch === 'accepted' ? 'Accepted as one reviewable intent.' : 'Rejected. No mass or history entered the page.'}</p></div><button type="button" data-artifact-action="branch-review">Inspect branch</button></div>`;
  }
  return `<section class="branch-review-panel">
    <div class="review-title"><strong>Branch review</strong><span>base frontier 8f42 · no automatic mirror</span></div>
    <div class="review-diff">
      <div><b>+ Risk map</b><span>new frame inside leased scope</span></div>
      <div><b>+ Review note</b><span>new spatial-only note</span></div>
      <div><b>~ No block rewrite</b><span>page flow stays untouched</span></div>
    </div>
    <p>Accepting applies the selected operations as one intent. Rejecting discards the branch without touching page history.</p>
    <div class="review-actions"><button type="button" class="accept" data-artifact-action="accept-branch">Accept selected work</button><button type="button" data-artifact-action="reject-branch">Reject branch</button></div>
  </section>`;
}

function inspectorPanel(): string {
  const block = selectedBlock();
  return `<aside class="artifact-inspector">
    <section><div class="panel-heading">Selection</div><h3>${h(block.title)}</h3><p>${h(block.body)}</p><dl><div><dt>Identity</dt><dd>${h(block.id)}</dd></div><div><dt>Authority</dt><dd>page flow + spatial placement</dd></div><div><dt>Undo unit</dt><dd>one user gesture</dd></div></dl></section>
    <section><div class="panel-heading">Live work</div><div class="lease-list">
      <div><span class="lease-dot human"></span><strong>Mia</strong><small>editing opening context · no lock</small></div>
      <div><span class="lease-dot agent"></span><strong>Research agent</strong><small>holds mapping-frame scope for 04:32</small></div>
      <div><span class="lease-dot agent-alt"></span><strong>Reviewer agent</strong><small>branch prepared · waiting for you</small></div>
    </div></section>
    ${branchReviewPanel()}
    <section><div class="panel-heading">Later expansion</div><p class="quiet-copy">Presentation and data artifacts reserve the same shell, commands, presence, and review seams. They are not designed in this pass.</p></section>
  </aside>`;
}

function activityList(limit = 5): string {
  return `<ol class="artifact-activity">${proto.activity.slice(0, limit).map(item => `<li>${h(item)}</li>`).join('')}</ol>`;
}

function variantA(): string {
  return `<div class="artifact-proto variant-a">
    <div class="artifact-topline"><div><span class="artifact-kind">Shared editing artifact</span><h2>Shared editing · design RFC</h2></div>${modeToggle()}${presenceStack()}</div>
    ${statusPills()}
    <div class="artifact-layout-a">
      <div class="artifact-main-surface">${surfaceMode() === 'page' ? pageBlocks() : canvasScene()}</div>
      ${inspectorPanel()}
    </div>
  </div>`;
}

function pageRailBlocks(): string {
  return allBlocks().map((block, index) => `<button type="button" class="rail-block ${proto.selected === block.id ? 'selected' : ''}" data-artifact-action="select:${block.id}"><span>${index + 1}</span><strong>${h(block.title)}</strong><small>${h(kindLabel[block.kind])}</small></button>`).join('');
}

function variantB(): string {
  return `<div class="artifact-proto variant-b">
    <aside class="artifact-page-rail"><div class="rail-title">Linear page</div>${pageRailBlocks()}<button type="button" class="rail-mode" data-artifact-action="mode:page">${icon('outputs', 15)} Open reading panel</button></aside>
    <div class="studio-canvas-wrap">
      <div class="studio-topbar"><div><span class="artifact-kind">Spatial-first artifact</span><h2>Shared editing · design RFC</h2></div>${presenceStack(true)}</div>
      <div class="floating-toolbox" aria-label="Canvas tools">${([
        ['select', 'circle', 'Select and move'],
        ['text', 'outputs', 'Text card'],
        ['connector', 'link', 'Connector'],
        ['agent', 'spark', 'Agent scope'],
      ] as const).map(([tool, iconName, label]) => `<button type="button" data-artifact-action="tool:${tool}" aria-label="${label}" aria-pressed="${proto.tool === tool}">${icon(iconName, 15)}</button>`).join('')}</div>
      ${canvasScene(true)}
      <div class="studio-bottombar"><button type="button" data-artifact-action="mode:canvas" aria-pressed="${surfaceMode() === 'canvas'}">Spatial home</button><button type="button" data-artifact-action="mode:page" aria-pressed="${surfaceMode() === 'page'}">Reading panel</button><span>80%</span></div>
    </div>
    <aside class="studio-side-panel ${surfaceMode() === 'page' ? 'open' : ''}">
      <div class="panel-heading">Reading projection</div>
      ${surfaceMode() === 'page' ? pageBlocks() : `<div class="side-collapsed-copy"><h3>Page stays available</h3><p>The reading projection is a panel here, not the owner of the artifact. Open it when you need sequence and long-form editing.</p>${modeToggle()}</div>`}
      <div class="studio-agent-strip"><strong>Reviewer branch</strong><span>${proto.branch === 'pending' ? 'waiting for review' : proto.branch}</span><button type="button" data-artifact-action="branch-review">Review</button></div>
      ${proto.reviewOpen ? branchReviewPanel() : ''}
    </aside>
  </div>`;
}

function leaseMatrix(): string {
  return `<section class="control-card lease-matrix"><div class="panel-heading">Scopes and ownership</div>
    <div class="matrix-row head"><span>Actor</span><span>Scope</span><span>State</span><span>Writes</span></div>
    ${[
      ['You', 'decision card', 'active', 'direct'],
      ['Mia', 'opening context', 'editing', 'direct'],
      ['Research agent', 'mapping frame', 'leased 04:32', 'bounded'],
      ['Reviewer agent', 'branch page', 'proposal', 'none yet'],
    ].map(row => `<div class="matrix-row"><span>${h(row[0])}</span><span>${h(row[1])}</span><span>${h(row[2])}</span><span>${h(row[3])}</span></div>`).join('')}
  </section>`;
}

function variantC(): string {
  return `<div class="artifact-proto variant-c">
    <div class="control-header"><div><span class="artifact-kind">Collaboration control surface</span><h2>Shared editing · design RFC</h2></div>${modeToggle()}${presenceStack(true)}</div>
    <div class="control-grid">
      <div class="control-surface">${surfaceMode() === 'page' ? pageBlocks() : canvasScene(true, 0.8)}</div>
      <div class="control-middle">${leaseMatrix()}<section class="control-card"><div class="panel-heading">Review queue</div>${branchReviewPanel()}</section></div>
      <aside class="control-activity"><section class="control-card"><div class="panel-heading">Artifact timeline</div>${activityList(7)}</section><section class="control-card decision-rule"><strong>Authority rule</strong><p>Presence, camera, selection, and agent highlights never enter canonical content. Branch acceptance is the only bulk write.</p></section></aside>
    </div>
  </div>`;
}

function recommendedScopes(): string {
  return `<section><div class="panel-heading">Live scopes</div><div class="lease-list compact-scopes">
    <div><span class="lease-dot human"></span><strong>Mia</strong><small>direct edit · opening context</small></div>
    <div><span class="lease-dot agent"></span><strong>Research agent</strong><small>bounded write · mapping frame · 04:32</small></div>
    <div><span class="lease-dot agent-alt"></span><strong>Reviewer agent</strong><small>proposal only · no canonical write</small></div>
  </div></section>`;
}

function recommendedDock(): string {
  const block = selectedBlock();
  return `<aside class="artifact-inspector recommended-dock">
    <section><div class="panel-heading">Selection</div><h3>${h(block.title)}</h3><p>${h(block.body)}</p><dl><div><dt>Surface state</dt><dd>${surfaceMode() === 'page' ? 'reading projection' : 'spatial projection'}</dd></div><div><dt>Authority</dt><dd>same document</dd></div><div><dt>Undo unit</dt><dd>one user gesture</dd></div></dl></section>
    <section class="surface-contract"><div class="panel-heading">Surface contract</div><strong>No conversion boundary</strong><p>Page and spatial views edit the same semantic blocks. Only spatial-only material requires explicit promotion into reading order.</p></section>
    ${recommendedScopes()}
    ${branchReviewPanel()}
    <section><div class="panel-heading">Artifact timeline</div>${activityList(4)}</section>
    <section><div class="panel-heading">Later expansion</div><p class="quiet-copy">Presentation and data artifacts inherit this shell and governance model later; they stay out of scope here.</p></section>
  </aside>`;
}

function recommendedCanvasTools(): string {
  return `<div class="floating-toolbox recommended-tools" aria-label="Canvas tools">${([
    ['select', 'circle', 'Select and move'],
    ['text', 'outputs', 'Text card'],
    ['connector', 'link', 'Connector'],
    ['agent', 'spark', 'Agent scope'],
  ] as const).map(([tool, iconName, label]) => `<button type="button" data-artifact-action="tool:${tool}" aria-label="${label}" aria-pressed="${proto.tool === tool}">${icon(iconName, 15)}</button>`).join('')}</div>`;
}

function readingProjectionRail(): string {
  return `<aside class="artifact-page-rail recommended-rail"><div class="rail-title">Reading order<span>projection only</span></div>${pageRailBlocks()}<button type="button" class="rail-mode" data-artifact-action="mode:page">${icon('outputs', 15)} Open page surface</button></aside>`;
}

function variantD(): string {
  const canvas = surfaceMode() === 'canvas';
  return `<div class="artifact-proto variant-d">
    <div class="artifact-topline recommended-topline"><div><span class="artifact-kind">Recommended artifact flow</span><h2>Shared editing · design RFC</h2><p>One document, two projections, visible multi-actor authority.</p></div>${modeToggle()}${presenceStack(true)}</div>
    <div class="recommended-shell ${canvas ? 'canvas-mode' : 'page-mode'}">
      ${canvas ? readingProjectionRail() : ''}
      <div class="recommended-surface">${canvas ? `${recommendedCanvasTools()}${canvasScene(true, 0.82)}` : pageBlocks()}</div>
      ${recommendedDock()}
    </div>
  </div>`;
}

function switcher(route: Route): string {
  const variant = currentVariant();
  const order: Variant[] = ['a', 'b', 'c', 'd'];
  const index = order.indexOf(variant);
  const prev = order[(index + order.length - 1) % order.length]!;
  const next = order[(index + 1) % order.length]!;
  return `<nav class="prototype-variant-bar" aria-label="Prototype variants">
    <a href="#${h(artifactPath(route, prev))}" aria-label="Previous variant">${icon('back', 15)}</a>
    <div><strong>${variant.toUpperCase()} · ${h(variantNames[variant])}</strong><span>Use arrow keys or choose a structural direction</span></div>
    <a href="#${h(artifactPath(route, next))}" aria-label="Next variant">${icon('arrow', 15)}</a>
    <div class="variant-links">${order.map(item => `<a class="${item === variant ? 'current' : ''}" href="#${h(artifactPath(route, item))}">${item.toUpperCase()}</a>`).join('')}</div>
  </nav>`;
}

export function artifactPrototypeView(route: Route): string {
  if (!artifactPrototypeActive(route)) return '';
  const variant = currentVariant();
  const body = variant === 'a' ? variantA() : variant === 'b' ? variantB() : variant === 'c' ? variantC() : variantD();
  return `${body}${switcher(route)}`;
}

export function handleArtifactClick(element: Element): boolean {
  const target = element.closest<HTMLElement>('[data-artifact-action]');
  if (!target) return false;
  const [action, value = ''] = (target.dataset.artifactAction ?? '').split(':');
  if (action === 'mode' && (value === 'page' || value === 'canvas')) {
    proto.mode = value;
    proto.modeExplicit = true;
    note(value === 'page' ? 'You opened the reading projection; no content conversion happened' : 'You opened the spatial projection; page order is unchanged');
  }
  if (action === 'select' && value) {
    proto.selected = value;
  }
  if (action === 'tool' && (value === 'select' || value === 'text' || value === 'connector' || value === 'agent')) {
    proto.tool = value;
    note(`You armed the ${value} tool; the gesture preview stays local until commit`);
  }
  if (action === 'promote-note' && !proto.promoted) {
    proto.promoted = true;
    proto.selected = promotedBlock.id;
    note('You promoted a spatial-only note into reading order without moving it');
  }
  if (action === 'branch-review') {
    proto.reviewOpen = !proto.reviewOpen;
  }
  if (action === 'accept-branch') {
    proto.branch = 'accepted';
    proto.reviewOpen = false;
    note('You accepted two branch operations as one reviewable intent');
  }
  if (action === 'reject-branch') {
    proto.branch = 'rejected';
    proto.reviewOpen = false;
    note('You rejected the branch; canonical page history stayed unchanged');
  }
  return true;
}

export function handleArtifactKeydown(event: KeyboardEvent, route: Route): boolean {
  if (!artifactPrototypeActive(route)) return false;
  const target = event.target;
  if (target instanceof HTMLInputElement || target instanceof HTMLTextAreaElement || target instanceof HTMLElement && target.isContentEditable) return false;
  if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return false;
  const order: Variant[] = ['a', 'b', 'c', 'd'];
  const current = currentVariant();
  const index = order.indexOf(current);
  const next = order[(index + (event.key === 'ArrowRight' ? 1 : order.length - 1)) % order.length]!;
  event.preventDefault();
  withArtifactParam('variant', next);
  return true;
}

export function resetArtifactPrototypeForTests(): void {
  proto = { mode: 'page', modeExplicit: false, selected: 'block-authority', branch: 'pending', reviewOpen: false, tool: 'select', promoted: false, activity: initialActivity };
}
