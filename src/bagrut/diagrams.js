// SVG diagrams for the geometry cards (ported as-is from the original
// "שינון גיאומטריה" game). figureSvg(key) returns an <svg> string.
/* eslint-disable */
const O=[120,90],R=68,f=n=>Math.round(n*10)/10,pt=p=>f(p[0])+' '+f(p[1]);
const P=(d,c=O,r=R)=>{const a=d*Math.PI/180;return[c[0]+r*Math.cos(a),c[1]-r*Math.sin(a)]};
const sub=(a,b)=>[a[0]-b[0],a[1]-b[1]],add=(a,b)=>[a[0]+b[0],a[1]+b[1]],mul=(a,k)=>[a[0]*k,a[1]*k],nrm=v=>{const l=Math.hypot(v[0],v[1])||1;return[v[0]/l,v[1]/l]},mid=(a,b)=>[(a[0]+b[0])/2,(a[1]+b[1])/2],dist=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1]);
const L=(a,b,c='')=>`<line x1="${f(a[0])}" y1="${f(a[1])}" x2="${f(b[0])}" y2="${f(b[1])}" class="${c}"/>`;
const PG=(ps,c='')=>`<polygon points="${ps.map(p=>f(p[0])+','+f(p[1])).join(' ')}" class="${c}"/>`;
const CI=(c,r,cl='')=>`<circle cx="${f(c[0])}" cy="${f(c[1])}" r="${f(r)}" class="${cl}"/>`;
const DT=p=>`<circle cx="${f(p[0])}" cy="${f(p[1])}" r="2.6" class="dot"/>`;
const T=(p,s,dx=0,dy=0,c='')=>`<text x="${f(p[0]+dx)}" y="${f(p[1]+dy)}" class="${c}">${s}</text>`;
const TL=(p,s,c=O,k=11)=>{const u=nrm(sub(p,c));return T(add(p,mul(u,k)),s)};
const RA=(p,a,b,s=8)=>{const u=mul(nrm(sub(a,p)),s),v=mul(nrm(sub(b,p)),s);return`<path d="M${pt(add(p,u))}L${pt(add(add(p,u),v))}L${pt(add(p,v))}" class="mk"/>`};
const AN=(p,a,b,r=16,c='mk')=>{const u=nrm(sub(a,p)),v=nrm(sub(b,p)),cr=u[0]*v[1]-u[1]*v[0];return`<path d="M${pt(p)}L${pt(add(p,mul(u,r)))}A${r} ${r} 0 0 ${cr>0?1:0} ${pt(add(p,mul(v,r)))}Z" class="${c}"/>`};
const TK=(a,b,n=1)=>{const m=mid(a,b),u=nrm(sub(b,a)),q=[-u[1],u[0]];let s='';for(let i=0;i<n;i++){const o=add(m,mul(u,(i-(n-1)/2)*4));s+=L(add(o,mul(q,-5)),add(o,mul(q,5)),'mk')}return s};
const foot=(p,a,b)=>{const d=sub(b,a),t=((p[0]-a[0])*d[0]+(p[1]-a[1])*d[1])/(d[0]**2+d[1]**2);return add(a,mul(d,t))};
const ix=(a,b,c,d)=>{const r=sub(b,a),s=sub(d,c),den=r[0]*s[1]-r[1]*s[0],t=((c[0]-a[0])*s[1]-(c[1]-a[1])*s[0])/den;return add(a,mul(r,t))};
const lc=(F,Q,c=O,r=R)=>{const d=nrm(sub(Q,F)),w=sub(F,c),b=w[0]*d[0]+w[1]*d[1],k=w[0]**2+w[1]**2-r*r,h=Math.sqrt(Math.max(b*b-k,0));return[add(F,mul(d,-b-h)),add(F,mul(d,-b+h))]};
const tri3=(A,B,C)=>PG([A,B,C])+TL(A,'A',cen(A,B,C))+TL(B,'B',cen(A,B,C))+TL(C,'C',cen(A,B,C));
const cen=(A,B,C)=>[(A[0]+B[0]+C[0])/3,(A[1]+B[1]+C[1])/3];
const quad=(ps,n='ABCD')=>{const c=mul(ps.reduce(add,[0,0]),1/ps.length);return PG(ps)+ps.map((p,i)=>TL(p,n[i],c)).join('')};
const G={
c1(){const A=P(60),B=P(100),E=P(180),F=P(0);return CI(O,R)+L(O,A,'hl')+L(O,B,'hl')+L(E,F,'hl')+DT(O)+T(O,'O',0,11)+TL(A,'A')+TL(B,'B')+TL(E,'E')+TL(F,'F')},
c2(){const A=P(115),B=P(55),C=P(-25),D=P(-85);return CI(O,R)+L(O,A)+L(O,B)+L(O,C)+L(O,D)+L(A,B,'hl')+L(C,D,'hl')+AN(O,A,B,14,'mk hlm')+AN(O,C,D,14,'mk hlm')+DT(O)+T(O,'O',-12,0)+TL(A,'A')+TL(B,'B')+TL(C,'C')+TL(D,'D')},
c3(){const A=P(150),B=P(30),E=mid(A,B),C=P(90);return CI(O,R)+L(A,B)+L(O,C,'hl')+RA(E,B,O)+TK(A,E)+TK(E,B)+DT(O)+T(O,'O',0,11)+TL(A,'A')+TL(B,'B')+TL(C,'C')+T(E,'E',-9,9)},
c4(){const A=P(140),B=P(40),C=P(-40),D=P(-140),E=mid(A,B),F=mid(C,D);return CI(O,R)+L(A,B)+L(C,D)+L(O,E,'hl')+L(O,F,'hl')+RA(E,B,O)+RA(F,C,O)+TK(A,B)+TK(C,D)+DT(O)+T(O,'O',-10,0)+TL(A,'A')+TL(B,'B')+TL(C,'C')+TL(D,'D')},
c5(){const A=P(210),B=P(-30),C=P(95);return CI(O,R)+L(C,A)+L(C,B)+L(O,A,'hl')+L(O,B,'hl')+AN(C,A,B,20,'mk hlm')+AN(O,A,B,14,'mk hlm')+DT(O)+T(O,'O',0,-10)+T(O,'2x',0,24,'a')+T(C,'x',2,30,'a')+TL(A,'A')+TL(B,'B')+TL(C,'C')},
c6(){const A=P(215),B=P(-35),V=[P(60),P(100),P(145)];return CI(O,R)+L(A,B,'hl')+V.map(v=>L(v,A)+L(v,B)+AN(v,A,B,15,'mk hlm')+T(add(v,mul(nrm(sub(mid(A,B),v)),28)),'x',0,0,'a')).join('')+TL(A,'A')+TL(B,'B')},
c7(){const A=P(170),B=P(110),E=P(-60),C=P(50),D=P(-10),F=P(-130);return CI(O,R)+L(A,B,'hl')+L(C,D,'hl')+L(E,A)+L(E,B)+L(F,C)+L(F,D)+AN(E,A,B,18,'mk hlm')+AN(F,C,D,18,'mk hlm')+TK(A,B)+TK(C,D)+TL(A,'A')+TL(B,'B')+TL(C,'C')+TL(D,'D')+TL(E,'E')+TL(F,'F')},
c8(){const E=P(180),F=P(0),A=P(62);return CI(O,R)+L(E,F,'hl')+L(A,E)+L(A,F)+RA(A,E,F)+DT(O)+T(O,'O',0,11)+TL(A,'A')+TL(E,'E')+TL(F,'F')},
c9(){const A=P(45),u=nrm(sub(A,O)),t=[-u[1],u[0]];return CI(O,R)+L(add(A,mul(t,-70)),add(A,mul(t,70)))+L(O,A,'hl')+RA(A,O,add(A,mul(t,30)))+DT(O)+T(O,'O',0,11)+TL(A,'A')},
c10(){const A=P(65),E=P(-60),C=P(195),u=nrm(sub(A,O));let t=[-u[1],u[0]];if(t[0]*(E[0]-A[0])+t[1]*(E[1]-A[1])<0)t=mul(t,-1);return CI(O,R)+L(add(A,mul(t,-60)),add(A,mul(t,75)))+L(A,E,'hl')+L(C,A)+L(C,E)+AN(A,add(A,mul(t,30)),E,18,'mk hlm')+AN(C,A,E,20,'mk hlm')+TL(A,'A')+TL(E,'E')+TL(C,'C')},
c11(){const F=[222,90],th=Math.acos(R/dist(F,O))*180/Math.PI,A=P(th),E=P(-th);return CI(O,R)+L(F,A,'hl')+L(F,E,'hl')+L(O,F,'dsh')+L(O,A)+L(O,E)+RA(A,O,F)+RA(E,O,F)+AN(F,A,O,24,'mk hlm')+AN(F,O,E,28,'mk hlm')+TK(F,A)+TK(F,E)+DT(O)+T(O,'O',-10,0)+TL(A,'A')+TL(E,'E')+T(F,'F',8,0)},
c13(){const A=P(105),B=P(-25),C=P(215);return CI(O,R)+tri3(A,B,C)+[[A,B],[B,C],[C,A]].map(([a,b])=>{const M=mid(a,b);return L(M,add(O,mul(nrm(sub(O,M)),22)),'dsh hl')+RA(M,b,O,6)}).join('')+DT(O)+T(O,'O',10,-6)},
c14(){const A=[30,160],B=[214,160],C=[96,22],a=dist(B,C),b=dist(A,C),c=dist(A,B),s=a+b+c,I=[(a*A[0]+b*B[0]+c*C[0])/s,(a*A[1]+b*B[1]+c*C[1])/s],r=dist(I,foot(I,A,B));return CI(I,r,'hl')+tri3(A,B,C)+[A,B,C].map(v=>L(v,add(I,mul(nrm(sub(I,v)),18)),'dsh')).join('')+DT(I)+T(I,'O',10,-4)},
c15(){const A=P(115),B=P(35),C=P(-70),D=P(200);return CI(O,R)+quad([A,B,C,D])+AN(A,B,D,16,'mk hlm')+AN(C,B,D,16,'mk hlm')+T(add(A,mul(nrm(sub(O,A)),34)),'180°-x',0,0,'a')+T(add(C,mul(nrm(sub(O,C)),30)),'x',0,0,'a')},
c16(){const c=[120,92],r=50,an=[110,20,-60,-150],ln=an.map(d=>{const q=P(d,c,r),u=nrm(sub(q,c));return[q,add(q,[-u[1],u[0]])]}),V=an.map((_,i)=>{const j=(i+1)%4;return ix(...ln[i],...ln[j])});return CI(c,r)+quad([V[3],V[0],V[1],V[2]])+ln.map(l=>DT(l[0])).join('')},
c17(){const N=[88,90],M=[160,90],r1=46,r2=58,d=72,a=(r1*r1-r2*r2+d*d)/(2*d),h=Math.sqrt(r1*r1-a*a),X=[N[0]+a,90],A=[X[0],90-h],B=[X[0],90+h];return CI(N,r1)+CI(M,r2)+L(A,B)+L(N,M,'hl')+RA(X,A,M,7)+TK(A,X)+TK(X,B)+DT(N)+DT(M)+T(N,'N',0,-10)+T(M,'M',0,-10)+T(A,'A',0,-9)+T(B,'B',0,10)},
c18(){const N=[74,90],M=[170,90],C=[114,90];return CI(N,40)+CI(M,56)+L(N,M,'hl')+DT(N)+DT(M)+DT(C)+T(N,'N',0,-10)+T(M,'M',0,-10)+T(C,'C',7,-9)},
c19(){const a=[0,60,120,180,240,300],I=a.map(d=>P(d)),Q=a.map(d=>P(d,O,R/Math.cos(Math.PI/6)));return CI(O,R)+PG(I,'hl')+PG(Q)+I.map(p=>L(O,p,'dsh')).join('')+DT(O)},
c_in(){const A=P(140),B=P(-30),C=P(60),D=P(230),X=ix(A,B,C,D),arc=(a,b)=>`<path d="M${pt(P(a))}A${R} ${R} 0 0 0 ${pt(P(b))}" class="hl"/>`;return CI(O,R)+arc(60,140)+arc(-130,-30)+L(A,B)+L(C,D)+AN(X,A,C,14,'mk hlm')+DT(X)+TL(A,'A')+TL(B,'B')+TL(C,'C')+TL(D,'D')},
c_out(){const F=[234,90],[a1,a2]=lc(F,P(40)),[b1,b2]=lc(F,P(-40));return CI(O,R)+L(F,a2)+L(F,b2)+AN(F,a2,b2,22,'mk hlm')+DT(a1)+DT(b1)+DT(a2)+DT(b2)+T(F,'F',-2,-10)},
c_ptan(){const A=P(90),B=P(-90);return CI(O,R)+L([20,22],[220,22])+L([20,158],[220,158])+L(A,B,'hl')+RA(A,O,[200,22])+RA(B,O,[200,158])+DT(O)+T(O,'O',10,0)+T(A,'A',10,-8)+T(B,'B',10,9)},
c_chords(){const A=P(140),B=P(-30),C=P(60),D=P(230),X=ix(A,B,C,D);return CI(O,R)+L(A,X,'hl')+L(X,B,'hl')+L(C,D)+DT(X)+T(X,'X',0,14)+TL(A,'A')+TL(B,'B')+TL(C,'C')+TL(D,'D')},
c_secs(){const F=[228,158],[a1,a2]=lc(F,[60,112]),[b1,b2]=lc(F,[80,40]);return CI(O,R)+L(F,a2,'hl')+L(F,b2)+DT(a1)+DT(a2)+DT(b1)+DT(b2)+T(F,'F',4,10)},
c_tansec(){const F=[228,158],d=dist(F,O),base=Math.atan2(-(F[1]-O[1]),F[0]-O[0])*180/Math.PI,th=Math.acos(R/d)*180/Math.PI,A=P(base-th),[s1,s2]=lc(F,[60,112]);return CI(O,R)+L(F,A,'hl')+RA(A,O,F,7)+L(F,s2)+L(O,A,'dsh')+DT(s1)+DT(s2)+DT(A)+T(F,'F',4,10)+TL(A,'A')},
t_supp(){const B=[120,135],C=[168,42];return L([18,135],[222,135])+L(B,C,'hl')+AN(B,[222,135],C,18,'mk hlm')+AN(B,C,[18,135],26,'mk')+T(B,'α',34,-14,'a')+T(B,'180°-α',-44,-20)},
t_vert(){const X=[120,90],a=[30,40],b=[210,140],c=[30,140],d=[210,40];return L(a,b)+L(c,d)+AN(X,d,b,18,'mk hlm')+AN(X,c,a,18,'mk hlm')+T(X,'α',32,0,'a')+T(X,'α',-32,0,'a')},
t_par(){const p=[70,172],q=[172,12],X1=ix(p,q,[0,60],[1,60]),X2=ix(p,q,[0,125],[1,125]);return L([15,60],[225,60])+L([15,125],[225,125])+L(p,q)+AN(X1,[225,60],q,16,'mk hlm')+AN(X2,[225,125],q,16,'mk hlm')+AN(X2,[15,125],p,16,'mk hlm')+T(X1,'α',22,-10,'a')+T(X2,'α',22,-10,'a')+T(X2,'α',-22,12,'a')},
t_tri(){const A=[30,150],B=[210,150],C=[135,30];return tri3(A,B,C)+AN(A,B,C,20)+AN(B,C,A,20)+AN(C,A,B,18)},
t_ext(){const A=[25,150],B=[165,150],C=[100,35];return tri3(A,B,C)+L(B,[232,150],'dsh')+AN(B,[232,150],C,18,'mk hlm')+AN(A,B,C,18)+AN(C,A,B,16)},
t_isob(){const A=[120,22],B=[45,158],C=[195,158];return tri3(A,B,C)+AN(B,C,A,24,'mk hlm')+AN(C,A,B,24,'mk hlm')+T(B,'α',36,-10,'a')+T(C,'α',-36,-10,'a')},
t_isoeq(){const A=[120,22],B=[45,158],C=[195,158];return tri3(A,B,C)+L(A,B,'hl')+L(A,C,'hl')+AN(B,C,A,24)+AN(C,A,B,24)+T(B,'α',36,-10)+T(C,'α',-36,-10)},
t_iso(){const A=[120,22],B=[45,158],C=[195,158],H=[120,158];return tri3(A,B,C)+L(A,H,'hl')+RA(H,C,A)+TK(B,H)+TK(H,C)+AN(A,B,H,28,'mk hlm')+AN(A,H,C,32,'mk hlm')+T(H,'H',0,12)},
t_isoc(){const A=[120,22],B=[45,158],C=[195,158],H=[120,158];return tri3(A,B,C)+L(A,B,'hl')+L(A,C,'hl')+L(A,H)+RA(H,C,A)+AN(A,B,H,28)+AN(A,H,C,32)+T(H,'H',0,12)},
t_mid(){const A=[120,22],B=[25,158],C=[215,158],D=mid(A,B),E=mid(A,C);return tri3(A,B,C)+L(D,E,'hl')+TK(A,D)+TK(D,B)+TK(A,E,2)+TK(E,C,2)+T(D,'D',-10,0)+T(E,'E',10,0)},
t_med(){const A=[110,22],B=[25,158],C=[215,158],g=cen(A,B,C);return tri3(A,B,C)+L(A,mid(B,C),'hl')+L(B,mid(A,C),'hl')+L(C,mid(A,B),'hl')+DT(g)+T(g,'G',10,-6)},
t_alt(){const A=[95,25],B=[25,158],C=[215,158],a=foot(A,B,C),b=foot(B,A,C),c=foot(C,A,B),H=ix(A,a,B,b);return tri3(A,B,C)+L(A,a,'hl')+L(B,b,'hl')+L(C,c,'hl')+RA(a,C,A,6)+RA(b,C,B,6)+RA(c,B,C,6)+DT(H)+T(H,'H',10,4)},
t_bisd(){const V=[25,150],r1=[225,150],r2=[205,40],u=nrm(add(nrm(sub(r1,V)),nrm(sub(r2,V)))),Pp=add(V,mul(u,135)),F1=foot(Pp,V,r1),F2=foot(Pp,V,r2);return L(V,r1)+L(V,r2)+L(V,add(V,mul(u,200)),'dsh')+L(Pp,F1,'hl')+L(Pp,F2,'hl')+RA(F1,V,Pp,7)+RA(F2,V,Pp,7)+TK(Pp,F1)+TK(Pp,F2)+DT(Pp)+T(Pp,'P',10,-4)+AN(V,r1,Pp,34)+AN(V,Pp,r2,40)},
t_perpb(){const A=[45,145],B=[195,145],M=[120,145],Pp=[120,40];return L(A,B)+L([120,168],[120,18],'dsh')+RA(M,B,Pp)+L(Pp,A,'hl')+L(Pp,B,'hl')+TK(A,M)+TK(M,B)+TK(Pp,A,2)+TK(Pp,B,2)+DT(Pp)+T(Pp,'P',0,-11)+T(A,'A',-9,4)+T(B,'B',9,4)},
t_pyth(){const C=[45,150],A=[45,40],B=[205,150];return tri3(A,B,C)+RA(C,A,B)+T(mid(A,C),'a',-11,0,'a')+T(mid(C,B),'b',0,13,'a')+T(mid(A,B),'c',9,-9,'a')},
t_rmed(){const C=[45,150],A=[45,40],B=[205,150],M=mid(A,B);return tri3(A,B,C)+RA(C,A,B)+L(C,M,'hl')+TK(A,M)+TK(M,B)+TK(C,M)+T(M,'M',9,-8)},
t_3060(){const C=[40,150],B=[40,62],A=[192,150];return tri3(A,B,C)+RA(C,B,A)+L(C,B,'hl')+AN(A,B,C,30,'mk hlm')+T(A,'30°',-46,-9,'a')+AN(B,C,A,16)+T(B,'60°',13,26)},
t_thales(){const V=[20,160],e1=[228,160],e2=[205,30],d=[40,-110],p1=[95,160],p2=[170,160],q1=ix(p1,add(p1,d),V,e2),q2=ix(p2,add(p2,d),V,e2);return L(V,e1)+L(V,e2)+L(p1,q1,'hl')+L(p2,q2,'hl')+T(mid(V,p1),'a',0,12,'a')+T(mid(p1,p2),'b',0,12,'a')+T(mid(V,q1),'c',-8,-8,'a')+T(mid(q1,q2),'d',-8,-8,'a')},
t_bisr(){const A=[95,25],B=[25,158],C=[215,158],D=add(B,mul(sub(C,B),dist(A,B)/(dist(A,B)+dist(A,C))));return tri3(A,B,C)+L(A,D,'hl')+AN(A,B,D,22,'mk hlm')+AN(A,D,C,26,'mk hlm')+T(D,'D',0,12)},
t_sim(){const a=[[20,150],[90,150],[45,95]],k=1.64,b=a.map(p=>[110+(p[0]-20)*k,160+(p[1]-150)*k]);return PG(a)+PG(b)+[a,b].map(t=>AN(t[0],t[1],t[2],12,'mk hlm')+AN(t[1],t[2],t[0],12)).join('')},
t_cong(){const a=[[15,150],[105,150],[40,60]],b=a.map(p=>[p[0]+115,p[1]]);return PG(a)+PG(b)+[a,b].map(t=>TK(t[0],t[1])+TK(t[1],t[2],2)+TK(t[2],t[0],3)).join('')},
t_hyalt(){const A=[25,150],B=[215,150],C=[80,150-Math.sqrt(95*95-40*40)],H=[80,150];return tri3(A,B,C)+L(C,H,'hl')+RA(H,B,C,7)+RA(C,A,B,7)+T(H,'H',0,12)},
t_equi(){const A=[120,22],B=[40,160],C=[200,160],g=cen(A,B,C);return tri3(A,B,C)+CI(g,46,'hl')+L(A,mid(B,C),'dsh')+L(B,mid(A,C),'dsh')+L(C,mid(A,B),'dsh')+TK(A,B)+TK(B,C)+TK(C,A)+DT(g)},
q_par(){const A=[25,145],B=[165,145],C=[215,40],D=[75,40];return quad([A,B,C,D])+L(A,C,'dsh')+L(B,D,'dsh')+TK(A,B)+TK(D,C)+TK(B,C,2)+TK(A,D,2)},
q_rhom(){const A=[120,18],B=[205,90],C=[120,162],D=[35,90];return quad([A,B,C,D])+L(A,C,'hl')+L(B,D,'hl')+RA([120,90],B,A)+TK(A,B)+TK(B,C)+TK(C,D)+TK(D,A)},
q_rect(){const A=[35,140],B=[205,140],C=[205,40],D=[35,40];return quad([A,B,C,D])+L(A,C,'hl')+L(B,D,'hl')+RA(A,B,D)+RA(B,C,A)+RA(C,D,B)+RA(D,A,C)},
q_sq(){const A=[60,150],B=[180,150],C=[180,30],D=[60,30];return quad([A,B,C,D])+L(A,C,'hl')+L(B,D,'hl')+RA(A,B,D)+RA(C,D,B)+TK(A,B)+TK(B,C)+TK(C,D)+TK(D,A)+AN(A,B,C,24,'mk hlm')+T(A,'45°',40,-10,'a')},
q_kite(){const A=[120,18],B=[180,72],C=[120,165],D=[60,72];return quad([A,B,C,D])+L(A,C,'hl')+L(B,D)+RA([120,72],B,A,7)+TK(A,B)+TK(A,D)+TK(B,C,2)+TK(D,C,2)},
q_trap(){return quad([[20,150],[220,150],[170,45],[55,45]])},
q_rtrap(){const A=[40,150],B=[215,150],C=[150,45],D=[40,45];return quad([A,B,C,D])+RA(A,B,D)+RA(D,A,C)},
q_isotrap(){const A=[30,150],B=[210,150],C=[160,45],D=[80,45];return quad([A,B,C,D])+L(A,C,'dsh')+L(B,D,'dsh')+AN(A,B,D,18,'mk hlm')+AN(B,C,A,18,'mk hlm')+TK(A,D)+TK(B,C)},
q_tmid(){const A=[20,150],B=[220,150],C=[170,45],D=[65,45],M=mid(A,D),N=mid(B,C);return quad([A,B,C,D])+L(M,N,'hl')+TK(A,M)+TK(M,D)+TK(B,N,2)+TK(N,C,2)},
poly(){const c=[120,96],V=[0,1,2,3,4].map(k=>P(90+72*k,c,76));return PG(V)+L(V[0],V[2],'dsh hl')+L(V[0],V[3],'dsh hl')},
poly4(){const V=[[40,140],[200,150],[175,40],[70,55]];return quad(V)+V.map((p,i)=>AN(p,V[(i+1)%4],V[(i+3)%4],14,'mk hlm')).join('')}
};
const svgCache = {}
export function figureSvg(k) {
  if (!k || !G[k]) return null
  if (!svgCache[k]) svgCache[k] = `<svg viewBox="0 0 240 180" role="img" aria-label="שרטוט">${G[k]()}</svg>`
  return svgCache[k]
}
