@@HEADOPEN@@
@@HEADER@@
<main id="top" style="max-width: 1200px; margin: 0 auto; padding: 56px 24px 0">

<section id="browser" style="padding-bottom: 96px; display: flex; flex-direction: column; gap: 28px">
<div style="display: flex; flex-direction: column; gap: 12px">
<div style="align-self: flex-start; background: #7CC4F5; color: #1A1A1A; padding: 4px 10px; border-radius: 3px; @@MONO@@; font-size: 12px; font-weight: 700; letter-spacing: 0.06em">BROWSER</div>
<h2 style="margin: 0; @@DISP@@; font-weight: 600; font-size: clamp(28px, 3.6vw, 40px); line-height: 1.1; letter-spacing: -0.02em">A map of Live&#39;s browser</h2>
<p style="margin: 0; max-width: 62ch; color: #B0B0B0">The sidebar has three parts: Collections, Library and Places. Pick a label to see what is inside it and when to go there.</p>
</div>

<div style="display: flex; flex-direction: column; gap: 8px">
<div style="@@MONO@@; font-size: 12px; letter-spacing: 0.14em; color: #B0B0B0">I AM LOOKING FOR</div>
<div style="display: flex; flex-wrap: wrap; gap: 4px">
<sc-for list="{{ finds }}" as="f" hint-placeholder-count="10">
<button type="button" class="lb-press lb-opt" onClick="{{ f.pick }}" style="border-radius: 4px; border: 1px solid #777777; background: transparent; color: #EDEDED; font-weight: 600">{{ f.label }}</button>
</sc-for>
</div>
</div>
<div style="display: flex; flex-wrap: wrap; gap: 8px; align-items: flex-start">
<nav aria-label="Browser labels" style="flex: 1 1 250px; min-width: 0; background: #262626; border: 1px solid #3D3D3D; border-radius: 6px; padding: 12px; display: flex; flex-direction: column; gap: 14px">
<sc-for list="{{ groups }}" as="g" hint-placeholder-count="3">
<div style="display: flex; flex-direction: column; gap: 2px">
<div style="@@MONO@@; font-size: 12px; letter-spacing: 0.14em; color: #B0B0B0; padding: 4px 10px">{{ g.title }}</div>
<sc-for list="{{ g.items }}" as="it" hint-placeholder-count="6">
<button type="button" class="lb-press" aria-pressed="{{ it.on }}" onClick="{{ it.pick }}" style="text-align: left; min-height: 44px; padding: 6px 10px; border-radius: 4px; border: 0; background: {{ it.bg }}; color: {{ it.fg }}; font-size: 15px; font-weight: {{ it.fw }}; display: flex; align-items: center; gap: 10px"><span aria-hidden="true" style="flex: none; width: 10px; height: 10px; border-radius: 2px; background: {{ it.dot }}"></span><span>{{ it.name }}</span></button>
</sc-for>
</div>
</sc-for>
</nav>
<div id="lb-detail" class="lb-stick" style="flex: 999 1 520px; min-width: 0; top: {{ stickTop }}; align-self: flex-start; background: #262626; border: 1px solid #3D3D3D; border-radius: 6px; overflow: hidden; display: flex; flex-direction: column">
<div style="padding: 8px 12px; background: {{ cur.color }}; color: #1A1A1A; display: flex; align-items: center; gap: 8px; font-size: 13px; font-weight: 700"><span aria-hidden="true" style="width: 10px; height: 10px; border-radius: 2px; background: #1A1A1A"></span><span>{{ cur.name }}</span><span style="margin-left: auto; @@MONO@@; font-size: 11px; font-weight: 500">{{ cur.group }}</span></div>
<div style="padding: 22px; display: flex; flex-direction: column; gap: 18px">
<h3 style="margin: 0; @@DISP@@; font-weight: 600; font-size: 34px; letter-spacing: -0.02em; line-height: 1.1">{{ cur.name }}</h3>
<div style="display: flex; flex-direction: column; gap: 4px"><div style="@@MONO@@; font-size: 12px; letter-spacing: 0.14em; color: #B0B0B0">WHAT IS IN IT</div><div style="font-size: 17px">{{ cur.what }}</div></div>
<div style="display: flex; flex-direction: column; gap: 4px"><div style="@@MONO@@; font-size: 12px; letter-spacing: 0.14em; color: #B0B0B0">GO HERE WHEN</div><div style="font-size: 17px">{{ cur.when }}</div></div>
<div style="display: flex; flex-direction: column; gap: 4px"><div style="@@MONO@@; font-size: 12px; letter-spacing: 0.14em; color: #B0B0B0">TIP</div><div style="font-size: 16px"><span style="@@HL@@">{{ cur.tip }}</span></div></div>
<sc-if value="{{ cur.hasEx }}" hint-placeholder-val="{{ true }}">
<div style="display: flex; flex-direction: column; gap: 8px"><div style="@@MONO@@; font-size: 12px; letter-spacing: 0.14em; color: #B0B0B0">{{ cur.exTitle }}</div>
<div style="display: flex; flex-wrap: wrap; gap: 4px">
<sc-for list="{{ cur.ex }}" as="x" hint-placeholder-count="6">
<span style="padding: 8px 12px; border-radius: 3px; background: #323232; font-size: 14px">{{ x.t }}</span>
</sc-for>
</div></div>
</sc-if>
</div>
</div>
</div>

<h3 style="margin: 0; font-size: 20px; font-weight: 600">Getting around faster</h3>
<div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(min(340px, 100%), 1fr)); gap: 8px">
<article style="background: #262626; border: 1px solid #3D3D3D; border-radius: 6px; padding: 20px; display: flex; flex-direction: column; gap: 10px">
<div style="@@MONO@@; font-size: 12px; letter-spacing: 0.1em; color: #7CC4F5">ADDED</div>
<h3 style="margin: 0; font-size: 18px; font-weight: 600">Search first, then filter</h3>
<p style="margin: 0; font-size: 15px; color: #B0B0B0">Type in the search bar, then narrow the results with the filter chips above the list. The All label searches everything with every filter available.</p>
</article>
<article style="background: #262626; border: 1px solid #3D3D3D; border-radius: 6px; padding: 20px; display: flex; flex-direction: column; gap: 10px">
<div style="@@MONO@@; font-size: 12px; letter-spacing: 0.1em; color: #7CC4F5">ADDED</div>
<h3 style="margin: 0; font-size: 18px; font-weight: 600">Colour-tag what you reuse</h3>
<p style="margin: 0; font-size: 15px; color: #B0B0B0">Right-click any item and assign it a Collections colour. Your go-to kick, reverb and bass then sit one click away under Collections.</p>
</article>
<article style="background: #262626; border: 1px solid #3D3D3D; border-radius: 6px; padding: 20px; display: flex; flex-direction: column; gap: 10px">
<div style="@@MONO@@; font-size: 12px; letter-spacing: 0.1em; color: #7CC4F5">ADDED</div>
<h3 style="margin: 0; font-size: 18px; font-weight: 600">Save a filtered view</h3>
<p style="margin: 0; font-size: 15px; color: #B0B0B0">After searching and filtering, press the + at the top of the results to keep that view as your own label in the sidebar.</p>
</article>
<article style="background: #262626; border: 1px solid #3D3D3D; border-radius: 6px; padding: 20px; display: flex; flex-direction: column; gap: 10px">
<div style="@@MONO@@; font-size: 12px; letter-spacing: 0.1em; color: #FFB32C">YOUR NOTES</div>
<h3 style="margin: 0; font-size: 18px; font-weight: 600">Swap a sound without leaving the rack</h3>
<p style="margin: 0; font-size: 15px; color: #B0B0B0">Search the browser for Snare, try a few, then drag the one you like onto the drum pad to replace it.</p>
</article>
<article style="background: #262626; border: 1px solid #3D3D3D; border-radius: 6px; padding: 20px; display: flex; flex-direction: column; gap: 10px">
<div style="@@MONO@@; font-size: 12px; letter-spacing: 0.1em; color: #7CC4F5">ADDED</div>
<h3 style="margin: 0; font-size: 18px; font-weight: 600">Add your own folders</h3>
<p style="margin: 0; font-size: 15px; color: #B0B0B0">Drag a folder from Finder into Places, or use Add Folder. Do this for your sample folder and your reference tracks.</p>
</article>
<article style="background: #262626; border: 1px solid #3D3D3D; border-radius: 6px; padding: 20px; display: flex; flex-direction: column; gap: 10px">
<div style="@@MONO@@; font-size: 12px; letter-spacing: 0.1em; color: #FFB32C">YOUR NOTES</div>
<h3 style="margin: 0; font-size: 18px; font-weight: 600">Two places to start for audio</h3>
<p style="margin: 0; font-size: 15px; color: #B0B0B0">Your notes point to Packs and Splice as the first places to look for loops and sounds.</p>
</article>
</div>
<div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(min(270px, 100%), 1fr)); gap: 4px">
<div style="display: flex; align-items: center; justify-content: space-between; gap: 12px; padding: 12px 14px; background: #262626; border: 1px solid #3D3D3D; border-radius: 4px"><span style="font-size: 14px">Search the browser</span><kbd style="@@MONO@@; font-size: 13px; font-weight: 700; color: #FFB32C">Cmd F</kbd></div>
<div style="display: flex; align-items: center; justify-content: space-between; gap: 12px; padding: 12px 14px; background: #262626; border: 1px solid #3D3D3D; border-radius: 4px"><span style="font-size: 14px">Show or hide the browser</span><kbd style="@@MONO@@; font-size: 13px; font-weight: 700; color: #FFB32C">Cmd Opt B</kbd></div>
<div style="display: flex; align-items: center; justify-content: space-between; gap: 12px; padding: 12px 14px; background: #262626; border: 1px solid #3D3D3D; border-radius: 4px"><span style="font-size: 14px">Hot-swap the selected device</span><kbd style="@@MONO@@; font-size: 13px; font-weight: 700; color: #FFB32C">Q</kbd></div>
<div style="display: flex; align-items: center; justify-content: space-between; gap: 12px; padding: 12px 14px; background: #262626; border: 1px solid #3D3D3D; border-radius: 4px"><span style="font-size: 14px">Load the selected item</span><kbd style="@@MONO@@; font-size: 13px; font-weight: 700; color: #FFB32C">Enter</kbd></div>
</div>
<p style="margin: 0; font-size: 14px; color: #B0B0B0">Label names are from your screenshot of Live. The four shortcuts are from memory, so check them in your version.</p>
</section>

<section id="samples" style="padding-bottom: 96px; display: flex; flex-direction: column; gap: 28px">
<div style="display: flex; flex-direction: column; gap: 12px">
<div style="align-self: flex-start; background: #F2E55C; color: #1A1A1A; padding: 4px 10px; border-radius: 3px; @@MONO@@; font-size: 12px; font-weight: 700; letter-spacing: 0.06em">SAMPLES</div>
<h2 style="margin: 0; @@DISP@@; font-weight: 600; font-size: clamp(28px, 3.6vw, 40px); line-height: 1.1; letter-spacing: -0.02em">Where to find samples</h2>
<p style="margin: 0; max-width: 62ch; color: #B0B0B0">Every source in one place. Filter by how you pay, then open the site.</p>
</div>

<div style="display: flex; flex-wrap: wrap; gap: 4px">
<sc-for list="{{ kinds }}" as="k" hint-placeholder-count="5">
<button type="button" class="lb-press lb-opt" aria-pressed="{{ k.on }}" onClick="{{ k.pick }}" style="border-radius: 4px; border: 1px solid {{ k.bd }}; background: {{ k.bg }}; color: {{ k.fg }}; font-weight: 600">{{ k.label }}</button>
</sc-for>
</div>
<div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(min(340px, 100%), 1fr)); gap: 8px">
<sc-for list="{{ sources }}" as="s" hint-placeholder-count="9">
<a href="{{ s.url }}" class="lb-press" style="text-decoration: none; color: #EDEDED; background: #262626; border: 1px solid #3D3D3D; border-radius: 6px; overflow: hidden; display: flex; flex-direction: column">
<span style="display: flex; align-items: center; justify-content: space-between; gap: 8px; padding: 6px 12px; background: {{ s.color }}; color: #1A1A1A; @@MONO@@; font-size: 12px; font-weight: 700"><span>{{ s.kind }}</span><span style="font-weight: 500">{{ s.host }}</span></span>
<span style="display: flex; flex-direction: column; gap: 6px; padding: 14px 16px 18px"><span style="@@DISP@@; font-weight: 600; font-size: 22px; letter-spacing: -0.01em">{{ s.name }}</span><span style="font-size: 15px">{{ s.what }}</span><span style="font-size: 14px; color: #B0B0B0">{{ s.note }}</span></span>
</a>
</sc-for>
</div>
<div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(min(340px, 100%), 1fr)); gap: 8px">
<article style="background: #262626; border: 1px solid #3D3D3D; border-radius: 6px; padding: 20px; display: flex; flex-direction: column; gap: 10px">
<div style="@@MONO@@; font-size: 12px; letter-spacing: 0.1em; color: #7CC4F5">ADDED</div>
<h3 style="margin: 0; font-size: 18px; font-weight: 600">Royalty-free does not mean free</h3>
<p style="margin: 0; font-size: 15px; color: #B0B0B0">It means you pay once, or not at all, and owe nothing more when you release the track. You still cannot resell the sample files themselves.</p>
</article>
<article style="background: #262626; border: 1px solid #3D3D3D; border-radius: 6px; padding: 20px; display: flex; flex-direction: column; gap: 10px">
<div style="@@MONO@@; font-size: 12px; letter-spacing: 0.1em; color: #7CC4F5">ADDED</div>
<h3 style="margin: 0; font-size: 18px; font-weight: 600">Check the licence on community sites</h3>
<p style="margin: 0; font-size: 15px; color: #B0B0B0">On sites where anyone can upload, the licence varies by sound and depends on the uploader owning the rights. Read it before you release.</p>
</article>
<article style="background: #262626; border: 1px solid #3D3D3D; border-radius: 6px; padding: 20px; display: flex; flex-direction: column; gap: 10px">
<div style="@@MONO@@; font-size: 12px; letter-spacing: 0.1em; color: #7CC4F5">ADDED</div>
<h3 style="margin: 0; font-size: 18px; font-weight: 600">Keep a note of where each sample came from</h3>
<p style="margin: 0; font-size: 15px; color: #B0B0B0">Name your folders by source. If a distributor ever asks, you can show where a sound is from.</p>
</article>
</div>
</section>
@@BACKTOP@@</main>

@@FOOT@@</div>
</x-dc>
<script type="text/x-dc" data-dc-script data-props='{"$preview":{"width":1440,"height":4300}}'>
class Component extends DCLogic {
state = { n: 6, kind: 'All', hh: 132 };
measure() {
try {
var h = document.querySelector('header');
if (h && h.offsetHeight && h.offsetHeight !== this.state.hh) this.setState({ hh: h.offsetHeight });
} catch (e) {}
}
go(i) {
this.setState({ n: i });
try {
var d = document.getElementById('lb-detail');
if (!d) return;
var r = d.getBoundingClientRect();
if (r.top < 0 || r.top > window.innerHeight * 0.6) setTimeout(function () { d.scrollIntoView({ behavior: 'smooth', block: 'center' }); }, 40);
} catch (e) {}
}
componentDidMount() {
var self = this;
this.onResize = function () { self.measure(); };
window.addEventListener('resize', this.onResize);
this.measure();
setTimeout(this.onResize, 400);
}
componentWillUnmount() { window.removeEventListener('resize', this.onResize); }
labels() {
return [
[0, "Favorites", "Anything you have tagged with that Collections colour.", "You want the handful of sounds and devices you always use.", "Right-click any item in the browser and pick a colour to add it. There are seven colours to use.", "", []],
[1, "All", "Everything in your library at once.", "You do not know which category something is in, or you want every filter available.", "Use it with the search bar. Typing bass here shows bass presets and bass samples together.", "", []],
[1, "Sounds", "Instrument presets grouped by the kind of sound: bass, pad, keys, lead and so on.", "You know the sound you want but not which instrument makes it.", "Each one loads a whole instrument, ready to play.", "YOU WILL SEE GROUPS LIKE", ["Bass", "Pad", "Piano and keys", "Synth lead", "Strings"]],
[1, "Drums", "Drum kits as Drum Racks, and single drum hits.", "You are starting a beat or need one kick, clap or hat.", "Drag a kit onto a MIDI track for a full Drum Rack. Drag a single hit onto one pad to replace it.", "", []],
[1, "Instruments", "The instruments themselves, each with its presets inside.", "You already know which instrument you want.", "Unfold an instrument to browse its presets, or drag the instrument itself for a blank start.", "EXAMPLES", ["Drum Rack", "Simpler", "Operator", "Wavetable", "Drift"]],
[1, "Audio Effects", "Every device that changes sound after the instrument.", "You need an EQ, compressor, reverb, delay or anything from the effects list in your notes.", "The filter chips above the list narrow it by job.", "FILTERS IN YOUR SCREENSHOT", ["Delay", "Distortion", "Dynamics", "EQ", "Filter", "Mixing & Mastering", "Modulation"]],
[1, "MIDI Effects", "Devices that change the notes before they reach the instrument.", "You want arpeggios, one-finger chords, or to force notes into a scale.", "They go before the instrument in the chain, not after it.", "EXAMPLES", ["Arpeggiator", "Chord", "Scale", "Velocity", "Note Length"]],
[1, "Modulators", "Devices that move other controls automatically over time.", "You want a knob to wobble, swell or follow the volume of another sound.", "Your notes mark LFO and Envelope Follower as advanced. Come back to these later.", "EXAMPLES", ["LFO", "Envelope Follower", "Shaper"]],
[1, "Plug-Ins", "Instruments and effects from other companies that you have installed.", "You want a VST or Audio Unit you added, such as a free synth or reverb.", "If something is missing, turn on its format in Settings under Plug-Ins and rescan.", "", []],
[1, "Clips", "Ready-made MIDI and audio clips.", "You want a pattern or phrase to start from.", "A clip can bring its instrument and effects with it.", "", []],
[1, "Samples", "Every audio file: loops and one-shots.", "You want a loop to layer or a sound to drop into Simpler.", "Turn on the preview button at the bottom of the browser to hear a sample in time with your set.", "", []],
[1, "Grooves", "Timing and swing templates.", "A pattern feels stiff and needs swing, as with the garage and boom bap drum styles.", "Drag a groove onto a clip to apply it.", "", []],
[1, "Tunings", "Alternative tuning systems.", "You want to explore scales outside the usual twelve notes.", "You can ignore this for house and tech house.", "", []],
[1, "Templates", "Starting points for a new set.", "You want to open a project with your tracks and returns already laid out.", "Build the layout on the Mix page once, then save it as a template.", "", []],
[2, "Packs", "Sound packs from Ableton, both installed and available to download.", "You want more kits, instruments or loops made for Live.", "Packs you have not installed yet can be downloaded from here.", "", []],
[2, "Splice", "Your Splice library, inside Live.", "You want to search Splice without leaving the set.", "Your notes use Splice for strings to sample and for top loops.", "", []],
[2, "Cloud", "Sets synced through Ableton Cloud.", "You sketched an idea in Ableton Note on your phone and want it in Live.", "It is greyed out until you sign in and turn it on.", "", []],
[2, "Push", "Files on a Push that is running standalone.", "You own a Push 3 and want to move sets off it.", "Greyed out if no Push is connected.", "", []],
[2, "User Library", "Everything you have saved yourself: presets, racks, default settings.", "You saved a sound or an effect chain and want it back.", "Save your vocal chain as a rack here and reuse it in every project.", "", []],
[2, "Current Project", "The files that belong to the set you have open.", "You want a sample or recording you already used in this project.", "Collect All and Save copies everything the set uses into this folder.", "", []],
[2, "Your folders", "Any folder you have added, such as the beatport folder in your screenshot.", "You want your own samples or your reference tracks.", "Keep reference tracks in one folder so they are always one click away.", "", []],
[2, "Add Folder", "A button, not a location. It adds a folder from your drive to Places.", "You have downloaded samples and want them to show up in Live.", "Add the parent sample folder once. Everything inside it becomes searchable.", "", []]
];
}
sources() {
var SUB = "SUBSCRIPTION", BUY = "BUY PACKS", FREE = "FREE", CLR = "CLEARED SONGS";
return [
[SUB, "Splice", "splice.com", "https://splice.com/", "A very large royalty-free library paid for with monthly credits. It also shows up inside Live&#39;s browser.", "From your notes. One sample costs one credit."],
[SUB, "Loopcloud", "loopcloud.com", "https://www.loopcloud.com/", "Auditions samples in your project&#39;s key and tempo before you download.", "It can also scan and tag the sample folders already on your drive."],
[SUB, "LANDR Samples", "samples.landr.com", "https://samples.landr.com/", "A sample library from LANDR, with regular free packs.", "Free packs come and go, so check back."],
[SUB, "Output", "output.com", "https://output.com/", "Samples and loop instruments on an unlimited plan with no credits.", "A different model from Splice: you play loops inside a plugin."],
[BUY, "Ableton Packs", "ableton.com", "https://www.ableton.com/en/packs/", "Kits, instruments and loops built for Live. Some come with your edition.", "From your notes. Also reachable from Packs in the browser."],
[BUY, "Loopmasters", "loopmasters.com", "https://www.loopmasters.com/", "A long-running store of genre packs you buy once and keep.", "Strong on house, tech house and techno packs."],
[BUY, "ADSR Sounds", "adsrsounds.com", "https://www.adsrsounds.com/", "Packs and presets sold one at a time, with no monthly fee.", "Good when you only need one pack."],
[BUY, "Cymatics", "cymatics.fm", "https://cymatics.fm/", "Punchy drums and melodies, with a vault of free downloads.", "Leans towards hip hop, trap and EDM."],
[FREE, "SampleRadar", "musicradar.com", "https://www.musicradar.com/", "MusicRadar&#39;s archive of free sample packs across many small collections.", "Search the site for SampleRadar. Royalty-free."],
[FREE, "BandLab Sounds", "bandlab.com", "https://www.bandlab.com/sounds", "Free royalty-free loops and one-shots that work in any DAW.", "You need a free account to download."],
[FREE, "Freesound", "freesound.org", "https://freesound.org/", "A community database of recordings and found sounds.", "Licences vary by sound. Check each one."],
[FREE, "Looperman", "looperman.com", "https://www.looperman.com/", "User-uploaded loops and a large acapella section.", "Acapellas have their own rights. Read the terms."],
[FREE, "Sample Focus", "samplefocus.com", "https://samplefocus.com/", "Community samples that are well categorised and easy to search.", "A free alternative to the paid libraries."],
[FREE, "99Sounds", "99sounds.org", "https://99sounds.org/", "Free packs made by sound designers.", "Good for textures and effects."],
[FREE, "Bedroom Producers Blog", "bedroomproducersblog.com", "https://bedroomproducersblog.com/", "Does not host samples itself. It collects and tests free packs from elsewhere.", "Also the source of the free plugin picks on the Mix page."],
[FREE, "Komplete Start", "native-instruments.com", "https://www.native-instruments.com/", "A free bundle of instruments and sounds from Native Instruments.", "Search the site for Komplete Start."],
[CLR, "Tracklib", "tracklib.com", "https://www.tracklib.com/", "Sample real released songs, with the licence handled on the site.", "This is for sampling records, which a normal sample pack does not cover."]
];
}
renderVals() {
var self = this, s = this.state, L = this.labels();
var GT = ["COLLECTIONS", "LIBRARY", "PLACES"], GC = ["#F598B4", "#7CC4F5", "#7EE0B0"];
var groups = GT.map(function (t) { return { title: t, items: [] }; });
L.forEach(function (l, i) {
var on = i === s.n;
groups[l[0]].items.push({ name: l[1], on: on, bg: on ? "#3A3A3A" : "transparent", fg: "#EDEDED", fw: on ? 600 : 400, dot: on ? GC[l[0]] : "#555555",
pick: function () { self.go(i); } });
});
var c = L[s.n];
var cur = { name: c[1], group: GT[c[0]], color: GC[c[0]], what: c[2], when: c[3], tip: c[4], hasEx: c[6].length > 0, exTitle: c[5],
ex: c[6].map(function (t) { return { t: t }; }) };
var FIND = [["A kick, clap or hat", 3], ["A bass or pad sound", 2], ["A loop", 10], ["Reverb, delay or EQ", 5], ["A plugin I installed", 8], ["Arpeggios or chords", 6], ["Swing", 11], ["Something I saved", 18], ["My reference tracks", 20], ["New samples I downloaded", 21]];
var finds = FIND.map(function (f) { return { label: f[0], pick: function () { self.go(f[1]); } }; });
var KC = { "SUBSCRIPTION": "#FFB32C", "BUY PACKS": "#F598B4", "FREE": "#7EE0B0", "CLEARED SONGS": "#B79CF5" };
var KL = [["All", "All"], ["SUBSCRIPTION", "Subscription"], ["BUY PACKS", "Buy packs"], ["FREE", "Free"], ["CLEARED SONGS", "Cleared songs"]];
var kinds = KL.map(function (k) {
var on = s.kind === k[0];
return { label: k[1], on: on, bg: on ? "#FFB32C" : "#323232", fg: on ? "#1A1A1A" : "#EDEDED", bd: on ? "#FFB32C" : "#3D3D3D", pick: function () { self.setState({ kind: k[0] }); } };
});
var sources = this.sources().filter(function (x) { return s.kind === "All" || x[0] === s.kind; }).map(function (x) {
return { kind: x[0], color: KC[x[0]], name: x[1], host: x[2], url: x[3], what: x[4].replace(/&#39;/g, "'"), note: x[5] };
});
return { stickTop: (s.hh + 16) + 'px', groups: groups, cur: cur, finds: finds, kinds: kinds, sources: sources };
}
}
</script>
</body>
</html>
