# Voice script: one mp3 per sentence

**15 files: one per chapter** (136 lines in all). The game cuts each file into its lines and plays each
line when its subtitle appears. So the voice always says exactly what is on screen, follows your choices (the lines marked
*instead of…*), and stays in time with your scrolling.

## How to record: ONE mp3 per chapter (the simple way)
- **One mp3 per chapter**, named after the chapter number: `chapter-01.mp3` … `chapter-12.mp3`, and
  `chapter-06b.mp3`, `chapter-10b.mp3`, `chapter-11b.mp3` for the hidden chapters.
- Read the lines **in the order of the table**, **including the `alt` lines at the end** of the chapter.
- Leave a **clear pause of about 1 second between two lines** (longer than the small pauses inside a sentence).
  The game finds these pauses and cuts the file into lines by itself, so each line still plays when its
  subtitle appears.
- **The same voice** for everything, calm, like a documentary. No music, no sound effects.
- Put the files in **`public/audio/voice/`** (or send them to Claude to add).
- A chapter whose file is missing, or has fewer pauses than lines, keeps its old voice: nothing breaks.

*(Other way, if you prefer: one mp3 per line, named like the File column, in `public/audio/lines/`.)*

**Chapters with no voice at all today: 3** (the hidden ones: 6b The Court, 10b The River, 11b The Vault, Again).
**Chapters whose voice is incomplete: all the other 12** (the text was extended after the mp3s were recorded).

## 1. The Last Wish

| File | Say this |
|---|---|
| `ch01-01.mp3` | Princeton, New Jersey. April 1955. |
| `ch01-02.mp3` | In this quiet house lives the most famous scientist in the world: Albert Einstein. |
| `ch01-03.mp3` | The man who showed that time can slow down, and that a tiny bit of matter hides a huge amount of energy. |
| `ch01-04.mp3` | He is 76 years old, and he knows his time is running out. |
| `ch01-05.mp3` | He gives his family one last wish: no grave, no monument, no shrine. |
| `ch01-06.mp3` | Burn my body, he says, and scatter the ashes in secret. |
| `ch01-07.mp3` | His desk is just as he left it: pipes, letters, and an equation he never finished. |
| `ch01-08.mp3` | Upstairs, the house is silent. Downstairs, the radio talks about the weather. |
| `ch01-09.mp3` | On April 18, at 1:15 in the morning, Albert Einstein dies at Princeton Hospital. |
| `ch01-10.mp3` | Before dawn, the house is dark. Somewhere inside, he left two letters. Find one. |

## 2. The Autopsy

| File | Say this |
|---|---|
| `ch02-01.mp3` | A few hours later, at Princeton Hospital, the autopsy begins. |
| `ch02-02.mp3` | The pathologist on duty is Thomas Harvey. He is 42 years old. |
| `ch02-03.mp3` | On the wall, the clock has stopped at 1:15, the minute Einstein died. |
| `ch02-04.mp3` | The cause is quickly found: the biggest blood vessel in his body has burst. |
| `ch02-05.mp3` | But when the autopsy is over, Harvey does something no one asked him to do. |
| `ch02-06.mp3` | He lifts out Einstein's brain... |
| `ch02-07.mp3` | ...and sets it on the scale. No one is there to stop him. |
| `ch02-08.mp3` | Then, just before dawn, the power fails. Harvey lights a candle and goes to find the fuses. |
| `ch02-09.mp3` | The jar is closed and labelled. Harvey keeps the brain. |
| `ch02-10.mp3` | No one stops him. No one even asks. |
| `ch02-alt1.mp3` | Harvey comes back, sees the brain on the gurney... and takes it back. *(instead of the 9th line, if you put the brain on the gurney)* |
| `ch02-alt2.mp3` | Einstein's body leaves for the fire. His brain stays. *(instead of the 10th line, if you put the brain on the gurney)* |

## 3. Permission, Too Late

| File | Say this |
|---|---|
| `ch03-01.mp3` | That same afternoon, Einstein's body is cremated, and his ashes are scattered in secret. |
| `ch03-02.mp3` | But his brain is not with them. |
| `ch03-03.mp3` | A few days later, the family learns the truth... from the newspapers. |
| `ch03-04.mp3` | Hans Albert, Einstein's son, reads it twice. Then he tears the page. |
| `ch03-05.mp3` | That evening, the telephone rings. It is Harvey. |
| `ch03-06.mp3` | He wants the family's blessing, to study the brain. |
| `ch03-07.mp3` | What does a son answer, to a man who already has his father's brain? |
| `ch03-08.mp3` | Hans Albert agrees, reluctantly, on one condition: the brain can only be used for science. |
| `ch03-09.mp3` | His permission changes nothing. It only comes too late. |
| `ch03-alt1.mp3` | Hans Albert says no. Give my father back. *(instead of the 8th line, if Hans Albert said No)* |
| `ch03-alt2.mp3` | Harvey keeps the brain anyway. The family calls a lawyer. *(instead of the 9th line, if Hans Albert said No)* |

## 4. The Eyes

| File | Say this |
|---|---|
| `ch04-01.mp3` | And the brain is not the only thing taken that day. |
| `ch04-02.mp3` | Einstein's eye doctor, Henry Abrams, is given his eyes. |
| `ch04-03.mp3` | He locks them in a safe-deposit box in a New York bank. |
| `ch04-04.mp3` | It is said they are still there today. |
| `ch04-05.mp3` | Abrams never sells them, and never shows them. |
| `ch04-06.mp3` | Like the brain, the eyes become a secret kept in a box. |

## 5. 240 Pieces

| File | Say this |
|---|---|
| `ch05-01.mp3` | Harvey takes the brain to a laboratory at the University of Pennsylvania, in Philadelphia. |
| `ch05-02.mp3` | He weighs it: 1,230 grams. A little lighter than average. |
| `ch05-03.mp3` | He photographs it from every angle. |
| `ch05-04.mp3` | Then he has it cut into about 240 small blocks, each one sealed in a hard resin called celloidin. |
| `ch05-05.mp3` | From the blocks come hundreds of slices, thinner than a hair, mounted on glass slides. |
| `ch05-06.mp3` | The greatest mind of the century now fits in two glass jars. |
| `ch05-07.mp3` | Each block gets a number. Each slide gets a label. |
| `ch05-08.mp3` | Some of them Harvey mails to scientists, like souvenirs. |
| `ch05-alt1.mp3` | Then he has it cut into blocks. But part of it was crushed when it was taken from the gurney: only 212 blocks remain. *(instead of the 4th line, if the brain went on the gurney)* |

## 6. Fired

| File | Say this |
|---|---|
| `ch06-01.mp3` | Harvey promises that the best scientists in the world will study the brain. |
| `ch06-02.mp3` | Months pass. Then years. No study comes out. |
| `ch06-03.mp3` | Princeton Hospital asks for the brain back. Harvey refuses... and loses his job. |
| `ch06-04.mp3` | He packs his office into one cardboard box. There is not room for everything. |
| `ch06-05.mp3` | He leaves Princeton. He moves to Missouri, then to Kansas. |
| `ch06-06.mp3` | His marriage ends. His career fades. |
| `ch06-07.mp3` | But wherever he goes, the jars go with him. |
| `ch06-08.mp3` | And at home, the jars wait in a cardboard box. |
| `ch06-alt1.mp3` | But wherever he goes, one jar goes with him. The other stays at the hospital. *(instead of the 7th line, if you gave a jar back)* |

## 6b. The Court · *hidden chapter, replaces 6 if Hans Albert said No*

| File | Say this |
|---|---|
| `ch06b-01.mp3` | Hans Albert said no. Harvey kept the brain anyway. |
| `ch06b-02.mp3` | In 1960, the family takes Dr. Thomas Harvey to court. |
| `ch06b-03.mp3` | The question is simple, and no law has ever answered it: |
| `ch06b-04.mp3` | Who owns a dead man's brain? |
| `ch06b-05.mp3` | Harvey says he kept it for science. The family says he stole it. |
| `ch06b-06.mp3` | Then the court calls one more witness. You. |
| `ch06b-07.mp3` | The judge reads the verdict. |
| `ch06b-08.mp3` | But when the officers come for the jars, Harvey's office is empty. He has already left Princeton. |
| `ch06b-alt1.mp3` | The verdict: the brain belongs to the family, and must be returned. *(the 7th line, if the verdict is for the family)* |
| `ch06b-alt2.mp3` | The verdict: the brain may be kept, for science only. *(the 7th line, if the verdict is for Harvey)* |

## 7. The Cider Box

| File | Say this |
|---|---|
| `ch07-01.mp3` | For twenty years, the world forgets about Einstein's brain. |
| `ch07-02.mp3` | Then, in 1978, a young journalist named Steven Levy decides to find it. |
| `ch07-03.mp3` | He tracks Harvey down to an office in Wichita, Kansas. |
| `ch07-04.mp3` | Harvey is embarrassed. At first, he doesn't want to say a word. |
| `ch07-05.mp3` | Then he walks to a corner of the room, and pulls out a cardboard box marked Costa Cider, hidden under a beer cooler. |
| `ch07-06.mp3` | Inside, floating in two glass jars: what is left of Einstein's brain. |
| `ch07-07.mp3` | Levy's article makes the brain famous all over again. |
| `ch07-08.mp3` | Letters start to arrive: scientists who want a piece. |
| `ch07-alt1.mp3` | Then he kneels by the beer cooler, and lifts a loose floorboard. *(instead of the 5th line, if you hid the jars in chapter 6)* |
| `ch07-alt2.mp3` | Levy looks at the jars for a long time. Then he tears up his notes. *(instead of the 7th line, if Levy tears up his notes)* |
| `ch07-alt3.mp3` | No article. No letters. The brain stays a secret, a little longer. *(instead of the 8th line, if Levy tears up his notes)* |

## 8. Counting Cells

| File | Say this |
|---|---|
| `ch08-01.mp3` | Levy's story makes headlines, and Harvey starts mailing pieces of the brain to scientists. |
| `ch08-02.mp3` | In Berkeley, California, neuroscientist Marian Diamond receives four tiny blocks. |
| `ch08-03.mp3` | She counts the cells under her microscope, one by one. |
| `ch08-04.mp3` | In 1985, she announces her result: Einstein's brain has more glial cells, the cells that feed and protect the neurons, than the brains of eleven other men. |
| `ch08-05.mp3` | Was this the secret of his genius? |
| `ch08-06.mp3` | Many scientists are not convinced. One brain, they say, proves nothing. |
| `ch08-07.mp3` | It is the first study of Einstein's brain ever published. |
| `ch08-08.mp3` | Its title promises answers. The debate only begins. |
| `ch08-alt1.mp3` | No one has written about the brain in thirty years. Quietly, Harvey mails a few pieces to scientists. *(instead of the 1st line, if Levy tore up his notes)* |

## 9. Driving Mr. Albert

| File | Say this |
|---|---|
| `ch09-01.mp3` | In 1997, Thomas Harvey is 84 years old. |
| `ch09-02.mp3` | He gets into a Buick with a young writer, Michael Paterniti. |
| `ch09-03.mp3` | In the trunk, in a plastic Tupperware box, rides what is left of Einstein's brain. |
| `ch09-04.mp3` | Together they drive across America, from New Jersey to California. |
| `ch09-05.mp3` | Paterniti will later tell the whole trip in a book: Driving Mr. Albert. |
| `ch09-06.mp3` | At a crossroads, a sign points two ways. |
| `ch09-07.mp3` | They keep heading west. Diners, gas stations, long empty roads: America, at night. |
| `ch09-08.mp3` | Late at night, they stop at a roadside motel. |
| `ch09-09.mp3` | The brain sleeps in the trunk, in the parking lot. |
| `ch09-alt1.mp3` | The Buick turns east, toward the Delaware River. Far ahead, the sky starts to grow pale. *(instead of the 7th line, if you drive east)* |
| `ch09-alt2.mp3` | At first light, they stop at a motel, a few miles from the river. *(instead of the 8th line, if you drive east)* |

## 10. She Didn't Want It

| File | Say this |
|---|---|
| `ch10-01.mp3` | The road ends in Berkeley, at the home of Evelyn Einstein, Albert's granddaughter. |
| `ch10-02.mp3` | Harvey has come all this way to meet her. |
| `ch10-03.mp3` | He shows her the box with her grandfather's brain. |
| `ch10-04.mp3` | She looks at it for a long moment... |
| `ch10-05.mp3` | She doesn't want it. |
| `ch10-06.mp3` | A rumour said Evelyn might be Einstein's daughter, not his granddaughter. |
| `ch10-07.mp3` | A DNA test could have told her. The samples were too damaged. |

## 10b. The River · *hidden chapter, replaces 10 if you drove east to the Delaware*

| File | Say this |
|---|---|
| `ch10b-01.mp3` | The Buick does not go to California. |
| `ch10b-02.mp3` | At dawn, it stops on the bank of the Delaware River. |
| `ch10b-03.mp3` | Somewhere near here, in 1955, Einstein's ashes were scattered in secret. |
| `ch10b-04.mp3` | Harvey gets out slowly. He is 84. He holds the plastic box against his chest. |
| `ch10b-05.mp3` | “I've carried him for forty-two years,” he says. “I don't know how to put him down.” |
| `ch10b-06.mp3` | The mist lifts off the water. |
| `ch10b-07.mp3` | And for once, the decision is not his. |
| `ch10b-alt1.mp3` | The last piece sinks into the grey water, without a sound. *(instead of the 6th line, if you give the last piece to the river)* |
| `ch10b-alt2.mp3` | Harvey watches the ripples for a long time. Then he smiles. *(instead of the 7th line, if you give the last piece to the river)* |
| `ch10b-alt3.mp3` | You close the box. Science may need it, one day. *(instead of the 6th line, if you keep it)* |
| `ch10b-alt4.mp3` | Harvey nods. The Buick turns back toward the road. *(instead of the 7th line, if you keep it)* |

## 11. Back to Princeton

| File | Say this |
|---|---|
| `ch11-01.mp3` | In 1998, after 43 years, Harvey brings the brain back to where it all began. |
| `ch11-02.mp3` | At Princeton Hospital, he hands what is left to the pathologist, Dr. Elliot Krauss. |
| `ch11-03.mp3` | First, they weigh it. Then they count the jars. |
| `ch11-04.mp3` | The journey is over. |
| `ch11-05.mp3` | Dr. Elliot Krauss locks the brain away at the hospital. |
| `ch11-06.mp3` | Thomas Harvey dies in 2007, at the age of 94. |

## 11b. The Vault, Again · *hidden chapter, replaces 11 if you found the eyes jar and Abrams' letter*

| File | Say this |
|---|---|
| `ch11b-01.mp3` | Before the brain goes back to Princeton, you take a detour: New York. |
| `ch11b-02.mp3` | In your pocket, Abrams' letter: I could not let them burn. |
| `ch11b-03.mp3` | Henry Abrams is gone now. The box is still rented in his name. |
| `ch11b-04.mp3` | With you comes Evelyn Einstein, Albert's granddaughter. |
| `ch11b-05.mp3` | The bank agrees to open box 17, one last time. |
| `ch11b-06.mp3` | Forty-three years in the dark. |

## 12. Still Arguing

| File | Say this |
|---|---|
| `ch12-01.mp3` | Today, 46 slides of Einstein's brain are on display at the Mütter Museum, in Philadelphia. |
| `ch12-02.mp3` | Anyone can buy a ticket, lean over the glass, and look at them. |
| `ch12-03.mp3` | Einstein wanted no grave, no monument, no shrine. |
| `ch12-04.mp3` | He got one anyway. |
| `ch12-05.mp3` | Every year, thousands of visitors stop in front of this glass. |
| `ch12-06.mp3` | Some come for science. Most come because of a story. |
| `ch12-07.mp3` | So... what made Einstein a genius? |
| `ch12-08.mp3` | Scientists are still arguing. |
