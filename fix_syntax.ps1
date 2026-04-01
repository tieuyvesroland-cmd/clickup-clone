$content = Get-Content "src/pages/Dashboard.tsx"
$content = $content -replace '      )))', '      })}'
Set-Content "src/pages/Dashboard.tsx" -Value $content
Write-Host "Syntax error fixed!"
