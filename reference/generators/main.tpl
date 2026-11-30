<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Home: chords, drums, arrangement and notes</title>
<script src="./support.js"></script>
</head>
<body>
<x-dc>
<helmet>
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Bricolage+Grotesque:opsz,wght@12..96,200..800&family=Inter:wght@400;500;600&family=JetBrains+Mono:wght@400;500;700&display=swap">
<style>
body{margin:0;background:#1A1A1A}
html{scroll-behavior:smooth}
a{color:#FFB32C}a:hover{color:#FFD27A}
button{font:inherit;cursor:pointer}
button:focus-visible,a:focus-visible{outline:2px solid #FFB32C;outline-offset:2px}
@keyframes lb-wipe{from{background-size:0% 100%}to{background-size:100% 100%}}
@keyframes lb-rise{from{opacity:0;transform:translateY(14px)}to{opacity:1;transform:none}}
@keyframes lb-sweep{from{left:0%}to{left:100%}}
@keyframes lb-level{from{transform:scaleY(0.15)}to{transform:scaleY(1)}}
@keyframes lb-eq{from{transform:scaleY(0.18)}to{transform:scaleY(1)}}
@keyframes lb-drift{from{transform:translateX(0)}to{transform:translateX(-50%)}}
.lb-eq{animation:lb-eq 1.4s ease-in-out infinite alternate;transform-origin:bottom}
.lb-drift{animation:lb-drift 26s linear infinite}
.lb-drift2{animation:lb-drift 40s linear infinite reverse}
@keyframes lb-run{from{transform:translateX(0)}to{transform:translateX(100%)}}
@keyframes lb-fill{from{transform:scaleX(0)}to{transform:scaleX(1)}}
@keyframes lb-dropflash{0%{opacity:0}8%{opacity:.55}100%{opacity:0}}
.lb-run{animation:lb-run 9.7s linear both;will-change:transform}
.lb-fill{animation:lb-fill 9.7s linear both;will-change:transform}
.lb-dropflash{animation:lb-dropflash 1.2s ease-out both}
@keyframes lb-pad{0%,100%{filter:brightness(.5) saturate(.8)}10%{filter:brightness(1.2) saturate(1.1)}35%{filter:brightness(.62) saturate(.85)}}
.lb-pad{animation:lb-pad 2.4s ease-out infinite;cursor:pointer;transition:transform .08s ease,background-color .12s ease}
.lb-pad:hover{filter:brightness(1.15) !important}
.lb-pad:active{transform:scale(.94)}
.lb-rise3{animation:lb-rise 0.7s 0.3s cubic-bezier(.2,.7,.2,1) both}
.lb-tilt{transform:perspective(1400px) rotateY(-10deg) rotateX(5deg);transform-origin:center}
@media (max-width: 1020px){.lb-tilt{transform:none}}
@keyframes lb-blink{0%,60%{opacity:1}61%,100%{opacity:0.25}}
.lb-wipe{animation:lb-wipe 0.9s 0.35s cubic-bezier(.2,.7,.2,1) both}
.lb-rise{animation:lb-rise 0.7s cubic-bezier(.2,.7,.2,1) both}
.lb-rise2{animation:lb-rise 0.7s 0.15s cubic-bezier(.2,.7,.2,1) both}
.lb-sweep{animation:lb-sweep 18s linear infinite}
.lb-level{animation:lb-level 0.42s ease-in-out infinite alternate;transform-origin:bottom}
.lb-blink{animation:lb-blink 1s steps(1) infinite}
.lb-header{position:sticky;top:0}
.lb-stick{position:sticky;align-self:flex-start}
@media (max-width: 820px){.lb-toplabel{display:none}.lb-header{position:static}.lb-stick{position:static}.lb-navrow{flex-wrap:nowrap !important;overflow-x:auto;max-width:100%}.lb-navrow a{white-space:nowrap}}
.lb-nav{transition:background-color .15s ease}
.lb-nav:hover{background:#2B2B2B}
.lb-opt{min-height:32px;padding:4px 12px;font-size:13px;line-height:1.2}
.lb-key{min-width:38px;height:32px;padding:0 6px}
@media (max-width: 820px){.lb-opt{min-height:44px;padding:6px 14px;font-size:14px}.lb-key{min-width:46px;height:44px}}
.lb-press{transition:background-color .14s ease,border-color .14s ease,color .14s ease,transform .1s ease}
.lb-press:active{transform:scale(0.97)}
.lb-key,.lb-pk{transition:background-color .18s ease}
@media (prefers-reduced-motion: reduce){html{scroll-behavior:auto}.lb-eq,.lb-drift,.lb-drift2,.lb-rise3{animation:none}.lb-pad{animation:none;filter:none}.lb-dropflash{animation:none}.lb-wipe,.lb-rise,.lb-rise2,.lb-sweep,.lb-level,.lb-blink{animation:none}}
</style>
</helmet>
<div style="background: #1A1A1A; color: #EDEDED; font-family: Inter, system-ui, sans-serif; font-size: 16px; line-height: 1.5">

<header style="background: #262626; border-bottom: 1px solid #3D3D3D">
<div style="max-width: 1200px; margin: 0 auto; padding: 8px 24px; display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 12px">
<a href="#top" style="@@DISP@@; font-weight: 600; font-size: 20px; letter-spacing: -0.02em; color: #EDEDED; text-decoration: none">1bar<span style="color: #FFB32C">.</span></a>
<nav aria-label="Main" style="display: flex; flex-wrap: wrap; gap: 2px">
@@NAV@@</nav>
</div>
<div style="border-top: 1px solid #3D3D3D; background: #202020">
<div style="max-width: 1200px; margin: 0 auto; padding: 8px 24px; display: flex; flex-wrap: wrap; align-items: center; gap: 8px">
<button type="button" class="lb-press" aria-pressed="{{ playing }}" onClick="{{ toggleDrums }}" style="height: 44px; padding: 0 16px; border-radius: 4px; border: 1px solid #FFB32C; background: {{ playBg }}; color: {{ playFg }}; font-size: 14px; font-weight: 600">{{ playLabel }}</button>
<div style="display: flex; align-items: stretch; border-radius: 4px; overflow: hidden; background: #323232">
<button type="button" aria-label="Slower" onClick="{{ bpmDown }}" class="lb-press" style="width: 40px; height: 44px; padding: 0; border: 0; background: #3A3A3A; color: #EDEDED; @@MONO@@; font-size: 18px; font-weight: 700">&#8722;</button>
<div style="height: 44px; padding: 0 12px; display: flex; align-items: center; gap: 8px; @@MONO@@; font-size: 14px"><span style="color: #B0B0B0">BPM</span><span style="font-weight: 700; min-width: 3ch; text-align: right">{{ patBpm }}</span></div>
<button type="button" aria-label="Faster" onClick="{{ bpmUp }}" class="lb-press" style="width: 40px; height: 44px; padding: 0; border: 0; background: #3A3A3A; color: #EDEDED; @@MONO@@; font-size: 18px; font-weight: 700">+</button>
</div>
<button type="button" class="lb-press" onClick="{{ tap }}" style="height: 44px; padding: 0 14px; font-size: 14px; border-radius: 4px; border: 1px solid #777777; background: transparent; color: #EDEDED; font-weight: 600">Tap</button>
<div style="display: flex; align-items: stretch; border-radius: 4px; overflow: hidden; background: #323232">
<button type="button" aria-label="Key down a semitone" onClick="{{ rootDown }}" class="lb-press" style="width: 40px; height: 44px; padding: 0; border: 0; background: #3A3A3A; color: #EDEDED; @@MONO@@; font-size: 18px; font-weight: 700">&#8249;</button>
<div style="height: 44px; padding: 0 12px; display: flex; align-items: center; gap: 8px; @@MONO@@; font-size: 14px"><span style="color: #B0B0B0">KEY</span><span style="font-weight: 700; color: #FFB32C; min-width: 2ch; text-align: center">{{ rootName }}</span></div>
<button type="button" aria-label="Key up a semitone" onClick="{{ rootUp }}" class="lb-press" style="width: 40px; height: 44px; padding: 0; border: 0; background: #3A3A3A; color: #EDEDED; @@MONO@@; font-size: 18px; font-weight: 700">&#8250;</button>
</div>
<div style="display: flex; align-items: stretch; border-radius: 4px; overflow: hidden; background: #323232">
<button type="button" aria-label="Previous scale" onClick="{{ scaleDown }}" class="lb-press" style="width: 40px; height: 44px; padding: 0; border: 0; background: #3A3A3A; color: #EDEDED; @@MONO@@; font-size: 18px; font-weight: 700">&#8249;</button>
<div style="height: 44px; padding: 0 12px; display: flex; align-items: center; gap: 8px; @@MONO@@; font-size: 14px"><span style="color: #B0B0B0">SCALE</span><span style="font-weight: 700; color: #FFB32C; min-width: 17ch; text-align: center">{{ scaleName }}</span></div>
<button type="button" aria-label="Next scale" onClick="{{ scaleUp }}" class="lb-press" style="width: 40px; height: 44px; padding: 0; border: 0; background: #3A3A3A; color: #EDEDED; @@MONO@@; font-size: 18px; font-weight: 700">&#8250;</button>
</div>
<div style="height: 44px; padding: 0 8px; display: flex; align-items: center; gap: 8px; @@MONO@@; font-size: 14px"><span style="color: #B0B0B0">POS</span><span style="font-weight: 700; min-width: 9ch">{{ pos }}</span></div>
<div aria-hidden="true" style="margin-left: auto; height: 44px; padding: 6px 10px; box-sizing: border-box; border-radius: 4px; background: #323232; display: flex; align-items: flex-end; gap: 3px">
<div class="lb-level" style="width: 5px; height: 100%; background: #7EE0B0; animation-play-state: {{ meterState }}; animation-delay: 0s"></div>
<div class="lb-level" style="width: 5px; height: 100%; background: #7EE0B0; animation-play-state: {{ meterState }}; animation-delay: -0.2s"></div>
<div class="lb-level" style="width: 5px; height: 100%; background: #F2E55C; animation-play-state: {{ meterState }}; animation-delay: -0.33s"></div>
<div class="lb-level" style="width: 5px; height: 100%; background: #7EE0B0; animation-play-state: {{ meterState }}; animation-delay: -0.1s"></div>
<div class="lb-level" style="width: 5px; height: 100%; background: #FFB32C; animation-play-state: {{ meterState }}; animation-delay: -0.27s"></div>
<div class="lb-level" style="width: 5px; height: 100%; background: #7EE0B0; animation-play-state: {{ meterState }}; animation-delay: -0.05s"></div>
</div>
</div>
</div>
</header>

<main id="top" style="max-width: 1200px; margin: 0 auto; padding: 0 24px">

<section id="chords" style="padding: 0 0 40px; display: flex; flex-wrap: wrap; gap: 48px; align-items: flex-end">
<div class="lb-rise" style="flex: 1 1 460px; min-width: 0; display: flex; flex-direction: column; gap: 20px">
<div style="align-self: flex-start; background: #FFB32C; color: #1A1A1A; padding: 4px 10px; border-radius: 3px; @@MONO@@; font-size: 12px; font-weight: 700; letter-spacing: 0.06em">CHORD FINDER</div>
<h1 style="margin: 0; @@DISP@@; font-weight: 600; font-size: clamp(38px, 5.6vw, 70px); line-height: 1.06; letter-spacing: -0.03em; text-wrap: balance">Pick a key.<br><span class="lb-wipe" style="background-image: linear-gradient(#FFB32C, #FFB32C); background-repeat: no-repeat; background-size: 100% 100%; color: #1A1A1A; display: inline-block; margin-top: 0.16em; padding: 0.04em 0.16em 0.06em; border-radius: 4px">Get chords that work.</span></h1>
<p style="margin: 0; max-width: 46ch; font-size: 18px; color: #B0B0B0; text-wrap: pretty">Every chord below already belongs to the key you choose, so anything you try will fit. Click a chord to hear it and see which notes to draw in the piano roll.</p>
</div>

<div class="lb-rise2" style="flex: 1 1 480px; min-width: 0; background: #262626; border: 1px solid #3D3D3D; border-radius: 6px; padding: 20px; overflow: hidden; display: flex; flex-direction: column; gap: 18px">
<div style="margin: -20px -20px 0; padding: 8px 12px; background: #FFB32C; color: #1A1A1A; display: flex; align-items: center; gap: 8px; font-size: 13px; font-weight: 700"><span aria-hidden="true" style="width: 10px; height: 10px; border-radius: 2px; background: #1A1A1A"></span><span>Key</span><span style="margin-left: auto; @@MONO@@; font-size: 11px; font-weight: 500">SETS THE WHOLE PAGE</span></div>
<div style="display: flex; flex-direction: column; gap: 10px">
<div style="@@MONO@@; font-size: 12px; letter-spacing: 0.14em; color: #B0B0B0">ROOT NOTE</div>
<div style="display: flex; flex-wrap: wrap; gap: 4px">
<sc-for list="{{ roots }}" as="r" hint-placeholder-count="12">
<button type="button" class="lb-press lb-key" aria-pressed="{{ r.on }}" onClick="{{ r.pick }}" style="border-radius: 4px; border: 1px solid {{ r.bd }}; background: {{ r.bg }}; color: {{ r.fg }}; @@MONO@@; font-weight: 700; font-size: 13px">{{ r.label }}</button>
</sc-for>
</div>
</div>
<div style="display: flex; flex-direction: column; gap: 10px">
<div style="@@MONO@@; font-size: 12px; letter-spacing: 0.14em; color: #B0B0B0">SCALE / MODE</div>
<div style="display: flex; flex-wrap: wrap; gap: 4px">
<sc-for list="{{ scales }}" as="s" hint-placeholder-count="7">
<button type="button" class="lb-press lb-opt" aria-pressed="{{ s.on }}" onClick="{{ s.pick }}" style="border-radius: 4px; border: 1px solid {{ s.bd }}; background: {{ s.bg }}; color: {{ s.fg }}; font-weight: 600; font-size: 14px">{{ s.label }}</button>
</sc-for>
</div>
</div>
<div style="display: flex; flex-wrap: wrap; align-items: baseline; justify-content: space-between; gap: 12px; padding-top: 16px; border-top: 1px solid #3D3D3D">
<div style="@@DISP@@; font-weight: 600; font-size: 22px; letter-spacing: -0.01em">{{ keyName }}</div>
<div style="@@MONO@@; font-size: 15px; color: #FFB32C; letter-spacing: 0.08em">{{ scaleNotes }}</div>
</div>
</div>
</section>

<section aria-label="Chords in this key" style="display: flex; flex-direction: column; gap: 14px; padding-bottom: 96px">
<div style="display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 12px">
<h2 style="margin: 0; font-size: 16px; font-weight: 600">{{ chordsTitle }}</h2>
<div style="display: flex; flex-wrap: wrap; gap: 6px">
<button type="button" class="lb-press lb-opt" aria-pressed="{{ seventhOn }}" onClick="{{ toggleSeventh }}" style="border-radius: 4px; border: 1px solid {{ seventhBd }}; background: {{ seventhBg }}; color: {{ seventhFg }}; font-weight: 500">7th chords</button>
<button type="button" class="lb-press lb-opt" aria-pressed="{{ stackOn }}" onClick="{{ toggleStack }}" style="border-radius: 4px; border: 1px solid {{ stackBd }}; background: {{ stackBg }}; color: {{ stackFg }}; font-weight: 500">House stack: add high root</button>
</div>
</div>

<sc-if value="{{ noChords }}" hint-placeholder-val="{{ false }}">
<div style="padding: 16px; border: 1px dashed #777777; border-radius: 4px; font-size: 15px; color: #B0B0B0">{{ noChordMsg }}</div>
</sc-if>
<sc-if value="{{ hasChords }}" hint-placeholder-val="{{ true }}">
<div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(min(140px, 100%), 1fr)); gap: 6px">
<sc-for list="{{ chords }}" as="c" hint-placeholder-count="7">
<button type="button" class="lb-press" aria-pressed="{{ c.on }}" onClick="{{ c.pick }}" style="text-align: left; padding: 14px; min-height: 124px; border-radius: 4px; border: 1px solid {{ c.bd }}; background: {{ c.bg }}; color: {{ c.fg }}; display: flex; flex-direction: column; justify-content: space-between; gap: 12px">
<span style="@@MONO@@; font-size: 13px; font-weight: 500; color: {{ c.sub }}">{{ c.roman }}</span>
<span style="@@DISP@@; font-weight: 600; font-size: 26px; letter-spacing: -0.02em; line-height: 1">{{ c.name }}</span>
<span style="@@MONO@@; font-size: 12px; color: {{ c.sub }}">{{ c.notes }}</span>
</button>
</sc-for>
</div>
</sc-if>

<div style="background: #262626; border: 1px solid #3D3D3D; border-radius: 6px; padding: 20px; overflow: hidden; display: flex; flex-wrap: wrap; gap: 32px; align-items: stretch">
<div style="flex: 1 1 100%; margin: -20px -20px -12px; padding: 8px 12px; background: #FFB32C; color: #1A1A1A; display: flex; align-items: center; gap: 8px; font-size: 13px; font-weight: 700"><span aria-hidden="true" style="width: 10px; height: 10px; border-radius: 2px; background: #1A1A1A"></span><span>Keyboard</span><span style="margin-left: auto; @@MONO@@; font-size: 11px; font-weight: 500">C3 TO B4</span></div>
<div style="flex: 1 1 260px; min-width: 0; display: flex; flex-direction: column; gap: 14px">
<div style="@@MONO@@; font-size: 12px; letter-spacing: 0.14em; color: #B0B0B0">SELECTED · {{ sel.roman }}</div>
<div style="@@DISP@@; font-weight: 600; font-size: 46px; line-height: 1; letter-spacing: -0.03em">{{ sel.name }}</div>
<div style="display: flex; flex-direction: column; gap: 4px">
<div style="font-size: 13px; color: #B0B0B0">Draw in the piano roll</div>
<div style="@@MONO@@; font-size: 17px; font-weight: 700; color: #FFB32C">{{ sel.midiNotes }}</div>
</div>
<div style="display: flex; flex-direction: column; gap: 4px">
<div style="font-size: 13px; color: #B0B0B0">Bass note</div>
<div style="font-size: 15px"><span style="@@MONO@@; font-weight: 700">{{ sel.bass }}</span> · <span style="@@HL@@">when in doubt, play the bottom note of the chord.</span></div>
</div>
<button type="button" class="lb-press" onClick="{{ playSel }}" style="align-self: flex-start; height: 46px; padding: 0 18px; border-radius: 4px; border: 0; background: #FFB32C; color: #1A1A1A; font-weight: 600; font-size: 15px; display: flex; align-items: center; gap: 10px">
<svg aria-hidden="true" width="12" height="14" viewBox="0 0 12 14"><path d="M0 0l12 7-12 7z" fill="#1A1A1A"/></svg>
<span>{{ sel.playLabel }}</span>
</button>
</div>
<div style="flex: 999 1 520px; min-width: 0; display: flex; flex-direction: column; gap: 10px">
<div role="img" aria-label="Piano keyboard, two octaves from C3, with the selected chord or scale highlighted" style="position: relative; height: 180px; display: flex; gap: 2px">
<sc-for list="{{ whites }}" as="k" hint-placeholder-count="14">
<div class="lb-pk" style="flex: 1 1 0; min-width: 0; background: {{ k.bg }}; border-radius: 0 0 3px 3px; display: flex; align-items: flex-end; justify-content: center; padding-bottom: 8px; @@MONO@@; font-size: 12px; font-weight: 700; color: #1A1A1A">{{ k.label }}</div>
</sc-for>
<sc-for list="{{ blacks }}" as="b" hint-placeholder-count="10">
<div class="lb-pk" style="position: absolute; top: 0; left: {{ b.left }}; width: 4.4%; height: 108px; background: {{ b.bg }}; border: 2px solid #262626; border-top: 0; box-sizing: border-box; border-radius: 0 0 3px 3px; display: flex; align-items: flex-end; justify-content: center; padding-bottom: 6px; @@MONO@@; font-size: 11px; font-weight: 700; color: #1A1A1A">{{ b.label }}</div>
</sc-for>
</div>
<div style="display: flex; justify-content: space-between; @@MONO@@; font-size: 12px; color: #B0B0B0">
<span>C3</span>
<span>C4</span>
<span>B4</span>
</div>
</div>
</div>
</section>

<section id="progressions" style="padding-bottom: 96px; display: flex; flex-direction: column; gap: 28px">
@@H_PROG@@
<sc-if value="{{ noChords }}" hint-placeholder-val="{{ false }}">
<div style="padding: 16px; border: 1px dashed #777777; border-radius: 4px; font-size: 15px; color: #B0B0B0">Progressions need a seven-note scale. Pick one of the modes, or any scale marked &#8220;7 notes, chords&#8221; in the chart below.</div>
</sc-if>
<div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(min(360px, 100%), 1fr)); gap: 8px">
<sc-for list="{{ progs }}" as="p" hint-placeholder-count="6">
<div style="background: #262626; border: 2px solid {{ p.bd }}; border-radius: 6px; padding: 16px; display: flex; flex-direction: column; gap: 14px">
<div style="display: flex; align-items: center; justify-content: space-between; gap: 12px">
<div style="display: flex; flex-direction: column; gap: 2px; min-width: 0">
<div style="font-weight: 600; font-size: 16px">{{ p.title }} <span style="@@MONO@@; font-size: 11px; font-weight: 500; color: #FFB32C">{{ p.tag }}</span></div>
<div style="font-size: 13px; color: #B0B0B0">{{ p.vibe }}</div>
</div>
<button type="button" class="lb-press" aria-label="{{ p.aria }}" onClick="{{ p.play }}" style="flex: none; width: 44px; height: 44px; border-radius: 4px; border: 1px solid #FFB32C; background: transparent; display: flex; align-items: center; justify-content: center">
<svg aria-hidden="true" width="12" height="14" viewBox="0 0 12 14"><path d="M0 0l12 7-12 7z" fill="#FFB32C"/></svg>
</button>
</div>
<div style="display: flex; flex-wrap: wrap; gap: 3px">
<sc-for list="{{ p.steps }}" as="st" hint-placeholder-count="4">
<div style="flex: 1 1 64px; background: #FF8A4C; color: #1A1A1A; border-radius: 3px; padding: 8px 10px; display: flex; flex-direction: column; gap: 2px">
<span style="@@MONO@@; font-size: 12px; font-weight: 500">{{ st.roman }}</span>
<span style="@@DISP@@; font-weight: 600; font-size: 18px; letter-spacing: -0.01em">{{ st.name }}</span>
</div>
</sc-for>
</div>
</div>
</sc-for>
</div>
</section>

<section id="rhythm" style="padding-bottom: 96px; display: flex; flex-direction: column; gap: 28px">
@@H_RHY@@
<div style="background: #262626; border: 1px solid #3D3D3D; border-radius: 6px; padding: 20px; overflow: hidden; display: flex; flex-direction: column; gap: 18px">
<div style="margin: -20px -20px 0; padding: 8px 12px; background: #FF8A4C; color: #1A1A1A; display: flex; align-items: center; gap: 8px; font-size: 13px; font-weight: 700"><span aria-hidden="true" style="width: 10px; height: 10px; border-radius: 2px; background: #1A1A1A"></span><span>Loop builder</span><span style="margin-left: auto; @@MONO@@; font-size: 11px; font-weight: 500">{{ loopLen }}</span></div>
<div style="display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 12px">
<div style="display: flex; flex-wrap: wrap; gap: 4px">
<sc-for list="{{ labChips }}" as="lc" hint-placeholder-count="4">
<div style="min-width: 76px; padding: 8px 12px; border-radius: 3px; background: {{ lc.bg }}; color: #1A1A1A; display: flex; flex-direction: column; gap: 2px; transition: background-color .12s ease"><span style="@@MONO@@; font-size: 12px; font-weight: 500">{{ lc.roman }}</span><span style="@@DISP@@; font-weight: 600; font-size: 18px">{{ lc.name }}</span></div>
</sc-for>
</div>
<div style="display: flex; flex-wrap: wrap; gap: 6px">
<button type="button" class="lb-press" aria-pressed="{{ labDrums }}" onClick="{{ toggleLabDrums }}" style="height: 46px; padding: 0 14px; border-radius: 4px; border: 1px solid {{ ldBd }}; background: {{ ldBg }}; color: {{ ldFg }}; font-size: 14px; font-weight: 600">Drums</button>
<button type="button" class="lb-press" aria-pressed="{{ lab }}" onClick="{{ toggleLab }}" style="height: 46px; padding: 0 18px; border-radius: 4px; border: 1px solid #FFB32C; background: {{ labBg }}; color: {{ labFg }}; font-weight: 600; font-size: 15px">{{ labLabel }}</button>
</div>
</div>
<p style="margin: 0; font-size: 14px; color: #B0B0B0">{{ labNote }} <a href="Drums.dc.html" style="font-weight: 600">New to the grid? Read Rhythm basics on the Drums page.</a></p>
<div style="display: flex; flex-direction: column; gap: 8px">
<div style="@@MONO@@; font-size: 12px; letter-spacing: 0.14em; color: #B0B0B0">CHORD RHYTHM · WHERE THE CHORD HITS INSIDE ONE BAR</div>
<div style="display: flex; flex-wrap: wrap; gap: 4px">
<sc-for list="{{ rhyOpts }}" as="o" hint-placeholder-count="6">
<button type="button" class="lb-press lb-opt" aria-pressed="{{ o.on }}" onClick="{{ o.pick }}" style="border-radius: 4px; border: 1px solid {{ o.bd }}; background: {{ o.bg }}; color: {{ o.fg }}; font-weight: 600">{{ o.label }}</button>
</sc-for>
</div>
<div aria-hidden="true" style="display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); gap: 3px; @@MONO@@; font-size: 12px; color: #B0B0B0"><span>Beat 1</span><span>Beat 2</span><span>Beat 3</span><span>Beat 4</span></div>
<div aria-hidden="true" style="display: grid; grid-template-columns: repeat(16, minmax(0, 1fr)); gap: 3px">
<sc-for list="{{ rhyCells }}" as="x" hint-placeholder-count="16">
<div style="height: 30px; border-radius: 3px; background: {{ x.bg }}; box-shadow: inset 0 0 0 2px {{ x.ring }}"></div>
</sc-for>
</div>
<div style="display: flex; flex-wrap: wrap; gap: 6px 18px; font-size: 13px; color: #B0B0B0">
<span style="display: flex; align-items: center; gap: 6px"><span aria-hidden="true" style="width: 14px; height: 14px; border-radius: 3px; background: #FF8A4C"></span>Chord is struck</span>
<span style="display: flex; align-items: center; gap: 6px"><span aria-hidden="true" style="width: 14px; height: 14px; border-radius: 3px; background: #8A4F30"></span>Still ringing</span>
<span style="display: flex; align-items: center; gap: 6px"><span aria-hidden="true" style="width: 14px; height: 14px; border-radius: 3px; background: #323232"></span>Silence</span>
<span style="display: flex; align-items: center; gap: 6px"><span aria-hidden="true" style="width: 14px; height: 14px; border-radius: 3px; box-shadow: inset 0 0 0 2px #FFFFFF"></span>Playhead</span>
</div>
<div style="font-size: 14px; color: #B0B0B0">This strip is one bar: 16 steps, four per beat. It repeats every bar. {{ rhyNote }}</div>
</div>
<div style="display: flex; flex-direction: column; gap: 8px">
<div style="@@MONO@@; font-size: 12px; letter-spacing: 0.14em; color: #B0B0B0">CHANGE CHORD EVERY · HOW MANY BARS EACH CHORD LASTS</div>
<div style="display: flex; flex-wrap: wrap; gap: 4px">
<sc-for list="{{ chgOpts }}" as="o" hint-placeholder-count="4">
<button type="button" class="lb-press lb-opt" aria-pressed="{{ o.on }}" onClick="{{ o.pick }}" style="border-radius: 4px; border: 1px solid {{ o.bd }}; background: {{ o.bg }}; color: {{ o.fg }}; font-weight: 600">{{ o.label }}</button>
</sc-for>
</div>
<div style="overflow-x: auto"><div aria-hidden="true" style="min-width: 520px; display: grid; grid-template-columns: repeat(8, minmax(0, 1fr)); gap: 3px">
<sc-for list="{{ barMap }}" as="bm" hint-placeholder-count="8">
<div style="height: 44px; border-radius: 3px; background: {{ bm.bg }}; color: #1A1A1A; padding: 4px 8px; box-sizing: border-box; display: flex; flex-direction: column; justify-content: center; box-shadow: inset 0 0 0 2px {{ bm.ring }}"><span style="@@MONO@@; font-size: 11px">{{ bm.bar }}</span><span style="font-size: 13px; font-weight: 700; white-space: nowrap; overflow: hidden">{{ bm.chords }}</span></div>
</sc-for>
</div></div>
<div style="font-size: 14px; color: #B0B0B0">The row above shows the next eight bars and which chord is in each. {{ chgNote }}</div>
</div>
</div>
<h3 style="margin: 0; font-size: 20px; font-weight: 600">How long should a chord last?</h3>
<div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(min(340px, 100%), 1fr)); gap: 8px">
@@RHYCARDS@@</div>
</section>

<section id="melody" style="padding-bottom: 96px; display: flex; flex-direction: column; gap: 28px">
@@H_MEL@@
<div style="background: #262626; border: 1px solid #3D3D3D; border-radius: 6px; padding: 20px; overflow: hidden; display: flex; flex-direction: column; gap: 18px">
<div style="margin: -20px -20px 0; padding: 8px 12px; background: #B9E86A; color: #1A1A1A; display: flex; align-items: center; gap: 8px; font-size: 13px; font-weight: 700"><span aria-hidden="true" style="width: 10px; height: 10px; border-radius: 2px; background: #1A1A1A"></span><span>Melody sketch</span><span style="margin-left: auto; @@MONO@@; font-size: 11px; font-weight: 500">ONE BAR · {{ keyName }}</span></div>
<div style="display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 12px">
<div style="display: flex; flex-direction: column; gap: 8px">
<div style="@@MONO@@; font-size: 12px; letter-spacing: 0.14em; color: #B0B0B0">WRITE A NEW IDEA</div>
<div style="display: flex; flex-wrap: wrap; gap: 4px">
<sc-for list="{{ melGens }}" as="mg" hint-placeholder-count="9">
<button type="button" class="lb-press lb-opt" aria-pressed="{{ mg.on }}" onClick="{{ mg.pick }}" style="border-radius: 4px; border: 1px solid {{ mg.bd }}; background: {{ mg.bg }}; color: {{ mg.fg }}; font-weight: 600">{{ mg.label }}</button>
</sc-for>
</div>
<div style="@@MONO@@; font-size: 12px; letter-spacing: 0.14em; color: #B0B0B0; padding-top: 6px">CHANGE THE ONE YOU HAVE</div>
<div style="display: flex; flex-wrap: wrap; gap: 4px">
<sc-for list="{{ melMods }}" as="mg" hint-placeholder-count="6">
<button type="button" class="lb-press lb-opt" onClick="{{ mg.pick }}" style="border-radius: 4px; border: 1px solid #777777; background: transparent; color: #EDEDED; font-weight: 600">{{ mg.label }}</button>
</sc-for>
</div>
</div>
<button type="button" class="lb-press" aria-pressed="{{ lab }}" onClick="{{ toggleLab }}" style="height: 46px; padding: 0 18px; border-radius: 4px; border: 1px solid #FFB32C; background: {{ labBg }}; color: {{ labFg }}; font-weight: 600; font-size: 15px">{{ labLabel }}</button>
</div>
<p style="margin: 0; font-size: 15px"><span style="@@HL@@">{{ melHow }}</span></p>
<p style="margin: 0; font-size: 14px; color: #B0B0B0">{{ melNote }}</p>
<div style="overflow-x: auto">
<div style="min-width: 560px; display: flex; flex-direction: column; gap: 3px">
<div style="display: flex; gap: 10px"><div style="flex: none; width: 44px"></div><div style="flex: 1 1 0"><div aria-hidden="true" style="display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); gap: 3px; @@MONO@@; font-size: 12px; color: #B0B0B0"><span>Beat 1</span><span>Beat 2</span><span>Beat 3</span><span>Beat 4</span></div></div></div>
<sc-for list="{{ melRows }}" as="mr" hint-placeholder-count="8">
<div style="display: flex; align-items: center; gap: 10px">
<div style="flex: none; width: 44px; @@MONO@@; font-size: 13px; font-weight: 700; color: {{ mr.fg }}">{{ mr.label }}</div>
<div style="flex: 1 1 0; display: grid; grid-template-columns: repeat(16, minmax(0, 1fr)); gap: 3px">
<sc-for list="{{ mr.cells }}" as="x" hint-placeholder-count="16">
<button type="button" aria-label="{{ x.aria }}" aria-pressed="{{ x.on }}" onClick="{{ x.toggle }}" style="height: 30px; padding: 0; border: 0; border-radius: 3px; background: {{ x.bg }}; box-shadow: inset 0 0 0 2px {{ x.ring }}"></button>
</sc-for>
</div>
</div>
</sc-for>
</div>
</div>
</div>
<h3 style="margin: 0; font-size: 20px; font-weight: 600">Writing one</h3>
<div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(min(340px, 100%), 1fr)); gap: 8px">
@@MELCARDS@@</div>
<div style="background: #262626; border: 1px solid #3D3D3D; border-radius: 6px; padding: 22px; display: flex; flex-wrap: wrap; gap: 32px">
<div style="flex: 1 1 260px; min-width: 0; display: flex; flex-direction: column; gap: 10px">
<div style="@@MONO@@; font-size: 12px; letter-spacing: 0.1em; color: #7CC4F5">ADDED</div>
<h3 style="margin: 0; @@DISP@@; font-weight: 600; font-size: 26px; letter-spacing: -0.01em; line-height: 1.1">Seven ways to test a melody</h3>
<p style="margin: 0; font-size: 15px"><span style="@@HL@@">If it fails a test, change one note or one rhythm and test again.</span></p>
</div>
<ol style="flex: 2 1 420px; min-width: 0; margin: 0; padding: 0; list-style: none; display: flex; flex-direction: column; gap: 10px">
@@MELTESTS@@</ol>
</div>
</section>

<section id="midifx" style="padding-bottom: 96px; display: flex; flex-direction: column; gap: 28px">
@@H_FX@@
<div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(min(340px, 100%), 1fr)); gap: 8px">
<article style="background: #262626; border: 1px solid #3D3D3D; border-radius: 6px; overflow: hidden; display: flex; flex-direction: column">
<div style="padding: 8px 12px; background: #FFB32C; color: #1A1A1A; display: flex; align-items: center; gap: 8px; font-size: 13px; font-weight: 700"><span aria-hidden="true" style="width: 10px; height: 10px; border-radius: 2px; background: #1A1A1A"></span><span>Chord</span></div>
<div style="padding: 16px; display: flex; flex-direction: column; gap: 10px"><p style="margin: 0; font-size: 15px">Adds up to six extra notes to every note you play, so one key plays a whole chord.</p><p style="margin: 0; font-size: 14px; color: #B0B0B0">Each Shift knob is one added note, set in semitones above the key you press.</p><p style="margin: 0; font-size: 15px"><span style="@@HL@@">{{ fxChord }}</span></p></div>
</article>
<article style="background: #262626; border: 1px solid #3D3D3D; border-radius: 6px; overflow: hidden; display: flex; flex-direction: column">
<div style="padding: 8px 12px; background: #7EE0B0; color: #1A1A1A; display: flex; align-items: center; gap: 8px; font-size: 13px; font-weight: 700"><span aria-hidden="true" style="width: 10px; height: 10px; border-radius: 2px; background: #1A1A1A"></span><span>Scale</span></div>
<div style="padding: 16px; display: flex; flex-direction: column; gap: 10px"><p style="margin: 0; font-size: 15px">Moves any note that is outside the scale onto a note that is in it. You cannot play a wrong note.</p><p style="margin: 0; font-size: 14px; color: #B0B0B0">Put it after Chord so the added notes are corrected too.</p><p style="margin: 0; font-size: 15px"><span style="@@HL@@">{{ fxScale }}</span></p></div>
</article>
@@FXCARDS@@</div>
<div style="background: #262626; border: 1px solid #3D3D3D; border-radius: 6px; padding: 20px; display: flex; flex-direction: column; gap: 14px">
<div style="@@MONO@@; font-size: 12px; letter-spacing: 0.1em; color: #7CC4F5">ADDED · A CHAIN TO TRY</div>
<div style="display: flex; flex-wrap: wrap; gap: 4px">
<div style="flex: 1 1 150px; padding: 12px; border-radius: 4px; background: #FFB32C; color: #1A1A1A; display: flex; flex-direction: column; gap: 2px"><span style="@@MONO@@; font-size: 12px; font-weight: 700">1</span><span style="font-size: 16px; font-weight: 600">Chord</span><span style="font-size: 13px">One key becomes a chord</span></div>
<div style="flex: 1 1 150px; padding: 12px; border-radius: 4px; background: #7EE0B0; color: #1A1A1A; display: flex; flex-direction: column; gap: 2px"><span style="@@MONO@@; font-size: 12px; font-weight: 700">2</span><span style="font-size: 16px; font-weight: 600">Scale</span><span style="font-size: 13px">Every note pulled into key</span></div>
<div style="flex: 1 1 150px; padding: 12px; border-radius: 4px; background: #7CC4F5; color: #1A1A1A; display: flex; flex-direction: column; gap: 2px"><span style="@@MONO@@; font-size: 12px; font-weight: 700">3</span><span style="font-size: 16px; font-weight: 600">Arpeggiator</span><span style="font-size: 13px">The chord becomes a pattern</span></div>
<div style="flex: 1 1 150px; padding: 12px; border-radius: 4px; background: #EDEDED; color: #1A1A1A; display: flex; flex-direction: column; gap: 2px"><span style="@@MONO@@; font-size: 12px; font-weight: 700">4</span><span style="font-size: 16px; font-weight: 600">Instrument</span><span style="font-size: 13px">Only now is there sound</span></div>
</div>
<p style="margin: 0; font-size: 15px"><span style="@@HL@@">MIDI effects go before the instrument. They change the notes, not the sound.</span></p>
</div>
</section>

<section id="modes" style="padding-bottom: 96px; display: flex; flex-direction: column; gap: 28px">
@@H_MODES@@
<div style="display: flex; flex-wrap: wrap; align-items: center; gap: 12px">
<div style="@@MONO@@; font-size: 12px; letter-spacing: 0.14em; color: #B0B0B0">START FROM</div>
<div style="display: flex; flex-wrap: wrap; gap: 4px">
<sc-for list="{{ roots }}" as="r" hint-placeholder-count="12">
<button type="button" class="lb-press lb-key" aria-pressed="{{ r.on }}" onClick="{{ r.pick }}" style="border-radius: 4px; border: 1px solid {{ r.bd }}; background: {{ r.bg }}; color: {{ r.fg }}; @@MONO@@; font-weight: 700; font-size: 13px">{{ r.label }}</button>
</sc-for>
</div>
</div>
<sc-for list="{{ chartGroups }}" as="cg" hint-placeholder-count="5">
<div style="display: flex; flex-direction: column; gap: 10px">
<div style="display: flex; flex-wrap: wrap; align-items: baseline; gap: 12px">
<h3 style="margin: 0; font-size: 20px; font-weight: 600">{{ cg.title }}</h3>
<span style="font-size: 14px; color: #B0B0B0">{{ cg.note }}</span>
</div>
<div style="border: 1px solid #3D3D3D; border-radius: 6px; overflow: hidden">
<sc-for list="{{ cg.rows }}" as="m" hint-placeholder-count="7">
<div style="display: flex; flex-wrap: wrap; align-items: center; gap: 16px; padding: 10px 16px; background: {{ m.rowBg }}; border-bottom: 1px solid #3D3D3D">
<div style="flex: none; width: 10px; height: 44px; border-radius: 2px; background: {{ m.color }}"></div>
<div style="flex: 1 1 210px; min-width: 0; display: flex; flex-direction: column; gap: 2px">
<div style="@@DISP@@; font-weight: 600; font-size: 19px; letter-spacing: -0.01em">{{ m.name }} <span style="@@MONO@@; font-size: 12px; font-weight: 500; color: #B0B0B0">{{ m.count }}</span></div>
<div style="font-size: 13px; color: #B0B0B0">{{ m.vibe }}</div>
</div>
<div style="flex: 2 1 420px; display: grid; grid-template-columns: repeat(12, minmax(0, 1fr)); gap: 3px">
<sc-for list="{{ m.cells }}" as="n" hint-placeholder-count="12">
<div style="height: 38px; border-radius: 3px; border: 1px solid {{ n.bd }}; background: {{ n.bg }}; color: {{ n.fg }}; display: flex; align-items: center; justify-content: center; @@MONO@@; font-weight: 700; font-size: 13px">{{ n.label }}</div>
</sc-for>
</div>
<button type="button" class="lb-press" aria-label="{{ m.aria }}" aria-pressed="{{ m.on }}" onClick="{{ m.pick }}" style="flex: none; width: 96px; height: 44px; border-radius: 4px; border: 1px solid {{ m.btnBd }}; background: {{ m.btnBg }}; color: {{ m.btnFg }}; font-size: 14px; font-weight: 600">{{ m.btnLabel }}</button>
</div>
</sc-for>
</div>
</div>
</sc-for>
</section>

<section id="drums" style="padding-bottom: 96px; display: flex; flex-direction: column; gap: 28px">
@@H_DRUMS@@
<div style="background: #262626; border: 1px solid #3D3D3D; border-radius: 6px; padding: 20px; overflow: hidden; display: flex; flex-direction: column; gap: 18px">
<div style="margin: -20px -20px 0; padding: 8px 12px; background: #F598B4; color: #1A1A1A; display: flex; align-items: center; gap: 8px; font-size: 13px; font-weight: 700"><span aria-hidden="true" style="width: 10px; height: 10px; border-radius: 2px; background: #1A1A1A"></span><span>Sequencer</span><span style="margin-left: auto; @@MONO@@; font-size: 11px; font-weight: 500">16 STEPS</span></div>
<div style="display: flex; flex-wrap: wrap; gap: 4px">
<sc-for list="{{ pats }}" as="p" hint-placeholder-count="14">
<button type="button" class="lb-press lb-opt" aria-pressed="{{ p.on }}" onClick="{{ p.pick }}" style="border-radius: 4px; border: 1px solid {{ p.bd }}; background: {{ p.bg }}; color: {{ p.fg }}; font-weight: 600">{{ p.label }}</button>
</sc-for>
</div>
<div style="display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 12px">
<div style="display: flex; flex-direction: column; gap: 2px; min-width: 0">
<div style="@@DISP@@; font-weight: 600; font-size: 24px; letter-spacing: -0.01em">{{ patName }} <span style="@@MONO@@; font-size: 14px; font-weight: 500; color: #B0B0B0">{{ patBpm }} BPM</span></div>
<div style="font-size: 14px; color: #B0B0B0">{{ patNote }}</div>
</div>
<button type="button" class="lb-press" aria-pressed="{{ playing }}" onClick="{{ toggleDrums }}" style="height: 46px; padding: 0 18px; border-radius: 4px; border: 1px solid #FFB32C; background: {{ playBg }}; color: {{ playFg }}; font-weight: 600; font-size: 15px">{{ playLabel }}</button>
</div>
<div style="overflow-x: auto">
<div style="min-width: 560px; display: flex; flex-direction: column; gap: 4px">
<div style="display: flex; align-items: center; gap: 10px">
<div style="flex: none; width: 92px"></div>
<div style="flex: 1 1 0; display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); gap: 3px; @@MONO@@; font-size: 12px; color: #B0B0B0">
<span>1</span>
<span>2</span>
<span>3</span>
<span>4</span>
</div>
</div>
<sc-for list="{{ drumRows }}" as="d" hint-placeholder-count="4">
<div style="display: flex; align-items: center; gap: 10px">
<div style="flex: none; width: 92px; height: 36px; box-sizing: border-box; padding: 0 8px; border-radius: 3px; background: {{ d.color }}; color: #1A1A1A; display: flex; align-items: center; font-size: 13px; font-weight: 600">{{ d.name }}</div>
<div style="flex: 1 1 0; display: grid; grid-template-columns: repeat(16, minmax(0, 1fr)); gap: 3px">
<sc-for list="{{ d.steps }}" as="x" hint-placeholder-count="16">
<button type="button" aria-label="{{ x.aria }}" aria-pressed="{{ x.on }}" onClick="{{ x.toggle }}" style="height: 36px; padding: 0; border: 0; border-radius: 3px; background: {{ x.bg }}; box-shadow: inset 0 0 0 2px {{ x.ring }}; transition: background-color .1s ease"></button>
</sc-for>
</div>
</div>
</sc-for>
</div>
</div>
<div style="display: flex; flex-direction: column; gap: 10px; padding-top: 16px; border-top: 1px solid #3D3D3D">
<div style="@@MONO@@; font-size: 12px; letter-spacing: 0.14em; color: #B0B0B0">MIXER</div>
<div style="display: flex; flex-wrap: wrap; gap: 4px">
<sc-for list="{{ strips }}" as="st" hint-placeholder-count="6">
<div style="flex: 1 1 104px; max-width: 170px; background: #2B2B2B; border: 1px solid #3D3D3D; border-radius: 4px; overflow: hidden; display: flex; flex-direction: column">
<div style="padding: 6px 8px; background: {{ st.color }}; color: #1A1A1A; font-size: 13px; font-weight: 700">{{ st.name }}</div>
<div style="height: 168px; padding: 14px 8px 8px; display: flex; justify-content: center; gap: 14px">
<input type="range" min="0" max="100" step="1" value="{{ st.volVal }}" onChange="{{ st.setVol }}" aria-label="{{ st.volAria }}" style="writing-mode: vertical-lr; direction: rtl; width: 28px; height: 100%; margin: 0; accent-color: {{ st.color }}; cursor: pointer">
<div aria-hidden="true" style="width: 10px; height: 100%; background: #1A1A1A; border-radius: 2px; display: flex; align-items: flex-end; overflow: hidden"><div style="width: 100%; height: {{ st.lvl }}; background: {{ st.lvlColor }}; transition: height .26s ease-out"></div></div>
</div>
<div style="text-align: center; @@MONO@@; font-size: 12px; color: #B0B0B0">{{ st.volVal }}</div>
<div style="display: flex; gap: 4px; padding: 8px">
<button type="button" class="lb-press" aria-label="{{ st.muteAria }}" aria-pressed="{{ st.muteOn }}" onClick="{{ st.toggleMute }}" style="flex: 1 1 0; height: 44px; padding: 0; border-radius: 3px; border: 1px solid #777777; background: {{ st.muteBg }}; color: {{ st.muteFg }}; @@MONO@@; font-size: 14px; font-weight: 700">M</button>
<sc-if value="{{ st.hasSolo }}" hint-placeholder-val="{{ true }}">
<button type="button" class="lb-press" aria-label="{{ st.soloAria }}" aria-pressed="{{ st.soloOn }}" onClick="{{ st.toggleSolo }}" style="flex: 1 1 0; height: 44px; padding: 0; border-radius: 3px; border: 1px solid #777777; background: {{ st.soloBg }}; color: {{ st.soloFg }}; @@MONO@@; font-size: 14px; font-weight: 700">S</button>
</sc-if>
</div>
</div>
</sc-for>
</div>
<p style="margin: 0; font-size: 14px; color: #B0B0B0">Faders set each sound&#39;s level. M mutes it, S solos it. The Chords strip controls the chord finder and progressions.</p>
</div>
</div>

<h3 style="margin: 0; font-size: 20px; font-weight: 600">Six ways to build the drums</h3>
<div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(min(340px, 100%), 1fr)); gap: 8px">
@@METHODS@@</div>
</section>

<section id="gridbasics" style="padding-bottom: 96px; display: flex; flex-direction: column; gap: 28px">
@@H_GRID@@
<div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(min(250px, 100%), 1fr)); gap: 8px">
@@GRIDWORDS@@</div>

<div style="background: #262626; border: 1px solid #3D3D3D; border-radius: 6px; padding: 20px; overflow: hidden; display: flex; flex-direction: column; gap: 16px">
<div style="margin: -20px -20px 0; padding: 8px 12px; background: #7CC4F5; color: #1A1A1A; display: flex; align-items: center; gap: 8px; font-size: 13px; font-weight: 700"><span aria-hidden="true" style="width: 10px; height: 10px; border-radius: 2px; background: #1A1A1A"></span><span>The grid</span><span style="margin-left: auto; @@MONO@@; font-size: 11px; font-weight: 500">ONE BAR · {{ gridCells }} STEPS</span></div>
<div style="display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 12px">
<div style="display: flex; flex-wrap: wrap; gap: 4px">
<sc-for list="{{ gridOpts }}" as="o" hint-placeholder-count="6">
<button type="button" class="lb-press lb-opt" aria-pressed="{{ o.on }}" onClick="{{ o.pick }}" style="border-radius: 4px; border: 1px solid {{ o.bd }}; background: {{ o.bg }}; color: {{ o.fg }}; font-weight: 600">{{ o.label }}</button>
</sc-for>
</div>
<button type="button" class="lb-press" onClick="{{ playGridA }}" style="height: 44px; padding: 0 16px; border-radius: 4px; border: 1px solid #FFB32C; background: transparent; color: #FFB32C; font-weight: 600; font-size: 14px">Hear two bars</button>
</div>
<div style="overflow-x: auto"><div style="min-width: 560px; position: relative; display: flex; flex-direction: column; gap: 4px">
<div aria-hidden="true" style="display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); gap: 3px; @@MONO@@; font-size: 12px; color: #B0B0B0"><span>Beat 1</span><span>Beat 2</span><span>Beat 3</span><span>Beat 4</span></div>
<div style="display: flex; gap: 3px">
<sc-for list="{{ gridCellsList }}" as="x" hint-placeholder-count="16">
<div style="flex: 1 1 0; min-width: 0; display: flex; flex-direction: column; gap: 4px"><div style="height: 40px; border-radius: 3px; background: {{ x.bg }}"></div><div style="text-align: center; @@MONO@@; font-size: 12px; font-weight: {{ x.fw }}; color: {{ x.fg }}; min-height: 16px">{{ x.count }}</div></div>
</sc-for>
</div>
<sc-if value="{{ gRunA }}" hint-placeholder-val="{{ false }}">
<div aria-hidden="true" style="position: absolute; top: 20px; height: 40px; left: 0; right: 0; pointer-events: none; overflow: hidden"><div class="lb-run" style="position: absolute; inset: 0; animation-duration: {{ gDur }}; animation-iteration-count: 2"><div style="position: absolute; top: 0; bottom: 0; left: -1px; width: 2px; background: #FFFFFF; box-shadow: 0 0 10px 2px rgba(255, 255, 255, 0.5)"></div></div></div>
</sc-if>
</div></div>
<p style="margin: 0; font-size: 16px">{{ gridWhat }}</p>
<p style="margin: 0; font-size: 14px; color: #B0B0B0">{{ gridUse }}</p>
</div>

<div style="background: #262626; border: 1px solid #3D3D3D; border-radius: 6px; padding: 20px; overflow: hidden; display: flex; flex-direction: column; gap: 16px">
<div style="margin: -20px -20px 0; padding: 8px 12px; background: #F598B4; color: #1A1A1A; display: flex; align-items: center; gap: 8px; font-size: 13px; font-weight: 700"><span aria-hidden="true" style="width: 10px; height: 10px; border-radius: 2px; background: #1A1A1A"></span><span>Syncopation</span><span style="margin-left: auto; @@MONO@@; font-size: 11px; font-weight: 500">COUNTED ON THE 1/16 GRID</span></div>
<p style="margin: 0; font-size: 16px"><span style="@@HL@@">Syncopation means putting notes where the beat is not.</span> The kick marks beats 1, 2, 3 and 4. A syncopated part lands in between and makes you want to move.</p>
<div style="display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 12px">
<div style="display: flex; flex-wrap: wrap; gap: 4px">
<sc-for list="{{ synOpts }}" as="o" hint-placeholder-count="6">
<button type="button" class="lb-press lb-opt" aria-pressed="{{ o.on }}" onClick="{{ o.pick }}" style="border-radius: 4px; border: 1px solid {{ o.bd }}; background: {{ o.bg }}; color: {{ o.fg }}; font-weight: 600">{{ o.label }}</button>
</sc-for>
</div>
<button type="button" class="lb-press" onClick="{{ playGridB }}" style="height: 44px; padding: 0 16px; border-radius: 4px; border: 1px solid #FFB32C; background: transparent; color: #FFB32C; font-weight: 600; font-size: 14px">Hear it over a kick</button>
</div>
<div style="overflow-x: auto"><div style="min-width: 560px; position: relative; display: flex; flex-direction: column; gap: 4px">
<div aria-hidden="true" style="display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); gap: 3px; @@MONO@@; font-size: 12px; color: #B0B0B0"><span>Beat 1</span><span>Beat 2</span><span>Beat 3</span><span>Beat 4</span></div>
<div style="display: flex; gap: 3px">
<sc-for list="{{ synCells }}" as="x" hint-placeholder-count="16">
<div style="flex: 1 1 0; min-width: 0; display: flex; flex-direction: column; gap: 4px"><div style="height: 40px; border-radius: 3px; background: {{ x.bg }}"></div><div style="text-align: center; @@MONO@@; font-size: 12px; font-weight: {{ x.fw }}; color: {{ x.fg }}; min-height: 16px">{{ x.count }}</div></div>
</sc-for>
</div>
<sc-if value="{{ gRunB }}" hint-placeholder-val="{{ false }}">
<div aria-hidden="true" style="position: absolute; top: 20px; height: 40px; left: 0; right: 0; pointer-events: none; overflow: hidden"><div class="lb-run" style="position: absolute; inset: 0; animation-duration: {{ gDur }}; animation-iteration-count: 2"><div style="position: absolute; top: 0; bottom: 0; left: -1px; width: 2px; background: #FFFFFF; box-shadow: 0 0 10px 2px rgba(255, 255, 255, 0.5)"></div></div></div>
</sc-if>
</div></div>
<div style="display: flex; flex-wrap: wrap; gap: 6px 18px; font-size: 13px; color: #B0B0B0">
<span style="display: flex; align-items: center; gap: 6px"><span aria-hidden="true" style="width: 14px; height: 14px; border-radius: 3px; background: #FFB32C"></span>Note on a beat</span>
<span style="display: flex; align-items: center; gap: 6px"><span aria-hidden="true" style="width: 14px; height: 14px; border-radius: 3px; background: #F598B4"></span>Note between beats (syncopated)</span>
<span style="display: flex; align-items: center; gap: 6px"><span aria-hidden="true" style="width: 14px; height: 14px; border-radius: 3px; background: #424242"></span>Where the kick is</span>
</div>
<p style="margin: 0; font-size: 16px">{{ synWhat }}</p>
<p style="margin: 0; font-size: 14px; color: #B0B0B0">Count it out loud: {{ synCount }}</p>
<a href="Chords.dc.html" style="font-weight: 600; font-size: 15px; padding: 8px 0; align-self: flex-start">Try this rhythm on your own chords in the loop builder</a>
</div>

<div style="background: #262626; border: 1px solid #3D3D3D; border-radius: 6px; padding: 20px; overflow: hidden; display: flex; flex-direction: column; gap: 18px">
<div style="margin: -20px -20px 0; padding: 8px 12px; background: #FF8A4C; color: #1A1A1A; display: flex; align-items: center; gap: 8px; font-size: 13px; font-weight: 700"><span aria-hidden="true" style="width: 10px; height: 10px; border-radius: 2px; background: #1A1A1A"></span><span>Chords on the grid</span><span style="margin-left: auto; @@MONO@@; font-size: 11px; font-weight: 500">SAME CHORD, FOUR RHYTHMS</span></div>
<p style="margin: 0; font-size: 16px">The grid is not only for drums. Here is one chord placed four ways, from the coarsest grid to the finest. <span style="@@HL@@">The notes never change. Only where they land does.</span></p>
<sc-for list="{{ cgRows }}" as="cr" hint-placeholder-count="4">
<div style="display: flex; flex-direction: column; gap: 6px">
<div style="display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 10px">
<div style="display: flex; flex-wrap: wrap; align-items: baseline; gap: 10px"><span style="font-size: 16px; font-weight: 600">{{ cr.name }}</span><span style="@@MONO@@; font-size: 12px; color: #FFB32C">{{ cr.grid }}</span></div>
<button type="button" class="lb-press lb-opt" onClick="{{ cr.play }}" style="border-radius: 4px; border: 1px solid #FFB32C; background: transparent; color: #FFB32C; font-weight: 600">Hear it</button>
</div>
<div style="position: relative">
<div aria-hidden="true" style="display: grid; grid-template-columns: repeat(16, minmax(0, 1fr)); gap: 3px">
<sc-for list="{{ cr.cells }}" as="x" hint-placeholder-count="16">
<div style="height: 28px; border-radius: 3px; background: {{ x.bg }}"></div>
</sc-for>
</div>
<sc-if value="{{ cr.run }}" hint-placeholder-val="{{ false }}">
<div aria-hidden="true" style="position: absolute; inset: 0; pointer-events: none; overflow: hidden"><div class="lb-run" style="position: absolute; inset: 0; animation-duration: {{ gDur }}; animation-iteration-count: 2"><div style="position: absolute; top: 0; bottom: 0; left: -1px; width: 2px; background: #FFFFFF; box-shadow: 0 0 10px 2px rgba(255, 255, 255, 0.5)"></div></div></div>
</sc-if>
</div>
<div style="font-size: 14px; color: #B0B0B0">{{ cr.note }}</div>
</div>
</sc-for>
<div style="display: flex; flex-wrap: wrap; gap: 6px 18px; font-size: 13px; color: #B0B0B0">
<span style="display: flex; align-items: center; gap: 6px"><span aria-hidden="true" style="width: 14px; height: 14px; border-radius: 3px; background: #FF8A4C"></span>Chord is struck</span>
<span style="display: flex; align-items: center; gap: 6px"><span aria-hidden="true" style="width: 14px; height: 14px; border-radius: 3px; background: #8A4F30"></span>Still ringing</span>
<span style="display: flex; align-items: center; gap: 6px"><span aria-hidden="true" style="width: 14px; height: 14px; border-radius: 3px; background: #424242"></span>Where the kick is</span>
</div>
<a href="Chords.dc.html" style="font-weight: 600; font-size: 15px; padding: 8px 0; align-self: flex-start">Build a full chord loop with these rhythms on the Chords page</a>
</div>

<h3 style="margin: 0; font-size: 20px; font-weight: 600">Using the grid in Live</h3>
<div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(min(340px, 100%), 1fr)); gap: 8px">
@@GRIDCARDS@@</div>
<div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(min(270px, 100%), 1fr)); gap: 4px">
@@GRIDKEYS@@</div>
<p style="margin: 0; font-size: 14px; color: #B0B0B0">The four grid shortcuts are from memory, so check them in your version of Live.</p>
</section>

<section id="arrange" style="padding-bottom: 96px; display: flex; flex-direction: column; gap: 28px">
@@H_ARR@@
<div style="background: #262626; border: 1px solid #3D3D3D; border-radius: 6px; padding: 20px; overflow-x: auto">
<div role="img" aria-label="Arrangement chart: intro, build, drop, breakdown, build, second drop, outro. Kick and hats run through most sections, bass enters at the drops, everything except chords and vocal drops out in the breakdown." style="min-width: 640px; display: flex; gap: 10px">
<div style="flex: none; width: 92px; display: flex; flex-direction: column; gap: 4px">
<div style="height: 30px"></div>
<sc-for list="{{ lanes }}" as="t" hint-placeholder-count="6">
<div style="height: 30px; box-sizing: border-box; padding: 0 8px; border-radius: 3px; background: {{ t.color }}; color: #1A1A1A; display: flex; align-items: center; font-size: 13px; font-weight: 600">{{ t.name }}</div>
</sc-for>
<div style="height: 64px; display: flex; align-items: flex-end; font-size: 13px; color: #B0B0B0">Energy</div>
</div>
<div style="flex: 1 1 0; position: relative; display: flex; flex-direction: column; gap: 4px">
<div style="height: 30px; display: grid; grid-template-columns: repeat(9, minmax(0, 1fr)); gap: 3px; @@MONO@@; font-size: 12px; color: #B0B0B0; align-items: center">
<span>Intro</span>
<span>Build</span>
<span style="grid-column: span 2; color: #FFB32C; font-weight: 700">Drop</span>
<span>Breakdown</span>
<span>Build</span>
<span style="grid-column: span 2; color: #FFB32C; font-weight: 700">Drop 2</span>
<span>Outro</span>
</div>
<sc-for list="{{ lanes }}" as="t" hint-placeholder-count="6">
<div style="height: 30px; display: grid; grid-template-columns: repeat(9, minmax(0, 1fr)); gap: 3px">
<sc-for list="{{ t.cells }}" as="c" hint-placeholder-count="9">
<div style="border-radius: 3px; background: {{ c.bg }}"></div>
</sc-for>
</div>
</sc-for>
<div style="height: 64px; display: grid; grid-template-columns: repeat(9, minmax(0, 1fr)); gap: 3px; align-items: end">
<sc-for list="{{ energy }}" as="e" hint-placeholder-count="9">
<div style="height: {{ e.h }}; border-radius: 3px 3px 0 0; background: #EDEDED"></div>
</sc-for>
</div>
<div class="lb-sweep" style="position: absolute; top: 30px; bottom: 0; left: 0%; width: 2px; background: #FFFFFF"></div>
</div>
</div>
</div>

<h3 style="margin: 0; font-size: 20px; font-weight: 600">Techniques</h3>
<div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(min(340px, 100%), 1fr)); gap: 8px">
@@TECH@@</div>

<div style="background: #262626; border: 1px solid #3D3D3D; border-radius: 6px; padding: 22px; display: flex; flex-wrap: wrap; gap: 32px">
<div style="flex: 1 1 260px; min-width: 0; display: flex; flex-direction: column; gap: 10px">
<div style="@@MONO@@; font-size: 12px; letter-spacing: 0.1em; color: #FFB32C">LESSON · YOUR NOTES</div>
<h3 style="margin: 0; @@DISP@@; font-weight: 600; font-size: 26px; letter-spacing: -0.01em; line-height: 1.1">Turn your loop into a track in six moves</h3>
<p style="margin: 0; font-size: 15px"><span style="@@HL@@">You can build the whole song from the layers already in your loop.</span></p>
</div>
<ol style="flex: 2 1 420px; min-width: 0; margin: 0; padding: 0; list-style: none; display: flex; flex-direction: column; gap: 10px">
@@ARRLESSON@@</ol>
</div>
</section>

<section id="sections" style="padding-bottom: 96px; display: flex; flex-direction: column; gap: 28px">
@@H_SEC@@
<div style="background: #262626; border: 1px solid #3D3D3D; border-radius: 6px; padding: 20px; overflow: hidden; display: flex; flex-direction: column; gap: 16px">
<div style="margin: -20px -20px 0; padding: 8px 12px; background: #7CC4F5; color: #1A1A1A; display: flex; align-items: center; gap: 8px; font-size: 13px; font-weight: 700"><span aria-hidden="true" style="width: 10px; height: 10px; border-radius: 2px; background: #1A1A1A"></span><span>Build and drop</span><span style="margin-left: auto; @@MONO@@; font-size: 11px; font-weight: 500">4 BARS + DROP · 124 BPM</span></div>
<div style="display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 12px">
<p style="margin: 0; flex: 1 1 320px; font-size: 15px; color: #B0B0B0">Each lane is one thing changing over the build. Press play to hear them together.</p>
<button type="button" class="lb-press" onClick="{{ playBuild }}" style="height: 46px; padding: 0 18px; border-radius: 4px; border: 0; background: #FFB32C; color: #1A1A1A; font-weight: 600; font-size: 15px">{{ buildLabel }}</button>
</div>
<div style="overflow-x: auto"><div role="img" aria-label="Four bars of build-up followed by the drop. Filter and riser climb, the snare roll doubles in speed each bar, the kick drops out for the last bar, then everything returns." style="min-width: 560px; position: relative; display: flex; flex-direction: column; gap: 4px">
<div style="display: flex; gap: 10px"><div style="flex: none; width: 92px"></div><div style="flex: 1 1 0; display: grid; grid-template-columns: repeat(5, minmax(0, 1fr)); @@MONO@@; font-size: 12px; color: #B0B0B0"><span>Bar 1</span><span>Bar 2</span><span>Bar 3</span><span>Bar 4</span><span style="color: #FFB32C; font-weight: 700">Drop</span></div></div>
<div style="display: flex; align-items: center; gap: 10px"><div style="flex: none; width: 92px; height: 26px; box-sizing: border-box; padding: 0 8px; border-radius: 3px; background: #FFB32C; color: #1A1A1A; display: flex; align-items: center; font-size: 12px; font-weight: 600">Kick</div><div style="flex: 1 1 0; position: relative; height: 26px; background: #1F1F1F; border-radius: 3px; overflow: hidden"><div style="position: absolute; top: 3px; bottom: 3px; left: 0.0%; width: calc(2.4% - 2px); background: #FFB32C; border-radius: 2px"></div><div style="position: absolute; top: 3px; bottom: 3px; left: 5.0%; width: calc(2.4% - 2px); background: #FFB32C; border-radius: 2px"></div><div style="position: absolute; top: 3px; bottom: 3px; left: 10.0%; width: calc(2.4% - 2px); background: #FFB32C; border-radius: 2px"></div><div style="position: absolute; top: 3px; bottom: 3px; left: 15.0%; width: calc(2.4% - 2px); background: #FFB32C; border-radius: 2px"></div><div style="position: absolute; top: 3px; bottom: 3px; left: 20.0%; width: calc(2.4% - 2px); background: #FFB32C; border-radius: 2px"></div><div style="position: absolute; top: 3px; bottom: 3px; left: 25.0%; width: calc(2.4% - 2px); background: #FFB32C; border-radius: 2px"></div><div style="position: absolute; top: 3px; bottom: 3px; left: 30.0%; width: calc(2.4% - 2px); background: #FFB32C; border-radius: 2px"></div><div style="position: absolute; top: 3px; bottom: 3px; left: 35.0%; width: calc(2.4% - 2px); background: #FFB32C; border-radius: 2px"></div><div style="position: absolute; top: 3px; bottom: 3px; left: 40.0%; width: calc(2.4% - 2px); background: #FFB32C; border-radius: 2px"></div><div style="position: absolute; top: 3px; bottom: 3px; left: 45.0%; width: calc(2.4% - 2px); background: #FFB32C; border-radius: 2px"></div><div style="position: absolute; top: 3px; bottom: 3px; left: 50.0%; width: calc(2.4% - 2px); background: #FFB32C; border-radius: 2px"></div><div style="position: absolute; top: 3px; bottom: 3px; left: 55.0%; width: calc(2.4% - 2px); background: #FFB32C; border-radius: 2px"></div><div style="position: absolute; top: 3px; bottom: 3px; left: 80.0%; width: calc(2.4% - 2px); background: #FFB32C; border-radius: 2px"></div><div style="position: absolute; top: 3px; bottom: 3px; left: 85.0%; width: calc(2.4% - 2px); background: #FFB32C; border-radius: 2px"></div><div style="position: absolute; top: 3px; bottom: 3px; left: 90.0%; width: calc(2.4% - 2px); background: #FFB32C; border-radius: 2px"></div><div style="position: absolute; top: 3px; bottom: 3px; left: 95.0%; width: calc(2.4% - 2px); background: #FFB32C; border-radius: 2px"></div></div></div>
<div style="display: flex; align-items: center; gap: 10px"><div style="flex: none; width: 92px; height: 26px; box-sizing: border-box; padding: 0 8px; border-radius: 3px; background: #F598B4; color: #1A1A1A; display: flex; align-items: center; font-size: 12px; font-weight: 600">Snare roll</div><div style="flex: 1 1 0; position: relative; height: 26px; background: #1F1F1F; border-radius: 3px; overflow: hidden"><div style="position: absolute; top: 5px; bottom: 5px; left: 0.00%; width: 2px; background: #F598B4"></div><div style="position: absolute; top: 5px; bottom: 5px; left: 5.00%; width: 2px; background: #F598B4"></div><div style="position: absolute; top: 5px; bottom: 5px; left: 10.00%; width: 2px; background: #F598B4"></div><div style="position: absolute; top: 5px; bottom: 5px; left: 15.00%; width: 2px; background: #F598B4"></div><div style="position: absolute; top: 5px; bottom: 5px; left: 20.00%; width: 2px; background: #F598B4"></div><div style="position: absolute; top: 5px; bottom: 5px; left: 22.50%; width: 2px; background: #F598B4"></div><div style="position: absolute; top: 5px; bottom: 5px; left: 25.00%; width: 2px; background: #F598B4"></div><div style="position: absolute; top: 5px; bottom: 5px; left: 27.50%; width: 2px; background: #F598B4"></div><div style="position: absolute; top: 5px; bottom: 5px; left: 30.00%; width: 2px; background: #F598B4"></div><div style="position: absolute; top: 5px; bottom: 5px; left: 32.50%; width: 2px; background: #F598B4"></div><div style="position: absolute; top: 5px; bottom: 5px; left: 35.00%; width: 2px; background: #F598B4"></div><div style="position: absolute; top: 5px; bottom: 5px; left: 37.50%; width: 2px; background: #F598B4"></div><div style="position: absolute; top: 5px; bottom: 5px; left: 40.00%; width: 2px; background: #F598B4"></div><div style="position: absolute; top: 5px; bottom: 5px; left: 41.25%; width: 2px; background: #F598B4"></div><div style="position: absolute; top: 5px; bottom: 5px; left: 42.50%; width: 2px; background: #F598B4"></div><div style="position: absolute; top: 5px; bottom: 5px; left: 43.75%; width: 2px; background: #F598B4"></div><div style="position: absolute; top: 5px; bottom: 5px; left: 45.00%; width: 2px; background: #F598B4"></div><div style="position: absolute; top: 5px; bottom: 5px; left: 46.25%; width: 2px; background: #F598B4"></div><div style="position: absolute; top: 5px; bottom: 5px; left: 47.50%; width: 2px; background: #F598B4"></div><div style="position: absolute; top: 5px; bottom: 5px; left: 48.75%; width: 2px; background: #F598B4"></div><div style="position: absolute; top: 5px; bottom: 5px; left: 50.00%; width: 2px; background: #F598B4"></div><div style="position: absolute; top: 5px; bottom: 5px; left: 51.25%; width: 2px; background: #F598B4"></div><div style="position: absolute; top: 5px; bottom: 5px; left: 52.50%; width: 2px; background: #F598B4"></div><div style="position: absolute; top: 5px; bottom: 5px; left: 53.75%; width: 2px; background: #F598B4"></div><div style="position: absolute; top: 5px; bottom: 5px; left: 55.00%; width: 2px; background: #F598B4"></div><div style="position: absolute; top: 5px; bottom: 5px; left: 56.25%; width: 2px; background: #F598B4"></div><div style="position: absolute; top: 5px; bottom: 5px; left: 57.50%; width: 2px; background: #F598B4"></div><div style="position: absolute; top: 5px; bottom: 5px; left: 58.75%; width: 2px; background: #F598B4"></div><div style="position: absolute; top: 5px; bottom: 5px; left: 60.00%; width: 2px; background: #F598B4"></div><div style="position: absolute; top: 5px; bottom: 5px; left: 60.83%; width: 2px; background: #F598B4"></div><div style="position: absolute; top: 5px; bottom: 5px; left: 61.67%; width: 2px; background: #F598B4"></div><div style="position: absolute; top: 5px; bottom: 5px; left: 62.50%; width: 2px; background: #F598B4"></div><div style="position: absolute; top: 5px; bottom: 5px; left: 63.33%; width: 2px; background: #F598B4"></div><div style="position: absolute; top: 5px; bottom: 5px; left: 64.17%; width: 2px; background: #F598B4"></div><div style="position: absolute; top: 5px; bottom: 5px; left: 65.00%; width: 2px; background: #F598B4"></div><div style="position: absolute; top: 5px; bottom: 5px; left: 65.83%; width: 2px; background: #F598B4"></div><div style="position: absolute; top: 5px; bottom: 5px; left: 66.67%; width: 2px; background: #F598B4"></div><div style="position: absolute; top: 5px; bottom: 5px; left: 67.50%; width: 2px; background: #F598B4"></div><div style="position: absolute; top: 5px; bottom: 5px; left: 68.33%; width: 2px; background: #F598B4"></div><div style="position: absolute; top: 5px; bottom: 5px; left: 69.17%; width: 2px; background: #F598B4"></div><div style="position: absolute; top: 5px; bottom: 5px; left: 70.00%; width: 2px; background: #F598B4"></div><div style="position: absolute; top: 5px; bottom: 5px; left: 70.83%; width: 2px; background: #F598B4"></div><div style="position: absolute; top: 5px; bottom: 5px; left: 71.67%; width: 2px; background: #F598B4"></div><div style="position: absolute; top: 5px; bottom: 5px; left: 72.50%; width: 2px; background: #F598B4"></div><div style="position: absolute; top: 5px; bottom: 5px; left: 73.33%; width: 2px; background: #F598B4"></div><div style="position: absolute; top: 5px; bottom: 5px; left: 74.17%; width: 2px; background: #F598B4"></div><div style="position: absolute; top: 5px; bottom: 5px; left: 75.00%; width: 2px; background: #F598B4"></div><div style="position: absolute; top: 5px; bottom: 5px; left: 75.83%; width: 2px; background: #F598B4"></div><div style="position: absolute; top: 5px; bottom: 5px; left: 76.67%; width: 2px; background: #F598B4"></div><div style="position: absolute; top: 5px; bottom: 5px; left: 77.50%; width: 2px; background: #F598B4"></div><div style="position: absolute; top: 5px; bottom: 5px; left: 78.33%; width: 2px; background: #F598B4"></div><div style="position: absolute; top: 5px; bottom: 5px; left: 79.17%; width: 2px; background: #F598B4"></div></div></div>
<div style="display: flex; align-items: center; gap: 10px"><div style="flex: none; width: 92px; height: 26px; box-sizing: border-box; padding: 0 8px; border-radius: 3px; background: #7EE0B0; color: #1A1A1A; display: flex; align-items: center; font-size: 12px; font-weight: 600">Filter</div><div style="flex: 1 1 0; position: relative; height: 26px; background: #1F1F1F; border-radius: 3px; overflow: hidden"><svg aria-hidden="true" viewBox="0 0 500 26" preserveAspectRatio="none" style="position: absolute; inset: 0; width: 100%; height: 100%"><path d="M0 22 L400 3 L400 3 L500 3" fill="none" stroke="#7EE0B0" stroke-width="2.5" vector-effect="non-scaling-stroke"/></svg></div></div>
<div style="display: flex; align-items: center; gap: 10px"><div style="flex: none; width: 92px; height: 26px; box-sizing: border-box; padding: 0 8px; border-radius: 3px; background: #7CC4F5; color: #1A1A1A; display: flex; align-items: center; font-size: 12px; font-weight: 600">Riser</div><div style="flex: 1 1 0; position: relative; height: 26px; background: #1F1F1F; border-radius: 3px; overflow: hidden"><svg aria-hidden="true" viewBox="0 0 500 26" preserveAspectRatio="none" style="position: absolute; inset: 0; width: 100%; height: 100%"><path d="M0 24 Q300 22 400 2 L400 25 L500 25" fill="none" stroke="#7CC4F5" stroke-width="2.5" vector-effect="non-scaling-stroke"/></svg></div></div>
<div style="display: flex; align-items: center; gap: 10px"><div style="flex: none; width: 92px; height: 26px; box-sizing: border-box; padding: 0 8px; border-radius: 3px; background: #B79CF5; color: #1A1A1A; display: flex; align-items: center; font-size: 12px; font-weight: 600">Reverb send</div><div style="flex: 1 1 0; position: relative; height: 26px; background: #1F1F1F; border-radius: 3px; overflow: hidden"><svg aria-hidden="true" viewBox="0 0 500 26" preserveAspectRatio="none" style="position: absolute; inset: 0; width: 100%; height: 100%"><path d="M0 22 L300 18 L400 3 L400 24 L500 24" fill="none" stroke="#B79CF5" stroke-width="2.5" vector-effect="non-scaling-stroke"/></svg></div></div>
<div style="display: flex; align-items: center; gap: 10px"><div style="flex: none; width: 92px; height: 26px; box-sizing: border-box; padding: 0 8px; border-radius: 3px; background: #FF8A4C; color: #1A1A1A; display: flex; align-items: center; font-size: 12px; font-weight: 600">Bass + hook</div><div style="flex: 1 1 0; position: relative; height: 26px; background: #1F1F1F; border-radius: 3px; overflow: hidden"><div style="position: absolute; top: 3px; bottom: 3px; left: 80.0%; width: calc(20.0% - 2px); background: #FF8A4C; border-radius: 2px"></div></div></div>
<sc-if value="{{ demoOn }}" hint-placeholder-val="{{ false }}">
<div aria-hidden="true" style="position: absolute; top: 22px; bottom: 0; left: 102px; right: 0; pointer-events: none; overflow: hidden; border-radius: 3px">
<div class="lb-fill" style="position: absolute; inset: 0; background: rgba(255, 255, 255, 0.07); transform-origin: left center; animation-duration: {{ demoDur }}"></div>
<div class="lb-dropflash" style="position: absolute; top: 0; bottom: 0; left: 80%; right: 0; background: #FFB32C; opacity: 0; animation-delay: {{ demoDropAt }}"></div>
<div class="lb-run" style="position: absolute; inset: 0; animation-duration: {{ demoDur }}"><div style="position: absolute; top: 0; bottom: 0; left: -1px; width: 2px; background: #FFFFFF; box-shadow: 0 0 12px 2px rgba(255, 255, 255, 0.55)"></div></div>
</div>
</sc-if>
</div></div>
</div>
<div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(min(340px, 100%), 1fr)); gap: 8px; align-items: start">
<div style="background: #262626; border: 1px solid #3D3D3D; border-radius: 6px; overflow: hidden; display: flex; flex-direction: column">
<div style="padding: 8px 12px; background: #B79CF5; color: #1A1A1A; display: flex; align-items: center; gap: 8px; font-size: 13px; font-weight: 700"><span aria-hidden="true" style="width: 10px; height: 10px; border-radius: 2px; background: #1A1A1A"></span><span>Breakdown</span><span style="margin-left: auto; @@MONO@@; font-size: 11px; font-weight: 500">TAKE ENERGY AWAY</span></div>
<div style="padding: 16px; display: flex; flex-direction: column; gap: 12px">
<ol style="margin: 0; padding: 0; list-style: none; display: flex; flex-direction: column; gap: 10px">
<li style="display: flex; gap: 12px"><span style="@@MONO@@; color: #FFB32C; font-weight: 700">1</span><span><strong>Remove the kick and bass.</strong> <span style="color: #B0B0B0">Your notes: strip it down to just the chords.</span></span></li>
<li style="display: flex; gap: 12px"><span style="@@MONO@@; color: #FFB32C; font-weight: 700">2</span><span><strong>Open up the space.</strong> <span style="color: #B0B0B0">Hold the chords long, and turn up the reverb send.</span></span></li>
<li style="display: flex; gap: 12px"><span style="@@MONO@@; color: #FFB32C; font-weight: 700">3</span><span><strong>Feature one thing.</strong> <span style="color: #B0B0B0">A vocal line or the melody on its own.</span></span></li>
<li style="display: flex; gap: 12px"><span style="@@MONO@@; color: #FFB32C; font-weight: 700">4</span><span><strong>Play the chords differently.</strong> <span style="color: #B0B0B0">Your notes: change the rhythm or the harmony here.</span></span></li>
<li style="display: flex; gap: 12px"><span style="@@MONO@@; color: #FFB32C; font-weight: 700">5</span><span><strong>Rebuild in the second half.</strong> <span style="color: #B0B0B0">Bring layers back one at a time, hats first.</span></span></li>
<li style="display: flex; gap: 12px"><span style="@@MONO@@; color: #FFB32C; font-weight: 700">6</span><span><strong>Keep it to 8 or 16 bars.</strong> <span style="color: #B0B0B0">It should end on a phrase boundary.</span></span></li>
</ol>
</div>
</div>
<div style="background: #262626; border: 1px solid #3D3D3D; border-radius: 6px; overflow: hidden; display: flex; flex-direction: column">
<div style="padding: 8px 12px; background: #7CC4F5; color: #1A1A1A; display: flex; align-items: center; gap: 8px; font-size: 13px; font-weight: 700"><span aria-hidden="true" style="width: 10px; height: 10px; border-radius: 2px; background: #1A1A1A"></span><span>Build-up</span><span style="margin-left: auto; @@MONO@@; font-size: 11px; font-weight: 500">WIND THE SPRING</span></div>
<div style="padding: 16px; display: flex; flex-direction: column; gap: 12px">
<ol style="margin: 0; padding: 0; list-style: none; display: flex; flex-direction: column; gap: 10px">
<li style="display: flex; gap: 12px"><span style="@@MONO@@; color: #FFB32C; font-weight: 700">1</span><span><strong>Start a snare roll.</strong> <span style="color: #B0B0B0">Quarter notes, then 8ths, 16ths and 32nds, doubling each bar or two.</span></span></li>
<li style="display: flex; gap: 12px"><span style="@@MONO@@; color: #FFB32C; font-weight: 700">2</span><span><strong>Open a filter.</strong> <span style="color: #B0B0B0">Your notes: Auto Filter on the drum group, cutoff automated upward.</span></span></li>
<li style="display: flex; gap: 12px"><span style="@@MONO@@; color: #FFB32C; font-weight: 700">3</span><span><strong>Add a riser.</strong> <span style="color: #B0B0B0">Noise or a synth note that climbs in pitch and volume.</span></span></li>
<li style="display: flex; gap: 12px"><span style="@@MONO@@; color: #FFB32C; font-weight: 700">4</span><span><strong>Raise the sends.</strong> <span style="color: #B0B0B0">More reverb and delay as the build goes on.</span></span></li>
<li style="display: flex; gap: 12px"><span style="@@MONO@@; color: #FFB32C; font-weight: 700">5</span><span><strong>Empty the last bar.</strong> <span style="color: #B0B0B0">Cut the kick and bass so the low end disappears.</span></span></li>
<li style="display: flex; gap: 12px"><span style="@@MONO@@; color: #FFB32C; font-weight: 700">6</span><span><strong>Leave a gap.</strong> <span style="color: #B0B0B0">A beat of silence, or one vocal word, right before the drop.</span></span></li>
</ol>
</div>
</div>
<div style="background: #262626; border: 1px solid #3D3D3D; border-radius: 6px; overflow: hidden; display: flex; flex-direction: column">
<div style="padding: 8px 12px; background: #FFB32C; color: #1A1A1A; display: flex; align-items: center; gap: 8px; font-size: 13px; font-weight: 700"><span aria-hidden="true" style="width: 10px; height: 10px; border-radius: 2px; background: #1A1A1A"></span><span>Drop</span><span style="margin-left: auto; @@MONO@@; font-size: 11px; font-weight: 500">LET IT GO</span></div>
<div style="padding: 16px; display: flex; flex-direction: column; gap: 12px">
<ol style="margin: 0; padding: 0; list-style: none; display: flex; flex-direction: column; gap: 10px">
<li style="display: flex; gap: 12px"><span style="@@MONO@@; color: #FFB32C; font-weight: 700">1</span><span><strong>Bring everything back on beat 1.</strong> <span style="color: #B0B0B0">Kick, bass and the main hook together.</span></span></li>
<li style="display: flex; gap: 12px"><span style="@@MONO@@; color: #FFB32C; font-weight: 700">2</span><span><strong>Cut the wash dead.</strong> <span style="color: #B0B0B0">Riser and reverb stop on the bar line. Dry hits harder.</span></span></li>
<li style="display: flex; gap: 12px"><span style="@@MONO@@; color: #FFB32C; font-weight: 700">3</span><span><strong>Mark the downbeat.</strong> <span style="color: #B0B0B0">A crash or impact on the first beat.</span></span></li>
<li style="display: flex; gap: 12px"><span style="@@MONO@@; color: #FFB32C; font-weight: 700">4</span><span><strong>Keep the hook simple.</strong> <span style="color: #B0B0B0">The strongest, plainest version of your idea.</span></span></li>
<li style="display: flex; gap: 12px"><span style="@@MONO@@; color: #FFB32C; font-weight: 700">5</span><span><strong>Add one new sound.</strong> <span style="color: #B0B0B0">Something the listener has not heard yet.</span></span></li>
<li style="display: flex; gap: 12px"><span style="@@MONO@@; color: #FFB32C; font-weight: 700">6</span><span><strong>Change something after 8 bars.</strong> <span style="color: #B0B0B0">Your notes: one small change every 8 bars.</span></span></li>
</ol>
</div>
</div>
</div>

<h3 style="margin: 0; font-size: 20px; font-weight: 600">That elastic feel</h3>
<p style="margin: 0; max-width: 62ch; color: #B0B0B0">Tension stretching and then snapping back, like a rubber band. I have read your &#8220;elastic effect&#8221; as that. These are four ways to get it.</p>
<div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(min(270px, 100%), 1fr)); gap: 8px">
@@ELASTIC@@</div>

<h3 style="margin: 0; font-size: 20px; font-weight: 600">Transition effects</h3>
<div style="background: #262626; border: 1px solid #3D3D3D; border-radius: 6px; overflow-x: auto">
<div style="min-width: 640px">
<div style="display: grid; grid-template-columns: 1fr 1.8fr 1.4fr; gap: 14px; padding: 12px 16px; @@MONO@@; font-size: 12px; letter-spacing: 0.1em; color: #B0B0B0"><span>EFFECT</span><span>WHAT IT IS</span><span>WHERE IT GOES</span></div>
@@TRANS@@</div>
</div>
</section>

<section id="automation" style="padding-bottom: 96px; display: flex; flex-direction: column; gap: 28px">
@@H_AUTO@@
<div style="background: #262626; border: 1px solid #3D3D3D; border-radius: 6px; padding: 22px; display: flex; flex-wrap: wrap; gap: 32px">
<div style="flex: 1 1 260px; min-width: 0; display: flex; flex-direction: column; gap: 10px">
<div style="@@MONO@@; font-size: 12px; letter-spacing: 0.1em; color: #FFB32C">YOUR NOTES</div>
<h3 style="margin: 0; @@DISP@@; font-weight: 600; font-size: 26px; letter-spacing: -0.01em; line-height: 1.1">Draw automation in Live</h3>
<p style="margin: 0; font-size: 15px"><span style="@@HL@@">Automation is a change in a control over time that you set up in advance.</span></p>
</div>
<ol style="flex: 2 1 420px; min-width: 0; margin: 0; padding: 0; list-style: none; display: flex; flex-direction: column; gap: 10px">
<li style="display: flex; gap: 12px"><span style="@@MONO@@; color: #FFB32C; font-weight: 700">1</span><span><strong>Press A</strong> <span style="color: #B0B0B0">to open automation view.</span></span></li>
<li style="display: flex; gap: 12px"><span style="@@MONO@@; color: #FFB32C; font-weight: 700">2</span><span><strong>Pick the device</strong> <span style="color: #B0B0B0">from the first drop-down on the track.</span></span></li>
<li style="display: flex; gap: 12px"><span style="@@MONO@@; color: #FFB32C; font-weight: 700">3</span><span><strong>Pick the parameter</strong> <span style="color: #B0B0B0">from the second drop-down, such as the filter frequency.</span></span></li>
<li style="display: flex; gap: 12px"><span style="@@MONO@@; color: #FFB32C; font-weight: 700">4</span><span><strong>Click a start point and an end point</strong> <span style="color: #B0B0B0">on the line, then drag one of them.</span></span></li>
<li style="display: flex; gap: 12px"><span style="@@MONO@@; color: #FFB32C; font-weight: 700">5</span><span><strong>For a fade-out,</strong> <span style="color: #B0B0B0">do the same on the main track with track volume.</span></span></li>
</ol>
</div>
<h3 style="margin: 0; font-size: 20px; font-weight: 600">Five shapes and what they are for</h3>
<div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(min(200px, 100%), 1fr)); gap: 8px">
<div style="background: #262626; border: 1px solid #3D3D3D; border-radius: 6px; padding: 14px; display: flex; flex-direction: column; gap: 8px"><div style="background: #141414; border-radius: 3px; padding: 6px"><svg aria-hidden="true" viewBox="0 0 200 60" preserveAspectRatio="none" style="display: block; width: 100%; height: 60px"><path d="M0 54 L200 6" fill="none" stroke="#FFB32C" stroke-width="2.5" stroke-linejoin="round" vector-effect="non-scaling-stroke"/></svg></div><div style="font-size: 16px; font-weight: 600">Ramp</div><div style="font-size: 14px; color: #B0B0B0">A steady rise. Filter opening across a build.</div></div>
<div style="background: #262626; border: 1px solid #3D3D3D; border-radius: 6px; padding: 14px; display: flex; flex-direction: column; gap: 8px"><div style="background: #141414; border-radius: 3px; padding: 6px"><svg aria-hidden="true" viewBox="0 0 200 60" preserveAspectRatio="none" style="display: block; width: 100%; height: 60px"><path d="M0 54 Q150 54 200 6" fill="none" stroke="#FFB32C" stroke-width="2.5" stroke-linejoin="round" vector-effect="non-scaling-stroke"/></svg></div><div style="font-size: 16px; font-weight: 600">Late rush</div><div style="font-size: 14px; color: #B0B0B0">Slow, then fast at the end. Risers and reverb sends.</div></div>
<div style="background: #262626; border: 1px solid #3D3D3D; border-radius: 6px; padding: 14px; display: flex; flex-direction: column; gap: 8px"><div style="background: #141414; border-radius: 3px; padding: 6px"><svg aria-hidden="true" viewBox="0 0 200 60" preserveAspectRatio="none" style="display: block; width: 100%; height: 60px"><path d="M0 54 L150 6 L150 54 L200 54" fill="none" stroke="#FFB32C" stroke-width="2.5" stroke-linejoin="round" vector-effect="non-scaling-stroke"/></svg></div><div style="font-size: 16px; font-weight: 600">Snap back</div><div style="font-size: 14px; color: #B0B0B0">Rise, then drop to zero on the bar line. The elastic move.</div></div>
<div style="background: #262626; border: 1px solid #3D3D3D; border-radius: 6px; padding: 14px; display: flex; flex-direction: column; gap: 8px"><div style="background: #141414; border-radius: 3px; padding: 6px"><svg aria-hidden="true" viewBox="0 0 200 60" preserveAspectRatio="none" style="display: block; width: 100%; height: 60px"><path d="M0 54 H50 V38 H100 V22 H150 V6 H200" fill="none" stroke="#FFB32C" stroke-width="2.5" stroke-linejoin="round" vector-effect="non-scaling-stroke"/></svg></div><div style="font-size: 16px; font-weight: 600">Steps</div><div style="font-size: 14px; color: #B0B0B0">Jumps at each bar. Bringing layers up section by section.</div></div>
<div style="background: #262626; border: 1px solid #3D3D3D; border-radius: 6px; padding: 14px; display: flex; flex-direction: column; gap: 8px"><div style="background: #141414; border-radius: 3px; padding: 6px"><svg aria-hidden="true" viewBox="0 0 200 60" preserveAspectRatio="none" style="display: block; width: 100%; height: 60px"><path d="M0 30 Q12 6 25 30 Q37 54 50 30 Q62 6 75 30 Q87 54 100 30 Q112 6 125 30 Q137 54 150 30 Q162 6 175 30 Q187 54 200 30" fill="none" stroke="#FFB32C" stroke-width="2.5" stroke-linejoin="round" vector-effect="non-scaling-stroke"/></svg></div><div style="font-size: 16px; font-weight: 600">Wobble</div><div style="font-size: 14px; color: #B0B0B0">Up and down in time. Filter movement on a bass or pad.</div></div>
</div>
<h3 style="margin: 0; font-size: 20px; font-weight: 600">What to automate</h3>
<div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(min(340px, 100%), 1fr)); gap: 8px">
@@AUTOCARDS@@</div>
</section>

<section id="callresponse" style="padding-bottom: 96px; display: flex; flex-direction: column; gap: 28px">
@@H_CALL@@
<div style="background: #262626; border: 1px solid #3D3D3D; border-radius: 6px; padding: 20px; overflow-x: auto">
<div role="img" aria-label="Four bars. The call plays in bars one and two, the response answers in bars three and four." style="min-width: 520px; display: flex; flex-direction: column; gap: 4px">
<div style="display: flex; gap: 10px"><div style="flex: none; width: 92px"></div><div style="flex: 1 1 0; display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); @@MONO@@; font-size: 12px; color: #B0B0B0"><span>Bar 1</span><span>Bar 2</span><span>Bar 3</span><span>Bar 4</span></div></div>
<div style="display: flex; align-items: center; gap: 10px"><div style="flex: none; width: 92px; height: 34px; box-sizing: border-box; padding: 0 8px; border-radius: 3px; background: #F598B4; color: #1A1A1A; display: flex; align-items: center; font-size: 13px; font-weight: 600">Call</div><div style="flex: 1 1 0; display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); gap: 3px"><div style="grid-column: span 2; height: 34px; border-radius: 3px; background: #F598B4; color: #1A1A1A; display: flex; align-items: center; padding: 0 10px; font-size: 13px; font-weight: 600">Asks the question</div><div style="grid-column: span 2; height: 34px; border-radius: 3px; background: #2B2B2B"></div></div></div>
<div style="display: flex; align-items: center; gap: 10px"><div style="flex: none; width: 92px; height: 34px; box-sizing: border-box; padding: 0 8px; border-radius: 3px; background: #7CC4F5; color: #1A1A1A; display: flex; align-items: center; font-size: 13px; font-weight: 600">Response</div><div style="flex: 1 1 0; display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); gap: 3px"><div style="grid-column: span 2; height: 34px; border-radius: 3px; background: #2B2B2B"></div><div style="grid-column: span 2; height: 34px; border-radius: 3px; background: #7CC4F5; color: #1A1A1A; display: flex; align-items: center; padding: 0 10px; font-size: 13px; font-weight: 600">Answers it</div></div></div>
</div>
</div>
<div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(min(340px, 100%), 1fr)); gap: 8px">
@@CALLCARDS@@</div>
<a href="Chords.dc.html" style="font-weight: 600; font-size: 15px; padding: 8px 0; align-self: flex-start">Try it in the melody sketcher on the Chords page</a>
</section>

<section id="process" style="padding-bottom: 96px; display: flex; flex-direction: column; gap: 28px">
@@H_PROC@@
<div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(min(122px, 100%), 1fr)); gap: 4px">
<sc-for list="{{ stages }}" as="g" hint-placeholder-count="9">
<button type="button" class="lb-press" aria-pressed="{{ g.on }}" onClick="{{ g.pick }}" style="text-align: left; padding: 0; border-radius: 4px; border: 2px solid {{ g.bd }}; background: #262626; color: #EDEDED; display: flex; flex-direction: column; overflow: hidden">
<span style="display: block; padding: 6px 8px; background: {{ g.color }}; color: #1A1A1A; font-size: 13px; font-weight: 700">{{ g.num }} {{ g.name }}</span>
<span style="display: flex; flex-direction: column; gap: 3px; padding: 6px">
<sc-for list="{{ g.clips }}" as="cl" hint-placeholder-count="3">
<span style="display: block; padding: 6px 8px; border-radius: 3px; background: #323232; font-size: 12px; line-height: 1.3">{{ cl.t }}</span>
</sc-for>
</span>
</button>
</sc-for>
</div>
<div style="background: #262626; border: 1px solid #3D3D3D; border-radius: 6px; padding: 22px; display: flex; flex-wrap: wrap; gap: 32px">
<div style="flex: 1 1 280px; min-width: 0; display: flex; flex-direction: column; gap: 12px">
<div style="align-self: flex-start; background: {{ stage.color }}; color: #1A1A1A; padding: 4px 10px; border-radius: 3px; @@MONO@@; font-size: 12px; font-weight: 700">STAGE {{ stage.num }} OF 9</div>
<h3 style="margin: 0; @@DISP@@; font-weight: 600; font-size: 30px; letter-spacing: -0.02em; line-height: 1.1">{{ stage.title }}</h3>
<p style="margin: 0; color: #B0B0B0">{{ stage.intro }}</p>
<p style="margin: 0; font-size: 15px"><span style="@@HL@@">{{ stage.tip }}</span></p>
<a href="{{ stage.href }}" style="font-weight: 600; font-size: 15px; padding: 8px 0; align-self: flex-start">{{ stage.linkLabel }}</a>
</div>
<ol style="flex: 2 1 420px; min-width: 0; margin: 0; padding: 0; list-style: none; display: flex; flex-direction: column; gap: 10px">
<sc-for list="{{ stage.steps }}" as="sp" hint-placeholder-count="4">
<li style="display: flex; gap: 12px"><span style="@@MONO@@; color: #FFB32C; font-weight: 700">{{ sp.n }}</span><span>{{ sp.t }}</span></li>
</sc-for>
</ol>
</div>
</section>

<section id="sampling" style="padding-bottom: 96px; display: flex; flex-direction: column; gap: 28px">
@@H_SAMP@@
<div style="background: #262626; border: 1px solid #3D3D3D; border-radius: 6px; padding: 20px; display: flex; flex-direction: column; gap: 14px">
<div style="@@MONO@@; font-size: 12px; letter-spacing: 0.1em; color: #FFB32C">YOUR NOTES · SIMPLER HAS THREE MODES</div>
<div style="display: flex; flex-wrap: wrap; gap: 4px">
<div style="flex: 1 1 200px; padding: 16px; border-radius: 4px; background: #323232; display: flex; flex-direction: column; gap: 4px"><span style="@@DISP@@; font-weight: 600; font-size: 22px; color: #FFB32C">Classic</span><span style="font-size: 14px; color: #B0B0B0">Maps the sample across the keys, so you can play it as notes and chords.</span></div>
<div style="flex: 1 1 200px; padding: 16px; border-radius: 4px; background: #323232; display: flex; flex-direction: column; gap: 4px"><span style="@@DISP@@; font-weight: 600; font-size: 22px; color: #FFB32C">1-Shot</span><span style="font-size: 14px; color: #B0B0B0">Plays the sample once per key press, one note at a time.</span></div>
<div style="flex: 1 1 200px; padding: 16px; border-radius: 4px; background: #323232; display: flex; flex-direction: column; gap: 4px"><span style="@@DISP@@; font-weight: 600; font-size: 22px; color: #FFB32C">Slice</span><span style="font-size: 14px; color: #B0B0B0">Chops the sample into pieces, one per key. Slice by transient, or by beat for even chops.</span></div>
</div>
</div>
<div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(min(340px, 100%), 1fr)); gap: 8px">
@@SAMPCARDS@@</div>
</section>

<section id="acapella" style="padding-bottom: 96px; display: flex; flex-direction: column; gap: 28px">
@@H_ACA@@
<h3 style="margin: 0; font-size: 20px; font-weight: 600">Where acapellas come from</h3>
<div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(min(270px, 100%), 1fr)); gap: 8px">
<div style="background: #262626; border: 1px solid #3D3D3D; border-radius: 6px; overflow: hidden; display: flex; flex-direction: column">
<div style="padding: 8px 12px; background: #7EE0B0; color: #1A1A1A; display: flex; align-items: center; gap: 8px; font-size: 13px; font-weight: 700"><span aria-hidden="true" style="width: 10px; height: 10px; border-radius: 2px; background: #1A1A1A"></span><span>Sample packs</span></div>
<div style="padding: 14px 16px 16px; display: flex; flex-direction: column; gap: 8px"><p style="margin: 0; font-size: 15px">Vocal phrases, hooks and one-shots made to be sampled. Splice has a large vocal section.</p><p style="margin: 0; font-size: 14px; color: #B0B0B0"><strong style="color: #EDEDED">Rights:</strong> Royalty-free. The simplest route for a track you want to release.</p></div>
</div>
<div style="background: #262626; border: 1px solid #3D3D3D; border-radius: 6px; overflow: hidden; display: flex; flex-direction: column">
<div style="padding: 8px 12px; background: #F2E55C; color: #1A1A1A; display: flex; align-items: center; gap: 8px; font-size: 13px; font-weight: 700"><span aria-hidden="true" style="width: 10px; height: 10px; border-radius: 2px; background: #1A1A1A"></span><span>Community acapellas</span></div>
<div style="padding: 14px 16px 16px; display: flex; flex-direction: column; gap: 8px"><p style="margin: 0; font-size: 15px">Full vocals uploaded by singers, such as Looperman&#39;s acapella section.</p><p style="margin: 0; font-size: 14px; color: #B0B0B0"><strong style="color: #EDEDED">Rights:</strong> Each upload has its own terms. Read them, and credit the singer if asked.</p></div>
</div>
<div style="background: #262626; border: 1px solid #3D3D3D; border-radius: 6px; overflow: hidden; display: flex; flex-direction: column">
<div style="padding: 8px 12px; background: #F598B4; color: #1A1A1A; display: flex; align-items: center; gap: 8px; font-size: 13px; font-weight: 700"><span aria-hidden="true" style="width: 10px; height: 10px; border-radius: 2px; background: #1A1A1A"></span><span>Pulled from a song</span></div>
<div style="padding: 14px 16px 16px; display: flex; flex-direction: column; gap: 8px"><p style="margin: 0; font-size: 15px">Separate the vocal from a finished track. Your notes: right-click the clip and use Separate Stems in Live 12.3 or newer.</p><p style="margin: 0; font-size: 14px; color: #B0B0B0"><strong style="color: #EDEDED">Rights:</strong> The song is still someone else&#39;s. Fine for practice and DJ edits you keep to yourself. A release needs clearance.</p></div>
</div>
<div style="background: #262626; border: 1px solid #3D3D3D; border-radius: 6px; overflow: hidden; display: flex; flex-direction: column">
<div style="padding: 8px 12px; background: #7CC4F5; color: #1A1A1A; display: flex; align-items: center; gap: 8px; font-size: 13px; font-weight: 700"><span aria-hidden="true" style="width: 10px; height: 10px; border-radius: 2px; background: #1A1A1A"></span><span>Record your own</span></div>
<div style="padding: 14px 16px 16px; display: flex; flex-direction: column; gap: 8px"><p style="margin: 0; font-size: 15px">Sing or speak a line yourself, or with a friend, using the vocal steps on this page.</p><p style="margin: 0; font-size: 14px; color: #B0B0B0"><strong style="color: #EDEDED">Rights:</strong> Yours. No clearance needed.</p></div>
</div>
</div>

<div style="background: #262626; border: 1px solid #3D3D3D; border-radius: 6px; padding: 22px; display: flex; flex-wrap: wrap; gap: 32px">
<div style="flex: 1 1 260px; min-width: 0; display: flex; flex-direction: column; gap: 10px">
<div style="@@MONO@@; font-size: 12px; letter-spacing: 0.1em; color: #7CC4F5">LESSON · ADDED, WITH YOUR NOTES</div>
<h3 style="margin: 0; @@DISP@@; font-weight: 600; font-size: 26px; letter-spacing: -0.01em; line-height: 1.1">From acapella to hook in seven moves</h3>
<p style="margin: 0; font-size: 15px"><span style="@@HL@@">Get the vocal in time and in key before you chop anything.</span></p>
</div>
<ol style="flex: 2 1 420px; min-width: 0; margin: 0; padding: 0; list-style: none; display: flex; flex-direction: column; gap: 10px">
<li style="display: flex; gap: 12px"><span style="@@MONO@@; color: #FFB32C; font-weight: 700">1</span><span><strong>Drop it on an audio track.</strong> <span style="color: #B0B0B0">Turn Warp on so it follows your tempo.</span></span></li>
<li style="display: flex; gap: 12px"><span style="@@MONO@@; color: #FFB32C; font-weight: 700">2</span><span><strong>Line it up.</strong> <span style="color: #B0B0B0">Find the first clear word and move the clip so that word lands on beat 1.</span></span></li>
<li style="display: flex; gap: 12px"><span style="@@MONO@@; color: #FFB32C; font-weight: 700">3</span><span><strong>Find its key.</strong> <span style="color: #B0B0B0">Put Tuner on the track to read the notes, then set the same key in the chord finder.</span></span></li>
<li style="display: flex; gap: 12px"><span style="@@MONO@@; color: #FFB32C; font-weight: 700">4</span><span><strong>Or move it to your key.</strong> <span style="color: #B0B0B0">Transpose the clip up or down in semitones until it sits with your chords.</span></span></li>
<li style="display: flex; gap: 12px"><span style="@@MONO@@; color: #FFB32C; font-weight: 700">5</span><span><strong>Pick the best phrase.</strong> <span style="color: #B0B0B0">One line, or even one word, is enough for a hook. Loop it with Cmd L.</span></span></li>
<li style="display: flex; gap: 12px"><span style="@@MONO@@; color: #FFB32C; font-weight: 700">6</span><span><strong>Chop it.</strong> <span style="color: #B0B0B0">Cut the phrase into pieces on the timeline, or drop it in Simpler and use Slice mode.</span></span></li>
<li style="display: flex; gap: 12px"><span style="@@MONO@@; color: #FFB32C; font-weight: 700">7</span><span><strong>Build a pattern.</strong> <span style="color: #B0B0B0">Play or draw the slices as a rhythm, repeat it, and consolidate with Cmd J.</span></span></li>
</ol>
</div>

<h3 style="margin: 0; font-size: 20px; font-weight: 600">Things to do with a vocal chop</h3>
<div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(min(340px, 100%), 1fr)); gap: 8px">
@@ACACARDS@@</div>

<h3 style="margin: 0; font-size: 20px; font-weight: 600">Where it goes in the track</h3>
<div style="background: #262626; border: 1px solid #3D3D3D; border-radius: 6px; overflow-x: auto">
<div style="min-width: 600px">
<div style="display: grid; grid-template-columns: 1fr 2.4fr; gap: 14px; padding: 12px 16px; @@MONO@@; font-size: 12px; letter-spacing: 0.1em; color: #B0B0B0"><span>SECTION</span><span>WHAT THE VOCAL DOES</span></div>
@@ACAROWS@@</div>
</div>
</section>

<section id="vocals" style="padding-bottom: 96px; display: flex; flex-direction: column; gap: 28px">
@@H_VOX@@
<div style="background: #262626; border: 1px solid #3D3D3D; border-radius: 6px; padding: 20px; display: flex; flex-direction: column; gap: 14px">
<div style="@@MONO@@; font-size: 12px; letter-spacing: 0.1em; color: #FFB32C">YOUR NOTES · VOCAL CHAIN, LEFT TO RIGHT</div>
<div style="display: flex; flex-wrap: wrap; gap: 4px">
<div style="flex: 1 1 150px; padding: 12px; border-radius: 4px; background: #7CC4F5; color: #1A1A1A; display: flex; flex-direction: column; gap: 2px"><span style="@@MONO@@; font-size: 12px; font-weight: 700">1</span><span style="font-size: 16px; font-weight: 600">Auto Shift</span><span style="font-size: 13px">Pitch correction, set to the song key</span></div>
<div style="flex: 1 1 150px; padding: 12px; border-radius: 4px; background: #7EE0B0; color: #1A1A1A; display: flex; flex-direction: column; gap: 2px"><span style="@@MONO@@; font-size: 12px; font-weight: 700">2</span><span style="font-size: 16px; font-weight: 600">EQ Eight</span><span style="font-size: 13px">High-pass the lows, shelf up the highs</span></div>
<div style="flex: 1 1 150px; padding: 12px; border-radius: 4px; background: #F2E55C; color: #1A1A1A; display: flex; flex-direction: column; gap: 2px"><span style="@@MONO@@; font-size: 12px; font-weight: 700">3</span><span style="font-size: 16px; font-weight: 600">Compressor</span><span style="font-size: 13px">Threshold down, output up</span></div>
<div style="flex: 1 1 150px; padding: 12px; border-radius: 4px; background: #FF8A4C; color: #1A1A1A; display: flex; flex-direction: column; gap: 2px"><span style="@@MONO@@; font-size: 12px; font-weight: 700">4</span><span style="font-size: 16px; font-weight: 600">Delay</span><span style="font-size: 13px">Ping pong, mixed in with dry/wet</span></div>
<div style="flex: 1 1 150px; padding: 12px; border-radius: 4px; background: #F598B4; color: #1A1A1A; display: flex; flex-direction: column; gap: 2px"><span style="@@MONO@@; font-size: 12px; font-weight: 700">5</span><span style="font-size: 16px; font-weight: 600">Reverb</span><span style="font-size: 13px">Longer decay for more space</span></div>
</div>
<p style="margin: 0; font-size: 15px"><span style="@@HL@@">Build the chain once, then hold Option and drag each device onto the other vocal tracks.</span></p>
</div>
<div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(min(340px, 100%), 1fr)); gap: 8px">
@@VOXCARDS@@</div>
</section>

<section id="mix" style="padding-bottom: 96px; display: flex; flex-direction: column; gap: 28px">
@@H_MIX@@
<div style="background: #262626; border: 1px solid #3D3D3D; border-radius: 6px; padding: 20px; overflow: hidden; display: flex; flex-direction: column; gap: 16px">
<div style="margin: -20px -20px 0; padding: 8px 12px; background: #7EE0B0; color: #1A1A1A; display: flex; align-items: center; gap: 8px; font-size: 13px; font-weight: 700"><span aria-hidden="true" style="width: 10px; height: 10px; border-radius: 2px; background: #1A1A1A"></span><span>Mixer</span><span style="margin-left: auto; @@MONO@@; font-size: 11px; font-weight: 500">DEMO LOOP · A MINOR · 124 BPM · {{ mxPos }}</span></div>
<div style="display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 12px">
<p style="margin: 0; flex: 1 1 360px; font-size: 15px; color: #B0B0B0">Eight parts playing a four-bar loop. Drag a fader, press M to mute or S to solo, and raise the A and B sends to add reverb and delay.</p>
<div style="display: flex; flex-wrap: wrap; gap: 6px">
<button type="button" class="lb-press" onClick="{{ mxReset }}" style="height: 46px; padding: 0 14px; border-radius: 4px; border: 1px solid #777777; background: transparent; color: #EDEDED; font-size: 14px; font-weight: 600">Reset</button>
<button type="button" class="lb-press" aria-pressed="{{ mxOn }}" onClick="{{ mxToggle }}" style="height: 46px; padding: 0 18px; border-radius: 4px; border: 1px solid #FFB32C; background: {{ mxBg }}; color: {{ mxFg }}; font-weight: 600; font-size: 15px">{{ mxLabel }}</button>
</div>
</div>
<div style="overflow-x: auto">
<div style="min-width: 1100px; display: grid; grid-template-columns: repeat(11, minmax(0, 1fr)); gap: 4px">
<sc-for list="{{ tracks }}" as="tr" hint-placeholder-count="11">
<div style="border-radius: 4px; border: 2px solid {{ tr.bd }}; background: #2B2B2B; display: flex; flex-direction: column; overflow: hidden">
<button type="button" aria-pressed="{{ tr.on }}" aria-label="{{ tr.aria }}" onClick="{{ tr.pick }}" style="height: 34px; padding: 0 8px; border: 0; background: {{ tr.color }}; color: #1A1A1A; font-size: 13px; font-weight: 700; text-align: left; white-space: nowrap; overflow: hidden; text-overflow: ellipsis">{{ tr.name }}</button>
<div style="height: 64px; padding: 8px 8px 0; display: flex; flex-direction: column; gap: 4px">
<sc-if value="{{ tr.hasSends }}" hint-placeholder-val="{{ true }}">
<label style="display: flex; align-items: center; gap: 6px; @@MONO@@; font-size: 11px; color: #B0B0B0"><span>A</span><input type="range" min="0" max="100" step="1" value="{{ tr.saVal }}" onChange="{{ tr.setA }}" aria-label="{{ tr.aAria }}" style="flex: 1 1 0; min-width: 0; height: 24px; margin: 0; accent-color: #D8B48A; cursor: pointer"></label>
<label style="display: flex; align-items: center; gap: 6px; @@MONO@@; font-size: 11px; color: #B0B0B0"><span>B</span><input type="range" min="0" max="100" step="1" value="{{ tr.sbVal }}" onChange="{{ tr.setB }}" aria-label="{{ tr.bAria }}" style="flex: 1 1 0; min-width: 0; height: 24px; margin: 0; accent-color: #E8D94A; cursor: pointer"></label>
</sc-if>
<sc-if value="{{ tr.noSends }}" hint-placeholder-val="{{ false }}">
<div style="@@MONO@@; font-size: 11px; color: #B0B0B0; line-height: 1.4">{{ tr.kind }}</div>
</sc-if>
</div>
<div style="height: 150px; padding: 6px 8px 8px; display: flex; justify-content: center; gap: 12px">
<input type="range" min="0" max="100" step="1" value="{{ tr.volVal }}" onChange="{{ tr.setVol }}" aria-label="{{ tr.vAria }}" style="writing-mode: vertical-lr; direction: rtl; width: 26px; height: 100%; margin: 0; accent-color: {{ tr.color }}; cursor: pointer">
<div aria-hidden="true" style="width: 8px; height: 100%; background: #1A1A1A; border-radius: 2px; display: flex; align-items: flex-end; overflow: hidden"><div style="width: 100%; height: {{ tr.lvl }}; background: {{ tr.lvlColor }}; transition: height .22s ease-out"></div></div>
</div>
<div style="text-align: center; @@MONO@@; font-size: 12px; color: #B0B0B0">{{ tr.volVal }}</div>
<div style="display: flex; gap: 3px; padding: 6px">
<button type="button" class="lb-press" aria-label="{{ tr.mAria }}" aria-pressed="{{ tr.mOn }}" onClick="{{ tr.toggleM }}" style="flex: 1 1 0; height: 36px; padding: 0; border-radius: 3px; border: 1px solid #777777; background: {{ tr.mBg }}; color: {{ tr.mFg }}; @@MONO@@; font-size: 13px; font-weight: 700">M</button>
<sc-if value="{{ tr.hasSends }}" hint-placeholder-val="{{ true }}">
<button type="button" class="lb-press" aria-label="{{ tr.sAria }}" aria-pressed="{{ tr.sOn }}" onClick="{{ tr.toggleS }}" style="flex: 1 1 0; height: 36px; padding: 0; border-radius: 3px; border: 1px solid #777777; background: {{ tr.sBg }}; color: {{ tr.sFg }}; @@MONO@@; font-size: 13px; font-weight: 700">S</button>
</sc-if>
</div>
</div>
</sc-for>
</div>
</div>
<div style="display: flex; flex-direction: column; gap: 8px">
<div style="@@MONO@@; font-size: 12px; letter-spacing: 0.14em; color: #B0B0B0">TRY THIS WHILE IT PLAYS</div>
<div style="display: flex; flex-wrap: wrap; gap: 4px">
<sc-for list="{{ mxTries }}" as="o" hint-placeholder-count="5">
<button type="button" class="lb-press lb-opt" onClick="{{ o.pick }}" style="border-radius: 4px; border: 1px solid #777777; background: transparent; color: #EDEDED; font-weight: 600">{{ o.label }}</button>
</sc-for>
</div>
<p style="margin: 0; font-size: 15px"><span style="@@HL@@">{{ mxTip }}</span></p>
</div>
</div>
<div style="background: #262626; border: 1px solid #3D3D3D; border-radius: 6px; padding: 22px; overflow: hidden; display: flex; flex-direction: column; gap: 18px">
<div style="margin: -22px -22px 0; padding: 8px 12px; background: {{ trk.color }}; color: #1A1A1A; display: flex; align-items: center; gap: 8px; font-size: 13px; font-weight: 700"><span aria-hidden="true" style="width: 10px; height: 10px; border-radius: 2px; background: #1A1A1A"></span><span>{{ trk.name }}</span><span style="margin-left: auto; @@MONO@@; font-size: 11px; font-weight: 500">DEVICE VIEW</span></div>
<div style="display: flex; flex-wrap: wrap; align-items: baseline; gap: 12px">
<div style="background: {{ trk.color }}; color: #1A1A1A; padding: 4px 10px; border-radius: 3px; font-size: 14px; font-weight: 700">{{ trk.name }}</div>
<div style="font-size: 16px">{{ trk.role }}</div>
</div>
<div style="display: flex; flex-direction: column; gap: 8px">
<div style="@@MONO@@; font-size: 12px; letter-spacing: 0.14em; color: #B0B0B0">DEVICE CHAIN, LEFT TO RIGHT</div>
<div style="display: flex; flex-wrap: wrap; gap: 4px">
<sc-for list="{{ trk.chain }}" as="dv" hint-placeholder-count="4">
<div style="flex: 1 1 200px; max-width: 320px; background: #323232; border-top: 3px solid {{ trk.color }}; border-radius: 3px; padding: 12px; display: flex; flex-direction: column; gap: 4px">
<div style="display: flex; align-items: baseline; justify-content: space-between; gap: 8px"><span style="font-size: 16px; font-weight: 600">{{ dv.name }}</span><span style="@@MONO@@; font-size: 11px; color: {{ dv.srcColor }}">{{ dv.src }}</span></div>
<div style="font-size: 14px; color: #B0B0B0">{{ dv.why }}</div>
</div>
</sc-for>
</div>
</div>
<div style="display: flex; flex-wrap: wrap; gap: 24px">
<div style="flex: 1 1 240px; min-width: 0; display: flex; flex-direction: column; gap: 4px"><div style="@@MONO@@; font-size: 12px; letter-spacing: 0.14em; color: #B0B0B0">LEVEL</div><div style="font-size: 15px">{{ trk.level }}</div></div>
<div style="flex: 1 1 240px; min-width: 0; display: flex; flex-direction: column; gap: 4px"><div style="@@MONO@@; font-size: 12px; letter-spacing: 0.14em; color: #B0B0B0">SENDS</div><div style="font-size: 15px">{{ trk.sends }}</div></div>
<div style="flex: 1 1 240px; min-width: 0; display: flex; flex-direction: column; gap: 4px"><div style="@@MONO@@; font-size: 12px; letter-spacing: 0.14em; color: #B0B0B0">REMEMBER</div><div style="font-size: 15px"><span style="@@HL@@">{{ trk.tip }}</span></div></div>
</div>
</div>
</section>

<section id="eq" style="padding-bottom: 96px; display: flex; flex-direction: column; gap: 28px">
@@H_EQ@@
<div style="background: #262626; border: 1px solid #3D3D3D; border-radius: 6px; padding: 20px; overflow: hidden; display: flex; flex-direction: column; gap: 16px">
<div style="margin: -20px -20px 0; padding: 8px 12px; background: {{ eqColor }}; color: #1A1A1A; display: flex; align-items: center; gap: 8px; font-size: 13px; font-weight: 700"><span aria-hidden="true" style="width: 10px; height: 10px; border-radius: 2px; background: #1A1A1A"></span><span>EQ: {{ eqName }}</span><span style="margin-left: auto; @@MONO@@; font-size: 11px; font-weight: 500">STARTING POINT</span></div>
<div style="display: flex; flex-wrap: wrap; gap: 4px">
<sc-for list="{{ eqOpts }}" as="o" hint-placeholder-count="8">
<button type="button" class="lb-press lb-opt" aria-pressed="{{ o.on }}" onClick="{{ o.pick }}" style="border-radius: 4px; border: 1px solid {{ o.bd }}; background: {{ o.bg }}; color: {{ o.fg }}; font-weight: 600">{{ o.label }}</button>
</sc-for>
</div>
<div style="display: flex; flex-wrap: wrap; gap: 24px">
<div style="flex: 2 1 420px; min-width: 0; display: flex; flex-direction: column; gap: 6px">
<div style="background: #141414; border-radius: 3px; padding: 8px"><svg role="img" aria-label="Suggested EQ curve for the selected track, from 20 hertz to 20 kilohertz" viewBox="0 0 400 120" preserveAspectRatio="none" style="display: block; width: 100%; height: 160px"><path d="M0 60 H400" stroke="#3D3D3D" stroke-width="1" stroke-dasharray="4 5" vector-effect="non-scaling-stroke"/><path d="{{ eqPath }}" fill="none" stroke="{{ eqColor }}" stroke-width="2.5" stroke-linejoin="round" vector-effect="non-scaling-stroke"/></svg></div>
<div style="display: flex; justify-content: space-between; @@MONO@@; font-size: 11px; color: #B0B0B0"><span>20 Hz</span><span>200</span><span>2 k</span><span>20 k</span></div>
</div>
<ol style="flex: 1 1 300px; min-width: 0; margin: 0; padding: 0; list-style: none; display: flex; flex-direction: column; gap: 10px">
<sc-for list="{{ eqMoves }}" as="mv" hint-placeholder-count="4">
<li style="display: flex; gap: 12px"><span style="flex: none; min-width: 8ch; @@MONO@@; color: #FFB32C; font-weight: 700; font-size: 14px">{{ mv.f }}</span><span><strong>{{ mv.a }}</strong> <span style="color: #B0B0B0">{{ mv.w }}</span></span></li>
</sc-for>
</ol>
</div>
<p style="margin: 0; font-size: 14px; color: #B0B0B0">These are common starting points, not rules. Move each band while the whole track plays and stop when it sounds right.</p>
</div>
<h3 style="margin: 0; font-size: 20px; font-weight: 600">Letting the mix breathe</h3>
<div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(min(340px, 100%), 1fr)); gap: 8px">
@@BREATHE@@</div>
</section>

<section id="plugins" style="padding-bottom: 96px; display: flex; flex-direction: column; gap: 28px">
@@H_PLUG@@
<div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(min(340px, 100%), 1fr)); gap: 8px">
@@PLUGCARDS@@</div>
<div style="background: #262626; border: 1px solid #3D3D3D; border-radius: 6px; overflow-x: auto">
<div style="min-width: 560px">
<div style="display: grid; grid-template-columns: 1fr 1.3fr 1.3fr; gap: 12px; padding: 12px 16px; @@MONO@@; font-size: 12px; letter-spacing: 0.1em; color: #B0B0B0"><span>JOB</span><span>FREE PLUGIN TO TRY</span><span>LIVE DEVICE YOU ALREADY HAVE</span></div>
<div style="display: grid; grid-template-columns: 1fr 1.3fr 1.3fr; gap: 12px; padding: 12px 16px; border-top: 1px solid #3D3D3D; align-items: center"><span style="font-size: 14px; color: #B0B0B0">Synth</span><span style="font-weight: 600">Surge XT or Vital</span><span style="@@MONO@@; font-size: 13px; color: #FFB32C">Live&#39;s own synths</span></div>
<div style="display: grid; grid-template-columns: 1fr 1.3fr 1.3fr; gap: 12px; padding: 12px 16px; border-top: 1px solid #3D3D3D; align-items: center"><span style="font-size: 14px; color: #B0B0B0">EQ</span><span style="font-weight: 600">TDR Nova</span><span style="@@MONO@@; font-size: 13px; color: #FFB32C">EQ Eight</span></div>
<div style="display: grid; grid-template-columns: 1fr 1.3fr 1.3fr; gap: 12px; padding: 12px 16px; border-top: 1px solid #3D3D3D; align-items: center"><span style="font-size: 14px; color: #B0B0B0">Compressor</span><span style="font-weight: 600">TDR Kotelnikov</span><span style="@@MONO@@; font-size: 13px; color: #FFB32C">Compressor</span></div>
<div style="display: grid; grid-template-columns: 1fr 1.3fr 1.3fr; gap: 12px; padding: 12px 16px; border-top: 1px solid #3D3D3D; align-items: center"><span style="font-size: 14px; color: #B0B0B0">Limiter</span><span style="font-weight: 600">Limited-Z</span><span style="@@MONO@@; font-size: 13px; color: #FFB32C">Limiter</span></div>
<div style="display: grid; grid-template-columns: 1fr 1.3fr 1.3fr; gap: 12px; padding: 12px 16px; border-top: 1px solid #3D3D3D; align-items: center"><span style="font-size: 14px; color: #B0B0B0">Reverb</span><span style="font-weight: 600">Valhalla Supermassive</span><span style="@@MONO@@; font-size: 13px; color: #FFB32C">Reverb</span></div>
<div style="display: grid; grid-template-columns: 1fr 1.3fr 1.3fr; gap: 12px; padding: 12px 16px; border-top: 1px solid #3D3D3D; align-items: center"><span style="font-size: 14px; color: #B0B0B0">Pitch correction</span><span style="font-weight: 600">Graillon 3 Free Edition</span><span style="@@MONO@@; font-size: 13px; color: #FFB32C">Auto Shift</span></div>
<div style="display: grid; grid-template-columns: 1fr 1.3fr 1.3fr; gap: 12px; padding: 12px 16px; border-top: 1px solid #3D3D3D; align-items: center"><span style="font-size: 14px; color: #B0B0B0">Saturation</span><span style="font-weight: 600">IVGI</span><span style="@@MONO@@; font-size: 13px; color: #FFB32C">Saturator</span></div>
</div>
</div>
<p style="margin: 0; font-size: 14px; color: #B0B0B0">Free picks are from Bedroom Producers Blog&#39;s 2026 list. Check each developer&#39;s site for the current download.</p>
</section>

<section id="gear" style="padding-bottom: 96px; display: flex; flex-direction: column; gap: 28px">
@@H_GEAR@@
<div style="background: #262626; border: 1px solid #3D3D3D; border-radius: 6px; padding: 22px; display: flex; flex-wrap: wrap; gap: 32px">
<div style="flex: 1 1 300px; min-width: 0; display: flex; flex-direction: column; gap: 12px">
<div style="@@MONO@@; font-size: 12px; letter-spacing: 0.1em; color: #7CC4F5">ADDED · FROM THE HICHORD MANUAL</div>
<h3 style="margin: 0; @@DISP@@; font-weight: 600; font-size: 28px; letter-spacing: -0.02em; line-height: 1.1">HiChord: the chord finder as a hardware box</h3>
<p style="margin: 0; color: #B0B0B0">Seven buttons play the seven chords of the key and scale you set, and a joystick changes each chord&#39;s colour. It is the same idea as the chord row at the top of this page.</p>
<p style="margin: 0; font-size: 15px"><span style="@@HL@@">Set HiChord to the key you picked above and its seven buttons match the seven chord cards.</span></p>
<div style="display: flex; flex-wrap: wrap; gap: 4px">
<span style="padding: 8px 12px; border-radius: 3px; background: #323232; font-size: 14px">12 keys</span>
<span style="padding: 8px 12px; border-radius: 3px; background: #323232; font-size: 14px">10 scales</span>
<span style="padding: 8px 12px; border-radius: 3px; background: #323232; font-size: 14px">USB-C MIDI</span>
<span style="padding: 8px 12px; border-radius: 3px; background: #323232; font-size: 14px">USB audio</span>
<span style="padding: 8px 12px; border-radius: 3px; background: #323232; font-size: 14px">6-track looper</span>
</div>
</div>
<ol style="flex: 2 1 420px; min-width: 0; margin: 0; padding: 0; list-style: none; display: flex; flex-direction: column; gap: 10px">
@@GEARLIST@@</ol>
</div>
</section>

<section id="notes" style="padding-bottom: 96px; display: flex; flex-direction: column; gap: 28px">
@@H_NOTES@@
<div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(min(340px, 100%), 1fr)); gap: 8px">

<article style="background: #262626; border: 1px solid #3D3D3D; border-radius: 6px; padding: 22px; display: flex; flex-direction: column; gap: 14px">
<div style="@@MONO@@; font-size: 12px; letter-spacing: 0.1em; color: #B0B0B0">MUSIC PRODUCTION 3</div>
<h3 style="margin: 0; font-size: 20px; font-weight: 600">Seven effects for a first build</h3>
<div style="display: flex; flex-wrap: wrap; gap: 4px">
<span style="padding: 8px 12px; border-radius: 3px; background: #323232; font-size: 14px; font-weight: 500">EQ Eight</span>
<span style="padding: 8px 12px; border-radius: 3px; background: #323232; font-size: 14px; font-weight: 500">Compressor (sidechain)</span>
<span style="padding: 8px 12px; border-radius: 3px; background: #323232; font-size: 14px; font-weight: 500">Drum Buss</span>
<span style="padding: 8px 12px; border-radius: 3px; background: #323232; font-size: 14px; font-weight: 500">Saturator</span>
<span style="padding: 8px 12px; border-radius: 3px; background: #323232; font-size: 14px; font-weight: 500">Reverb</span>
<span style="padding: 8px 12px; border-radius: 3px; background: #323232; font-size: 14px; font-weight: 500">Delay</span>
<span style="padding: 8px 12px; border-radius: 3px; background: #323232; font-size: 14px; font-weight: 500">Utility</span>
</div>
<p style="margin: 0; font-size: 15px"><span style="@@HL@@">Add an effect only when you can hear what is missing without it.</span></p>
</article>

<article style="background: #262626; border: 1px solid #3D3D3D; border-radius: 6px; padding: 22px; display: flex; flex-direction: column; gap: 14px">
<div style="@@MONO@@; font-size: 12px; letter-spacing: 0.1em; color: #B0B0B0">MUSIC PRODUCTION 1</div>
<h3 style="margin: 0; font-size: 20px; font-weight: 600">Mixing order</h3>
<ol style="margin: 0; padding: 0; list-style: none; display: flex; flex-direction: column; gap: 8px">
@@MIXLIST@@</ol>
</article>

<article style="background: #262626; border: 1px solid #3D3D3D; border-radius: 6px; padding: 22px; display: flex; flex-direction: column; gap: 14px">
<div style="@@MONO@@; font-size: 12px; letter-spacing: 0.1em; color: #B0B0B0">MUSIC PRODUCTION 2</div>
<h3 style="margin: 0; font-size: 20px; font-weight: 600">Synth building blocks</h3>
<ul style="margin: 0; padding: 0; list-style: none; display: flex; flex-direction: column; gap: 8px">
<li><strong>Oscillator.</strong> <span style="color: #B0B0B0">The throat. It makes the sound.</span></li>
<li><strong>Filter.</strong> <span style="color: #B0B0B0">The kitchen strainer. It keeps some frequencies.</span></li>
<li><strong>Envelope.</strong> <span style="color: #B0B0B0">Shapes the sound over time (ADSR).</span></li>
<li><strong>LFO.</strong> <span style="color: #B0B0B0">A pendulum that moves another knob.</span></li>
</ul>
<a href="Notes.dc.html" style="font-weight: 600; font-size: 15px; padding: 8px 0; align-self: flex-start">Read the full notes</a>
</article>
</div>

<div style="display: flex; flex-direction: column; gap: 14px">
<h3 style="margin: 0; font-size: 20px; font-weight: 600">Ableton keys from your notes</h3>
<div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(min(270px, 100%), 1fr)); gap: 4px">
@@KEYS@@</div>
</div>
</section>

<section id="lessons" style="padding-bottom: 96px; display: flex; flex-direction: column; gap: 28px">
@@H_LESS@@
<div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(min(270px, 100%), 1fr)); gap: 8px">
@@LESSONS@@</div>
</section>
<div style="position: sticky; bottom: 20px; z-index: 5; display: flex; justify-content: flex-end; padding-bottom: 24px; pointer-events: none">
<a href="#top" class="lb-press" style="pointer-events: auto; height: 46px; padding: 0 16px; border-radius: 4px; background: #FFB32C; color: #1A1A1A; font-size: 14px; font-weight: 600; text-decoration: none; display: flex; align-items: center; gap: 8px; box-shadow: 0 6px 20px rgba(0, 0, 0, 0.5)">
<svg aria-hidden="true" width="12" height="12" viewBox="0 0 12 12"><path d="M6 1l5 6H7.5v4h-3V7H1z" fill="#1A1A1A"/></svg>
<span class="lb-toplabel">Back to top</span>
</a>
</div>
</main>

@@FOOT@@</div>
</x-dc>
<script type="text/x-dc" data-dc-script data-props='{"$preview":{"width":1440,"height":14500}}'>
class Component extends DCLogic {
state = { root: 9, scale: 4, deg: 0, seventh: false, stack: true, pat: 0, hits: this.mkHits(0), playing: false, step: -1, stage: 1, trk: 4, eq: 0, demo: -1, pad: -1, gridSel: 2, syn: 3, grun: 0, mx: null, mxPlay: false, mxStep: -1, mxTry: -1, prog: 0, rhy: 2, chg: 16, lab: false, labDrums: true, bar: 0, melHow: -1, mel: [0,-1,-1,2,-1,-1,4,-1,3,-1,-1,2,-1,-1,0,-1], bpm: 124, vol: { k: 0.9, s: 0.8, c: 0.6, o: 0.6, ch: 0.8, m: 0.9 }, mute: {}, solo: {}, chHot: false };
pats() {
var E = [0,2,4,6,8,10,12,14];
var F = [0,4,8,12];
return [
{ name: 'House', bpm: 124, note: 'Four on the floor, from your notes. Kick on every beat, clap on 2 and 4, open hat at the end.', k: F, s: [4,12], c: [0,2,4,6,8,10,12], o: [14] },
{ name: 'Tech house', bpm: 126, note: 'Four on the floor, open hat on every off-beat, and ghost hats on the 16ths for shuffle. Turn the clap down and let the bass carry the groove.', k: F, s: [4,12], c: [1,3,7,9,11,15], o: [2,6,10,14] },
{ name: 'Deep house', bpm: 120, note: 'Slower and softer. Closed hat on the off-beats with one pickup at the end of the bar.', k: F, s: [4,12], c: [2,6,10,14,15], o: [] },
{ name: 'Afro house', bpm: 122, note: 'Steady kick under a syncopated rim or clap. The percussion pattern is the hook.', k: F, s: [3,6,10,12], c: E, o: [2,10] },
{ name: 'Techno', bpm: 132, note: 'Same kick, open hat on every off-beat, 16th hats filling the gaps.', k: F, s: [4,12], c: [0,1,3,4,5,7,8,9,11,12,13,15], o: [2,6,10,14] },
{ name: 'Speed garage', bpm: 132, note: 'Four on the floor with shuffled garage hats on top. Add swing.', k: F, s: [4,12], c: [2,3,6,10,11,14], o: [] },
{ name: 'UK garage', bpm: 132, note: 'Two-step: the kick skips beats, the hats shuffle. Add swing.', k: [0,10], s: [4,12], c: [2,3,6,10,11,14], o: [] },
{ name: 'Breakbeat', bpm: 130, note: 'Broken kick with the snare on 2 and 4, plus a late ghost snare.', k: [0,3,10], s: [4,12,15], c: E, o: [] },
{ name: 'Drum and bass', bpm: 174, note: 'The two-step skeleton at high tempo. Snare stays on 2 and 4.', k: [0,10], s: [4,12], c: E, o: [] },
{ name: 'Jersey club', bpm: 140, note: 'Five kicks to the bar: three straight, then two quick ones that bounce into the next bar.', k: [0,4,8,11,14], s: [4,12], c: E, o: [] },
{ name: 'Dubstep', bpm: 140, note: 'Half-time: kick on 1, one big snare on 3, lots of space between.', k: [0,11], s: [8], c: E, o: [] },
{ name: 'Trap', bpm: 140, note: 'Half-time: one snare on beat 3, with a hat roll at the end of the bar.', k: [0,6,10], s: [8], c: [0,2,4,6,8,10,12,13,14,15], o: [] },
{ name: 'Dembow', bpm: 95, note: 'Steady kick with the snare pushing between the beats.', k: F, s: [3,6,11,14], c: E, o: [] },
{ name: 'Boom bap', bpm: 90, note: 'Laid-back kick and snare. Nudge the hats late for swing.', k: [0,7,10], s: [4,12], c: E, o: [] }
];
}
rhythms() {
return [
{ name: 'Held', hits: [0], len: 15, note: 'One long chord per bar. A pad. Leaves the rhythm to the drums and bass.' },
{ name: 'Two per bar', hits: [0,8], len: 6, note: 'Hits on beats 1 and 3. Steady and open.' },
{ name: 'Off-beat stabs', hits: [2,6,10,14], len: 1, note: 'Short stabs between the kicks. The classic house answer to four on the floor.' },
{ name: 'Push (3-3-2)', hits: [0,3,6,8,11,14], len: 2, note: 'Groups of three, three and two 16ths. It pulls against the straight kick, which is what makes it groove.' },
{ name: 'Piano house', hits: [0,3,6,10,13], len: 2, note: 'Syncopated hits that land early. Play it short and let the gaps breathe.' },
{ name: 'Pulse', hits: [0,4,8,12], len: 3, note: 'A chord on every beat, with the kick. Driving, but it can crowd the bass.' }
];
}
mkHits(i) {
var p = this.pats()[i], out = {};
['k','s','c','o'].forEach(function (r) {
var a = [];
for (var j = 0; j < 16; j++) a.push(p[r].indexOf(j) >= 0);
out[r] = a;
});
return out;
}
theory() {
var LET = ['C','D','E','F','G','A','B'];
var NAT = [0,2,4,5,7,9,11];
var SCALES = [
{ g: 0, name: 'Lydian', vibe: 'Dreamy, weightless. Major with a raised 4th', iv: [0,2,4,6,7,9,11], color: '#F2E55C', dark: true },
{ g: 0, name: 'Major', vibe: 'Bright and settled. Also called Ionian', iv: [0,2,4,5,7,9,11], color: '#B9E86A', dark: true },
{ g: 0, name: 'Mixolydian', vibe: 'Major with a bluesy flat 7th', iv: [0,2,4,5,7,9,10], color: '#7EE0B0', dark: true },
{ g: 0, name: 'Dorian', vibe: 'Minor with a hopeful lift. A house favourite', iv: [0,2,3,5,7,9,10], color: '#5CC9D6', dark: true },
{ g: 0, name: 'Minor', vibe: 'Moody and serious. Also called Aeolian', iv: [0,2,3,5,7,8,10], color: '#7CA8F5', dark: true },
{ g: 0, name: 'Phrygian', vibe: 'Dark and tense, with a flat 2nd', iv: [0,1,3,5,7,8,10], color: '#6F60D6', dark: false },
{ g: 0, name: 'Locrian', vibe: 'Unstable. Rarely used as a home key', iv: [0,1,3,5,6,8,10], color: '#5440B0', dark: false },
{ g: 1, name: 'Major Pentatonic', vibe: 'Five safe notes of major. Hard to play a wrong one', iv: [0,2,4,7,9] },
{ g: 1, name: 'Minor Pentatonic', vibe: 'Five safe notes of minor. Riffs, basslines, hooks', iv: [0,3,5,7,10] },
{ g: 1, name: 'Minor Blues', vibe: 'Minor pentatonic plus one gritty passing note', iv: [0,3,5,6,7,10] },
{ g: 1, name: 'Harmonic Minor', vibe: 'Minor with a raised 7th. Dramatic pull back home', iv: [0,2,3,5,7,8,11] },
{ g: 1, name: 'Melodic Minor', vibe: 'Minor with a raised 6th and 7th. Smooth and jazzy', iv: [0,2,3,5,7,9,11] },
{ g: 2, name: 'Harmonic Major', vibe: 'Major with a flat 6th. Bright with a dark twist', iv: [0,2,4,5,7,8,11] },
{ g: 2, name: 'Dorian #4', vibe: 'Dorian with a raised 4th for extra tension', iv: [0,2,3,6,7,9,10] },
{ g: 2, name: 'Phrygian Dominant', vibe: 'Flat 2nd against a major 3rd. Dramatic and hot', iv: [0,1,4,5,7,8,10] },
{ g: 2, name: 'Lydian Augmented', vibe: 'Lydian with a raised 5th. Bright and floating', iv: [0,2,4,6,8,9,11] },
{ g: 2, name: 'Lydian Dominant', vibe: 'Lydian with a flat 7th. Bright but funky', iv: [0,2,4,6,7,9,10] },
{ g: 2, name: 'Super Locrian', vibe: 'Almost every note lowered. Very tense, used in jazz', iv: [0,1,3,4,6,8,10] },
{ g: 2, name: 'Bhairav', vibe: 'Flat 2nd and flat 6th around a major 3rd', iv: [0,1,4,5,7,8,11] },
{ g: 2, name: 'Hungarian Minor', vibe: 'Harmonic minor with a raised 4th. Two big leaps', iv: [0,2,3,6,7,8,11] },
{ g: 3, name: 'Hirajoshi', vibe: 'Sparse and haunting, with two half-step pairs', iv: [0,2,3,7,8] },
{ g: 3, name: 'In-Sen', vibe: 'Open and stark, starting with a half step', iv: [0,1,5,7,10] },
{ g: 3, name: 'Iwato', vibe: 'The darkest of this group, with a flat 5th', iv: [0,1,5,6,10] },
{ g: 3, name: 'Kumoi', vibe: 'Minor-leaning but gentle', iv: [0,2,3,7,9] },
{ g: 3, name: 'Pelog Selisir', vibe: 'Uneven steps that shimmer', iv: [0,1,3,7,8] },
{ g: 3, name: 'Pelog Tembung', vibe: 'Wide leaps between tight clusters', iv: [0,1,5,7,8] },
{ g: 4, name: 'Whole Tone', vibe: 'Six evenly spaced notes. Floating, never resolves', iv: [0,2,4,6,8,10] },
{ g: 4, name: 'Half-whole Dim.', vibe: 'Alternates half and whole steps. Tense', iv: [0,1,3,4,6,7,9,10] },
{ g: 4, name: 'Whole-half Dim.', vibe: 'Alternates whole and half steps. Tense', iv: [0,2,3,5,6,8,9,11] },
{ g: 4, name: '8-Tone Spanish', vibe: 'Eight notes with extra chromatic colour', iv: [0,1,3,4,5,6,8,10] },
{ g: 4, name: 'Messiaen 3', vibe: 'Nine notes in a repeating pattern', iv: [0,2,3,4,6,7,8,10,11] },
{ g: 4, name: 'Messiaen 4', vibe: 'Eight notes, mirrored at the half octave', iv: [0,1,2,5,6,7,8,11] },
{ g: 4, name: 'Messiaen 5', vibe: 'Six notes, mirrored at the half octave', iv: [0,1,5,6,7,11] },
{ g: 4, name: 'Messiaen 6', vibe: 'Eight notes, mirrored at the half octave', iv: [0,2,4,5,6,8,10,11] },
{ g: 4, name: 'Messiaen 7', vibe: 'Ten notes. Nearly everything', iv: [0,1,2,3,5,6,7,8,9,11] }
];
function acc(a) { return a > 0 ? '♯'.repeat(a) : '♭'.repeat(-a); }
function spell(rootPc, iv) {
var best = null;
for (var L = 0; L < 7; L++) {
for (var a = -1; a <= 1; a++) {
if (((NAT[L] + a) % 12 + 12) % 12 !== rootPc) continue;
var names = [], cost = 0;
for (var i = 0; i < 7; i++) {
var li = (L + i) % 7;
var pc = (rootPc + iv[i]) % 12;
var d = ((pc - NAT[li] + 18) % 12) - 6;
cost += Math.abs(d);
names.push(LET[li] + acc(d));
}
if (!best || cost < best.cost || (cost === best.cost && a < 0)) best = { names: names, cost: cost };
}
}
return best.names;
}
var FLAT = ['C','D♭','D','E♭','E','F','F♯','G','A♭','A','B♭','B'];
function namesFor(rootPc, iv) {
if (iv.length === 7) return spell(rootPc, iv);
return iv.map(function (i) { return FLAT[(rootPc + i) % 12]; });
}
return { SCALES: SCALES, spell: namesFor };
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
bus(ac) {
if (!this.master) { this.master = ac.createGain(); this.master.connect(ac.destination); }
this.master.gain.value = this.state.mute.m ? 0 : this.state.vol.m;
return this.master;
}
gainFor(r) {
var s = this.live || this.state, anySolo = false;
for (var k in s.solo) if (s.solo[k]) anySolo = true;
if (s.mute[r]) return 0;
if (anySolo && !s.solo[r]) return 0;
return s.vol[r];
}
setBpm(v) { this.setState({ bpm: Math.max(60, Math.min(200, Math.round(v))) }); }
tap() {
var now = Date.now();
this.taps = (this.taps || []).filter(function (x) { return now - x < 2500; });
this.taps.push(now);
if (this.taps.length >= 2) {
var span = this.taps[this.taps.length - 1] - this.taps[0];
this.setBpm(60000 / (span / (this.taps.length - 1)));
}
}
playMidis(midis, delay, dur) {
try {
var ac = this.audio();
if (!ac) return;
var t0 = ac.currentTime + 0.03 + (delay || 0);
var d = dur || 1.4;
var out = ac.createGain();
out.gain.value = (0.5 / Math.max(3, midis.length)) * this.gainFor('ch');
var lp = ac.createBiquadFilter();
lp.type = 'lowpass';
lp.frequency.setValueAtTime(2600, t0);
lp.frequency.exponentialRampToValueAtTime(700, t0 + d);
out.connect(lp);
lp.connect(this.bus(ac));
var selfP = this;
if (!this.state.lab) {
setTimeout(function () { selfP.setState({ chHot: true }); }, (delay || 0) * 1000);
setTimeout(function () { selfP.setState({ chHot: false }); }, (delay || 0) * 1000 + 320);
}
midis.forEach(function (m) {
var o = ac.createOscillator();
var g = ac.createGain();
o.type = 'sawtooth';
o.frequency.value = 440 * Math.pow(2, (m - 69) / 12);
g.gain.setValueAtTime(0.0001, t0);
g.gain.exponentialRampToValueAtTime(1, t0 + 0.015);
g.gain.exponentialRampToValueAtTime(0.0001, t0 + d);
o.connect(g);
g.connect(out);
o.start(t0);
o.stop(t0 + d + 0.05);
});
} catch (e) {}
}
kick(ac, t, v, dest) {
if (!v) return;
var o = ac.createOscillator(), g = ac.createGain();
o.frequency.setValueAtTime(150, t);
o.frequency.exponentialRampToValueAtTime(45, t + 0.12);
g.gain.setValueAtTime(0.9 * v, t);
g.gain.exponentialRampToValueAtTime(0.001, t + 0.35);
o.connect(g);
g.connect(dest || this.bus(ac));
o.start(t);
o.stop(t + 0.4);
}
noise(ac, t, type, freq, dur, vol, dest) {
if (!vol) return;
if (!this.nb) {
this.nb = ac.createBuffer(1, ac.sampleRate, ac.sampleRate);
var ch = this.nb.getChannelData(0);
for (var i = 0; i < ch.length; i++) ch[i] = Math.random() * 2 - 1;
}
var s = ac.createBufferSource(), f = ac.createBiquadFilter(), g = ac.createGain();
s.buffer = this.nb;
f.type = type;
f.frequency.value = freq;
g.gain.setValueAtTime(vol, t);
g.gain.exponentialRampToValueAtTime(0.001, t + dur);
s.connect(f);
f.connect(g);
g.connect(dest || this.bus(ac));
s.start(t);
s.stop(t + dur + 0.02);
}
tick() {
var self = this, ac = this.ac;
if (!ac || !this.timer) return;
var st = this.live || this.state;
var stepDur = 60 / st.bpm / 4;
while (this.nextT < ac.currentTime + 0.12) {
var h = st.hits, i = this.stepI, t = this.nextT;
try {
if (st.lab && !st.labDrums) throw 0;
if (h.k[i]) this.kick(ac, t, this.gainFor('k'));
if (h.s[i]) this.noise(ac, t, 'bandpass', 1800, 0.18, 0.6 * this.gainFor('s'));
if (h.c[i]) this.noise(ac, t, 'highpass', 7000, 0.05, 0.4 * this.gainFor('c'));
if (h.o[i]) this.noise(ac, t, 'highpass', 6000, 0.3, 0.4 * this.gainFor('o'));
} catch (e) {}
if (st.lab) {
var dl = Math.max(0, t - ac.currentTime - 0.03);
var R = this.rhythms()[st.rhy], seq = this.chordSeq || [], mm = this.melMidi || [];
if (seq.length && R.hits.indexOf(i) >= 0) this.playMidis(seq[Math.floor((this.barI * 16 + i) / st.chg) % seq.length], dl, Math.max(0.12, R.len * stepDur));
if (st.mel[i] >= 0 && mm[st.mel[i]] !== undefined) this.playMidis([mm[st.mel[i]]], dl, stepDur * 2.2);
}
(function (step, bar, at) {
setTimeout(function () { if (self.timer) self.setState({ step: step, bar: bar }); }, Math.max(0, (at - ac.currentTime) * 1000));
})(i, this.barI, t);
this.nextT += stepDur;
this.stepI = (i + 1) % 16;
if (this.stepI === 0) this.barI++;
}
}
mxDefault() {
return { vol: [0.86, 0.68, 0.54, 0.5, 0.76, 0.6, 0.62, 0.72, 0.58, 0.54, 0.8], sa: [0, 0.3, 0.15, 0.2, 0, 0.5, 0.4, 0.5], sb: [0, 0, 0, 0.15, 0, 0.2, 0.5, 0.4], mute: {}, solo: {} };
}
mxState() { return (this.live && this.live.mx) || this.state.mx || this.mxDefault(); }
mxGraph(ac) {
if (this.mixG) return this.mixG;
var g = { ins: [], fad: [], sA: [], sB: [] }, i;
g.main = ac.createGain(); g.main.connect(ac.destination);
g.revIn = ac.createGain(); g.revRet = ac.createGain();
var conv = ac.createConvolver(), len = Math.floor(ac.sampleRate * 1.8), buf = ac.createBuffer(2, len, ac.sampleRate);
for (var c = 0; c < 2; c++) { var d = buf.getChannelData(c); for (i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, 2.6); }
conv.buffer = buf;
var revHp = ac.createBiquadFilter(); revHp.type = 'highpass'; revHp.frequency.value = 400;
g.revIn.connect(revHp); revHp.connect(conv); conv.connect(g.revRet); g.revRet.connect(g.main);
g.dlyIn = ac.createGain(); g.dlyRet = ac.createGain();
var dl = ac.createDelay(1), fb = ac.createGain(), lp = ac.createBiquadFilter();
dl.delayTime.value = 3 * (60 / 124) / 4; fb.gain.value = 0.38; lp.type = 'lowpass'; lp.frequency.value = 3200;
g.dlyIn.connect(dl); dl.connect(lp); lp.connect(fb); fb.connect(dl); lp.connect(g.dlyRet); g.dlyRet.connect(g.main);
for (i = 0; i < 8; i++) {
var inn = ac.createGain(), f = ac.createGain(), a = ac.createGain(), b = ac.createGain();
inn.connect(f); f.connect(g.main); f.connect(a); a.connect(g.revIn); f.connect(b); b.connect(g.dlyIn);
g.ins.push(inn); g.fad.push(f); g.sA.push(a); g.sB.push(b);
}
this.mixG = g;
this.applyMix();
return g;
}
applyMix() {
var g = this.mixG;
if (!g) return;
var m = this.mxState(), anySolo = false, i;
for (i = 0; i < 8; i++) if (m.solo[i]) anySolo = true;
for (i = 0; i < 8; i++) {
g.fad[i].gain.value = (m.mute[i] || (anySolo && !m.solo[i])) ? 0 : m.vol[i];
g.sA[i].gain.value = m.sa[i];
g.sB[i].gain.value = m.sb[i];
}
g.revRet.gain.value = m.mute[8] ? 0 : m.vol[8] * 1.4;
g.dlyRet.gain.value = m.mute[9] ? 0 : m.vol[9] * 1.2;
g.main.gain.value = m.mute[10] ? 0 : m.vol[10];
}
mxNote(ac, t, midi, dur, type, ftype, cut, q, vol, dest) {
var o = ac.createOscillator(), f = ac.createBiquadFilter(), g = ac.createGain();
o.type = type; o.frequency.value = 440 * Math.pow(2, (midi - 69) / 12);
f.type = ftype; f.Q.value = q;
f.frequency.setValueAtTime(cut, t);
if (ftype === 'lowpass') f.frequency.exponentialRampToValueAtTime(Math.max(120, cut * 0.35), t + dur);
g.gain.setValueAtTime(0.0001, t);
g.gain.exponentialRampToValueAtTime(vol, t + 0.012);
g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
o.connect(f); f.connect(g); g.connect(dest);
o.start(t); o.stop(t + dur + 0.05);
}
mxParts() {
return {
bass: [33, 29, 36, 31], bassHits: [2, 3, 6, 10, 11, 14],
chords: [[57, 60, 64], [53, 57, 60], [55, 60, 64], [55, 59, 62]], chordHits: [0, 3, 6, 8, 11, 14],
lead: [[[0, 76], [3, 74], [6, 72], [10, 69]], [[0, 72], [3, 74], [6, 76], [11, 72]], [[0, 79], [3, 76], [6, 72], [10, 76]], [[0, 74], [3, 71], [6, 74], [12, 79]]],
vox: [[[14, 72]], [[4, 69], [7, 72], [12, 69]], [[14, 72]], [[4, 72], [7, 76], [12, 72]]]
};
}
mxHot(tr, g) {
if (g < 0) return false;
var bar = Math.floor(g / 16) % 4, i = g % 16, P = this.mxParts();
function at(list) { for (var k = 0; k < list.length; k++) if (list[k][0] === i) return true; return false; }
if (tr === 0) return i % 4 === 0;
if (tr === 1) return i === 4 || i === 12;
if (tr === 2) return i % 4 === 2;
if (tr === 3) return i % 2 === 1;
if (tr === 4) return P.bassHits.indexOf(i) >= 0;
if (tr === 5) return P.chordHits.indexOf(i) >= 0;
if (tr === 6) return at(P.lead[bar]);
return at(P.vox[bar]);
}
mxTick() {
var self = this, ac = this.ac, G = this.mixG;
if (!ac || !G || !this.mxTimer) return;
var sd = 60 / 124 / 4, P = this.mxParts();
while (this.mxNext < ac.currentTime + 0.12) {
var g = this.mxG, bar = Math.floor(g / 16) % 4, i = g % 16, t = this.mxNext, k;
try {
if (i % 4 === 0) this.kick(ac, t, 1, G.ins[0]);
if (i === 4 || i === 12) this.noise(ac, t, 'bandpass', 1800, 0.18, 0.7, G.ins[1]);
if (i % 4 === 2) this.noise(ac, t, 'highpass', (bar === 3 && i === 14) ? 6000 : 7000, (bar === 3 && i === 14) ? 0.3 : 0.05, 0.5, G.ins[2]);
if (i % 2 === 1) this.noise(ac, t, 'highpass', 9500, 0.03, (i % 4 === 3) ? 0.3 : 0.16, G.ins[3]);
if (P.bassHits.indexOf(i) >= 0) this.mxNote(ac, t, P.bass[bar], sd * 1.6, 'sawtooth', 'lowpass', 700, 2, 0.5, G.ins[4]);
if (P.chordHits.indexOf(i) >= 0) for (k = 0; k < 3; k++) this.mxNote(ac, t, P.chords[bar][k], sd * 1.7, 'sawtooth', 'lowpass', 2400, 1, 0.16, G.ins[5]);
P.lead[bar].forEach(function (n) { if (n[0] === i) self.mxNote(ac, t, n[1], sd * 2.6, 'square', 'lowpass', 3200, 2, 0.14, G.ins[6]); });
P.vox[bar].forEach(function (n) { if (n[0] === i) self.mxNote(ac, t, n[1], sd * 3, 'sawtooth', 'bandpass', 1000, 6, 0.5, G.ins[7]); });
} catch (e) {}
(function (gs, at) { setTimeout(function () { if (self.mxTimer) self.setState({ mxStep: gs }); }, Math.max(0, (at - ac.currentTime) * 1000)); })(g, t);
this.mxNext += sd;
this.mxG = (g + 1) % 64;
}
}
mxStart() {
var self = this, ac = this.audio();
if (!ac || this.mxTimer) return;
if (this.timer) this.stopDrums();
this.mxGraph(ac);
this.mxNext = ac.currentTime + 0.08;
this.mxG = 0;
this.mxTimer = setInterval(function () { self.mxTick(); }, 25);
this.setState({ mxPlay: true });
}
mxStop() {
if (this.mxTimer) clearInterval(this.mxTimer);
this.mxTimer = null;
this.setState({ mxPlay: false, mxStep: -1 });
}
playGrid(which, hits, len) {
var self = this, ac = this.audio();
if (!ac) return;
var st = this.live || this.state, bar = 4 * 60 / st.bpm, t0 = ac.currentTime + 0.08, b, i;
try {
this.bus(ac);
for (b = 0; b < 2; b++) {
for (i = 0; i < 4; i++) this.kick(ac, t0 + b * bar + i * bar / 4, 0.8);
if (which === 1) { var n = hits; for (i = 0; i < n; i++) this.noise(ac, t0 + b * bar + i * bar / n, 'highpass', 8000, 0.03, (i % (n / 4) === 0) ? 0.45 : 0.22); }
else hits.forEach(function (h) { self.playMidis(self.demoChord || [57, 60, 64, 69], t0 + b * bar + h * bar / 16 - ac.currentTime - 0.03, Math.max(0.14, (len || 1) * bar / 16 * 0.92)); });
}
} catch (e) {}
if (this.gridTimer) clearTimeout(this.gridTimer);
this.setState({ grun: 0 });
setTimeout(function () { self.setState({ grun: which }); }, 80);
this.gridTimer = setTimeout(function () { self.gridTimer = null; self.setState({ grun: 0 }); }, 2 * bar * 1000 + 160);
}
playBuild() {
var self = this, ac = this.audio();
if (!ac) return;
if (this.demoTimer) { clearTimeout(this.demoTimer); this.demoTimer = null; if (this.demoStop) this.demoStop(); this.setState({ demo: -1 }); return; }
var bar = 4 * 60 / 124, beat = bar / 4, t0 = ac.currentTime + 0.08, tD = t0 + 4 * bar, live = [];
try {
var out = this.bus(ac), k;
for (k = 0; k < 12; k++) this.kick(ac, t0 + k * beat, 0.8);
var rolls = [[0, 4], [1, 8], [2, 16]], total = 0, i, b;
for (b = 0; b < 3; b++) for (i = 0; i < rolls[b][1]; i++) this.noise(ac, t0 + rolls[b][0] * bar + i * bar / rolls[b][1], 'bandpass', 1800, 0.09, 0.12 + 0.1 * b);
for (i = 0; i < 8; i++) this.noise(ac, t0 + 3 * bar + i * bar / 16, 'bandpass', 1800 + i * 60, 0.07, 0.42);
for (i = 0; i < 14; i++) this.noise(ac, t0 + 3.5 * bar + i * bar / 32, 'bandpass', 2400 + i * 120, 0.05, 0.5);
var src = ac.createBufferSource(), f = ac.createBiquadFilter(), g = ac.createGain();
this.noise(ac, t0, 'highpass', 9000, 0.01, 0.0001);
src.buffer = this.nb; src.loop = true;
f.type = 'bandpass'; f.Q.value = 1.5;
f.frequency.setValueAtTime(350, t0); f.frequency.exponentialRampToValueAtTime(9000, tD);
g.gain.setValueAtTime(0.0001, t0); g.gain.exponentialRampToValueAtTime(0.4, tD - 0.12); g.gain.setValueAtTime(0.0001, tD - 0.1);
src.connect(f); f.connect(g); g.connect(out); src.start(t0); src.stop(tD);
live.push(src);
var ch = this.demoChord || [57, 60, 64, 69];
this.playMidis(ch, t0 - ac.currentTime, 3 * bar);
this.noise(ac, tD, 'highpass', 5000, 1.3, 0.45);
for (k = 0; k < 4; k++) {
this.kick(ac, tD + k * beat, 1);
this.noise(ac, tD + k * beat + beat / 2, 'highpass', 6000, 0.25, 0.3);
this.playMidis(ch, tD + k * beat + beat / 2 - ac.currentTime, 0.16);
}
this.noise(ac, tD + beat, 'bandpass', 1800, 0.18, 0.5);
this.noise(ac, tD + 3 * beat, 'bandpass', 1800, 0.18, 0.5);
} catch (e) {}
this.demoStop = function () { live.forEach(function (n) { try { n.stop(); } catch (e) {} }); };
var len = 5 * bar * 1000 + 80;
this.setState({ demo: 1 });
this.demoTimer = setTimeout(function () { self.demoTimer = null; self.setState({ demo: -1 }); }, len);
}
startDrums(extra) {
var self = this, ac = this.audio();
if (!ac || this.timer) return;
this.nextT = ac.currentTime + 0.08;
this.stepI = 0;
this.barI = 0;
this.timer = setInterval(function () { self.tick(); }, 25);
this.setState(Object.assign({ playing: true }, extra || {}));
}
stopDrums() {
if (this.timer) clearInterval(this.timer);
this.timer = null;
if (this.live) this.live.lab = false;
this.setState({ playing: false, step: -1, lab: false, bar: 0 });
}
componentWillUnmount() {
if (this.timer) clearInterval(this.timer);
this.timer = null;
if (this.demoTimer) clearTimeout(this.demoTimer);
if (this.mxTimer) clearInterval(this.mxTimer);
this.mxTimer = null;
}
renderVals() {
var self = this;
var s = this.state;
this.live = Object.assign({}, s);
var T = this.theory();
var SC = T.SCALES;
var sc = SC[s.scale];
var MAJ = [0,2,4,5,7,9,11];
var NUM = ['I','II','III','IV','V','VI','VII'];
var ROOTS = ['C','D♭','D','E♭','E','F','F♯','G','A♭','A','B♭','B'];
var A = '#FFB32C', G = '#1A1A1A', P = '#262626', P2 = '#323232', LN = '#3D3D3D', TX = '#EDEDED', MU = '#B0B0B0';
var names = T.spell(s.root, sc.iv);
var pcs = sc.iv.map(function (i) { return (s.root + i) % 12; });

function chord(d) {
var idx = [d, (d + 2) % 7, (d + 4) % 7];
if (s.seventh) idx.push((d + 6) % 7);
var midi = [48 + pcs[d]];
var nm = [names[d]];
for (var i = 1; i < idx.length; i++) {
midi.push(midi[i - 1] + ((pcs[idx[i]] - pcs[idx[i - 1]] + 12) % 12));
nm.push(names[idx[i]]);
}
var third = midi[1] - midi[0], fifth = midi[2] - midi[0];
var minor = third === 3, dim = minor && fifth === 6, aug = third === 4 && fifth === 8;
var QT = { '4,7': '', '3,7': 'm', '3,6': 'dim', '4,8': 'aug', '4,6': '(♭5)', '3,8': 'm(♯5)', '2,7': 'sus2', '2,6': 'sus2(♭5)', '5,7': 'sus4', '5,8': 'sus4(♯5)', '2,5': 'sus2(♭♭5)' };
var q = QT[third + ',' + fifth];
if (q === undefined) q = '?';
var std = q === '' || q === 'm' || q === 'dim' || q === 'aug';
if (s.seventh) {
var sv = midi[3] - midi[0];
var Q7 = { ',11': 'maj7', ',10': '7', 'm,10': 'm7', 'm,11': 'm(maj7)', 'dim,10': 'm7♭5', 'dim,9': 'dim7', 'aug,11': 'maj7♯5', 'aug,10': '7♯5' };
var q7 = Q7[q + ',' + sv];
q = q7 !== undefined && std ? q7 : q + ' +' + (sv === 11 ? 'maj7' : sv === 10 ? '7' : sv === 9 ? '6' : sv);
}
var pre = sc.iv[d] < MAJ[d] ? '♭' : sc.iv[d] > MAJ[d] ? '♯' : '';
var rn = (minor ? NUM[d].toLowerCase() : NUM[d]) + (dim ? '°' : aug ? '+' : '');
if (s.stack) { midi.push(midi[0] + 12); nm.push(names[d]); }
return { roman: pre + rn, name: names[d] + q, midi: midi, nm: nm, root: names[d] };
}

var has = sc.iv.length === 7;
var all = has ? [0,1,2,3,4,5,6].map(chord) : [];
var cur = has ? all[s.deg] : {
roman: sc.iv.length + ' NOTES', name: names[0] + ' ' + sc.name, root: names[0],
midi: sc.iv.map(function (i) { return 48 + s.root + i; }).concat([48 + s.root + 12]), nm: names.concat([names[0]]) };

var roots = ROOTS.map(function (label, pc) {
var on = pc === s.root;
return { label: label, on: on, bg: on ? A : P2, fg: on ? G : TX, bd: on ? A : LN,
pick: function () { self.setState({ root: pc }); } };
});
var scales = [];
SC.forEach(function (x, i) {
var on = i === s.scale;
if (i > 6 && !on) return;
scales.push({ label: x.name, on: on, bg: on ? A : P2, fg: on ? G : TX, bd: on ? A : LN,
pick: function () { self.setState({ scale: i, deg: 0 }); } });
});
var chords = all.map(function (c, d) {
var on = d === s.deg;
return { roman: c.roman, name: c.name, notes: c.nm.slice(0, s.seventh ? 4 : 3).join(' '), on: on,
bg: on ? A : P, fg: on ? G : TX, bd: on ? A : LN, sub: on ? '#4A2F00' : MU,
pick: function () { self.setState({ deg: d }); self.playMidis(c.midi, 0, 1.4); } };
});

var onMap = {};
cur.midi.forEach(function (m, i) { onMap[m - 48] = cur.nm[i]; });
var WH = [0,2,4,5,7,9,11];
var whites = [], blacks = [];
for (var o = 0; o < 2; o++) {
WH.forEach(function (semi, wi) {
var k = o * 12 + semi;
var hit = onMap[k] !== undefined;
whites.push({ bg: hit ? A : '#E4E4E4', label: hit ? onMap[k] : '' });
if (wi !== 2 && wi !== 6) {
var bk = k + 1;
var bh = onMap[bk] !== undefined;
blacks.push({ left: (((o * 7 + wi + 1) * 100 / 14) - 2.2).toFixed(2) + '%', bg: bh ? A : '#111111', label: bh ? onMap[bk] : '' });
}
});
}

var isMajor = has && sc.iv[2] - sc.iv[0] === 4;
var PRO = isMajor ? [
{ title: 'The four-chord loop', vibe: 'Familiar and open. Works on almost anything', d: [0,4,5,3] },
{ title: 'Start on the minor', vibe: 'Same four chords, more emotional', d: [5,3,0,4] },
{ title: 'Two-chord vamp', vibe: 'From your notes: Fmaj7 to Cmaj7 in C. Try it with 7ths on', d: [3,0] },
{ title: 'Two, five, one', vibe: 'Smooth and jazzy. Best with 7ths on', d: [1,4,0] },
{ title: 'Rise and resolve', vibe: 'Climbs away, then pulls back home', d: [0,3,5,4] },
{ title: 'Doo-wop turn', vibe: 'Warm, old-school movement', d: [0,5,3,4] }
] : [
{ title: 'Deep loop', vibe: 'Rolling and moody. A solid house starting point', d: [0,5,2,6] },
{ title: 'Two-chord vamp', vibe: 'Leaves room for bass and vocals', d: [0,3] },
{ title: 'Dark climb', vibe: 'Steps down and back for tension', d: [0,6,5,6] },
{ title: 'Soulful turn', vibe: 'Minor start that opens up', d: [0,3,6,2] },
{ title: 'Late lift', vibe: 'Holds back, then lands on home', d: [5,6,0,0] },
{ title: 'Walk down', vibe: 'Falls step by step', d: [0,6,5,4] }
];
this.demoChord = has ? all[0].midi : null;
var pi = Math.min(s.prog, PRO.length - 1);
this.chordSeq = has ? PRO[pi].d.map(function (d) { return all[d].midi; }) : [];
var progs = (has ? PRO : []).map(function (p, ix) {
return { title: p.title, vibe: p.vibe, aria: 'Play ' + p.title + ' and use it in the loop builder', bd: ix === pi ? A : LN, tag: ix === pi ? 'IN THE LOOP' : '',
steps: p.d.map(function (d) { return { roman: all[d].roman, name: all[d].name }; }),
play: function () { self.setState({ prog: ix }); if (!s.lab) p.d.forEach(function (d, i) { self.playMidis(all[d].midi, i * 0.97, 0.95); }); } };
});
var RH = this.rhythms(), rh = RH[s.rhy];
function opt(on, label, pick) { return { label: label, on: on, bg: on ? A : P2, fg: on ? G : TX, bd: on ? A : LN, pick: pick }; }
var rhyOpts = RH.map(function (r, i) { return opt(i === s.rhy, r.name, function () { self.live.rhy = i; self.setState({ rhy: i }); }); });
var CHG = [[8, 'Half a bar', 'Two chords per bar. Busy and urgent. Good for one bar at the end of a phrase.'], [16, '1 bar', 'The default. Easy to follow and easy to write a bassline to.'], [32, '2 bars', 'Slower harmony. Deep and hypnotic, with more room for a melody.'], [64, '4 bars', 'Almost static. The groove carries the track and the chord change is an event.']];
var chgOpts = CHG.map(function (c) { return opt(c[0] === s.chg, c[1], function () { self.live.chg = c[0]; self.setState({ chg: c[0] }); }); });
var chgNote = CHG.filter(function (c) { return c[0] === s.chg; })[0][2];
var rhyCells = [];
for (var rc = 0; rc < 16; rc++) {
var isHit = rh.hits.indexOf(rc) >= 0, held = false;
rh.hits.forEach(function (hh) { if (rc > hh && rc < hh + rh.len) held = true; });
rhyCells.push({ bg: isHit ? '#FF8A4C' : held ? '#8A4F30' : (rc % 4 === 0 ? '#424242' : '#323232'), ring: s.lab && s.step === rc ? '#FFFFFF' : 'transparent' });
}
var seqLen = has ? PRO[pi].d.length : 0;
var curCi = s.lab && s.step >= 0 && seqLen ? Math.floor((s.bar * 16 + s.step) / s.chg) % seqLen : -1;
var labChips = has ? PRO[pi].d.map(function (d, i) { return { roman: all[d].roman, name: all[d].name, bg: i === curCi ? '#FFFFFF' : '#FF8A4C' }; }) : [];
var nS = sc.iv.length;
this.melMidi = [];
for (var mi = 0; mi <= nS; mi++) this.melMidi.push(60 + s.root + (mi < nS ? sc.iv[mi] : 12));
var melRows = [];
for (var row = nS; row >= 0; row--) {
(function (row) {
var cells = [];
for (var c2 = 0; c2 < 16; c2++) {
(function (c2) {
var on = s.mel[c2] === row;
cells.push({ on: on, bg: on ? '#B9E86A' : (c2 % 4 === 0 ? '#424242' : '#323232'), ring: s.lab && s.step === c2 ? '#FFFFFF' : 'transparent',
aria: names[row % nS] + ', step ' + (c2 + 1),
toggle: function () { var m = s.mel.slice(); m[c2] = on ? -1 : row; self.live.mel = m; self.setState({ mel: m }); if (!on && !s.lab) self.playMidis([self.melMidi[row]], 0, 0.3); } });
})(c2);
}
melRows.push({ label: names[row % nS], fg: row % nS === 0 ? A : TX, cells: cells });
})(row);
}
var first = has ? PRO[pi].d[0] : 0;
var tones = has ? [first, (first + 2) % 7, (first + 4) % 7] : [0, Math.floor(nS / 2), nS];
function rnd(a) { return a[Math.floor(Math.random() * a.length)]; }
var third = has && sc.iv[2] === 3;
var penta = has ? (third ? [0, 2, 3, 4, 6, nS] : [0, 1, 2, 4, 5, nS]) : null;
function clampR(r) { return Math.max(0, Math.min(nS, r)); }
function gen(ix, fn) { return function () { var m = []; for (var q = 0; q < 16; q++) m.push(-1); fn(m); self.live.mel = m; self.setState({ mel: m, melHow: ix }); }; }
var HIT = [0,3,6,8,11,14];
var GEN = [
['Chord tones', 'Chord tones: every note is taken from the first chord of your loop, so nothing can clash.', function (m) { HIT.forEach(function (h) { m[h] = rnd(tones); }); }],
['Step by step', 'Step by step: it starts on a chord note and then moves to the note next door each time, like walking up or down stairs.', function (m) { var r = rnd(tones); HIT.forEach(function (h) { m[h] = r; r = clampR(r + rnd([-1, 1, 1, -1, 2])); }); }],
['Call and response', 'Call and response: a short phrase in beats 1 and 2, the same phrase again in beats 3 and 4, ending on the home note as the answer.', function (m) { var a = [rnd(tones), rnd(tones), rnd([1, 2, 3, 4]) % (nS + 1)]; [0, 2, 3].forEach(function (h, i) { m[h] = a[i]; m[h + 8] = a[i]; }); m[6] = clampR(a[2] + 1); m[14] = tones[0]; }],
['Rhythm on one note', 'Rhythm on one note: get the rhythm right first. Then drag single notes up or down by clicking other rows.', function (m) { var r = clampR(tones[2]); HIT.forEach(function (h) { m[h] = r; }); }],
['Arpeggio', 'Arpeggio: the notes of the chord played one after another, up and then back down, on every 8th note.', function (m) { var up = tones.slice().sort(function (a, b) { return a - b; }); var seq = up.concat([nS]).concat(up.slice().reverse()); for (var q = 0; q < 8; q++) m[q * 2] = seq[q % seq.length]; }],
['Rise and fall', 'Rise and fall: the line climbs to one high point and comes back down. Most memorable melodies have a single peak.', function (m) { var b0 = rnd([0, 1, 2]); [0, 1, 2, 3, 2, 1].forEach(function (d, i) { m[HIT[i]] = clampR(b0 + d * (nS > 6 ? 1 : 1)); }); m[HIT[3]] = clampR(b0 + 4); }],
['Repeat and vary', 'Repeat and vary: one tiny three-note idea played on every beat, with only the last one changed. Repetition makes it stick.', function (m) { var a = [rnd(tones), clampR(rnd(tones) + 1), rnd(tones)]; [0, 4, 8, 12].forEach(function (b, k) { m[b] = a[0]; m[b + 1] = a[1]; m[b + 3] = k === 3 ? tones[0] : a[2]; }); }],
['Five notes only', 'Five notes only: it uses a pentatonic set, five of the seven scale notes with the two tense ones left out. Very hard to make sound wrong.', function (m) { var set = penta || [0, 1, 2, 3, nS]; var r = rnd([0, 2, 3]); HIT.forEach(function (h) { m[h] = set[r % set.length]; r = Math.max(0, Math.min(set.length - 1, r + rnd([-1, 1, 1, -1]))); }); }],
['Off the beat', 'Off the beat: every note lands between the kicks. It leaves the downbeats to the drums and makes the melody bounce.', function (m) { [2, 6, 10, 14].forEach(function (h) { m[h] = rnd(tones); }); m[rnd([5, 13])] = clampR(rnd(tones) + 1); }]
];
var melGens = GEN.map(function (g, ix) { var on = s.melHow === ix; return { label: g[0], on: on, bg: on ? '#B9E86A' : 'transparent', fg: on ? G : TX, bd: on ? '#B9E86A' : '#777777', pick: gen(ix, g[2]) }; });
function mod(fn) { return function () { var m = fn(s.mel.slice()); self.live.mel = m; self.setState({ mel: m }); }; }
var melMods = [
{ label: 'Play it backwards', pick: mod(function (m) { return m.reverse(); }) },
{ label: 'Flip upside down', pick: mod(function (m) { return m.map(function (r) { return r < 0 ? -1 : nS - r; }); }) },
{ label: 'Start one step later', pick: mod(function (m) { m.unshift(m.pop()); return m; }) },
{ label: 'Move it up a note', pick: mod(function (m) { return m.map(function (r) { return r < 0 ? -1 : clampR(r + 1); }); }) },
{ label: 'Thin it out', pick: mod(function (m) { var k = 0; return m.map(function (r) { if (r < 0) return -1; k++; return k % 2 === 0 ? -1 : r; }); }) },
{ label: 'Clear', pick: mod(function (m) { return m.map(function () { return -1; }); }) }
];
var barNow = s.lab && s.step >= 0 ? s.bar : -1;
var barMap = [];
for (var bq = 0; bq < 8; bq++) {
var bb = barNow < 0 ? bq : barNow - (barNow % 8) + bq, cn = [];
for (var hq = 0; hq < 16; hq += 8) { var cix = seqLen ? Math.floor((bb * 16 + hq) / s.chg) % seqLen : -1; var nm2 = cix < 0 ? '' : all[PRO[pi].d[cix]].name; if (cn[cn.length - 1] !== nm2) cn.push(nm2); }
barMap.push({ bar: 'BAR ' + (bb + 1), chords: seqLen ? cn.join('  ') : 'no chords', bg: seqLen ? ['#FF8A4C', '#FFB32C', '#F2E55C', '#B9E86A'][Math.floor((bb * 16) / s.chg) % seqLen % 4] : '#3A3A3A', ring: bb === barNow ? '#FFFFFF' : 'transparent' });
}
var tl = tog2(s.labDrums);
function tog2(on) { return { bg: on ? A : 'transparent', fg: on ? G : TX, bd: on ? A : '#777777' }; }
var shifts = has ? cur.midi.slice(1).map(function (m) { return '+' + (m - cur.midi[0]); }).join(', ') : '';

var GC = ['', '#FFB32C', '#F598B4', '#7EE0B0', '#B79CF5'];
var GT = [
['The seven modes', 'Brightest at the top, darkest at the bottom.'],
['Everyday extras', 'Pentatonics, blues and the two other minors.'],
['Seven-note colours', 'Unusual scales that still build seven chords.'],
['Five-note scales', 'For melodies and basslines. No chord row.'],
['Symmetrical and beyond', 'Six to ten notes in repeating patterns. For tension and texture.']
];
var chartGroups = GT.map(function (g, gi) { return { title: g[0], note: g[1], rows: [] }; });
SC.forEach(function (m, i) {
var nn = T.spell(s.root, m.iv);
var on = i === s.scale;
var color = m.color || GC[m.g];
var dark = m.color ? m.dark : true;
var cells = [];
for (var k = 0; k < 12; k++) cells.push({ label: '', bg: '#2B2B2B', fg: TX, bd: '#2B2B2B' });
m.iv.forEach(function (iv, j) { cells[iv] = { label: nn[j], bg: color, fg: dark ? G : '#FFFFFF', bd: iv === 0 ? '#FFFFFF' : color }; });
chartGroups[m.g].rows.push({ name: m.name, vibe: m.vibe, color: color, on: on, rowBg: on ? '#303030' : P, cells: cells,
count: m.iv.length === 7 ? '7 notes, chords' : m.iv.length + ' notes', aria: 'Use ' + m.name,
btnLabel: on ? 'In use' : 'Use this', btnBg: on ? A : 'transparent', btnFg: on ? G : TX, btnBd: on ? A : '#777777',
pick: function () { self.setState({ scale: i, deg: 0 }); } });
});

var PT = this.pats();
var pat = PT[s.pat];
var pats = PT.map(function (p, i) {
var on = i === s.pat;
return { label: p.name, on: on, bg: on ? A : P2, fg: on ? G : TX, bd: on ? A : LN,
pick: function () { self.setState({ pat: i, hits: self.mkHits(i), bpm: p.bpm }); } };
});
var ROWS = [['o','Open hat','#7EE0B0'],['c','Closed hat','#7CC4F5'],['s','Snare / clap','#F598B4'],['k','Kick','#FFB32C']];
var drumRows = ROWS.map(function (r) {
var steps = [];
for (var i = 0; i < 16; i++) {
(function (i) {
var on = s.hits[r[0]][i];
steps.push({ on: on, bg: on ? r[2] : (i % 4 === 0 ? '#424242' : '#323232'), ring: s.step === i ? '#FFFFFF' : 'transparent',
aria: r[1] + ', step ' + (i + 1),
toggle: function () {
var h = { k: s.hits.k.slice(), s: s.hits.s.slice(), c: s.hits.c.slice(), o: s.hits.o.slice() };
h[r[0]][i] = !h[r[0]][i];
self.setState({ hits: h });
} });
})(i);
}
return { name: r[1], color: r[2], steps: steps };
});

var LANES = [
['Kick','#FFB32C',[1,1,1,1,0,0,1,1,1]],
['Hats / perc','#7CC4F5',[0,1,1,1,0,1,1,1,1]],
['Bass','#FF8A4C',[0,0,1,1,0,0,1,1,0]],
['Chords','#F2E55C',[0,1,1,1,1,1,1,1,0]],
['Lead','#F598B4',[0,0,0,1,0,0,1,1,0]],
['Vocal / FX','#B79CF5',[0,1,0,0,1,1,0,1,0]]
];
var lanes = LANES.map(function (l) {
return { name: l[0], color: l[1], cells: l[2].map(function (v) { return { bg: v ? l[1] : '#303030' }; }) };
});
var energy = [20,40,80,88,28,52,92,100,24].map(function (v) { return { h: v + '%' }; });

var ST = [
['Idea', '#FFB32C', ['Pick a reference', 'Set tempo and key', 'Loop one section'],
'Start from a reference', 'Drop a track you love onto an audio track and decide what you are aiming for before you make a sound.',
'Settle the tempo and the key first. Everything after depends on them.',
['Drag the reference onto an audio track and match the project tempo to it.', 'Loop a few bars of the part you like with Cmd L.', 'Separate the parts: use stem separation if your version of Live has it, or EQ Eight. Low-pass at about 150 Hz to hear kick and bass, low-cut at about 200 Hz to hear hats, vocals and chords.', 'Pick the key in the chord finder above so every later choice fits.']],
['Drums', '#FF8A4C', ['Kick', 'Clap or snare', 'Hats and percussion'],
'Build the drums', 'Kick, clap, hi-hats, percussion. The drum pattern sets the genre before any note is played.',
'Program just the kick until it sits exactly on the reference, then add one sound at a time.',
['Load a Drum Rack on a MIDI track and insert an empty 4-bar clip.', 'Press B and draw the kick, then the clap, then the hats on a 1/16 grid.', 'Swap any sound by dragging a new sample onto its pad.', 'Layer an audio loop on top for texture.']],
['Bass', '#F598B4', ['Root notes', 'Rhythm first', 'Velocity accents'],
'Write the bassline', 'Rhythm, notes and groove. The bass ties the drums to the harmony.',
'When in doubt, play the bottom note of whatever chord is sounding.',
['Find a rhythm on one note first. Change the notes after the rhythm feels right.', 'Move each note to the root of the chord above it.', 'Quantize anything that lands late.', 'Raise the velocity on the downbeats and lower it between them.']],
['Chords', '#F2E55C', ['Pick the scale', 'Stack thirds', 'Chop the rhythm'],
'Add the chords', 'Harmony and progressions. Use the chord finder and the starting loops above.',
'Add the root again an octave up for a fuller chord that cuts through a house mix.',
['Stick to one scale so every note fits.', 'Build triads by stacking every other note of the scale.', 'Chop or stagger the chords on the 1/16 grid so they bounce with the hats.', 'Select all with Cmd A and quantize.']],
['Melody', '#B9E86A', ['Lead or pluck', 'Sample chops', 'Repeat the hook'],
'Find a melody or a sample', 'Leads, plucks and hooks, played in or chopped from a sample.',
'Repetition legitimizes. Repeat a choice and it sounds intentional.',
['Turn on scale mode so every note you draw stays in key.', 'Or drop a sample into Simpler: Classic to play it as chords, 1-Shot for one note at a time, Slice to chop it.', 'In Slice mode, chop by beat and play the slices as a rhythm.', 'Press M to play from the computer keyboard if you have no controller.']],
['Arrange', '#7EE0B0', ['Duplicate the loop', 'Name sections', 'Add and remove'],
'Arrange it into a song', 'Breakdowns, build-ups and drops. Lay the loop out in time and decide what plays where.',
'Make one small change every 8 bars.',
['Consolidate the chops with Cmd J so each layer is one clip.', 'Duplicate the loop along the timeline and add locators for each section.', 'Deactivate layers with 0 where a section should feel smaller.', 'Strip the breakdown to chords only and rebuild from there.']],
['Vocals', '#7CC4F5', ['Record a top line', 'Harmony take', 'Pitch correction'],
'Record vocals (optional)', 'A top line over the finished structure. Skip this stage for an instrumental.',
'Record over a finished structure. It is much easier than singing over a loop.',
['Create an audio track with Cmd T, arm it and set monitoring to Auto.', 'Add a little reverb while you sing. If you hear a delay, turn on reduced latency when monitoring.', 'Duplicate the track and record a harmony.', 'Put Auto Shift first in the chain and set it to the key of the song.']],
['Mix', '#B79CF5', ['Volume', 'EQ and compression', 'Space and automation'],
'Mix for clarity', 'Make the sounds work together, then add your own stamp with effects.',
'Ask what can come down before you ask what to boost.',
['Balance the faders first. Turning down the tops and chords brings out the low end.', 'EQ next: high-pass what a sound does not need.', 'Compress anything with a wide dynamic range, such as vocals. Sidechain the bass to the kick for the pumping feel.', 'Add delay and reverb, and set how much with dry/wet.']],
['Finish', '#EDEDED', ['Limiter last', 'Collect and save', 'Export'],
'Finish and export', 'Polish, save everything in one place and bounce it.',
'Collect All and Save before you send the project to anyone.',
['Put a Limiter last on the main track so nothing gets too loud.', 'Use Collect All and Save so every sample lives in the project folder.', 'Export with Cmd Shift R.', 'For stems, select the tracks first and choose Selected Tracks Only.']]
];
var stages = ST.map(function (g, i) {
var on = i === s.stage;
return { num: i + 1, name: g[0], color: g[1], on: on, bd: on ? '#FFFFFF' : LN,
clips: g[2].map(function (t) { return { t: t }; }),
pick: function () { self.setState({ stage: i }); } };
});
var cg = ST[s.stage];
var SL = [['Notes.dc.html','Open the notes'],['Drums.dc.html','Open the drum page'],['Chords.dc.html','Open the chord finder'],['Chords.dc.html','Open the chord finder'],['Record.dc.html','Open sampling'],['Arrange.dc.html','Open the arrangement page'],['Record.dc.html','Open vocals'],['Mix.dc.html','Open the mix template'],['Notes.dc.html','Open the notes']];
var stage = { href: SL[s.stage][0], linkLabel: SL[s.stage][1], num: s.stage + 1, color: cg[1], title: cg[3], intro: cg[4], tip: cg[5],
steps: cg[6].map(function (t, i) { return { n: i + 1, t: t }; }) };

if (this.master) this.master.gain.value = s.mute.m ? 0 : s.vol.m;
var SD = [['k','Kick','#FFB32C'],['s','Snare / clap','#F598B4'],['c','Closed hat','#7CC4F5'],['o','Open hat','#7EE0B0'],['ch','Chords','#FF8A4C'],['m','Main','#EDEDED']];
var anyHot = false;
var strips = SD.map(function (d) {
var id = d[0], isMain = id === 'm';
var g = isMain ? (s.mute.m ? 0 : s.vol.m) : self.gainFor(id);
var hot = id === 'ch' ? s.chHot : (!isMain && s.playing && s.step >= 0 && s.hits[id][s.step]);
if (!isMain && hot && g > 0) anyHot = true;
if (isMain) hot = anyHot;
var mOn = !!s.mute[id], sOn = !!s.solo[id];
return { name: d[1], color: d[2], hasSolo: !isMain, volVal: Math.round(s.vol[id] * 100), volAria: d[1] + ' volume',
lvl: hot && g > 0 ? Math.round(20 + 80 * g) + '%' : '3%', lvlColor: g > 0.92 ? '#FFB32C' : '#7EE0B0',
setVol: function (e) { var v = {}; for (var k in s.vol) v[k] = s.vol[k]; v[id] = Number(e.target.value) / 100; self.setState({ vol: v }); },
muteOn: mOn, muteAria: 'Mute ' + d[1], muteBg: mOn ? '#FFB32C' : 'transparent', muteFg: mOn ? G : TX,
toggleMute: function () { var m = {}; for (var k in s.mute) m[k] = s.mute[k]; m[id] = !mOn; self.setState({ mute: m }); },
soloOn: sOn, soloAria: 'Solo ' + d[1], soloBg: sOn ? '#7CC4F5' : 'transparent', soloFg: sOn ? G : TX,
toggleSolo: function () { var o2 = {}; for (var k in s.solo) o2[k] = s.solo[k]; o2[id] = !sOn; self.setState({ solo: o2 }); } };
});

var N = 'YOUR NOTES', AD = 'ADDED';
var TR = [
['Kick', '#FFB32C', 86, 0, 0, 'The anchor. Everything else is balanced against it.',
[['EQ Eight', 'Cut anything the kick does not need so the low end stays clean.', N], ['Drum Buss', 'Adds punch, weight and crunch in one device.', N], ['Utility', 'Keep it mono and trim the gain.', N]],
'Set this fader first and leave it. Bring every other track up against it.', 'None. Keep the kick dry.', 'Program the kick alone until it sits exactly on your reference.'],
['Clap', '#FF8A4C', 68, 22, 0, 'Marks beats 2 and 4.',
[['EQ Eight', 'High-pass the lows it does not need.', N], ['Drum Buss', 'A little crunch helps it cut through.', N]],
'Just under the kick.', 'A touch of Reverb (A) for a short tail.', 'Layer two claps or a clap and a snare for a bigger hit.'],
['Hats', '#F2E55C', 54, 10, 0, 'The 8th and 16th note movement.',
[['EQ Eight', 'High-pass everything below the hat itself.', N], ['Auto Pan-Tremolo', 'Slow, subtle left-right movement.', N]],
'Lower than you think. Hats get harsh fast.', 'A little Reverb (A) at most.', 'Vary the velocity before you reach for an effect.'],
['Tops', '#B9E86A', 50, 14, 10, 'An audio loop layered over the MIDI drums for texture.',
[['EQ Eight', 'Low-cut at about 200 Hz so only the tops come through.', N], ['Auto Filter', 'Automate it to open across a build.', N]],
'Tucked behind the hats.', 'Small amounts of both.', 'Chop the loop: select beats and press 0 to mute them.'],
['Bass', '#7EE0B0', 76, 0, 0, 'Ties the drums to the harmony.',
[['Saturator', 'Warmth and harmonics so the bass reads on small speakers.', N], ['EQ Eight', 'Shape it around the kick.', N], ['Compressor', 'Sidechain it to the kick so the bass ducks on every hit.', N], ['Utility', 'Mono the bass.', N]],
'Close to the kick. Together they are the loudest things in the track.', 'None. Reverb on bass blurs the low end.', 'When in doubt, play the bottom note of the chord.'],
['Chords', '#7CC4F5', 60, 30, 14, 'The harmony from the chord finder.',
[['EQ Eight', 'High-pass the lows to leave room for the bass.', AD], ['Chorus-Ensemble', 'Thickens the sound with detuned copies.', N], ['Saturator', 'Warmth.', N], ['Compressor', 'Sidechain to the kick for the pumping feel.', N]],
'Turn these down first when the mix feels crowded.', 'Reverb (A) for space, a little Delay (B).', 'Add the root again an octave up for a fuller chord.'],
['Lead', '#B79CF5', 62, 24, 30, 'The hook: a pluck, a synth line or a chopped sample.',
[['EQ Eight', 'Carve out what clashes with the vocal or chords.', N], ['Saturator', 'A little dirt helps it stand out.', N]],
'Loud enough to follow, quiet enough to leave the vocal room.', 'Delay (B) in time with the tempo, some Reverb (A).', 'Repeat it. Repetition makes it sound intentional.'],
['Vocal', '#F598B4', 72, 30, 24, 'The top line, harmonies and chops.',
[['Auto Shift', 'Pitch correction, first in the chain and set to the song key.', N], ['EQ Eight', 'High-pass the lows, shelf up the highs for shimmer.', N], ['Compressor', 'Threshold down, output up, to even out the take.', N]],
'On top of everything except the kick.', 'Reverb (A) and Delay (B), set by ear with the send knobs.', 'Build the chain once, then Option-drag it to the other vocal tracks.'],
['A Reverb', '#D8B48A', 58, 0, 0, 'A return track. One reverb shared by every track that sends to it.',
[['Reverb', 'Set dry/wet to fully wet, because the dry sound is already on the track.', AD], ['EQ Eight', 'Cut the lows out of the reverb so it does not cloud the mix.', AD]],
'Bring it up until you notice it, then back it off a little.', 'This is where send A arrives.', 'Longer decay means a bigger room.'],
['B Delay', '#E8D94A', 54, 0, 0, 'A return track. One delay shared by every track that sends to it.',
[['Delay', 'Repeats in time with the tempo. Ping pong bounces them left and right.', N], ['Auto Filter', 'Thin out the repeats so they sit behind the dry sound.', AD]],
'Lower than the reverb.', 'This is where send B arrives.', 'Automate a send so the delay only catches the last word of a line.'],
['Main', '#EDEDED', 80, 0, 0, 'Everything ends up here.',
[['Spectrum', 'Shows the frequencies. It is for your eyes and changes nothing.', N], ['Limiter', 'Stops the mix getting too loud. It always goes last.', N]],
'Leave it alone. If the mix is too loud, turn the tracks down instead.', 'None.', 'Use a fade on this track for the outro.']
];
var mx = s.mx || this.mxDefault();
this.live.mx = mx;
this.applyMix();
function mxSet(fn) { return function (e) { var m = { vol: mx.vol.slice(), sa: mx.sa.slice(), sb: mx.sb.slice(), mute: Object.assign({}, mx.mute), solo: Object.assign({}, mx.solo) }; fn(m, e); self.live.mx = m; self.applyMix(); self.setState({ mx: m }); }; }
var mxAnySolo = false;
for (var mq = 0; mq < 8; mq++) if (mx.solo[mq]) mxAnySolo = true;
var hotA = false, hotB = false, hotAny = false, mxHots = [];
for (mq = 0; mq < 8; mq++) {
var aud = !(mx.mute[mq] || (mxAnySolo && !mx.solo[mq])) && mx.vol[mq] > 0.01;
var h8 = s.mxPlay && aud && this.mxHot(mq, s.mxStep);
mxHots.push(h8);
if (h8) { hotAny = true; if (mx.sa[mq] > 0.02) hotA = true; if (mx.sb[mq] > 0.02) hotB = true; }
}
var tracks = TR.map(function (x, i) {
var on = i === s.trk, isTrack = i < 8;
var hot = isTrack ? mxHots[i] : i === 8 ? hotA && !mx.mute[8] : i === 9 ? hotB && !mx.mute[9] : (hotAny && !mx.mute[10]);
var mOn = !!mx.mute[i], sOn = !!mx.solo[i];
return { name: x[0], color: x[1], on: on, bd: on ? '#FFFFFF' : LN, aria: 'Show the device chain for ' + x[0],
hasSends: isTrack, noSends: !isTrack, kind: i === 10 ? 'Everything ends up here' : 'Return: fed by send ' + (i === 8 ? 'A' : 'B'),
volVal: Math.round(mx.vol[i] * 100), saVal: isTrack ? Math.round(mx.sa[i] * 100) : 0, sbVal: isTrack ? Math.round(mx.sb[i] * 100) : 0,
vAria: x[0] + ' volume', aAria: x[0] + ' send to reverb', bAria: x[0] + ' send to delay', mAria: 'Mute ' + x[0], sAria: 'Solo ' + x[0],
lvl: hot ? Math.round(18 + 82 * mx.vol[i]) + '%' : '3%', lvlColor: mx.vol[i] > 0.92 ? '#FFB32C' : '#7EE0B0',
setVol: mxSet(function (m, e) { m.vol[i] = Number(e.target.value) / 100; }),
setA: mxSet(function (m, e) { m.sa[i] = Number(e.target.value) / 100; }),
setB: mxSet(function (m, e) { m.sb[i] = Number(e.target.value) / 100; }),
mOn: mOn, mBg: mOn ? '#FFB32C' : 'transparent', mFg: mOn ? G : TX, toggleM: mxSet(function (m) { m.mute[i] = !mOn; }),
sOn: sOn, sBg: sOn ? '#7CC4F5' : 'transparent', sFg: sOn ? G : TX, toggleS: mxSet(function (m) { m.solo[i] = !sOn; }),
pick: function () { self.setState({ trk: i }); } };
});
var D0 = this.mxDefault();
var TRY = [
['Hear only kick and bass', 'The foundation. Get these two balanced before anything else.', function (m) { m.solo = { 0: true, 4: true }; m.mute = {}; }],
['Turn the chords and tops down', 'Your notes: turn down the tops and chords and you hear the low end much more.', function (m) { m.solo = {}; m.vol[5] = 0.25; m.vol[3] = 0.2; }],
['Drown the vocal in reverb', 'Send A at full: the vocal moves to the back of the room. Pull it down again to bring it forward.', function (m) { m.solo = { 7: true, 5: true }; m.sa[7] = 1; m.sb[7] = 0; }],
['Delay on the lead', 'Send B at full: every lead note repeats in time. Too much and the repeats crowd the next note.', function (m) { m.solo = { 6: true, 0: true }; m.sb[6] = 1; m.sa[6] = 0; }],
['Take the kick out', 'Everything feels like it is floating. This is the breakdown trick from the Arrange page.', function (m) { m.solo = {}; m.mute = { 0: true }; }]
];
var mxTries = TRY.map(function (r, i) { return { label: r[0], pick: function () { var m = self.mxDefault(); r[2](m); self.live.mx = m; self.applyMix(); self.setState({ mx: m, mxTry: i }); if (!self.mxTimer) self.mxStart(); } }; });
var cx = TR[s.trk];
var trk = { name: cx[0], color: cx[1], role: cx[5], level: cx[7], sends: cx[8], tip: cx[9],
chain: cx[6].map(function (d, i) { return { name: (i + 1) + '. ' + d[0], why: d[1], src: d[2], srcColor: d[2] === N ? '#FFB32C' : '#7CC4F5' }; }) };

var padDeg = has ? (isMajor ? [0, 4, 5, 3] : [0, 5, 2, 6]) : [];
var PADC = ['#B79CF5', '#FF8A4C', '#7CC4F5', '#FFB32C'];
var padDefs = [];
[0, 2, 4, nS].forEach(function (r) { var rr = Math.min(r, nS); padDefs.push([names[rr % nS], 0, function () { self.playMidis([self.melMidi[rr]], 0, 0.45); }, null]); });
(has ? padDeg : [0, 0, 0, 0]).forEach(function (d) { padDefs.push([has ? all[d].name : names[0], 1, function () { if (has) self.playMidis(all[d].midi, 0, 0.9); }, null]); });
padDefs.push(['Hat', 2, function () { var ac = self.audio(); if (ac) self.noise(ac, ac.currentTime + 0.01, 'highpass', 7000, 0.05, 0.4); }, 'c']);
padDefs.push(['Open hat', 2, function () { var ac = self.audio(); if (ac) self.noise(ac, ac.currentTime + 0.01, 'highpass', 6000, 0.3, 0.4); }, 'o']);
padDefs.push(['Clap', 2, function () { var ac = self.audio(); if (ac) self.noise(ac, ac.currentTime + 0.01, 'bandpass', 1800, 0.18, 0.6); }, 's']);
padDefs.push(['Rim', 2, function () { var ac = self.audio(); if (ac) self.noise(ac, ac.currentTime + 0.01, 'bandpass', 3200, 0.04, 0.6); }, null]);
padDefs.push(['Kick', 3, function () { var ac = self.audio(); if (ac) self.kick(ac, ac.currentTime + 0.01, 1); }, 'k']);
(has ? padDeg.slice(0, 3) : [0, 0, 0]).forEach(function (d) { padDefs.push(['Bass ' + (has ? all[d].root : names[0]), 3, function () { self.playMidis([(has ? all[d].midi[0] : 48 + s.root) - 12], 0, 0.5); }, null]); });
var pads = padDefs.map(function (p, i) {
var lit = s.pad === i || (p[3] && s.playing && s.step >= 0 && s.hits[p[3]][s.step]);
return { label: p[0], aria: 'Play ' + p[0], bg: lit ? '#FFFFFF' : PADC[p[1]], anim: s.playing ? 'paused' : 'running',
delay: '-' + (((i % 4) + Math.floor(i / 4)) * 0.3).toFixed(1) + 's',
press: function () { try { p[2](); } catch (e) {} self.setState({ pad: i }); setTimeout(function () { self.setState({ pad: -1 }); }, 150); } };
});
var GR = [
['1/4', 4, 'Quarter notes. One step per beat, four in a bar.', 'The kick in house and techno. Also where the clap sits, on beats 2 and 4.', ['1', '2', '3', '4']],
['1/8', 8, 'Eighth notes. Two steps per beat, eight in a bar. Count them 1 and 2 and.', 'Hi-hats in a basic beat, simple basslines, and the off-beat: the "and" between two kicks.', ['1', '&', '2', '&', '3', '&', '4', '&']],
['1/16', 16, 'Sixteenth notes. Four steps per beat, sixteen in a bar. Count them 1 e and a.', 'Your notes use this grid for chords and hat variations. Most house and tech house rhythm lives here.', ['1', 'e', '&', 'a', '2', 'e', '&', 'a', '3', 'e', '&', 'a', '4', 'e', '&', 'a']],
['1/32', 32, 'Thirty-second notes. Eight steps per beat. Too fast to count.', 'Snare rolls at the end of a build, and fast hat flickers.', null],
['1/8 triplet', 12, 'Three even steps per beat where there would normally be two. Count them 1 trip let.', 'A rolling, galloping feel. Shuffle and swing come from this.', ['1', 'trip', 'let', '2', 'trip', 'let', '3', 'trip', 'let', '4', 'trip', 'let']],
['1/16 triplet', 24, 'Six even steps per beat where there would normally be four.', 'Trap hat rolls, and quick fills that tumble into the next bar.', null]
];
var gr = GR[s.gridSel], gridCellsList = [];
for (var gi = 0; gi < gr[1]; gi++) {
var onB = gi % (gr[1] / 4) === 0;
gridCellsList.push({ bg: onB ? '#7CC4F5' : '#3E5A6E', count: gr[4] ? gr[4][gi] : (onB ? String(gi / (gr[1] / 4) + 1) : ''), fw: onB ? 700 : 400, fg: onB ? TX : MU });
}
var gridOpts = GR.map(function (g, i) { var on = i === s.gridSel; return { label: g[0], on: on, bg: on ? A : P2, fg: on ? G : TX, bd: on ? A : LN, pick: function () { self.setState({ gridSel: i, grun: 0 }); } }; });
var CNT = ['1', 'e', '&', 'a', '2', 'e', '&', 'a', '3', 'e', '&', 'a', '4', 'e', '&', 'a'];
var SYN = [
['On the beat', [0, 4, 8, 12], 'Every note lands with the kick. Solid and square, with no syncopation at all.'],
['Off-beat', [2, 6, 10, 14], 'Every note lands on the "and", exactly halfway between two kicks. The simplest syncopation, and the house hi-hat and stab.'],
['Pushed', [3, 7, 11, 15], 'Every note lands one 16th early, on the "a" just before the beat. It feels like the part is leaning forward.'],
['3-3-2', [0, 3, 6, 8, 11, 14], 'Groups of three, three and two 16ths. It starts with the kick, then drifts away from it and snaps back. Used all over house, tech house and Afro house.'],
['Skip the one', [2, 5, 8, 11, 14], 'Nothing on beat 1. Leaving the strongest beat empty makes everything after it feel like an answer.'],
['Late', [1, 5, 9, 13], 'Every note lands one 16th after the beat, on the "e". It drags behind the kick for a lazy feel.']
];
var sy = SYN[s.syn], synCells = [];
for (var si = 0; si < 16; si++) {
var hit = sy[1].indexOf(si) >= 0, beat = si % 4 === 0;
synCells.push({ bg: hit ? (beat ? A : '#F598B4') : (beat ? '#424242' : '#2E2E2E'), count: CNT[si], fw: hit ? 700 : 400, fg: hit ? TX : '#8C8C8C' });
}
var synOpts = SYN.map(function (g, i) { var on = i === s.syn; return { label: g[0], on: on, bg: on ? A : P2, fg: on ? G : TX, bd: on ? A : LN, pick: function () { self.setState({ syn: i, grun: 0 }); } }; });
var synCount = CNT.map(function (c, i) { return sy[1].indexOf(i) >= 0 ? c.toUpperCase() : '·'; }).join(' ');
var CG = [
['Held', 'ONE NOTE PER BAR', [0], 15, 'One long chord for the whole bar. No rhythm of its own, so the drums do all the moving. Good for breakdowns and pads.'],
['On every beat', '1/4 GRID', [0, 4, 8, 12], 3, 'A chord on each beat, right with the kick. Strong and simple, but it competes with the kick for space.'],
['Off-beat stabs', '1/8 GRID', [2, 6, 10, 14], 1, 'A short chord on each "and", in the gaps between kicks. Kick and chord take turns. This is the classic house stab.'],
['3-3-2 push', '1/16 GRID', [0, 3, 6, 8, 11, 14], 2, 'Only the 1/16 grid can do this one. The hits fall three, three and two steps apart, so they slide against the kick.']
];
var cgRows = CG.map(function (r, ri) {
var cells = [];
for (var q = 0; q < 16; q++) {
var hit = r[2].indexOf(q) >= 0, held = false;
r[2].forEach(function (hh) { if (q > hh && q < hh + r[3]) held = true; });
cells.push({ bg: hit ? '#FF8A4C' : held ? '#8A4F30' : (q % 4 === 0 ? '#424242' : '#2E2E2E') });
}
return { name: r[0], grid: r[1], note: r[4], cells: cells, run: s.grun === 3 + ri, play: function () { self.playGrid(3 + ri, r[2], r[3]); } };
});
var EQD = [
['Kick', '#FFB32C', [['hp', 30], ['bell', 60, 3], ['bell', 300, -4], ['bell', 3500, 3]],
[['30 Hz', 'High-pass', 'the rumble below the kick. You cannot hear it and it eats headroom.'], ['50 to 80 Hz', 'Small boost', 'for weight, if the kick feels thin.'], ['250 to 400 Hz', 'Cut', 'the boxy, cardboard part.'], ['2 to 4 kHz', 'Small boost', 'for the click, so it reads on small speakers.']]],
['Bass', '#7EE0B0', [['hp', 30], ['bell', 250, -3], ['bell', 800, 2], ['shelf', 6000, -4]],
[['30 Hz', 'High-pass', 'what is below the lowest note.'], ['200 to 300 Hz', 'Cut', 'a little mud, so it does not cloud the chords.'], ['700 Hz to 1 kHz', 'Small boost', 'so the notes can be heard on a phone.'], ['Above 6 kHz', 'Roll off', 'fizz that the hats need more than the bass does.']]],
['Chords', '#7CC4F5', [['hp', 200], ['bell', 350, -3], ['bell', 3000, -2], ['shelf', 10000, 2]],
[['150 to 250 Hz', 'High-pass', 'to leave the low end to the kick and bass.'], ['300 to 400 Hz', 'Cut', 'the muddy build-up when several notes stack.'], ['2 to 4 kHz', 'Dip', 'when a vocal or lead has to sit on top.'], ['Above 10 kHz', 'Gentle shelf', 'for air, if they sound dull.']]],
['Lead', '#B79CF5', [['hp', 250], ['bell', 500, -2], ['bell', 2500, 2.5]],
[['200 to 300 Hz', 'High-pass', 'everything under the lowest note.'], ['400 to 600 Hz', 'Cut', 'if it sounds honky or nasal.'], ['2 to 3 kHz', 'Small boost', 'to bring it forward. Skip this if there is a vocal.']]],
['Vocal', '#F598B4', [['hp', 90], ['bell', 300, -3], ['bell', 4000, 3], ['shelf', 11000, 3]],
[['80 to 100 Hz', 'High-pass', 'Your notes: carve out the lows you do not need.'], ['200 to 400 Hz', 'Cut', 'the boxy, close-to-the-mic sound.'], ['3 to 5 kHz', 'Boost', 'for presence, so words are clear.'], ['Above 10 kHz', 'High shelf', 'Your notes: brings out the shimmer.']]],
['Clap', '#FF8A4C', [['hp', 150], ['bell', 220, 2], ['bell', 4000, 3]],
[['150 Hz', 'High-pass', 'to keep it out of the low end.'], ['200 Hz', 'Small boost', 'for body, if it sounds thin.'], ['3 to 5 kHz', 'Boost', 'for the crack.']]],
['Hats', '#F2E55C', [['hp', 500], ['bell', 4000, -2.5], ['shelf', 10000, 2]],
[['400 to 600 Hz', 'High-pass', 'hard. Hats have nothing useful down there.'], ['3 to 5 kHz', 'Cut', 'if they are harsh or tiring.'], ['Above 10 kHz', 'Gentle shelf', 'for sparkle.']]],
['Reverb return', '#D8B48A', [['hp', 400], ['shelf', 7000, -6]],
[['300 to 500 Hz', 'High-pass', 'so the reverb does not add mud under the mix.'], ['Above 7 kHz', 'Roll off', 'so the tail sits behind the dry sound.']]]
];
var ec = EQD[s.eq], eqPath = '';
for (var ei = 0; ei <= 100; ei++) {
var ef = 20 * Math.pow(1000, ei / 100), edb = 0;
ec[2].forEach(function (bd) {
var o2 = Math.log(ef / bd[1]) / Math.LN2;
if (bd[0] === 'hp') edb += ef < bd[1] ? Math.max(-30, 18 * o2) : 0;
else if (bd[0] === 'bell') edb += bd[2] * Math.exp(-0.5 * Math.pow(o2 / 0.55, 2));
else edb += bd[2] / (1 + Math.exp(-o2 * 3));
});
eqPath += (ei ? ' L' : 'M') + (ei * 4) + ' ' + Math.max(4, Math.min(116, 60 - edb * 5)).toFixed(1);
}
var eqOpts = EQD.map(function (e, i) { var on = i === s.eq; return { label: e[0], on: on, bg: on ? A : P2, fg: on ? G : TX, bd: on ? A : LN, pick: function () { self.setState({ eq: i }); } }; });
var eqMoves = ec[3].map(function (m) { return { f: m[0], a: m[1], w: m[2] }; });

function tog(on) { return { bg: on ? A : 'transparent', fg: on ? G : TX, bd: on ? A : '#777777' }; }
var t7 = tog(s.seventh), ts = tog(s.stack);

return {
roots: roots, scales: scales, chords: chords, whites: whites, blacks: blacks, progs: progs, chartGroups: chartGroups,
pats: pats, drumRows: drumRows, lanes: lanes, energy: energy, stages: stages, stage: stage,
rhyOpts: rhyOpts, chgOpts: chgOpts, chgNote: chgNote, rhyCells: rhyCells, rhyNote: rh.note, labChips: labChips, melRows: melRows, melGens: melGens, melMods: melMods, barMap: barMap,
melHow: s.melHow < 0 ? 'Pick a method below to write an idea, or click cells to write your own.' : GEN[s.melHow][1],
lab: s.lab, labLabel: s.lab ? 'Stop' : 'Play loop', labBg: s.lab ? 'transparent' : A, labFg: s.lab ? A : G,
labDrums: s.labDrums, ldBg: tl.bg, ldFg: tl.fg, ldBd: tl.bd,
toggleLabDrums: function () { self.setState({ labDrums: !s.labDrums }); },
toggleLab: function () { if (s.lab) self.stopDrums(); else { self.live.lab = true; if (!self.timer) self.startDrums({ lab: true }); else self.setState({ lab: true }); } },
loopLen: has ? 'LOOP: ' + (seqLen * s.chg / 16) + ' BARS' : 'NO CHORDS IN THIS SCALE',
labNote: has ? 'Press the play button on any starting loop above to load it here. The lit chord is the one sounding.' : 'This scale has no chord row, so the loop plays drums and melody only. Pick a seven-note scale for chords.',
melNote: 'This grid is one bar, the same 16 steps as the chord rhythm, and it repeats every bar. Rows are the notes of ' + names[0] + ' ' + sc.name + ', so every cell fits the key. Click cells to write, one note per step.',
fxChord: has ? 'For ' + cur.name + ': set the Shift knobs to ' + shifts + ' semitones.' : 'Pick a seven-note scale above to see Shift values for a chord.',
fxScale: 'For this page: set Scale to ' + names[0] + ' ' + sc.name + '. In Live 12 you can also switch on the device’s scale button so it follows the clip’s scale.',
patName: pat.name, patBpm: s.bpm, patNote: pat.note, strips: strips, tracks: tracks, trk: trk, pads: pads, mxTries: mxTries,
mxTip: s.mxTry < 0 ? 'Pick one of these to hear a mixing move, or grab a fader yourself.' : TRY[s.mxTry][1],
mxOn: s.mxPlay, mxLabel: s.mxPlay ? 'Stop' : 'Play the demo loop', mxBg: s.mxPlay ? 'transparent' : A, mxFg: s.mxPlay ? A : G,
mxPos: s.mxStep < 0 ? 'STOPPED' : 'BAR ' + (Math.floor(s.mxStep / 16) + 1) + ' OF 4',
mxToggle: function () { if (self.mxTimer) self.mxStop(); else self.mxStart(); },
mxReset: function () { var m = self.mxDefault(); self.live.mx = m; self.applyMix(); self.setState({ mx: m, mxTry: -1 }); },
cgRows: cgRows, gridOpts: gridOpts, gridCellsList: gridCellsList, gridCells: gr[1], gridWhat: gr[2], gridUse: gr[3], synOpts: synOpts, synCells: synCells, synWhat: sy[2], synCount: synCount,
gRunA: s.grun === 1, gRunB: s.grun === 2, gDur: (4 * 60 / s.bpm).toFixed(3) + 's',
playGridA: function () { self.playGrid(1, gr[1]); }, playGridB: function () { self.playGrid(2, sy[1]); }, heroBeat: s.playing ? 'Stop the beat' : 'Play a beat', eqOpts: eqOpts, eqMoves: eqMoves, eqPath: eqPath, eqName: ec[0], eqColor: ec[1],
demoOn: s.demo >= 0, demoDur: (5 * 4 * 60 / 124).toFixed(3) + 's', demoDropAt: (4 * 4 * 60 / 124).toFixed(3) + 's', buildLabel: s.demo < 0 ? 'Hear a build and drop' : 'Stop',
playBuild: function () { self.playBuild(); },
scaleName: sc.name, hasChords: has, noChords: !has,
chordsTitle: has ? 'The seven chords in ' + names[0] + ' ' + sc.name : names[0] + ' ' + sc.name + ' on the keyboard',
noChordMsg: sc.name + ' has ' + sc.iv.length + ' notes, so it does not stack into seven chords. Use it for melodies and basslines. The keyboard below shows every note in it.',
bpmDown: function () { self.setBpm(s.bpm - 1); }, bpmUp: function () { self.setBpm(s.bpm + 1); },
tap: function () { self.tap(); },
rootDown: function () { self.setState({ root: (s.root + 11) % 12 }); }, rootUp: function () { self.setState({ root: (s.root + 1) % 12 }); },
scaleDown: function () { self.setState({ scale: (s.scale + SC.length - 1) % SC.length, deg: 0 }); }, scaleUp: function () { self.setState({ scale: (s.scale + 1) % SC.length, deg: 0 }); },
playing: s.playing, playLabel: s.playing ? 'Stop' : 'Play beat', playBg: s.playing ? 'transparent' : A, playFg: s.playing ? A : G,
meterState: s.playing ? 'running' : 'paused',
pos: s.step < 0 ? '1 . 1 . 1' : '1 . ' + (Math.floor(s.step / 4) + 1) + ' . ' + (s.step % 4 + 1),
toggleDrums: function () { if (self.timer) self.stopDrums(); else self.startDrums(); },
keyName: names[0] + ' ' + sc.name,
rootName: names[0],
scaleNotes: names.join(' '),
sel: { roman: cur.roman, name: cur.name, bass: cur.root, playLabel: has ? 'Play chord' : 'Play scale',
midiNotes: cur.midi.map(function (m, i) { return cur.nm[i] + (Math.floor(m / 12) - 1); }).join('  ') },
playSel: function () { if (has) self.playMidis(cur.midi, 0, 1.6); else cur.midi.forEach(function (m, i) { self.playMidis([m], i * 0.2, 0.45); }); },
seventhOn: s.seventh, seventhBg: t7.bg, seventhFg: t7.fg, seventhBd: t7.bd,
toggleSeventh: function () { self.setState({ seventh: !s.seventh }); },
stackOn: s.stack, stackBg: ts.bg, stackFg: ts.fg, stackBd: ts.bd,
toggleStack: function () { self.setState({ stack: !s.stack }); }
};
}
}
</script>
</body>
</html>
