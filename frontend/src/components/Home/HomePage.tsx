import { useMemo, useState } from "react";
import {
  Award,
  ArrowRight,
  BarChart3,
  Layers,
  Play,
  Terminal,
  Zap,
} from "lucide-react";
import styles from "./HomePage.module.css";

type LayerKey = "mention" | "classement" | "cache" | "logging";
type ActiveLayers = Record<LayerKey, boolean>;

interface HomePageProps {
  /** Appelé quand l'utilisateur clique sur « Essayer l'application » */
  onStart?: () => void;
}

/* Données de démonstration (fixture locale, indépendante du backend) */
const STUDENT = { name: "Aminata Ndiaye", initials: "AN", track: "Licence 3, Génie logiciel" };

const COURSES = [
  { name: "Algorithmique", grade: 15, coef: 3 },
  { name: "Bases de données", grade: 13.5, coef: 3 },
  { name: "Programmation web", grade: 16, coef: 2 },
  { name: "Réseaux", grade: 12, coef: 2 },
  { name: "Génie logiciel", grade: 14.5, coef: 3 },
];

const LAYERS: { key: LayerKey; title: string; desc: string }[] = [
  { key: "mention", title: "Mention", desc: "Moyenne générale et appréciation" },
  { key: "classement", title: "Classement", desc: "Position parmi les autres étudiants" },
  { key: "cache", title: "Cache", desc: "Résultat gardé en mémoire un moment" },
  { key: "logging", title: "Logging", desc: "Trace des appels et temps d'exécution" },
];

const FEATURES = [
  { key: "mention", icon: Award, title: "Mention", cls: "MentionDecorator", text: "Calcule la moyenne pondérée et attribue la mention, de Passable à Très bien." },
  { key: "classement", icon: BarChart3, title: "Classement", cls: "ClassementDecorator", text: "Compare l'étudiant à toute la promotion pour donner son rang." },
  { key: "cache", icon: Zap, title: "Cache", cls: "CacheDecorator", text: "Garde le résultat en mémoire : le relevé revient en quelques millisecondes." },
  { key: "logging", icon: Terminal, title: "Journalisation", cls: "LoggingDecorator", text: "Chronomètre chaque appel et garde une trace de ce qui s'est passé." },
] as const;

const BRIDGE_ITEMS = [
  { icon: Award, title: "Mention & Moyenne", detail: "Calcul métier" },
  { icon: BarChart3, title: "Classement Promotion", detail: "Comparaison dynamique" },
  { icon: Zap, title: "Mise en Cache", detail: "Optimisation 2.00s → 0.001s" },
  { icon: Terminal, title: "Journalisation (Logs)", detail: "Traçage d'exécution" },
] as const;

/* Ordre d'empilement, de l'extérieur vers l'intérieur (comme dans le backend) */
const NEST_ORDER = ["logging", "cache", "classement", "mention", "base"] as const;
type NestKey = (typeof NEST_ORDER)[number];
const NEST_LABELS: Record<NestKey, string> = {
  logging: "Journalisation",
  cache: "Cache",
  classement: "Classement",
  mention: "Mention",
  base: "Relevé brut",
};

const fmt = (n: number) => n.toFixed(2).replace(".", ",");
const mentionOf = (avg: number) =>
  avg >= 16 ? "Très bien" : avg >= 14 ? "Bien" : avg >= 12 ? "Assez bien" : avg >= 10 ? "Passable" : "Ajourné";

/* ------------------------------------------------------------------ */
/* Schéma des couches imbriquées                                        */
/* ------------------------------------------------------------------ */
function Nest({ index, active }: { index: number; active: ActiveLayers }) {
  const key = NEST_ORDER[index];
  const on = key === "base" || active[key];
  const isLast = index === NEST_ORDER.length - 1;
  return (
    <div className={styles.nest} data-layer={key} data-on={on}>
      <span className={styles.nestLabel}>{NEST_LABELS[key]}</span>
      {!isLast && <Nest index={index + 1} active={active} />}
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Page d'accueil                                                       */
/* ------------------------------------------------------------------ */
export default function HomePage({ onStart }: HomePageProps) {
  const [active, setActive] = useState<ActiveLayers>({
    mention: true,
    classement: false,
    cache: false,
    logging: false,
  });
  const average = useMemo(() => {
    const total = COURSES.reduce((s, c) => s + c.grade * c.coef, 0);
    const coefs = COURSES.reduce((s, c) => s + c.coef, 0);
    return total / coefs;
  }, []);

  const toggle = (key: LayerKey) => {
    setActive((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  const duration = active.cache ? 3 : 2013;
  const logs: string[] = [];
  if (active.logging) {
    logs.push("LoggingDecorator : getReport(1) démarré");
    if (active.cache) {
      logs.push("CacheDecorator : résultat trouvé en cache");
    } else {
      if (active.classement) logs.push("ClassementDecorator : rang calculé");
      if (active.mention) logs.push(`MentionDecorator : moyenne ${fmt(average)}`);
      logs.push("ConcreteStudentReport : lecture SQLite");
    }
    logs.push(`LoggingDecorator : terminé en ${duration} ms`);
  }

  return (
    <div className={styles.page}>
      <header className={styles.glassHeader}>
        <div className={styles.headerInner}>
          <p className={styles.headerTitle}>PROJET PATRON DE CONCEPTION · DÉCORATOR</p>
        </div>
      </header>

      {/* ---------------- Section 1 : présentation ---------------- */}
      <section className={styles.hero} aria-labelledby="home-title">
        <div className={styles.heroText}>
          <p className={styles.eyebrow}>DÉMONSTRATION INTERACTIVE</p>
          <h1 id="home-title" className={styles.title} aria-label="DecorNotes">
            <span>Decor</span>
            <span className={styles.titleAccent}>Notes</span>
          </h1>
          <p className={styles.lead}>
            Composez le relevé, couche après couche.
          </p>
          <p className={styles.sub}>
            Ajoutez moyenne, classement, cache ou journalisation sans modifier le service de notes de
            base.
          </p>
          <div className={styles.actions}>
            <button
              type="button"
              className={styles.primary}
              onClick={() => document.getElementById("test")?.scrollIntoView({ behavior: "smooth" })}
            >
              <Play aria-hidden="true" size={16} />
              Tester l'empilement en direct
            </button>
            <a className={styles.secondary} href="#couches">
              <ArrowRight aria-hidden="true" size={16} />
              Explorer les couches
            </a>
          </div>

          <section className={styles.bridge} aria-labelledby="bridge-title">
            <h2 id="bridge-title" className={styles.bridgeHeading}>
              DE L'ANALOGIE AU CODE MÉTIER
            </h2>
            <ul className={styles.bridgeGrid}>
              {BRIDGE_ITEMS.map(({ icon: Icon, title, detail }) => (
                <li key={title} className={styles.bridgeItem}>
                  <span className={styles.bridgeIcon}>
                    <Icon aria-hidden="true" size={16} />
                  </span>
                  <span className={styles.bridgeCopy}>
                    <strong>{title}</strong>
                    <small>{detail}</small>
                  </span>
                </li>
              ))}
            </ul>
          </section>
        </div>

        <figure className={styles.heroVisual}>
          <div className={styles.visualAccent} aria-hidden="true">
            <Layers size={17} />
            <span />
            <span />
          </div>
          <img
            className={styles.heroImage}
            src="/images/imageHero.png"
            alt="Café illustrant une composition en couches : espresso, lait, chocolat et chantilly."
            width={1458}
            height={1035}
          />
        </figure>
      </section>

      {/* ---------------- Section 2 : gestion du relevé ---------------- */}
      <section id="couches" className={styles.section} aria-labelledby="releve-title">
        <div className={styles.sectionHead}>
          <h2 id="releve-title">La gestion des relevés de notes</h2>
          <p>
            Activez une couche : le relevé de l'étudiant s'enrichit sans qu'on modifie le composant de
            base.
          </p>
        </div>

        <div className={styles.features}>
          {FEATURES.map((f) => {
            const Icon = f.icon;
            return (
              <div key={f.key} className={styles.feature} data-layer={f.key}>
                <span className={styles.featureIcon}>
                  <Icon aria-hidden="true" size={22} />
                </span>
                <h3>{f.title}</h3>
                <span className={styles.featureClass}>{f.cls}</span>
                <p>{f.text}</p>
              </div>
            );
          })}
        </div>

        <div id="test" className={styles.lab}>
          {/* Colonne gauche : commandes + schéma */}
          <div className={styles.side}>
            <div className={styles.panel}>
              {LAYERS.map((l) => (
                <button
                  key={l.key}
                  type="button"
                  role="switch"
                  aria-checked={active[l.key]}
                  className={styles.switchRow}
                  onClick={() => toggle(l.key)}
                >
                  <span className={styles.switchText}>
                    <strong>{l.title}</strong>
                    <small>{l.desc}</small>
                  </span>
                  <span className={styles.track} data-on={active[l.key]} aria-hidden="true" />
                </button>
              ))}
            </div>

            <div className={styles.stack} aria-label="Pile des décorateurs actifs">
              <p className={styles.stackTitle}>Pile des décorateurs</p>
              <Nest index={0} active={active} />
            </div>
          </div>

          {/* Colonne droite : relevé */}
          <article className={styles.sheet} aria-label={`Relevé de ${STUDENT.name}`}>
            <header className={styles.sheetHead}>
              <span className={styles.avatar} aria-hidden="true">
                {STUDENT.initials}
              </span>
              <div>
                <h3>{STUDENT.name}</h3>
                <p>{STUDENT.track}</p>
              </div>
            </header>

            <ul className={styles.courses}>
              {COURSES.map((c) => (
                <li key={c.name} className={styles.course}>
                  <div className={styles.courseTop}>
                    <span>
                      {c.name} <small>coef {c.coef}</small>
                    </span>
                    <strong>{fmt(c.grade)}/20</strong>
                  </div>
                  <div className={styles.bar}>
                    <div className={styles.barFill} style={{ width: `${(c.grade / 20) * 100}%` }} />
                  </div>
                </li>
              ))}
            </ul>

            {(active.mention || active.classement || active.cache) && (
              <div className={styles.extras}>
                {active.mention && (
                  <div className={styles.summary}>
                    <div>
                      <span className={styles.avgLabel}>Moyenne générale</span>
                      <span className={styles.avg}>{fmt(average)}</span>
                    </div>
                    <span className={`${styles.chip} ${styles.chipMention}`}>{mentionOf(average)}</span>
                  </div>
                )}
                {(active.classement || active.cache) && (
                  <div className={styles.chips}>
                    {active.classement && (
                      <span className={`${styles.chip} ${styles.chipRank}`}>Rang 2 sur 4</span>
                    )}
                    {active.cache && (
                      <span className={`${styles.chip} ${styles.chipCache}`}>Servi depuis le cache</span>
                    )}
                  </div>
                )}
              </div>
            )}

            {active.logging && (
              <pre className={styles.terminal} aria-label="Journal d'exécution">
                {logs.join("\n")}
              </pre>
            )}
          </article>
        </div>

        {onStart && (
          <div className={styles.fullDemo}>
            <p>Passer au relevé de notes connecté au backend.</p>
            <button type="button" className={styles.fullDemoButton} onClick={onStart}>
              Ouvrir le portail de consultation
              <ArrowRight aria-hidden="true" size={16} />
            </button>
          </div>
        )}
      </section>

      <footer className={styles.foot}>
        <span>Projet académique, cours de Patrons de conception</span>
      </footer>
    </div>
  );
}
