$envFile = Join-Path $PSScriptRoot "..\.env"
foreach ($line in Get-Content $envFile) {
  if ($line -match '^\s*IMAGEROUTER_API_KEY\s*=\s*(.+?)\s*$') { $key = $Matches[1] }
}
$raw = Invoke-WebRequest -Uri "https://api.imagerouter.io/v3/models?output_modalities=image&fields=id,pricing,supported_parameters,parameters" -Headers @{ Authorization = "Bearer $key" } -TimeoutSec 60
$raw.Content.Substring(0, [Math]::Min(12000, $raw.Content.Length))
