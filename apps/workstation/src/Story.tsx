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
  MoonStar,
  Utensils,
  FileText,
  LockKeyhole,
  CheckCircle2,
  ScanLine,
  ArrowLeft,
} from "lucide-react";
import { img } from "./api";
import story from "./case.json";
import Practice from "./Practice";
import study from "./study.json";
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
      el.style.setProperty(
        "--home",
        String(still ? +(n > 0) : Math.min(1, n * 2.4)),
      );
      el.style.setProperty(
        "--zoom",
        String(
          still
            ? 1
            : 1 + Math.min(1, Math.max(0, scrollY / innerHeight)) * 0.12,
        ),
      );
      el.dataset.end = String(n > 0);
      const approach = still
        ? 0
        : Math.min(1, Math.max(0, scrollY / innerHeight));
      document
        .getElementById("home")!
        .style.setProperty("--approach", String(approach));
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
function GuideButton() {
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
      className="cta"
      onClick={toggle}
      disabled={voice.status === "checking"}
    >
      {playing ? <Pause /> : <Volume2 />}
      {error
        ? "Audio unavailable"
        : playing
          ? "Pause Tamil guide"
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
        <i /> Pharmacist review
      </div>
      <div className="sectionTitle">
        <h2>
          Check the <em>change.</em>
        </h2>
        <p>
          {clarified
            ? "The prescriber confirmed one tablet. Staff still need to review the plan and audio."
            : "The new pack is clear. The quantity still needs confirmation."}
        </p>
      </div>
      <div className="spread">
        <article className="sheet">
          <div className="sheetHead">
            <h3>Meena’s evening plan</h3>
            <span>Fictional case</span>
          </div>
          <div className="notes">
            <div className="source">
              <b>Discharge note</b>
              <q>{story.source}</q>
            </div>
            <div className="source">
              <b>Pharmacy note</b>
              <q>{story.stop}</q>
            </div>
          </div>
          <div className="draft" aria-live="polite">
            <div className="smallLabel">
              {clarified
                ? "Clarified draft · awaiting review"
                : "Extracted draft · unapproved"}
            </div>
            <dl>
              <div>
                <dt>Current pack</dt>
                <dd>
                  <i className="ringCue" />
                  Ring
                </dd>
              </div>
              <div>
                <dt>Time</dt>
                <dd>
                  <MoonStar />
                  Evening
                </dd>
              </div>
              <div>
                <dt>Food</dt>
                <dd>
                  <Utensils />
                  After food
                </dd>
              </div>
            </dl>
            <div className={clarified ? "quantity resolved" : "quantity"}>
              {clarified ? <CheckCircle2 /> : <LockKeyhole />}
              <div>
                <strong>
                  {clarified
                    ? plan.amount + " whole tablet"
                    : "Quantity missing"}
                </strong>
                <span>
                  {clarified
                    ? "Confirmed by Dr Anu · fictional clarification"
                    : "Approval blocked until amount and unit are confirmed."}
                </span>
              </div>
            </div>
          </div>
          <div className="sheetActions">
            <button
              className="inkBtn"
              aria-pressed={clarified}
              onClick={() => set(!clarified)}
            >
              {clarified ? "Show original note" : "Show clarification"}{" "}
              <ArrowRight />
            </button>
            <a href="#counter">
              Open workspace <ArrowUpRight />
            </a>
          </div>
        </article>
        <article className="photoClose">
          <div className="smallLabel">
            <ScanLine />
            Gemini · saved photo check
          </div>
          <div
            className="comparison"
            role="group"
            aria-label="The staged pack-photo retake brings the teal ring and carton edges into focus."
          >
            {story.photos.map((item, i) => (
              <button
                key={item.image}
                aria-pressed={i === side}
                onClick={() => select(i)}
              >
                <img alt="" src={img(i ? "new.jpg" : "retake-before.jpg")} />
                <span>{i ? "Retake" : "Before"}</span>
              </button>
            ))}
          </div>
          <p aria-live="polite">
            <strong>{side ? "Clear retake" : "Blur detected"}</strong>{" "}
            {photo.observation}
          </p>
        </article>
        <article className="sourceClose">
          <div className="smallLabel">
            <FileText />
            Dr Anu · fictional clarification
          </div>
          <q>
            {story.clarification.split("one tablet")[0]}
            <mark>one tablet</mark>
            {story.clarification.split("one tablet")[1]}
          </q>
        </article>
      </div>
      <div className="under">
        <p>
          Gemini checks photo quality. The pharmacist confirms pack identity.
        </p>
        <a href="#rehearsal">
          Enter rehearsal <ArrowRight />
        </a>
      </div>
      <details className="runDetail">
        <summary>Model evidence &amp; review status</summary>
        <p>
          {story.model} checked both staged photographs.{" "}
          {story.photos[0].retake} The local extractor drafts the instructions.
          A pharmacist must resolve missing or conflicting details.
        </p>
        <p>
          Adaption · {adaption.model} · {adaption.status} ·{" "}
          {adaption.iterations} iteration. Provider win rate{" "}
          {(adaption.providerWinRate * 100).toFixed(2)}%. Held-out extraction
          accuracy has not been measured for the trained model. Hosted
          evaluation is pending.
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
  const [results, remember] = useState<string[]>([]);
  return (
    <>
      <World />
      <section id="home" className="opening chapter" tabIndex={-1}>
        <span
          className="srOnly"
          role="img"
          aria-label="Two fictional medicine cartons beside a phone on a pharmacy counter."
        />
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
            Meena still has both packs at home. Her evening plan has changed.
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
        </div>
      </section>
      <Review />
      <section id="changes" className="chapter shift" tabIndex={-1}>
        <div>
          <div className="eyebrow"><i/> A fictional comparison</div>
          <h2>What stays,<br/><em>what changes.</em></h2>
          <p>Meena’s striped pack was replaced by the ring pack. The pharmacist checks the actual pack before handover.</p>
          <div className="packPair">
            <figure><img loading="lazy" width="380" height="220" src="/world/old.webp" alt="Old pack with stripes"/><figcaption>Old · set aside</figcaption></figure>
            <ArrowRight aria-hidden="true"/>
            <figure><img loading="lazy" width="380" height="220" src="/world/new.webp" alt="Replacement marked with a ring"/><figcaption>Replacement</figcaption></figure>
          </div>
        </div>
        <div>
          <h3>Four changes to check</h3>
          <p>A separate training example. Only the two-pack rehearsal continues below.</p>
          <dl>{study.transitions.map(x=><div key={x.change}>
            <dt>{x.change==="replacement"?"Replaced":x.change}</dt>
            <dd>{x.change==="replacement"?x.before+" → ":""}{x.after}
            {x.hold&&<small>Hold for an identity check</small>}</dd>
          </div>)}</dl>
          <p>Missing pack views block this example from release. Training codes cannot verify physical medicines.</p>
          <a className="inkBtn" href="#rehearsal">Begin rehearsal <ArrowRight/></a>
        </div>
      </section>
      <section id="rehearsal" className="rehearse chapter" tabIndex={-1}>
        <Practice onPractice={remember}/>
      </section>
      <section id="guide" className="homeGuide chapter" tabIndex={-1}>
        <div className="copy">
          <span
            className="srOnly"
            role="img"
            aria-label="The ring-marked carton sits beside a phone showing the text-free replay guide."
          />
          <div className="eyebrow">
            <i /> Phone preview
          </div>
          <h2>
            The same guide,
            <br />
            <em>at home.</em>
          </h2>
          <p>Meena can replay the Tamil guide offline on Android.</p>
          <div className="cueLine">
            <MoonStar /> Evening <Utensils /> After food{" "}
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
            {release.voice} · Audio by ElevenLabs
            <br />
            Fictional revision {plan.revision} · Pharmacist review pending
          </small>
        </div>
        {transfer && <Transfer close={() => set(false)} />}
      </section>
      <section id="return" className="chapter resultsSpread" tabIndex={-1}>
        <div>
          <div className="eyebrow"><i/> Back at the counter</div>
          <h2>What did<br/><em>Meena show?</em></h2>
          <p>A signed Android return lets staff check the device and revision, see the choices and decide what to explain next.</p>
          <a className="inkBtn" href="#counter">Open staff follow-up <ArrowUpRight/></a>
        </div>
        <div>
          <h3>This browser rehearsal</h3>
          <p>Local preview only. Nothing here was sent to a pharmacist.</p>
          {results.length ? <ol>{results.map((r,i)=><li key={i}><span>Attempt {i+1}</span><strong>{r}</strong></li>)}</ol>
          : <p><a href="#rehearsal">Try the pack choices <ArrowRight/></a> to see your result here.</p>}
          <details><summary>What came back from Android?</summary>
            <p>In a separate emulator test, the workstation verified the signed receipt and both attempts. It recorded an extra old pack, then a match. The same return counted once, and a revoked phone was rejected.</p>
            <p>Test T3-PROOF-1 · Synthetic revision 1. The revision 4 guide above is a separate recording demonstration.</p>
          </details>
        </div>
      </section>
      <section id="proof" className="chapter proofSpread" tabIndex={-1}>
        <div>
          <div className="eyebrow"><i/> Engineering evidence · {study.measured}</div>
          <h2>What we<br/><em>checked.</em></h2>
          <p>All cases are fictional. Independent clinical, language, security and physical-device reviews remain open.</p>
        </div>
        <div>
          <dl>
            <div><dt>{study.examples}</dt><dd>Generated notes tested locally. {study.flagged} flagged for review and {study.quoted} populated fields linked to source quotes.</dd></div>
            <div><dt>{Math.round(study.p95)} ms</dt><dd>95th percentile response time for two simulated staff members on a temporary clinic.</dd></div>
            <div><dt>{study.comparisons}</dt><dd>Public product and study comparisons. No head-to-head clinical study.</dd></div>
          </dl>
          <p>Staff can inspect the test history and open risks under Evidence in the workspace.</p>
          <a href="#home">Return to the counter <ArrowRight/></a>
        </div>
      </section>
    </>
  );
}
