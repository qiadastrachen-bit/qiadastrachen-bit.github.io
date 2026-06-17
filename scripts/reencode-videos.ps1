# 将录屏 MP4 转为浏览器兼容的 H.264（需先安装 ffmpeg 并加入 PATH）
# 用法：在 site 目录运行  .\scripts\reencode-videos.ps1

$ErrorActionPreference = "Stop"
$videos = @("larker", "dunhuang")

if (-not (Get-Command ffmpeg -ErrorAction SilentlyContinue)) {
  Write-Host "未找到 ffmpeg。请安装后重试：https://ffmpeg.org/download.html"
  exit 1
}

foreach ($name in $videos) {
  $src = "assets/videos/$name.mp4"
  $bak = "assets/videos/$name.original.mp4"
  $tmp = "assets/videos/$name.web.mp4"

  if (-not (Test-Path $src)) {
    Write-Host "跳过（不存在）: $src"
    continue
  }

  Write-Host "转码: $name ..."
  ffmpeg -y -i $src `
    -c:v libx264 -preset fast -crf 28 `
    -c:a aac -b:a 128k `
    -movflags +faststart `
    $tmp

  if (-not (Test-Path $bak)) {
    Move-Item $src $bak
  }
  Move-Item $tmp $src -Force
  Write-Host "完成: $src（原文件备份为 $bak）"
}

Write-Host "全部完成。刷新浏览器预览即可。"
