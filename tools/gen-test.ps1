<# gen-test.ps1 — test unitaire de style (archère elfe) #>
$envFile = Join-Path $PSScriptRoot "..\.env"
foreach ($line in Get-Content $envFile) {
  if ($line -match '^\s*IMAGEROUTER_API_KEY\s*=\s*(.+?)\s*$') { $key = $Matches[1] }
}
$STYLE = "franco-belgian bande dessinee cartoon style, clean expressive ink outlines with playful crosshatching, flat vivid saturated color fills, exaggerated cartoonish proportions, humorous dark fantasy mood, whimsical storybook look, not manga, not anime, not realistic"
$NOTXT = "absolutely no text, no letters, no words, no readable signage, no watermarks, no signatures"
$FRAMING = "waist-up portrait, three-quarter view, body and face turned toward the right side of the frame, gaze directed to the right, isolated single character centered, plain solid pure black background, full head and shoulders visible, nothing cropped"
$prompt = "nimble female elf archer adventurer, long pointed ears, hooded green cloak, quiver of arrows on her back, curved wooden bow in hand, sly playful smirk"
$body = @{
  prompt = "$prompt, $FRAMING, $STYLE, $NOTXT"
  model = "meta/muse-image"; quality = "auto"; size = "1600x1600"
  response_format = "url"; output_format = "jpeg"
} | ConvertTo-Json
$res = Invoke-RestMethod -Uri "https://api.imagerouter.io/v1/openai/images/generations" -Method Post -Headers @{ Authorization = "Bearer $key" } -ContentType "application/json" -Body $body -TimeoutSec 240
Invoke-WebRequest -Uri $res.data[0].url -OutFile (Join-Path $PSScriptRoot "gen\test_elfe_archere.jpg")
Write-Host "done"
