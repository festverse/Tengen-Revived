<div align="center">
  <a href="https://ibb.co/wQ4GK21"><img src="https://media1.tenor.com/m/dF85cfjBAF4AAAAC/demon-slayer-demon-slayer-season-2.gif" alt="Tengen Uzui" border="0" /></a>

  <p align="center">
    <a href="https://github.com/festverse/Tengen-Revived"><img title="Tengen-Revived" src="https://img.shields.io/badge/-TENGEN%20UZUI-green?colorA=%23ff0000&colorB=%23017e40&style=for-the-badge" /></a>
    <a href="https://github.com/festverse"><img title="Maintainer" src="https://img.shields.io/badge/Maintainer-Fest-orange?style=for-the-badge&logo=github" /></a>
  </p>

  > Tengen-Uzui WhatsApp Bot powered by Baileys, TypeScript and MongoDB.

  <p>
    <img src="https://img.shields.io/badge/node-%3E%3D20.19.0-green" alt="Node >= 20.19.0" />
    <img src="https://img.shields.io/badge/version-v4.0.0-blue" alt="Version 4.0.0" />
    <a href="LICENSE"><img src="https://img.shields.io/badge/license-AGPL--3.0-orange" alt="License AGPL-3.0" /></a>
    <a href="https://github.com/festverse/Tengen-Revived/commits/main" target="_blank"><img alt="Maintenance" src="https://img.shields.io/badge/Maintained%3F-Yes-green" /></a>
  </p>
</div>

## Deploy the bot

<div align="center">
  
A Fully Modular and Efficient Bot <br>
  
[![Deploy](https://www.herokucdn.com/deploy/button.png)](https://heroku.com/deploy?template=https://github.com/festverse/Tengen-Revived)



<div align="left">
<br/>

## Clone this project

```cmd
> git clone https://github.com/festverse/Tengen-Revived
> cd Tengen-Revived
```

## Install the dependencies

Requires **Node.js >= 20.19.0** and **MongoDB**.

```cmd
> npm i
```

## Configure & Build

Copy `.env.example` to `.env` and set `MONGO_URI` (plus any optional API keys), then build:

```cmd
> npm run build
```

## Usage

```cmd
> npm start
```

## Features

| Media | Usage |
| ----- | ----- |
| `lyrics` (`ly`) | Gives you the lyrics of the given song |
| `play` (`music`) | Plays a song from YouTube by search term |
| `spotify` (`sp`) | Downloads a song from a Spotify track URL |
| `ytvideo` (`ytv`) | Downloads video from a YouTube URL |
| `ytaudio` (`yta`) | Downloads audio from a YouTube URL |
| `ytmp3` (`mp3`) | Downloads audio from a YouTube URL or search query |
| `ytsearch` (`yts`) | Searches the given title on YouTube |
| `ig` (`igdl`) | Downloads video or media from an Instagram post or reel |
| `igpr` (`prdl`) | Downloads post or carousel images/videos from Instagram |
| `iguser` (`ur`) | Gets profile info of an Instagram user |
| `karaoke` (`sing`) | Searches for karaoke songs on YouTube |
| `pinterest` (`pin`) | Searches wallpapers/pins from Pinterest |

| General | Usage |
| ------- | ----- |
| `admins` | Tags all admins in a group |
| `help` (`h`, `menu`) | Displays the help menu (`help1`–`help9`, `2help`) |
| `hi` | Checks if the bot is up |
| `info` | Displays bot uptime, group count, and command count |
| `grouplink` (`invite`) | Sends the group invite link in DM (when enabled) |
| `mods` (`owner`) | Displays the moderator's contact info |
| `profile` (`p`, `pf`) | Displays the profile of the tagged/mentioned user |
| `rank` (`stats`) | Displays the user's rank card and stats |
| `rule` (`rules`) | Displays bot usage rules |
| `support` (`sup`) | Sends support group info in DM |
| `exp` (`xp`) | Views the tagged user's XP |

| Fun | Usage |
| --- | ----- |
| `trigger` | Creates a triggered sticker from a tagged/quoted image or profile picture |
| `akatsuki` (`aka`) | Creates an Akatsuki sticker from an image or profile picture |
| `gay` | Creates a rainbow overlay sticker from an image or profile picture |
| `react` (`r`, `pat`, `hug`, ...) | Sends anime reaction GIFs |
| `ship` | Ships two users with compatibility percentage |
| `marry` | Sends a marriage celebration GIF for tagged users |
| `question` | Asks you a random question |
| `chat` (`bot`) | Chats with the bot in a group |
| `tengen` (`uzui`) | Chats in character as Tengen Uzui |
| `advice` / `fact` / `joke` / `quote` | Sends random advice, facts, jokes, or quotes |
| `truth` / `dare` | Gives a random truth or dare prompt |
| `circle` / `jail` / `rip` / `trash` / `wanted` | Generates fun image edits from an image or profile picture |
| `gamble` (`gr`) | Plays a coin-direction gamble game |
| `meme` (`m`) | Sends a random meme from Reddit |

| Games | Usage |
| ----- | ----- |
| `chess` | Launches a game of chess straight in the group chat |

| Moderation | Usage |
| ---------- | ----- |
| `activate` (`act`) | Activates group features (`events`, `mod`, `safe`, `nsfw`, `cmd`, `invitelink`) |
| `deactivate` (`deact`) | Deactivates group features |
| `add` | Adds a participant to the group by phone number |
| `antivirtex` (`antiv`) | Sends a spacing message to clear/cooldown chat |
| `close` / `open` | Locks or unlocks group messaging for non-admins |
| `delete` (`del`) | Deletes the bot's quoted message (admin only) |
| `everyone` (`all`, `ping`) | Tags all participants in the group |
| `groupchange` (`gset`) | Updates the group subject or description |
| `promote` / `demote` | Promotes or demotes tagged users in the group |
| `purge` | Removes all members from the group (group owner only) |
| `remove` (`kick`, `boom`) | Removes tagged users from the group |
| `revoke` | Revokes the group invite link |

| NSFW | Usage |
| ---- | ----- |
| `nsfwneko` (`nneko`) | Sends a random NSFW neko image (requires `activate nsfw`) |
| `nsfwwaifu` (`nwaifu`) | Sends a random NSFW waifu image |
| `nsfwkitsune` (`nkitsune`) | Sends a random NSFW kitsune image |
| `nsfwpaper` (`npaper`) | Sends NSFW artwork by category (`yuri`, `lewdkemo`, `hentai`, `erofeet`, `tits`, `trap`) |
| `anal` / `blowjob` / `maid` / `masturbation` / `pussy` / `thighs` | Sends category-specific NSFW media |
| `hsearch` (`hs`) / `nhentai` (`nh`) / `rhentai` (`rh`) | Searches doujin metadata or generates a preview PDF |

| Utils | Usage |
| ----- | ----- |
| `attp` (`ap`) | Creates an animated rainbow text sticker |
| `blur` | Blurs the tagged image or profile picture |
| `doggo` / `kitten` | Sends a random dog or cat image |
| `getgif` (`gif`) | Searches for a GIF by keyword |
| `google` (`g`, `search`) | Searches the web (`GOOGLE_API_KEY` + `GOOGLE_CX` optional; falls back to DuckDuckGo/Wikipedia) |
| `ppcouple` (`pp`) | Sends matching anime profile picture pairs |
| `retrieve` | Retrieves a quoted `viewOnceMessage` image or video |
| `screenshot` (`ss`) | Captures a screenshot of a public URL |
| `space` | Shows astronaut space info |
| `steal` (`take`) | Re-packs a quoted sticker with custom pack/author metadata |
| `sticker` (`s`) | Converts a tagged/quoted image or video into a WebP sticker |
| `stickerserach` (`stickersearch`) | Searches and converts a GIF/sticker into a WhatsApp sticker |
| `subred` (`sr`, `reddit`) | Fetches a random post from a specified subreddit |
| `trandinggoogle` (`trendinggoogle`) / `trandingyt` (`trendingyt`) | Shows trending Google searches or YouTube videos by country |
| `translate` (`tr`) | Translates text to the given language code |
| `wikipedia` (`wiki`) | Fetches a Wikipedia summary for a query |

| Weeb | Usage |
| ---- | ----- |
| `anime` (`ani`) / `manga` (`mnga`) | Fetches anime or manga details from MyAnimeList / AniList |
| `animepaper` (`apaper`) | Sends anime art (`holo`, `fox_girl`, `kemonomimi`, `feet`) |
| `animequote` (`aq`) | Sends a random anime quote or quote by character |
| `ameme` | Sends a random anime meme |
| `character` (`chara`) / `genshincharacter` (`gchara`) | Fetches anime or Genshin Impact character info |
| `crossplay` (`cp`) | Sends a random cosplay image |
| `haigusha` (`hg`) / `infowaifu` | Sends a random anime character with profile details |
| `kitsune` (`foxgirl`) / `neko` (`catgirl`) / `waifu` (`wife`) | Sends random anime character images |
| `pokemon` (`pkmn`) | Fetches Pokédex stats and artwork for a Pokémon |
| `recommend` (`reco`) | Recommends currently airing anime |
| `rpaper` / `wallpaper` (`wpaper`) | Sends random or searched anime wallpapers |

| Logo | Usage |
| ---- | ----- |
| `blackpink`, `box`, `candy`, `christmas`, `crack`, `deepsea`, `devil`, `fiction`, `foggywindow`, `glitch`, `graffitiart`, `harrypotter`, `horror`, `metaldark`, `thunder`, `transformer` | Renders styled PNG logos from your text |

| Coding | Usage |
| ------ | ----- |
| `github` (`gh`) | Sends GitHub user or repository info |

| Educative | Usage |
| --------- | ----- |
| `brainly` (`br`) | Searches answers/summaries for a question |
| `calculator` (`calc`) | Evaluates mathematical expressions |
| `crypto` (`cr`, `coins`) | Fetches cryptocurrency prices |
| `element` (`e`) | Shows periodic table details for an element |
| `ip` (`iplookup`) | Looks up geolocation info for an IP address |
| `trivia` (`t`) | Sends a trivia question (`easy` / `medium` / `hard`) |
| `urbandictionary` (`ud`) | Fetches Urban Dictionary definitions |
| `weather` (`wthr`) / `weather2` | Sends weather report for a place |

| Dev | Usage |
| --- | ----- |
| `ban` / `unban` | Bans or unbans tagged users from using the bot (`MODS` only) |
| `broadcast` (`bc`) | Broadcasts an announcement to all active groups (`MODS` only) |
| `disable` / `enable` | Globally disables or re-enables a bot command (`MODS` only) |
| `eval` | Evaluates JavaScript (`MODS` only) |
| `join` / `leave` | Joins a group by invite link or leaves the current group (`MODS` only) |
| `setprefix` | Updates the bot command prefix at runtime (`MODS` only) |
| `status` | Posts text, image, or video to WhatsApp status (`MODS` only) |

---

## Contact

<p align="center">
  <a href="https://telegram.me/festverse"><img src="https://img.shields.io/badge/Telegram-2CA5E0?style=for-the-badge&logo=telegram&logoColor=white"/></a>
  <a href="https://instagram.com/festverse_"><img src="https://img.shields.io/badge/Instagram-E4405F?style=for-the-badge&logo=instagram&logoColor=white"/></a> 
  <a href="https://wa.me/916353179092"><img src="https://img.shields.io/badge/WhatsApp-25D366?style=for-the-badge&logo=whatsapp&logoColor=white" /></a>
</p>

## License

Licensed under the **GNU Affero General Public License v3.0 (AGPL-3.0)** - see [`LICENSE`](LICENSE) for details.
