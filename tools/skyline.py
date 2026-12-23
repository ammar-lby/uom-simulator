# Draws the loading-screen skyline (south to north along Oxford Road) and writes it into page.html.
import math, re, pathlib
B, W = [], []
R = lambda x, y, w, h: B.append(f"M{x:g} {y:g}h{w:g}v{h:g}h{-w:g}z")
P = lambda *p: B.append("M" + "L".join(f"{x:g} {y:g}" for x, y in p) + "z")
win = lambda x, y, w, h: W.append(f"M{x:g} {y:g}h{w:g}v{h:g}h{-w:g}z")
def arch(x, y, w, h): W.append(f"M{x:g} {y+h:g}V{y+w*.7:g}Q{x:g} {y+w*.2:g} {x+w/2:g} {y:g}Q{x+w:g} {y+w*.2:g} {x+w:g} {y+w*.7:g}V{y+h:g}z")
def grid(x, y, w, h, nx, ny, gx=.4, gy=.4):
    cw, ch = w/nx, h/ny
    for i in range(nx):
        for j in range(ny): win(round(x+i*cw+cw*gx/2,1), round(y+j*ch+ch*gy/2,1), round(cw*(1-gx),1), round(ch*(1-gy),1))
def spire(x, y, w, h): P((x-w/2, y), (x, y-h), (x+w/2, y))
def tree(x, r=17): B.append(f"M{x-2} 330v-30h4v30zM{x-r} {330-30-r*.7:g}a{r} {r} 0 1 1 {2*r} 0a{r} {r*.8:g} 0 1 1 {-2*r} 0z")
G = 330
# Holy Name
R(40, 236, 150, 94); P((40, 236), (62, 196), (168, 196), (190, 236)); R(86, 108, 58, 222); P((92, 108), (92, 62), (100, 54), (130, 54), (138, 62), (138, 108))
for x in (86, 144): spire(x, 112, 10, 34)
for x in (100, 130): spire(x, 56, 7, 18)
arch(105, 66, 20, 38); [arch(x, 138, 8, 44) for x in (96, 111, 126)]; arch(103, 282, 24, 48); [arch(x, 262, 9, 34) for x in (52, 68, 154, 170)]
tree(212)
# Students' Union
R(234, 240, 116, 90); R(264, 230, 56, 100); R(260, 228, 64, 5); grid(268, 238, 48, 84, 5, 3); grid(236, 246, 26, 78, 2, 3); grid(322, 246, 26, 78, 2, 3)
# Learning Commons
R(366, 214, 84, 116); grid(370, 236, 76, 40, 13, 2, .45, .16); grid(370, 298, 76, 28, 8, 1, .3, .1)
# Whitworth Hall, arch and tower
R(466, 222, 126, 108); P((466, 222), (478, 180), (582, 180), (592, 222)); R(458, 196, 20, 134); spire(468, 198, 24, 48)
for i in range(5): arch(487+i*21, 232, 14, 46); win(487+i*21, 290, 6, 24); win(495+i*21, 290, 6, 24)
P((592, 330), (592, 246), (612, 214), (632, 246), (632, 330)); W.append("M602 330V296Q602 276 612 276Q622 276 622 296V330z")
R(632, 112, 58, 218); P((632, 112), (646, 46), (676, 46), (690, 112)); R(652, 38, 18, 8)
for x in (633, 689): spire(x, 114, 9, 34)
for y in (128, 176, 222): [arch(x, y, 9, 30) for x in (641, 656, 671)]
arch(653, 288, 16, 42)
# Whitworth Building
R(690, 226, 92, 104); P((690, 226), (698, 192), (782, 192), (782, 226))
for i in range(4): arch(699+i*21, 238, 13, 40); win(699+i*21, 292, 13, 22)
# Manchester Museum
R(782, 232, 78, 98); [P((x, 234), (x+10, 208), (x+20, 234)) for x in (782, 840)]; P((800, 232), (814, 200), (828, 200), (842, 232)); spire(821, 202, 9, 30)
for i in range(5): arch(787+i*15, 242, 10, 34); win(787+i*15, 288, 10, 26)
R(860, 170, 46, 160); P((862, 170), (883, 128), (904, 170)); [spire(x, 172, 9, 26) for x in (862, 904)]; arch(868, 224, 30, 40); grid(868, 180, 30, 32, 4, 2); arch(876, 286, 14, 44); arch(877, 146, 12, 18)
tree(926, 15)
# University Place
B.append("M946 330V196Q946 186 994 186Q1042 186 1042 196V330z"); [win(949, y, 90, 2.4) for y in range(202, 292, 9)]; grid(949, 300, 90, 28, 11, 1, .25, .05)
# Kilburn
R(1052, 246, 84, 84); [win(1057+i*8.4, 252, 2.6, 70) for i in range(9)]
# Alliance Manchester Business School
R(1148, 218, 104, 112); R(1218, 146, 40, 184); R(1254, 168, 16, 162); [win(1152+i*5.2, 224, 2.6, 46) for i in range(12)]; grid(1150, 284, 66, 40, 7, 2, .16, .16); grid(1222, 156, 32, 160, 1, 11, .1, .55)
tree(1290, 16)
# RNCM
R(1310, 236, 76, 94); R(1302, 256, 28, 44); grid(1334, 290, 50, 36, 6, 2, .18, .16); grid(1305, 260, 22, 36, 3, 2, .2, .2)
# Main Library: 1930s wing, tower and the fins of the extension
R(1398, 236, 84, 94); [win(1405+i*11, 244, 5, 42) for i in range(7)]; grid(1402, 296, 76, 24, 12, 2, .4, .4)
R(1484, 176, 22, 154); grid(1486, 180, 18, 22, 5, 2, .25, .15)
R(1508, 232, 90, 98)
for i in range(4): P((1511+i*22, 240), (1511+i*22, 206), (1520+i*22, 200), (1520+i*22, 240)); win(1523+i*22, 238, 3, 74); win(1508+i*22, 238, 2, 74)
win(1512, 316, 82, 12)
# City centre towers
R(1622, 150, 24, 180); grid(1624, 156, 20, 168, 2, 14, .4, .4); R(1652, 206, 34, 124); grid(1654, 212, 30, 112, 3, 9, .4, .4); R(1688, 178, 22, 152); grid(1690, 184, 18, 140, 2, 12, .4, .4)
svg = ('<svg viewBox="30 30 1670 300" preserveAspectRatio="xMinYMax meet" aria-hidden="true"><defs><g id="city"><path fill="currentColor" stroke="none" d="' + "".join(B) + '"/><path fill="var(--w)" stroke="none" d="' + "".join(W) + '"/></g></defs><use href="#city"/></svg>'
       '<svg class="lit" viewBox="30 30 1670 300" preserveAspectRatio="xMinYMax meet" aria-hidden="true"><use href="#city"/></svg>')
p = pathlib.Path(__file__).parent.parent / "page.html"
s = p.read_text()
s = re.sub(r"<!--city-->.*?<!--/city-->", lambda m: "<!--city-->" + svg + "<!--/city-->", s, flags=re.S)
p.write_text(s)
print(len(svg), "bytes")
