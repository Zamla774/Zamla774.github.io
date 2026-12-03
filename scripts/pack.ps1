# Packs the Dopamine SMP website into a zip, leaving out generated folders.
$ErrorActionPreference = 'Stop'

$src = 'C:\Users\WELCOME\.config\freebuff-desktop\local-projects\f6783018-e538-4e54-8160-33669bf83765'
$tmp = Join-Path $env:TEMP 'dopamine-smp-pack'
$stage = Join-Path $tmp 'dopamine-smp'
$out = Join-Path $src 'dopamine-smp-website.zip'

if (Test-Path $tmp) { Remove-Item $tmp -Recurse -Force }
New-Item -ItemType Directory -Path $stage -Force | Out-Null

robocopy $src $stage /E /XD node_modules dist .wrangler .freebuff .cloud-attachments ".git" "Flappy sky" /XF *.zip /NFL /NDL /NJH /NJS /R:1 /W:1 | Out-Null
if ($LASTEXITCODE -ge 8) { throw "robocopy failed with exit code $LASTEXITCODE" }

if (Test-Path $out) { Remove-Item $out -Force }
# bsdtar writes the zip and tolerates every file timestamp; Compress-Archive
# fails on timestamps outside the zip format's range.
& (Join-Path $env:SystemRoot 'System32\tar.exe') -a -c -f $out -C $tmp 'dopamine-smp'
if ($LASTEXITCODE -ne 0) { throw "tar failed with exit code $LASTEXITCODE" }
$global:LASTEXITCODE = 0

$zip = Get-Item $out
Write-Output ("ZIP: " + $zip.FullName)
Write-Output ("SIZE_KB: " + [math]::Round($zip.Length / 1KB, 1))
Add-Type -AssemblyName System.IO.Compression.FileSystem
$entries = [System.IO.Compression.ZipFile]::OpenRead($out).Entries
Write-Output ("FILES: " + $entries.Count)
$entries | Select-Object -First 400 | ForEach-Object { Write-Output $_.FullName }
