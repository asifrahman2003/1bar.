import math
MONO = "@@MONO@@"; DISP = "@@DISP@@"
def slider(label, txt, val, setter, color, lo=0, hi=100):
    return ('<label style="display: flex; flex-direction: column; gap: 2px"><span style="display: flex; justify-content: space-between; gap: 8px; %s; font-size: 12px"><span style="color: #B0B0B0">%s</span><span style="font-weight: 700">{{ %s }}</span></span>'
            '<input type="range" min="%d" max="%d" step="1" value="{{ %s }}" onChange="{{ %s }}" style="width: 100%%; height: 30px; margin: 0; accent-color: %s; cursor: pointer"></label>\n') % (MONO, label, txt, lo, hi, val, setter, color)
def seg(listname):
    return ('<div style="display: flex; flex-wrap: wrap; gap: 3px">\n<sc-for list="{{ %s }}" as="o" hint-placeholder-count="4">\n'
            '<button type="button" class="lb-press lb-opt" aria-pressed="{{ o.on }}" onClick="{{ o.pick }}" style="flex: 1 1 auto; border-radius: 3px; border: 1px solid {{ o.bd }}; background: {{ o.bg }}; color: {{ o.fg }}; font-weight: 600">{{ o.label }}</button>\n</sc-for>\n</div>\n') % listname
def display(inner, label):
    return '<div style="background: #141414; border-radius: 3px; padding: 8px"><svg role="img" aria-label="%s" viewBox="0 0 400 120" preserveAspectRatio="none" style="display: block; width: 100%%; height: 120px">%s</svg></div>\n' % (label, inner)
def device(name, tag, color, body):
    return ('<div style="background: #262626; border: 1px solid #3D3D3D; border-radius: 6px; overflow: hidden; display: flex; flex-direction: column">\n'
            '<div style="padding: 8px 12px; background: %s; color: #1A1A1A; display: flex; align-items: center; gap: 8px; font-size: 13px; font-weight: 700"><span aria-hidden="true" style="width: 10px; height: 10px; border-radius: 2px; background: #1A1A1A"></span><span>%s</span><span style="margin-left: auto; %s; font-size: 11px; font-weight: 500">%s</span></div>\n'
            '<div style="padding: 14px; display: flex; flex-direction: column; gap: 12px">\n%s</div>\n</div>\n') % (color, name, MONO, tag, body)
grid = '<path d="M0 60 H400" stroke="#3D3D3D" stroke-width="1" vector-effect="non-scaling-stroke"/>'
osc = device('Oscillator', 'MAKES THE SOUND', '#FFB32C',
    display(grid + '<path d="{{ wavePath }}" fill="none" stroke="#FFB32C" stroke-width="2.5" stroke-linejoin="round" vector-effect="non-scaling-stroke"/>', 'Waveform of the selected oscillator, two cycles')
    + seg('waveOpts')
    + '<div style="display: flex; flex-direction: column; gap: 4px"><div style="%s; font-size: 12px; color: #B0B0B0">HARMONICS AFTER THE FILTER</div><div aria-hidden="true" style="height: 64px; display: grid; grid-template-columns: repeat(12, minmax(0, 1fr)); gap: 3px; align-items: end; background: #141414; border-radius: 3px; padding: 6px">\n<sc-for list="{{ harm }}" as="hb" hint-placeholder-count="12">\n<div style="height: {{ hb.h }}; min-height: 2px; background: {{ hb.bg }}; border-radius: 1px; transition: height .2s ease"></div>\n</sc-for>\n</div></div>\n' % MONO
    + seg('octOpts'))
filt = device('Filter', 'SHAPES THE TONE', '#7EE0B0',
    display('<path d="M0 37.5 H400" stroke="#3D3D3D" stroke-width="1" stroke-dasharray="4 5" vector-effect="non-scaling-stroke"/><path d="{{ filtPath }}" fill="none" stroke="#7EE0B0" stroke-width="2.5" stroke-linejoin="round" vector-effect="non-scaling-stroke"/>', 'Filter response from 20 hertz to 20 kilohertz')
    + '<div style="display: flex; justify-content: space-between; %s; font-size: 11px; color: #B0B0B0"><span>20 Hz</span><span>200</span><span>2 k</span><span>20 k</span></div>\n' % MONO
    + seg('ftOpts') + slider('CUTOFF', 'cutTxt', 'cut', 'setCut', '#7EE0B0') + slider('RESONANCE', 'resTxt', 'res', 'setRes', '#7EE0B0', 0, 18))
env = device('Envelope', 'SHAPES IT OVER TIME', '#7CC4F5',
    display('<path d="M0 110 H400" stroke="#3D3D3D" stroke-width="1" vector-effect="non-scaling-stroke"/><path d="{{ envPath }}" fill="none" stroke="#7CC4F5" stroke-width="2.5" stroke-linejoin="round" vector-effect="non-scaling-stroke"/>', 'ADSR envelope shape')
    + slider('ATTACK', 'aTxt', 'a', 'setA', '#7CC4F5') + slider('DECAY', 'dTxt', 'd', 'setD', '#7CC4F5') + slider('SUSTAIN', 'sTxt', 's', 'setS', '#7CC4F5') + slider('RELEASE', 'rTxt', 'r', 'setR', '#7CC4F5'))
lfo = device('LFO', 'MOVES ANOTHER KNOB', '#B79CF5',
    display(grid + '<path d="{{ lfoPath }}" fill="none" stroke="#B79CF5" stroke-width="2.5" stroke-linejoin="round" vector-effect="non-scaling-stroke"/>', 'LFO wave over two seconds')
    + seg('lfoOpts') + slider('RATE', 'rateTxt', 'rate', 'setRate', '#B79CF5') + slider('DEPTH', 'depthTxt', 'depth', 'setDepth', '#B79CF5')
    + '<div style="font-size: 14px; color: #B0B0B0">{{ lfoNote }}</div>\n')

def head(tab, color, title, sub):
    return ('<div style="display: flex; flex-direction: column; gap: 12px">\n<div style="align-self: flex-start; background: %s; color: #1A1A1A; padding: 4px 10px; border-radius: 3px; %s; font-size: 12px; font-weight: 700; letter-spacing: 0.06em">%s</div>\n'
            '<h2 style="margin: 0; %s; font-weight: 600; font-size: clamp(28px, 3.6vw, 40px); line-height: 1.1; letter-spacing: -0.02em">%s</h2>\n<p style="margin: 0; max-width: 62ch; color: #B0B0B0">%s</p>\n</div>\n') % (color, MONO, tab, DISP, title, sub)
def trow(a, b, c, d):
    return '<div style="display: grid; grid-template-columns: 1fr 1.6fr 1.3fr 1.2fr; gap: 14px; padding: 14px 16px; border-top: 1px solid #3D3D3D; align-items: start"><span style="font-weight: 600; font-size: 16px">%s</span><span style="font-size: 14px; color: #B0B0B0">%s</span><span style="font-size: 14px">%s</span><span style="%s; font-size: 13px; color: #FFB32C">%s</span></div>\n' % (a, b, c, MONO, d)
L = lambda f: math.log10(f / 20) / 3 * 100
def band(f1, f2, name, what, color):
    return '<div style="position: absolute; top: 0; bottom: 0; left: %.2f%%; width: calc(%.2f%% - 2px); background: %s; border-radius: 3px"></div>\n' % (L(f1), L(f2) - L(f1), color)
def legend(name, what, color):
    return '<div style="display: flex; align-items: center; gap: 6px; white-space: nowrap"><span aria-hidden="true" style="flex: none; width: 12px; height: 12px; border-radius: 3px; background: %s"></span><span style="font-size: 14px; font-weight: 600">%s</span><span style="%s; font-size: 12px; color: #B0B0B0">%s</span></div>\n' % (color, name, MONO, what)
BANDS = [('Sub', '20–60', '#FFB32C'), ('Bass', '60–250', '#FF8A4C'), ('Low mids', '250–500', '#F598B4'), ('Mids', '500–2k', '#B79CF5'), ('Upper mids', '2k–4k', '#7CC4F5'), ('Presence', '4k–6k', '#7EE0B0'), ('Air', '6k–20k', '#F2E55C')]
def lane(name, f1, f2, color):
    return ('<div style="display: flex; align-items: center; gap: 10px"><div style="flex: none; width: 84px; font-size: 13px; color: #B0B0B0">%s</div><div style="flex: 1 1 0; position: relative; height: 22px; background: #1F1F1F; border-radius: 3px">'
            '<div style="position: absolute; top: 0; bottom: 0; left: %.2f%%; width: %.2f%%; background: %s; border-radius: 3px"></div></div></div>\n') % (name, L(f1), L(f2) - L(f1), color)

page = '''@@HEADOPEN@@
@@HEADER@@
<main id="top" style="max-width: 1200px; margin: 0 auto; padding: 56px 24px 0">

<section id="synth" style="padding-bottom: 96px; display: flex; flex-direction: column; gap: 28px">
''' + head('SYNTHS', '#B79CF5', 'One synth, four modules', 'Every synth is built from these parts. Change a control, watch the graph move, then press a key to hear it.') + '''
<div style="display: flex; flex-direction: column; gap: 8px">
<div style="@@MONO@@; font-size: 12px; letter-spacing: 0.14em; color: #B0B0B0">START FROM A SOUND</div>
<div style="display: flex; flex-wrap: wrap; gap: 4px">
<sc-for list="{{ presets }}" as="p" hint-placeholder-count="6">
<button type="button" class="lb-press lb-opt" onClick="{{ p.pick }}" style="border-radius: 4px; border: 1px solid #777777; background: transparent; color: #EDEDED; font-weight: 600">{{ p.name }}</button>
</sc-for>
</div>
</div>
<div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(min(270px, 100%), 1fr)); gap: 8px; align-items: start">
''' + osc + filt + env + lfo + '''</div>
<div style="background: #262626; border: 1px solid #3D3D3D; border-radius: 6px; padding: 14px; display: flex; flex-direction: column; gap: 10px">
<div style="@@MONO@@; font-size: 12px; letter-spacing: 0.14em; color: #B0B0B0">PLAY IT</div>
<div style="display: grid; grid-template-columns: repeat(8, minmax(0, 1fr)); gap: 3px">
<sc-for list="{{ keys }}" as="k" hint-placeholder-count="8">
<button type="button" class="lb-press" onClick="{{ k.play }}" style="height: 84px; padding: 0 0 8px; border: 0; border-radius: 0 0 4px 4px; background: #E4E4E4; color: #1A1A1A; display: flex; align-items: flex-end; justify-content: center; @@MONO@@; font-size: 13px; font-weight: 700">{{ k.label }}</button>
</sc-for>
</div>
</div>
</section>

<section id="waves" style="padding-bottom: 96px; display: flex; flex-direction: column; gap: 28px">
''' + head('OSCILLATORS', '#FFB32C', 'The four basic waveforms', 'The shape decides which harmonics are in the sound, and the harmonics decide how bright it is. Each bar is one harmonic above the note you play.') + '''
<div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(min(270px, 100%), 1fr)); gap: 8px">
<sc-for list="{{ waves }}" as="w" hint-placeholder-count="4">
<article style="background: #262626; border: 1px solid #3D3D3D; border-radius: 6px; padding: 16px; display: flex; flex-direction: column; gap: 12px">
<h3 style="margin: 0; @@DISP@@; font-weight: 600; font-size: 24px; letter-spacing: -0.01em">{{ w.name }}</h3>
<div style="background: #141414; border-radius: 3px; padding: 8px"><svg aria-hidden="true" viewBox="0 0 400 120" preserveAspectRatio="none" style="display: block; width: 100%; height: 80px"><path d="M0 60 H400" stroke="#3D3D3D" stroke-width="1" vector-effect="non-scaling-stroke"/><path d="{{ w.path }}" fill="none" stroke="#FFB32C" stroke-width="2.5" stroke-linejoin="round" vector-effect="non-scaling-stroke"/></svg></div>
<div aria-hidden="true" style="height: 56px; display: grid; grid-template-columns: repeat(12, minmax(0, 1fr)); gap: 3px; align-items: end; background: #141414; border-radius: 3px; padding: 6px">
<sc-for list="{{ w.bars }}" as="hb" hint-placeholder-count="12">
<div style="height: {{ hb.h }}; min-height: 2px; background: {{ hb.bg }}; border-radius: 1px"></div>
</sc-for>
</div>
<p style="margin: 0; font-size: 15px">{{ w.sound }}</p>
<p style="margin: 0; font-size: 14px; color: #B0B0B0">{{ w.use }}</p>
<button type="button" class="lb-press lb-opt" onClick="{{ w.pick }}" style="align-self: flex-start; border-radius: 4px; border: 1px solid #FFB32C; background: transparent; color: #FFB32C; font-weight: 600">Hear it</button>
</article>
</sc-for>
</div>
</section>

<section id="roles" style="padding-bottom: 96px; display: flex; flex-direction: column; gap: 28px">
''' + head('INSTRUMENTS', '#F598B4', 'Sounds by role: what each one is for', 'A track is built from a handful of roles. For each: what it sounds like, where it goes, and which Live instrument to reach for.') + '''
<div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(min(340px, 100%), 1fr)); gap: 8px">
<sc-for list="{{ roles }}" as="ro" hint-placeholder-count="9">
<article style="background: #262626; border: 1px solid #3D3D3D; border-radius: 6px; padding: 18px; display: flex; flex-direction: column; gap: 10px">
<div style="display: flex; align-items: baseline; justify-content: space-between; gap: 10px"><h3 style="margin: 0; @@DISP@@; font-weight: 600; font-size: 24px; letter-spacing: -0.01em">{{ ro.name }}</h3><span style="@@MONO@@; font-size: 12px; color: #B0B0B0">{{ ro.range }}</span></div>
<p style="margin: 0; font-size: 15px">{{ ro.sound }}</p>
<p style="margin: 0; font-size: 14px; color: #B0B0B0"><strong style="color: #EDEDED">Where:</strong> {{ ro.where }}</p>
<p style="margin: 0; font-size: 14px; color: #B0B0B0"><strong style="color: #EDEDED">In Live:</strong> <span style="@@MONO@@; color: #FFB32C">{{ ro.live }}</span></p>
<sc-if value="{{ ro.can }}" hint-placeholder-val="{{ true }}">
<button type="button" class="lb-press lb-opt" onClick="{{ ro.hear }}" style="align-self: flex-start; border-radius: 4px; border: 1px solid #FFB32C; background: transparent; color: #FFB32C; font-weight: 600">Hear the idea</button>
</sc-if>
</article>
</sc-for>
</div>
<h3 style="margin: 0; font-size: 20px; font-weight: 600">Live&#39;s instruments</h3>
<div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(min(270px, 100%), 1fr)); gap: 8px">
<article style="background: #262626; border: 1px solid #3D3D3D; border-radius: 6px; overflow: hidden; display: flex; flex-direction: column">
<div style="padding: 8px 12px; background: #F598B4; color: #1A1A1A; display: flex; align-items: center; gap: 8px; font-size: 13px; font-weight: 700"><span aria-hidden="true" style="width: 10px; height: 10px; border-radius: 2px; background: #1A1A1A"></span><span>Drum Rack</span></div>
<div style="padding: 14px 16px 16px; display: flex; flex-direction: column; gap: 8px"><p style="margin: 0; font-size: 15px">A grid of pads, each holding its own sound.</p><p style="margin: 0; font-size: 14px; color: #B0B0B0"><strong style="color: #EDEDED">Use it for:</strong> Every drum part. Also vocal chops and one-shots you want on separate pads.</p></div>
</article>
<article style="background: #262626; border: 1px solid #3D3D3D; border-radius: 6px; overflow: hidden; display: flex; flex-direction: column">
<div style="padding: 8px 12px; background: #F2E55C; color: #1A1A1A; display: flex; align-items: center; gap: 8px; font-size: 13px; font-weight: 700"><span aria-hidden="true" style="width: 10px; height: 10px; border-radius: 2px; background: #1A1A1A"></span><span>Simpler</span></div>
<div style="padding: 14px 16px 16px; display: flex; flex-direction: column; gap: 8px"><p style="margin: 0; font-size: 15px">Plays one sample across the keyboard, or slices it.</p><p style="margin: 0; font-size: 14px; color: #B0B0B0"><strong style="color: #EDEDED">Use it for:</strong> Chopping loops, playing a vocal or string sample as an instrument.</p></div>
</article>
<article style="background: #262626; border: 1px solid #3D3D3D; border-radius: 6px; overflow: hidden; display: flex; flex-direction: column">
<div style="padding: 8px 12px; background: #F2E55C; color: #1A1A1A; display: flex; align-items: center; gap: 8px; font-size: 13px; font-weight: 700"><span aria-hidden="true" style="width: 10px; height: 10px; border-radius: 2px; background: #1A1A1A"></span><span>Sampler</span></div>
<div style="padding: 14px 16px 16px; display: flex; flex-direction: column; gap: 8px"><p style="margin: 0; font-size: 15px">Simpler&#39;s bigger sibling, with many samples layered across the keys.</p><p style="margin: 0; font-size: 14px; color: #B0B0B0"><strong style="color: #EDEDED">Use it for:</strong> Realistic instruments and detailed sample design. Skip it at first.</p></div>
</article>
<article style="background: #262626; border: 1px solid #3D3D3D; border-radius: 6px; overflow: hidden; display: flex; flex-direction: column">
<div style="padding: 8px 12px; background: #FFB32C; color: #1A1A1A; display: flex; align-items: center; gap: 8px; font-size: 13px; font-weight: 700"><span aria-hidden="true" style="width: 10px; height: 10px; border-radius: 2px; background: #1A1A1A"></span><span>Drift</span></div>
<div style="padding: 14px 16px 16px; display: flex; flex-direction: column; gap: 8px"><p style="margin: 0; font-size: 15px">A small subtractive synth that sounds warm and slightly unstable.</p><p style="margin: 0; font-size: 14px; color: #B0B0B0"><strong style="color: #EDEDED">Use it for:</strong> Basses, plucks and leads when you want something good fast.</p></div>
</article>
<article style="background: #262626; border: 1px solid #3D3D3D; border-radius: 6px; overflow: hidden; display: flex; flex-direction: column">
<div style="padding: 8px 12px; background: #FFB32C; color: #1A1A1A; display: flex; align-items: center; gap: 8px; font-size: 13px; font-weight: 700"><span aria-hidden="true" style="width: 10px; height: 10px; border-radius: 2px; background: #1A1A1A"></span><span>Analog</span></div>
<div style="padding: 14px 16px 16px; display: flex; flex-direction: column; gap: 8px"><p style="margin: 0; font-size: 15px">A classic two-oscillator subtractive synth.</p><p style="margin: 0; font-size: 14px; color: #B0B0B0"><strong style="color: #EDEDED">Use it for:</strong> Vintage basses, brass-like stabs, pads.</p></div>
</article>
<article style="background: #262626; border: 1px solid #3D3D3D; border-radius: 6px; overflow: hidden; display: flex; flex-direction: column">
<div style="padding: 8px 12px; background: #7EE0B0; color: #1A1A1A; display: flex; align-items: center; gap: 8px; font-size: 13px; font-weight: 700"><span aria-hidden="true" style="width: 10px; height: 10px; border-radius: 2px; background: #1A1A1A"></span><span>Operator</span></div>
<div style="padding: 14px 16px 16px; display: flex; flex-direction: column; gap: 8px"><p style="margin: 0; font-size: 15px">An FM synth with four oscillators that can also do simple additive and subtractive sounds.</p><p style="margin: 0; font-size: 14px; color: #B0B0B0"><strong style="color: #EDEDED">Use it for:</strong> Sub basses, bells, electric-piano tones, sharp house basses.</p></div>
</article>
<article style="background: #262626; border: 1px solid #3D3D3D; border-radius: 6px; overflow: hidden; display: flex; flex-direction: column">
<div style="padding: 8px 12px; background: #7CC4F5; color: #1A1A1A; display: flex; align-items: center; gap: 8px; font-size: 13px; font-weight: 700"><span aria-hidden="true" style="width: 10px; height: 10px; border-radius: 2px; background: #1A1A1A"></span><span>Wavetable</span></div>
<div style="padding: 14px 16px 16px; display: flex; flex-direction: column; gap: 8px"><p style="margin: 0; font-size: 15px">Two oscillators that move through stored wave shapes.</p><p style="margin: 0; font-size: 14px; color: #B0B0B0"><strong style="color: #EDEDED">Use it for:</strong> Modern basses, evolving pads, wide leads.</p></div>
</article>
<article style="background: #262626; border: 1px solid #3D3D3D; border-radius: 6px; overflow: hidden; display: flex; flex-direction: column">
<div style="padding: 8px 12px; background: #7CC4F5; color: #1A1A1A; display: flex; align-items: center; gap: 8px; font-size: 13px; font-weight: 700"><span aria-hidden="true" style="width: 10px; height: 10px; border-radius: 2px; background: #1A1A1A"></span><span>Meld</span></div>
<div style="padding: 14px 16px 16px; display: flex; flex-direction: column; gap: 8px"><p style="margin: 0; font-size: 15px">Two engines blended together, built for textures.</p><p style="margin: 0; font-size: 14px; color: #B0B0B0"><strong style="color: #EDEDED">Use it for:</strong> Atmospheres, drones and unusual tones.</p></div>
</article>
<article style="background: #262626; border: 1px solid #3D3D3D; border-radius: 6px; overflow: hidden; display: flex; flex-direction: column">
<div style="padding: 8px 12px; background: #B79CF5; color: #1A1A1A; display: flex; align-items: center; gap: 8px; font-size: 13px; font-weight: 700"><span aria-hidden="true" style="width: 10px; height: 10px; border-radius: 2px; background: #1A1A1A"></span><span>Electric</span></div>
<div style="padding: 14px 16px 16px; display: flex; flex-direction: column; gap: 8px"><p style="margin: 0; font-size: 15px">A model of an electric piano.</p><p style="margin: 0; font-size: 14px; color: #B0B0B0"><strong style="color: #EDEDED">Use it for:</strong> Soulful house chords and keys.</p></div>
</article>
<article style="background: #262626; border: 1px solid #3D3D3D; border-radius: 6px; overflow: hidden; display: flex; flex-direction: column">
<div style="padding: 8px 12px; background: #B79CF5; color: #1A1A1A; display: flex; align-items: center; gap: 8px; font-size: 13px; font-weight: 700"><span aria-hidden="true" style="width: 10px; height: 10px; border-radius: 2px; background: #1A1A1A"></span><span>Collision</span></div>
<div style="padding: 14px 16px 16px; display: flex; flex-direction: column; gap: 8px"><p style="margin: 0; font-size: 15px">Models struck objects: mallets, bars, membranes.</p><p style="margin: 0; font-size: 14px; color: #B0B0B0"><strong style="color: #EDEDED">Use it for:</strong> Marimba and bell tones, tuned percussion.</p></div>
</article>
<article style="background: #262626; border: 1px solid #3D3D3D; border-radius: 6px; overflow: hidden; display: flex; flex-direction: column">
<div style="padding: 8px 12px; background: #B79CF5; color: #1A1A1A; display: flex; align-items: center; gap: 8px; font-size: 13px; font-weight: 700"><span aria-hidden="true" style="width: 10px; height: 10px; border-radius: 2px; background: #1A1A1A"></span><span>Tension</span></div>
<div style="padding: 14px 16px 16px; display: flex; flex-direction: column; gap: 8px"><p style="margin: 0; font-size: 15px">Models a plucked, bowed or hammered string.</p><p style="margin: 0; font-size: 14px; color: #B0B0B0"><strong style="color: #EDEDED">Use it for:</strong> String-like plucks and odd guitar-ish sounds.</p></div>
</article>
<article style="background: #262626; border: 1px solid #3D3D3D; border-radius: 6px; overflow: hidden; display: flex; flex-direction: column">
<div style="padding: 8px 12px; background: #F598B4; color: #1A1A1A; display: flex; align-items: center; gap: 8px; font-size: 13px; font-weight: 700"><span aria-hidden="true" style="width: 10px; height: 10px; border-radius: 2px; background: #1A1A1A"></span><span>Impulse</span></div>
<div style="padding: 14px 16px 16px; display: flex; flex-direction: column; gap: 8px"><p style="margin: 0; font-size: 15px">An older eight-slot drum sampler.</p><p style="margin: 0; font-size: 14px; color: #B0B0B0"><strong style="color: #EDEDED">Use it for:</strong> Quick kits. Drum Rack does more.</p></div>
</article>
</div>
<p style="margin: 0; font-size: 14px; color: #B0B0B0">Instrument descriptions are from memory and which ones you have depends on your edition of Live. &#8220;Hear the idea&#8221; plays a rough version on the synth at the top of this page, not the real instrument.</p>
</section>

<section id="types" style="padding-bottom: 96px; display: flex; flex-direction: column; gap: 28px">
''' + head('SYNTHESIS', '#7EE0B0', 'Five kinds of synth', 'Different ways of getting to a sound. The last column names instruments in Live that work this way. Which ones you have depends on your edition.') + '''
<div style="background: #262626; border: 1px solid #3D3D3D; border-radius: 6px; overflow-x: auto">
<div style="min-width: 760px">
<div style="display: grid; grid-template-columns: 1fr 1.6fr 1.3fr 1.2fr; gap: 14px; padding: 12px 16px; @@MONO@@; font-size: 12px; letter-spacing: 0.1em; color: #B0B0B0"><span>TYPE</span><span>HOW IT WORKS</span><span>GOOD FOR</span><span>IN LIVE</span></div>
''' + trow('Subtractive', 'Start with a bright oscillator and filter harmonics away. This is the synth at the top of this page.', 'Basses, leads, pads, plucks. Most classic synth sounds.', 'Analog, Drift') \
    + trow('Additive', 'Build the sound up by stacking simple waves, one harmonic at a time.', 'Organs, bells, evolving textures.', 'Operator (additive mode)') \
    + trow('FM', 'One oscillator changes the pitch of another very fast, which creates new harmonics.', 'Metallic bells, electric pianos, sharp basses.', 'Operator') \
    + trow('Wavetable', 'An oscillator that moves through a set of stored wave shapes, so the tone changes as it plays.', 'Modern basses, moving pads, anything that morphs.', 'Wavetable') \
    + trow('Sampling', 'Plays back recorded audio and treats it like an oscillator, with a filter and envelope after it.', 'Drums, vocal chops, real instruments.', 'Simpler, Sampler') + '''</div>
</div>
<p style="margin: 0; font-size: 14px; color: #B0B0B0">Your notes name two basic approaches: shaping a bright sound down, and building one up. This table is added on top of them.</p>
</section>

<section id="freq" style="padding-bottom: 96px; display: flex; flex-direction: column; gap: 28px">
''' + head('FREQUENCY MAP', '#7CC4F5', 'Where sounds live, from 20 Hz to 20 kHz', 'Use this when you reach for EQ Eight. Band ranges are in hertz. The lanes are a rough guide to where each part of a track has most of its energy.') + '''
<div style="background: #262626; border: 1px solid #3D3D3D; border-radius: 6px; padding: 16px; overflow-x: auto">
<div style="min-width: 940px; display: flex; flex-direction: column; gap: 14px">
<div style="display: flex; flex-wrap: nowrap; justify-content: space-between; gap: 14px">
''' + ''.join(legend(n, w, c) for n, w, c in BANDS) + '''</div>
<div style="display: flex; align-items: stretch; gap: 10px">
<div style="flex: none; width: 84px; font-size: 13px; color: #B0B0B0; display: flex; align-items: center">Bands</div>
<div aria-hidden="true" style="flex: 1 1 0; position: relative; height: 28px">
''' + band(20, 60, 'Sub', '20 to 60', '#FFB32C') + band(60, 250, 'Bass', '60 to 250', '#FF8A4C') + band(250, 500, 'Low mids', '250 to 500', '#F598B4') + band(500, 2000, 'Mids', '500 to 2 k', '#B79CF5') + band(2000, 4000, 'Upper mids', '2 k to 4 k', '#7CC4F5') + band(4000, 6000, 'Presence', '4 k to 6 k', '#7EE0B0') + band(6000, 20000, 'Air', '6 k to 20 k', '#F2E55C') + '''</div>
</div>
<div role="img" aria-label="Rough frequency ranges: kick and bass sit lowest, chords and vocals in the middle, claps higher, hats at the top" style="display: flex; flex-direction: column; gap: 4px">
''' + lane('Kick', 40, 120, '#FFB32C') + lane('Bass', 40, 300, '#FF8A4C') + lane('Chords', 200, 3000, '#B79CF5') + lane('Vocal', 150, 8000, '#F598B4') + lane('Clap', 800, 6000, '#7CC4F5') + lane('Hats', 5000, 16000, '#F2E55C') + '''</div>
</div>
</div>
<div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(min(340px, 100%), 1fr)); gap: 8px">
<article style="background: #262626; border: 1px solid #3D3D3D; border-radius: 6px; padding: 20px; display: flex; flex-direction: column; gap: 10px">
<div style="@@MONO@@; font-size: 12px; letter-spacing: 0.1em; color: #FFB32C">YOUR NOTES</div>
<h3 style="margin: 0; font-size: 18px; font-weight: 600">Hear only the low end</h3>
<p style="margin: 0; font-size: 15px; color: #B0B0B0">Low-pass at about 150 Hz and only the kick and bass are left.</p>
</article>
<article style="background: #262626; border: 1px solid #3D3D3D; border-radius: 6px; padding: 20px; display: flex; flex-direction: column; gap: 10px">
<div style="@@MONO@@; font-size: 12px; letter-spacing: 0.1em; color: #FFB32C">YOUR NOTES</div>
<h3 style="margin: 0; font-size: 18px; font-weight: 600">Hear everything else</h3>
<p style="margin: 0; font-size: 15px; color: #B0B0B0">Low-cut at about 200 Hz and you hear only hats, vocals and chords.</p>
</article>
<article style="background: #262626; border: 1px solid #3D3D3D; border-radius: 6px; padding: 20px; display: flex; flex-direction: column; gap: 10px">
<div style="@@MONO@@; font-size: 12px; letter-spacing: 0.1em; color: #7CC4F5">ADDED</div>
<h3 style="margin: 0; font-size: 18px; font-weight: 600">Two sounds, one range</h3>
<p style="margin: 0; font-size: 15px; color: #B0B0B0">Where two lanes overlap, the sounds compete. Cut a little from one of them there, or sidechain it.</p>
</article>
</div>
</section>
@@BACKTOP@@</main>

@@FOOT@@</div>
</x-dc>
<script type="text/x-dc" data-dc-script data-props='{"$preview":{"width":1440,"height":7000}}'>
class Component extends DCLogic {
state = { wave: 'sawtooth', ft: 'lowpass', cut: 62, res: 4, a: 4, d: 34, s: 55, r: 32, lfo: 'off', rate: 38, depth: 50, oct: 0 };
tA(v) { return 0.005 + Math.pow(v / 100, 2) * 2; }
cutHz(v) { return 60 * Math.pow(200, v / 100); }
rateHz(v) { return 0.2 + (v / 100) * 11.8; }
sample(type, ph) {
if (type === 'sine') return Math.sin(2 * Math.PI * ph);
if (type === 'square') return ph < 0.5 ? 1 : -1;
if (type === 'sawtooth') return 2 * ph - 1;
return ph < 0.25 ? 4 * ph : ph < 0.75 ? 2 - 4 * ph : 4 * ph - 4;
}
wavePathFor(type) {
var d = '';
for (var i = 0; i <= 200; i++) {
var ph = ((i / 100) % 1 + 0.0001) % 1;
d += (i ? ' L' : 'M') + (i * 2) + ' ' + (60 - 46 * this.sample(type, ph)).toFixed(1);
}
return d;
}
harmFor(type) {
var out = [];
for (var n = 1; n <= 12; n++) {
var odd = n % 2 === 1;
out.push(type === 'sine' ? (n === 1 ? 1 : 0) : type === 'sawtooth' ? 1 / n : type === 'square' ? (odd ? 1 / n : 0) : (odd ? 1 / (n * n) : 0));
}
return out;
}
mag(f) {
var s = this.state, fs = 44100, f0 = this.cutHz(s.cut);
var w0 = 2 * Math.PI * f0 / fs, cs = Math.cos(w0), sn = Math.sin(w0);
var q = s.ft === 'bandpass' ? 0.7 + s.res / 3 : Math.pow(10, s.res / 20);
var al = sn / (2 * q), b0, b1, b2;
if (s.ft === 'lowpass') { b0 = (1 - cs) / 2; b1 = 1 - cs; b2 = b0; }
else if (s.ft === 'highpass') { b0 = (1 + cs) / 2; b1 = -(1 + cs); b2 = b0; }
else { b0 = al; b1 = 0; b2 = -al; }
var a0 = 1 + al, a1 = -2 * cs, a2 = 1 - al;
var w = 2 * Math.PI * Math.min(f, 21000) / fs, c1 = Math.cos(w), c2 = Math.cos(2 * w);
var num = b0 * b0 + b1 * b1 + b2 * b2 + 2 * (b0 * b1 + b1 * b2) * c1 + 2 * b0 * b2 * c2;
var den = a0 * a0 + a1 * a1 + a2 * a2 + 2 * (a0 * a1 + a1 * a2) * c1 + 2 * a0 * a2 * c2;
return Math.sqrt(Math.max(num, 0) / Math.max(den, 1e-12));
}
audio() {
if (!this.ac) {
var AC = window.AudioContext || window.webkitAudioContext;
if (!AC) return null;
this.ac = new AC();
}
if (this.ac.state === 'suspended') this.ac.resume();
return this.ac;
}
play(midi) {
try {
var ac = this.audio();
if (!ac) return;
var s = this.state, t = ac.currentTime + 0.02;
var A = this.tA(s.a), D = this.tA(s.d), S = s.s / 100, R = this.tA(s.r), peak = 0.28;
var cut = this.cutHz(s.cut), dep = s.depth / 100;
var osc = ac.createOscillator(), filt = ac.createBiquadFilter(), amp = ac.createGain(), trem = ac.createGain();
osc.type = s.wave;
osc.frequency.value = 440 * Math.pow(2, (midi + 12 * s.oct - 69) / 12);
filt.type = s.ft;
filt.frequency.value = cut;
filt.Q.value = s.ft === 'bandpass' ? 0.7 + s.res / 3 : s.res;
var hold = t + A + D + 0.35, end = hold + R;
amp.gain.setValueAtTime(0.0001, t);
amp.gain.linearRampToValueAtTime(peak, t + A);
amp.gain.linearRampToValueAtTime(Math.max(S * peak, 0.0001), t + A + D);
amp.gain.setValueAtTime(Math.max(S * peak, 0.0001), hold);
amp.gain.linearRampToValueAtTime(0.0001, end);
trem.gain.value = 1;
osc.connect(filt); filt.connect(amp); amp.connect(trem); trem.connect(ac.destination);
if (s.lfo !== 'off' && dep > 0) {
var l = ac.createOscillator(), lg = ac.createGain();
l.frequency.value = this.rateHz(s.rate);
if (s.lfo === 'vol') { trem.gain.value = 1 - 0.5 * dep; lg.gain.value = 0.5 * dep; l.connect(lg); lg.connect(trem.gain); }
else if (s.lfo === 'pitch') { lg.gain.value = dep * 100; l.connect(lg); lg.connect(osc.detune); }
else { lg.gain.value = dep * cut * 0.85; l.connect(lg); lg.connect(filt.frequency); }
l.start(t); l.stop(end + 0.05);
}
osc.start(t); osc.stop(end + 0.05);
} catch (e) {}
}
renderVals() {
var self = this, s = this.state;
var A = '#FFB32C', G = '#1A1A1A', TX = '#EDEDED', LN = '#3D3D3D';
function opt(key, val, label, color) {
var on = s[key] === val;
var o = {}; o[key] = val;
return { label: label, on: on, bg: on ? color : '#323232', fg: on ? G : TX, bd: on ? color : LN, pick: function () { self.setState(o); } };
}
function set(key) { return function (e) { var o = {}; o[key] = Number(e.target.value); self.setState(o); }; }
function sec(x) { return x < 1 ? Math.round(x * 1000) + ' ms' : x.toFixed(2) + ' s'; }
var f0 = 130.81 * Math.pow(2, s.oct);
var harm = this.harmFor(s.wave).map(function (a, i) {
var v = a * self.mag(f0 * (i + 1));
return { h: Math.min(100, Math.round(v * 100)) + '%', bg: v > 0.004 ? A : '#3A3A3A' };
});
var fp = '';
for (var i = 0; i <= 100; i++) {
var f = 20 * Math.pow(1000, i / 100);
var db = 20 * Math.log(Math.max(this.mag(f), 1e-6)) / Math.LN10;
var y = Math.max(4, Math.min(118, 6 + (18 - db) / 60 * 105));
fp += (i ? ' L' : 'M') + (i * 4) + ' ' + y.toFixed(1);
}
var At = this.tA(s.a), Dt = this.tA(s.d), Rt = this.tA(s.r), H = 0.35, tot = At + Dt + H + Rt, k = 380 / tot;
var sy = 14 + (1 - s.s / 100) * 96;
var x1 = 10 + At * k, x2 = x1 + Dt * k, x3 = x2 + H * k;
var envPath = 'M10 110 L' + x1.toFixed(1) + ' 14 L' + x2.toFixed(1) + ' ' + sy.toFixed(1) + ' L' + x3.toFixed(1) + ' ' + sy.toFixed(1) + ' L390 110';
var hz = this.rateHz(s.rate), lp = '';
var amt = s.lfo === 'off' ? 0 : s.depth / 100;
for (var j = 0; j <= 200; j++) lp += (j ? ' L' : 'M') + (j * 2) + ' ' + (60 - 46 * amt * Math.sin(2 * Math.PI * hz * 2 * j / 200)).toFixed(1);
var LN2 = { off: 'Off. Pick a target to hear the LFO.', vol: 'LFO to volume is tremolo.', pitch: 'LFO to pitch is vibrato.', filter: 'LFO to filter cutoff is the wobble.' };
var PRE = [
['Pluck', { wave: 'sawtooth', ft: 'lowpass', cut: 58, res: 5, a: 0, d: 28, s: 0, r: 26, lfo: 'off', oct: 0 }],
['Pad', { wave: 'sawtooth', ft: 'lowpass', cut: 46, res: 2, a: 62, d: 50, s: 80, r: 75, lfo: 'filter', rate: 4, depth: 35, oct: 0 }],
['Bass', { wave: 'square', ft: 'lowpass', cut: 38, res: 4, a: 0, d: 30, s: 65, r: 18, lfo: 'off', oct: -1 }],
['Lead', { wave: 'sawtooth', ft: 'lowpass', cut: 74, res: 7, a: 4, d: 30, s: 80, r: 28, lfo: 'pitch', rate: 45, depth: 22, oct: 0 }],
['Wobble bass', { wave: 'sawtooth', ft: 'lowpass', cut: 36, res: 11, a: 0, d: 30, s: 100, r: 22, lfo: 'filter', rate: 30, depth: 85, oct: -1 }],
['Soft keys', { wave: 'triangle', ft: 'lowpass', cut: 70, res: 0, a: 2, d: 45, s: 35, r: 40, lfo: 'vol', rate: 40, depth: 25, oct: 0 }]
];
var WV = [
['sine', 'Sine', 'Pure and round. One harmonic only.', 'Sub basses, soft tones, and as the LFO shape.'],
['triangle', 'Triangle', 'Soft, with a few quiet odd harmonics.', 'Flutes, gentle leads, mellow keys.'],
['square', 'Square', 'Hollow and woody. Odd harmonics only.', 'Basses, chiptune leads, clarinet-like tones.'],
['sawtooth', 'Sawtooth', 'Bright and buzzy. Every harmonic.', 'Pads, leads, strings, supersaws. The most common starting point.']
];
var ROLES = [
['Sub bass', 'BELOW 80 HZ', 'A pure, deep tone you feel more than hear.', 'Under the kick in the drop. One note at a time, kept in mono.', 'Operator (sine)', { wave: 'sine', ft: 'lowpass', cut: 40, res: 0, a: 1, d: 30, s: 100, r: 14, lfo: 'off', oct: -1 }, 36],
['Mid bass', '80 TO 300 HZ', 'The part of the bass you can hum. Buzzy or round.', 'Follows the root of each chord. The groove of a house or tech house track lives here.', 'Drift, Analog, Wavetable', { wave: 'square', ft: 'lowpass', cut: 38, res: 4, a: 0, d: 30, s: 65, r: 18, lfo: 'off', oct: -1 }, 48],
['Pluck', 'MID', 'A short note that starts bright and dies quickly.', 'Arpeggios and melodic hooks that need rhythm.', 'Drift, Wavetable', { wave: 'sawtooth', ft: 'lowpass', cut: 58, res: 5, a: 0, d: 28, s: 0, r: 26, lfo: 'off', oct: 0 }, 60],
['Stab', 'MID', 'A short, punchy chord.', 'Off-beat house chords. See the loop builder on the Chords page.', 'Analog, Operator, or a sampled chord in Simpler', null, 0],
['Pad', 'MID TO HIGH', 'A long, soft sound that fades in and out slowly.', 'Breakdowns and intros, and quietly under a drop to fill space.', 'Wavetable, Meld, Analog', { wave: 'sawtooth', ft: 'lowpass', cut: 46, res: 2, a: 62, d: 50, s: 80, r: 75, lfo: 'filter', rate: 4, depth: 35, oct: 0 }, 55],
['Lead', 'MID TO HIGH', 'A bright single line that sits on top.', 'The hook in the drop. Leave it out of the verse so it means something.', 'Wavetable, Drift', { wave: 'sawtooth', ft: 'lowpass', cut: 74, res: 7, a: 4, d: 30, s: 80, r: 28, lfo: 'pitch', rate: 45, depth: 22, oct: 0 }, 67],
['Keys', 'MID', 'Piano or electric piano. Warm, with a clear attack.', 'Soulful and deep house chords.', 'Electric, or a piano from Sounds', { wave: 'triangle', ft: 'lowpass', cut: 70, res: 0, a: 2, d: 45, s: 35, r: 40, lfo: 'vol', rate: 40, depth: 25, oct: 0 }, 60],
['Vocal chop', 'MID TO HIGH', 'A slice of a voice played like a note.', 'As a hook, or as the answer in a call and response.', 'Simpler in Slice mode', null, 0],
['FX and risers', 'FULL RANGE', 'Noise sweeps, impacts and swells.', 'Around every section change. See the Arrange page.', 'Samples, or Operator&#39;s noise oscillator', null, 0]
];
var NOTES = [['C3', 48], ['D3', 50], ['E♭3', 51], ['F3', 53], ['G3', 55], ['A♭3', 56], ['B♭3', 58], ['C4', 60]];
return {
wavePath: this.wavePathFor(s.wave), harm: harm, filtPath: fp, envPath: envPath, lfoPath: lp, lfoNote: LN2[s.lfo],
waveOpts: [opt('wave', 'sine', 'Sine', A), opt('wave', 'triangle', 'Triangle', A), opt('wave', 'square', 'Square', A), opt('wave', 'sawtooth', 'Saw', A)],
octOpts: [opt('oct', -1, 'Octave down', A), opt('oct', 0, 'Normal', A), opt('oct', 1, 'Octave up', A)],
ftOpts: [opt('ft', 'lowpass', 'Low-pass', '#7EE0B0'), opt('ft', 'highpass', 'High-pass', '#7EE0B0'), opt('ft', 'bandpass', 'Band-pass', '#7EE0B0')],
lfoOpts: [opt('lfo', 'off', 'Off', '#B79CF5'), opt('lfo', 'vol', 'Volume', '#B79CF5'), opt('lfo', 'pitch', 'Pitch', '#B79CF5'), opt('lfo', 'filter', 'Filter', '#B79CF5')],
cut: s.cut, cutTxt: (function (h) { return h >= 1000 ? (h / 1000).toFixed(1) + ' kHz' : Math.round(h) + ' Hz'; })(this.cutHz(s.cut)), setCut: set('cut'),
res: s.res, resTxt: s.res + ' dB', setRes: set('res'),
a: s.a, aTxt: sec(At), setA: set('a'), d: s.d, dTxt: sec(Dt), setD: set('d'),
s: s.s, sTxt: s.s + ' %', setS: set('s'), r: s.r, rTxt: sec(Rt), setR: set('r'),
rate: s.rate, rateTxt: hz.toFixed(1) + ' Hz', setRate: set('rate'), depth: s.depth, depthTxt: s.depth + ' %', setDepth: set('depth'),
presets: PRE.map(function (p) { return { name: p[0], pick: function () { self.setState(p[1]); setTimeout(function () { self.play(48); }, 30); } }; }),
waves: WV.map(function (w) {
return { name: w[1], sound: w[2], use: w[3], path: self.wavePathFor(w[0]),
bars: self.harmFor(w[0]).map(function (a) { return { h: Math.round(a * 100) + '%', bg: a > 0 ? A : '#3A3A3A' }; }),
pick: function () { self.setState({ wave: w[0] }); setTimeout(function () { self.play(48); }, 30); } };
}),
roles: ROLES.map(function (r) {
return { name: r[0], range: r[1], sound: r[2], where: r[3], live: r[4].replace(/&#39;/g, "'"), can: !!r[5],
hear: function () { if (r[5]) { self.setState(r[5]); setTimeout(function () { self.play(r[6] - 12 * (r[5].oct || 0)); }, 30); } } };
}),
keys: NOTES.map(function (n) { return { label: n[0], play: function () { self.play(n[1]); } }; })
};
}
}
</script>
</body>
</html>
'''
open('synth.tpl', 'w').write(page)
