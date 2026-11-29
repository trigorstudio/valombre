<#
  gen-zones.ps1 — décors de zones via ImageRouter (meta/muse-image)
  Meme style « A » que les portraits. AUCUN TEXTE. Scene vide (aucun personnage).
  Sortie : tools\gen\zones_raw\<id>.jpg
#>
$ErrorActionPreference = "Continue"

$envFile = Join-Path $PSScriptRoot "..\.env"
foreach ($line in Get-Content $envFile) {
  if ($line -match '^\s*IMAGEROUTER_API_KEY\s*=\s*(.+?)\s*$') { $key = $Matches[1] }
}
if (-not $key) { Write-Error "IMAGEROUTER_API_KEY vide dans .env" }

$STYLE = "franco-belgian bande dessinee cartoon style, clean expressive ink outlines with playful crosshatching, flat vivid saturated color fills, exaggerated cartoonish proportions, humorous dark fantasy mood, whimsical storybook look, not manga, not anime, not realistic"
$NOTXT = "absolutely no text, no letters, no words, no readable signage, no watermarks, no signatures"
$FRAMING = "wide establishing shot, side-scrolling 2D game background, ground line running along the bottom fifth of the frame, characters can walk left to right, completely empty scene, no characters, no people, no creatures, no animals, atmospheric depth with layered background"

$ZONES = @(
  @{ id = "zone_meadow";  prompt = "sunny windswept tall-grass prairie, golden wildflowers, scattered weathered standing stones, a crooked wooden fence, rolling green hills, distant mountains, big dramatic clouds" },
  @{ id = "zone_forest";  prompt = "dark twisted ancient forest, gnarled mossy oaks, thick thorny underbrush, shafts of pale green light through the canopy, hanging vines, glowing mushrooms, ominous shadows" },
  @{ id = "zone_village"; prompt = "quirky medieval village square, crooked timber-frame houses with wonky chimneys, a stone well, market stalls with striped awnings, cobblestones, laundry lines, late afternoon light" },
  @{ id = "zone_castle";  prompt = "grand gloomy royal castle throne hall, massive stone columns, tattered red banners, tall gothic windows with cold light, a golden throne on a raised dais, suits of armor, braziers" },
  @{ id = "zone_cave";    prompt = "vast underground cavern, jagged obsidian rock walls, glowing blue rune carvings, stalactites, veins of luminous crystal, an ancient stone vault door with a keyhole, eerie mist" },
  @{ id = "title_bg";     prompt = "epic panoramic dark fantasy landscape at dusk, a brooding castle silhouette on a hill, twisted forest, misty meadow, a tiny winding path with lanterns, moody purple and amber sky" }
)

$outDir = Join-Path $PSScriptRoot "gen\zones_raw_wide"
New-Item -ItemType Directory -Force $outDir | Out-Null
$headers = @{ Authorization = "Bearer $key" }

foreach ($z in $ZONES) {
  $out = Join-Path $outDir "$($z.id).jpg"
  if (Test-Path $out) { Write-Host "SKIP $($z.id)"; continue }
  $body = @{
    prompt = "$($z.prompt), $FRAMING, $STYLE, $NOTXT"
    model = "meta/muse-image"; quality = "auto"; size = "2048x1152"
    response_format = "url"; output_format = "jpeg"
  } | ConvertTo-Json
  try {
    Write-Host "GEN $($z.id)..."
    $res = Invoke-RestMethod -Uri "https://api.imagerouter.io/v1/openai/images/generations" -Method Post -Headers $headers -ContentType "application/json" -Body $body -TimeoutSec 240
    if ($res.data -and $res.data[0].url) {
      Invoke-WebRequest -Uri $res.data[0].url -OutFile $out
      Write-Host "  OK $($z.id)"
    } else {
      Write-Host "  ERR $($z.id): $($res | ConvertTo-Json -Depth 4 -Compress)"
    }
  } catch {
    Write-Host "  FAIL $($z.id): $($_.Exception.Message)"
  }
}
Write-Host "Terminé."
