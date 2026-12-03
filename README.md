# Candlelit — The Stolen Brain of Albert Einstein

A scroll-driven 3D story you can play in the browser, made with **three.js (WebGL)**.
In 1955 a doctor took Einstein's brain, kept it for 43 years, hid it in a cider box, drove it across
America... and today some of it is in a museum. You scroll through the film of each chapter; at the
end of each one the camera becomes **your eyes**: you walk through the rooms with a candle in your
hand and do the chapter's tasks.

The story **branches**. Your choices and the secrets you find change what you see later: different
subtitles, different objects in the rooms, three **hidden chapters** that replace normal ones, and
**8 endings**. Hiding places are fixed for the demo, so every game has the same solutions.

Characters are flat 2D cut-outs standing in 3D rooms, lit by flickering candles and lamps with
real-time shadows. Models, textures and character images are AI-generated assets
(`public/assets/CREDITS.md`); the code loads, places, lights and animates them.

**Play it:** https://candlelit-black.vercel.app (desktop or phone, sound on).

---

## Run

    npm install
    npm run dev

Then open the address Vite prints (http://localhost:5173 by default).

| URL option | What it does |
|---|---|
| `?chapter=7` | start at chapter 7 |
| `?nofilm` | the film's small automatic moments are skipped, the first-person parts stay |
| `?nogates` | every interaction counts as done (to rehearse the presentation) |
| `?dev` | testing handle in the console: `candlelitDev.place(x, z, yawDeg, pitchDeg)` teleports you in first person, `candlelitDev.scroll.goTo(screens)` jumps in the story |

---

## How to play

| | |
|---|---|
| **Scroll** | the film of the chapter (subtitles, camera moves) |
| **W A S D** / **Z Q S D** / ↑ ↓ | walk (first person) |
| **← →** | turn while you walk (first person) |
| **Shift** | walk faster |
| **Mouse** | look around (click once to lock the mouse, or hold and drag) |
| **Click** | use / open / pick up what is under the loupe |
| **Hold the button** | operate a machine (the microtome in chapter 5) |
| **Esc** / click | close a document you are reading |

**On a phone** (portrait, one thumb): scroll for the film; in first person, the **joystick** (lower
left) walks, **drag** anywhere else to look, **tap** a thing to use it, **keep your finger** on it to
hold (the microtome). Phones get a lighter quality and a resolution that adapts to the phone's speed.

**Stuck?** When the candle is handed to you, a **mission card** says what to do and the controls of
your device. The **💡 Hint** button next to the task gives 2 or 3 hints, from a nudge to the full
answer (it glows after 30 s on the same task). Secrets get no hints: they are meant to be found.

- The cursor is a **loupe**. It turns gold when what is under it can be used.
- While you play, the scroll is locked. When the chapter's last task is done, the film plays on by
  itself, the **eye closes** (black lids, the next chapter's title card on film grain) and opens on
  the next chapter.
- **Hidden things are never marked.** Some glow faintly when you look at them from close by (about
  2 m) with the candle; most do not glow at all.
- Your game is kept for the browser tab (sessionStorage): a reload keeps it, a new tab starts a new
  game. The endings you have seen are kept for good (localStorage).

---

## Walkthrough: every task and how to solve it

Hiding places are **fixed for the demo**: where several places are listed below, it is always the
**first** one (`RANDOM_PLACES` in `src/story/state.js` brings back a random place per game).

### 1. The Last Wish — Princeton, April 1955
Film: Einstein walks into his study; the equations write themselves on the board; he dies: the desk
candle goes out, a thread of smoke, only the moonlight is left.
**Your turn:** Einstein hid **two letters** in the house: his last wish and a letter to his son.
Each one can be in one of five places; for the demo, the **last wish** is always in the top drawer
of the study chest of drawers, and the **letter to his son** behind the middle book of the living-room shelf:
- behind the **middle book** of the study wall shelf, the living-room shelf, or the books on the
  bedroom chest: click the book, an envelope with a red seal rises, click it;
- in the **top drawer** of the study chest of drawers or of the living-room cabinet: open it, click
  the envelope lying inside.

The right book or drawer glows faintly up close. **The first letter you read ends the chapter**, and
the story remembers which one it was.

### 2. The Autopsy — Princeton Hospital, April 18, 1955
Film: the clock stopped at **1:15**, the X-ray light box, the swinging lamp, then the power fails.
1. **Weigh the brain** (table at the back of the autopsy room): click brass weights to put them on
   the pan (click again to take one off). Solution: **1000 + 200 + 20 + 10 = 1,230 g**.
2. **Choose:** click the **jar of formalin** (the brain is kept) or the **gurney** in the corridor
   (you try to send it to the crematorium; Harvey comes back and takes it, but it is remembered).
3. Read the **autopsy report** that appears on the table.
- **Secret:** a steel locker with four drawers, in the morgue (east wall). The bottom drawer
  (**No. 23**) has a 3-digit lock: the code is the time on the stopped clock, **1-1-5**. Inside: a jar
  labelled "Dr. H. Abrams", Einstein's eyes. Note the drawer number (**No. 23 to 26**).
- If you found the letter to his son in chapter 1: **Hans Albert** waits at the end of the corridor.
  Click him and choose: tell him the truth, or say nothing.

### 3. Permission, Too Late — Princeton, April 1955
1. **The torn front page** (dining table): click each of the four pieces to turn it a quarter turn.
   When all four are upright, they slide together.
2. The **telephone** rings in the hallway. Click it and answer for Hans Albert:
   "Yes, but only for science" (what really happened) or **"No"** (→ chapter 6 becomes *The Court*).
3. Read the front page.
- **Secret:** three coats hang in the hallway. Click them: the pocket of the first one (dark grey,
  nearest the dining room) holds a scrap of paper,
  **"Delaware River, at dawn"** (needed for the river road in chapter 9).
- If you told Hans Albert the truth in chapter 2, he waits angrily by the telephone.

### 4. The Eyes — New York, a bank vault
1. Box 17 (right wall of the vault) has a 3-digit lock. The trace is in the **bank lobby**, two rooms
   away: Abrams' card on the counter says the box was rented "on the day he died". He died on
   April 18: **4-1-8** (click each dial to turn it).
2. Click the **jar** on the box: photograph the eyes (the photo appears later) or leave them in peace.
3. Read the safe-deposit receipt on the box.
- **Secret** (only if you found the eyes jar in chapter 2): the morgue drawer number (23–26) is also a
  box of this vault. Click it: **Abrams' letter**, "I could not let them burn."

### 5. 240 Pieces — Philadelphia, 1955
Film: hold the mouse to cut the brain into 240 blocks (automatic).
1. **The microtome** (side bench): aim at its wheel and **hold the mouse button**. Each turn of
   about 1.5 s cuts one slice; two slices land on the tray.
2. **Choose the labels:** "EINSTEIN" or an anonymous code.
3. Click the **microscope** and turn the focus (mouse wheel, or hold and move) until the cells are
   sharp.
- **Secret:** slide **No. 241**, on the office desk. It glows faintly up close.
- If the brain was put on the gurney in chapter 2, fewer blocks remain (212).

### 6. Fired — Princeton, 1960
1. **Pack the box** (next to the door): room for **four** things among six. Click a thing to throw it in,
   click the box to take the last one back out. Both **jars** must go (the second one is in the
   meeting room); choose two of: microscope, diploma, family photo (office next door), notebooks.
2. Someone knocks: **hide the jars** (in chapter 7 they will be under a floorboard) or **give one
   jar back** (the brain will weigh less in chapter 11).
3. Read the hospital's letter on the floor.
- **Secret:** a wastebasket in his emptied office (the brick room). Click it: a carbon copy with a
  pencilled name.
- If you photographed the eyes in chapter 4, the photo is pinned on the wall.

### 6b. The Court (hidden chapter: replaces chapter 6 if Hans Albert said **No**) — Trenton, 1960
1. In the **clerk's room** (door on the right), take **one** exhibit from the table (click another to
   swap). The letter to Hans Albert is there only if you found it in chapter 1.
2. Go to the **witness stand** and answer the judge. Your answer decides the verdict; the hospital
   memo contradicts the family's side.
3. Read the verdict on the judge's bench.

### 7. The Cider Box — Wichita, Kansas, 1978
Film: the cider box comes out from under the beer cooler.
1. The box is taped shut: the **letter opener** is on the desk of the back room. Take it, click the
   box.
   - If you **hid the jars** in chapter 6: no cider box. Find the **crowbar** on the floor of the
     garage and click the loose floorboard in front of the cooler.
2. **Levy's typewriter** (on the desk): publish "I FOUND EINSTEIN'S BRAIN" (the headline types itself)
   or tear up the notes.
3. Click the jars.
- **Secret:** in the chest of drawers of the office (left wall), the bottom drawer has a **false
  bottom**: open the drawer, click its bottom (it slides aside), click **Harvey's diary**.
- Slides labelled "EINSTEIN" in chapter 5 → newspaper clippings all over the walls. A jar given back
  in chapter 6 → only one jar left.

### 8. Counting Cells — Berkeley, 1985
1. Collect the **three glowing samples** (lab bay on the left, office, seminar room).
2. The field of the microscope appears on the east wall. Click it and count: **8 neurons** (purple
   triangles), **12 glial cells** (gold dots) → **12 / 8 = 1.5**.
3. Choose what Diamond publishes, then read her board.
- Article published in chapter 7 → photographers' flashes at the windows. Slide 241 kept → it is
  the slide she counts.

### 9. Driving Mr. Albert — across America, 1997
Film: steer the Buick (← → or hold the mouse). At the **crossroads**, if you have the scrap from
chapter 3, choose **east to the Delaware** (→ chapter 10 becomes *The River*: the road turns green,
a river and trees appear, dawn rises) or west.
**Your turn** at the motel: walk around the car and click it to **open the trunk**.
- **Secret:** three doormats in front of rooms 5, 6 and 7. Under the one of **room 5**: a key and a note,
  "I know what is in your trunk."

### 10. She Didn't Want It — Berkeley, 1997
1. The **DNA test**: light box on the east wall of the dining room. Click it: Evelyn's lane is sharp,
   the brain's is a smear (formalin destroyed the DNA).
2. Click the **box** on the coffee table: give her a piece, or close the box.
3. Read the note she left on the **bed** (bedroom, left).

### 10b. The River (hidden chapter: replaces chapter 10 if you turned toward the Delaware)
1. Click **Harvey**: he gives you the box.
2. Walk to the **end of the jetty**.
3. Give the last piece back to the river, or keep it. Then read the note on the last post.

### 11. Back to Princeton — 1998
1. **Weigh what is left** (scale on the left): the target depends on your story.
   1,230 g, minus 40 g if the brain went on the gurney (ch. 2), minus 170 g if a jar was given back
   (ch. 6), minus 12 g if Evelyn got a sample (ch. 10). Weights: 1000, 200, 100, 50, 20, 20, 10, 5,
   2, 1. Examples: 1,230 = 1000+200+20+10 · 1,190 = 1000+100+50+20+20 · 1,060 = 1000+50+10 ·
   1,218 = 1000+200+10+5+2+1 · 1,020 = 1000+20 · 1,178 = 1000+100+50+20+5+2+1 · 1,048 =
   1000+20+20+5+2+1 · 1,008 = 1000+5+2+1.
2. Take the **pen** (records room, on the chest of drawers).
3. Click the receipt on the desk: give everything back, or keep one jar. Then read it.

### 11b. The Vault, Again (hidden chapter: replaces chapter 11 if you found the eyes jar AND Abrams' letter)
1. Click box 17: the bank opens it for you.
2. Click the jar: give the eyes to Evelyn (the family), or leave them in the box.
3. Read the bank's release form.

### 12. Still Arguing — Mütter Museum, today
1. Turn on the lights: the **switch** is at the far end of the entrance vestibule.
2. Read the central case.
3. Read Einstein's letter on the bench. It burns in your hands.
4. Your **ending**, then the **investigation board**.
- Photo of the eyes taken → it hangs by the portrait. A jar kept → a guard's torch sweeps the
  vestibule. "No Shrine" ending → the central case stays dark.

---

## The branches

| What you do | What changes |
|---|---|
| Ch. 1: which letter you find first | Hans Albert in ch. 2, the exhibit in *The Court*, ending 3 |
| Ch. 2: jar or gurney | fewer brain blocks (ch. 5), weight (ch. 11), subtitles |
| Ch. 2: truth or silence to Hans Albert | where he waits and what he says in ch. 3 |
| Ch. 3: "No" on the phone | **ch. 6 → *The Court*** |
| Ch. 3: the coat scrap | the river road in ch. 9 |
| Ch. 4: photograph the eyes | photo in ch. 6 and in the museum (ch. 12) |
| Ch. 2 eyes jar + ch. 4 box 23–26 | **ch. 11 → *The Vault, Again*** |
| Ch. 5: "EINSTEIN" labels | clippings on the walls in ch. 7 |
| Ch. 6: hide the jars / give one back | floorboard + crowbar in ch. 7 / one jar in ch. 7, weight in ch. 11 |
| Ch. 7: publish / tear up | flashes in ch. 8 and 10, subtitles |
| Ch. 9: east to the Delaware | **ch. 10 → *The River*** |
| Ch. 10: sample / close | weight in ch. 11 |
| Ch. 11: keep a jar | guard in ch. 12, ending 5 |

Every action also moves three hidden scores: **science**, **secret** and **respect**.

### The 8 endings (checked in this order)
1. **The Ashes**: you gave the last piece to the river (*The River*).
2. **The Eyes**: you gave the eyes to the family (*The Vault, Again*).
3. **The Son's Promise**: letter to his son (ch. 1) + "No" (ch. 3) + you testified for the family
   (*The Court*).
4. **Slide 241**: you found slide 241 and Harvey's diary.
5. **The Collector**: you kept a jar (ch. 11), or *secret* is your highest score (4 or more).
6. **The Scientist**: *science* is your highest score (4 or more).
7. **No Shrine**: *respect* is your highest score (6 or more).
8. **Still Arguing**: what really happened (none of the above).

### The 8 secrets
The letter to Hans Albert (ch. 1) · the eyes jar (ch. 2) · the coat scrap (ch. 3) · Abrams' letter
(ch. 4) · slide 241 (ch. 5) · the carbon copy (ch. 6) · Harvey's diary (ch. 7) · the motel key (ch. 9).

The investigation board shows them all (found, or "???"), the hidden chapters you reached, and the
endings you have seen over all your games. **Play again** starts a new game.

---

## How it works

| Piece | File |
|---|---|
| Your game: flags, the three scores, the hiding places (`story.pick`) | `src/story/state.js` |
| Chapters, explore gates, **branch chapters** (`variants` + `when()`), the transition | `src/story/director.js` |
| First person: walking, looking, the candle in your hand | `src/story/firstPerson.js` |
| Clicking things, reading documents | `src/ui/inspect.js` |
| A choice (dialogue with answers) | `src/ui/choice.js` |
| The "eye closes" transition and the title cards | `src/ui/transition.js` |
| The ending card and the investigation board | `src/ui/board.js`, `stories/einstein/endings.js` |
| Shared pieces: scale and weights, brain, jars, hints, things that fly | `src/world/kit.js` |
| The chapters (text, camera, tasks, branches) | `stories/einstein/story.js` |
| The 15 sets (12 chapters + 3 hidden ones) | `stories/einstein/sets/*.js` |
| The documents you can read | `stories/einstein/evidence.js` |
| Mission card and 💡 hints (the hints themselves: `stories/einstein/hints.js`) | `src/ui/hints.js` |
| Phone controls: joystick, drag to look, tap to use | `src/ui/touchControls.js` |
| Voice: one mp3 per chapter, cut into lines with their subtitles | `src/ui/narrator.js` |
| Quality per device, adaptive resolution | `src/core/quality.js` |
| Shadows redrawn only when something moved | `src/core/shadows.js` |

A chapter with a branch:

```js
{
  title: "Fired", set: buildFired, lines: FIRED_LINES, ...
  variants: [{ id: "6b", when: () => flags.has("refusedPermission"), title: "The Court", set: buildCourt, ... }],
}
```

The first chapter is built at start (it appears in under a second); each next set is built while
the previous chapter plays. Just before a chapter begins, the first variant whose `when()` is true
takes its place (scene, title, subtitles, task, title card).

## WebGL features
| Feature | Where |
|---|---|
| Loading 3D models (glTF) and textures, loading progress | `src/assets/` |
| Rooms and houses from boxes, doors, windows, collision rectangles | `src/world/layout.js`, `house.js` |
| InstancedMesh (240 brain blocks in one draw call) | `src/world/brainBlocks.js` |
| 2D cut-out characters with alpha test, shaped shadows, billboarding | `src/characters/` |
| Lights: hemisphere, point, spot, directional + real-time shadows | `src/lights/` |
| Custom GLSL shaders (candle flame, letter fold and burn) | `src/shaders/`, `src/world/letter3d.js` |
| Canvas textures drawn in code (labels, gel, newspaper, cell field) | `src/world/procedural.js`, sets |
| A small physics simulation (pendulum lamp, balance scale) | sets 02 and 11, `src/world/kit.js` |
| Raycasting (loupe, hover cards, hints) | `src/ui/` |
| Post-processing (bloom, ambient occlusion, grading, the blend between chapters) | `src/core/post.js` |
| Performance: shadow maps redrawn only when needed, adaptive resolution | `src/core/shadows.js`, `src/core/quality.js` |

## Team
| Student | Part | Guide |
|---|---|---|
| 1 · **Zohair** ([@zoxfiore](https://github.com/zoxfiore)) | **World**: assets loading, rooms, models, the sets | [docs/STUDENT-1-WORLD.md](docs/STUDENT-1-WORLD.md) |
| 2 · **Ahmed Ahrabar** ([@ahmedahrabar-hub](https://github.com/ahmedahrabar-hub)) | **Characters & Light**: cut-outs, hover cards, lights, shadows, GLSL flame | [docs/STUDENT-2-CHARACTERS-AND-LIGHT.md](docs/STUDENT-2-CHARACTERS-AND-LIGHT.md) |
| 3 · **Nezar** ([@nezarelhatimi](https://github.com/nezarelhatimi)) | **Story & UI**: render loop, scroll, chapters, camera, subtitles, audio | [docs/STUDENT-3-STORY-AND-UI.md](docs/STUDENT-3-STORY-AND-UI.md) |

Story facts and sources: [docs/STORY.md](docs/STORY.md). The hidden chapters (*The Court*,
*The River*, *The Vault, Again*) and the reconstructed documents are fiction, and say so in the game.

## Tech
three.js (GLTFLoader) · Vite · lil-gui · plain JavaScript (ES modules). No backend.
