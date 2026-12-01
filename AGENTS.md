# Commandes de vérification

- `npm run lint` : vérifie les types TypeScript.
- `npm test` : lance les tests unitaires du moteur de jeu.
- `npm run build` : compile la version production.
- `npm run dev` : lance le jeu sur http://localhost:3000/.

## Effets spéciaux (src/game/fx.ts)

- Moteur DOM + Web Animations API adapté de bouldergroot v1 (spellfx.ts). Couche `.fxlayer` unique fixed z-90 sur document.body, coordonnées viewport directes.
- Éléments : fire/ice/holy/shadow/poison/nature/sonic/arcane/lightning/phys/heal/gold/blood — palettes `--fx1/2/3`, particules typées (shard, ember, mote, note, leaf, drop, star, smoke, trail) dans index.css.
- API : `burst` (impact par élément), `projectile`/`skyfall` (renvoient durée de vol — dégâts à l'impact), `slash` (croix si crit), `lunge`, `healFx`, `dodgeFx`, `shake`, `floatText` (+/- récompenses), `goldBurst`.
- Branché : AutobattlerModal (chaque log de combat), D20RollCard (crit success/fail au settle), DialogueModal + TrapModal (fireOutcomeFx parse deltaSummary : segments + en or, - en rouge).
- Test headless : rAF bridé + timeouts removeAfter effacent les nœuds avant capture — pour preuve visuelle, créer des nœuds figés sans animation.

## Portraits générés (ImageRouter / muse)

- `tools/gen-portraits.ps1` : batch de génération via ImageRouter `meta/muse-image`, 1600x1600, style « test A » validé (pen & ink, crosshatching, muted fills, rim light, dark moody graphic novel). Prompts = sujet + `waist-up portrait, isolated, solid pure black background` pour détourage. Sortie brute : `tools/gen/portraits_raw/<id>.jpg`.
- `tools/detour.py` : détourage PIL (luminance → alpha, seuil 18/60, blur 1.2, rognage, max 900px haut) → `public/assets/portraits/<id>.png`.
- `.env` racine : `IMAGEROUTER_API_KEY` (gitignoré).
- Câblage : `BustPortrait` charge `/assets/portraits/<npcId|race_<race>>.png` en `object-contain object-bottom` par-dessus ; repli SVG tant que l'image n'est pas chargée. IDs = `npc_*`, `mob_*`, `boss_*`, `race_*`.
- Relancer le script = SKIP des images déjà présentes ; pour régénérer, supprimer le .jpg brut.

## Effets ASSET BOOK (src/game/vfx.ts)

- Lib d'effets canvas du repo `trigorstudio/assetbook` : `public/fx/core.js` (runtime, patché avec backdrop `none`) + `public/fx/effects/<id>.js` (61 effets, chargés à la demande via `<script>`).
- `src/game/vfxManifest.ts` : manifeste généré depuis les meta.json (durée, couleurs, instants/positions d'impact). Scène logique 320x180, attaquant ~x8%, cible ~x92%.
- `playFx(id, {target, from?, flip?, colors?, size?, maxImpactMs?})` → canvas overlay dans `#vfxlayer` (z-90), renvoie les ms jusqu'au 1er impact. `from` = canvas étiré attaquant→cible (projectiles) ; `flip` = attaque ennemie droite→gauche.
- `attackLaunchVfx`/`attackImpactVfx` (dans vfx.ts) : correspondance `FxElem` → pools d'effets (SPAN_FX = projectiles, LEGENDARY_FX = crits). Branché dans AutobattlerModal : `impactDelay` = vrai impact de l'effet ; `clearVfx()` au démontage.
- Clone local de référence : `../assetbook-ref` (hors repo).
