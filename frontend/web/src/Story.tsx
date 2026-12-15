import { useRef, useEffect, useState } from "react";
import {
  ArrowDown,
  ArrowRight,
  ArrowUpRight,
  ChevronRight,
  Volume2,
  Pause,
  Download,
  Smartphone,
  Sunset,
  Utensils,
  FileText,
  ScanLine,
  ArrowLeft,
} from "lucide-react";
import { img } from "./api";
import story from "./case.json";
import Practice from "./Practice";
import { useVoice, playOnly } from "./Voice";
const { plan, release, adaption, device } = story;
function World() {
  const root = useRef<HTMLDivElement>(null),
    canvas = useRef<HTMLCanvasElement>(null);
  const [still, setStill] = useState(
    () => matchMedia("(prefers-reduced-motion: reduce)").matches,
  );
  useEffect(() => {
    const mq = matchMedia("(prefers-reduced-motion: reduce)");
    const change = () => setStill(mq.matches);
    mq.addEventListener("change", change);
    const el = root.current!;
    let f = 0;
    const update = () => {
      f = 0;
      const top = document.getElementById("guide")!.getBoundingClientRect().top;
      const n = Math.max(0, Math.min(1, 1 - top / innerHeight));
      el.style.setProperty("--home", String(still ? +(n > 0.45) : n));
      el.style.setProperty(
        "--zoom",
        String(
          still
            ? 1
            : 1 + Math.min(1, Math.max(0, scrollY / innerHeight)) * 0.12,
        ),
      );
      el.dataset.end = String(n > 0.48);
    };
    const tick = () => {
      if (!f) f = requestAnimationFrame(update);
    };
    update();
    window.addEventListener("scroll", tick, { passive: true });
    window.addEventListener("resize", tick);
    return () => {
      mq.removeEventListener("change", change);
      window.removeEventListener("scroll", tick);
      window.removeEventListener("resize", tick);
      cancelAnimationFrame(f);
    };
  }, [still]);
  useEffect(() => {
    if (still || !canvas.current) return;
    const c = canvas.current;
    let stop: (() => void) | undefined,
      active = true;
    const fallback = () => {
      if (active) setStill(true);
    };
    c.addEventListener("webglcontextlost", fallback);
    const start = requestAnimationFrame(() =>
      import("./Scene")
        .then((m) => {
          if (active) stop = m.mount(c);
        })
        .catch(fallback),
    );
    return () => {
      active = false;
      cancelAnimationFrame(start);
      stop?.();
      c.removeEventListener("webglcontextlost", fallback);
    };
  }, [still]);
  return (
    <div
      className={"world " + (still ? "still" : "")}
      ref={root}
      aria-hidden="true"
    >
      <div className="plate pharmacy" />
      <div className="plate apartment" />
      <div className="scrim" />
      <div className="poster" />
      {!still && <canvas ref={canvas} />}
    </div>
  );
}
function GuideButton({ compact = false }: { compact?: boolean }) {
  const voice = useVoice(),
    sound = useRef<HTMLAudioElement | null>(null),
    [playing, set] = useState(false),
    [error, fail] = useState(false);
  const trigger = useRef<HTMLButtonElement>(null);
  useEffect(() => {
    const watch = new IntersectionObserver(([e]) => {
      if (!e.isIntersecting) sound.current?.pause();
    });
    watch.observe(trigger.current!);
    return () => {
      watch.disconnect();
      sound.current?.pause();
    };
  }, []);
  function toggle() {
    if (!voice.url("guide")) {
      fail(true);
      return;
    }
    if (playing) {
      sound.current?.pause();
      return;
    }
    const el = new Audio(voice.url("guide"));
    sound.current = el;
    el.onpause = el.onended = () => set(false);
    fail(false);
    playOnly(el)
      .then(() => set(true))
      .catch(() => {
        if (sound.current === el) fail(true);
      });
  }
  return (
    <button
      ref={trigger}
      className={compact ? "sound" : "cta"}
      onClick={toggle}
      disabled={voice.status === "checking"}
    >
      {playing ? <Pause /> : <Volume2 />}
      {error
        ? "Audio unavailable"
        : playing
          ? "Pause Tamil guide"
          : compact
            ? "Hear in Tamil"
            : "Replay Tamil guide"}
    </button>
  );
}
function Review() {
  const [clarified, set] = useState(false),
    [side, select] = useState(0);
  const photo = story.photos[side];
  return (
    <section id="notes" className="review chapter" tabIndex={-1}>
      <div className="eyebrow">
        02 <i /> Pharmacist review
      </div>
      <div className="sectionTitle">
        <h2>
          Check the <em>change.</em>
        </h2>
        <p>
          {clarified
            ? "The prescriber supplied the amount. Staff still need to review the wording and audio."
            : "The new pack is clear. The quantity is missing. Staff ask the prescriber to clarify."}
        </p>
      </div>
      <div className="spread">
        <article className="sheet">
          <div className="sheetHead">
            <h3>Meena’s evening plan</h3>
            <span>Fictional case</span>
          </div>
          <div className="source">
            <b>Discharge note</b>
            <q>{story.source}</q>
          </div>
          <div className="source">
            <b>Pharmacy note</b>
            <q>{story.stop}</q>
          </div>
          <div className="draft">
            <div className="smallLabel">
              {clarified
                ? "Clarified draft · awaiting review"
                : "Automated draft · unapproved"}
            </div>
            <dl>
              {[
                ["Current pack", "Circle"],
                [
                  "Quantity",
                  clarified ? plan.amount + " whole tablet" : "Missing",
                ],
                ["Time", "Evening"],
                ["Food", "After food"],
              ].map(([name, value]) => (
                <div key={name}>
                  <dt>{name}</dt>
                  <dd className={value === "Missing" ? "missing" : ""}>
                    {value}
                  </dd>
                </div>
              ))}
            </dl>
          </div>
          <div className="block">
            <strong>
              {clarified
                ? "Quantity confirmed by the fictional prescriber."
                : "Approval blocked · amount and unit missing"}
            </strong>
            <p>
              {clarified
                ? "Before signing, staff must check the plan and listen to the matching Tamil recording."
                : "The draft cannot supply a quantity that the note never stated."}
            </p>
          </div>
          <div className="sheetActions">
            <button className="inkBtn" onClick={() => set(!clarified)}>
              {clarified ? "Show original note" : "Show clarification"}{" "}
              <ArrowRight />
            </button>
            <a href="#counter">
              Open workspace <ArrowUpRight />
            </a>
          </div>
        </article>
        <article className="photoClose">
          <div>
            <div className="smallLabel">
              <ScanLine /> Gemini · saved result
            </div>
            <h3>{side ? "Clear retake" : "Blur detected"}</h3>
            <p>{photo.observation}</p>
            {!side && <p>{photo.retake}</p>}
            <div className="switch">
              {["Before", "Retake"].map((v, i) => (
                <button
                  aria-pressed={i === side}
                  key={v}
                  onClick={() => select(i)}
                >
                  {v}
                </button>
              ))}
            </div>
          </div>
          <img
            alt={side ? "Clear ring marking" : "Blurred fictional box"}
            src={img(side ? "new.jpg" : "retake-before.jpg")}
          />
        </article>
        <article className="sourceClose">
          <div className="smallLabel">
            <FileText /> Prescriber clarification
          </div>
          <q>
            {story.clarification.split("one tablet")[0]}
            <mark>one tablet</mark>
            {story.clarification.split("one tablet")[1]}
          </q>
          <p>Dr Anu · fictional case card</p>
        </article>
      </div>
      <div className="under">
        <p>
          Gemini checked image quality. The pharmacist confirms pack identity.
        </p>
        <a href="#rehearsal">
          Enter rehearsal <ArrowRight />
        </a>
      </div>
      <details className="runDetail">
        <summary>Model evidence &amp; review status</summary>
        <p>
          {story.model} checked both staged photographs. The local extractor
          drafts the instructions. A pharmacist must resolve missing or
          conflicting details.
        </p>
        <p>
          Adaption · {adaption.model} · {adaption.status} ·{" "}
          {adaption.iterations} iteration. Provider win rate{" "}
          {(adaption.providerWinRate * 100).toFixed(2)}%. Held-out extraction
          accuracy has not been measured for the trained model. The draft uses
          no trained checkpoint.
        </p>
        <p>Run {adaption.run}</p>
      </details>
    </section>
  );
}
function Transfer({ close }: { close: () => void }) {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    ref.current?.showModal();
    return () => ref.current?.close();
  }, []);
  return (
    <dialog ref={ref} onCancel={close} className="transfer">
      <button onClick={close}>
        <ArrowLeft /> Back to the guide
      </button>
      <h3>From counter to Android</h3>
      <p>
        Signed fictional revision {plan.revision} · Sarah · Pharmacist review
        pending
      </p>
      <div className="transferGrid">
        <div>
          <ol>
            <li>
              On a separate demo installation, open the gear and unlock staff
              access.
            </li>
            <li>
              Copy the signed file to Downloads. Choose{" "}
              <b>Import signed plan</b> and check revision {plan.revision}.
            </li>
            <li>
              Open the patient view, turn on airplane mode and reopen the app.
              Tap the speaker.
            </li>
          </ol>
          <a className="inkBtn" download href="/Meena-r4.dose">
            <Download /> Download .dose
          </a>
          <p>
            The muted Android emulator replaced revision{" "}
            {device.previousRevision} with {device.revision}. All files matched
            and the player started offline. Phone speaker and headphone checks
            are pending.
          </p>
        </div>
        <figure>
          <img
            src="/android-airplane.png"
            alt="Actual Android emulator guide with airplane mode on"
          />
          <figcaption>Android emulator capture</figcaption>
        </figure>
      </div>
    </dialog>
  );
}
export default function Story() {
  const [transfer, set] = useState(false);
  return (
    <>
      <World />
      <section id="home" className="opening chapter" tabIndex={-1}>
        <div className="copy">
          <div className="eyebrow">
            <i /> Discharge pharmacy
          </div>
          <h1>
            Two packs.
            <br />
            <em>One change.</em>
          </h1>
          <p>
            Meena has both packs at home, but her evening medication plan has
            changed.
          </p>
          <a
            className="cta"
            href="#rehearsal"
            onClick={() => window.dispatchEvent(new Event("dose-start"))}
          >
            Try Meena’s case <ArrowRight />
          </a>
        </div>
        <div className="footline">
          <a href="#notes" className="scrollHint">
            <span>
              <ArrowDown />
            </span>{" "}
            Scroll to explore
          </a>
          <div className="rail">
            {["home", "notes", "rehearsal", "guide"].map((id, i) => (
              <a aria-label={"Chapter " + (i + 1)} key={id} href={"#" + id}>
                0{i + 1}
              </a>
            ))}
          </div>
          <GuideButton compact />
        </div>
      </section>
      <Review />
      <section id="rehearsal" className="rehearse chapter" tabIndex={-1}>
        <Practice />
      </section>
      <section id="guide" className="homeGuide chapter" tabIndex={-1}>
        <div className="copy">
          <div className="eyebrow">
            04 <i /> Phone preview
          </div>
          <h2>
            The same guide,
            <br />
            <em>at home.</em>
          </h2>
          <p>Meena can listen offline on Android.</p>
          <div className="cueLine">
            <Sunset /> Evening <Utensils /> After food{" "}
            <span className="pillIcon" /> One tablet
          </div>
          <GuideButton />
          <button
            className="phoneReplay"
            aria-label="Play or pause the phone preview"
            onClick={(e) =>
              e.currentTarget.parentElement
                ?.querySelector<HTMLButtonElement>(".cta")
                ?.click()
            }
          />
          <button className="textLink" onClick={() => set(true)}>
            <Smartphone /> How it reaches Android <ChevronRight />
          </button>
          <small>
            Fictional revision {plan.revision} · {release.voice}, audio by
            ElevenLabs
            <br />
            Voice and wording selected. Pharmacist review pending.
          </small>
        </div>
        {transfer && <Transfer close={() => set(false)} />}
      </section>
    </>
  );
}
