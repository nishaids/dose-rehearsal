import { useEffect, useState } from "react";
import { createRoot } from "react-dom/client";
import { ArrowUpRight, ArrowLeft, Menu, X } from "lucide-react";
import "@fontsource-variable/dm-sans/wght.css";
import "@fontsource/instrument-serif/latin-400.css";
import "@fontsource/instrument-serif/latin-400-italic.css";
import Pharmacy from "./Pharmacy";
import Story from "./Story";
import Prescription from "./Prescription";
import "./style.css";
import "./story.css";
import "./staff.css";

const chapters = [
  ["home", "The story"],
  ["notes", "Review"],
  ["rehearsal", "Rehearsal"],
  ["guide", "At home"],
];
function Brand() {
  return (
    <a className="brand" href="#home" aria-label="Dose Rehearsal home">
      <svg width="34" height="34" viewBox="0 0 36 36" aria-hidden="true">
        {[0, 90, 180, 270].map((angle) => (
          <path
            key={angle}
            transform={"rotate(" + angle + " 18 18)"}
            d="M12 2h6a5 5 0 0 1 5 5v4l-5 5-6-6z"
            fill="currentColor"
          />
        ))}
      </svg>
      Dose Rehearsal
    </a>
  );
}
function App() {
  const [page, setPage] = useState(location.hash),
    [active, activate] = useState("home"),
    [scrolled, shade] = useState(false),
    [menu, show] = useState(false);
  const workspace = page === "#prescriptions";
  const pharmacy = page === "#counter" || page === "#prescription-review";
  const staff = pharmacy || workspace;
  useEffect(() => {
    const navigate = () => {
      show(false);
      setPage(location.hash);
    };
    window.addEventListener("hashchange", navigate);
    return () => window.removeEventListener("hashchange", navigate);
  }, []);
  useEffect(() => {
    const destination =
      document.getElementById(page.slice(1)) || document.getElementById("home");
    if (staff) window.scrollTo(0, 0);
    else if (destination) {
      destination.scrollIntoView({ behavior: "instant" });
      if (page) destination.focus({ preventScroll: true });
    }
    const update = () => {
      shade(window.scrollY > 40);
      const section = chapters
        .filter(
          ([id]) =>
            (document.getElementById(id)?.getBoundingClientRect().top ??
              Infinity) <
            innerHeight * 0.45,
        )
        .at(-1);
      if (section) activate(section[0]);
    };
    update();
    window.addEventListener("scroll", update, { passive: true });
    return () => window.removeEventListener("scroll", update);
  }, [page, staff]);
  return (
    <div
      className={workspace ? "prescriptionApp" : staff ? "staffApp" : "storyApp"}
      onKeyDown={(e) => {
        if (e.key === "Escape") show(false);
      }}
    >
      <nav
        className={"mast " + (scrolled || menu ? "solid" : "")}
        aria-label="Main"
      >
        <Brand />
        {staff ? (
          <a className="utility" href="#home">
            <ArrowLeft /> Back to story
          </a>
        ) : (
          <>
            <div className={"navlinks " + (menu ? "expanded" : "")}>
              {chapters.map(([id, title]) => (
                <a
                  key={id}
                  href={"#" + id}
                  aria-current={id === active ? "location" : undefined}
                  onClick={() => show(false)}
                >
                  {title}
                </a>
              ))}
              <a href="#prescriptions" onClick={() => show(false)}>Prescriptions</a>
            </div>
            <a className="utility" href="#counter">
              Pharmacist workspace <ArrowUpRight />
            </a>
            <button
              className="navToggle"
              aria-label="Chapters"
              aria-expanded={menu}
              onClick={() => show(!menu)}
            >
              {menu ? <X /> : <Menu />}
            </button>
          </>
        )}
      </nav>
      <main>{page === "#prescriptions" ? <Prescription /> : pharmacy ? <Pharmacy initial={page === "#prescription-review" ? "review" : "dashboard"} /> : <Story />}</main>
      <footer>
        <b>Tech Phantoms</b>
        <span>Fictional training case · No clinical use</span>
        <a href="/tamil-preview">Tamil audio by ElevenLabs ↗</a>
      </footer>
    </div>
  );
}
createRoot(document.getElementById("root")!).render(<App />);
