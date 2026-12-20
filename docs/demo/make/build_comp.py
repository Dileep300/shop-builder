import json
# ---------- timeline ----------
T = {}
t = 0.0
def seg(name, dur):
    global t
    T[name] = (round(t, 3), dur); t = round(t + dur, 3)
seg('intro', 3.6)
seg('s01', 5.0); seg('s02', 6.0); seg('s03', 8.2); seg('s04', 4.866); seg('s05', 3.5)
seg('s06', 8.5); seg('s07', 7.0); seg('s08', 5.2)
seg('s09', 4.5); seg('s10', 4.5); seg('outro', 4.6)
TOTAL = t
S = lambda n: T[n][0]
D = lambda n: T[n][1]
E = lambda n: round(T[n][0] + T[n][1], 3)

CAP = {
 's01': ('01', 'Pick a type', 'Pick what <em>you sell</em>', 'Nine shop types. Each one asks for the right product details.'),
 's02': ('02', 'Basics', 'Make it <em>yours</em>', 'Type your shop name and city. The phone preview updates as you type.'),
 's03': ('03', 'Products', 'Add your <em>products</em>', 'Photos, price and details. Every product gets its own code, like WAT-001.'),
 's04': ('04', 'Look', 'Pick a <em>look</em>', 'Starter looks made for your type. One tap changes colours and fonts.'),
 's05': ('05', 'Preview', 'Phone <em>or</em> laptop', 'See what your buyers see, on both.'),
 's06': ('06', 'Your buyers', 'Buyers shop on <em>their phone</em>', 'They swipe photos, save favourites and add to the cart.'),
 's07': ('07', 'Orders', 'Orders arrive <em>as a message</em>', 'One tap sends the whole order on WhatsApp, with product codes. No fees.'),
 's08': ('08', 'Styles', 'Every shop looks <em>like its own</em>', 'Each type has its own style, so no shop looks like a template.'),
 's09': ('09', 'Dashboard', 'See how <em>it&rsquo;s doing</em>', 'Numbers worked out from your products. Tap one to see which items.'),
 's10': ('10', 'Go live', 'Put it online, <em>free</em>', 'Download your shop and drop it on Netlify. The steps come with it.'),
}

h = []
A = h.append
def timed(tag, cls, start, dur, inner='', extra=''):
    return f'<{tag} class="{cls}" data-start="{start}" data-duration="{round(dur,3)}" {extra}>{inner}</{tag}>'

# captions
caps = ''
for k, (num, eb, title, sub) in CAP.items():
    caps += timed('div', 'clip cap', S(k), D(k),
        f'<p class="eb"><span class="num">{num}</span>{eb}</p><h2>{title}</h2><p class="sub">{sub}</p>', f'id="cap-{k}"')

def win(id_, scenes, start, end):
    vids = ''.join(f'<video class="clip vid" id="v-{s}" src="assets/{s}.mp4" data-start="{S(s)}" data-duration="{D(s)}" muted playsinline></video>' for s in scenes)
    bar = ('<div class="bar"><span class="dots"><i></i><i></i><i></i></span>'
           '<span class="url"><svg viewBox="0 0 16 16" aria-hidden="true"><path d="M4.5 7V5.5a3.5 3.5 0 0 1 7 0V7" fill="none" stroke="currentColor" stroke-width="1.6"/><rect x="3" y="7" width="10" height="7.5" rx="1.8" fill="currentColor"/></svg>dileep300.github.io/shop-builder</span></div>')
    return f'<div class="win" id="{id_}" data-show="{start},{end}">' + bar + f'<div class="screen"><div class="cam" id="cam-{id_}">{vids}</div></div></div>'

wins = win('w1', ['s01', 's02', 's03', 's04', 's05'], S('s01'), E('s05')) + win('w2', ['s09', 's10'], S('s09'), E('s10'))

phone = f'<div class="phone" id="ph" data-show="{S("s06")},{E("s07")}"><div class="ph-screen">' + ''.join(f'<video class="clip vid" id="v-{s}" src="assets/{s}.mp4" data-start="{S(s)}" data-duration="{D(s)}" muted playsinline></video>' for s in ['s06', 's07']) + '</div></div>'

chat = timed('div', 'clip chat', S('s07'), D('s07'), '''
  <div class="c-head"><span class="c-av">LH</span><span><b>Lantern Hour Vintage</b><small>WhatsApp</small></span></div>
  <div class="c-body">
    <div class="bubble" id="bubble">Hi Lantern Hour Vintage! I&rsquo;d like to order:<br>1. <mark id="code">WAT-001</mark> ($240)<br>Total: $240<br>Is everything still available?<span class="c-time" data-layout-ignore>10:42 &#10003;&#10003;</span></div>
    <div class="tag" id="tag"><span class="t-code">WAT-001</span> = Marlowe Field Watch, 1968</div>
  </div>''', 'id="chat"')

MON = [('tattoos', 'Tattoos'), ('home-bakes', 'Home bakes'), ('beauty', 'Beauty'), ('clothing', 'Clothing'), ('shoes', 'Shoes')]
mon = ''.join(f'<div class="mp" id="mp{i}"><div class="mp-ph"><video class="clip vid" id="v-m{i}" src="assets/m-{k}.mp4" data-start="{S("s08")}" data-duration="{D("s08")}" muted playsinline></video></div><p>{lab}</p></div>' for i, (k, lab) in enumerate(MON))
mont = f'<div class="mont" id="mont" data-show="{S("s08")},{E("s08")}">{mon}</div>'

intro = timed('div', 'clip intro', 0, D('intro') + 0.6, '''
  <div class="in-wrap">
    <p class="in-eb"><span class="mark"></span>Shop Builder</p>
    <h1><span class="ln"><span id="in1">Sell on Instagram or WhatsApp?</span></span><span class="ln"><span id="in2"><em>Give buyers a real shop page.</em></span></span></h1>
  </div>''', 'id="intro"')

outro = timed('div', 'clip outro', S('outro'), D('outro'), '''
  <div class="o-wrap">
    <p class="o-brand" id="ob"><span class="mark big"></span>Shop Builder</p>
    <h1 id="ot">A shop page for <em>what you sell</em></h1>
    <p class="chips" id="oc"><span>Free</span><span>No login</span><span>No fees</span><span>9 shop types</span></p>
    <p class="o-url" id="ou">dileep300.github.io/shop-builder</p>
  </div>''', 'id="outro"')

brand = timed('div', 'clip brandtop', S('s01'), round(S('outro') - S('s01'), 3), '<span class="mark"></span>Shop Builder', 'id="brandtop"')
prog = timed('div', 'clip prog', S('s01'), round(S('outro') - S('s01'), 3), '<i id="progfill"></i>', 'id="prog"')

css = open('/home/user/scripts/comp.css').read()
js = open('/home/user/scripts/comp.js').read()
html = f'''<!doctype html>
<html lang="en" data-resolution="landscape">
<head>
<meta charset="UTF-8"><meta name="viewport" content="width=1920, height=1080">
<link rel="stylesheet" href="assets/fonts.css">
<script src="assets/js/gsap.min.js"></script>
<style>{css}</style>
</head>
<body>
<div id="root" data-composition-id="main" data-start="0" data-duration="{TOTAL}" data-width="1920" data-height="1080">
{brand}{caps}{wins}{phone}{chat}{mont}{prog}{outro}{intro}
</div>
<script>
const T = {json.dumps(T)};
const TOTAL = {TOTAL};
{js}
</script>
</body></html>'''
open('/home/user/vid/demo/index.html', 'w').write(html)
print('total', TOTAL); print(T)
