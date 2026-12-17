$ErrorActionPreference = 'Continue'
$labRoot = Split-Path -Parent $PSScriptRoot
Set-Location -LiteralPath $labRoot
$logPath = Join-Path $labRoot 'evidence/unit-build-checks.txt'
"Lab5_HW verification - $(Get-Date -Format o)" | Set-Content -LiteralPath $logPath
foreach ($homework in 1..3) {
    Push-Location -LiteralPath (Join-Path $labRoot "hw$homework")
    try {
        "HW$homework" | Tee-Object -FilePath $logPath -Append
        npm.cmd test 2>&1 | Tee-Object -FilePath $logPath -Append
        if ($LASTEXITCODE -ne 0) { throw "HW$homework tests failed" }
        if ($homework -eq 2) {
            npm.cmd run typecheck 2>&1 | Tee-Object -FilePath $logPath -Append
            if ($LASTEXITCODE -ne 0) { throw 'HW2 typecheck failed' }
        }
        npm.cmd run build 2>&1 | Tee-Object -FilePath $logPath -Append
        if ($LASTEXITCODE -ne 0) { throw "HW$homework build failed" }
    } finally { Pop-Location }
}
$env:MONGOMS_SYSTEM_BINARY = (Resolve-Path -LiteralPath 'hw1/node_modules/.cache/mongodb-memory-server/mongod-x64-win32-8.2.6.exe').Path
$env:MONGOMS_VERSION = '8.2.6'
npm.cmd run test:concurrency:memory --prefix hw1 2>&1 | Tee-Object -FilePath $logPath -Append
if ($LASTEXITCODE -ne 0) { throw 'HW1 Replica Set concurrency failed' }
$env:PLAYWRIGHT_BASE_URL = 'http://127.0.0.1:4301'
npm.cmd run test:browser --prefix hw1 2>&1 | Tee-Object -FilePath $logPath -Append
if ($LASTEXITCODE -ne 0) { throw 'HW1 browser tests failed' }
