# Gigi's bootcamp from ONE PowerShell line (the line a buyer gets by email):
#   $code='GIGI-XXXX-XXXX'; irm https://grateful.gg/bootcamp/start.ps1 | iex
# It puts Gigi's /bootcamp skill into Claude (%USERPROFILE%\.claude\skills\bootcamp), then runs Gigi's own setup
# line, which installs Claude, the kit and the tools. The setup app's line and files are not changed: this only calls them.
& {
  $c = ''
  if (Get-Variable -Name code -Scope Global -ErrorAction SilentlyContinue) { $c = [string]$global:code }
  if ($c -notmatch '^GIGI-[A-Za-z0-9]{4}-[A-Za-z0-9]{4}$') {
    Write-Host ''
    Write-Host "  That line is missing its code. Copy the whole line from Gigi's email, code included, and paste it again." -ForegroundColor Yellow
    Write-Host ''
    return
  }
  $base = if ($env:GIGI_BOOTCAMP_URL) { $env:GIGI_BOOTCAMP_URL } else { 'https://grateful.gg/bootcamp' }
  $helper = if ($env:GIGI_HELPER_WIN_URL) { $env:GIGI_HELPER_WIN_URL } else { 'https://grateful.gg/gigihelper/win.ps1' }
  $dest = if ($env:GIGI_BOOTCAMP_DEST) { $env:GIGI_BOOTCAMP_DEST } else { Join-Path $env:USERPROFILE '.claude\skills\bootcamp' }
  [Net.ServicePointManager]::SecurityProtocol = [Net.ServicePointManager]::SecurityProtocol -bor [Net.SecurityProtocolType]::Tls12
  $ProgressPreference = 'SilentlyContinue'

  # The skill first: quietly, and never in the way of the setup itself.
  $tmp = Join-Path $env:TEMP ('gigi-bootcamp-' + [Guid]::NewGuid().ToString('N'))
  try {
    $null = New-Item -ItemType Directory -Force -Path $tmp
    $zip = Join-Path $tmp 'b.zip'
    Invoke-WebRequest -UseBasicParsing -Uri "$base/gigi-bootcamp.zip" -OutFile $zip
    Add-Type -AssemblyName System.IO.Compression.FileSystem
    [IO.Compression.ZipFile]::ExtractToDirectory($zip, (Join-Path $tmp 'x'))
    $new = Join-Path $tmp 'x\bootcamp'
    $need = 'SKILL.md', 'VERSION', 'scripts\progress.py', 'steps\1-learn.md', 'steps\2-setup.md', 'steps\3-business.md',
            'steps\4-connect.md', 'steps\5-build.md', 'steps\6-run.md', 'reference\week.md'
    $missing = @($need | Where-Object { -not (Test-Path (Join-Path $new $_)) })
    if ($missing.Count -eq 0) {
      $null = New-Item -ItemType Directory -Force -Path (Split-Path $dest)
      $old = "$dest.old"
      if (Test-Path $old) { Remove-Item $old -Recurse -Force }
      if (Test-Path $dest) { Move-Item $dest $old }
      try { Move-Item $new $dest } catch { if (Test-Path $old) { Move-Item $old $dest }; throw }
      if (Test-Path $old) { Remove-Item $old -Recurse -Force -ErrorAction SilentlyContinue }
    }
  } catch { }
  Remove-Item $tmp -Recurse -Force -ErrorAction SilentlyContinue

  try {
    Invoke-Expression (Invoke-RestMethod -UseBasicParsing -Uri $helper)
  } catch {
    Write-Host ''
    Write-Host "  I could not reach Gigi's setup just now. Check you are online, then paste the line again." -ForegroundColor Yellow
    Write-Host ''
    return
  }
  if (Test-Path (Join-Path $dest 'SKILL.md')) {
    Write-Host '  When Gigi says you are ready: open Claude, go to the Code tab, and type /bootcamp' -ForegroundColor Yellow
  } else {
    Write-Host '  One piece did not download. When Gigi says you are ready, open Claude, go to the Code tab, and paste:' -ForegroundColor Yellow
    Write-Host "      Install Gigi's bootcamp from grateful.gg/bootcamp/install" -ForegroundColor Yellow
  }
  Write-Host ''
}
