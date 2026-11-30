import re, sys
P = '/home/claude/design/project/'
MONO = "font-family: 'JetBrains Mono', ui-monospace, monospace"
DISP = "font-family: 'Bricolage Grotesque', 'Helvetica Neue', Arial, sans-serif"
HL = "background: rgba(255, 179, 44, 0.24); color: #EDEDED; padding: 2px 6px; border-radius: 3px; -webkit-box-decoration-break: clone; box-decoration-break: clone"

PAGES = [('Main.dc.html','Home'),('Chords.dc.html','Chords'),('Drums.dc.html','Drums'),('Arrange.dc.html','Arrange'),('Record.dc.html','Sampling & vocals'),('Synth.dc.html','Synths'),('Mix.dc.html','Mix'),('Library.dc.html','Library'),('Notes.dc.html','My notes')]
def flink(h, l): return '<a href="%s" style="padding: 8px 0; font-size: 14px; color: #EDEDED; text-decoration: none">%s</a>\n' % (h, l)
FOOT_MAIN = ('<footer style="border-top: 1px solid #3D3D3D; background: #202020">\n<div style="max-width: 1200px; margin: 0 auto; padding: 56px 24px 24px; display: flex; flex-direction: column; gap: 40px">\n<div style="display: flex; flex-wrap: wrap; gap: 40px">\n'
 '<div style="flex: 2 1 280px; min-width: 0; display: flex; flex-direction: column; gap: 12px">\n<div style="' + DISP + '; font-weight: 600; font-size: 22px; letter-spacing: -0.01em">1bar<span style="color: #FFB32C">.</span></div>\n<p style="margin: 0; max-width: 36ch; font-size: 14px; color: #B0B0B0">Music theory shortcuts, charts and studio notes for getting ideas into Ableton faster.</p>\n<p style="margin: 0; font-size: 13px; color: #B0B0B0">Start with one bar. Build from there.</p>\n</div>\n'
 '<nav aria-label="Tools" style="flex: 1 1 150px; display: flex; flex-direction: column; gap: 2px">\n<div style="' + MONO + '; font-size: 12px; letter-spacing: 0.14em; color: #B0B0B0; padding-bottom: 8px">TOOLS</div>\n' + flink('Chords.dc.html','Chords and scales') + flink('Drums.dc.html','Drum patterns') + flink('Synth.dc.html','Synth playground') + flink('Library.dc.html','Browser and samples') + flink('Mix.dc.html','Mix template') + '</nav>\n'
 '<nav aria-label="Guides" style="flex: 1 1 150px; display: flex; flex-direction: column; gap: 2px">\n<div style="' + MONO + '; font-size: 12px; letter-spacing: 0.14em; color: #B0B0B0; padding-bottom: 8px">GUIDES</div>\n' + flink('Main.dc.html','Track process') + flink('Arrange.dc.html','Arrangement') + flink('Record.dc.html','Sampling and vocals') + flink('Notes.dc.html','My notes') + '</nav>\n'
 '<nav aria-label="Learn" style="flex: 1 1 190px; display: flex; flex-direction: column; gap: 2px">\n<div style="' + MONO + '; font-size: 12px; letter-spacing: 0.14em; color: #B0B0B0; padding-bottom: 8px">LEARN</div>\n' + flink('https://learningmusic.ableton.com/','Ableton Learning Music') + flink('https://learningsynths.ableton.com/','Ableton Learning Synths') + flink('https://youtu.be/c3udLCvoCC0','Video: synthesizers') + flink('https://youtu.be/rLxm4n2rL7I','Video: playing live') + '</nav>\n'
 '</div>\n<div style="border-top: 1px solid #3D3D3D; padding-top: 20px; display: flex; flex-wrap: wrap; justify-content: space-between; gap: 12px; font-size: 13px; color: #B0B0B0">\n<span>Built by [YOUR NAME]</span>\n<span style="display: flex; flex-wrap: wrap; gap: 20px"><span>[GITHUB LINK]</span><span>[HOW I BUILT THIS]</span></span>\n</div>\n</div>\n</footer>\n')

# ---------- helpers ----------
def head(num, tab, color, title, sub, extra=''):
    s = '<div style="display: flex; flex-wrap: wrap; align-items: flex-end; justify-content: space-between; gap: 16px">\n<div style="display: flex; flex-direction: column; gap: 12px">\n'
    s += '<div style="align-self: flex-start; background: %s; color: #1A1A1A; padding: 4px 10px; border-radius: 3px; %s; font-size: 12px; font-weight: 700; letter-spacing: 0.06em">%s</div>\n' % (color, MONO, tab)
    s += '<h2 style="margin: 0; %s; font-weight: 600; font-size: clamp(28px, 3.6vw, 40px); line-height: 1.06; letter-spacing: -0.02em">%s</h2>\n' % (DISP, title)
    if sub: s += '<p style="margin: 0; max-width: 62ch; color: #B0B0B0">%s</p>\n' % sub
    s += '</div>\n' + extra + '</div>\n'
    return s
def tag(t):
    c = '#FFB32C' if t == 'YOUR NOTES' else '#7CC4F5'
    return '<div style="%s; font-size: 12px; letter-spacing: 0.1em; color: %s">%s</div>' % (MONO, c, t)
def card(t, title, body):
    return '<article style="background: #262626; border: 1px solid #3D3D3D; border-radius: 6px; padding: 20px; display: flex; flex-direction: column; gap: 10px">\n%s\n<h3 style="margin: 0; font-size: 18px; font-weight: 600">%s</h3>\n<p style="margin: 0; font-size: 15px; color: #B0B0B0">%s</p>\n</article>\n' % (tag(t), title, body)
def kbd(label, key):
    return '<div style="display: flex; align-items: center; justify-content: space-between; gap: 12px; padding: 12px 14px; background: #262626; border: 1px solid #3D3D3D; border-radius: 4px"><span style="font-size: 14px">%s</span><kbd style="%s; font-size: 13px; font-weight: 700; color: #FFB32C">%s</kbd></div>\n' % (label, MONO, key)
def lesson(src, title, pair, url):
    return '<a href="%s" style="text-decoration: none; color: #EDEDED; background: #262626; border: 1px solid #3D3D3D; border-radius: 6px; padding: 18px; display: flex; flex-direction: column; gap: 6px"><span style="%s; font-size: 12px; color: #FFB32C">%s</span><span style="font-size: 18px; font-weight: 600">%s</span><span style="font-size: 13px; color: #B0B0B0">Pairs with: %s</span></a>\n' % (url, MONO, src, title, pair)
def li(n_, strong, rest):
    return '<li style="display: flex; gap: 12px"><span style="%s; color: #FFB32C; font-weight: 700">%s</span><span><strong>%s</strong> <span style="color: #B0B0B0">%s</span></span></li>\n' % (MONO, n_, strong, rest)
def navlink(href, label):
    return '<a href="%s" style="padding: 12px 12px; font-size: 14px; font-weight: 500; color: #EDEDED; text-decoration: none">%s</a>\n' % (href, label)

LM = 'https://learningmusic.ableton.com/'
html = open('/home/claude/gen/main.tpl').read()
subs = {
'@@NAV@@': ''.join(navlink(h,l) for h,l in [('#chords','Chords'),('#drums','Drums'),('#arrange','Arrange'),('#process','Process'),('#sampling','Sampling'),('#vocals','Vocals'),('#mix','Mix'),('#plugins','Plugins'),('Notes.dc.html','My notes'),('#lessons','Lessons')]),
'@@H_PROG@@': head('02','PROGRESSIONS','#FF8A4C','Starting loops in {{ keyName }}','Each row is a pattern of scale steps, spelled out in your key. Change the key above and they all follow.'),
'@@H_MODES@@': head('03','CHARTS','#F2E55C','Every scale in Live, from {{ rootName }}','Each row lays the scale across all 12 semitones. Filled cells are in the scale and the outlined cell is the root. Press Use this to load a scale into the whole page.'),
'@@H_DRUMS@@': head('04','DRUMS','#F598B4','Drum patterns you can play and edit','Pick a style, press play, then click any step to change it. Set the tempo in the bar at the top and balance the sounds in the mixer.'),
'@@H_ARR@@': head('05','ARRANGE','#7CC4F5','From an 8-bar loop to a full track','A common club layout. Each lane shows when a layer is in, and the energy lane shows why the drop lands.'),
'@@H_PROC@@': head('06','PROCESS','#7EE0B0','Producing a track, start to finish','Nine stages in the order your notes use. Pick a stage to see what to do in it.'),
'@@H_NOTES@@': head('12','MY NOTES','#B79CF5','The short version of your notebooks','', '<a href="Notes.dc.html" style="font-weight: 600; font-size: 15px; padding: 12px 0">Open all notes</a>\n'),
'@@H_LESS@@': head('13','LESSONS','#FFB32C','Go deeper with Ableton&#39;s free lessons','Ableton&#39;s Learning Music site teaches each topic in the browser. Each chapter is matched to the part of this site it backs up.'),
'@@METHODS@@': ''.join([
 card('YOUR NOTES','Draw it in a Drum Rack','Insert a 4-bar MIDI clip, press B for draw mode, set the grid to 1/16. Kick first, then clap, then hats.'),
 card('YOUR NOTES','Layer an audio loop on top','Drag a top loop from Packs or Splice over your MIDI drums for texture and movement.'),
 card('YOUR NOTES','Chop a loop','Select the beats you do not want and press 0 to mute them, or load the loop in Simpler and slice it by beat.'),
 card('YOUR NOTES','Rebuild from a reference','Low-pass the reference at about 150 Hz to hear only kick and bass. Match the kick first, then the off-beat hat, then the clap.'),
 card('YOUR NOTES','Accent with velocity','Hit the downbeats harder and the notes between softer. The pattern stays the same and the groove appears.'),
 card('YOUR NOTES','Swap one sound at a time','Search the browser for a new snare and drop it on the pad. Change one cell, listen, repeat.'),
]),
'@@TECH@@': ''.join([
 card('YOUR NOTES','Change one thing every 8 bars','Add percussion, bring in a synth or drop a short fill at the phrase boundary so a repeating loop stays interesting.'),
 card('YOUR NOTES','Mark every section change','Add a fill, or mute everything except the chords in the last bar before the next section.'),
 card('YOUR NOTES','Strip the breakdown, then rebuild','Take it down to chords only and bring the layers back one at a time.'),
 card('YOUR NOTES','Sweep a filter into the drop','Group the drums with Cmd G, add Auto Filter and automate the low-pass opening up over the build.'),
 card('YOUR NOTES','Make the second chorus longer','Twice as long as the first gives the track somewhere to go.'),
 card('YOUR NOTES','Start with less','Open on the melody alone and hold the drums back. Keep space free for the vocal.'),
 card('YOUR NOTES','Repeat it and it sounds intended','Any creative choice you repeat starts to sound deliberate.'),
 card('ADDED','Pull the kick before the drop','A beat or a bar with no kick makes its return hit harder.'),
 card('ADDED','Drums-only intro and outro','Sixteen bars of drums at each end gives a DJ room to mix in and out.'),
]),
'@@KEYS@@': ''.join(kbd(a,b) for a,b in [('Session / Arrangement view','Tab'),('Draw mode','B'),('Loop the selection','Cmd L'),('New MIDI track','Cmd Shift T'),('New audio track','Cmd T'),('Quantize to the grid','Cmd Shift U'),('Consolidate into one clip','Cmd J'),('Group tracks','Cmd G'),('Deactivate clip or notes','0'),('Automation view','A'),('Computer keyboard as MIDI','M'),('Export audio','Cmd Shift R')]),
'@@LESSONS@@': ''.join([
 lesson('LEARNING MUSIC','Beats','Drum patterns',LM), lesson('LEARNING MUSIC','Notes and scales','Key picker',LM),
 lesson('LEARNING MUSIC','Chords','Chord finder, Progressions',LM), lesson('LEARNING MUSIC','Basslines','Process: Bass',LM),
 lesson('LEARNING MUSIC','Melodies','Process: Melody',LM), lesson('LEARNING MUSIC','Song structure','Arrange',LM),
 lesson('LEARNING MUSIC','Advanced topics','Scale chart',LM),
 lesson('LEARNING SYNTHS','Oscillators, filters, envelopes, LFOs','Synth building blocks','https://learningsynths.ableton.com/'),
]),
'@@MIXLIST@@': li(1,'Volume.','<span style="%s">Ask what can come down, not what to boost</span>' % HL) + li(2,'EQ.','High-pass what you do not need, shelf up the shimmer') + li(3,'Compression.','Threshold down, output up, for wide dynamics') + li(4,'Delay and reverb.','Dry/wet sets how much') + li(5,'Automation.','Filter sweeps into a drop, fade-outs'),
'@@ARRLESSON@@': li(1,'Consolidate.','Select the chops and press Cmd J so every layer is one clean clip') + li(2,'Duplicate.','Copy the loop along the timeline until it is song length') + li(3,'Name the sections.','Right-click the ruler and add locators: Intro, Verse, Chorus, Breakdown, Outro') + li(4,'Take layers away.','Select a clip and press 0 to deactivate it in the sections that should feel smaller') + li(5,'Mark the changes.','Mute the last bar or add a fill before each new section') + li(6,'Automate.','Press A, then draw a filter sweep into the drop and a fade on the main track'),
'@@H_SAMP@@': head('07','SAMPLING','#F2E55C','Sampling techniques','Turn a piece of audio into something you can play. Simpler does most of it.'),
'@@H_VOX@@': head('08','VOCALS','#7CC4F5','Vocal techniques','Record over a finished structure, then shape the take with one chain.'),
'@@H_RHY@@': head('','RHYTHM','#FF8A4C','Give the chords a rhythm','The same chords feel different depending on when they hit and how long each one lasts. Pick both, then play the loop.'),
'@@H_MEL@@': head('','MELODY','#B9E86A','Sketch a melody over the loop','A short idea of one bar. Try a method, listen with the chords, then change one note at a time.'),
'@@H_FX@@': head('','MIDI EFFECTS','#7CC4F5','Live&#39;s MIDI effects, explained','These change the notes before they reach the instrument. Chord and Scale do in Live what this page does in the browser.'),
'@@RHYCARDS@@': ''.join([
 card('ADDED','Start with one chord per bar','It is the easiest to follow and to write a bassline under. Change it only when you have a reason.'),
 card('ADDED','Keep the loop to 4 or 8 bars','Four chords at one bar each is a 4-bar loop. Two chords at two bars each is the same length with half the movement.'),
 card('YOUR NOTES','Two chords can be enough','Your example loop is F major 7 to C major 7. Fewer chords leaves more room for bass and vocals.'),
 card('YOUR NOTES','Chop the chords, do not hold them','Stagger them on the 1/16 grid so they bounce with the open and closed hats.'),
 card('ADDED','Short notes make room','Stabs leave gaps for the bass and kick. Long pads fill the space, so sidechain them to the kick.'),
 card('ADDED','Push a chord early','Move a chord change one 8th note before the bar line. The loop leans forward without changing a single note.'),
 card('ADDED','Speed up at the end of a phrase','Stay on one chord per bar, then use two per bar in the last bar before a new section.'),
 card('YOUR NOTES','Line it up with the phrase','Phrases in house are 8 or 16 bars. Make the loop length divide into that so sections change cleanly.'),
 card('ADDED','Vary the length, keep the notes','Play the same progression held in the breakdown and as stabs in the drop.'),
]),
'@@MELCARDS@@': ''.join([
 card('ADDED','Land on chord notes','On the strong beats, use a note from the chord playing underneath. Anything from the scale works in between.'),
 card('YOUR NOTES','Find the rhythm first','Your bassline note says to get a rhythm you like on one note, then change the notes. It works for melodies too.'),
 card('ADDED','Use fewer notes','Three to five notes is plenty. Try the minor pentatonic from the scale chart below.'),
 card('ADDED','Move mostly by step','Step between neighbouring notes, with one bigger leap as the moment people remember.'),
 card('ADDED','Call, then response','Play a short phrase, leave a gap, then answer it with the same phrase ending on a different note.'),
 card('YOUR NOTES','Repeat it','Repetition legitimizes. A short idea played four times sounds more intentional than four different ideas.'),
 card('YOUR NOTES','Stay in key automatically','Turn on scale mode in the clip so every note you draw is in the scale.'),
 card('ADDED','Leave space','A melody that rests for half the bar leaves room for a vocal and for the chords to be heard.'),
 card('ADDED','Keep it above the chords','Put the melody an octave over the chords so the two do not blur together.'),
]),
'@@MELTESTS@@': li(1,'The hum test.','Stop the track and hum it back. If you cannot, it is too complicated.') + li(2,'The loop test.','Loop it for two minutes. If it annoys you, simplify the rhythm.') + li(3,'The mute test.','Mute the chords. A good melody still suggests them on its own.') + li(4,'The sound test.','Play it on three different instruments. If it only works on one, the sound is doing the work.') + li(5,'The octave test.','Move it up and down an octave and keep the one that sits clear of the vocal and chords.') + li(6,'The reference test.','Play it straight after a track you love, at the same volume.') + li(7,'The next-day test.','Listen tomorrow with fresh ears before deciding.'),
'@@FXCARDS@@': ''.join(('<article style="background: #262626; border: 1px solid #3D3D3D; border-radius: 6px; overflow: hidden; display: flex; flex-direction: column">\n<div style="padding: 8px 12px; background: %s; color: #1A1A1A; display: flex; align-items: center; gap: 8px; font-size: 13px; font-weight: 700"><span aria-hidden="true" style="width: 10px; height: 10px; border-radius: 2px; background: #1A1A1A"></span><span>%s</span></div>\n<div style="padding: 16px; display: flex; flex-direction: column; gap: 10px"><p style="margin: 0; font-size: 15px">%s</p><p style="margin: 0; font-size: 14px; color: #B0B0B0">%s</p></div>\n</article>\n') % x for x in [
 ('#7CC4F5','Arpeggiator','Takes the notes of a held chord and plays them one after another as a rhythmic pattern.','Hold a chord from the finder above and try the Up, Down and Random styles. Rate sets the note speed.'),
 ('#F598B4','Note Length','Changes how long each note lasts, whatever you played.','Set it short to turn held chords into stabs, like the off-beat rhythm in the loop builder.'),
 ('#B79CF5','Velocity','Changes how hard each note hits. It can add small random differences.','A little randomness on hats or stabs makes a programmed part feel played.'),
 ('#F2E55C','Pitch','Moves every note up or down by a set amount.','Use it to shift a part by an octave, or to try a loop in a new key without redrawing it.'),
 ('#FF8A4C','Random','Moves notes to other pitches by chance.','Follow it with Scale so the random notes stay in key. Good for happy accidents.'),
 ('#D8B48A','CC Control','Sends controller messages to outside hardware.','You can ignore it unless you connect a hardware synth.'),
 ]),
'@@H_SEC@@': head('','SECTIONS','#B79CF5','How to build a breakdown, a build-up and a drop','Three recipes, with the moves in order. The chart shows what changes across a four-bar build.'),
'@@H_AUTO@@': head('','AUTOMATION','#7EE0B0','Automation: make things move','Every build, fade and sweep on this page is one control changing over time.'),
'@@H_CALL@@': head('','CALL AND RESPONSE','#F598B4','Call and response','One part asks, another answers. It keeps a loop interesting without adding more notes.'),
'@@H_EQ@@': head('','EQ','#FFB32C','EQ suggestions, track by track','Pick a track to see where to cut and boost. Open EQ Eight and try the moves in the order shown.'),
'@@ELASTIC@@': ''.join([
 card('ADDED','Pitch that stretches','Automate a synth or vocal chop to climb an octave across the build, then snap it back down on the drop.'),
 card('YOUR NOTES','The sidechain pump','Compressor on the bass or chords, sidechained to the kick. The sound ducks on every kick and springs back.'),
 card('ADDED','A filter with resonance','Raise the resonance and sweep the cutoff. The peak makes the sweep sound rubbery.'),
 card('ADDED','Stretched audio','Warp a vocal or loop to half speed, or use a tape stop, so the sound drags before it lets go.'),
]),
'@@TRANS@@': '<div style="display: grid; grid-template-columns: 1fr 1.8fr 1.4fr; gap: 14px; padding: 12px 16px; border-top: 1px solid #3D3D3D; align-items: start"><span style="font-weight: 600">Riser</span><span style="font-size: 14px; color: #B0B0B0">A sound that climbs in pitch and volume, often filtered noise.</span><span style="font-size: 14px">Through the whole build, cut on the drop.</span></div>\n<div style="display: grid; grid-template-columns: 1fr 1.8fr 1.4fr; gap: 14px; padding: 12px 16px; border-top: 1px solid #3D3D3D; align-items: start"><span style="font-weight: 600">Snare roll</span><span style="font-size: 14px; color: #B0B0B0">Snare hits that double in speed.</span><span style="font-size: 14px">The last 4 or 8 bars of a build.</span></div>\n<div style="display: grid; grid-template-columns: 1fr 1.8fr 1.4fr; gap: 14px; padding: 12px 16px; border-top: 1px solid #3D3D3D; align-items: start"><span style="font-weight: 600">Filter sweep</span><span style="font-size: 14px; color: #B0B0B0">A low-pass or high-pass filter opening or closing.</span><span style="font-size: 14px">Opening into a drop, closing into a breakdown.</span></div>\n<div style="display: grid; grid-template-columns: 1fr 1.8fr 1.4fr; gap: 14px; padding: 12px 16px; border-top: 1px solid #3D3D3D; align-items: start"><span style="font-weight: 600">Impact</span><span style="font-size: 14px; color: #B0B0B0">One big hit with a long tail.</span><span style="font-size: 14px">Beat 1 of the drop or a new section.</span></div>\n<div style="display: grid; grid-template-columns: 1fr 1.8fr 1.4fr; gap: 14px; padding: 12px 16px; border-top: 1px solid #3D3D3D; align-items: start"><span style="font-weight: 600">Downlifter</span><span style="font-size: 14px; color: #B0B0B0">The opposite of a riser: falls in pitch and volume.</span><span style="font-size: 14px">Right after a drop starts, or into a breakdown.</span></div>\n<div style="display: grid; grid-template-columns: 1fr 1.8fr 1.4fr; gap: 14px; padding: 12px 16px; border-top: 1px solid #3D3D3D; align-items: start"><span style="font-weight: 600">Reverse cymbal</span><span style="font-size: 14px; color: #B0B0B0">A cymbal or reverb tail played backwards so it swells.</span><span style="font-size: 14px">The last beat or bar before a change.</span></div>\n<div style="display: grid; grid-template-columns: 1fr 1.8fr 1.4fr; gap: 14px; padding: 12px 16px; border-top: 1px solid #3D3D3D; align-items: start"><span style="font-weight: 600">Delay throw</span><span style="font-size: 14px; color: #B0B0B0">A burst of delay on one word or hit.</span><span style="font-size: 14px">The end of a phrase, to fill the gap.</span></div>\n<div style="display: grid; grid-template-columns: 1fr 1.8fr 1.4fr; gap: 14px; padding: 12px 16px; border-top: 1px solid #3D3D3D; align-items: start"><span style="font-weight: 600">Tape stop</span><span style="font-size: 14px; color: #B0B0B0">The pitch and speed drop to a halt.</span><span style="font-size: 14px">The last beat before a drop, for a sudden stop.</span></div>\n<div style="display: grid; grid-template-columns: 1fr 1.8fr 1.4fr; gap: 14px; padding: 12px 16px; border-top: 1px solid #3D3D3D; align-items: start"><span style="font-weight: 600">Silence</span><span style="font-size: 14px; color: #B0B0B0">Everything out for a beat or a bar.</span><span style="font-size: 14px">Right before the drop. The cheapest and strongest effect.</span></div>\n',
'@@AUTOCARDS@@': ''.join([
 card('YOUR NOTES','Filter cutoff','Group the drums with Cmd G, add Auto Filter and open the low-pass across the build.'),
 card('YOUR NOTES','Track volume','A start point and an end point on the main track gives you a fade-out.'),
 card('ADDED','Reverb send','Raise it through a build so the sound washes out, then drop it to zero on the bar line.'),
 card('ADDED','Delay send','Leave it at zero and push it up for one word or one hit.'),
 card('ADDED','Pitch','Bend a riser or a vocal chop upward into the drop.'),
 card('ADDED','Stereo width','Use Utility to keep a verse narrow and open the width for the drop.'),
]),
'@@CALLCARDS@@': ''.join([
 card('ADDED','Inside one melody','Play a phrase in the first half of the bar and answer it in the second half, ending on a different note.'),
 card('ADDED','Between two instruments','The lead plays bars 1 and 2. A different sound answers in bars 3 and 4.'),
 card('ADDED','Vocal and synth','Leave a gap after each vocal line and let a synth stab or chop fill it.'),
 card('ADDED','Bass and chords','The chord stab hits, the bass answers in the space after it.'),
 card('ADDED','Drums','Three bars of the same pattern, then a fill in bar 4 that answers them.'),
 card('ADDED','Across sections','The breakdown states the idea quietly. The drop answers it at full strength.'),
]),
'@@BREATHE@@': ''.join([
 card('YOUR NOTES','Turn things down first','Ask what can come down before you boost anything. Lowering the tops and chords brings out the low end.'),
 card('YOUR NOTES','High-pass what does not need lows','Only the kick and bass need the bottom octaves. Carve the lows out of everything else.'),
 card('ADDED','Cut before you boost','Removing a clash usually works better than turning something up over it.'),
 card('ADDED','One sound per range','If two parts live in the same range, change the octave of one, or cut a little from one where they overlap.'),
 card('YOUR NOTES','Sidechain the low end','Duck the bass when the kick hits so they take turns.'),
 card('ADDED','Leave headroom','Keep the main meter well below the top while you mix. The limiter comes last, not first.'),
 card('ADDED','Space comes from silence','Short notes and gaps between phrases do more than any plugin. Mute a part and see if you miss it.'),
 card('ADDED','Put reverb on a return','One shared reverb, with its lows cut, keeps tracks clear and still gives them a room.'),
 card('ADDED','Check it quietly and in mono','If the kick, bass and vocal still read at low volume and in mono, the balance is right.'),
]),
'@@H_ACA@@': head('','ACAPELLAS','#F598B4','Sampling an acapella','An acapella is a vocal with no music behind it. One good phrase, chopped and repeated, can be the hook of the whole track.'),
'@@ACACARDS@@': ''.join([
 card('YOUR NOTES','Stutter it','Beat Repeat re-triggers a slice of the vocal. Use it on the last word before a drop.'),
 card('YOUR NOTES','Change the character','Auto Shift&#39;s formant control makes the voice sound bigger or smaller without changing the note.'),
 card('YOUR NOTES','Go robotic','Vocoder turns the vocal into a synth-like voice that follows your chords.'),
 card('YOUR NOTES','Play it as chords','In Simpler&#39;s Classic mode a single held vowel can be played across the keys like a pad.'),
 card('ADDED','Pitch it an octave','Up an octave for a bright chipmunk chop, down an octave for a deep, slow voice.'),
 card('ADDED','Reverse a word','Reverse one slice and place it just before the real word so it swells into it.'),
 card('ADDED','Throw a delay on one word','Automate the delay send up for the last word of the phrase only.'),
 card('ADDED','Gate it to the groove','Chop gaps into a held vocal on the 1/16 grid so it pulses with the hats.'),
 card('ADDED','Answer it','Use the chop as the response to a synth line. See call and response on the Arrange page.'),
]),
'@@ACAROWS@@': '<div style="display: grid; grid-template-columns: 1fr 2.4fr; gap: 14px; padding: 12px 16px; border-top: 1px solid #3D3D3D; align-items: start"><span style="font-weight: 600">Intro</span><span style="font-size: 14px; color: #B0B0B0">One filtered word or breath, far back in reverb, as a hint of what is coming.</span></div>\n<div style="display: grid; grid-template-columns: 1fr 2.4fr; gap: 14px; padding: 12px 16px; border-top: 1px solid #3D3D3D; align-items: start"><span style="font-weight: 600">Breakdown</span><span style="font-size: 14px; color: #B0B0B0">The full phrase on its own over the chords. This is where people hear the words.</span></div>\n<div style="display: grid; grid-template-columns: 1fr 2.4fr; gap: 14px; padding: 12px 16px; border-top: 1px solid #3D3D3D; align-items: start"><span style="font-weight: 600">Build-up</span><span style="font-size: 14px; color: #B0B0B0">Loop the last word and shorten it: half a bar, a beat, half a beat. Pitch it up as it goes.</span></div>\n<div style="display: grid; grid-template-columns: 1fr 2.4fr; gap: 14px; padding: 12px 16px; border-top: 1px solid #3D3D3D; align-items: start"><span style="font-weight: 600">Drop</span><span style="font-size: 14px; color: #B0B0B0">Short chops as a rhythm, answering the bass or the stabs. Keep the full line out.</span></div>\n<div style="display: grid; grid-template-columns: 1fr 2.4fr; gap: 14px; padding: 12px 16px; border-top: 1px solid #3D3D3D; align-items: start"><span style="font-weight: 600">Outro</span><span style="font-size: 14px; color: #B0B0B0">The phrase once more, with a delay throw on the last word.</span></div>\n',
'@@H_GRID@@': head('','RHYTHM BASICS','#7CC4F5','Beats, bars and the grid','What 1/4, 1/8 and 1/16 mean, how to count them, and what syncopation is. Everything in the drum grid above is built from this.'),
'@@GRIDWORDS@@': '<div style="background: #262626; border: 1px solid #3D3D3D; border-radius: 6px; padding: 16px; display: flex; flex-direction: column; gap: 6px"><div style="font-family: \'Bricolage Grotesque\', \'Helvetica Neue\', Arial, sans-serif; font-weight: 600; font-size: 22px; color: #FFB32C">Beat</div><div style="font-size: 14px; color: #B0B0B0">The pulse you tap your foot to. In house the kick plays every beat.</div></div>\n<div style="background: #262626; border: 1px solid #3D3D3D; border-radius: 6px; padding: 16px; display: flex; flex-direction: column; gap: 6px"><div style="font-family: \'Bricolage Grotesque\', \'Helvetica Neue\', Arial, sans-serif; font-weight: 600; font-size: 22px; color: #FFB32C">Bar</div><div style="font-size: 14px; color: #B0B0B0">Four beats. Count 1, 2, 3, 4, then start again. Every grid on this site shows one bar.</div></div>\n<div style="background: #262626; border: 1px solid #3D3D3D; border-radius: 6px; padding: 16px; display: flex; flex-direction: column; gap: 6px"><div style="font-family: \'Bricolage Grotesque\', \'Helvetica Neue\', Arial, sans-serif; font-weight: 600; font-size: 22px; color: #FFB32C">Tempo</div><div style="font-size: 14px; color: #B0B0B0">How fast the beats go, in beats per minute. House sits around 120 to 128.</div></div>\n<div style="background: #262626; border: 1px solid #3D3D3D; border-radius: 6px; padding: 16px; display: flex; flex-direction: column; gap: 6px"><div style="font-family: \'Bricolage Grotesque\', \'Helvetica Neue\', Arial, sans-serif; font-weight: 600; font-size: 22px; color: #FFB32C">Grid</div><div style="font-size: 14px; color: #B0B0B0">How finely each bar is sliced. A finer grid gives you more places to put a note.</div></div>\n',
'@@GRIDCARDS@@': ''.join([
 card('YOUR NOTES','Set the grid to 1/16','Kick, clap and hats go in on the default grid. Switch to 1/16 when you want hat variations and chopped chords.'),
 card('YOUR NOTES','Quantize pulls notes onto the grid','Select the notes and press Cmd Shift U to fix timing. It snaps to whatever grid you have set.'),
 card('YOUR NOTES','Make the downbeats stronger','Raise the velocity on the beats and lower it between them. The pattern stays the same and the groove appears.'),
 card('ADDED','Syncopate one part at a time','Keep the kick straight and syncopate the hats, the bass or the chords. If everything is off the beat, nothing is.'),
 card('ADDED','Swing','Swing moves every second 16th note a little late. Drag a groove from the Grooves label in the browser onto a clip.'),
 card('ADDED','Ghost notes','Very quiet extra hits between the main ones. They add movement without adding volume.'),
]),
'@@GRIDKEYS@@': ''.join(kbd(x, y) for x, y in [('Make the grid finer', 'Cmd 1'), ('Make the grid coarser', 'Cmd 2'), ('Triplet grid on or off', 'Cmd 3'), ('Snap to grid on or off', 'Cmd 4')]),
'@@H_MIX@@':



 head('09','MIX','#7EE0B0','A working mixer, one strip per track','Press play, then move faders, mute, solo and raise the sends to hear what each one does. Click a strip&#39;s name to see what goes on that track in Live.'),
'@@H_PLUG@@': head('10','PLUGINS','#F598B4','Plugins: what to use and when','A plugin is an instrument or effect from another company that loads inside Live. Start with what Live already has.'),
'@@H_GEAR@@': head('11','GEAR','#B9E86A','Hardware that plugs into the DAW',''),
'@@SAMPCARDS@@': ''.join([
 card('YOUR NOTES','Find a sound worth sampling','Search Splice or Live&#39;s Packs for a loop or one-shot, then drag it straight onto Simpler.'),
 card('YOUR NOTES','Chop by beat, then play the slices','In Slice mode, switch from transient to beat so the chops are even. Play them as a new rhythm.'),
 card('YOUR NOTES','Play it from the computer keyboard','Press M and the letter keys trigger notes and slices. No controller needed.'),
 card('YOUR NOTES','Chop on the timeline','Select the beats you do not want and press 0 to mute them. Consolidate the result with Cmd J.'),
 card('YOUR NOTES','Find the sample&#39;s pitch','Put Tuner on the track to see which note the sample plays, so you can match it to your key.'),
 card('YOUR NOTES','Stutter it','Beat Repeat re-triggers a small piece of audio. Good for a stutter-chopped vocal before a drop.'),
 card('ADDED','Transpose it into your key','Once you know the sample&#39;s note, move it up or down in semitones until it matches the key in the chord finder.'),
 card('ADDED','Warp it to the project tempo','Turn Warp on so the loop follows your BPM instead of its own.'),
 card('ADDED','Reverse, filter, resample','Reverse a slice for a swell, low-pass it to push it back, then record the result to a new audio track and chop that.'),
]),
'@@VOXCARDS@@': ''.join([
 card('YOUR NOTES','Set up before you sing','Audio interface, microphone, and the right input and output selected. Create an audio track with Cmd T and set monitoring to Auto.'),
 card('YOUR NOTES','Fix the delay in your headphones','If you hear yourself late, turn on Reduced Latency When Monitoring in the Options menu.'),
 card('YOUR NOTES','Sing with reverb on','A little reverb while tracking makes it easier to perform. Raise the decay for more space.'),
 card('YOUR NOTES','Record a harmony','Duplicate the vocal track and sing a second line over the first.'),
 card('YOUR NOTES','Change the character','Auto Shift&#39;s formant control changes how the voice sounds without changing the note.'),
 card('YOUR NOTES','Go robotic or chopped','Vocoder gives a robotic voice. Beat Repeat gives the stutter chop.'),
 card('ADDED','Record several takes and comp','Loop the section, record a few passes and keep the best phrase from each.'),
 card('ADDED','Double the chorus','Record the chorus twice and pan the two takes apart for width.'),
 card('ADDED','Throw the delay','Automate the delay so it only catches the last word of a line.'),
]),
'@@PLUGCARDS@@': ''.join([
 card('ADDED','Formats on a Mac','Live loads Audio Units (AU), VST2 and VST3. Prefer VST3 or AU, and use only one format of a plugin inside a Set.'),
 card('ADDED','If a plugin does not show up','Open Live&#39;s Settings, go to Plug-Ins, switch on the format&#39;s folder and press Rescan.'),
 card('YOUR NOTES','Learn the seven stock effects first','EQ Eight, Compressor, Drum Buss, Saturator, Reverb, Delay and Utility cover a first track. Add a plugin only when you can hear what is missing without it.'),
]),
'@@GEARLIST@@': li(1,'Plug it in with USB-C.','The manual says it shows up as a MIDI device in any DAW, and one cable carries MIDI and audio together.') + li(2,'Play Live&#39;s instruments with it.','Enable it as a MIDI input in Live&#39;s Settings, arm a MIDI track and record. The chords land as notes you can edit.') + li(3,'Or record its own sound.','Choose it as the audio input on an audio track. No separate interface needed.') + li(4,'Sketch away from the computer.','The looper holds six tracks of about 20 seconds each, enough for a chord idea to rebuild in Live later.') + li(5,'Know the limits.','MIDI In is off by default, so Live will not drive it until that is turned on in its companion app.'),
'@@FOOT@@': FOOT_MAIN, '@@HL@@': HL, '@@MONO@@': MONO, '@@DISP@@': DISP,
}
for k,v in subs.items(): html = html.replace(k, v)
assert '@@' not in html, re.findall(r'@@\w+@@', html)

import json
headopen = html[:html.index('<header')]
transport = html[html.index('<div style="border-top: 1px solid #3D3D3D; background: #202020">'):html.index('</header>')]
secs = re.findall(r'<section .*?</section>\n', html, flags=re.S)
assert len(secs) == 23, len(secs)
S = dict(zip(['hero','chords','prog','rhythm','melody','midifx','scales','drums','gridbasics','arrange','sections','automation','callresponse','process','sampling','acapella','vocals','mix','eq','plugins','gear','notes','lessons'], secs))
backtop = html[html.rindex('<div style="position: sticky; bottom: 20px'):html.index('</main>')]
script = html[html.index('<script type="text/x-dc"'):]
def header(cur, tr):
    nav = ''
    for f, l in PAGES:
        l = l.replace('&', '&amp;')
        if f == cur: nav += '<a href="%s" aria-current="page" style="padding: 11px 14px; border-radius: 7px; background: #FFB32C; font-size: 14px; font-weight: 600; color: #1A1A1A; text-decoration: none">%s</a>\n' % (f, l)
        else: nav += '<a href="%s" class="lb-nav" style="padding: 11px 14px; border-radius: 7px; font-size: 14px; font-weight: 500; color: #EDEDED; text-decoration: none">%s</a>\n' % (f, l)
    mark = ''.join('<span class="lb-eq" style="display: block; width: 4px; height: %d%%; background: %s; border-radius: 1px; animation-duration: %ss; animation-delay: -%ss"></span>' % (h, c, d, dl) for h, c, d, dl in [(60, '#FFB32C', '0.9', '0.2'), (100, '#F598B4', '1.3', '0.6'), (75, '#7CC4F5', '1.1', '0.1'), (45, '#7EE0B0', '1.5', '0.9')])
    return ('<header class="lb-header" style="z-index: 20; background: rgba(26, 26, 26, 0.84); -webkit-backdrop-filter: blur(14px); backdrop-filter: blur(14px); border-bottom: 1px solid #3D3D3D">\n<div style="max-width: 1200px; margin: 0 auto; padding: 10px 24px; display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 12px">\n'
      '<a href="Main.dc.html" style="display: flex; align-items: center; gap: 10px; ' + DISP + '; font-weight: 600; font-size: 20px; letter-spacing: -0.02em; color: #EDEDED; text-decoration: none"><span aria-hidden="true" style="height: 22px; display: flex; align-items: flex-end; gap: 2px">' + mark + '</span><span>1bar<span style="color: #FFB32C">.</span></span></a>\n'
      '<nav aria-label="Main" class="lb-navrow" style="display: flex; flex-wrap: wrap; gap: 2px; padding: 4px; background: #141414; border: 1px solid #3D3D3D; border-radius: 11px">\n' + nav + '</nav>\n</div>\n' + (transport if tr else '') + '</header>\n')
def page(f, title, body, h, tr):
    ho = re.sub(r'<title>.*?</title>', '<title>%s</title>' % title, headopen)
    out = ho + header(f, tr) + '\n<main id="top" style="max-width: 1200px; margin: 0 auto; padding: 56px 24px 0">\n\n' + body + backtop + '</main>\n\n' + FOOT_MAIN + '</div>\n</x-dc>\n' + script.replace('"height":14500', '"height":%d' % h)
    assert '"height":%d' % h in out
    open(P + f, 'w').write(out)
def tile(href, tab, color, title, what):
    return ('<a href="%s" class="lb-press" style="text-decoration: none; color: #EDEDED; background: #262626; border: 1px solid #3D3D3D; border-radius: 6px; overflow: hidden; display: flex; flex-direction: column">'
      '<span style="display: block; padding: 6px 12px; background: %s; color: #1A1A1A; %s; font-size: 12px; font-weight: 700; letter-spacing: 0.06em">%s</span>'
      '<span style="display: flex; flex-direction: column; gap: 6px; padding: 16px 16px 20px"><span style="%s; font-weight: 600; font-size: 22px; letter-spacing: -0.01em">%s</span><span style="font-size: 14px; color: #B0B0B0">%s</span></span></a>\n') % (href, color, MONO, tab, DISP, title, what)
home = ('<section style="padding-bottom: 72px; display: flex; flex-direction: column; gap: 40px">\n' + open('/home/claude/gen/hero2.html').read() +
 '<div class="lb-rise2" style="display: grid; grid-template-columns: repeat(auto-fit, minmax(min(340px, 100%), 1fr)); gap: 8px">\n'
 + tile('Chords.dc.html','CHORDS','#FFB32C','Chords and scales','Pick a key and get the chords that fit, then build a loop with rhythm and melody. Also MIDI effects and a chart of 35 scales.')
 + tile('Drums.dc.html','DRUMS','#F598B4','Drum patterns','Fourteen styles you can play and edit, a working mixer, and the grid and syncopation explained.')
 + tile('Arrange.dc.html','ARRANGE','#FF8A4C','Arrangement','How a loop becomes a song: layout, breakdowns, build-ups and drops, automation, and call and response.')
 + tile('Record.dc.html','SAMPLING &amp; VOCALS','#F2E55C','Sampling and vocals','Simpler&#39;s three modes, chopping techniques, acapella sampling, and a vocal chain from first take to finished.')
 + tile('Synth.dc.html','SYNTHS','#B79CF5','Synths and sound','A playable synth with oscillator, filter, envelope and LFO, plus waveform and frequency charts.')
 + tile('Mix.dc.html','MIX','#7EE0B0','Mix, plugins and gear','A project template with a device chain per track, EQ suggestions, plugins and hardware.')
 + tile('Library.dc.html','LIBRARY','#7CC4F5','Browser and samples','A map of Live&#39;s browser so you know where everything is, and every sample site in one place.')
 + tile('Notes.dc.html','MY NOTES','#D8B48A','Your notebooks','All three of your PDFs as twelve readable notes, with the shortcuts each one uses.')
 + '</div>\n</section>\n\n')
page('Main.dc.html', 'Home', home + S['process'] + '\n' + S['notes'] + '\n' + S['lessons'], 4200, False)
page('Chords.dc.html', 'Chords and scales', S['hero'] + '\n' + S['chords'] + '\n' + S['prog'] + '\n' + S['rhythm'] + '\n' + S['melody'] + '\n' + S['midifx'] + '\n' + S['scales'], 10300, True)
page('Drums.dc.html', 'Drum patterns', S['drums'] + '\n' + S['gridbasics'], 2500, True)
page('Arrange.dc.html', 'Arrangement', S['arrange'] + '\n' + S['sections'] + '\n' + S['automation'] + '\n' + S['callresponse'], 6800, False)
page('Record.dc.html', 'Sampling and vocals', S['sampling'] + '\n' + S['acapella'] + '\n' + S['vocals'], 2900, False)
page('Mix.dc.html', 'Mix, plugins and gear', S['mix'] + '\n' + S['eq'] + '\n' + S['plugins'] + '\n' + S['gear'], 5200, True)
sy = open('/home/claude/gen/synth.tpl').read()
sy = sy.replace('@@HEADOPEN@@\n', re.sub(r'<title>.*?</title>', '<title>Synths</title>', headopen)).replace('@@HEADER@@\n', header('Synth.dc.html', False)).replace('@@BACKTOP@@', backtop).replace('@@FOOT@@', FOOT_MAIN).replace('@@MONO@@', MONO).replace('@@DISP@@', DISP).replace('@@HL@@', HL)
assert '@@' not in sy
open(P + 'Synth.dc.html', 'w').write(sy)
lb = open('/home/claude/gen/lib.tpl').read()
lb = lb.replace('@@HEADOPEN@@\n', re.sub(r'<title>.*?</title>', '<title>Browser and samples</title>', headopen)).replace('@@HEADER@@\n', header('Library.dc.html', False)).replace('@@BACKTOP@@', backtop).replace('@@FOOT@@', FOOT_MAIN).replace('@@MONO@@', MONO).replace('@@DISP@@', DISP).replace('@@HL@@', HL)
assert '@@' not in lb
open(P + 'Library.dc.html', 'w').write(lb)
nt = open('/home/claude/gen/notes.tpl').read()
ho = re.sub(r'<title>.*?</title>', '<title>My notes</title>', headopen)
nt = nt.replace('@@HEADOPEN@@\n', ho).replace('@@HEADER@@\n', header('Notes.dc.html', False)).replace('@@FOOT@@', FOOT_MAIN).replace('@@MONO@@', MONO).replace('@@DISP@@', DISP).replace('@@HL@@', HL)
assert '@@' not in nt
open(P + 'Notes.dc.html', 'w').write(nt)
c = json.load(open(P + 'canvas.json'))
lay = [('Main.dc.html','Home',4200,True),('Chords.dc.html','Chords and scales',10300,True),('Drums.dc.html','Drum patterns',2500,True),('Arrange.dc.html','Arrangement',6800,True),('Record.dc.html','Sampling and vocals',2900,False),('Mix.dc.html','Mix, plugins and gear',5200,True),('Notes.dc.html','My notes',3300,True)]
lay.insert(5, ('Synth.dc.html','Synths',7000,True))
lay.append(('Library.dc.html','Browser and samples',4300,True))
old = c['boards']; c['boards'] = {}
right = max([v['x'] + v['w'] for v in old.values()] + [0])
for (f, tt, h, ia) in lay:
    if f in old:
        e = dict(old[f]); e['h'] = h; e['title'] = tt
    else:
        e = {"x": right + 80, "y": 0, "w": 1440, "h": h, "title": tt, "expand": "fill"}; right = e['x'] + 1440
    if ia: e["is_interactive"] = True
    c['boards'][f] = e
c['order'] = [x[0] for x in lay if x[0] not in ('Synth.dc.html','Library.dc.html')] + ['Synth.dc.html','Library.dc.html']
json.dump(c, open(P + 'canvas.json', 'w'), separators=(',', ':'), ensure_ascii=False)
print(json.dumps(c)[:200])

HEIGHTS = {'Main.dc.html': 4200, 'Chords.dc.html': 10500, 'Drums.dc.html': 4900, 'Arrange.dc.html': 6400, 'Record.dc.html': 4700, 'Synth.dc.html': 5750, 'Mix.dc.html': 4900, 'Library.dc.html': 4700, 'Notes.dc.html': 3300}
c = json.load(open(P + 'canvas.json'))
for f, h in HEIGHTS.items():
    s = open(P + f).read()
    s2, n = re.subn(r'("\$preview":\{"width":1440,"height":)\d+', r'\g<1>%d' % h, s)
    assert n == 1, (f, n)
    open(P + f, 'w').write(s2)
    c['boards'][f]['h'] = h
json.dump(c, open(P + 'canvas.json', 'w'), separators=(',', ':'), ensure_ascii=False)
