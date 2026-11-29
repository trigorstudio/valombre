<#
  gen-portraits.ps1 — batch portraits PNJ/mobs/boss/races via ImageRouter (meta/muse-image)
  Style « A » bouldergroot validé. AUCUN TEXTE. Fond noir uni pour détourage.
  Sortie : tools\gen\portraits_raw\<id>.jpg (bruts, avant détourage)
#>
$ErrorActionPreference = "Continue"

$envFile = Join-Path $PSScriptRoot "..\.env"
foreach ($line in Get-Content $envFile) {
  if ($line -match '^\s*IMAGEROUTER_API_KEY\s*=\s*(.+?)\s*$') { $key = $Matches[1] }
}
if (-not $key) { Write-Error "IMAGEROUTER_API_KEY vide dans .env" }

$STYLE = "franco-belgian bande dessinee cartoon style, clean expressive ink outlines with playful crosshatching, flat vivid saturated color fills, exaggerated cartoonish proportions, humorous dark fantasy mood, whimsical storybook look, not manga, not anime, not realistic"
$NOTXT = "absolutely no text, no letters, no words, no readable signage, no watermarks, no signatures"
$FRAMING = "waist-up portrait, three-quarter view, body and face turned toward the right side of the frame, gaze directed to the right, isolated single character centered, plain solid pure black background, full head and shoulders visible, nothing cropped"

$PERSOS = @(
  # ---- PNJ ----
  @{ id = "npc_barnabe";    prompt = "jovial fat medieval tavern keeper, huge bushy mustache, stained apron, towel over shoulder, rosy cheeks, warm conspiratorial grin" },
  @{ id = "npc_borin";      prompt = "burly bearded human blacksmith, scarred muscular forearms, soot-stained leather apron, holding a heavy hammer, gruff skeptical expression" },
  @{ id = "npc_malakor";    prompt = "sinister elegant disgraced royal courtier, sharp gaunt features, high violet velvet collar, sly predatory smile, hands steepled, whispering" },
  @{ id = "npc_elara";      prompt = "young herbalist woman, wild hair with leaves and flowers tangled in it, patched shawl, pouches of dried herbs at the belt, gentle but wary eyes" },
  @{ id = "npc_garrick";    prompt = "grizzled scarred mercenary arms master, one milky eye, cropped grey hair, dented sparring armor, wooden practice sword on shoulder, mocking smirk" },
  @{ id = "npc_vespera";    prompt = "mysterious forest witch guardian of thorns, hair woven with living vines and thorns, bark-textured skin patches, piercing green eyes, druidic garb" },
  @{ id = "npc_kaelen";     prompt = "blind old hermit rune watcher, milky white eyes, deep hood, rune-carved wooden staff, long grey beard, serene knowing expression" },
  @{ id = "npc_senechal";   prompt = "stuffy royal chamberlain, stiff upright posture, pinched disdainful face, ceremonial chain of office, quill and ledger clutched, trimmed mustache" },
  # ---- Mobs ----
  @{ id = "mob_meadow_slime";   prompt = "gooey translucent slime monster, half-digested bones and a rusty helmet floating inside its jelly body, drooling pseudopods, dumb hungry look" },
  @{ id = "mob_meadow_wolf";    prompt = "vicious gaunt grey prairie wolf, snarling jaws with yellow fangs, matted fur, hungry amber eyes, lowered threatening stance" },
  @{ id = "mob_forest_goblin";  prompt = "sneaky little goblin cutpurse, huge pointed ears, warty green skin, ragged hood, rusty dagger, bulging stolen coin purse, cowardly greedy grin" },
  @{ id = "mob_forest_spider";  prompt = "giant hairy forest spider rearing up, eight glistening eyes, dripping mandibles, barbed legs, mottled dark carapace" },
  @{ id = "mob_forest_boar";    prompt = "massive bristly wild boar, huge curved tusks, scarred hide, small furious eyes, steam from nostrils, charging stance" },
  # ---- Boss ----
  @{ id = "boss_cave_guardian"; prompt = "huge ancient stone golem guardian, cracked rock body carved with glowing blue runes, moss in the joints, two fist-sized glowing eyes, monumental menacing pose" },
  @{ id = "boss_king_alderic";  prompt = "tyrannical smug king, ornate iron crown, heavy fur mantle, cruel thin smile, jewel-encrusted armor, scepter resting on shoulder, arrogant royal pose" },
  # ---- Races joueur : variantes homme / femme / neutre ----
  @{ id = "race_humain_homme";  prompt = "rugged male human adventurer, stubbled jaw, short messy hair, plain leather armor, cheap short sword, confident grin" },
  @{ id = "race_humain_femme";  prompt = "rugged female human adventurer, sharp confident features, practical tied hair, plain leather armor, cheap short sword, determined smirk" },
  @{ id = "race_humain_neutre"; prompt = "androgynous human adventurer, soft ambiguous features neither clearly masculine nor feminine, tousled shoulder-length hair, plain leather armor, cheap short sword, mysterious gaze" },
  @{ id = "race_elfe_homme";    prompt = "haughty pale male elf adventurer, angular condescending face, long pointed ears, fine layered travel robes, elegant aloof posture" },
  @{ id = "race_elfe_femme";    prompt = "haughty pale female elf adventurer, sharp elegant features, long pointed ears, fine layered travel robes, imperious gaze" },
  @{ id = "race_elfe_neutre";   prompt = "androgynous pale elf adventurer, ethereal ambiguous features, long pointed ears, flowing travel robes, otherworldly aloof gaze" },
  @{ id = "race_orc_homme";     prompt = "brutish green-skinned male orc adventurer, small tusks, crude iron pauldrons, massive fists, confused but happy grin" },
  @{ id = "race_orc_femme";     prompt = "brawny green-skinned female orc adventurer, small tusks, crude iron pauldrons, mohawk braid, fierce friendly grin" },
  @{ id = "race_orc_neutre";    prompt = "androgynous green-skinned orc adventurer, small tusks, crude iron pauldrons, ambiguous sturdy build, curious warm expression" },
  @{ id = "race_nain_homme";    prompt = "stocky male dwarf adventurer, huge braided beard with metal rings, heavy boots, round shield and axe, stubborn defiant stance" },
  @{ id = "race_nain_femme";    prompt = "stocky female dwarf adventurer, thick braided hair with metal rings, heavy boots, round shield and axe, stern determined stance" },
  @{ id = "race_nain_neutre";   prompt = "androgynous young dwarf adventurer, soft ambiguous face with thin braided beard wisps, heavy boots, round shield and axe, stubborn curious look" },
  @{ id = "race_squelette_homme"; prompt = "cheerful undead male skeleton adventurer, cracked skull with glowing green eye sockets, rusty sword too big for its thin bones, jaunty pose" },
  @{ id = "race_squelette_femme"; prompt = "elegant undead female skeleton adventurer, cracked skull with glowing violet eye sockets, tattered noble shawl, thin rapier, poised stance" },
  @{ id = "race_squelette_neutre"; prompt = "mysterious undead skeleton adventurer, smooth ambiguous skull with pale glowing eye sockets, hooded ragged cloak, gentle curious tilt of the head" }
)

$outDir = Join-Path $PSScriptRoot "gen\portraits_raw"
New-Item -ItemType Directory -Force $outDir | Out-Null
$headers = @{ Authorization = "Bearer $key" }

foreach ($p in $PERSOS) {
  $out = Join-Path $outDir "$($p.id).jpg"
  if (Test-Path $out) { Write-Host "SKIP $($p.id)"; continue }
  $body = @{
    prompt = "$($p.prompt), $FRAMING, $STYLE, $NOTXT"
    model = "meta/muse-image"; quality = "auto"; size = "1600x1600"
    response_format = "url"; output_format = "jpeg"
  } | ConvertTo-Json
  try {
    Write-Host "GEN $($p.id)..."
    $res = Invoke-RestMethod -Uri "https://api.imagerouter.io/v1/openai/images/generations" -Method Post -Headers $headers -ContentType "application/json" -Body $body -TimeoutSec 240
    if ($res.data -and $res.data[0].url) {
      Invoke-WebRequest -Uri $res.data[0].url -OutFile $out
      Write-Host "  OK $($p.id)"
    } else {
      Write-Host "  ERR $($p.id): $($res | ConvertTo-Json -Depth 4 -Compress)"
    }
  } catch {
    Write-Host "  FAIL $($p.id): $($_.Exception.Message)"
  }
}
Write-Host "Terminé."
