import { useEffect, useRef, useState } from "react";
import {
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  ChevronLeft,
  Hand,
  Volume2,
  SkipForward,
  RotateCcw,
  Sun,
  MoonStar,
  Utensils,
  IndianRupee,
  PackageX,
  History,
  CircleHelp,
  UserRound,
} from "lucide-react";
import { Answer, Choice } from "./api";
import story from "./case.json";
import { useVoice, playOnly } from "./Voice";
type Plan = { amount: number; time: string; food?: string | null };
const issues: Record<string, string> = {
  extra_old_pack: "Extra old pack",
  wrong_pack: "Wrong pack",
  wrong_amount: "Wrong amount",
  wrong_time: "Wrong time",
  unsure: "Help requested",
  skip: "Skipped",
};
const requests = [
  ["unsure", "Unsure", "எனக்குப் புரியவில்லை", CircleHelp],
  ["missing_pack", "Missing pack", "மருந்துப் பெட்டி இல்லை", PackageX],
  ["old_plan", "Old plan", "பழைய திட்டம்", History],
  ["cost", "Cost concern", "விலை அதிகம்", IndianRupee],
  ["staff", "Speak to staff", "பணியாளரை அழைக்கவும்", UserRound],
] as const;
// Mirror server.domain.score. The server scores every returned session again.
export function compare(a: Answer, p: Plan) {
  if (a.choice === "skip" || a.choice === "unsure") return [a.choice];
  const result =
    a.choice === "both"
      ? ["extra_old_pack"]
      : a.choice === "old"
        ? ["wrong_pack"]
        : [];
  if (a.amount !== p.amount) result.push("wrong_amount");
  if (a.time !== p.time) result.push("wrong_time");
  return result;
}
function Pack({ old = false, base }: { old?: boolean; base?:string }) {
  return (
    <img
      className="carton"
      src={base ? base+(old?"old":"new") : old ? "/world/old.webp" : "/world/new.webp"}
      alt=""
      draggable={false}
    />
  );
}
const pills = (n: number) => (
  <span className="tablets">
    {Array.from({ length: n }, (_, i) => (
      <i key={i} />
    ))}
  </span>
);
const times = [
  ["morning", "காலை", Sun],
  ["evening", "மாலை", MoonStar],
] as const;
const steps = ["pack", "amount", "time"];
export default function Practice({
  plan = story.plan,
  onDone,
  onPractice,
  audio,
  packUrl,
  revision = story.plan.revision,
}: {
  plan?: Plan;
  onDone?: (a: Answer[], help: string[]) => void;
  onPractice?: (results:string[])=>void;
  audio?: string;
  packUrl?: string;
  revision?: number;
}) {
  const voice = useVoice(),
    player = useRef<HTMLAudioElement | null>(null),
    phone = useRef<HTMLDivElement>(null);
  const [failed, fail] = useState(false),
    [playing, playingNow] = useState(false),
    [step, set] = useState("pack"),
    [choice, choose] = useState<Choice>("both"),
    [amount, quantity] = useState(1);
  const [attempts, add] = useState<Answer[]>([]),
    [help, ask] = useState<string[]>([]),
    [menu, show] = useState(false);
  const index = steps.indexOf(step),
    guide = step === "guide",
    diff = step === "difference";
  const results = attempts.map(
    (a) =>
      compare(a, plan)
        .map((key) => issues[key])
        .join(" · ") || "Matched the plan",
  );
  useEffect(()=>{onPractice?.(results)},[attempts,onPractice]);
  const mismatch = results.at(-1) || "",
    silent = mismatch === "Help requested";
  const cue = diff
    ? silent
      ? "help"
      : mismatch.includes("pack")
        ? "change"
        : "guide"
    : step;
  function play(name: string) {
    player.current?.pause();
    const src = audio ? audio + "?prompt=" + name : voice.url(name);
    if (!src) {
      fail(true);
      return;
    }
    fail(false);
    const a = new Audio(src);
    player.current = a;
    a.onpause = a.onended = () => {
      if (a === player.current) playingNow(false);
    };
    playOnly(a)
      .then(() => {
        if (a === player.current) playingNow(true);
      })
      .catch(() => {
        if (a === player.current) fail(true);
      });
  }
  useEffect(() => {
    const stop = () => player.current?.pause();
    const start = () => play(cue);
    if (!onDone) window.addEventListener("dose-start", start);
    const observer = new IntersectionObserver(([e]) => {
      if (!e.isIntersecting) stop();
    });
    observer.observe(phone.current!);
    return () => {
      observer.disconnect();
      window.removeEventListener("dose-start", start);
    };
  }, [cue, voice.status, audio]);
  useEffect(() => () => player.current?.pause(), []);
  function enter(s: string, sound = s) {
    show(false);
    set(s);
    player.current?.pause();
    if (sound) play(sound);
    if (phone.current?.contains(document.activeElement))
      phone.current.focus({ preventScroll: true });
  }
  function finish(a: Answer, reason?: string) {
    const next = [...attempts, a],
      score = compare(a, plan),
      requests = reason ? [...help, reason] : help;
    add(next);
    ask(requests);
    if (!score.length || a.choice === "skip" || next.length === 32) {
      onDone?.(next, requests);
      enter("guide");
    } else
      enter(
        "difference",
        reason
          ? ""
          : score.some((d) => d.includes("pack"))
            ? "change"
            : "guide",
      );
  }
  function retry() {
    if (guide) {
      add([]);
      ask([]);
    }
    enter("pack");
  }
  const order = attempts.length % 2 ? ["new", "old"] : ["old", "new"];
  const request = requests.find((r) => r[0] === help.at(-1));
  const askForHelp = () => {
    player.current?.pause();
    show(!menu);
    phone.current?.focus({ preventScroll: true });
  };
  const prompt = menu
    ? "What would help?"
    : guide
      ? "Replay the guide"
      : diff
        ? mismatch
        : ["Choose a pack", "How many tablets?", "When would you take it?"][
            index
          ];
  const amountText =
    plan.amount + " whole tablet" + (plan.amount === 1 ? "" : "s");
  const timingText = plan.time + (plan.food ? " " + plan.food + " food" : "");
  const explanation = [
    mismatch.includes("pack") &&
      "The ring pack replaces the striped one. Choose only the ring pack.",
    mismatch.includes("amount") && "The plan shows " + amountText + ".",
    mismatch.includes("time") &&
      "Check the timing together. The plan says " + timingText + ".",
  ]
    .filter(Boolean)
    .join(" ");
  const copy = menu
    ? "Choose an icon to flag a concern silently at the counter."
    : guide
      ? "Tap the speaker to hear the Tamil guide again."
      : diff
        ? silent
          ? request?.[1] +
            " · Pause and ask staff for help before trying again."
          : explanation
        : [
            "Tap one pack, or choose both together.",
            "Choose the picture showing the quantity.",
            "Choose the sun for morning or the moon for evening.",
          ][index];
  return (
    <div className="practice">
      <div className="coach">
        <div className="eyebrow">
          <i />
          {onDone ? "Counter rehearsal" : "Rehearsal"}
        </div>
        {!onDone && (
          <h2>
            Show me what <br />
            you would <em>take.</em>
          </h2>
        )}
        <div
          className={"feedback " + (diff ? "explain" : guide ? "finished" : "")}
          aria-live="polite"
        >
          <div className="smallLabel">
            {index >= 0 && !menu ? (
              <span className="stepNames">
                {["Pack", "Amount", "Time"].map((label, i) => (
                  <span
                    key={label}
                    aria-current={index === i ? "step" : undefined}
                  >
                    {label}
                  </span>
                ))}
              </span>
            ) : (
              "Staff view"
            )}
            <span>
              {onDone ? "Issued" : "Demo"} r{revision}
            </span>
          </div>
          <h3>{prompt}</h3>
          <p>{copy}</p>
          {menu && (
            <p className="legend">
              Unsure · Missing pack · Old plan · Cost · Staff
            </p>
          )}
          {!!results.length && (
            <dl>
              {[0, ...(results.length > 1 ? [results.length - 1] : [])].map(
                (i) => (
                  <div key={i}>
                    <dt>{i ? "After explanation" : "First attempt"}</dt>
                    <dd>{results[i]}</dd>
                  </div>
                ),
              )}
            </dl>
          )}
          {attempts.length === 32 && (
            <p>
              Session limit reached. Start a new rehearsal for more attempts.
            </p>
          )}
          {failed && (
            <p role="alert">Recording unavailable. Ask staff for help.</p>
          )}
        </div>
        <div className="options">
          {menu ? (
            <button onClick={askForHelp}>
              <ArrowLeft /> Return
            </button>
          ) : diff ? (
            <button className="inkBtn" onClick={retry}>
              Try again <ArrowRight />
            </button>
          ) : guide ? (
            <button onClick={retry}>
              <RotateCcw /> Start over
            </button>
          ) : (
            <button onClick={askForHelp}>
              <Hand /> Silent help
            </button>
          )}
          {!guide ? (
            <button onClick={() => finish({ choice: "skip" })}>
              Skip to guide <SkipForward />
            </button>
          ) : (
            !onDone && (
              <a href="#guide">
                Continue home <ArrowUpRight />
              </a>
            )
          )}
        </div>
      </div>
      <div
        className="handset"
        role="group"
        aria-label={
          step === "pack" && !menu
            ? "An interactive phone view shows the striped pack, ring-marked pack and both packs together."
            : undefined
        }
      >
        <div
          className="phone"
          ref={phone}
          tabIndex={-1}
          lang="ta"
          role="group"
          aria-label="மருந்துப் பயிற்சி"
        >
          <div className="dots">
            {steps.map((id, i) => (
              <i key={id} className={i <= index || index < 0 ? "done" : ""} />
            ))}
          </div>
          <div className={"choices " + (menu ? "helpGrid" : step)}>
            {menu ? (
              requests.map(([id, , label, Icon]) => (
                <button
                  key={id}
                  aria-label={label}
                  data-request={id}
                  onClick={() => finish({ choice: "unsure" }, id)}
                >
                  <Icon />
                </button>
              ))
            ) : step === "pack" ? (
              [...order, "both"].map((id) => (
                <button
                  key={id}
                  data-pack={id}
                  aria-label={
                    id === "both"
                      ? "இரண்டு பெட்டிகளும்"
                      : id === "old"
                        ? "கோடுகள் உள்ள பழைய பெட்டி"
                        : "வட்டம் உள்ள புதிய பெட்டி"
                  }
                  onClick={() => {
                    choose(id as Choice);
                    enter("amount");
                  }}
                >
                  {id === "both" ? (
                    <>
                      <Pack base={packUrl} old={order[0] === "old"} />
                      <Pack base={packUrl} old={order[1] === "old"} />
                    </>
                  ) : (
                    <Pack base={packUrl} old={id === "old"} />
                  )}
                </button>
              ))
            ) : step === "amount" ? (
              [1, 2, 3].map((n) => (
                <button
                  key={n}
                  data-amount={n}
                  aria-label={
                    [
                      "ஒரு மாத்திரை",
                      "இரண்டு மாத்திரைகள்",
                      "மூன்று மாத்திரைகள்",
                    ][n - 1]
                  }
                  onClick={() => {
                    quantity(n);
                    enter("time");
                  }}
                >
                  {pills(n)}
                </button>
              ))
            ) : step === "time" ? (
              times.map(([id, label, Icon]) => (
                <button
                  key={id}
                  data-time={id}
                  aria-label={label}
                  onClick={() => finish({ choice, amount, time: id })}
                >
                  <Icon />
                </button>
              ))
            ) : (
              <>
                {diff && silent ? (
                  <Hand />
                ) : (
                  <>
                    <Pack base={packUrl} />
                    <div className="symbols">
                      {plan.time === "morning" ? <Sun /> : <MoonStar />}
                      {pills(plan.amount)}
                      {plan.food && <Utensils />}
                    </div>
                  </>
                )}
                {diff ? (
                  <button
                    className="round"
                    aria-label="மீண்டும் முயற்சி செய்யவும்"
                    onClick={retry}
                  >
                    <RotateCcw />
                  </button>
                ) : (
                  <button
                    className="round"
                    aria-label="தமிழில் மீண்டும் கேட்கவும்"
                    data-replay
                    onClick={() => play("guide")}
                  >
                    <Volume2 />
                  </button>
                )}
              </>
            )}
          </div>
          <div className="phoneTools">
            <button
              aria-label="பின்னால் செல்லவும்"
              disabled={!menu && index === 0}
              onClick={() =>
                menu
                  ? askForHelp()
                  : index > 0
                    ? enter(steps[index - 1])
                    : retry()
              }
            >
              <ChevronLeft />
            </button>
            <button
              aria-label="மீண்டும் கேட்கவும்"
              data-speaking={playing}
              onClick={() => play(menu ? "help" : cue)}
            >
              <Volume2 />
            </button>
            <button
              aria-label="உதவி"
              aria-pressed={menu}
              disabled={guide}
              onClick={askForHelp}
            >
              <Hand />
            </button>
            <button
              aria-label="வழிகாட்டிக்குச் செல்லவும்"
              disabled={guide}
              onClick={() => finish({ choice: "skip" })}
            >
              <SkipForward />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
