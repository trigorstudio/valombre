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
