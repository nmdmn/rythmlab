import { activeLayers, barSteps, validateProject, type Project } from "../domain/model";
import { eventGenerator, stepInterval } from "../domain/timeline";
import { click, type Voice } from "./click";
import { meterTiming } from "../domain/meter";

export type TransportStatus = "stopped" | "starting" | "playing";
export interface TransportObserver {
  status?: (status: TransportStatus, message: string) => void;
  step?: (cell: number, absoluteStep: number) => void;
  position?: (quarter: number) => void;
}
interface Session {
  bus: GainNode;
  voices: Set<Voice>;
  origin: number;
  interval: number;
  next: number;
  nextBeat: number;
  project: Project;
  generate: ReturnType<typeof eventGenerator>;
}
export class Transport {
  private context: AudioContext | undefined;
  private session: Session | undefined;
  private timer: ReturnType<typeof setInterval> | undefined;
  private frame: number | undefined;
  private cleanup = new Map<ReturnType<typeof setTimeout>, () => void>();
  private generation = 0;
  private lastStep = -1;
  private status: TransportStatus = "stopped";
  private disposed = false;
  private readonly visibility = () => {
    if (document.hidden && this.status !== "stopped") this.stop("Stopped because the tab is hidden.");
  };
  constructor(
    private readonly observer: TransportObserver = {},
    private readonly createContext: () => AudioContext = () => new AudioContext(),
  ) {
    if (typeof document !== "undefined") document.addEventListener("visibilitychange", this.visibility);
  }
  get diagnostics(): { status: TransportStatus; voices: number; scheduledStep: number; generation: number } {
    return { status: this.status, voices: this.session?.voices.size ?? 0,
      scheduledStep: this.session?.next ?? 0, generation: this.generation };
  }
  private report(status: TransportStatus, message: string): void {
    this.status = status;
    this.observer.status?.(status, message);
  }
  async start(input: Project): Promise<void> {
    if (this.disposed) return;
    this.stop();
    const token = ++this.generation;
    this.report("starting", "Starting audio…");
    try {
      const project = validateProject(input);
      this.context ??= this.createContext();
      const context = this.context;
      context.onstatechange = () => {
        if (context.state !== "running" && this.status === "playing")
          this.stop(`Audio ${context.state}; press Play to resume.`);
      };
      await context.resume();
      if (token !== this.generation || this.disposed) return;
      if (context.state !== "running") throw new Error(`Audio is ${context.state}.`);
      const bus = context.createGain();
      bus.gain.value = project.volume / Math.max(1, activeLayers(project).length + Number(project.metronome));
      bus.connect(context.destination);
      this.session = { bus, voices: new Set(), origin: context.currentTime + 0.05,
        interval: stepInterval(project), next: 0, nextBeat: 0, project, generate: eventGenerator(project) };
      this.report("playing", "Playing · edits stop and reset the transport.");
      this.pump();
      this.timer = setInterval(() => this.pump(), 25);
      this.animate();
    } catch (error) {
      if (token === this.generation) this.stop(`Audio unavailable: ${error instanceof Error ? error.message : String(error)}`);
    }
  }
  /** Exposed for deterministic clock tests. Audible times always derive from origin. */
  pump(): void {
    const session = this.session, context = this.context;
    if (!session || !context) return;
    const { interval, origin, project } = session;
    if (context.currentTime > origin + (session.next + 1) * interval) {
      session.next = Math.ceil((context.currentTime - origin) / interval);
      this.observer.status?.("playing", "Audio underrun: missed events skipped (no catch-up burst).");
    }
    while (origin + session.next * interval < context.currentTime + 0.1) {
      const step = session.next++;
      const time = origin + step * interval;
      for (const event of session.generate(step)) {
        const voice = click(context, session.bus, event.previewNote, time,
          project.duration, interval, event.velocity / 127, (v) => session.voices.delete(v));
        session.voices.add(voice);
      }
    }
    if (project.metronome) {
      const beatInterval = 60 / project.bpm * meterTiming(project).beatQuarters;
      if (context.currentTime > origin + (session.nextBeat + 1) * beatInterval) {
        session.nextBeat = Math.ceil((context.currentTime - origin) / beatInterval);
        this.observer.status?.("playing", "Audio underrun: missed metronome beats skipped (no catch-up burst).");
      }
      while (origin + session.nextBeat * beatInterval < context.currentTime + 0.1) {
        const beat = session.nextBeat++;
        const voice = click(context, session.bus, beat % project.beatsPerBar === 0 ? 84 : 79,
          origin + beat * beatInterval, project.duration, beatInterval, project.metronomeVolume, (v) => session.voices.delete(v));
        session.voices.add(voice);
      }
    }
  }
  private animate(): void {
    if (!this.session || !this.context) return;
    const step = Math.max(0, Math.floor((this.context.currentTime - this.session.origin) / this.session.interval));
    if (step !== this.lastStep) {
      this.lastStep = step;
      this.observer.step?.(step % barSteps(this.session.project), step);
    }
    this.observer.position?.(Math.max(0, this.context.currentTime - this.session.origin) * this.session.project.bpm / 60);
    this.frame = requestAnimationFrame(() => this.animate());
  }
  stop(message = "Stopped · step zero."): void {
    ++this.generation;
    if (this.timer !== undefined) clearInterval(this.timer);
    if (this.frame !== undefined) cancelAnimationFrame(this.frame);
    this.timer = undefined; this.frame = undefined;
    const session = this.session;
    this.session = undefined; this.lastStep = -1;
    if (session && this.context) {
      const now = this.context.currentTime;
      session.bus.gain.cancelScheduledValues(now);
      session.bus.gain.setValueAtTime(session.bus.gain.value, now);
      session.bus.gain.linearRampToValueAtTime(0, now + 0.005);
      for (const voice of session.voices) voice.stop(now + 0.005);
      const release = () => {
        for (const voice of session.voices) voice.disconnect();
        session.voices.clear(); session.bus.disconnect();
      };
      const timeout = setTimeout(() => { release(); this.cleanup.delete(timeout); }, 10);
      this.cleanup.set(timeout, release);
    }
    this.report("stopped", message);
    this.observer.step?.(0, 0);
    this.observer.position?.(0);
  }
  async dispose(): Promise<void> {
    this.disposed = true; this.stop();
    if (typeof document !== "undefined") document.removeEventListener("visibilitychange", this.visibility);
    for (const [timeout, release] of this.cleanup) { clearTimeout(timeout); release(); }
    this.cleanup.clear();
    if (this.context) { this.context.onstatechange = null; await this.context.close(); }
  }
}
