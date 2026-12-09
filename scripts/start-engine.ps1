# Start the sibling RYPTON engine API for local app development.
$EngineRoot = Resolve-Path (Join-Path $PSScriptRoot "..\..\RYPTON")
if (-not (Test-Path (Join-Path $EngineRoot "package.json"))) {
  Write-Error "Engine repo not found at $EngineRoot"
  exit 1
}

$env:RYPTON_API_KEYS = '[{"id":"dev","key":"dev-key-000000000000000000000000"}]'
$env:PORT = "8787"
$env:HOST = "127.0.0.1"
$env:RYPTON_ALLOWED_ORIGINS = "http://localhost:3000,http://127.0.0.1:3000,http://localhost:3001,http://127.0.0.1:3001"

Write-Host "Starting RYPTON API at http://127.0.0.1:8787"
Write-Host "Dev API key: FAKESECRET_a1b2c3d4e5f6g7h8i9j0"
Write-Host "Use the same key in Connect, or click Use local engine defaults."
Set-Location $EngineRoot
npm run dev:api
