import { CheckCircle2, Medal } from 'lucide-react'
import { ReportData } from '../../types'

// ─── Props ─────────────────────────────────────────────────────────────────

interface TranscriptViewProps {
  data: ReportData
}

const MENTION_FACET_POSITIONS: Record<string, { left: string; top: string }> = {
  Passable: { left: '0%', top: '0%' },
  'Assez Bien': { left: '-100%', top: '0%' },
  Bien: { left: '0%', top: '-100%' },
  'Très Bien': { left: '-100%', top: '-100%' },
}

// ─── Composant principal ───────────────────────────────────────────────────

export default function TranscriptView({ data }: TranscriptViewProps) {
  const { student, grades, moyenne, mention, rang, taillePromotion, cacheHit } = data
  const hasMention = mention !== undefined
  const hasRanking = rang !== undefined && taillePromotion !== undefined
  const hasFooter = hasMention || hasRanking
  const mentionFacetPosition = mention
    ? MENTION_FACET_POSITIONS[mention] ?? MENTION_FACET_POSITIONS.Passable
    : MENTION_FACET_POSITIONS.Passable
  const promotionYear = student.promotion.match(/\b\d{4}\b/)?.[0] ?? '0000'
  const promotionLabel = student.promotion.replace(/\s*[—–-]\s*/, ' · ')
  const matricule = `MAT-${promotionYear}-${String(student.id).padStart(3, '0')}`

  return (
    <div className="bg-white border border-slate-200 rounded-xl shadow-sm overflow-hidden">
      {/* En-tête du relevé */}
      <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between gap-4">
        <div className="min-w-0">
          <h3 className="text-lg font-bold text-slate-900">
            {student.prenom} {student.nom}
          </h3>
          <p className="text-sm text-slate-500">{promotionLabel}</p>
          <p className="text-xs font-mono text-slate-400">{matricule}</p>
        </div>

        <div className="flex flex-shrink-0 items-center gap-3">
          {/* Indicateur cache hit */}
          {cacheHit === true && (
            <div className="flex items-center gap-1.5 text-xs text-emerald-600">
              <span className="inline-block h-1.5 w-1.5 rounded-full bg-emerald-500" />
              Servi depuis le cache
            </div>
          )}
          <div className="relative h-14 w-14 flex-shrink-0 overflow-hidden rounded-2xl border border-slate-200 bg-slate-100">
            <img
              src="/images/student-mention-facets.png"
              alt={
                mention === undefined
                  ? `Portrait illustré de ${student.prenom} ${student.nom}`
                  : `Personnage souriant, facette « ${mention} »`
              }
              className="absolute h-[200%] w-[200%] max-w-none object-cover object-top"
              style={{
                left: mentionFacetPosition.left,
                top: mentionFacetPosition.top,
              }}
            />
          </div>
        </div>
      </div>

      {/* Tableau des notes */}
      <table className="w-full">
        <thead>
          <tr className="bg-slate-50 border-b border-slate-100">
            <th className="text-left text-xs font-semibold uppercase tracking-wide text-slate-400 px-6 py-3">
              Matière
            </th>
            <th className="text-center text-xs font-semibold uppercase tracking-wide text-slate-400 px-4 py-3 w-20">
              Coeff.
            </th>
            <th className="text-right text-xs font-semibold uppercase tracking-wide text-slate-400 px-6 py-3 w-28">
              Note / 20
            </th>
          </tr>
        </thead>
        <tbody className="divide-y divide-slate-50">
          {grades.map((g, i) => (
            <tr key={i} className="hover:bg-slate-50/60 transition-colors">
              <td className="px-6 py-3 text-sm text-slate-700">{g.matiere}</td>
              <td className="px-4 py-3 text-center font-mono text-xs text-slate-400">
                {g.coefficient}
              </td>
              <td className="px-6 py-3 text-right font-mono text-sm font-semibold text-slate-900">
                {g.note.toFixed(1)}
              </td>
            </tr>
          ))}

          {/* Ligne Moyenne — injectée par MentionDecorator */}
          {moyenne !== undefined && (
            <tr className="bg-slate-50 border-t border-slate-200">
              <td className="px-6 py-3 text-sm font-semibold text-slate-900">Moyenne générale</td>
              <td className="px-4 py-3 text-center font-mono text-xs text-slate-300">—</td>
              <td className="px-6 py-3 text-right font-mono text-sm font-bold text-slate-900">
                {moyenne.toFixed(2)}
              </td>
            </tr>
          )}
        </tbody>
      </table>

      {/* Footer — Mention + Classement */}
      {hasFooter && (
        <div
          className={`grid grid-cols-1 gap-3 border-t border-slate-200 bg-slate-50/80 px-6 py-4 ${
            hasMention && hasRanking ? 'sm:grid-cols-2' : ''
          }`}
        >
          {hasMention && (
            <div className="flex min-w-0 items-center justify-between gap-3 rounded-lg border border-slate-200 bg-white px-4 py-3">
              <div>
                <p className="text-xs font-medium text-slate-500">Mention</p>
                <p className="mt-1 text-base font-semibold text-slate-900">{mention}</p>
              </div>
              <CheckCircle2 aria-hidden="true" className="h-5 w-5 flex-shrink-0 text-indigo-500" />
            </div>
          )}

          {hasRanking && (
            <div className="flex min-w-0 items-center justify-between gap-3 rounded-lg border border-slate-200 bg-white px-4 py-3">
              <div>
                <p className="text-xs font-medium text-slate-500">Classement promotion</p>
                <p className="mt-1 font-mono text-base font-semibold text-slate-900">
                  {rang}
                  <span className="font-normal text-slate-400"> / {taillePromotion}</span>
                </p>
              </div>
              <Medal aria-hidden="true" className="h-5 w-5 flex-shrink-0 text-slate-400" />
            </div>
          )}
        </div>
      )}
    </div>
  )
}
