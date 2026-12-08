// Prototype Taylor Swift Audio Database (Official Apple Music 30s Previews)
const audioDatabase = [
  {
    "title": "Picture to Burn",
    "album": "taylor_swift",
    "track_num": 2,
    "trackId": 1440913991,
    "previewUrl": "https://audio-ssl.itunes.apple.com/itunes-assets/AudioPreview211/v4/d0/47/2a/d0472a19-d67e-b27c-8d50-78e9c7c07def/mzaf_4204387521125771075.plus.aac.p.m4a",
    "itunesTitle": "Picture to Burn"
  },
  {
    "title": "Our Song",
    "album": "taylor_swift",
    "track_num": 11,
    "trackId": 1440914010,
    "previewUrl": "https://audio-ssl.itunes.apple.com/itunes-assets/AudioPreview211/v4/49/22/e5/4922e538-7172-1f13-7b98-673915553bdd/mzaf_16010520491370125418.plus.aac.p.m4a",
    "itunesTitle": "Our Song"
  },
  {
    "title": "Love Story",
    "album": "fearless",
    "track_num": 3,
    "trackId": 1552791427,
    "previewUrl": "https://audio-ssl.itunes.apple.com/itunes-assets/AudioPreview221/v4/8b/4c/b3/8b4cb3a5-b1d1-c82c-e6ab-48cc3969d4ff/mzaf_858711921713575608.plus.aac.p.m4a",
    "itunesTitle": "Love Story (Taylor\u2019s Version)"
  },
  {
    "title": "White Horse",
    "album": "fearless",
    "track_num": 5,
    "trackId": 1452859423,
    "previewUrl": "https://audio-ssl.itunes.apple.com/itunes-assets/AudioPreview211/v4/74/05/0b/74050b13-dd4d-3a45-09ad-5c9d0b039794/mzaf_11339468908111525306.plus.aac.p.m4a",
    "itunesTitle": "White Horse"
  },
  {
    "title": "Dear John",
    "album": "speak_now",
    "track_num": 5,
    "trackId": 1690840371,
    "previewUrl": "https://audio-ssl.itunes.apple.com/itunes-assets/AudioPreview221/v4/57/86/93/57869344-47b0-49ce-ca2d-9ee0a68d576f/mzaf_14006139805061245545.plus.aac.p.m4a",
    "itunesTitle": "Dear John (Taylor's Version)"
  },
  {
    "title": "Enchanted",
    "album": "speak_now",
    "track_num": 9,
    "trackId": 1440920614,
    "previewUrl": "https://audio-ssl.itunes.apple.com/itunes-assets/AudioPreview211/v4/74/3c/e9/743ce91a-fa0d-1b7a-8558-85c4004022d2/mzaf_16021923754792372642.plus.aac.p.m4a",
    "itunesTitle": "Enchanted"
  },
  {
    "title": "All Too Well",
    "album": "red",
    "track_num": 5,
    "trackId": 1440935561,
    "previewUrl": "https://audio-ssl.itunes.apple.com/itunes-assets/AudioPreview221/v4/ca/b5/b8/cab5b86a-6aac-091d-c4c9-9966b28d8dda/mzaf_4511149903943242628.plus.aac.p.m4a",
    "itunesTitle": "All Too Well"
  },
  {
    "title": "22",
    "album": "red",
    "track_num": 6,
    "trackId": 1440935562,
    "previewUrl": "https://audio-ssl.itunes.apple.com/itunes-assets/AudioPreview221/v4/95/e7/bb/95e7bb40-f0e3-11c1-08d4-73626d8d8e94/mzaf_6190233390504127357.plus.aac.p.m4a",
    "itunesTitle": "22"
  },
  {
    "title": "Blank Space",
    "album": "1989",
    "track_num": 2,
    "trackId": 1440933517,
    "previewUrl": "https://audio-ssl.itunes.apple.com/itunes-assets/AudioPreview211/v4/79/55/b1/7955b10c-6cb6-462a-861c-8e5cbcacfb76/mzaf_3395570742482345989.plus.aac.p.m4a",
    "itunesTitle": "Blank Space"
  },
  {
    "title": "Style",
    "album": "1989",
    "track_num": 3,
    "trackId": 1708308996,
    "previewUrl": "https://audio-ssl.itunes.apple.com/itunes-assets/AudioPreview221/v4/bd/5d/72/bd5d726f-f082-732a-bfac-102ab3739ec7/mzaf_13805328136345741566.plus.aac.p.m4a",
    "itunesTitle": "Style (Taylor's Version)"
  },
  {
    "title": "Delicate",
    "album": "reputation",
    "track_num": 5,
    "trackId": 1440934254,
    "previewUrl": "https://audio-ssl.itunes.apple.com/itunes-assets/AudioPreview221/v4/a7/24/e8/a724e804-d5df-f7a7-24cc-09df9df57a79/mzaf_4087189896444308455.plus.aac.p.m4a",
    "itunesTitle": "Delicate"
  },
  {
    "title": "Getaway Car",
    "album": "reputation",
    "track_num": 9,
    "trackId": 1440934262,
    "previewUrl": "https://audio-ssl.itunes.apple.com/itunes-assets/AudioPreview211/v4/4b/db/4c/4bdb4c1e-e19e-5e71-1b49-8a1eaad716ba/mzaf_13094202028105221330.plus.aac.p.m4a",
    "itunesTitle": "Getaway Car"
  },
  {
    "title": "Cruel Summer",
    "album": "lover",
    "track_num": 2,
    "trackId": 1468058171,
    "previewUrl": "https://audio-ssl.itunes.apple.com/itunes-assets/AudioPreview221/v4/44/af/81/44af8168-9609-1b85-5048-ada08dceacf3/mzaf_1341699644335558812.plus.aac.p.m4a",
    "itunesTitle": "Cruel Summer"
  },
  {
    "title": "The Archer",
    "album": "lover",
    "track_num": 5,
    "trackId": 1468058177,
    "previewUrl": "https://audio-ssl.itunes.apple.com/itunes-assets/AudioPreview221/v4/20/f2/f1/20f2f134-3309-4185-a94a-60874c49d529/mzaf_191729209789352081.plus.aac.p.m4a",
    "itunesTitle": "The Archer"
  },
  {
    "title": "cardigan",
    "album": "folklore",
    "track_num": 2,
    "trackId": 1524801580,
    "previewUrl": "https://audio-ssl.itunes.apple.com/itunes-assets/AudioPreview211/v4/05/ad/2b/05ad2bd6-f50a-2891-8f36-609b4d57096b/mzaf_14325632043827142588.plus.aac.p.m4a",
    "itunesTitle": "cardigan"
  },
  {
    "title": "my tears ricochet",
    "album": "folklore",
    "track_num": 5,
    "trackId": 1528112365,
    "previewUrl": "https://audio-ssl.itunes.apple.com/itunes-assets/AudioPreview221/v4/5c/fa/60/5cfa60f1-aacc-faed-7035-c9fe631fa812/mzaf_11292989893292911550.plus.aac.p.m4a",
    "itunesTitle": "my tears ricochet"
  },
  {
    "title": "willow",
    "album": "evermore",
    "track_num": 1,
    "trackId": 1544276228,
    "previewUrl": "https://audio-ssl.itunes.apple.com/itunes-assets/AudioPreview221/v4/8f/46/cd/8f46cd5b-f5ca-6b2f-c3b7-13a3058fc459/mzaf_339249413412563208.plus.aac.p.m4a",
    "itunesTitle": "willow"
  },
  {
    "title": "champagne problems",
    "album": "evermore",
    "track_num": 2,
    "trackId": 1544276247,
    "previewUrl": "https://audio-ssl.itunes.apple.com/itunes-assets/AudioPreview221/v4/ca/dc/d7/cadcd7c0-5916-5d8c-76d9-128b1bc9b199/mzaf_3745454905647581556.plus.aac.p.m4a",
    "itunesTitle": "champagne problems"
  },
  {
    "title": "Anti-Hero",
    "album": "midnights",
    "track_num": 3,
    "trackId": 1649434293,
    "previewUrl": "https://audio-ssl.itunes.apple.com/itunes-assets/AudioPreview211/v4/1d/56/2a/1d562a07-dc5f-a9c0-1f36-2051a8c14eb7/mzaf_7214829135431340590.plus.aac.p.m4a",
    "itunesTitle": "Anti-Hero"
  },
  {
    "title": "You're On Your Own, Kid",
    "album": "midnights",
    "track_num": 5,
    "trackId": 1689131956,
    "previewUrl": "https://audio-ssl.itunes.apple.com/itunes-assets/AudioPreview211/v4/56/3f/81/563f8180-1a1b-48ee-bbe9-a5c3b6da617f/mzaf_699163929898856961.plus.aac.p.m4a",
    "itunesTitle": "You're On Your Own, Kid"
  },
  {
    "title": "Fortnight",
    "album": "the_tortured_poets_department",
    "track_num": 1,
    "trackId": 1736268216,
    "previewUrl": "https://audio-ssl.itunes.apple.com/itunes-assets/AudioPreview211/v4/90/67/b5/9067b561-f437-d4ce-1f2f-ac3913339d72/mzaf_9669199482319820236.plus.aac.p.m4a",
    "itunesTitle": "Fortnight (feat. Post Malone)"
  },
  {
    "title": "So Long, London",
    "album": "the_tortured_poets_department",
    "track_num": 5,
    "trackId": 1736268386,
    "previewUrl": "https://audio-ssl.itunes.apple.com/itunes-assets/AudioPreview211/v4/67/c3/1b/67c31bd7-fbf9-587d-2edb-75e5923ff72a/mzaf_883343024611339247.plus.aac.p.m4a",
    "itunesTitle": "So Long, London"
  },
  {
    "title": "The Fate of Ophelia",
    "album": "the_life_of_a_showgirl",
    "track_num": 1,
    "trackId": 1842897454,
    "previewUrl": "https://audio-ssl.itunes.apple.com/itunes-assets/AudioPreview221/v4/4f/83/54/4f835441-08f8-fdd2-5c05-93fa76e5cf2f/mzaf_2684788850173119297.plus.aac.p.m4a",
    "itunesTitle": "The Fate of Ophelia"
  },
  {
    "title": "Opalite",
    "album": "the_life_of_a_showgirl",
    "track_num": 3,
    "trackId": 1842897459,
    "previewUrl": "https://audio-ssl.itunes.apple.com/itunes-assets/AudioPreview221/v4/3a/72/a2/3a72a272-b2ca-6c44-3216-9eb11eeaf774/mzaf_1754672175657627325.plus.aac.p.m4a",
    "itunesTitle": "Opalite"
  }
];
