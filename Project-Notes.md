# Project notes: zahru chat, VUS chat, MZK and MZK Player

One combined reference for all of the projects. Last updated 2026-12-22 (UI fixes in zahru chat).

**Contents**

- [How this file is kept up to date](#how-this-file-is-kept-up-to-date)
- [Projects at a glance](#projects-at-a-glance)
- [Part A: zahru chat](#part-a-zahru-chat)
- [Part B: VUS chat, MZK and MZK Player](#part-b-vus-chat-mzk-and-mzk-player)
- [Part C: Where the older notes disagree](#part-c-where-the-older-notes-disagree)
- [Part D: Change log](#part-d-change-log)

---

## How this file is kept up to date

- Every time something is added or changed in any of these projects, it goes into the right part of this file and gets a dated line in [Part D](#part-d-change-log).
- The file lives only where I last sent it, so **keep the latest copy**. If you start a new chat, attach this file and I'll carry on from it.
- Never put secrets in here: no passwords, shared secrets, private keys or staff account lists. Firebase web config keys are public identifiers, but I still leave them out.

## Projects at a glance

| Project | What it is | Firebase project | Where |
|---|---|---|---|
| **zahru chat** | Single-file realtime chat room, black starry look. Accounts, ranks, replies, Last.fm, notifications, ban and mute. | `zahruchat` | `index.html` (own hosting) |
| **VUS D.C** | Browser chat and DM app: chat, channels, DMs, shop, crates, coins, quests, 1v1 games, bot practice. Plain HTML/JS/CSS, Firebase Realtime Database, small Vercel API. | `vus-dc` (split with `vus-chatz` started, not live) | GitHub `Cra-Z-Gaming/VUS`, folder `Chat-DM/` |
| **MZK** | Single-file web music player. Streams songs from a GitHub repo, optional accounts and sync. | `mzk-playa` | GitHub `Cra-Z-Gaming/VUS`, path `Apps/MZK`; music in `Cra-Z-Gaming/mzk` |
| **MZK Player** | Second, custom single-file player using MZK's library and publishing "now playing" to VUS chat. | `mzk-playa` | `MZK-Player.html` |

How VUS, MZK and MZK Player connect: MZK and MZK Player write the current song to the MZK Firestore. VUS chat only reads it. zahru chat is separate and shares nothing with them.

---

# Part A: zahru chat

A single-file realtime chat site with an OLED-black starry look ("a quiet room under the stars"), built on Firebase Authentication and Cloud Firestore.

## A1. Overview

- **Stack:** one `index.html` with HTML, CSS and JS inline. Firebase 10.12.2 loaded as ES modules from `gstatic.com`. No build step.
- **Firebase project:** `zahruchat`. Database `(default)`, location `nam5`, Spark (free) plan.
- **Usernames** become internal emails: `<lowercase name>@nebula.chat`. 3-20 letters, numbers or underscores. Passwords need 8+ characters.
- **Single room:** `ROOM = "global"`. Change the constant for separate rooms.
- **Must be served over http(s).** Opening the file from disk fails because it uses ES modules.
- **Font:** Outfit (Google Fonts), falling back to Segoe UI and system fonts.
- **Live URLs (Firebase Hosting):** `https://zahruchat.web.app` and `https://zahruchat.firebaseapp.com`. Other domains must be added under Authentication, Settings, Authorized domains.

## A2. Files

| File | Purpose |
|---|---|
| `index.html` | The whole app. Use the latest version (the one with ban and mute). |
| `firestore.rules` | Full Firestore rules. Paste into Firestore Database, Rules, and Publish. Replaces everything there. |
| `sw.js` | **No longer needed.** Only the older two-file version used it, for Android notifications. |

If you add a Last.fm API key to `index.html`, paste it again into each new version, because updates overwrite it.

## A3. Features

**Layout (Discord style, zahru colours)**
- Far-left rail with two buttons: **direct messages** (badge counts unread chats) and **zahru chat** (the server).
- Next column: the channel list in the server, or your conversation list in direct messages. Your avatar, name and status sit at the bottom; click them to open your profile page, or the gear for settings. The voice panel sits above it and stays visible in both sections.
- Top bar: channel or person name, connection status, call button (DMs only), announcements, **manage** (the rank members panel) and **online** (shows or hides the member list). Direct messages have no member list.
- Messages are flat rows, everyone on the left, with name and time. Messages from the same person within 7 minutes are grouped, and replies always show the name. Reply and delete appear on hover.
- Under 1000 px the rail and list are one drawer (menu button).
- The layout styles are one block at the end of the `<style>` section, headed `DISCORD-STYLE LAYOUT`.

**Look and feel**
- Pure `#000` background, three-layer twinkling starfield with mouse and tilt parallax, shooting stars, spring animations.
- **Heavy motion:** slam-in messages, bouncy popups and panels, list staggers on view switches, press ripples, a particle burst on send, drifting aurora, floating and pulsing accents. CSS block headed `HEAVY MOTION` plus one small script at the end of `index.html`. Off in low-end mode (devices reporting 4 or fewer cores or 4 GB or less, or slow frames) and with "reduce motion"; paused in hidden tabs.
- The sky flares and a ripple fires when messages are sent or received. It lightens itself on slow devices and respects "reduce motion".
- "zahru chat" wordmark with a twinkling star logo. The UI is lowercase; people's own messages stay as typed.

**Chat**
- Realtime messages, last 50 loaded, max 500 characters, grouped by sender.
- Images: a **+** button on the left of the message bar (or paste an image) attaches a picture, with a preview chip and an x to remove it. Images are resized in the browser (about 900 px, jpeg) and stored inside the message as a data URL (`image`, max 230,000 characters, `IMG_MAX` in `index.html`). Click an image to view it full screen. A message can be text, an image, or both.
- **Channels:** the server's sidebar lists text channels and voice channels. Edit `TEXT_CHANNELS` and `VOICE_CHANNELS` near the top of the script to add, rename or remove them (ids: letters, numbers and dashes; `global` is the original room). Text channels are just rooms, so each keeps its own messages and typing indicators. Under 1000 px the list is in the drawer (the menu button in the header).
- **Voice (WebRTC):** click a voice channel to join (needs mic permission and https). Audio is peer to peer, a full mesh, up to `VC_MAX` (8) people per channel. Firestore carries only the signaling (`voice/{channel}/members` and `voice/{channel}/signals`). Controls: mic on/off, deafen, leave, and a volume slider per person. STUN servers are set in `ICE_SERVERS`; add a TURN server there for people on strict networks.
- **Resizable panels:** drag the edge of the channel list, the edge of the online list, or the top edge of the voice panel. Sizes are remembered per device (localStorage).
- Login screen text under the logo is the `LOGIN_TAGLINE` string near the top of the script. Edit that one line to change it.
- Replies: hover a message and press the reply arrow. The quote shows above your message and clicking it jumps to the original.
- Typing indicators, per-rank slow mode, delete button for ranks with `canDelete`.

**Direct messages**
- Open someone's profile (click their name, avatar or an entry in the online list) and press **send a message**. Direct messages have their own section (the top button on the rail), apart from the channels. Chats are listed newest first with a dot for unread ones, a count on the rail button, and a dot on the menu button on phones. The rail button reopens your last conversation.
- A DM works like a channel: replies, images, typing indicator, the same 500 character limit and slow mode. Differences: you can delete only your own DM messages (rank does not matter), and a banned or muted member can't send.
- Private: only the two people in a conversation can read it, owners and admins included (the rules enforce it). You can still see the data as the project owner in the Firebase console.
- When someone writes to you in a DM you don't have open, a popup appears (and a browser alert if reply notifications are on). The unread dot is remembered per device (localStorage `zchat_dmseen_<uid>`).

**Announcements and maintenance mode (settings block)**
- Both are controlled by the `window.ZC` block near the top of `index.html` (search for `EDIT ME: site settings`). It is a plain script, so it works even if Firebase is blocked.
- `announcements`: a list of `{title, date, text}` entries, newest first. The window opens every time the page is opened, and again from the megaphone in the header. `announcements:[]` turns it off. Text is plain text (no HTML), new lines work.
- `maintenance:true`: shows a full-screen maintenance page (`maintenanceTitle`, `maintenanceText`). Nobody can sign in or sign up, and saved logins are not used. The saved login is **not** deleted, so with `maintenance:false` and a fresh deploy everyone is let straight back in.
- Changing either needs a redeploy of `index.html`. Anyone who already has the page open keeps chatting until they refresh.

**Auto scroll**
- Follows new messages while you're at the bottom. If you scroll up, new messages leave you where you are. Scrolling back down or sending a message starts following again.
- Stays at the bottom through bursts, a taller message box, the reply bar, screen resizes and late-loading rank badges.

**Profile page and settings**
- Your own profile is a full page (photo, status, custom status, bio, Last.fm, and a preview of how others see you), with a **settings** tab next to it and **sign out** in the same menu.
- Settings: press enter to send, compact messages, show member list, starfield background, reply notifications, accent colour, message text size, clock format, calm mode, spell check, blur images, popup sound, reset panel sizes, reset all. Shortcuts: Ctrl/Cmd+comma, `/`, Ctrl/Cmd+Enter. A jump to latest button shows when scrolled up. Saved per device (localStorage `zchat_prefs`).
- Other people's profiles are still a popup card. Clicking your own name in chat shows your card with an **edit profile** button.

**Coins, quests, shop**
- `wallets/{uid}`: coins, day, ts, room, last, msgs, replies, images, polls, claimed, owned. 2 coins per channel message at most every 15s (not DMs). Daily quests reset at midnight UTC: chat 10 (30), reply 3 (20), image (15), poll (15). Shop: frost 100, gold 150, double 200, nebula 300; glow and banners are free. Also: ember ring 150, rose bloom 150, eclipse 250, aurora 350; nameplates (`users/{uid}.plate`, shown in the member list): starlight 100, nebula 200, aurora 300, ember 200, gold 250, comet 350.
- Numbers live in both `index.html` (`QUESTS`, `SHOP`) and the rules.

- Shop and quests are separate views, listed in the direct messages sidebar. Owners add and remove quests on the quests view (`quests/{id}`: label, type, goal, pay; daily) and give or take coins from a profile card.

**Cosmetics**
- Banner: `banners/{uid}` = {img}, 600x200 jpeg, max 60,000 characters, read only when a card or your profile page opens (cached until sign out or reload). Decoration: `users/{uid}.deco`, one of glow, gold, nebula, frost, double (list is in the page and the rules).

**Polls**
- Bar-chart button by the composer, in channels and DMs. 2 to 6 options, one vote each, click again to remove. Stored on the message (`text` = question, `poll` = options, `votes` = {uid: index}).

**Cleanup and usage**
- Channel messages older than `MSG_DAYS` (7) are deleted by members' browsers, at most once a day per browser, 200 per channel per run. DMs are never touched. The rules use the same 7 days.
- To use less Firebase: local cache (stays on the device after sign out), 50 messages loaded, slower heartbeat, typing and read receipts.

**Profiles**
- Avatar (cropped square, resized to 128px, stored in the user doc), bio (160 characters), status (online, idle, do not disturb, invisible), custom status (40 characters), Last.fm username.

**Presence and sidebar**
- Heartbeat doc in `presence/{uid}` every 120s. Online means a heartbeat under 290s old. Idle after 5 minutes of inactivity or a hidden tab.
- Online sidebar grouped by rank, then offline. A drawer on screens under 1000px wide.

**Ranks**
- Badges and colours from the `ranks` collection. Members tab (shown to ranks with `canManage`) with rank dropdowns limited to ranks below your own.

**Last.fm now playing**
- Each viewer's browser asks Last.fm directly (`user.getrecenttracks`, needs only the API key). Shows in the online sidebar and on profile cards. Hidden for offline and invisible members.

**Reply notifications**
- Away from the tab: unread count in the title, plus a browser alert if turned on in settings (off during do not disturb).
- Scrolled up reading: an in-chat popup.
- The chat tab must stay open, since there's no push when it's fully closed. Android system alerts don't work in the single-file version.

**Ban and mute (owners only)**
- On another member's profile, under "owner tools".
- Mute: 10 minutes, 1 hour, 1 day or until unmuted. Blocks messages and typing.
- Ban: saves the ban in `moderation/{uid}` (with the member's name), then deletes their `users` and `presence` documents, so they disappear from the online list, the members panel and every other list. Their sign-in record is kept on purpose, so logging in again shows the banned screen (deleting it would let them re-register the name). Owners see a "banned" list at the bottom of the members panel with an unban button. Unbanning lets them back in with a fresh profile at rank member. Bans made before this change are cleaned up automatically the next time an owner opens the page.
- Online list: shows every member, grouped by rank (highest first). Inside each rank, online members come first and offline ones are dimmed. Headings show online/total.
- Owners can't act on themselves or other owners. Stored in `moderation/{uid}`.

## A4. Data model

| Path | Fields | Notes |
|---|---|---|
| `users/{uid}` | `name`, `rank`, `createdAt`, optional `bio`, `status`, `statusText`, `photo`, `lastfm` | Created on first login with rank `member`. |
| `ranks/{rankId}` | `label`, `color`, `glow`, `level`, `canDelete`, `canManage`, optional `cooldown` | Created and edited only in the Firebase console. |
| `presence/{uid}` | `ts`, `idle`, `off` | Heartbeat. |
| `rooms/global/messages/{id}` | `text`, `name`, `uid`, `ts`, optional `replyTo {id, name, uid, text}`, optional `image` | `text` may be empty when `image` is present. |
| `rooms/global/typing/{uid}` | `name`, `ts` | Short-lived, deleted when typing stops. |
| `dms/{pair}` | `members` (two uids, sorted), `lastTs`, `lastFrom` | One per DM conversation. `pair` is the two uids sorted and joined with `_`. Used for the DM list and unread dots. |
| `dms/{pair}/messages/{id}` | same fields as a channel message | Only the two members can read or write. Only the sender can delete. |
| `dms/{pair}/typing/{uid}` | `name`, `ts` | Same as channel typing. |
| `moderation/{uid}` | `banned`, `muted`, `mutedUntil`, `by`, `at`, `name` | Written by owners. |
| `voice/{channel}/members/{uid}` | `name`, `ts`, `mic` | Who is in a voice channel. Heartbeat every 20 s; entries older than 75 s are ignored. Deleted on leave. |
| `voice/{channel}/signals/{id}` | `from`, `to`, `type` (`offer`, `answer`, `ice`), `data`, `ts` | WebRTC signaling. Only the recipient can read; deleted as soon as it is handled. |

## A5. Rank documents

Create these in the `ranks` collection. The **document id is the rank name**. Field types matter: `label` and `color` are strings, `level` is a **number**, the rest are **booleans**. The rules also accept numbers or booleans typed as text (`"100"`, `"true"`), but use proper types.

| id | label | color | level | canDelete | canManage | glow |
|---|---|---|---|---|---|---|
| `owner` | Owner | `#ffcf5a` | 1000 | true | true | true |
| `admin` | Admin | `#ff6b8b` | 100 | true | true | true |
| `mod` | Mod | `#6dffb0` | 50 | true | false | false |
| `vip` | VIP | `#ffd166` | 10 | false | false | false |

- `member` is the default at level 0 and needs no document or badge.
- Optional `cooldown` (seconds) on a rank overrides slow mode. Built-in defaults: 4s for members; owner 0, admin 1, mod and VIP 3.
- A rank can only assign ranks, and edit people, **strictly below** its own level. Nobody can change their own rank. Another owner can only be created by editing `rank` in the console.
- Rank changes in the console show live in the chat, including on old messages.

## A6. Security rules (`firestore.rules`)

The current rules file is the source of truth; this is what it does.

- Everything needs sign-in, and banned users can't read or write anything.
- Message and typing names must match the sign-in username, so nobody can post as someone else. Messages are checked for length, allowed fields and server timestamps.
- Members can edit their own profile (`name`, `bio`, `statusText`, `status`, `photo`, `lastfm`, with size and format checks) but never their own `rank`.
- Rank changes need `canManage`, only for people and ranks below your own `level`.
- `presence` is only writable by the owner of that document.
- Owners can delete the `users` and `presence` documents of an account only after it is banned, and never their own or another owner's.
- Ban and mute need the rank ID `owner`, and can't target yourself or other owners.
- Mutes block creating messages and typing markers.
- Voice: members can write only their own `voice/.../members/{uid}`; signals can only be created as yourself, are readable only by the recipient, and muted users can't join voice. Voice channel ids are not restricted by the rules.
- Messages may carry an optional `image`: a `data:image/jpeg;base64,` string up to 230,000 characters. A message needs text, an image, or both.
- Direct messages: `dms/{pair}` and everything under it is readable and writable only by the two uids in the id (the id must be two different uids joined by `_`). The conversation doc must list exactly those two members, `lastFrom` must be you and `lastTs` a server timestamp. DM messages go through the same `validMsg()` check as channel messages. Only the sender can delete a DM message. Muted users can't send.
- Slow mode is enforced only by the page, so a modified page can bypass it.
- Anything not listed is blocked. The Firebase web API key in `index.html` is a public identifier, not a secret; the rules are what protect the data.


### Current `firestore.rules`

Full file as of 2026-12-22 (adds DM calls and read receipts). Paste it into Firestore Database, Rules, and Publish. It replaces everything there. Rules contain no secrets.

```
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {

    function signedIn() { return request.auth != null; }

    // bans and mutes live in moderation/<user id>
    function modPath() { return /databases/$(database)/documents/moderation/$(request.auth.uid); }
    function banned() { return exists(modPath()) && get(modPath()).data.get('banned', false) == true; }
    function muted() {
      return exists(modPath()) && get(modPath()).data.get('muted', false) == true
        && (get(modPath()).data.get('mutedUntil', null) == null
            || get(modPath()).data.mutedUntil > request.time);
    }
    function active() { return signedIn() && !banned(); }
    function isMe(id) { return active() && request.auth.uid == id; }
    // usernames sign in as <lowercase name>@nebula.chat, so nobody can post under another name
    function myName(n) { return n is string && n.lower() + '@nebula.chat' == request.auth.token.email; }

    function myRank() {
      return get(/databases/$(database)/documents/users/$(request.auth.uid)).data.get('rank', 'member');
    }
    function rankExists(r) { return exists(/databases/$(database)/documents/ranks/$(r)); }
    function rankData(r) { return get(/databases/$(database)/documents/ranks/$(r)).data; }
    // int() and string() also accept values typed as text in the console, like "100" or "true"
    function level(r) { return rankExists(r) ? int(rankData(r).get('level', 0)) : 0; }
    function canI(flag) { return rankExists(myRank()) && string(rankData(myRank()).get(flag, false)).lower() == 'true'; }

    // owners (rank id "owner") ban and mute. They can't act on themselves or other owners.
    function isOwner() { return active() && myRank().lower() == 'owner'; }
    function targetIsOwner(id) {
      return exists(/databases/$(database)/documents/users/$(id))
        && get(/databases/$(database)/documents/users/$(id)).data.get('rank', 'member').lower() == 'owner';
    }
    // true when moderation/<id> says this account is banned (owners delete a banned account's profile and presence)
    function isBanned(id) {
      return exists(/databases/$(database)/documents/moderation/$(id))
        && get(/databases/$(database)/documents/moderation/$(id)).data.get('banned', false) == true;
    }
    match /moderation/{userId} {
      // everyone may check their own status, even while banned
      allow get: if (signedIn() && request.auth.uid == userId) || isOwner();
      allow list: if isOwner();
      allow create, update: if isOwner() && request.auth.uid != userId && !targetIsOwner(userId)
        && request.resource.data.keys().hasOnly(['banned', 'muted', 'mutedUntil', 'by', 'at', 'name'])
        && (!('name' in request.resource.data) || (request.resource.data.name is string && request.resource.data.name.size() <= 40))
        && request.resource.data.banned is bool
        && request.resource.data.muted is bool
        && (request.resource.data.mutedUntil == null || request.resource.data.mutedUntil is timestamp)
        && request.resource.data.by == request.auth.uid
        && request.resource.data.at == request.time;
    }

    function isMutedUser(id) {
      let m = get(/databases/$(database)/documents/moderation/$(id)).data;
      return m.get('muted', false) == true && (m.get('mutedUntil', null) == null || m.mutedUntil > request.time);
    }
    // public marker that leaves a muted or banned person out of member lists
    match /hidden/{userId} {
      allow read: if active();
      allow create, update: if isOwner() && request.auth.uid != userId && !targetIsOwner(userId)
        && request.resource.data.keys().hasOnly(['until']);
      allow delete: if isOwner();
    }

    // which accounts have signed in on which browser
    function onDevice(device) {
      return exists(/databases/$(database)/documents/deviceLinks/$(request.auth.uid + '_' + device));
    }
    match /deviceLinks/{linkId} {
      allow read: if isOwner() || (active() && onDevice(resource.data.device));
      allow create, update: if active()
        && request.resource.data.keys().hasOnly(['uid', 'device', 'name', 'ts'])
        && request.resource.data.uid == request.auth.uid
        && request.resource.data.device is string && request.resource.data.device.size() == 32
        && linkId == request.auth.uid + '_' + request.resource.data.device
        && myName(request.resource.data.name)
        && request.resource.data.ts == request.time;
    }

    // ranks are edited only in the Firebase console
    match /ranks/{rank} {
      allow read: if active();
      allow write: if false;
    }

    match /users/{userId} {
      allow read: if active();

      allow create: if isMe(userId)
        && request.resource.data.keys().hasOnly(['name', 'rank', 'createdAt'])
        && request.resource.data.rank == 'member'
        && myName(request.resource.data.name)
        && request.resource.data.createdAt == request.time;

      // owners delete the profile of an account that is already banned (never themselves or another owner)
      allow delete: if isOwner() && request.auth.uid != userId && !targetIsOwner(userId) && isBanned(userId);

      // your own profile: never your rank
      allow update: if isMe(userId) && validProfileEdit();

      // rank managers: only the rank field, only for people and ranks below their own
      allow update: if active() && request.auth.uid != userId
        && request.resource.data.diff(resource.data).affectedKeys().hasOnly(['rank'])
        && canI('canManage')
        && level(resource.data.get('rank', 'member')) < level(myRank())
        && (request.resource.data.rank == 'member' || rankExists(request.resource.data.rank))
        && level(request.resource.data.rank) < level(myRank());
    }

    function validProfileEdit() {
      let d = request.resource.data;
      let changed = d.diff(resource.data).affectedKeys();
      return changed.hasOnly(['name', 'bio', 'statusText', 'status', 'photo', 'lastfm', 'lbz', 'deco', 'plate'])
        && (!changed.hasAny(['deco']) || (d.deco in ['', 'glow']
            || d.deco in get(/databases/$(database)/documents/wallets/$(request.auth.uid)).data.owned))
        && (!changed.hasAny(['plate']) || d.plate == ''
            || (d.plate in ['p_star', 'p_nebula', 'p_aurora', 'p_ember', 'p_gold', 'p_comet']
                && d.plate in get(/databases/$(database)/documents/wallets/$(request.auth.uid)).data.owned))
        && (!changed.hasAny(['name']) || myName(d.name))
        && (!changed.hasAny(['bio']) || (d.bio is string && d.bio.size() <= 160))
        && (!changed.hasAny(['statusText']) || (d.statusText is string && d.statusText.size() <= 40))
        && (!changed.hasAny(['status']) || d.status in ['online', 'idle', 'dnd', 'invisible'])
        && (!changed.hasAny(['photo']) || !('photo' in d)
            || (d.photo is string && d.photo.size() <= 24000
                && d.photo.matches('data:image/(jpeg|webp|png);base64,[A-Za-z0-9+/=]+')))
        && (!changed.hasAny(['lbz']) || !('lbz' in d)
            || (d.lbz is string && d.lbz.matches('[^/?#%]{1,64}')))
        && (!changed.hasAny(['lastfm']) || !('lastfm' in d)
            || (d.lastfm is string && d.lastfm.matches('[A-Za-z0-9_-]{2,15}')));
    }

    // ---- coins, quests and shop (keep the numbers in step with index.html) ----
    function emptyWallet() {
      return {'coins': 0, 'day': 0, 'ts': timestamp.date(2000, 1, 1), 'msgs': 0, 'replies': 0, 'images': 0, 'polls': 0, 'claimed': [], 'owned': []};
    }
    // 2 coins for a brand new channel message written in the same batch, at most every 15s
    function earn(o) {
      let d = request.resource.data;
      let path = /databases/$(database)/documents/rooms/$(d.room)/messages/$(d.last);
      let m = getAfter(path).data;
      let same = o.day == d.day;
      return d.keys().hasOnly(['coins', 'day', 'ts', 'room', 'last', 'msgs', 'replies', 'images', 'polls', 'claimed', 'owned'])
        && !muted() && !exists(path) && m.uid == request.auth.uid
        && d.ts == request.time && o.ts < request.time - duration.value(15, 's')
        && d.day == int(request.time.toMillis() / 86400000)
        && d.coins == o.coins + 2
        && d.msgs == (same ? o.msgs : 0) + 1
        && d.replies == (same ? o.replies : 0) + ('replyTo' in m ? 1 : 0)
        && d.images == (same ? o.images : 0) + ('image' in m ? 1 : 0)
        && d.polls == (same ? o.polls : 0) + ('poll' in m ? 1 : 0)
        && d.claimed == (same ? o.claimed : [])
        && d.owned == o.owned;
    }
    function customQuest(id) {
      let c = get(/databases/$(database)/documents/quests/$(id)).data;
      return [c.type, c.goal, c.pay];
    }
    function ownerNewWallet() {
      let d = request.resource.data;
      return d.keys().hasOnly(['coins', 'day', 'ts', 'msgs', 'replies', 'images', 'polls', 'claimed', 'owned'])
        && d.coins is int && d.coins >= 0 && d.coins <= 100000 && d.day == 0 && d.ts == timestamp.date(1970, 1, 1)
        && d.msgs == 0 && d.replies == 0 && d.images == 0 && d.polls == 0 && d.claimed == [] && d.owned == [];
    }
    // custom quests, added by owners
    match /quests/{questId} {
      allow read: if active();
      allow delete: if isOwner();
      allow create: if isOwner()
        && request.resource.data.keys().hasOnly(['label', 'type', 'goal', 'pay'])
        && request.resource.data.label is string && request.resource.data.label.size() <= 60
        && request.resource.data.type in ['msgs', 'replies', 'images', 'polls']
        && request.resource.data.goal is int && request.resource.data.goal >= 1 && request.resource.data.goal <= 500
        && request.resource.data.pay is int && request.resource.data.pay >= 1 && request.resource.data.pay <= 10000;
    }
    function claim() {
      let d = request.resource.data;
      let o = resource.data;
      let id = d.claimed[d.claimed.size() - 1];
      let built = {'chat': ['msgs', 10, 30], 'reply': ['replies', 3, 20], 'image': ['images', 1, 15], 'poll': ['polls', 1, 15]};
      let q = id in built ? built[id] : customQuest(id);
      return d.diff(o).affectedKeys().hasOnly(['claimed', 'coins'])
        && o.day == int(request.time.toMillis() / 86400000)
        && !(id in o.claimed) && d.claimed == o.claimed.concat([id])
        && o[q[0]] >= q[1] && d.coins == o.coins + q[2];
    }
    function buy() {
      let d = request.resource.data;
      let o = resource.data;
      let item = d.owned[d.owned.size() - 1];
      let price = {'frost': 100, 'gold': 150, 'double': 200, 'nebula': 300,
        'ember': 150, 'rose': 150, 'eclipse': 250, 'aurora': 350, 'p_star': 100, 'p_nebula': 200, 'p_aurora': 300, 'p_ember': 200, 'p_gold': 250, 'p_comet': 350}[item];
      return d.diff(o).affectedKeys().hasOnly(['owned', 'coins'])
        && !(item in o.owned) && d.owned == o.owned.concat([item])
        && d.coins == o.coins - price && d.coins >= 0;
    }
    match /wallets/{userId} {
      allow read: if isMe(userId) || isOwner();
      // owners can give or take coins
      allow create: if isOwner() && ownerNewWallet();
      allow update: if isOwner() && request.resource.data.diff(resource.data).affectedKeys().hasOnly(['coins'])
        && request.resource.data.coins is int && request.resource.data.coins >= 0;
      allow create: if isMe(userId) && earn(emptyWallet());
      allow update: if isMe(userId) && (earn(resource.data) || claim() || buy());
    }

    match /banners/{userId} {
      allow read: if active();
      allow create, update: if isMe(userId)
        && request.resource.data.keys().hasOnly(['img'])
        && request.resource.data.img is string && request.resource.data.img.size() <= 60000
        && request.resource.data.img.matches('data:image/jpeg;base64,[A-Za-z0-9+/=]+');
      allow delete: if isMe(userId) || isOwner();
    }

    match /presence/{userId} {
      allow read: if active();
      allow create, update: if isMe(userId)
        && request.resource.data.keys().hasOnly(['ts', 'idle', 'off'])
        && request.resource.data.ts == request.time
        && request.resource.data.idle is bool
        && request.resource.data.off is bool;
      allow delete: if isOwner() && request.auth.uid != userId && isBanned(userId);
    }

    match /rooms/{room}/messages/{messageId} {
      allow read: if active();
      allow create: if active() && !muted() && validMsg();
      allow update: if active() && !muted() && validVote();
      // anyone may clear channel messages older than 7 days (keep in step with MSG_DAYS in index.html)
      allow delete: if active() && (resource.data.ts < request.time - duration.value(7, 'd')
        || canI('canDelete')
        || (isOwner() && !targetIsOwner(resource.data.uid)
            && exists(/databases/$(database)/documents/moderation/$(resource.data.uid))
            && (isBanned(resource.data.uid) || isMutedUser(resource.data.uid))));
    }

    // the checks every chat message must pass, in channels and in direct messages
    function validMsg() {
      let d = request.resource.data;
      return d.keys().hasOnly(['text', 'name', 'uid', 'ts', 'replyTo', 'image', 'poll', 'votes'])
        && d.uid == request.auth.uid
        && myName(d.name)
        && d.text is string
        && d.text.size() <= 500
        // a message needs text, an image, or both
        && (d.text.size() > 0 || 'image' in d)
        && d.ts == request.time
        && (!('image' in d) || validImage(d.image))
        && (!('replyTo' in d) || validReply(d.replyTo))
        && (('poll' in d) ? validPoll(d) : !('votes' in d));
    }

    function validOpt(p, i) { return p.size() <= i || (p[i] is string && p[i].size() <= 80); }
    function validPoll(d) {
      let p = d.poll;
      return p is list && p.size() >= 2 && p.size() <= 6 && d.votes == {}
        && validOpt(p, 0) && validOpt(p, 1) && validOpt(p, 2) && validOpt(p, 3) && validOpt(p, 4) && validOpt(p, 5);
    }
    // a vote may only add, change or remove your own entry
    function validVote() {
      let v = request.resource.data.get('votes', {});
      return 'poll' in resource.data
        && request.resource.data.diff(resource.data).affectedKeys().hasOnly(['votes'])
        && v.diff(resource.data.votes).affectedKeys().hasOnly([request.auth.uid])
        && (!(request.auth.uid in v) || (v[request.auth.uid] is int
            && v[request.auth.uid] >= 0 && v[request.auth.uid] < resource.data.poll.size()));
    }

    // chat images are resized in the page and stored as a jpeg data URL (keep in step with IMG_MAX in index.html)
    function validImage(i) {
      return i is string && i.size() <= 230000
        && i.matches('data:image/jpeg;base64,.*');
    }

    function validReply(r) {
      return r is map
        && r.keys().hasOnly(['id', 'name', 'uid', 'text'])
        && r.id is string && r.id.size() <= 128
        && r.name is string && r.name.size() <= 40
        && r.uid is string && r.uid.size() <= 128
        && r.text is string && r.text.size() <= 180;
    }

    // ---- voice channels (WebRTC) ----
    // members/{uid}: who is in a voice channel (heartbeat every 20s, page treats entries older than 75s as gone)
    match /voice/{ch}/members/{userId} {
      allow read: if active();
      allow create, update: if isMe(userId) && !muted()
        && request.resource.data.keys().hasOnly(['name', 'ts', 'mic'])
        && myName(request.resource.data.name)
        && request.resource.data.ts == request.time
        && request.resource.data.mic is bool;
      allow delete: if isMe(userId);
    }
    // signals/{id}: short-lived offers, answers and ICE candidates between two people. Only the recipient can read them.
    match /voice/{ch}/signals/{sigId} {
      allow read: if active() && resource.data.to == request.auth.uid;
      allow create: if active() && !muted()
        && request.resource.data.keys().hasOnly(['from', 'to', 'type', 'data', 'ts'])
        && request.resource.data.from == request.auth.uid
        && request.resource.data.to is string && request.resource.data.to.size() <= 128
        && request.resource.data.type in ['offer', 'answer', 'ice']
        && request.resource.data.data is string && request.resource.data.data.size() <= 20000
        && request.resource.data.ts == request.time;
      allow delete: if active() && (resource.data.to == request.auth.uid || resource.data.from == request.auth.uid);
    }

    match /rooms/{room}/typing/{userId} {
      allow read: if active();
      allow create, update: if isMe(userId) && !muted()
        && request.resource.data.keys().hasOnly(['name', 'ts'])
        && myName(request.resource.data.name)
        && request.resource.data.ts == request.time;
      allow delete: if signedIn() && request.auth.uid == userId;
    }

    match /rooms/{room}/reads/{userId} {
      allow read: if active();
      allow create, update: if isMe(userId) && validRead();
    }
    function validRead() {
      return request.resource.data.keys().hasOnly(['name', 'ts'])
        && myName(request.resource.data.name)
        && request.resource.data.ts == request.time;
    }

    // ---- direct messages ----
    // A conversation id is the two user ids, sorted and joined with "_". dms/{pair} says who is in it and who spoke last
    // (for the unread dot). The messages and typing markers live under it. Only the two people in it can read or write
    // anything here. Owners and admins get no extra access.
    function inDm(pair) {
      let p = pair.split('_');
      return active() && p.size() == 2 && p[0] != p[1] && request.auth.uid in p;
    }
    match /dms/{pair} {
      allow get: if inDm(pair);
      allow list: if active() && request.auth.uid in resource.data.members;
      allow create, update: if inDm(pair) && !muted()
        && request.resource.data.keys().hasOnly(['members', 'lastTs', 'lastFrom'])
        && request.resource.data.members == pair.split('_')
        && request.resource.data.lastFrom == request.auth.uid
        && request.resource.data.lastTs == request.time;
    }
    match /dms/{pair}/messages/{messageId} {
      allow read: if inDm(pair);
      allow create: if inDm(pair) && !muted() && validMsg();
      allow update: if inDm(pair) && !muted() && validVote();
      // you can delete your own dm messages, nobody else's
      allow delete: if inDm(pair) && resource.data.uid == request.auth.uid;
    }
    match /dms/{pair}/typing/{userId} {
      allow read: if inDm(pair);
      allow create, update: if inDm(pair) && isMe(userId) && !muted()
        && request.resource.data.keys().hasOnly(['name', 'ts'])
        && myName(request.resource.data.name)
        && request.resource.data.ts == request.time;
      allow delete: if signedIn() && request.auth.uid == userId;
    }

    match /dms/{pair}/reads/{userId} {
      allow read: if inDm(pair);
      allow create, update: if inDm(pair) && isMe(userId) && validRead();
    }

    // ---- dm calls ----
    // calls/{callee} is the ring and state of a call to that person
    function validRing(callee) {
      let d = request.resource.data;
      return active() && !muted() && request.auth.uid != callee
        && d.keys().hasOnly(['from', 'name', 'status', 'ts'])
        && d.from == request.auth.uid
        && myName(d.name)
        && d.status == 'ringing'
        && d.ts == request.time;
    }
    function inCall(callee, a, b) {
      let caller = get(/databases/$(database)/documents/calls/$(callee)).data.from;
      return (a == callee && b == caller) || (a == caller && b == callee);
    }
    match /calls/{callee} {
      // a missing doc must be readable, so the caller can tell the call was declined
      allow get: if active() && (request.auth.uid == callee || resource == null || resource.data.from == request.auth.uid);
      allow create: if validRing(callee);
      // a call left behind (no update for 90s) can be replaced
      allow update: if validRing(callee) && resource.data.ts < request.time - duration.value(90, 's');
      // the person being called answers and keeps the call alive
      allow update: if isMe(callee)
        && request.resource.data.diff(resource.data).affectedKeys().hasOnly(['status', 'ts'])
        && request.resource.data.status == 'active'
        && request.resource.data.ts == request.time;
      allow delete: if signedIn() && (request.auth.uid == callee || resource.data.from == request.auth.uid);
    }
    match /calls/{callee}/signals/{sigId} {
      allow read: if active() && resource.data.to == request.auth.uid;
      allow create: if active() && !muted()
        && request.resource.data.keys().hasOnly(['from', 'to', 'type', 'data', 'ts'])
        && request.resource.data.from == request.auth.uid
        && inCall(callee, request.auth.uid, request.resource.data.to)
        && request.resource.data.type in ['offer', 'answer', 'ice']
        && request.resource.data.data is string && request.resource.data.data.size() <= 20000
        && request.resource.data.ts == request.time;
      allow delete: if active() && (resource.data.to == request.auth.uid || resource.data.from == request.auth.uid);
    }
  }
}
```

## A7. Setup checklist

1. **Authentication, Sign-in method:** enable **Email/Password**.
2. **Authentication, Settings, User actions:** make sure sign-up is enabled.
3. **Firestore Database:** create it with id `(default)`, near your users, in production mode.
4. **Rules:** copy your current rules somewhere safe, then publish the whole `firestore.rules` file.
5. **Ranks:** create the `ranks` documents from A5.
6. **Deploy** (A8), then hard refresh with Ctrl+Shift+R.
7. **Make yourself owner:** log in once so your profile exists, open `users` in the console, find the document whose `name` is your username, and set `rank` to `owner`.
8. **Optional Last.fm:** create a key at https://www.last.fm/api/account/create and paste the **API key only, never the shared secret** into `const LASTFM_API_KEY = ""` near the top of the script. Anyone can read it in the page source. Without a key, profiles just link to Last.fm.

## A8. Deploying to Firebase Hosting

```
npm install -g firebase-tools
firebase login
mkdir zahru && cd zahru
firebase init hosting
```

Answers: use the existing project `zahruchat`; public directory `public`; single-page app **no**; overwrite `public/index.html` **no**; GitHub deploys no.

Copy `index.html` into `public/`, then run:

```
firebase deploy --only hosting
```

For local testing run `python3 -m http.server 8000` in the folder with `index.html` and open `http://localhost:8000`. Replacing the file on your computer isn't enough: it has to be in the hosting folder and deployed.

## A9. Troubleshooting

| Symptom | Likely cause and fix |
|---|---|
| Page shows the "Firebase Hosting Setup Complete" placeholder | `firebase init` overwrote `index.html`. Copy the real file back into `public/` and redeploy. |
| Create account does nothing or "Firebase didn't load" | Page opened as a file, or the CDN is blocked. Serve over http(s). |
| "Enable Email/Password sign-in" | Turn it on under Authentication, Sign-in method. |
| "Sign-ups are turned off" | Enable sign-up under Authentication, Settings, User actions. |
| Can read but not send messages | Rules not published, or the stored name doesn't match the username. Sign out and back in. |
| Bio or Last.fm won't save | Old rules still live. They only allow `name`, `rank`, `createdAt`, `photo`. Publish the new rules. |
| Nobody shows as online | The `presence` rule is missing, or no heartbeat written yet. |
| Rank change says `permission-denied` | See Open issues. Check that the target rank has a `ranks` doc and your rank has `canManage` and a higher `level`. |
| Mute or ban won't save | The new rules aren't published, or your `rank` isn't `owner`. |
| Old version still showing | Hard refresh with Ctrl+Shift+R, and check that the new file is the one deployed. |

When anything else goes wrong, open the browser console (F12) and look at the red error.

## A10. History and findings

- Bios wouldn't save because the original rules only allowed `name`, `rank`, `createdAt` and `photo` on a profile.
- The original rules had no `presence` section, so online status was blocked.
- The original rules checked the display name on messages, which users can change themselves, so someone could pose as another member. The new rules check the sign-in username.
- The owner account (`zahru`) has `rank: "owner"`, and a bio and Last.fm username did save for it, which suggests the new rules are live.

## A11. Open issues

- **DM calls and read receipts:** rules added 2026-12-22 but not yet published or tested. Publish `firestore.rules`, then test with two accounts.
- **Rank change `permission-denied`:** cause still undiagnosed. Check that the target rank has a document in `ranks`, and that your owner rank has `canManage` and a `level` higher than both the person's current rank and the new one. If it continues, send a screenshot of `ranks` → `owner` and of the target's `users` doc.
- **Owner tools not showing for `zahru`:** never resolved. Likeliest cause is that the live site isn't serving the newest `index.html`. View the live page source (Ctrl+U) and search for `id="modBox"`. Open a regular member's profile (not your own or another owner's) and scroll to the bottom of the card; the scrollbar is hidden.
- **Not tested in real Firebase:** my tests used simulated Firebase and Last.fm, and the rules were never run in the Firebase emulator. Verify with test accounts: mute, ban, unban, rank changes, delete, bio saving, reply notifications.
- **Outfit font:** never confirmed loading in the test environment.
- **Last.fm:** the Last.fm documentation page couldn't be loaded when it was built, so test with a real key and a song playing.

## A12. Known limits

- Online status uses heartbeats, so a closed browser shows offline after about 5 minutes. Typing entries expire after about 12 seconds. Both compare against the viewer's clock, with a skew correction.
- Voice is a peer to peer mesh: each person uploads their audio once per other person, so keep channels small (8 max in the page). Without a TURN server, people behind strict firewalls or some mobile networks can't connect. There is no speaking indicator, recording or screen share yet.
- Maintenance mode is a switch in the page, not in the database. It stops the page from signing anyone in, but it can't stop someone with an older cached copy of the page, or a modified page, from talking to Firebase. A server-side switch would need a flag document that the rules check.
- DMs are private from other members and from owners in the app, but they are not end-to-end encrypted (they sit in Firestore like everything else). There is no block button and no DM search yet.
- Channel names and lists are set in the page code, not in the database. Text channel ids are not checked by the rules, so a modified page could post in an id you never listed.
- Chat images live inside message documents (Firestore's limit is 1 MB per document), so every client downloads every image in the last 50 messages. Fine for a small room; for heavy use move images to Firebase Storage (paid plan).
- Every client downloads every profile photo (under 24 KB each). Fine for a small community; at thousands of users move photos to Firebase Storage (paid plan).
- No password recovery. Usernames map to made-up internal addresses, so there's no email to send a reset to.
- Only the latest 50 messages load. Replying to or jumping to anything older shows a "too far back" notice.
- Bans apply to one account, not a person, so someone can make a new account while sign-ups are open.
- A banned user's old messages stay, but their profile is deleted. Their sign-in record also stays (it needs the Firebase console or an Admin SDK function to remove), which is what makes the banned screen work. Muted users can still edit their profile.
- Last.fm is queried from each viewer's browser, so many active members could be slow or hit Last.fm's request limits. It only displays activity; it doesn't scrobble or verify ownership of the username.
- The newer rules don't check that a reply's original message exists or that its quoted name is right (the older rules did).

## A13. Ideas for later

- A maintenance flag stored in Firestore (so it can be flipped without redeploying and can also lock out people who already have the page open).
- DM extras: block list, delete a whole conversation, read receipts, DM push notifications with the tab closed.
- Push notifications with the chat closed (service worker plus push server), and Android alerts.
- Server-side slow mode.
- Ban reasons and a moderation log. IP or device bans (needs a backend).
- Image uploads (needs Firebase Storage), multiple rooms with a picker, real-email signup with password reset or Google sign-in, reactions and message editing, notification sounds.

---

# Part B: VUS chat, MZK and MZK Player

Compiled from the uploaded `Cra-Z-Gaming_VUS_main_Chat-DM.zip` (VUS chat), the `MZK` file (the MZK music app), and the new `MZK-Player.html`.

## B1. MZK: how it works

**Library**
- Music repo: `Cra-Z-Gaming/mzk`. Audio under `Singles/` and `Albums/`. Artwork under `Artwork/` (optionally `Artwork/Albums`, `Artwork/Singles`), or as `cover`, `folder`, `album`, `front`, `art` or `artwork` images inside a folder.
- Library list load order:
  1. `library.json` from branch `library` (raw.githubusercontent.com, cache-busted every 5 minutes).
  2. jsDelivr copy of the same file.
  3. GitHub tree API (rate limited, about 60 requests/hour per IP).
  4. Last list saved in `localStorage` (`mzk:tree`).
- Audio streams from `https://github.com/<owner>/<repo>/raw/refs/heads/main/<path>`. Tags and artwork use `raw.githubusercontent.com` (CORS-friendly).
- Song tags (title, artist, album, cover) are read in the browser with `jsmediatags` 3.9.5.
- Track naming: file name without extension, `_` replaced by spaces. The folder path (joined with ` / `) is the group or album name.

**Local storage keys**

| Key | Content |
|---|---|
| `mzk:v1` | `{likes:[paths], playlists:[{id,name,tracks:[paths]}]}` |
| `mzk:np` | `{code, on}`, the pasted-code share (format `XXXXX-XXXXX`) |
| `mzk:tree` | last known file list |
| `mzk:syncuid` | which account this browser last synced |

**Accounts and sync**
- Firebase Auth email/password on `mzk-playa`. An unverified email doesn't count as signed in.
- Firestore `users/{uid}` holds `{likes, playlists, updated}`. Likes and playlists merge on first sign-in, then follow live.
- Shared playlists use `shared/{sid}` and short-lived `codes/{code}`.

**Firestore documents VUS depends on**

`nowPlaying/{id}` (id is either a link code or the MZK account uid):

| Field | Type | Notes |
|---|---|---|
| `owner` | string | Firebase uid that wrote it |
| `title` | string | up to 150 characters; empty title means nothing shown |
| `artist` | string | up to 150 |
| `album` | string | up to 150 |
| `cover` | string | `data:image/jpeg;base64,...`, at most 60,000 characters, about 160 px |
| `playing` | boolean | VUS hides the song when false |
| `updated` | server timestamp | heartbeat every 45 s while playing |

`links/{mzkUid}`: `{vusId, updated}`. Permanent account link to a VUS profile.

**Two ways a song reaches VUS**
1. **Link code (no account).** The player signs in anonymously on a second Firebase app named `np`, writes `nowPlaying/<code>`, and the person pastes the code into their VUS profile (**MZK link code**).
2. **Account link (permanent).** Signed in to MZK, the player writes `links/<uid>.vusId` and `nowPlaying/<uid>`. VUS stores `users/<key>/mzkUid` on the profile. Both sides must agree: VUS only shows the song while `links/<uid>.vusId` equals that profile's VUS id.

## B2. VUS chat: relevant parts

**Reading the song (`dm.js`)**
- `MZK_CONFIG` points at the same Firebase project (`mzk-playa`). VUS loads Firestore lazily under an app named `vusMzk`.
- `mzkSourceOf(profile)` returns `uid:<mzkUid>|<vusId>` for a linked account, or the pasted code. It returns nothing when the profile has `showListening === false`.
- `mzkSubscribe(source, cb)` keeps one live listener per source (max 40 watchers) and, for accounts, also listens to `links/<uid>`.
- `songFromDoc` shows a song only if `playing` is true, a title exists, and `updated` is younger than **150 seconds** (`SONG_FRESH_MS`). Cover must match `data:image/(jpeg|png|webp);base64,...` and be at most 60,000 characters.
- UI: `buildSongCard` ("Listening on MZK" with animated bars), member list song line, profile card, DM header.

**Linking from VUS (`dm.js`)**
- `linkMzkAccount(email, password)`: signs in on the `vusMzk` auth, requires a verified email, writes `links/<uid>` with the VUS id, saves `users/<key>/mzkUid`, clears any old pasted code, signs out.
- `buildMzkSignIn`: sign-in and **Sign up for MZK** block in profile settings (verify email, then Finish; a staff request is filed automatically, approval stays manual).
- **Show listening activity** setting: `users/<key>/showListening` (false hides the song in chat only).
- MZK button path in settings: `.../main/Apps/MZK`.

**Rules and files**
- `vus-dm-rules.json` has `mzk` and `mzkUid` fields on users. `showListening` boolean rule added 2026-12-03.
- Other files: `Chat-DM.html`, `chat.js` (about 660 KB, grep only), `dm.js`, `quests.js`, `games.js`, `bots.js`, `slm.js`, `dev.js`, `style.css`, `api/` (Vercel: `game.js`, `auth/`, `bot/`, `chat/`, `dev/`, `ping.js`).

**Working rules from `CLAUDE.md`**
- Push JS/CSS/HTML to GitHub (`Chat-DM/`) and publish Firebase rules. **Rules first, scripts last.** Say which is needed at the end of every task.
- Quest numbers live in both `quests.js` and `vus-chat-rules.json`; the chess engine lives in both `games.js` and `api/game.js`. Change both.
- Players write to Firebase directly, so every reward must be enforced in the rules.
- Never put secrets or `staff-accounts.json` contents in notes, commits or replies.
- Run `node --check` on edited JS. Update "Status" and "Log" in `HANDOFF.md` after each task.

**Status from `HANDOFF.md`** (last updated 2026-12-02, log through 2026-12-04)
- Database split (`vus-dc` + `vus-chatz`) started, **not live**.
- Built but not live tested: MZK sign-up from chat settings, Show listening activity, 3 tag slots and hide DEV badge, nicknames, bio limit 500, animated owner tags.
- Open items: publish rules, deploy `api/game.js`, push scripts, live tests (list in `HANDOFF.md`, section "Status / to do").

## B3. MZK Player (`MZK-Player.html`)

One self-contained file, about 31 KB, no build step.

**What it does**
- **Library:** same load order as MZK (B1), Singles and Albums, artwork lookup, tags read with `jsmediatags`.
- **Browse:** Songs and Albums tabs, search, album detail with Play album.
- **Playback:** play/pause, previous/next, seek, volume (remembered), shuffle, repeat off/all/one, auto-skip on broken files, media keys and lock-screen controls, keyboard shortcuts.
- **Layout:** library on the left, now-playing stage on the right. On phones the stage becomes a full-screen sheet opened from a mini player.
- **VUS sync** (same documents MZK writes):
  - Link code mode: anonymous sign-in on app `np`, code stored in `mzk:np`, so a code from MZK keeps working if both run on the same origin.
  - Account mode: sign in or create an MZK account, verify email, enter a VUS ID, writes `links/<uid>` and `nowPlaying/<uid>`.
  - Both can run at once. Debounced writes (900 ms), 45 s heartbeat while playing, `playing:false` on page close.
  - A "Share what I'm playing" switch pauses publishing without unlinking.
  - Cover is shrunk to a 160 px JPEG and kept under 60,000 characters (quality drops to 0.5 if needed).
  - A status chip and a preview of the "Listening on MZK" card show whether the song is live in VUS.
  - If a link code is refused as taken or stale, a new code is made and the person is told to paste it again.

**Keyboard:** Space play/pause, Left/Right seek 5 s, Shift+Left/Right previous/next.

**Not included (on purpose):** likes and playlists (and their cloud sync through `users/{uid}`), queue view, play-next menu, offline downloads, playlist sharing codes, resume of the last song. Storage format is in B1.

**Testing status:** passes `node --check`. **Not tested against live Firebase or a real library.**

**Setup**
1. Put `MZK-Player.html` somewhere served over http(s) (for example `Apps/` in the VUS repo). A local `file://` page can't use Firebase sign-in.
2. In Firebase (`mzk-playa`) Authentication, Settings, Authorized domains, add the domain that serves the page. Anonymous and email/password sign-in must be enabled (MZK already uses both).
3. No rules change should be needed: the player writes the same documents with the same fields as MZK.

**Live checks to run**
1. Library loads, a song plays, covers show.
2. Create a link code, paste it in the VUS profile, play a song: the member list and profile card show it within seconds. Pause: it disappears at once (`playing` flips to false), or within about 2.5 minutes at the latest.
3. Sign in with a verified MZK account, link a VUS ID, play: VUS shows the song with no code.
4. Turn "Share what I'm playing" off: VUS stops showing it.
5. Close the tab while playing: VUS clears the song.
6. Phone layout: mini player, full-screen stage, close button.

## B4. Quick reference

| Question | Answer |
|---|---|
| Firebase project for songs | `mzk-playa` |
| Firestore collections used for VUS | `nowPlaying`, `links` |
| Heartbeat | 45 s while playing |
| VUS freshness window | 150 s |
| Max cover size | 60,000 characters, JPEG/PNG/WebP data URL |
| Link code format | `[A-Z2-9]{5}-[A-Z2-9]{5}` |
| Music repo | `Cra-Z-Gaming/mzk` (library list on branch `library`) |
| MZK app path in VUS repo | `Apps/MZK` |
| Known past issue | MZK button 404 when the `mzk` repo or branch is missing or private |

---

# Part C: Where the older notes disagree

There were two earlier zahru chat notes files. Where they differed from the current app, this file follows the current app. Differences, in case you see them elsewhere:

| Topic | Older zahru notes | Current |
|---|---|---|
| `presence/{uid}` fields | `online`, `ts`, heartbeat 30 s | `ts`, `idle`, `off`, heartbeat 40 s |
| Closed browser shows offline | about 90 s | about 110 s |
| `users` fields | `name`, `rank`, `createdAt`, `photo` | plus `bio`, `status`, `statusText`, `lastfm` |
| `replyTo` | `{id, name, text}`, text up to 120 | `{id, name, uid, text}`, text up to 180 |
| Reply rules | Checked the original message exists and the quoted name matches | Not checked |
| Profile photo limit | under 30,000 characters | under 24,000 characters |
| Members list | Right-side members tab for everyone | Online sidebar for everyone, plus a separate members panel for ranks with `canManage` |
| Rules file | Rules pasted in the notes | In `firestore.rules`; the old rules block bios, presence and anything not listed |
| Email on username | Same | Same |

---

# Part D: Change log

Newest first.

| Date | Project | What changed |
|---|---|---|
| 2026-12-22 | zahru chat | Songs refresh about every 15 to 20 s, including the profile preview; added the design-language CSS fixes. Only `index.html` changed. |
| 2026-12-22 | zahru chat | ListenBrainz now playing (`users/{uid}.lbz`, no key; used before Last.fm). `index.html` and rules changed. Not tested live. Last.fm API keys now need Last.fm Pro. |
| 2026-12-22 | zahru chat | Profile preview moved to a sticky right column (below the form under 960 px). Only `index.html` changed. |
| 2026-12-22 | zahru chat | Avatar overlaps the banner; profile editor has a live card and member list preview. Decoration and nameplate now apply on save profile. Only `index.html` changed. Syntax checked only. |
| 2026-12-22 | zahru chat | Four new avatar decorations, six nameplates, shop previews; member list now refreshes when a decoration changes. `index.html` and rules changed. Not tested in real Firebase. |
| 2026-12-22 | zahru chat | More settings (accent, text size, clock, calm mode, spell check, blur images, popup sound, resets), keyboard shortcuts, jump to latest button. Only `index.html` changed; no rules change. Syntax checked only. |
| 2026-12-22 | zahru chat | UI fixes: styled the shop, quest, add quest, banner, give coins buttons and decoration picker; give coins box no longer clipped; poll button aligned; no box outline in the message field; narrow phone header, message bar and call box; solid side panels on phones. Only `index.html` changed. Checked against a stand-in Firebase. |
| 2026-12-22 | zahru chat | Heavy animations everywhere, keeping the low-end, reduce-motion and hidden-tab savings. Only `index.html` changed; no rules change. Checked in a local browser without Firebase. |
| 2026-12-22 | zahru chat | Separate shop and quests views in the direct messages section; owner quests and coin grants. Rules and `index.html` changed. Not tested in real Firebase. |
| 2026-12-22 | zahru chat | Coins, daily quests and a decoration shop. Rules and `index.html` changed. Not tested in real Firebase. |
| 2026-12-22 | zahru chat | Profile banners and avatar decorations. Rules and `index.html` changed. Not tested in real Firebase. |
| 2026-12-22 | zahru chat | Polls, 7-day cleanup of channel messages (not DMs), lower Firebase usage. Rules and `index.html` changed. Not tested in real Firebase. |
| 2026-12-22 | zahru chat | Ban and mute now delete the member's channel messages (not DMs) and hide them from member lists (`hidden/{uid}`); muted list with unmute in the members panel. Alt detection by browser (`deviceLinks/{uid}_{device}`): your own profile page lists accounts used on this device, owners see possible alts on profile cards. Rules changed. Not tested in real Firebase. |
| 2026-12-22 | zahru chat | Bug fixes: added rules for DM calls and read receipts; message order after deletes; mute and ban now end voice and calls; failed sends keep the draft; attached image no longer carries to another chat; ban cancel and double answer fixed. Rules and `index.html` both changed. Not tested in real Firebase. |
| 2026-12-22 | zahru chat | Your profile is now its own page, separate from the popup card, with a new settings tab (enter to send, compact messages, member list, starfield, reply notifications) and a gear button next to your name. Only `index.html` changed; no rules change. Checked in a simulated Firebase. |
| 2026-12-22 | zahru chat | Discord-style layout keeping the black starry look: left rail, channel column with user panel, top bar, flat left-aligned messages with times, toggleable member list. Direct messages moved to their own section, separate from channels. Only `index.html` changed; no rules change. Checked in a simulated Firebase, not the real one. |
| 2026-12-18 | zahru chat | Direct messages (`dms/{pair}` with messages and typing, unread dots, profile "send a message" button, popup for DMs in other chats). Announcements popup that opens on every page load, plus a megaphone button in the header. Maintenance mode switch that blocks sign-in without deleting saved logins. Both settings live in the `window.ZC` block at the top of `index.html`. Rules: `dms/...` added, `validMsg()` shared by channels and DMs. |
| 2026-12-19 | zahru chat | Ban now deletes the member's profile and presence (they vanish from all lists) while keeping the sign-in record so the banned screen shows. Banned list with unban in the members panel. Online list shows all members grouped by rank, offline dimmed. Rules: owner delete of banned users/presence, `name` on moderation. |
| 2026-12-18 | zahru chat | Emoji and glyph icons replaced with flat inline SVG line icons (the `IC` table near the top of the script). |
| 2026-12-18 | zahru chat | Channels sidebar (text and voice), WebRTC voice chat with Firestore signaling, resizable sidebars and voice panel. Rules extended with `voice/...`. |
| 2026-12-18 | zahru chat | Image support: + button in the composer, paste support, preview chip, full screen viewer. Rules updated (`image` field, `validImage`). Login tagline is now the `LOGIN_TAGLINE` string. |
| 2026-12-18 | All | Combined the zahru chat notes (two files) and the VUS, MZK and MZK Player compendium into this single file. |
| 2026-12-18 | MZK Player | `MZK-Player.html` added, publishes now playing to VUS using the same documents as MZK. Not tested live. |
| 2026-12-04 | VUS | `HANDOFF.md` log runs through this date. Database split and several features still unverified (see B2). |
| 2026-12-03 | VUS | `showListening` boolean rule added to `vus-dm-rules.json`. |
| 2026-11-29 | zahru chat | Ban and mute for owners (`moderation/{uid}`, rules enforce it). Owner tools on a member's profile card. |
| 2026-11-29 | zahru chat | Rules and page now treat rank `level` and `canManage`/`canDelete` typed as text the same way. Rank error now shows Firebase's code. |
| 2026-11-29 | zahru chat | Combined into one `index.html`; `sw.js` no longer needed. Font changed to Outfit. Android system alerts dropped. |
| 2026-11-29 | zahru chat | Reply notifications (title count, browser alert, in-chat popup). New `firestore.rules` written, adding bio, status and Last.fm fields, presence, and username checks. |
| 2026-11-29 | zahru chat | Auto scroll fixed. Last.fm now playing added (sidebar and profile card). |
