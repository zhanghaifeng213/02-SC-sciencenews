$ErrorActionPreference = 'Stop'

$assetRoot = Join-Path $PSScriptRoot '..\public\sites\sciencenews'
$fontRoot = Join-Path $assetRoot 'fonts'
$imageRoot = Join-Path $assetRoot 'images'
New-Item -ItemType Directory -Force -Path $fontRoot, $imageRoot | Out-Null

$fonts = @{
  'gt-america-regular.woff2' = 'https://www.sciencenews.org/wp-content/themes/sciencenews/client/src/fonts/GT-America-Standard-Regular.woff2'
  'gt-america-medium.woff2' = 'https://www.sciencenews.org/wp-content/themes/sciencenews/client/src/fonts/GT-America-Extended-Medium.woff2'
  'wulkan-regular.woff2' = 'https://www.sciencenews.org/wp-content/themes/sciencenews/client/src/fonts/wulkan-text-regular.woff2'
  'wulkan-medium.woff2' = 'https://www.sciencenews.org/wp-content/themes/sciencenews/client/src/fonts/wulkan-text-medium.woff2'
  'wulkan-bold.woff2' = 'https://www.sciencenews.org/wp-content/themes/sciencenews/client/src/fonts/wulkan-text-bold.woff2'
}

$images = @{
  'ai-physics.jpg' = 'https://media.sciencenews.org/wp-content/uploads/sites/2/2026/12/120327_ec_ai-physics_main.jpg?resize=680,383'
  'planet-x2.jpg' = 'https://media.sciencenews.org/wp-content/uploads/sites/2/2026/12/120226_MB_PlanetX2_main.jpg?resize=330,186'
  'wallaby.jpg' = 'https://media.sciencenews.org/wp-content/uploads/sites/2/2026/12/120326_JB_wallabies_main.jpg?resize=330,186'
  'malaria.jpg' = 'https://media.sciencenews.org/wp-content/uploads/sites/2/2026/12/120126_TS_malaria-resistance_main.jpg?resize=330,186'
  'hpv-vaccine.jpg' = 'https://media.sciencenews.org/wp-content/uploads/sites/2/2026/12/120226_AC_HPVvax_main.jpg?resize=330,186'
  'gaia.jpg' = 'https://media.sciencenews.org/wp-content/uploads/sites/2/2026/12/120126_MB_GAIA_main.jpg?resize=330,186'
  'amoeba.jpg' = 'https://media.sciencenews.org/wp-content/uploads/sites/2/2026/11/111926_AS_brain-eating-amoeba_main.jpg?resize=330,186'
  'kidney.jpg' = 'https://media.sciencenews.org/wp-content/uploads/sites/2/2026/11/110426_RF_GLP1-kidneydisease_main.jpg?resize=330,186'
  'riemann.jpg' = 'https://media.sciencenews.org/wp-content/uploads/sites/2/2026/11/112326_KHEC_Riemann_main.jpg?resize=330,186'
  'andromeda.jpg' = 'https://media.sciencenews.org/wp-content/uploads/sites/2/2026/11/111726_MB_star-merger_main.jpg?resize=330,186'
  'elnino.jpg' = 'https://media.sciencenews.org/wp-content/uploads/sites/2/2026/11/1226_scivis-elnino_main.jpg?resize=330,186'
  'mushroom.jpg' = 'https://media.sciencenews.org/wp-content/uploads/sites/2/2026/11/111026_TS_mushrooms_main.jpg?resize=330,186'
  'gecko.jpg' = 'https://media.sciencenews.org/wp-content/uploads/sites/2/2026/11/111726_JB_pygopods_main.jpg?resize=330,186'
  'masculinity.jpg' = 'https://media.sciencenews.org/wp-content/uploads/sites/2/2026/11/111726_SG_masculinity_main.jpg?resize=330,186'
  'snake.jpg' = 'https://media.sciencenews.org/wp-content/uploads/sites/2/2026/10/101526_MT_cartwheelingsnake_main.jpg?resize=330,186'
  'spotlight-health.jpg' = 'https://media.sciencenews.org/wp-content/uploads/sites/2/2026/11/1226_YE-intro_main.jpg?resize=800,450'
  'magazine-cover.jpg' = 'https://media.sciencenews.org/wp-content/uploads/sites/2/2026/11/1226_cover_1000.jpg?resize=445,575'
  'investors.jpg' = 'https://media.sciencenews.org/wp-content/uploads/sites/2/2026/11/110426_sn10-menichetti_main.jpg?resize=330,186'
  'sn10-bg.jpg' = 'https://media.sciencenews.org/wp-content/uploads/sites/2/2024/06/featured-media@2x-scaled.jpg?resize=1536,812'
  'isabel.jpg' = 'https://media.sciencenews.org/wp-content/uploads/sites/2/2026/11/112026_sn10-Isabel-Angelo_main.jpg?resize=330,186'
  'farfan.jpg' = 'https://media.sciencenews.org/wp-content/uploads/sites/2/2026/10/102026_sn10-farfan_main.jpg?resize=330,186'
  'eksi.jpg' = 'https://media.sciencenews.org/wp-content/uploads/sites/2/2026/11/112026_sn10-Ece-Eksi_main.jpg?resize=330,186'
  'martiniani.jpg' = 'https://media.sciencenews.org/wp-content/uploads/sites/2/2026/11/111126_sn10-martiniani_main_rev.jpg?resize=330,186'
  'grenz.jpg' = 'https://media.sciencenews.org/wp-content/uploads/sites/2/2026/11/112026_sn10-Jennifer-Grenz_main.jpg?resize=330,186'
  'menichetti.jpg' = 'https://media.sciencenews.org/wp-content/uploads/sites/2/2026/11/110426_sn10-menichetti_main.jpg?resize=330,186'
  'minzer.jpg' = 'https://media.sciencenews.org/wp-content/uploads/sites/2/2026/11/112026_sn10-Dor-Minzer_main.jpg?resize=330,186'
  'jimenez.jpg' = 'https://media.sciencenews.org/wp-content/uploads/sites/2/2026/10/102826_sn10-jimenez_main.jpg?resize=330,186'
  'yin.jpg' = 'https://media.sciencenews.org/wp-content/uploads/sites/2/2026/11/112026_sn10-Yian-Yin_main.jpg?resize=330,186'
  'pinals.jpg' = 'https://media.sciencenews.org/wp-content/uploads/sites/2/2026/11/111726_sn10-pinals_main_b4c1bb.jpg?resize=330,186'
  'follow-bg.jpg' = 'https://www.sciencenews.org/wp-content/themes/sciencenews/client/src/images/cta-module@1x.jpg'
  'supernova.jpg' = 'https://media.sciencenews.org/wp-content/uploads/sites/2/2026/11/112326_MB_supernova_main.jpg?resize=330,186'
  'space-station.jpg' = 'https://media.sciencenews.org/wp-content/uploads/sites/2/2026/11/110426_EC_coldest-temp_main.jpg?resize=330,186'
  'semaglutide.jpg' = 'https://media.sciencenews.org/wp-content/uploads/sites/2/2026/11/112326_SW_GLP1-kids_main.jpg?resize=330,186'
  'grand-canyon.jpg' = 'https://media.sciencenews.org/wp-content/uploads/sites/2/2026/10/100626_LJ_missingbillion_main.jpg?resize=330,186'
  'satellites.jpg' = 'https://media.sciencenews.org/wp-content/uploads/sites/2/2026/11/112326_NO_LEO-detonation_main.jpg?resize=330,186'
}

foreach ($entry in $fonts.GetEnumerator()) {
  Invoke-WebRequest -Uri $entry.Value -OutFile (Join-Path $fontRoot $entry.Key)
}

foreach ($entry in $images.GetEnumerator()) {
  try {
    Invoke-WebRequest -Uri $entry.Value -OutFile (Join-Path $imageRoot $entry.Key)
  } catch {
    Write-Warning "Failed to download $($entry.Key): $($_.Exception.Message)"
  }
}

$iconRoot = Join-Path $assetRoot 'icons'
New-Item -ItemType Directory -Force -Path $iconRoot | Out-Null
foreach ($icon in @('x', 'facebook', 'instagram', 'tiktok', 'reddit', 'threads')) {
  Invoke-WebRequest -Uri "https://www.sciencenews.org/wp-content/themes/sciencenews/client/build/media/$icon.svg" -OutFile (Join-Path $iconRoot "$icon.svg")
}

Get-ChildItem -Recurse $assetRoot | Select-Object FullName, Length
