param(
  [Parameter(Mandatory=$true)]
  [string]$RepoUrl
)

$ErrorActionPreference = "Stop"
Write-Host "Configurando rama main y remoto origin..." -ForegroundColor Green
git branch -M main
$existingRemote = git remote
if ($existingRemote -contains "origin") {
  git remote set-url origin $RepoUrl
} else {
  git remote add origin $RepoUrl
}
Write-Host "Subiendo proyecto a GitHub (si Windows solicita acceso, inicia sesion en tu cuenta)..." -ForegroundColor Cyan
git push -u origin main
Write-Host "Listo. Ahora activa GitHub Pages (Settings -> Pages -> GitHub Actions) y conecta este repo en Cloudflare Pages (Build: npm run build, Output: dist)." -ForegroundColor Green
