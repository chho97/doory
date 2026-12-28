"""복주머니 나무 그림(SVG): 밤 매화나무 + 매다는 자리 9개"""
import random,math
def tree():
    R=random.Random(11); segs=[]; fl=[]
    def arc(p,q,c,w0,w1,n=14):
        L=[];Rr=[];pts=[]
        for i in range(n+1):
            t=i/n;x=(1-t)**2*p[0]+2*(1-t)*t*c[0]+t*t*q[0];y=(1-t)**2*p[1]+2*(1-t)*t*c[1]+t*t*q[1]
            dx=2*(1-t)*(c[0]-p[0])+2*t*(q[0]-c[0]);dy=2*(1-t)*(c[1]-p[1])+2*t*(q[1]-c[1]);d=math.hypot(dx,dy) or 1
            w=(w0+(w1-w0)*t)/2*(1+R.uniform(-.09,.09));L.append((x-dy/d*w,y+dx/d*w));Rr.append((x+dy/d*w,y-dx/d*w));pts.append((x,y,dx/d,dy/d))
        P=L+Rr[::-1];segs.append('M'+'L'.join('%.1f %.1f'%a for a in P)+'Z');return pts
    arc((186,446),(177,226),(204,330),36,17); arc((177,238),(204,84),(160,160),17.5,2.5)
    B=[((180,268),(22,196),(92,262),13,3),((184,300),(346,236),(268,300),14,3),((170,196),(48,96),(96,176),11,3),((176,206),(330,118),(262,196),12,3),((184,130),(112,40),(140,96),7,2),((190,120),(268,42),(238,96),7,2)]
    ends=[]
    for b in B:
        pts=arc(*b[:3],b[3],b[4]);ends.append(pts)
        for k in (4,6,8,10,12):
            x,y,dx,dy=pts[k];s=1 if R.random()<.5 else -1;a=math.atan2(dy,dx)+s*R.uniform(.5,1.0);l=R.uniform(16,34)
            if math.sin(a)>.35:a=-a
            q=(x+math.cos(a)*l,y+math.sin(a)*l);arc((x,y),q,((x+q[0])/2+R.uniform(-4,4),(y+q[1])/2+R.uniform(-4,4)),3.4,1.2,5);fl.append((q[0],q[1],R.uniform(4.4,6.4)))
            if R.random()<.75:fl.append((x+R.uniform(-5,5),y-R.uniform(3,7),R.uniform(3.4,5.4)))
        fl.append((b[1][0],b[1][1],5.6))
    def flower(x,y,r):
        a0=R.uniform(0,6.28);c=R.choice(['#ffd9e3','#fff1f4','#ffb9cb']);p=''.join('<circle cx="%.1f" cy="%.1f" r="%.1f"/>'%(x+math.cos(a0+i*1.2566)*r*.72,y+math.sin(a0+i*1.2566)*r*.72,r*.56) for i in range(5))
        return '<g fill="%s">%s</g><circle cx="%.1f" cy="%.1f" r="%.1f" fill="#f2a516"/>'%(c,p,x,y,r*.27)
    F=''.join(flower(*f) for f in fl)
    stars=''.join('<circle cx="%d" cy="%d" r="%.1f" fill="#fff" opacity="%.2f"/>'%(R.randint(4,356),R.randint(6,230),R.uniform(.6,1.5),R.uniform(.35,.9)) for _ in range(38))
    # 기와지붕 마을 실루엣
    def roof(x,w,y,c):
        return '<path d="M%d %dQ%d %d %d %dH%dQ%d %d %d %dQ%d %d %d %dH%dQ%d %d %d %dZ" fill="%s"/><rect x="%d" y="%d" width="%d" height="60" fill="%s"/>'%(x,y-5,x+w*.13,y-6,x+w*.24,y-27,x+w*.76,x+w*.87,y-6,x+w,y-5,x+w*.96,y+3,x+w*.88,y+4,x+w*.12,x+w*.04,y+3,x,y-5,c,x+w*.14,y,w*.72,c)
    town=roof(-30,130,398,'#2a3563')+roof(238,142,394,'#2a3563')+roof(82,86,408,'#232d55')
    win=''.join('<rect x="%d" y="%d" width="13" height="15" rx="1.5" fill="#ffd98a"/>'%p for p in ((6,405),(26,405),(46,405),(274,401),(294,401),(322,401),(118,413)))
    svg=('<defs><linearGradient id="bs" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#1d2752"/><stop offset=".62" stop-color="#46508c"/><stop offset="1" stop-color="#8d7fa8"/></linearGradient></defs><rect width="360" height="450" fill="url(#bs)"/>'
      +stars+'<circle cx="300" cy="58" r="26" fill="#ffeebc"/><circle cx="300" cy="58" r="38" fill="#ffeebc" opacity=".13"/>'+town+win
      +'<path d="M0 428q90-18 180-8t180-6v40H0z" fill="#eef3ff"/>'
      +'<path d="%s" fill="#3b2836"/>'%''.join(segs)+F+'<path d="M0 440q90-9 160-7q26-10 52 0q80-3 148 3v20H0z" fill="#dbe4fb"/>')
    # 매다는 자리: 가지 위의 점(인덱스, 줄 길이)
    S=[(0,11,20),(1,11,18),(2,11,16),(3,11,14),(0,6,20),(1,6,22),(4,12,12),(5,12,12),(2,5,14)]
    slots=[(round(ends[b][k][0],1),round(ends[b][k][1],1),l) for b,k,l in S]
    return svg,slots
# 미리보기 그림용 복주머니
C=[('#e0384f','#f0596c'),('#2f6fb0','#4c8fd6'),('#2e9a63','#4fbb83')]
def bag(x,y,l,i):
    a,b=C[i%3]
    return f'<g transform="translate({x} {y})"><path d="M0 0V{l+6}" stroke="#ffd34d" stroke-width="1.6"/><g transform="translate(-23 {l-6}) scale(.46)"><path d="M22 40C4 60 4 112 50 112S96 60 78 40z" fill="{a}"/><path d="M22 40c8 6 48 6 56 0-6-8-4-18 2-26-8 4-14 2-18-4-4 6-10 6-12 2-2 4-8 4-12-2-4 6-10 8-18 4 6 8 8 18 2 26z" fill="{b}"/><path d="M20 40q30 12 60 0" stroke="#ffd34d" stroke-width="6" fill="none"/><circle cx="50" cy="78" r="19" fill="#ffd34d"/><text x="50" y="87" text-anchor="middle" font-size="25" font-weight="700" fill="#a3302f" font-family="serif">福</text></g><rect x="-22" y="{l+48}" width="44" height="17" rx="8.5" fill="#fff"/><text y="{l+60.5}" text-anchor="middle" font-size="11" font-weight="700" fill="#26213a" font-family="sans-serif">이름{i}</text></g>'

if __name__=='__main__':
    s,sl=tree();print(len(s),sl)
