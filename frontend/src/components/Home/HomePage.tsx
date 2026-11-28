import { useMemo, useState } from "react";
import { Award, BarChart3, Terminal, Zap } from "lucide-react";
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
  { key: "mention", title: "Calcul de la mention", desc: "Moyenne générale et appréciation" },
  { key: "classement", title: "Classement promotion", desc: "Position parmi les autres étudiants" },
  { key: "cache", title: "Mise en cache", desc: "Résultat gardé en mémoire un moment" },
  { key: "logging", title: "Journalisation", desc: "Trace des appels et temps d'exécution" },
];

const FEATURES = [
  { key: "mention", icon: Award, title: "Mention", cls: "MentionDecorator", text: "Calcule la moyenne pondérée et attribue la mention, de Passable à Très bien." },
  { key: "classement", icon: BarChart3, title: "Classement", cls: "ClassementDecorator", text: "Compare l'étudiant à toute la promotion pour donner son rang." },
  { key: "cache", icon: Zap, title: "Cache", cls: "CacheDecorator", text: "Garde le résultat en mémoire : le relevé revient en quelques millisecondes." },
  { key: "logging", icon: Terminal, title: "Journalisation", cls: "LoggingDecorator", text: "Chronomètre chaque appel et garde une trace de ce qui s'est passé." },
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
/* Illustration : le café et ses ajouts (analogie du Décorateur)       */
/* ------------------------------------------------------------------ */
function CoffeeIllustration() {
  const labels = [
    { name: "Chantilly", note: "+ 0,80 €", y: 120, by: 170 },
    { name: "Sucre", note: "+ 0,20 €", y: 190, by: 225 },
    { name: "Lait", note: "+ 0,50 €", y: 260, by: 255 },
    { name: "Café", note: "2,00 €, composant de base", y: 330, by: 316 },
  ];
  const body = "M88 172 H292 L272 300 Q265 335 228 335 H152 Q115 335 108 300 Z";

  return (
    <svg
      viewBox="0 0 560 400"
      role="img"
      aria-label="Une tasse de café composée de couches : café, lait, sucre et chantilly, chacune ajoutant un prix"
      className={styles.coffee}
      fontFamily="inherit"
    >
      {labels.map((l) => (
        <g key={l.name}>
          <path
            d={`M196 ${l.y} H236 L322 ${l.by}`}
            fill="none"
            stroke="#b9b0e0"
            strokeWidth="1.5"
          />
          <circle cx="322" cy={l.by} r="4" fill="#5b3fd9" />
          <text x="186" y={l.y - 2} textAnchor="end" fontSize="17" fontWeight="700" fill="#1f1b3a">
            {l.name}
          </text>
          <text x="186" y={l.y + 16} textAnchor="end" fontSize="13" fill="#6b6786">
            {l.note}
          </text>
        </g>
      ))}

      <g transform="translate(200 20)">
        {/* vapeur */}
        <g fill="none" stroke="#b9b0e0" strokeWidth="4" strokeLinecap="round" opacity="0.7">
          <path d="M150 100 q-12 -16 0 -32 t0 -32" />
          <path d="M190 96 q-12 -16 0 -32 t0 -32" />
          <path d="M230 100 q-12 -16 0 -32 t0 -32" />
        </g>

        {/* soucoupe */}
        <ellipse cx="190" cy="338" rx="150" ry="20" fill="#e6defc" stroke="#3b2a8f" strokeWidth="3" />

        {/* anse */}
        <path
          d="M288 196 C352 190 354 282 278 282"
          fill="none"
          stroke="#3b2a8f"
          strokeWidth="12"
          strokeLinecap="round"
        />

        {/* couches dans la tasse */}
        <defs>
          <clipPath id="cupClip">
            <path d={body} />
          </clipPath>
        </defs>
        <g clipPath="url(#cupClip)">
          <rect x="60" y="252" width="260" height="90" fill="#4a2c1a" />
          <rect x="60" y="218" width="260" height="34" fill="#e0bd92" />
          <rect x="60" y="192" width="260" height="26" fill="#f3dcae" />
          <rect x="60" y="165" width="260" height="27" fill="#fffaf0" />
          <g fill="#fff9ec">
            <circle cx="140" cy="205" r="2.5" />
            <circle cx="175" cy="210" r="2" />
            <circle cx="215" cy="203" r="2.5" />
            <circle cx="248" cy="211" r="2" />
          </g>
        </g>

        {/* chantilly qui dépasse du bord */}
        <path
          d="M92 174 C92 140 130 118 190 118 C250 118 288 140 288 174 Z"
          fill="#fffaf0"
          stroke="#3b2a8f"
          strokeWidth="3"
          strokeLinejoin="round"
        />
        <path d="M128 152 Q190 128 252 152" fill="none" stroke="#eadfcb" strokeWidth="4" strokeLinecap="round" />

        {/* contour de la tasse */}
        <path d={body} fill="none" stroke="#3b2a8f" strokeWidth="4" strokeLinejoin="round" />
      </g>
    </svg>
  );
}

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

  const toggle = (key: LayerKey) => setActive((prev) => ({ ...prev, [key]: !prev[key] }));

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
      {/* ---------------- Section 1 : présentation ---------------- */}
      <section className={styles.hero} aria-labelledby="home-title">
        <div className={styles.heroText}>
          <h1 id="home-title" className={styles.title}>
            Decorator_App
          </h1>
          <p className={styles.lead}>
            Un relevé de notes qui s'enrichit couche après couche, comme un café qu'on compose à la
            demande.
          </p>
          <p className={styles.sub}>Démonstration du patron de conception Décorateur, en PHP et React.</p>
          <div className={styles.actions}>
            <button type="button" className={styles.primary} onClick={onStart}>
              Essayer l'application
            </button>
            <a className={styles.secondary} href="#releve">
              Voir le cas du relevé
            </a>
          </div>

          <div className={styles.legend}>
            <p>Quatre décorateurs à empiler sur le relevé</p>
            <ul>
              {FEATURES.map((f) => (
                <li key={f.key} className={styles.pill} data-layer={f.key}>
                  {f.title}
                </li>
              ))}
            </ul>
          </div>
        </div>

        <div className={styles.art}>
          <CoffeeIllustration />
          <div className={styles.artChips}>
            <span className={styles.pill} data-layer="mention">Mention : Bien</span>
            <span className={styles.pill} data-layer="classement">Rang 2 sur 4</span>
            <span className={styles.pill} data-layer="cache">Cache actif</span>
          </div>
        </div>
      </section>

      {/* ---------------- Section 2 : gestion du relevé ---------------- */}
      <section id="releve" className={styles.section} aria-labelledby="releve-title">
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

        <div className={styles.lab}>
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
      </section>

      <footer className={styles.foot}>
        <span>Projet académique, cours de Patrons de conception</span>
        <ul>
          <li>React 18</li>
          <li>TypeScript</li>
          <li>PHP 8</li>
          <li>SQLite</li>
        </ul>
      </footer>
    </div>
  );
}
