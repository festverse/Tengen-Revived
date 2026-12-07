<div align="center">
  <a href="https://ibb.co/wQ4GK21">
    <img src="https://c.tenor.com/j8oJvmZ68AEAAAAC/kimetsu-no-yaiba-tengen-uzui.gif" alt="Tengen Uzui" border="0" />
  </a>

  <p align="center">
    <a href="https://github.com/festverse/Tengen-Revived">
      <img title="Tengen-Revived" src="https://img.shields.io/badge/-TENGEN%20UZUI-green?colorA=%23ff0000&colorB=%23017e40&style=for-the-badge" />
    </a>
    <a href="https://github.com/festverse">
      <img title="Maintainer" src="https://img.shields.io/badge/Maintainer-Fest-orange?style=for-the-badge&logo=github" />
    </a>
  </p>

  > Tengen-Uzui WhatsApp Bot powered by [Baileys](https://github.com/WhiskeySockets/Baileys) v7, TypeScript, and MongoDB.

  <p>
    <img src="https://img.shields.io/badge/node-%3E%3D20.19.0-green" alt="Node >= 20.19.0" />
    <img src="https://img.shields.io/badge/version-v4.0.0-blue" alt="Version 4.0.0" />
    <a href="LICENSE">
      <img src="https://img.shields.io/badge/license-AGPL--3.0-orange" alt="License AGPL-3.0" />
    </a>
    <a href="https://github.com/festverse/Tengen-Revived/commits/main" target="_blank">
      <img alt="Maintenance" src="https://img.shields.io/badge/Maintained%3F-Yes-green" />
    </a>
  </p>
</div>

---

## Requirements

- **Node.js** `>= 20.19.0` and `npm`
- **MongoDB** (local MongoDB or MongoDB Atlas connection string)

## Deploy & Local Setup

### Heroku

[![Deploy](https://www.herokucdn.com/deploy/button.png)](https://heroku.com/deploy?template=https://github.com/festverse/Tengen-Revived)

### 1. Clone the repository

```bash
git clone https://github.com/festverse/Tengen-Revived
cd Tengen-Revived
```

### 2. Install dependencies

```bash
npm install
```

### 3. Configure environment variables

Copy `.env.example` to `.env` and fill in your settings:

```bash
cp .env.example .env
```

- **Required:** `MONGO_URI`
- **Core bot config:** `NAME`, `SESSION`, `PREFIX` (default `:`), `PORT`, `MODS`
- **Optional integrations:** `GEMINI_API_KEY`, `CHAT_BOT_URL`, `KLIPY_API_KEY` / `GIPHY_API_KEY`, `GOOGLE_API_KEY` & `GOOGLE_CX`, `OPENWEATHER_API_KEY`, `GENIUS_KEY`, `SPOTIFY_CLIENT_ID` & `SPOTIFY_CLIENT_SECRET`, `COBALT_API_URL`, `IG_COOKIE`, `CRON`

### 4. Build and start

```bash
npm run build
npm start
```

Scan the QR code in WhatsApp (`Linked Devices`) when prompted.

### Developer checks

```bash
npm run typecheck
npm run lint
npm run format:check
```

---

## Features & Commands

The bot includes **154 named commands** across **12 categories** (type `<prefix>help`, `<prefix>help1`–`<prefix>help9`, or `<prefix>2help` in WhatsApp).

### General
| Command | Description |
| --- | --- |
| `help` | Displays the main category directory (`help1`–`help9` shortcuts) |
| `2help` | Lists all active commands dynamically or shows info for a specific command |
| `admins` | Silently tags all admins in the group |
| `exp` | Shows user XP |
| `grouplink` | Sends the group invite link to DM (when enabled) |
| `hi` | Quick bot status check |
| `info` | Displays group count, uptime, and loaded command count |
| `mods` | Displays maintainer contact and support details |
| `profile` | Displays user profile card, level, XP, and role |
| `rule` | Shows bot usage rules |
| `support` | DMs the support group invite link |

### Media
| Command | Description |
| --- | --- |
| `play` | Searches YouTube and sends audio |
| `ytmp3` | Downloads YouTube URL or query as MP3 |
| `ytaudio` / `ytvideo` | Downloads YouTube audio or video (under 30 minutes) |
| `ytsearch` / `karaoke` | Searches YouTube videos or karaoke tracks |
| `lyrics` | Fetches song metadata, cover art, and lyrics |
| `spotify` | Downloads a Spotify track with cover art and metadata |
| `ig` / `igpr` / `iguser` | Downloads Instagram reels/posts/carousels and looks up profiles |
| `pinterest` | Searches and sends Pinterest images |

### Weeb
| Command | Description |
| --- | --- |
| `anime` / `manga` | Fetches detailed anime/manga info from AniList / MAL |
| `character` / `haigusha` / `infowaifu` | Looks up anime characters or fetches random character cards |
| `genshincharacter` | Fetches Genshin Impact character details |
| `pokemon` | Shows Pokedex stats and artwork |
| `recommend` / `animequote` | Recommends airing anime or fetches anime quotes |
| `animepaper` / `wallpaper` / `rpaper` | Anime wallpapers and category artworks |
| `ameme` / `crossplay` / `kitsune` / `neko` / `waifu` | Anime memes and random character art |

### Fun & Games
| Command | Description |
| --- | --- |
| `chess` | Full interactive WhatsApp Chess match with board rendering (`Games`) |
| `react` | 26 anime reaction GIFs (`pat`, `hug`, `kiss`, `slap`, `cry`, `wink`, etc.) |
| `tengen` / `chat` | Chat with Tengen Uzui persona or AI chatbot |
| `ship` / `marry` | Compatibility meter & anime GIF matchmaking |
| `akatsuki` / `gay` / `trigger` | Creates custom overlay WhatsApp stickers |
| `circle` / `jail` / `rip` / `trash` / `wanted` | Creates avatar meme image overlays |
| `advice` / `fact` / `joke` / `quote` / `meme` / `dare` / `truth` / `question` / `gamble` | Random text/image entertainment and coin gambling |

### Utils & Coding
| Command | Description |
| --- | --- |
| `sticker` / `steal` / `attp` / `stickerserach` | Convert media to stickers, edit pack/author metadata, rainbow text stickers, GIF-to-sticker search |
| `rank` | Generates a rank card with XP progress and role |
| `retrieve` | Extracts quoted view-once images or videos |
| `blur` / `screenshot` / `getgif` | Image blur, safe website screenshot, GIF search |
| `google` / `wikipedia` / `translate` | Web summary search, Wikipedia lookup, Google Translate |
| `subred` / `trandinggoogle` / `trandingyt` | Reddit posts and country-based Google / YouTube trends |
| `doggo` / `kitten` / `ppcouple` / `space` | Random pet photos, matching anime PFPs, ISS/crew list |
| `github` | Looks up GitHub user profiles and repositories (`Coding`) |

### Educative
| Command | Description |
| --- | --- |
| `brainly` | Educational topic answers and summaries |
| `calculator` | Evaluates math expressions |
| `crypto` | Live cryptocurrency prices and conversions |
| `element` | Periodic table element lookup |
| `ip` | IP geolocation info |
| `trivia` | Trivia questions by difficulty (`easy`, `medium`, `hard`) |
| `urbandictionary` | Word definitions and examples |
| `weather` / `weather2` | Weather reports by location |

### Logo (16 Canvas Styles)
Local Canvas text-logo generators requiring no external textmaker APIs:
`blackpink`, `box`, `candy`, `christmas`, `crack`, `deepsea`, `devil`, `fiction`, `foggywindow`, `glitch`, `graffitiart`, `harrypotter`, `horror`, `metaldark`, `thunder`, `transformer`

### Moderation (Group Admins)
| Command | Description |
| --- | --- |
| `activate` / `deactivate` | Toggle `events`, `mod`, `safe`, `nsfw`, `cmd`, or `invitelink` per group |
| `add` / `remove` / `promote` / `demote` | Manage group members and admin roles |
| `open` / `close` / `groupchange` / `revoke` | Lock/unlock chat, update subject/description, reset invite link |
| `delete` / `everyone` / `purge` / `antivirtex` | Delete quoted messages, silent tag-all sticker, purge members, clear chat |

### NSFW *(Requires `activate nsfw` in group)*
`anal`, `blowjob`, `maid`, `masturbation`, `nsfwkitsune`, `nsfwneko`, `nsfwpaper`, `nsfwwaifu`, `pussy`, `thighs`, `hsearch`, `nhentai`, `rhentai`

### Dev *(Bot Owner / Moderators)*
`ban`, `unban`, `broadcast`, `disable`, `enable`, `eval`, `join`, `leave`, `setprefix`, `status`

---

## Social Media

<p align="center">
  <a href="https://instagram.com/festverse_"><img src="https://img.shields.io/badge/Instagram-E4405F?style=for-the-badge&logo=instagram&logoColor=white" alt="Instagram" /></a>
  <a href="https://wa.me/916353179092"><img src="https://img.shields.io/badge/WhatsApp-25D366?style=for-the-badge&logo=whatsapp&logoColor=white" alt="WhatsApp" /></a>
</p>

## License

Licensed under the **GNU Affero General Public License v3.0 (AGPL-3.0)** — see [`LICENSE`](LICENSE) for details.
