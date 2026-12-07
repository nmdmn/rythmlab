import { Transport } from "../audio/transport";
import { activeLayers, addLayer, barSteps, defaults, denominators, removeLayer, resetSequence, resize, subdivisions, updateLayer,
  validateProject, type Layer, type Project } from "../domain/model";
import { actualPattern, fitProjectBars, toggleCell } from "../domain/rhythm";
import { modes, noteNames, pitchLabel, pitches } from "../domain/scale";
import { drumParts, getDrumPart } from "../domain/drums";
import { downloadMidi } from "../midi/export";
import { downloadProject, importLimit, loadProject, parseProject, saveProject } from "./persistence";
import { gridCells, gridWindow } from "./timeline-grid";
import { cyclePosition, subdivisionLabel, wheelGeometry } from "./wheel";
import { meterPhase } from "../domain/meter";

const palette = ["#92efc7", "#e7b66c", "#b9a2ff", "#83c9ff", "#f495ab", "#d4e784"];
const color = (id: string): string => {
  let hash = 0;
  for (const c of id) hash = ((hash * 31 + c.charCodeAt(0)) >>> 0);
  return palette[hash % palette.length]!;
};
const element = <K extends keyof HTMLElementTagNameMap>(tag: K, className = "", text?: string): HTMLElementTagNameMap[K] => {
  const node = document.createElement(tag); node.className = className;
  if (text !== undefined) node.textContent = text;
  return node;
};
function svg<K extends keyof SVGElementTagNameMap>(tag: K, attrs: Record<string, string | number>): SVGElementTagNameMap[K] {
  const node = document.createElementNS("http://www.w3.org/2000/svg", tag);
  for (const [key, value] of Object.entries(attrs)) node.setAttribute(key, String(value));
  return node;
}
export function mountApp(root: HTMLElement): () => void {
  let loaded: ReturnType<typeof loadProject>;
  try { loaded = loadProject(localStorage); }
  catch { loaded = { project: defaults(), warning: "Local storage unavailable. Export JSON to keep your work." }; }
  let project = loaded.project;
  let selected = project.layers[0]?.id ?? "";
  let zoom = 1;
  let playhead: SVGLineElement | undefined, centerText: SVGTextElement | undefined;
  let center = 0, currentCell = 0, absoluteStep = 0;
  let gridStart = 0;
  let disposed = false;
  root.innerHTML = `
    <header class="masthead">
      <div><p class="eyebrow">POLYRHYTHMIC STUDIES / LOCAL INSTRUMENT</p><h1>Euclidean Rhythm Lab<span class="version">01</span></h1></div>
      <div class="local-badge"><span></span> LOCAL DATA · NO ACCOUNTS</div>
    </header>
    <section class="transport-panel" aria-label="Transport and global settings">
      <div class="transport-top"><div class="transport-buttons"><button id="play" class="primary" type="button" aria-pressed="false">▶ Play</button><button id="stop" type="button">■ Stop</button></div>
        <p id="transport-status" role="status">Stopped · step zero.</p><span class="meter-badge">4 / 4</span></div>
      <div id="global-controls" class="control-strip"></div>
      <details class="sound-options"><summary>Sound &amp; export settings</summary><div id="sound-controls" class="control-strip"></div></details>
    </section>
    <p id="notice" class="notice" role="status" aria-live="polite"></p>
    <div class="workspace">
      <section class="wheel-panel panel" aria-labelledby="wheel-title">
        <div class="panel-heading"><div><p class="eyebrow">01 / INDEPENDENT CYCLES</p><h2 id="wheel-title">One clock. Independent layers.</h2></div><p id="cycle-stats" class="stats"></p></div>
        <div class="wheel-tools"><label>Inspection zoom <input id="zoom" type="range" min="1" max="5" step="0.25" value="1" aria-label="Inspection zoom"></label><button id="overview-button" type="button" class="quiet">Full wheel</button></div>
        <div class="wheel-scroll" tabindex="0" aria-label="Scrollable wheel inspection"><div id="wheel"></div></div>
        <div class="wheel-foot"><p id="wheel-explanation"></p><div class="overview"><canvas id="overview" width="100" height="100" aria-label="Noninteractive full-wheel overview"></canvas><span>OVERVIEW</span></div></div>
        <div id="empty-wheel"></div>
      </section>
      <aside class="inspector panel" aria-label="Layers and selected layer">
        <div class="panel-heading"><div><p class="eyebrow">02 / LAYERS</p><h2>Voices &amp; patterns</h2></div><button id="add-layer" type="button">+ Add layer</button></div>
        <div id="layer-list" class="layer-list"></div><div id="layer-controls"></div>
      </aside>
    </div>
    <section class="panel grid-panel" aria-labelledby="grid-title">
      <div class="panel-heading"><div><p class="eyebrow">03 / SHARED TIMELINE</p><h2 id="grid-title">Aligned groove grid</h2><p id="grid-range" class="hint"></p></div><p class="hint">↻ = pattern restart · Every repeat edits the same pattern<br>Arrow keys navigate · Enter / Space toggles</p></div>
      <div id="grid" class="grid-scroll"></div>
    </section>
    <footer class="project-bar"><div><strong>Keep the experiment.</strong><span>Saved locally on edit. JSON carries the whole project.</span></div><div class="project-actions"><button id="save-json" type="button">Export JSON</button><label class="file-button">Import JSON<input id="import-json" type="file" accept=".json,application/json" aria-label="Import JSON"></label><button id="reset-sequence" type="button" class="danger">Reset sequence</button><button id="reset" type="button" class="quiet">Reset defaults</button></div></footer>
    <p class="disclaimer">Preview: tonal clicks in the selected scale. MIDI: separate melodic tracks and one shared Drums track using the selected parts. No instrument samples, background playback or network services.</p>
  `;
  const find = <T extends HTMLElement = HTMLElement>(selector: string): T => {
    const node = root.querySelector<T>(selector);
    if (!node) throw new Error(`Missing interface region ${selector}`);
    return node;
  };
  const notice = (message: string, error = false): void => {
    const node = find("#notice"); node.textContent = message;
    node.classList.toggle("error", error); node.hidden = !message;
  };
  const transport = new Transport({
    status: (state, message) => {
      find("#transport-status").textContent = message;
      find("#play").setAttribute("aria-pressed", String(state !== "stopped"));
      root.classList.toggle("is-playing", state === "playing");
    },
    step: (cell, step) => updatePlayhead(cell, step),
    position: (quarter) => updateGlobalPosition(quarter),
  });
  function safely(action: () => void): void {
    try { action(); } catch (error) { notice(error instanceof Error ? error.message : String(error), true); }
  }
  function change(next: Project): void {
    const validated = validateProject(next);
    const wasPlaying = transport.diagnostics.status !== "stopped";
    transport.stop();
    project = validated;
    if (!project.layers.some((l) => l.id === selected)) selected = project.layers[0]?.id ?? "";
    let warning = "";
    try { saveProject(localStorage, project); } catch { warning = "Local save failed. Export JSON to keep this project."; }
    render();
    notice([wasPlaying ? "Playback stopped and reset to step zero because settings changed." : "", warning].filter(Boolean).join(" "), !!warning);
  }
  function button(text: string, action: () => void, className = ""): HTMLButtonElement {
    const node = element("button", className, text); node.type = "button";
    node.addEventListener("click", () => safely(action)); return node;
  }
  function numberControl(label: string, value: number, min: number, max: number,
    action: (value: number) => void, step = 1, allowed?: readonly number[]): HTMLLabelElement {
    const wrapper = element("label", "control");
    wrapper.append(element("span", "", label));
    const input = element("input"); input.type = "number"; input.value = String(value); input.required = true;
    input.min = String(min); input.max = String(max); input.step = String(step);
    input.setAttribute("aria-label", label); input.dataset.key = label;
    input.addEventListener("change", () => {
      input.setCustomValidity(allowed && !allowed.includes(Number(input.value)) ? `Allowed values: ${allowed.join(", ")}.` : "");
      if (!input.reportValidity()) {
        input.value = String(value); input.setCustomValidity("");
        if (allowed) notice(`${label}: allowed values are ${allowed.join(", ")}. Project unchanged.`, true);
        return;
      }
      safely(() => action(Number(input.value)));
    });
    if (allowed) {
      input.addEventListener("keydown", (event) => {
        if (event.key !== "ArrowUp" && event.key !== "ArrowDown") return;
        event.preventDefault();
        const index = allowed.indexOf(Number(input.value));
        const next = allowed[Math.max(0, Math.min(allowed.length - 1, index + (event.key === "ArrowUp" ? 1 : -1)))]!;
        safely(() => action(next));
      });
    }
    wrapper.append(input); return wrapper;
  }
  function selectControl(label: string, value: string, values: readonly (readonly [string, string])[],
    action: (value: string) => void): HTMLLabelElement {
    const wrapper = element("label", "control"); wrapper.append(element("span", "", label));
    const select = element("select"); select.setAttribute("aria-label", label); select.dataset.key = label;
    for (const [key, text] of values) { const option = element("option", "", text); option.value = key; select.append(option); }
    select.value = value; select.addEventListener("change", () => safely(() => action(select.value)));
    wrapper.append(select); return wrapper;
  }
  function toggle(label: string, pressed: boolean, action: () => void): HTMLButtonElement {
    const node = button(label, action, `toggle${pressed ? " engaged" : ""}`);
    node.setAttribute("aria-pressed", String(pressed)); node.dataset.key = label; return node;
  }
  function globals(): void {
    find(".meter-badge").textContent = `${project.beatsPerBar} / ${project.denominator}`;
    find("#global-controls").replaceChildren(
      numberControl("BPM", project.bpm, 20, 300, (bpm) => change({ ...project, bpm })),
      selectControl("Subdivision", String(project.subdivision), subdivisions.map((d) => [String(d), subdivisionLabel(d)]),
        (d) => change({ ...project, subdivision: Number(d) as Project["subdivision"] })),
      numberControl("Time signature numerator", project.beatsPerBar, 1, 16, (beatsPerBar) => change({ ...project, beatsPerBar })),
      numberControl("Time signature denominator", project.denominator, 1, 16,
        (denominator) => change({ ...project, denominator: denominator as Project["denominator"] }), 1, denominators),
      selectControl("Preview key", String(project.root), noteNames.map((name, i) => [String(i), name]),
        (root) => change({ ...project, root: Number(root) })),
      selectControl("Preview mode", project.mode, Object.keys(modes).map((mode) => [mode, mode === "Ionian" ? "Ionian (major)" : mode]),
        (mode) => change({ ...project, mode: mode as Project["mode"] })),
      selectControl("Preview octave", String(project.octave), [3, 4, 5].map((n) => [String(n), String(n)]),
        (octave) => change({ ...project, octave: Number(octave) })),
    );
    const fit = fitProjectBars(project);
    const fitButton = button(fit === undefined ? "Fit cycles · exceeds 512 bars" : `Fit cycles · ${fit} bars`,
      () => { if (fit !== undefined) change({ ...project, bars: fit }); });
    fitButton.disabled = fit === undefined;
    find("#sound-controls").replaceChildren(
      numberControl("Master volume", project.volume, 0, 1, (volume) => change({ ...project, volume }), 0.05),
      numberControl("Click duration (ms)", project.duration, 10, 65, (duration) => change({ ...project, duration })),
      toggle("Metronome", project.metronome, () => change({ ...project, metronome: !project.metronome })),
      numberControl("Metronome volume", project.metronomeVolume, 0, 1, (metronomeVolume) => change({ ...project, metronomeVolume }), 0.05),
      numberControl("Export bars", project.bars, 1, 512, (bars) => change({ ...project, bars })),
      fitButton,
      button("↓ Export MIDI", () => { downloadMidi(project); notice("MIDI exported: separate active melodic tracks and one shared Drums track when drums are active."); }, "accent-button"),
    );
  }
  function layerControls(layer: Layer | undefined): void {
    const container = find("#layer-controls"); container.replaceChildren();
    if (!layer) { container.append(element("p", "empty-message", "No layers. Add a voice to begin.")); return; }
    const fieldset = element("fieldset", "layer-fields");
    fieldset.append(element("legend", "", `Edit · ${layer.name}`));
    const nameLabel = element("label", "control wide"); nameLabel.append(element("span", "", "Layer name"));
    const name = element("input"); name.value = layer.name; name.maxLength = 120;
    name.setAttribute("aria-label", "Layer name"); name.dataset.key = "Layer name";
    name.addEventListener("change", () => safely(() => change(updateLayer(project, layer.id, { name: name.value }))));
    nameLabel.append(name); fieldset.append(nameLabel);
    const update = (patch: Partial<Layer>) => change(updateLayer(project, layer.id, patch));
    fieldset.append(numberControl("Steps", layer.steps, 1, 64, (steps) => change(resize(project, steps, layer.id))));
    const kindControl = selectControl("Layer type", layer.kind, [["melodic", "Melodic · separate track"], ["drum", "Drum · shared Drums track"]],
      (kind) => update({ kind: kind as Layer["kind"] }));
    kindControl.classList.add("wide"); fieldset.append(kindControl);
    if (layer.kind === "drum") {
      const partControl = selectControl("Drum part", layer.drumPart,
        drumParts.map((part) => [part.id, `${part.name} · ${part.pitch} · MIDI ${part.note}`]),
        (id) => update({ drumPart: getDrumPart(id).id }));
      partControl.classList.add("wide"); fieldset.append(partControl);
      fieldset.append(element("p", "hint wide", "Drum map: C1 = MIDI 36. All drum layers export to one Drums track on channel 10. Chokes are articulation notes."));
    } else {
      fieldset.append(numberControl("MIDI note", layer.note, 0, 127, (note) => update({ note })),
        numberControl("MIDI channel", layer.channel, 1, 16, (channel) => update({ channel })));
    }
    for (const [label, key, min, max] of [
      ["Hits", "hits", 0, layer.steps], ["Rotation", "rotation", 0, layer.steps - 1],
      ["Velocity", "velocity", 1, 127], ["Accent every", "accent", 0, 64], ["Gate (%)", "gate", 1, 100],
    ] as const) fieldset.append(numberControl(label, layer[key], min, max, (value) => update({ [key]: value })));
    const assigned = pitches(project.root, project.octave, project.mode, project.layers.length)[project.layers.indexOf(layer)]!;
    const part = getDrumPart(layer.drumPart);
    const exportInfo = layer.kind === "drum"
      ? `Export: Drums · ${part.name} ${part.pitch} · MIDI ${part.note} · channel 10. Preview is a tonal click, not a drum sample.`
      : `Export note ${layer.note} is independent.`;
    const preview = element("p", "pitch-info wide", `Preview pitch ${pitchLabel(assigned)} · MIDI ${assigned} (C4=60). ${exportInfo}`);
    const counts = element("p", "hint wide", `Generated ${layer.hits} · actual ${actualPattern(layer).filter(Boolean).length} hits in ${layer.steps} local steps. Accent 0 = off; otherwise every A-th actual hit from the first.`);
    fieldset.append(preview, counts);
    const actions = element("div", "layer-actions wide");
    actions.append(toggle("Mute", layer.mute, () => update({ mute: !layer.mute })),
      toggle("Solo", layer.solo, () => update({ solo: !layer.solo })),
      button("Duplicate layer", () => { const next = addLayer(project, layer.id); selected = next.layers.at(-1)!.id; change(next); }),
      button("Reset overrides", () => update({ overrides: {} })),
      button("Remove layer", () => change(removeLayer(project, layer.id)), "danger"));
    container.append(fieldset, actions);
  }
  function layers(): void {
    const list = find("#layer-list"); list.replaceChildren();
    const active = new Set(activeLayers(project).map((l) => l.id));
    const assigned = pitches(project.root, project.octave, project.mode, project.layers.length);
    project.layers.forEach((layer, i) => {
      const state = layer.mute ? "muted" : active.has(layer.id) ? "active" : "not soloed";
      const node = button("", () => { selected = layer.id; render(); }, `layer-card${layer.id === selected ? " selected" : ""}`);
      node.dataset.key = `select-${layer.id}`; node.style.setProperty("--layer-color", color(layer.id));
      node.setAttribute("aria-label", `Select ${layer.name}`); node.setAttribute("aria-pressed", String(layer.id === selected));
      node.append(element("span", "swatch", String(i + 1)), element("strong", "", layer.name),
        element("span", "layer-summary", `${layer.steps} steps · ${layer.hits} → ${actualPattern(layer).filter(Boolean).length} hits · ${layer.kind === "drum" ? `Drum: ${getDrumPart(layer.drumPart).name}` : pitchLabel(assigned[i]!)} · ${state}`));
      list.append(node);
    });
    layerControls(project.layers.find((l) => l.id === selected));
    const add = find<HTMLButtonElement>("#add-layer"); add.disabled = project.layers.length >= 32;
  }
  function wheel(): void {
    const host = find("#wheel"); host.replaceChildren();
    const geometry = wheelGeometry(project), { globalRadius, radii, size } = geometry;
    center = geometry.center;
    const wheelSvg = svg("svg", { viewBox: `0 0 ${size} ${size}`, role: "group", "aria-label": "Shared circular sequencer" });
    wheelSvg.classList.add("shared-wheel");
    const active = new Set(activeLayers(project).map((l) => l.id));
    const global = svg("g", { class: "global-time-ring", role: "group",
      "aria-label": `Global bar ${project.beatsPerBar}/${project.denominator}: ${project.beatsPerBar} denominator-note beats, ${geometry.ticksPerBeat} timing ticks per beat (${subdivisionLabel(project.subdivision)} layer grid), ${geometry.steps} ticks`,
      "data-radius": globalRadius, "data-steps": geometry.steps });
    global.append(svg("circle", { cx: center, cy: center, r: globalRadius, class: "global-ring-guide" }));
    for (const { beat, label, path } of geometry.beats) {
      global.append(svg("path", { d: path, class: "global-beat-segment", "data-beat": beat }));
      const text = svg("text", { x: label.x, y: label.y + 4, class: "global-beat-label",
        "text-anchor": "middle", "data-beat": beat });
      text.textContent = String(beat + 1); global.append(text);
    }
    for (const tick of geometry.ticks) {
      const line = svg("line", { x1: tick.from.x, y1: tick.from.y, x2: tick.to.x, y2: tick.to.y,
        class: `spoke global-tick${tick.subdivision === 0 ? " beat" : ""}`,
        "data-spoke": tick.cell, "data-beat": tick.beat, "data-subdivision": tick.subdivision,
        "aria-label": tick.label });
      const title = svg("title", {}); title.textContent = tick.label; line.append(title);
      global.append(line);
    }
    playhead = svg("line", { x1: center, y1: center - globalRadius + 19,
      x2: center, y2: center - globalRadius - 19, class: "playhead global-playhead", "pointer-events": "none" });
    global.append(playhead); wheelSvg.append(global);
    project.layers.forEach((layer, index) => {
      const radius = radii[index]!, hits = actualPattern(layer);
      const ring = svg("g", { class: `layer-ring${active.has(layer.id) ? "" : " inactive"}${layer.id === selected ? " selected-ring" : ""}`, "data-layer": layer.id,
        role: "group", "aria-label": `${layer.name}: ${layer.steps}-step local cycle`, "data-radius": radius });
      ring.style.setProperty("--layer-color", color(layer.id));
      ring.append(svg("circle", { cx: center, cy: center, r: radius, class: "ring-guide" }));
      hits.forEach((hit, cell) => {
        const angle = 2 * Math.PI * cell / layer.steps - Math.PI / 2;
        const marker = svg("circle", { cx: center + radius * Math.cos(angle), cy: center + radius * Math.sin(angle),
          r: 7, class: `marker${hit ? " hit" : ""}${Object.hasOwn(layer.overrides, cell) ? " manual" : ""}`,
          role: "button", tabindex: -1, "aria-label": `${layer.name}, step ${cell + 1}, ${hit ? "hit" : "rest"}`,
          "aria-pressed": String(hit), "data-cell": cell, "data-layer": layer.id, "data-length": layer.steps });
        marker.addEventListener("click", () => safely(() => change(toggleCell(project, layer.id, cell))));
        ring.append(marker);
      });
      ring.append(svg("line", { x1: center, y1: center - radius + 12,
        x2: center, y2: center - radius - 12, class: "local-playhead",
        stroke: color(layer.id), "stroke-width": 3, "pointer-events": "none",
        "data-length": layer.steps }));
      wheelSvg.append(ring);
    });
    centerText = svg("text", { x: center, y: center + 3, "text-anchor": "middle", class: "center-step" });
    wheelSvg.append(centerText);
    const centerLabel = svg("text", { x: center, y: center + 24, "text-anchor": "middle", class: "center-label" });
    centerLabel.textContent = `${project.beatsPerBar}/${project.denominator} · ${subdivisionLabel(project.subdivision)}`; wheelSvg.append(centerLabel);
    const status = svg("text", { x: center, y: center - 23, "text-anchor": "middle", class: "global-position" });
    wheelSvg.append(status);
    find("#wheel-explanation").textContent = `Outer ring = ${project.beatsPerBar}/${project.denominator} bar · numbered arcs = 1/${project.denominator} beats · ${geometry.ticksPerBeat} timing ticks/beat. ` +
      (geometry.stepStride > 1 ? `Alignment grid: layer steps occur every ${geometry.stepStride} ticks; dashed ticks only mark time. ` : "Ticks follow the layer subdivision. ") +
      "Inner rings = independent layer cycles · filled = hit · hollow = rest · dashed marker = override. BPM counts quarter notes.";
    host.append(wheelSvg); host.style.width = `${zoom * 100}%`;
    find(".wheel-scroll").classList.toggle("inspecting", zoom > 1);
    find("#empty-wheel").replaceChildren(...(project.layers.length ? [] : [button("+ Add the first layer", () => change(addLayer(project)), "primary")]));
    const canvas = find<HTMLCanvasElement>("#overview"), context = canvas.getContext("2d");
    if (context) {
      context.clearRect(0, 0, 100, 100);
      context.lineWidth = 0.6;
      context.strokeStyle = "#b5d8c1";
      for (const { beat } of geometry.beats) {
        const gap = Math.min(0.025, 2 * Math.PI / project.beatsPerBar * 0.06);
        context.beginPath();
        context.arc(50, 50, globalRadius / center * 46,
          beat * 2 * Math.PI / project.beatsPerBar - Math.PI / 2 + gap,
          (beat + 1) * 2 * Math.PI / project.beatsPerBar - Math.PI / 2 - gap);
        context.stroke();
      }
      project.layers.forEach((layer, i) => {
        const radius = radii[i]! / center * 46;
        context.strokeStyle = color(layer.id);
        context.beginPath(); context.arc(50, 50, radius, 0, Math.PI * 2); context.stroke();
        actualPattern(layer).forEach((hit, cell) => {
          if (!hit) return;
          const angle = 2 * Math.PI * cell / layer.steps - Math.PI / 2;
          context.fillStyle = color(layer.id); context.beginPath();
          context.arc(50 + Math.cos(angle) * radius, 50 + Math.sin(angle) * radius, 1, 0, Math.PI * 2); context.fill();
        });
      });
    }
  }
  function grid(): void {
    const host = find("#grid");
    const focus = document.activeElement instanceof HTMLElement && host.contains(document.activeElement)
      ? document.activeElement.dataset.key : undefined;
    const window = gridWindow(project, absoluteStep), { columns } = window;
    gridStart = window.start;
    find("#grid-range").textContent = `Steps ${gridStart + 1}–${gridStart + columns} · ${columns / barSteps(project)} bar${columns === barSteps(project) ? "" : "s"} · Playback follows the timeline`;
    const table = element("table"); table.setAttribute("aria-label", "Shared timeline grid");
    table.dataset.start = String(gridStart); table.dataset.columns = String(columns);
    const head = element("thead"), headings = element("tr");
    headings.append(element("th", "row-name", "Layer / timeline step"));
    for (let column = 0; column < columns; column++) {
      const step = gridStart + column;
      const onBar = step * project.denominator % (project.beatsPerBar * 4 * project.subdivision) === 0;
      const onBeat = step * project.denominator % (4 * project.subdivision) === 0;
      const heading = element("th", onBar ? "bar-start" : onBeat ? "beat-start" : "", String(step + 1));
      heading.scope = "col"; heading.title = `Bar ${Math.floor(step / barSteps(project)) + 1}, step ${step % barSteps(project) + 1}`;
      headings.append(heading);
    }
    head.append(headings); table.append(head);
    const body = element("tbody"), active = new Set(activeLayers(project).map((l) => l.id));
    project.layers.forEach((layer, row) => {
      const tr = element("tr", `${active.has(layer.id) ? "" : "inactive"}${selected === layer.id ? " selected-row" : ""}`);
      tr.dataset.layer = layer.id; tr.style.setProperty("--layer-color", color(layer.id));
      const name = element("th", "row-name");
      name.scope = "row"; name.append(button(`${row + 1}. ${layer.name}`, () => { selected = layer.id; render(); }));
      tr.append(name);
      gridCells(layer, gridStart, columns).forEach(({ column, step, cell, hit, manual, cycleStart }) => {
        const td = element("td", cycleStart ? "cycle-start" : "");
        const node = button(hit ? "●" : "·", () => change(toggleCell(project, layer.id, cell)),
          `grid-cell${hit ? " hit" : ""}${manual ? " manual" : ""}`);
        const label = `${layer.name}, timeline step ${step + 1}, pattern step ${cell + 1}${cycleStart ? ", cycle start" : ""}, ${hit ? "hit" : "rest"}${manual ? ", manual override" : ""}`;
        node.setAttribute("aria-label", label); node.title = label;
        node.setAttribute("aria-pressed", String(hit)); node.dataset.cell = String(cell);
        node.dataset.column = String(column); node.dataset.step = String(step);
        node.dataset.key = `cell-${layer.id}-${column}`; node.dataset.row = String(row);
        node.tabIndex = row === 0 && column === 0 ? 0 : -1;
        if (cycleStart) {
          const flag = element("span", "cycle-flag", "↻"); flag.setAttribute("aria-hidden", "true");
          td.append(flag);
        }
        node.addEventListener("keydown", (event) => {
          let nextRow = row, nextColumn = column;
          if (event.key === "ArrowRight") nextColumn = (column + 1) % columns;
          else if (event.key === "ArrowLeft") nextColumn = (column + columns - 1) % columns;
          else if (event.key === "ArrowDown") nextRow = (row + 1) % project.layers.length;
          else if (event.key === "ArrowUp") nextRow = (row + project.layers.length - 1) % project.layers.length;
          else if (event.key === "Home") nextColumn = 0;
          else if (event.key === "End") nextColumn = columns - 1;
          else return;
          event.preventDefault();
          const target = table.querySelector<HTMLButtonElement>(`button[data-row="${nextRow}"][data-column="${nextColumn}"]`);
          if (target) { node.tabIndex = -1; target.tabIndex = 0; target.focus(); }
        });
        td.append(node); tr.append(td);
      });
      body.append(tr);
    });
    table.append(body); host.replaceChildren(table);
    if (focus) {
      const target = Array.from(host.querySelectorAll<HTMLButtonElement>("[data-key]")).find((node) => node.dataset.key === focus);
      if (target) {
        for (const cell of host.querySelectorAll<HTMLButtonElement>(".grid-cell")) cell.tabIndex = -1;
        target.tabIndex = 0; target.focus({ preventScroll: true });
      }
    }
  }
  function updatePlayhead(cell: number, step: number): void {
    currentCell = cell; absoluteStep = step;
    if (!playhead || !centerText) return;
    if (gridWindow(project, step).start !== gridStart) grid();
    find("#wheel").dataset.absoluteStep = String(step);
    for (const node of root.querySelectorAll(".is-current")) node.classList.remove("is-current");
    for (const node of root.querySelectorAll<SVGElement>(".marker[data-cell][data-length]"))
      if (Number(node.dataset.cell) === step % Number(node.dataset.length)) node.classList.add("is-current");
    for (const node of root.querySelectorAll(`.grid-cell[data-column="${step - gridStart}"]`)) node.classList.add("is-current");
    for (const pointer of root.querySelectorAll<SVGLineElement>(".local-playhead")) {
      const length = Number(pointer.dataset.length);
      const local = cyclePosition(step, length);
      pointer.setAttribute("transform", `rotate(${local.degrees} ${center} ${center})`);
      pointer.dataset.cell = String(local.cell);
    }
    updateGlobalPosition(step / project.subdivision);
  }
  function updateGlobalPosition(quarter: number): void {
    if (!playhead || !centerText) return;
    const phase = meterPhase(project, quarter);
    playhead.setAttribute("transform", `rotate(${phase.degrees} ${center} ${center})`);
    playhead.dataset.cell = String(phase.cell);
    find("#wheel").dataset.quarter = String(quarter);
    centerText.textContent = `${phase.cell + 1} / ${phase.barTicks}`;
    root.querySelector(".global-position")!.textContent = `BEAT ${phase.beat + 1} · ${phase.stepStride === 1 ? "SUB" : "TICK"} ${phase.cell % phase.ticksPerBeat + 1}/${phase.ticksPerBeat}`;
    for (const tick of root.querySelectorAll<SVGLineElement>(".global-tick")) {
      const cell = Number(tick.dataset.spoke);
      tick.classList.toggle("is-current", cell === phase.cell);
      tick.classList.toggle("alignment-tick", (phase.bar * phase.barTicks + cell) % phase.stepStride !== 0);
    }
    for (const beat of root.querySelectorAll<SVGElement>(".global-time-ring [data-beat]:not(.global-tick)"))
      beat.classList.toggle("active-beat", Number(beat.dataset.beat) === phase.beat);
  }
  function render(): void {
    const focus = document.activeElement instanceof HTMLElement ? document.activeElement.dataset.key : undefined;
    globals(); layers(); wheel(); grid(); updatePlayhead(currentCell, absoluteStep);
    const assigned = pitches(project.root, project.octave, project.mode, project.layers.length);
    const fit = fitProjectBars(project);
    find("#cycle-stats").textContent = `${project.beatsPerBar}/${project.denominator} · ${barSteps(project)} layer steps/bar · ${activeLayers(project).length}/${project.layers.length} active · ${fit === undefined ? "cycles exceed 512 bars" : `fits ${fit} bars`}${new Set(assigned).size < assigned.length ? " · preview pitches repeat" : ""}`;
    if (focus) {
      const target = Array.from(root.querySelectorAll<HTMLElement>("[data-key]")).find((node) => node.dataset.key === focus);
      if (target?.classList.contains("grid-cell")) {
        for (const cell of root.querySelectorAll<HTMLButtonElement>(".grid-cell")) cell.tabIndex = -1;
        target.tabIndex = 0;
      }
      target?.focus({ preventScroll: true });
    }
  }
  find("#play").addEventListener("click", () => { notice(""); void transport.start(project); });
  find("#stop").addEventListener("click", () => transport.stop());
  find("#add-layer").addEventListener("click", () => safely(() => {
    const next = addLayer(project); selected = next.layers.at(-1)!.id; change(next);
  }));
  find<HTMLInputElement>("#zoom").addEventListener("input", (event) => {
    zoom = Number((event.target as HTMLInputElement).value); find("#wheel").style.width = `${zoom * 100}%`;
    find(".wheel-scroll").classList.toggle("inspecting", zoom > 1);
  });
  find("#overview-button").addEventListener("click", () => {
    zoom = 1; find<HTMLInputElement>("#zoom").value = "1"; find("#wheel").style.width = "100%";
    find(".wheel-scroll").classList.remove("inspecting");
    find(".wheel-scroll").scrollTo({ left: 0, top: 0 });
  });
  find("#save-json").addEventListener("click", () => safely(() => downloadProject(project)));
  find<HTMLInputElement>("#import-json").addEventListener("change", (event) => {
    const input = event.target as HTMLInputElement, file = input.files?.[0];
    if (!file) return;
    if (file.size > importLimit) { notice("Project exceeds the 1 MiB import limit.", true); input.value = ""; return; }
    void file.text().then((text) => {
      if (disposed) return;
      safely(() => { const parsed = parseProject(text); change(parsed); notice("Project imported and saved locally."); });
    }).catch(() => notice("Project file could not be read; current project is unchanged.", true)).finally(() => { input.value = ""; });
  });
  find("#reset-sequence").addEventListener("click", () => {
    if (window.confirm("Remove all layers and reset to 120 BPM / 1/16 notes? Other global settings are kept. Export JSON first to keep your layers."))
      safely(() => change(resetSequence(project)));
  });
  find("#reset").addEventListener("click", () => {
    if (window.confirm("Reset this project to defaults? Export JSON first if you want to keep it."))
      safely(() => change(defaults()));
  });
  render(); notice(loaded.warning, !!loaded.warning);
  return () => { disposed = true; void transport.dispose(); };
}
