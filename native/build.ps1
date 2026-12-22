$ErrorActionPreference='Stop'
Set-Location (Split-Path -Parent $PSScriptRoot)
if ((git branch --show-current) -ne 'beta' -or !(Test-Path dist/studio/index.html)) { throw 'Build and package beta first' }
$version='1.0.4402.50'
$archive=".tmp/webview-$version.zip"
$id=[guid]::NewGuid().ToString("N").Substring(0,10)
$dir=".tmp\desktop-$id"
$sdk=".tmp/sdk-$id"
New-Item -ItemType Directory -Path "$dir/site" -Force | Out-Null
if (!(Test-Path $archive)) {
    Invoke-WebRequest -UseBasicParsing "https://api.nuget.org/v3-flatcontainer/microsoft.web.webview2/$version/microsoft.web.webview2.$version.nupkg" -OutFile $archive
}
if ((Get-FileHash $archive).Hash -ne 'CE932A5FC2E49A050839434EEC3D31F8FF0B7CB8E2FFCC79CB541B256F4B1F2B') { throw 'Unexpected WebView2 SDK' }
Expand-Archive $archive -DestinationPath $sdk
Copy-Item -Path "$sdk/lib/net462/Microsoft.Web.WebView2.Core.dll","$sdk/lib/net462/Microsoft.Web.WebView2.WinForms.dll","$sdk/runtimes/win-x64/native/WebView2Loader.dll","$sdk/LICENSE.txt","$sdk/NOTICE.txt" -Destination $dir
Copy-Item -Path dist/assets,dist/studio,dist/index.html,dist/licenses.txt,dist/beacon.svg -Destination "$dir/site" -Recurse
$csc="$env:WINDIR\Microsoft.NET\Framework64\v4.0.30319\csc.exe"
& $csc /nologo /target:winexe /platform:x64 /optimize+ "/reference:$dir\Microsoft.Web.WebView2.Core.dll" "/reference:$dir\Microsoft.Web.WebView2.WinForms.dll" "/out:$dir\Veyra.exe" native\Desktop.cs
if ($LASTEXITCODE) {throw 'Desktop compilation failed'}
Add-Type -AssemblyName System.IO.Compression.FileSystem
[System.IO.Compression.ZipFile]::CreateFromDirectory((Resolve-Path $dir).Path,"$((Get-Location).Path)/$dir.zip")
& $csc /nologo /target:winexe /platform:x64 /optimize+ /reference:System.IO.Compression.dll /reference:System.IO.Compression.FileSystem.dll "/resource:$dir.zip,payload.zip" /out:dist\VeyraSetup.exe native\Setup.cs
if ($LASTEXITCODE) {throw 'Installer compilation failed'}
$dir | Set-Content .tmp/desktop-dir.txt
Get-FileHash dist\VeyraSetup.exe | Select-Object -ExpandProperty Hash

