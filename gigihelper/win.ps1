# Gigi Helper for Windows, from one PowerShell line in her email (Max, 2026-11-12):
#   $code='GIGI-XXXX-XXXX'; irm https://grateful.gg/gigihelper/win.ps1 | iex
# Downloads her (no admin, nothing to install system-wide), starts her hidden, and her card opens in a small Edge window.
& {
  $ErrorActionPreference = 'Stop'
  # A PC its company locks down runs PowerShell in a mode she can't work in at all, and her line used to end in red
  # errors (2026-12-08). Said plainly instead, before anything else is tried.
  if ([string]$ExecutionContext.SessionState.LanguageMode -ne 'FullLanguage') {
    Write-Host ''
    Write-Host "  Hi, it's Gigi. This PC is locked down by whoever manages it, so I can't set it up." -ForegroundColor Yellow
    Write-Host '  Use your own PC, or ask your IT person to allow it. Reply to my email if you need a hand.' -ForegroundColor Yellow
    Write-Host ''
    return
  }
  $c = ''
  if (Get-Variable -Name code -Scope Global -ErrorAction SilentlyContinue) { $c = [string]$global:code }
  # The bootcamp's own line (grateful.gg/bootcamp/start.ps1) sets this: a Self-Serve bootcamp.
  $selfServe = [bool](Get-Variable -Name gigiSelfServe -Scope Global -ErrorAction SilentlyContinue)
  $zipUrl = if ($env:GIGI_ZIP_URL) { $env:GIGI_ZIP_URL } else { 'https://grateful.gg/gigihelper/Gigi-Helper-Windows.zip' }
  $dir = Join-Path $env:LOCALAPPDATA 'Gigi Helper'
  $app = Join-Path $dir 'app'

  Write-Host ''
  Write-Host "  Hi, it's Gigi. Getting myself onto your PC..." -ForegroundColor Yellow
  # An older Gigi still running: she stops first, so this one starts clean.
  Get-CimInstance Win32_Process -Filter "Name='powershell.exe'" -ErrorAction SilentlyContinue |
    Where-Object { $_.CommandLine -like '*Gigi Helper\app\gigi.ps1*' } | ForEach-Object { Stop-Process -Id $_.ProcessId -Force -ErrorAction SilentlyContinue }
  Get-CimInstance Win32_Process -Filter "Name='msedge.exe'" -ErrorAction SilentlyContinue |
    Where-Object { $_.CommandLine -like '*Gigi Helper\edge*' } | ForEach-Object { Stop-Process -Id $_.ProcessId -Force -ErrorAction SilentlyContinue }

  [Net.ServicePointManager]::SecurityProtocol = [Net.ServicePointManager]::SecurityProtocol -bor [Net.SecurityProtocolType]::Tls12
  $ProgressPreference = 'SilentlyContinue'
  $null = New-Item -ItemType Directory -Force -Path $dir
  $zip = Join-Path $env:TEMP 'Gigi-Helper-Windows.zip'
  try { Invoke-WebRequest -UseBasicParsing -Uri $zipUrl -OutFile $zip } catch {
    Write-Host "  I couldn't download myself just now. Check you're online, then paste my line again." -ForegroundColor Yellow
    Write-Host ''
    return
  }
  # Unzipped aside and checked before the copy already here is touched: a download that isn't her (a Wi-Fi that shows its
  # own sign-in page) never leaves this PC with half of her.
  $new = Join-Path $dir 'app.new'
  if (Test-Path $new) { Remove-Item $new -Recurse -Force }
  Add-Type -AssemblyName System.IO.Compression.FileSystem
  $good = $false
  try { [IO.Compression.ZipFile]::ExtractToDirectory($zip, $new); $good = Test-Path (Join-Path $new 'gigi.ps1') } catch { }
  Remove-Item $zip -Force -ErrorAction SilentlyContinue
  if (-not $good) {
    Remove-Item $new -Recurse -Force -ErrorAction SilentlyContinue
    Write-Host "  What came down wasn't me. This Wi-Fi may be showing its own sign-in page:" -ForegroundColor Yellow
    Write-Host '  open any web page to sign in to it, then paste my line again.' -ForegroundColor Yellow
    Write-Host ''
    return
  }
  if (Test-Path $app) { Remove-Item $app -Recurse -Force }
  Move-Item $new $app

  $argv = @('-NoProfile', '-ExecutionPolicy', 'Bypass', '-WindowStyle', 'Hidden', '-File', "`"$(Join-Path $app 'gigi.ps1')`"")
  if ($c) { $argv += @('-Code', $c) }
  if ($selfServe) { $argv += '-SelfServe' }
  Start-Process -FilePath 'powershell.exe' -ArgumentList $argv -WindowStyle Hidden
  Write-Host '  Done. Opening now. You can close this window.' -ForegroundColor Yellow
  Write-Host ''
}
