@@HEADOPEN@@
@@HEADER@@
<div id="top" style="max-width: 1200px; margin: 0 auto; padding: 48px 24px 96px; display: flex; flex-wrap: wrap; gap: 48px; align-items: flex-start">

<nav aria-label="Notes" style="flex: 1 1 230px; min-width: 0; display: flex; flex-direction: column; gap: 20px">
<sc-for list="{{ groups }}" as="g" hint-placeholder-count="3">
<div style="display: flex; flex-direction: column; gap: 2px">
<div style="align-self: flex-start; background: {{ g.color }}; color: #1A1A1A; padding: 4px 10px; border-radius: 3px; @@MONO@@; font-size: 12px; font-weight: 700; letter-spacing: 0.06em; margin-bottom: 6px">{{ g.title }}</div>
<sc-for list="{{ g.items }}" as="it" hint-placeholder-count="5">
<button type="button" class="lb-press" aria-pressed="{{ it.on }}" onClick="{{ it.pick }}" style="text-align: left; min-height: 44px; padding: 8px 12px; border-radius: 4px; border: 0; background: {{ it.bg }}; color: {{ it.fg }}; font-size: 15px; font-weight: {{ it.fw }}">{{ it.title }}</button>
</sc-for>
</div>
</sc-for>
</nav>

<main id="lb-note" style="flex: 999 1 560px; min-width: 0; scroll-margin-top: 150px; display: flex; flex-direction: column; gap: 36px">

<div style="display: flex; flex-direction: column; gap: 16px">
<div style="@@MONO@@; font-size: 12px; letter-spacing: 0.14em; color: #B0B0B0">MY NOTES · {{ note.src }} · {{ note.pos }}</div>
<h1 style="margin: 0; @@DISP@@; font-weight: 600; font-size: clamp(36px, 5vw, 60px); line-height: 1.06; letter-spacing: -0.03em">{{ note.title }}</h1>
<p style="margin: 0; max-width: 62ch; font-size: 18px; color: #B0B0B0; text-wrap: pretty">{{ note.intro }}</p>
<p style="margin: 0; font-size: 16px"><span style="@@HL@@">{{ note.tip }}</span></p>
<sc-if value="{{ note.hasVideo }}" hint-placeholder-val="{{ false }}">
<a href="{{ note.videoUrl }}" style="font-weight: 600; font-size: 15px; padding: 8px 0; align-self: flex-start">{{ note.videoLabel }}</a>
</sc-if>
</div>

<sc-if value="{{ note.synth }}" hint-placeholder-val="{{ false }}">
<section aria-label="Signal path" style="background: #262626; border: 1px solid #3D3D3D; border-radius: 6px; padding: 20px; display: flex; flex-direction: column; gap: 14px">
<div style="@@MONO@@; font-size: 12px; letter-spacing: 0.14em; color: #B0B0B0">SIGNAL PATH</div>
<div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(min(190px, 100%), 1fr)); gap: 4px">
<div style="padding: 14px; border-radius: 3px; background: #FFB32C; color: #1A1A1A; display: flex; flex-direction: column; gap: 4px"><span style="@@MONO@@; font-size: 12px; font-weight: 700">1 · MAKES SOUND</span><span style="@@DISP@@; font-weight: 600; font-size: 20px">Oscillator</span></div>
<div style="padding: 14px; border-radius: 3px; background: #7EE0B0; color: #1A1A1A; display: flex; flex-direction: column; gap: 4px"><span style="@@MONO@@; font-size: 12px; font-weight: 700">2 · SHAPES TONE</span><span style="@@DISP@@; font-weight: 600; font-size: 20px">Filter</span></div>
<div style="padding: 14px; border-radius: 3px; background: #7CC4F5; color: #1A1A1A; display: flex; flex-direction: column; gap: 4px"><span style="@@MONO@@; font-size: 12px; font-weight: 700">3 · SHAPES TIME</span><span style="@@DISP@@; font-weight: 600; font-size: 20px">Envelope</span></div>
<div style="padding: 14px; border-radius: 3px; border: 1px dashed #B79CF5; color: #EDEDED; display: flex; flex-direction: column; gap: 4px"><span style="@@MONO@@; font-size: 12px; font-weight: 700; color: #B79CF5">MOVES ANY KNOB</span><span style="@@DISP@@; font-weight: 600; font-size: 20px">LFO</span></div>
</div>
</section>
<section aria-label="Envelope" style="background: #262626; border: 1px solid #3D3D3D; border-radius: 6px; padding: 20px; display: flex; flex-wrap: wrap; gap: 32px; align-items: center">
<div style="flex: 1 1 340px; min-width: 0; display: flex; flex-direction: column; gap: 10px">
<div style="@@MONO@@; font-size: 12px; letter-spacing: 0.14em; color: #B0B0B0">ENVELOPE · ADSR</div>
<svg role="img" aria-label="ADSR envelope: volume rises during attack, falls during decay, holds at the sustain level, then fades during release" viewBox="0 0 400 190" style="width: 100%; height: auto">
<path d="M10 160 L90 20 L160 80 L290 80 L390 160" fill="none" stroke="#FFB32C" stroke-width="4" stroke-linejoin="round" stroke-linecap="round"/>
<path d="M10 160 H390" stroke="#3D3D3D" stroke-width="2"/>
<path d="M90 20 V160 M160 80 V160 M290 80 V160" stroke="#777777" stroke-width="1.5" stroke-dasharray="4 5"/>
<text x="50" y="182" text-anchor="middle" fill="#EDEDED" font-family="JetBrains Mono, monospace" font-size="15" font-weight="700">A</text>
<text x="125" y="182" text-anchor="middle" fill="#EDEDED" font-family="JetBrains Mono, monospace" font-size="15" font-weight="700">D</text>
<text x="225" y="182" text-anchor="middle" fill="#EDEDED" font-family="JetBrains Mono, monospace" font-size="15" font-weight="700">S</text>
<text x="340" y="182" text-anchor="middle" fill="#EDEDED" font-family="JetBrains Mono, monospace" font-size="15" font-weight="700">R</text>
<text x="225" y="68" text-anchor="middle" fill="#B0B0B0" font-family="JetBrains Mono, monospace" font-size="12">key held</text>
</svg>
</div>
<dl style="flex: 1 1 320px; min-width: 0; margin: 0; display: flex; flex-direction: column; gap: 12px">
<div><dt style="font-weight: 600">Attack</dt><dd style="margin: 0; color: #B0B0B0; font-size: 15px">Time from silence to peak after you press a key.</dd></div>
<div><dt style="font-weight: 600">Decay</dt><dd style="margin: 0; color: #B0B0B0; font-size: 15px">Time to drop from the peak to the sustain level.</dd></div>
<div><dt style="font-weight: 600">Sustain</dt><dd style="margin: 0; color: #B0B0B0; font-size: 15px">The level it holds while the key stays down.</dd></div>
<div><dt style="font-weight: 600">Release</dt><dd style="margin: 0; color: #B0B0B0; font-size: 15px">Time to fade to silence after you let go.</dd></div>
</dl>
</section>
</sc-if>

<sc-for list="{{ note.secs }}" as="sec" hint-placeholder-count="3">
<section style="display: flex; flex-direction: column; gap: 12px">
<h2 style="margin: 0; font-size: 22px; font-weight: 600">{{ sec.h }}</h2>
<ol style="margin: 0; padding: 0; list-style: none; background: #262626; border: 1px solid #3D3D3D; border-radius: 6px; overflow: hidden">
<sc-for list="{{ sec.items }}" as="li" hint-placeholder-count="4">
<li style="display: flex; gap: 14px; padding: 12px 16px; border-bottom: 1px solid #3D3D3D"><span style="flex: none; min-width: 2ch; @@MONO@@; color: #FFB32C; font-weight: 700">{{ li.n }}</span><span><strong>{{ li.b }}</strong> <span style="color: {{ li.c }}">{{ li.t }}</span></span></li>
</sc-for>
</ol>
</section>
</sc-for>

<sc-if value="{{ note.hasKeys }}" hint-placeholder-val="{{ false }}">
<section style="display: flex; flex-direction: column; gap: 12px">
<h2 style="margin: 0; font-size: 22px; font-weight: 600">Keys used in this note</h2>
<div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(min(250px, 100%), 1fr)); gap: 4px">
<sc-for list="{{ note.keys }}" as="k" hint-placeholder-count="4">
<div style="display: flex; align-items: center; justify-content: space-between; gap: 12px; padding: 12px 14px; background: #262626; border: 1px solid #3D3D3D; border-radius: 4px"><span style="font-size: 14px">{{ k.label }}</span><kbd style="@@MONO@@; font-size: 13px; font-weight: 700; color: #FFB32C">{{ k.key }}</kbd></div>
</sc-for>
</div>
</section>
</sc-if>

<div style="border-top: 1px solid #3D3D3D; padding-top: 20px; display: flex; flex-wrap: wrap; justify-content: space-between; gap: 12px">
<button type="button" class="lb-press" onClick="{{ prev }}" style="min-height: 46px; padding: 8px 16px; border-radius: 4px; border: 1px solid #777777; background: transparent; color: #EDEDED; font-size: 14px; font-weight: 600; text-align: left">&#8249; {{ prevTitle }}</button>
<button type="button" class="lb-press" onClick="{{ next }}" style="min-height: 46px; padding: 8px 16px; border-radius: 4px; border: 0; background: #FFB32C; color: #1A1A1A; font-size: 14px; font-weight: 600; text-align: right">{{ nextTitle }} &#8250;</button>
</div>
</main>
</div>
@@FOOT@@</div>
</x-dc>
<script type="text/x-dc" data-dc-script data-props='{"$preview":{"width":1440,"height":3300}}'>
class Component extends DCLogic {
state = { n: 0 };
notes() {
var P1 = "MUSIC PRODUCTION 1", P2 = "MUSIC PRODUCTION 2", P3 = "MUSIC PRODUCTION 3";
return [
{ g: 0, title: "Make your first beat", src: P1,
intro: "Build a beat from MIDI patterns and audio loops, then customise the sounds. Session View is for getting ideas in and playing with loops. Arrangement View is for laying them out in time.",
tip: "MIDI is a digital language that tells an instrument what to play. It makes no sound until you give it an instrument.",
secs: [
["Set up", [["Start simple.", "Two MIDI tracks and two audio tracks are enough."], ["Load a Drum Rack.", "It is a device for building and playing drum kits, with each sound on its own MIDI note."], ["Pick a kit.", "Drag a ready-made kit such as the 808 Core Kit onto the first MIDI track, or start from an empty rack and fill it yourself."]]],
["Draw the pattern", [["Make a clip.", "Highlight the first 4 bars, right-click and choose Insert Empty MIDI Clip."], ["Draw mode.", "Press B, and turn on preview so you hear each note as you place it."], ["Kick.", "Four on the floor: the bass drum hits the strong beat of every bar. Add an extra hit here and there for variation."], ["Snare.", "On the off-beats, which are beats 2 and 4."], ["Hi-hats.", "On every 8th note. Set the grid to 1/16 so you can add variations."], ["Open hat.", "Swap the last closed hat of the phrase for an open one."]]],
["Customise and loop", [["Swap a sound.", "Search the browser for Snare, try a few, and drop the one you like onto its cell."], ["Loop it.", "Drag the loop brace over the clip and press Cmd L."], ["Layer audio.", "Add a loop from Packs or Splice on an audio track over the MIDI drums."], ["Chop it.", "Select the beats you do not want and press 0."]]]
],
keys: [["Switch Session / Arrangement", "Tab"], ["Draw mode", "B"], ["Loop the selection", "Cmd L"], ["Deactivate selection", "0"]] },

{ g: 0, title: "House chords on the 1/16 grid", src: P1,
intro: "Chords are played on a MIDI track with an instrument that can play several notes at once. The house sound comes from four-note chords played rhythmically across the 1/16 columns.",
tip: "Doubling the root an octave higher gives the chord more weight, warmth and presence.",
secs: [
["Write the chords", [["Pick a scale.", "Stick to a simple major or minor scale, such as C major or A minor, so every white key fits."], ["Build triads.", "Stack notes in thirds. In C major: C major (C E G), A minor (A C E), F major (F A C), G major (G B D)."], ["Add rhythm.", "Do not hold one long chord. Chop or stagger the chords on the 1/16 grid so they bounce with the open and closed hats."], ["Quantize.", "Select all the notes with Cmd A and lock them to the 1/16 grid with Cmd Shift U."]]],
["The four-note house stack", [["Low root.", "The root note at the bottom gives the chord its foundation."], ["Middle.", "The 3rd and 5th sit above it. In C major that is E and G."], ["High root.", "The same root again an octave up. Root, 3rd, 5th, high root."]]],
["Recording them in", [["New MIDI track.", "Cmd Shift T, then pick an instrument for chords."], ["Quantization", "aligns MIDI or audio to the grid to correct the timing."], ["Loop recording", "can record over itself. Press Cmd Z to get back to the take you wanted."], ["Macros", "are shortcut knobs on Live's instruments for changing the sound quickly."]]]
],
keys: [["New MIDI track", "Cmd Shift T"], ["Select all notes", "Cmd A"], ["Quantize", "Cmd Shift U"], ["Undo", "Cmd Z"]] },

{ g: 0, title: "Bassline", src: P1,
intro: "Go to the browser, look for Bass and drop one you like onto a new MIDI track. Play it with a controller or draw the notes in.",
tip: "When in doubt, play the bottom note of whatever chord you are using and it will work.",
secs: [
["Write it", [["Follow the chords.", "With F major 7 and C major 7 as the two chords, the bass plays F and C."], ["Rhythm first.", "Play the notes rhythmically and see what happens."], ["Fix the timing.", "If the playing is a little late, quantize it."], ["Use a generator.", "Live's generators give you rhythmic patterns on one note. Find a rhythm you like, then change the note to match the chord."]]],
["Velocity", [["Higher velocity", "hits the note harder."], ["Lower velocity", "hits it softer."], ["Accents.", "Make the downbeats strong and the rest a little softer."]]]
] },

{ g: 0, title: "Sampling with Simpler", src: P1,
intro: "Once the bassline is down, add layers by sampling audio and building an instrumental melody. There are many ways to sample; Simpler is the quick one.",
tip: "Repetition legitimizes. Repeat a creative decision and it sounds intentional.",
secs: [
["Get a sample in", [["New MIDI track.", "Put Simpler on it."], ["Find audio.", "Splice is a good source. Search for the kind of sound you want, such as strings."], ["Drag it onto Simpler.", "Then draw a pattern, play a MIDI keyboard, or press M and use the computer keyboard."]]],
["The three modes", [["Classic.", "Maps the sample across the pitches, so you can play chords."], ["1-Shot.", "Plays monophonically, one note at a time."], ["Slice.", "Chops the sample. By default it cuts at transients, the spiky parts of the waveform. Switch it to cut by beat."]]],
["Instrumental melody", [["What it is.", "A melody played by an instrument and not sung. It can use wide ranges, fast passages and big leaps that a voice could not."], ["Where it goes.", "As the main lead, an intro hook, a solo or a counter-melody alongside the vocal."], ["Stay in key.", "Enable scale mode so every note you draw is in the scale."]]]
],
keys: [["Computer keyboard as MIDI", "M"]] },

{ g: 0, title: "Arranging loops into a track", src: P1,
intro: "A loop with enough layers already contains a whole song. Arranging is deciding which layers play where, and leaving room for a top line.",
tip: "Strip things down in some places and add energy in others, always leaving room for the vocal.",
secs: [
["Before you start", [["Consolidate.", "Highlight the audio chops and press Cmd J so they become one clip that is easy to duplicate."]]],
["Basic pop structure", [["Intro", ""], ["Verse 1", ""], ["Chorus", ""], ["Verse 2", ""], ["Chorus 2", "Often twice as long as the first."], ["Breakdown / bridge", ""], ["Last chorus", ""], ["Outro", ""]]],
["Lay it out", [["Intro.", "Start with only the instrumental melody. Move everything else to start at bar five."], ["Name sections.", "Right-click and add locators: Intro, Verse, Chorus."], ["Hold back.", "Duplicate the tracks and choose which layers come in. Try chords and percussion first, with the MIDI drums deactivated."], ["Deactivate.", "Select a clip or some bars and press 0."], ["Transitions.", "Add a fill or take one away. Deactivate the last bar except the chords."], ["Repeat.", "Duplicate Verse 1 and Chorus 1 to make Verse 2 and Chorus 2."], ["Breakdown.", "Strip it down to just the chords and build out from there. It is a good place to play the chords differently."]]]
],
keys: [["Consolidate", "Cmd J"], ["Deactivate selection", "0"]] },

{ g: 0, title: "Vocals with effects", src: P1,
intro: "With a song structure in place, it is much easier to record vocals on top. You need an audio interface and a microphone connected to the computer.",
tip: "Put Auto Shift first in the chain and set it to the key you are playing in.",
secs: [
["Set up", [["Check", "that your inputs and outputs are set correctly."], ["Audio track.", "Insert one with Cmd T and rename it Vocals."], ["Monitor.", "Press the record-arm button, and set monitoring to Auto to hear your input."], ["Latency.", "If there is a delay, choose Options, then Reduce Latency When Monitoring."], ["Reverb.", "Many vocalists like a little reverb while they sing. Boost the decay to make it more spacious."]]],
["Record", [["Top line.", "Start at the top of Verse 1 and sing a line."], ["Harmony.", "Duplicate the whole track and record a harmony on the copy."], ["Chorus idea.", "Record one more vocal idea for the chorus and put creative effects on it."]]],
["Tune and shape", [["Auto Shift", "does pitch correction. Put it at the beginning of the signal chain."], ["Make it tighter", "by adjusting how responsive the correction is."], ["Formant shifting", "changes the character of your voice."]]]
],
keys: [["New audio track", "Cmd T"]] },

{ g: 0, title: "Mixing and automation", src: P1,
intro: "Mixing brings depth, brightness and clarity to the track. The aim is for the sounds to work well together. It is also a place to be creative.",
tip: "Do not think about what can be boosted. Think about what can be brought down to give other instruments clarity.",
secs: [
["1. Balance the volume", [["Start with the faders.", "This step is also called gain staging."], ["Take a busy section", "and work on the instrumental first."], ["Turn down", "the tops and the chords. You will hear the bottom end much more."]]],
["2. Shape with EQ", [["An EQ", "sculpts the sound by boosting or reducing frequencies."], ["High shelf.", "Boost the highs to bring out the shimmer in a voice."], ["High-pass filter.", "Carve out the lower frequencies you do not need."], ["Copy it.", "Hold Option and drag the device onto the other vocal tracks so they all get the same treatment."]]],
["3. Control with compression", [["What it does.", "Controls the dynamic range, so quiet and loud parts sit closer together."], ["Where to use it.", "On anything with a large dynamic range, such as recorded vocals or drums."], ["How.", "Bring the threshold down and the output up."]]],
["4. Add delay and reverb", [["Ping pong", "sends the repeats across the stereo field."], ["Dry / wet", "sets how much of the effect you hear. Fully dry is no effect."], ["Reverb", "makes it more spacious."]]],
["5. Automate", [["Automation", "is a change in an effect over time that you set up in advance."], ["Filter sweep.", "Select the drums, group them with Cmd G, and put Auto Filter on the group. It starts as a low-pass filter."], ["Automation view.", "Press A. Choose the device and then the parameter from the two drop-downs."], ["Draw it.", "Set a start point and an end point. This builds energy before a drop or chorus."], ["Fade out.", "On the main track, automate track volume from a start point down to an end point."]]]
],
keys: [["Group tracks", "Cmd G"], ["Automation view", "A"], ["Copy a device", "Option + drag"]] },

{ g: 0, title: "Saving, exporting, playing live", src: P1,
intro: "Finish by saving the project so it can travel, and exporting the audio.",
tip: "Collect All and Save is a life saver. It copies every audio file you used into the project folder.",
secs: [
["Save", [["Collect All and Save", "stores every imported audio file locally in the project folder."], ["Why it matters.", "Send the folder to a collaborator and they get all the files the set needs."]]],
["Export", [["Export audio", "with Cmd Shift R."], ["Stems", "are the individual tracks of a song. Mixers and collaborators ask for them."], ["Export stems.", "Select the tracks, press Cmd Shift R and choose Selected Tracks Only."]]],
["Play live", [["Session View", "is what sets Live apart for performing."]]]
],
keys: [["Export", "Cmd Shift R"]], video: ["Watch the playing-live video from your notes", "https://youtu.be/rLxm4n2rL7I"] },

{ g: 1, title: "Synth basics", src: P2, synth: true,
intro: "A synthesizer is a collection of modules used to create sounds. Some synths lay the modules out in a row. Modular synths let you pick modules and connect them any way you like.",
tip: "Learn what each module does and you can get the sound you want from any synth.",
secs: [
["The words, with your metaphors", [["Amplitude.", "The height of the waveform, heard as loudness. Think of altitude: the harder the collision, the taller the mountain."], ["Frequency.", "How many times the waveform repeats each second, in Hertz. 20 Hz is a very low pitch, 16,000 Hz a very high one. Think of a car engine: more revs, higher note."], ["Oscillator.", "The part that creates sound. Think of a throat. Each waveform is a voice: sine, square, sawtooth, triangle. Several oscillators are several singers."], ["Filter.", "Lets some frequencies through and turns others down. Think of a kitchen strainer. A low-pass tames a bright oscillator."], ["Timbre / tone.", "What makes two sounds different at the same pitch and loudness: sharp, round, reedy, brassy, bright. Think of flavour: all apples, but Gala is not Honeycrisp."], ["Envelope.", "Wraps around a sound and shapes it from the moment it begins until it ends. The amp envelope shapes volume over time."]]],
["LFO: point the pendulum at a knob", [["What it is.", "A low frequency oscillator, usually too slow to hear. You use its swing to control something else."], ["LFO to volume", "gives tremolo."], ["LFO to pitch", "gives vibrato."], ["LFO to filter cutoff", "gives a wobble bass."]]],
["Modulation and key tracking", [["Modulation", "means change. In music theory it is a key change mid-song. In a synth it is any parameter changing over time."], ["Key tracking", "links the keyboard to a parameter. Without pitch key tracking, every key would play the same note."], ["Filter key tracking", "opens the filter as you play higher, so high notes do not sound muffled."]]]
],
video: ["Watch the synthesizer video from your notes", "https://youtu.be/c3udLCvoCC0"] },

{ g: 1, title: "Audio effects by job", src: P3,
intro: "Audio effects change the sound itself, after the instrument or sample. They are grouped here by what they are for. A star marks the ones to use first.",
tip: "For a first build you need about seven: EQ Eight, Compressor (sidechain), Drum Buss, Saturator, Reverb, Delay and Utility.",
secs: [
["Shaping tone", [["★ EQ Eight.", "Boosts or cuts frequencies. You will use it constantly, including to isolate parts of a reference."], ["EQ Three.", "A simple 3-band EQ, like a DJ mixer."], ["Channel EQ.", "A simpler EQ with a few knobs."], ["★ Auto Filter.", "A filter that opens and closes over time. Great for builds into a drop."], ["Spectrum.", "Shows the frequencies. It is for your eyes and does not change the sound."]]],
["Volume and punch", [["★ Compressor.", "Evens out volume. Its sidechain input makes the bass duck when the kick hits."], ["Glue Compressor.", "A gentler compressor for blending, often on drums or the full mix."], ["Multiband Dynamics.", "Compresses frequency ranges separately. Advanced."], ["★ Limiter.", "Stops the sound getting too loud. It goes last on the main channel."], ["Gate.", "Cuts the sound below a level, to clean up noise or tighten a sound."], ["★ Drum Buss.", "Punch, weight and crunch for drums in one device."]]],
["Space and echo", [["★ Reverb.", "Makes a sound feel like it is in a room or hall."], ["★ Delay.", "Repeats the sound in time with the tempo."], ["Filter Delay.", "A delay with filters on each repeat."], ["Grain Delay.", "Breaks the sound into tiny pieces and shifts them. Creative and strange."], ["Align Delay.", "A very short delay for fixing timing between tracks."]]],
["Warmth and dirt", [["★ Saturator.", "Warmth and harmonics. Good on bass and chords."], ["Overdrive.", "Guitar-pedal distortion."], ["Dynamic Tube.", "Tube-amp saturation."], ["Erosion.", "Gritty, noisy digital texture."], ["Redux.", "Lowers the quality on purpose for lo-fi crunch."], ["Vinyl Distortion.", "Record crackle and wobble."], ["Shaper.", "Reshapes the waveform. A heavier distortion."]]],
["Movement and modulation", [["Chorus-Ensemble.", "Thickens a sound with slightly detuned copies. Good on chords."], ["Phaser-Flanger.", "A sweeping, swooshing motion."], ["Auto Pan-Tremolo.", "Moves a sound left to right or makes the volume wobble."], ["LFO / Envelope Follower.", "Change other controls automatically over time. Advanced."]]],
["Pitch and creative tools", [["Shifter.", "Moves pitch up or down, or shifts frequencies."], ["Auto Shift.", "Corrects or changes pitch to a scale."], ["Tuner.", "Shows what pitch a sound is. Useful for finding the notes in a sample."], ["Beat Repeat.", "Stutters a piece of audio. Useful for a stutter-chopped vocal drop."], ["Looper.", "Records and layers loops live."], ["Vocoder / Resonators / Corpus.", "Robotic voices or tuned, metallic tones."]]],
["Utility and routing", [["★ Utility.", "Changes gain, stereo width and panning, and can mono the bass."], ["Audio Effect Rack.", "A container that holds several effects together."], ["External Audio Effect.", "Routes sound to outside hardware."], ["CV devices.", "For modular synths. You can ignore them."]]]
] },

{ g: 2, title: "Phrasing and production order", src: P3,
intro: "Key is the musical home of a song. A scale is a collection of notes. Chords are notes played together. A melody is notes played in sequence.",
tip: "Make a small change every 8 bars. That is phrasing, and it keeps repetitive music interesting.",
secs: [
["Phrasing", [["A phrase", "is a musical idea that unfolds over a number of bars, often 8 or 16 in house music."], ["At the boundary,", "producers bring instruments in or take them out to develop the arrangement and control energy."], ["Typical changes:", "adding percussion, introducing a synth, or a short drum fill."], ["A build-up", "creates anticipation before the next big musical moment."]]],
["Production order", [["Drums.", "Kick, clap, hi-hats, percussion."], ["Bassline.", "Rhythm, notes, scales and groove."], ["Chords.", "Music theory, harmony, progressions."], ["Melody.", "Leads, plucks, musical hooks."], ["Arrangement.", "Breakdowns, build-ups, drops."], ["Mixing and mastering.", "Polish and finish."]]],
["Two definitions", [["Velocity", "controls how strongly a MIDI note triggers its instrument. On drums it affects loudness and sometimes tone."], ["Layering", "is building a part one sound at a time. It is a fundamental part of electronic music production."]]]
] },

{ g: 2, title: "Rebuilding a reference drop", src: P3,
intro: "Learn a track by rebuilding it. Put the reference on an audio track, pull its parts apart and match them one sound at a time.",
tip: "Program just the kick until it sits exactly on the original. Then add one sound at a time.",
secs: [
["Separate the parts", [["Stems.", "Right-click the clip and look for Separate Stems. It splits the audio into drums, bass, vocals and other. This needs Live 12.3 or newer."], ["Or use EQ Eight.", "Low-cut at about 200 Hz to hear only hats, vocals and chords."], ["And", "low-pass at about 150 Hz to hear only the kick and bass."]]],
["The first drop", [["Loop it.", "Select the bars of the drop (41 to 45 in the reference) and press Cmd L."], ["Listen low.", "Solo the track and low-pass at about 150 Hz so you hear the kick and bass only."], ["Match the kick.", "Make a new track with a Drum Rack and program just the kick."], ["Layer up.", "Add the off-beat hat and the clap one at a time, checking each against the loop."]]],
["Also in this notebook", [["MPE", "(MIDI Polyphonic Expression) instruments let you bend pitch, slide and change pressure or timbre for each note of a chord separately."]]]
],
keys: [["Loop the selection", "Cmd L"]] }
];
}
go(i) {
this.setState({ n: i });
try {
var d = document.getElementById('lb-note');
if (!d) return;
var r = d.getBoundingClientRect();
if (r.top < 0 || r.top > window.innerHeight * 0.5) setTimeout(function () { d.scrollIntoView({ behavior: 'smooth', block: 'start' }); }, 40);
} catch (e) {}
}
renderVals() {
var self = this, s = this.state, N = this.notes();
var GT = [["MAKE A TRACK", "#FFB32C"], ["SOUND DESIGN", "#7CC4F5"], ["HOUSE", "#F598B4"]];
var groups = GT.map(function (g) { return { title: g[0], color: g[1], items: [] }; });
N.forEach(function (n, i) {
var on = i === s.n;
groups[n.g].items.push({ title: n.title, on: on, bg: on ? "#FFB32C" : "transparent", fg: on ? "#1A1A1A" : "#EDEDED", fw: on ? 600 : 400,
pick: function () { self.go(i); } });
});
var c = N[s.n];
var numbered = function (h) { return !/^(The words|Also|Two definitions|The three modes|Velocity|Shaping|Volume and|Space|Warmth|Movement|Pitch|Utility|LFO|Modulation|Phrasing|Save|Export|Play live|Tune)/.test(h); };
var note = { title: c.title, src: c.src, intro: c.intro, tip: c.tip, pos: (s.n + 1) + " OF " + N.length, synth: !!c.synth,
hasVideo: !!c.video, videoLabel: c.video ? c.video[0] : "", videoUrl: c.video ? c.video[1] : "#top",
hasKeys: !!(c.keys && c.keys.length),
keys: (c.keys || []).map(function (k) { return { label: k[0], key: k[1] }; }),
secs: c.secs.map(function (sec) {
var num = numbered(sec[0]);
return { h: sec[0], items: sec[1].map(function (it, i) { return { n: num ? String(i + 1) : "•", b: it[0], t: it[1], c: "#B0B0B0" }; }) };
}) };
var pi = (s.n + N.length - 1) % N.length, ni = (s.n + 1) % N.length;
return { groups: groups, note: note, prevTitle: N[pi].title, nextTitle: N[ni].title,
prev: function () { self.go(pi); }, next: function () { self.go(ni); } };
}
}
</script>
</body>
</html>
