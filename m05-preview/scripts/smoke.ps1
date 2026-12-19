# Smoke test M05: menjalankan build produksi lalu menguji alur kritis.
# Jalankan setelah `npm run build`: powershell -ExecutionPolicy Bypass -File scripts/smoke.ps1

$ErrorActionPreference = "Stop"
$port = 3100
$base = "http://localhost:$port"
$env:APP_URL = $base

Write-Host "Menjalankan server pada $base ..."
$process = Start-Process -FilePath "npm.cmd" `
  -ArgumentList "start", "--", "-p", "$port" `
  -WorkingDirectory (Split-Path $PSScriptRoot -Parent) `
  -PassThru -WindowStyle Hidden

$results = New-Object System.Collections.Generic.List[object]

function Add-Result($name, $status, $detail) {
  $results.Add([pscustomobject]@{ Test = $name; Status = $status; Detail = $detail })
}

function New-Session {
  return New-Object Microsoft.PowerShell.Commands.WebRequestSession
}

function Invoke-Json($uri, $method, $body, $session) {
  $params = @{
    Uri         = $uri
    Method      = $method
    ContentType = "application/json"
  }
  if ($session) { $params.WebSession = $session }
  if ($null -ne $body) { $params.Body = ($body | ConvertTo-Json -Depth 5) }
  return Invoke-RestMethod @params
}

try {
  $ready = $false
  for ($attempt = 0; $attempt -lt 60; $attempt++) {
    try {
      $response = Invoke-WebRequest -Uri "$base/" -UseBasicParsing -TimeoutSec 2
      if ($response.StatusCode -eq 200) { $ready = $true; break }
    } catch {
      Start-Sleep -Seconds 1
    }
  }

  if (-not $ready) { throw "Server tidak siap setelah 60 detik." }

  $homePage = Invoke-WebRequest -Uri "$base/" -UseBasicParsing
  Add-Result "Landing demo" "PASS" "HTTP $($homePage.StatusCode)"

  $login = Invoke-WebRequest -Uri "$base/demo-login" -UseBasicParsing
  Add-Result "Halaman login demo" "PASS" "HTTP $($login.StatusCode)"

  # Guard: belum login tidak boleh membuka admin.
  try {
    $guest = Invoke-WebRequest -Uri "$base/admin" -UseBasicParsing -MaximumRedirection 0
    $code = [int]$guest.StatusCode
  } catch {
    $code = [int]$_.Exception.Response.StatusCode
  }

  if ($code -in @(302, 303, 307, 308)) {
    Add-Result "Guard admin (guest)" "PASS" "Redirect $code"
  } else {
    Add-Result "Guard admin (guest)" "FAIL" "HTTP $code"
  }

  $admin = New-Session
  $null = Invoke-Json "$base/api/v1/demo/session" "POST" @{ role = "admin" } $admin
  $overview = Invoke-Json "$base/api/v1/admin/overview" "GET" $null $admin
  Add-Result "Login admin + overview" "PASS" "$($overview.data.businesses.total) bisnis, $($overview.data.accessPoints.active) titik aktif"

  $adminPages = @(
    @{ Path = "/admin"; Text = "Ringkasan platform"; Name = "Halaman /admin" },
    @{ Path = "/admin/businesses"; Text = "Manajemen bisnis"; Name = "Halaman bisnis" },
    @{ Path = "/admin/subscriptions"; Text = "Langganan dan tagihan"; Name = "Halaman langganan" },
    @{ Path = "/admin/access-points"; Text = "Seluruh titik akses"; Name = "Halaman titik admin" }
  )

  foreach ($page in $adminPages) {
    $html = Invoke-WebRequest -Uri "$base$($page.Path)" -WebSession $admin -UseBasicParsing
    $ok = $html.StatusCode -eq 200 -and $html.Content.Contains($page.Text)
    Add-Result $page.Name $(if ($ok) { "PASS" } else { "FAIL" }) "HTTP $($html.StatusCode)"
  }

  $owner = New-Session
  $null = Invoke-Json "$base/api/v1/demo/session" "POST" @{ role = "owner:biz-kopi-senja" } $owner
  $listBefore = Invoke-Json "$base/api/v1/businesses/biz-kopi-senja/access-points" "GET" $null $owner
  Add-Result "Daftar titik pemilik" "PASS" "$($listBefore.meta.usage.active)/$($listBefore.meta.usage.limit)"

  $created = Invoke-Json "$base/api/v1/businesses/biz-kopi-senja/access-points" "POST" @{
    label     = "Meja Uji"
    visitType = "dine_in"
  } $owner
  $point = $created.data.point
  $usage = $created.data.usage
  Add-Result "Buat titik akses" "PASS" "$($point.label) | $($usage.active)/$($usage.limit)"

  $qr = Invoke-WebRequest -Uri "$base/api/v1/access-points/$($point.id)/qr?format=svg" -WebSession $owner -UseBasicParsing
  Add-Result "QR SVG" $(if ($qr.Headers["Content-Type"] -match "svg") { "PASS" } else { "FAIL" }) "$($qr.Headers["Content-Type"]) | $($qr.RawContentLength) bytes"

  $qrPng = Invoke-WebRequest -Uri "$base/api/v1/access-points/$($point.id)/qr?format=png" -WebSession $owner -UseBasicParsing
  Add-Result "QR PNG" $(if ($qrPng.Headers["Content-Type"] -match "png") { "PASS" } else { "FAIL" }) "$($qrPng.Headers["Content-Type"]) | $($qrPng.RawContentLength) bytes"

  $merchantHtml = Invoke-WebRequest -Uri "$base/dashboard/access-points" -WebSession $owner -UseBasicParsing
  $merchantOk = $merchantHtml.StatusCode -eq 200 -and $merchantHtml.Content.Contains("Titik akses")
  Add-Result "Halaman titik merchant" $(if ($merchantOk) { "PASS" } else { "FAIL" }) "HTTP $($merchantHtml.StatusCode)"

  $publicHtml = Invoke-WebRequest -Uri "$base/f/$($point.publicToken)" -UseBasicParsing
  $publicOk = $publicHtml.StatusCode -eq 200 -and $publicHtml.Content.Contains("Kopi Senja")
  Add-Result "Halaman publik /f/token" $(if ($publicOk) { "PASS" } else { "FAIL" }) "HTTP $($publicHtml.StatusCode)"

  $resolved = Invoke-Json "$base/api/v1/public/access-points/$($point.publicToken)" "GET" $null $null
  Add-Result "Resolve token publik" "PASS" "$($resolved.data.businessName) | $($resolved.data.visitType) | $($resolved.data.aspects.Count) aspek"

  try {
    $null = Invoke-Json "$base/api/v1/admin/overview" "GET" $null $owner
    Add-Result "Tolak owner ke admin" "FAIL" "Owner dapat membaca endpoint admin"
  } catch {
    $code = $_.Exception.Response.StatusCode.value__
    Add-Result "Tolak owner ke admin" $(if ($code -eq 403) { "PASS" } else { "FAIL" }) "HTTP $code"
  }

  $bakso = New-Session
  $null = Invoke-Json "$base/api/v1/demo/session" "POST" @{ role = "owner:biz-bakso-pak-adha" } $bakso
  try {
    $null = Invoke-Json "$base/api/v1/businesses/biz-bakso-pak-adha/access-points" "POST" @{
      label     = "Meja 02"
      visitType = "dine_in"
    } $bakso
    Add-Result "Limit paket Free" "FAIL" "Titik kedua tidak ditolak"
  } catch {
    $code = $_.Exception.Response.StatusCode.value__
    Add-Result "Limit paket Free" $(if ($code -eq 409) { "PASS" } else { "FAIL" }) "HTTP $code"
  }

  $null = Invoke-Json "$base/api/v1/admin/businesses/biz-kopi-senja" "PATCH" @{ status = "suspended" } $admin
  try {
    $null = Invoke-Json "$base/api/v1/public/access-points/$($point.publicToken)" "GET" $null $null
    Add-Result "Suspend menutup publik" "FAIL" "Token masih dapat diakses"
  } catch {
    $code = $_.Exception.Response.StatusCode.value__
    Add-Result "Suspend menutup publik" $(if ($code -eq 404) { "PASS" } else { "FAIL" }) "HTTP $code"
  }

  $null = Invoke-Json "$base/api/v1/admin/businesses/biz-kopi-senja" "PATCH" @{ status = "active" } $admin
  $resolvedAgain = Invoke-Json "$base/api/v1/public/access-points/$($point.publicToken)" "GET" $null $null
  Add-Result "Aktifkan kembali bisnis" "PASS" "$($resolvedAgain.data.businessName) kembali tersedia"

  $null = Invoke-Json "$base/api/v1/businesses/biz-kopi-senja/access-points/$($point.id)" "PATCH" @{ active = $false } $owner
  try {
    $null = Invoke-Json "$base/api/v1/public/access-points/$($point.publicToken)" "GET" $null $null
    Add-Result "Nonaktif titik menutup tautan" "FAIL" "Tautan lama masih hidup"
  } catch {
    $code = $_.Exception.Response.StatusCode.value__
    Add-Result "Nonaktif titik menutup tautan" $(if ($code -eq 404) { "PASS" } else { "FAIL" }) "HTTP $code"
  }
} catch {
  Add-Result "Eksekusi smoke test" "FAIL" $_.Exception.Message
} finally {
  if ($process -and -not $process.HasExited) {
    & taskkill /PID $process.Id /T /F | Out-Null
  }
}

$results | Format-Table -AutoSize
$failed = @($results | Where-Object { $_.Status -ne "PASS" }).Count
Write-Host "`n$($results.Count - $failed)/$($results.Count) skenario lulus."
if ($failed -gt 0) { exit 1 }


