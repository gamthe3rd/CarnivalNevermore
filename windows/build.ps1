$ErrorActionPreference="Stop"
Push-Location $PSScriptRoot
try {
New-Item -ItemType Directory -Force ../outputs | Out-Null
node ../build.cjs
if ($LASTEXITCODE) { throw "HTML build failed" }
$resources = @("Microsoft.Web.WebView2.Core.dll","Microsoft.Web.WebView2.WinForms.dll","WebView2Loader.dll","LICENSE.txt","NOTICE.txt") | ForEach-Object { "/resource:$_,$_" }
& "$env:windir\Microsoft.NET\Framework64\v4.0.30319\csc.exe" /nologo /platform:x64 /t:winexe /out:../outputs/CarnivalNevermore06.exe /r:Microsoft.Web.WebView2.Core.dll /r:Microsoft.Web.WebView2.WinForms.dll /resource:../outputs/CarnivalNevermore06.html,CarnivalNevermore.html @resources Host.cs
if ($LASTEXITCODE) { throw "Windows build failed" }


} finally { Pop-Location }
