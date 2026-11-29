<# rembg-test.ps1 — test bria/remove-background sur un jpg local -> png transparent #>
param([string]$inFile = "gen\test_elfe_archere.jpg", [string]$outFile = "gen\test_elfe_rembg.png")
$envFile = Join-Path $PSScriptRoot "..\.env"
foreach ($line in Get-Content $envFile) {
  if ($line -match '^\s*IMAGEROUTER_API_KEY\s*=\s*(.+?)\s*$') { $key = $Matches[1] }
}
$path = Join-Path $PSScriptRoot $inFile
$b64 = [Convert]::ToBase64String([IO.File]::ReadAllBytes($path))
$body = @{
  model = "bria/remove-background"
  image = "data:image/jpeg;base64,$b64"
  response_format = "url"; output_format = "png"
} | ConvertTo-Json
$res = Invoke-RestMethod -Uri "https://api.imagerouter.io/v1/openai/images/generations" -Method Post -Headers @{ Authorization = "Bearer $key" } -ContentType "application/json" -Body $body -TimeoutSec 240
$res | ConvertTo-Json -Depth 4 -Compress | Write-Host
if ($res.data -and $res.data[0].url) {
  Invoke-WebRequest -Uri $res.data[0].url -OutFile (Join-Path $PSScriptRoot $outFile)
  Write-Host "saved $outFile"
}
