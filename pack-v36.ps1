$ErrorActionPreference = 'Stop'
Set-Location -LiteralPath $PSScriptRoot
node walk/build-v36-release.mjs
if ($LASTEXITCODE -ne 0) { throw 'Build failed' }
$dir = 'model_detail/v36_hide/release'
$pages = Get-Content -LiteralPath "$dir/files.txt"
$files = @('GDFZ_room_exhibits_v15.html','server/campus-v36.mjs','server/lunch-v36.mjs','walk/titles-v36.js','walk/profile.js','walk/names-v36.js','walk/protocol-v16.js','walk/admin.js','walk/words.js','walk/feedback.js','package.json','package-lock.json','node_modules/ws')
tar.exe -czf GDFZ_v36_release.tar.gz @files -C $dir @pages
if ($LASTEXITCODE -ne 0) { throw 'Archive failed' }
Get-FileHash -Algorithm SHA256 -LiteralPath 'GDFZ_v36_release.tar.gz'