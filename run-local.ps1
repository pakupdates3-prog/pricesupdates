# Keeps the local server running: if it stops or crashes it starts again after 5 seconds.
# The auto-import continues by itself each time (its state is saved on disk).
# Use: open PowerShell in this folder and run  .\run-local.ps1   (close the window to stop everything)
Set-Location $PSScriptRoot
while ($true) {
  npm.cmd run dev
  Write-Host "Server stopped. Starting again in 5 seconds (close this window to stop)..." -ForegroundColor Yellow
  Start-Sleep -Seconds 5
}
