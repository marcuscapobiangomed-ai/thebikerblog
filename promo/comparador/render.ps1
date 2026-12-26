param([string]$Html,[string]$Out,[int]$W,[int]$H)
$c="C:\Program Files\Google\Chrome\Application\chrome.exe"
$p=(Get-Location).Path -replace '\\','/'
$o=Join-Path (Get-Location).Path $Out
Start-Process -Wait -NoNewWindow $c -ArgumentList "--headless=new","--disable-gpu","--hide-scrollbars","--allow-file-access-from-files","--force-device-scale-factor=1","--window-size=$W,$H","--virtual-time-budget=6000","--screenshot=`"$o`"","`"file:///$p/$Html`""
