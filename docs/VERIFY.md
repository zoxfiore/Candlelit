# Verify everything (checklist)

Use it before merging `clear-mobile` into `main`, on the Vercel preview, on a desktop AND a phone.
It can also be pasted as a prompt to a Claude session: "Go through docs/VERIFY.md and report each item
as OK / problem (with a screenshot)".

**Safety first** (the owner's laptop froze once): one chapter at a time, short checks, `?quality=low`
for phone-size tests, close the tab and stop the dev server when done. A hidden browser pane draws
nothing: keep it visible when measuring.

Shortcuts: `?story=einstein&chapter=N` jumps to chapter N, `&dev` exposes `window.candlelitDev`
(director, scroll, camera, renderer), `&quality=low|high` forces a quality, `&dpr=1` fixes the resolution.
Hidden chapters: set the flags in `sessionStorage["candlelit.playthrough"]` (see `src/story/state.js`):
`refusedPermission` → The Court, `riverDetour` → The River, `eyesSecret` + `abramsLetter` → The Vault, Again.

## 1. Every chapter (film + first person)

For each: it loads without errors in the console, the camera shots look right, the transition (eye
closing, next card) works, the subtitles match the voice, the task can be finished, shadows look right.

- [ ] 1 The Last Wish
- [ ] 2 The Autopsy: the lamp swings and its shadows move with it, every frame
- [ ] 3 Permission, Too Late
- [ ] 4 The Eyes
- [ ] 5 240 Pieces: hold the microtome (mouse button / finger kept down)
- [ ] 6 Fired
- [ ] 6b The Court (hidden)
- [ ] 7 The Cider Box
- [ ] 8 Counting Cells: the microscope fits the screen
- [ ] 9 Driving Mr. Albert
- [ ] 10 She Didn't Want It
- [ ] 10b The River (hidden)
- [ ] 11 Back to Princeton
- [ ] 11b The Vault, Again (hidden)
- [ ] 12 Still Arguing
- [ ] Every chapter says which parts are real (★) and which are imagined (✦)

## 2. Shadows (the shadow scheduler)

- [ ] The candle in your hand: shadows follow it smoothly while you walk and turn
- [ ] Doors, drawers, people that move: their shadows follow (10 times per second is fine)
- [ ] No black, missing or frozen shadows after a transition or after resizing the window
- [ ] Phone (`?quality=low`): point lights have no shadows (expected), the others are there

## 3. Hints and mission card

- [ ] The mission card appears when the candle is handed over, with the controls of THIS device
- [ ] "Start" on desktop locks the mouse
- [ ] 💡 Hint is next to the task, glows after 30 s on the same task
- [ ] Each tap gives the next hint (nudge → how → solution), and the hints match the task
- [ ] No hints for the secrets (on purpose)

## 4. Controls

Desktop:
- [ ] WASD / arrows walk, mouse looks, click uses
- [ ] ← → turn while walking (laptops switch the touchpad off while a key is held)
- [ ] Escape frees the mouse, documents can be read and closed

Phone (portrait, one thumb):
- [ ] Joystick (left thumb, lower screen) walks
- [ ] Dragging elsewhere looks around
- [ ] Tapping an object uses it (aims where the finger is)
- [ ] Keeping the finger down holds (microtome)
- [ ] The page scroll is stable (no jumps when the address bar hides / shows)

## 5. Voice and sound

- [ ] The hidden chapters play their recorded voice, line by line, with the right subtitle
- [ ] Chapters without a recording fall back to the old mp3 / the browser's voice
- [ ] The sound button mutes / unmutes; music never stops between chapters

## 6. Phones: everything fits

- [ ] Documents, letters, the microscope and the ending board fit the screen, nothing cut off
- [ ] The 3D letter is readable on a narrow screen
- [ ] Text is big enough, buttons big enough for a thumb

## 7. Endings and investigation board

- [ ] At least 3 different playthroughs reach 3 different endings (8 exist)
- [ ] Found secrets and visited hidden chapters appear on the board
- [ ] A new tab starts a new playthrough; a reload keeps the current one

## 8. Performance

- [ ] Desktop: 60 fps in every chapter, resolution stays high (`canvas.width / canvas.clientWidth`
      close to `devicePixelRatio`, at most 1.5)
- [ ] Mid-range phone: smooth, no overheating after a full playthrough
- [ ] First chapter starts in about a second
