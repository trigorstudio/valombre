import React, { useMemo, useState } from 'react';
import { NPCS, ZONES } from '../game/data/worldData';
import {
  applyDialogueOverrides,
  exportOverridesJson,
  getLocalOverrides,
  ORIGINAL_DIALOGUES,
  saveLocalOverrides,
} from '../game/dialogueOverrides';
import type { DialogueOverrides } from '../game/dialogueOverrides';
import type { RaceId } from '../game/types';
import { RACES } from '../game/data/characterData';
import {
  deleteVoiceLine,
  exportVoicesJson,
  syncVoicesToServer,
  getVoiceBlob,
  playVoiceBlob,
  saveVoiceLine,
  stopVoiceLine,
  voiceKeyForGreeting,
  voiceKeyForOutcome,
} from '../game/voiceLines';

const TIER_LABELS: Record<string, { label: string; color: string }> = {
  crit_success: { label: 'Réussite critique', color: '#D4A853' },
  success: { label: 'Réussite', color: '#7BC97B' },
  fail: { label: 'Échec', color: '#E5989B' },
  crit_fail: { label: 'Échec critique', color: '#C94A4A' },
};

interface ChoiceDraft {
  label: string;
  tag: string;
  outcomes: Record<string, string>;
}

interface NpcDraft {
  greetingByRace: Record<RaceId, string>;
  choices: Record<string, ChoiceDraft>;
}

type Drafts = Record<string, NpcDraft>;

function buildDrafts(): Drafts {
  const drafts: Drafts = {};
  for (const npc of NPCS) {
    drafts[npc.id] = {
      greetingByRace: { ...(npc.greetingByRace as Record<RaceId, string>) },
      choices: Object.fromEntries(
        npc.choices.map((c) => [
          c.id,
          {
            label: c.label,
            tag: c.tag ?? '',
            outcomes: Object.fromEntries(
              Object.entries(c.outcomes).map(([tier, o]) => [tier, o?.narrative ?? ''])
            ),
          },
        ])
      ),
    };
  }
  return drafts;
}

// reconstruit les overrides en ne gardant que ce qui diffère du texte d'origine
function diffDrafts(drafts: Drafts): DialogueOverrides {
  const overrides: DialogueOverrides = {};
  for (const npc of NPCS) {
    const orig = ORIGINAL_DIALOGUES[npc.id];
    const draft = drafts[npc.id];
    if (!orig || !draft) continue;
    const o: DialogueOverrides[string] = {};
    const greetDiff: Partial<Record<RaceId, string>> = {};
    for (const race of Object.keys(draft.greetingByRace) as RaceId[]) {
      if (draft.greetingByRace[race] !== orig.greetingByRace?.[race]) {
        greetDiff[race] = draft.greetingByRace[race];
      }
    }
    if (Object.keys(greetDiff).length) o.greetingByRace = greetDiff;
    const choiceDiff: NonNullable<typeof o.choices> = {};
    for (const [cid, cd] of Object.entries(draft.choices)) {
      const oc = orig.choices?.[cid];
      if (!oc) continue;
      const co: NonNullable<typeof choiceDiff>[string] = {};
      if (cd.label !== oc.label) co.label = cd.label;
      if (cd.tag !== (oc.tag ?? '')) co.tag = cd.tag;
      const outDiff: Record<string, { narrative: string }> = {};
      for (const [tier, txt] of Object.entries(cd.outcomes)) {
        if (txt !== (oc.outcomes?.[tier]?.narrative ?? '')) outDiff[tier] = { narrative: txt };
      }
      if (Object.keys(outDiff).length) co.outcomes = outDiff;
      if (co.label || co.tag !== undefined || co.outcomes) choiceDiff[cid] = co;
    }
    if (Object.keys(choiceDiff).length) o.choices = choiceDiff;
    if (o.greetingByRace || o.choices) overrides[npc.id] = o;
  }
  return overrides;
}

// nombre de répliques parlées du personnage : salutations par race + issues de chaque choix
function countDialogueLines(npc: (typeof NPCS)[number]): number {
  let n = Object.values(npc.greetingByRace ?? {}).filter((t) => t?.trim()).length;
  for (const c of npc.choices ?? []) {
    n += Object.values(c.outcomes ?? {}).filter((o) => o?.narrative?.trim()).length;
  }
  return n;
}

const NodeBox: React.FC<{ title: string; sub?: string; color?: string; children: React.ReactNode }> = ({
  title,
  sub,
  color = '#D4A853',
  children,
}) => (
  <div className="rounded-xl bg-[#15171E] border border-[#F2EDE4]/15 overflow-hidden">
    <div className="px-4 py-2 bg-[#1B1E28] border-b border-[#F2EDE4]/10 flex items-baseline gap-2">
      <span className="font-display text-sm font-bold" style={{ color }}>
        {title}
      </span>
      {sub && <span className="text-[10px] text-[#A59D8E] font-mono-num">{sub}</span>}
    </div>
    <div className="p-3 space-y-3">{children}</div>
  </div>
);

// enregistrement micro d'une ligne : ⏺ enregistrer / ▶ écouter / ✕ supprimer
const VoiceRecorder: React.FC<{ voiceKey: string }> = ({ voiceKey }) => {
  const [hasVoice, setHasVoice] = useState(false);
  const [recording, setRecording] = useState(false);
  const [playing, setPlaying] = useState(false);
  const recRef = React.useRef<MediaRecorder | null>(null);
  const chunksRef = React.useRef<Blob[]>([]);

  React.useEffect(() => {
    let alive = true;
    getVoiceBlob(voiceKey).then((b) => {
      if (alive) setHasVoice(Boolean(b));
    });
    return () => {
      alive = false;
    };
  }, [voiceKey]);

  const startRecording = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const mr = new MediaRecorder(stream);
      chunksRef.current = [];
      mr.ondataavailable = (e) => {
        if (e.data.size > 0) chunksRef.current.push(e.data);
      };
      mr.onstop = async () => {
        stream.getTracks().forEach((t) => t.stop());
        const blob = new Blob(chunksRef.current, { type: mr.mimeType || 'audio/webm' });
        if (blob.size > 0) {
          await saveVoiceLine(voiceKey, blob);
          setHasVoice(true);
          await syncVoicesToServer();
        }
      };
      recRef.current = mr;
      mr.start();
      setRecording(true);
    } catch {
      // micro refusé ou indisponible
    }
  };

  const stopRecording = () => {
    recRef.current?.stop();
    recRef.current = null;
    setRecording(false);
  };

  const handlePlay = async () => {
    if (playing) {
      stopVoiceLine();
      setPlaying(false);
      return;
    }
    const blob = await getVoiceBlob(voiceKey);
    if (!blob) return;
    const audio = await playVoiceBlob(blob);
    if (audio) {
      setPlaying(true);
      audio.addEventListener('ended', () => setPlaying(false), { once: true });
    }
  };

  const handleDelete = async () => {
    stopVoiceLine();
    await deleteVoiceLine(voiceKey);
    setHasVoice(false);
    await syncVoicesToServer();
  };

  const btn =
    'px-1.5 py-0.5 rounded border text-[10px] transition-colors cursor-pointer disabled:opacity-40';
  return (
    <span className="inline-flex items-center gap-1 ml-auto">
      {hasVoice && <span className="w-1.5 h-1.5 rounded-full bg-[#7BC97B]" title="Voix enregistrée" />}
      {recording ? (
        <button
          type="button"
          onClick={stopRecording}
          className={`${btn} border-[#C94A4A] bg-[#C94A4A]/20 text-[#F59898] animate-pulse`}
          title="Arrêter l'enregistrement"
        >
          ■ stop
        </button>
      ) : (
        <button
          type="button"
          onClick={startRecording}
          className={`${btn} border-[#F2EDE4]/20 text-[#D1C9BA] hover:text-[#F59898] hover:border-[#C94A4A]/60`}
          title={hasVoice ? 'Réenregistrer la voix' : 'Enregistrer la voix au micro'}
        >
          ⏺
        </button>
      )}
      <button
        type="button"
        disabled={!hasVoice || recording}
        onClick={handlePlay}
        className={`${btn} border-[#F2EDE4]/20 ${
          playing ? 'border-[#7BC97B]/70 text-[#7BC97B]' : 'text-[#D1C9BA] hover:text-[#7BC97B]'
        }`}
        title={playing ? 'Arrêter la lecture' : 'Écouter la voix enregistrée'}
      >
        {playing ? '⏸' : '▶'}
      </button>
      <button
        type="button"
        disabled={!hasVoice || recording}
        onClick={handleDelete}
        className={`${btn} border-[#F2EDE4]/20 text-[#A59D8E] hover:text-[#F59898]`}
        title="Supprimer la voix"
      >
        ✕
      </button>
    </span>
  );
};

const Field: React.FC<{
  label: string;
  original: string;
  value: string;
  multiline?: boolean;
  voiceKey?: string;
  onChange: (v: string) => void;
}> = ({ label, original, value, multiline = true, voiceKey, onChange }) => {
  const changed = value !== original;
  return (
    <div className="space-y-1">
      <div className="flex items-center gap-2">
        <span className="text-[11px] font-semibold text-[#D1C9BA]">{label}</span>
        {changed && (
          <span className="text-[9px] px-1.5 py-0.5 rounded bg-[#D4A853]/20 text-[#D4A853]">
            modifié
          </span>
        )}
        {voiceKey && <VoiceRecorder voiceKey={voiceKey} />}
      </div>
      {original !== value && (
        <p className="text-[11px] text-[#A59D8E] italic bg-[#0D0E12] rounded p-2 border border-[#F2EDE4]/10 whitespace-pre-wrap">
          <span className="not-italic font-semibold text-[#8B8171]">Ancien : </span>
          {original}
        </p>
      )}
      {multiline ? (
        <textarea
          value={value}
          onChange={(e) => onChange(e.target.value)}
          rows={Math.min(8, Math.max(2, value.split('\n').length + 1))}
          className={`w-full px-3 py-2 rounded-lg bg-[#0D0E12] border text-xs leading-relaxed text-[#F2EDE4] focus:outline-none resize-y ${
            changed ? 'border-[#D4A853]/60' : 'border-[#F2EDE4]/15 focus:border-[#D4A853]/50'
          }`}
        />
      ) : (
        <input
          type="text"
          value={value}
          onChange={(e) => onChange(e.target.value)}
          className={`w-full px-3 py-1.5 rounded-lg bg-[#0D0E12] border text-xs text-[#F2EDE4] focus:outline-none ${
            changed ? 'border-[#D4A853]/60' : 'border-[#F2EDE4]/15 focus:border-[#D4A853]/50'
          }`}
        />
      )}
    </div>
  );
};

export const AdminPanel: React.FC<{ onClose: () => void }> = ({ onClose }) => {
  const [drafts, setDrafts] = useState<Drafts>(buildDrafts);
  const [selectedId, setSelectedId] = useState(NPCS[0]?.id ?? '');
  const [savedAt, setSavedAt] = useState<number | null>(null);

  const modifiedIds = useMemo(() => {
    const o = diffDrafts(drafts);
    return new Set(Object.keys(o));
  }, [drafts]);

  const npc = NPCS.find((n) => n.id === selectedId);
  const draft = drafts[selectedId];
  const orig = ORIGINAL_DIALOGUES[selectedId];

  const patch = (npcId: string, p: Partial<NpcDraft>) =>
    setDrafts((d) => ({ ...d, [npcId]: { ...d[npcId], ...p } }));

  const handleSave = () => {
    const overrides = diffDrafts(drafts);
    saveLocalOverrides(overrides);
    applyDialogueOverrides(overrides);
    // restaure les textes d'origine sur les PNJ dont l'override a été retiré
    for (const n of NPCS) {
      if (overrides[n.id]) continue;
      const og = ORIGINAL_DIALOGUES[n.id];
      if (og?.greetingByRace) Object.assign(n.greetingByRace, og.greetingByRace);
      if (og?.choices) {
        for (const c of n.choices) {
          const oc = og.choices[c.id];
          if (!oc) continue;
          if (oc.label) c.label = oc.label;
          if (oc.tag !== undefined) c.tag = oc.tag;
          if (oc.outcomes) {
            for (const [tier, oo] of Object.entries(oc.outcomes)) {
              const out = c.outcomes[tier as keyof typeof c.outcomes];
              if (out && oo.narrative) out.narrative = oo.narrative;
            }
          }
        }
      }
    }
    setSavedAt(Date.now());
  };

  const handleExport = () => {
    exportOverridesJson(diffDrafts(drafts));
  };

  const handleResetNpc = () => {
    const og = orig;
    if (!og) return;
    patch(selectedId, {
      greetingByRace: { ...(og.greetingByRace as Record<RaceId, string>) },
      choices: Object.fromEntries(
        Object.entries(og.choices ?? {}).map(([cid, oc]) => [
          cid,
          {
            label: oc.label ?? '',
            tag: oc.tag ?? '',
            outcomes: Object.fromEntries(
              Object.entries(oc.outcomes ?? {}).map(([t, o]) => [t, o?.narrative ?? ''])
            ),
          },
        ])
      ),
    });
  };

  return (
    <div className="fixed inset-0 z-[60] bg-[#0D0E12] text-[#F2EDE4] flex flex-col">
      <header className="px-5 py-3 bg-[#101218] border-b border-[#D4A853]/25 flex flex-wrap items-center gap-3">
        <h1 className="font-display text-lg font-bold text-[#D4A853]">Mode Admin · Dialogues</h1>
        <span className="text-xs text-[#A59D8E]">
          {modifiedIds.size} PNJ modifié{modifiedIds.size > 1 ? 's' : ''}
        </span>
        <div className="ml-auto flex items-center gap-2">
          {savedAt && (
            <span className="text-xs text-[#7BC97B]">Sauvegardé {new Date(savedAt).toLocaleTimeString()}</span>
          )}
          <button
            type="button"
            onClick={handleResetNpc}
            className="px-3 py-1.5 rounded-lg border border-[#C94A4A]/50 text-xs text-[#E5989B] hover:bg-[#C94A4A]/10 cursor-pointer"
          >
            Réinitialiser ce PNJ
          </button>
          <button
            type="button"
            onClick={handleExport}
            title="Télécharge dialogue-overrides.json — déposez-le dans public/ pour l'intégrer au jeu"
            className="px-3 py-1.5 rounded-lg border border-[#F2EDE4]/20 text-xs text-[#D1C9BA] hover:text-[#F2EDE4] cursor-pointer"
          >
            Exporter JSON
          </button>
          <button
            type="button"
            onClick={() => exportVoicesJson()}
            title="Télécharge dialogue-voices.json (voix enregistrées) — déposez-le dans public/ pour publier les voix"
            className="px-3 py-1.5 rounded-lg border border-[#7BC97B]/40 text-xs text-[#7BC97B] hover:bg-[#7BC97B]/10 cursor-pointer"
          >
            Exporter voix
          </button>
          <button
            type="button"
            onClick={handleSave}
            className="px-4 py-1.5 rounded-lg bg-[#D4A853] text-[#0D0E12] font-semibold text-xs hover:bg-[#E2BC6E] cursor-pointer"
          >
            Sauvegarder
          </button>
          <button
            type="button"
            onClick={onClose}
            className="px-3 py-1.5 rounded-lg border border-[#F2EDE4]/20 text-xs text-[#D1C9BA] hover:text-[#F2EDE4] cursor-pointer"
          >
            Fermer
          </button>
        </div>
      </header>

      <div className="flex-1 min-h-0 flex">
        {/* Liste des PNJ */}
        <aside className="w-64 shrink-0 border-r border-[#F2EDE4]/10 overflow-y-auto">
          {Object.entries(ZONES).map(([zoneId, zone]) => {
            const zoneNpcs = NPCS.filter((n) => n.zoneId === zoneId);
            if (!zoneNpcs.length) return null;
            return (
              <div key={zoneId}>
                <div className="px-4 pt-3 pb-1 text-[10px] uppercase tracking-wider text-[#8B8171]">
                  {zone.name}
                </div>
                {zoneNpcs.map((n) => (
                  <button
                    key={n.id}
                    type="button"
                    onClick={() => setSelectedId(n.id)}
                    className={`w-full text-left px-4 py-2 text-xs flex items-center gap-2 cursor-pointer ${
                      n.id === selectedId
                        ? 'bg-[#1E212B] text-[#D4A853]'
                        : 'text-[#D1C9BA] hover:bg-[#15171E]'
                    }`}
                  >
                    <span
                      className="w-2 h-2 rounded-full shrink-0"
                      style={{ background: n.tokenColor }}
                    />
                    <span className="truncate">{n.name}</span>
                    <span
                      className="ml-auto text-[10px] font-mono-num text-[#8B8171] shrink-0"
                      title={`${countDialogueLines(n)} répliques possibles`}
                    >
                      {countDialogueLines(n)}
                    </span>
                    {modifiedIds.has(n.id) && (
                      <span className="text-[9px] text-[#D4A853] shrink-0">●</span>
                    )}
                  </button>
                ))}
              </div>
            );
          })}
        </aside>

        {/* Arbre nodal du PNJ sélectionné */}
        {npc && draft && orig && (
          <main className="flex-1 min-w-0 overflow-y-auto p-5 space-y-0">
            <NodeBox title={npc.name} sub={`${npc.id} · ${npc.role}`} color="#F2EDE4">
              <NodeBox title="Salutation" sub="greetingByRace">
                {(RACES as { id: RaceId; name: string }[]).map((race) => (
                  <Field
                    key={race.id}
                    label={`Si le héros est ${race.name}`}
                    original={orig.greetingByRace?.[race.id] ?? ''}
                    value={draft.greetingByRace[race.id]}
                    voiceKey={voiceKeyForGreeting(selectedId, race.id)}
                    onChange={(v) =>
                      patch(selectedId, {
                        greetingByRace: { ...draft.greetingByRace, [race.id]: v },
                      })
                    }
                  />
                ))}
              </NodeBox>
            </NodeBox>

            {/* Choix : nœuds enfants reliés */}
            <div className="ml-6 border-l-2 border-[#D4A853]/30 pl-5 space-y-5 py-5">
              {npc.choices.map((choice) => {
                const cd = draft.choices[choice.id];
                const oc = orig.choices?.[choice.id];
                if (!cd || !oc) return null;
                return (
                  <div key={choice.id} className="relative">
                    <div className="absolute -left-5 top-5 w-5 h-0.5 bg-[#D4A853]/30" />
                    <NodeBox
                      title={`Choix : ${choice.id}`}
                      sub={choice.rollStat ? `D20 ${choice.rollStat.toUpperCase()} · DD ${choice.dc}` : 'sans jet'}
                    >
                      <Field
                        label="Libellé du choix"
                        original={oc.label ?? ''}
                        value={cd.label}
                        multiline={false}
                        onChange={(v) =>
                          patch(selectedId, {
                            choices: { ...draft.choices, [choice.id]: { ...cd, label: v } },
                          })
                        }
                      />
                      <Field
                        label="Tag"
                        original={oc.tag ?? ''}
                        value={cd.tag}
                        multiline={false}
                        onChange={(v) =>
                          patch(selectedId, {
                            choices: { ...draft.choices, [choice.id]: { ...cd, tag: v } },
                          })
                        }
                      />

                      <div className="ml-4 border-l-2 border-[#F2EDE4]/15 pl-4 space-y-4 pt-2">
                        {Object.entries(cd.outcomes).map(([tier, text]) => {
                          const meta = TIER_LABELS[tier] ?? { label: tier, color: '#A59D8E' };
                          return (
                            <div key={tier} className="relative">
                              <div className="absolute -left-4 top-4 w-4 h-0.5 bg-[#F2EDE4]/15" />
                              <div
                                className="text-[10px] font-bold uppercase tracking-wider mb-1"
                                style={{ color: meta.color }}
                              >
                                {meta.label}
                              </div>
                              <Field
                                label="Texte du résultat"
                                original={oc.outcomes?.[tier]?.narrative ?? ''}
                                value={text}
                                voiceKey={voiceKeyForOutcome(selectedId, choice.id, tier)}
                                onChange={(v) =>
                                  patch(selectedId, {
                                    choices: {
                                      ...draft.choices,
                                      [choice.id]: {
                                        ...cd,
                                        outcomes: { ...cd.outcomes, [tier]: v },
                                      },
                                    },
                                  })
                                }
                              />
                            </div>
                          );
                        })}
                      </div>
                    </NodeBox>
                  </div>
                );
              })}
            </div>
          </main>
        )}
      </div>

      <footer className="px-5 py-2 bg-[#101218] border-t border-[#F2EDE4]/10 text-[10px] text-[#8B8171]">
        Sauvegarder = stockage local + appliqué en jeu immédiatement · Exporter JSON → déposez le
        fichier dans public/dialogue-overrides.json pour l'intégrer au jeu publié · ⏺ enregistre ta
        voix par ligne — écrites automatiquement dans public/dialogue-voices.json par le
        serveur dev à chaque enregistrement/suppression · Désactiver :
        ADMIN_ENABLED = false dans src/game/dialogueOverrides.ts
      </footer>
    </div>
  );
};
