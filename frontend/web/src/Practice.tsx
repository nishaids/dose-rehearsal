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
function Pack({ old = false }: { old?: boolean }) {
  const tone = old ? "#cd5d29" : "#08786c";
  return (
    <svg viewBox="0 0 86 128" aria-hidden className="carton">
      <path
        d="M5 10L70 5L82 12V118L69 124L5 118Z"
        fill="#c6baa8"
        stroke="#bbaa93"
      />
      <path d="M5 10L70 5V124L5 118Z" fill="#fffaf0" />
      <path fill={tone} d="M5 93L70 94V124L5 118Z" />
      {old ? (
        <path d="M34 30L22 68M53 30L41 68" stroke={tone} strokeWidth="11" />
      ) : (
        <circle
          cx="37"
          cy="49"
          r="17"
          stroke={tone}
          strokeWidth="9"
          fill="none"
        />
      )}
    </svg>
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
  audio,
  revision = story.plan.revision,
}: {
  plan?: Plan;
  onDone?: (a: Answer[], help: string[]) => void;
  audio?: string;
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
  const copy = menu
    ? "Choose an icon to flag a concern silently at the counter."
    : guide
      ? "The saved plan stays the same. Tap the speaker to hear the Tamil guide."
      : diff
        ? silent
          ? request?.[1] +
            " · Pause and ask staff for help before trying again."
          : "Explain the change. The ring replaces the stripes. " +
            plan.amount +
            " whole tablet" +
            (plan.amount > 1 ? "s" : "") +
            " · " +
            plan.time +
            (plan.food ? " · " + plan.food + " food." : ".")
        : [
            "Tap the stripes, the ring or both packs on the phone.",
            "Choose the picture showing the quantity.",
            "Choose the sun for morning or the moon for evening.",
          ][index];
  return (
    <div className="practice">
      <div className="coach">
        <div className="eyebrow">
          {onDone ? "Counter" : "03"} <i />{" "}
          {onDone ? "Issued plan" : "Interactive rehearsal"}
        </div>
        {!onDone && (
          <h2>
            Show me what <br />
            you would <em>take.</em>
          </h2>
        )}
        <div className="feedback" aria-live="polite">
          <div className="smallLabel">
            Staff view · {onDone ? "Issued" : "Signed demo"} r{revision}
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
      <div className="handset">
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
                      <Pack old />
                      <Pack />
                    </>
                  ) : (
                    <Pack old={id === "old"} />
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
                    <Pack />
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
