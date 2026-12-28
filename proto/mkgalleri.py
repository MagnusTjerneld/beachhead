# Builds proto/enhetsgalleri.html, the unit gallery, from proto/enhetsgalleri.src.html and the game's own model code and value tables
# in ../index.html, so the gallery always shows the units and numbers that are in the game.
import os,re,sys
here=os.path.dirname(os.path.abspath(__file__))
g=open(os.path.join(here,'..','index.html'),encoding='utf-8').read()
def grab(start,end_marker='\n}\n'):
    i=g.index(start);j=g.index(end_marker,i)+len(end_marker);return g[i:j]
def stmt(start):
    i=g.index(start);j=g.index(';\n',i)+2;return g[i:j]
# issue 332: a stretch of the game's code between its own marker comments, so that code put next to it does not move the cut
def part(name):
    a='/* gallery: %s begin'%name;b='/* gallery: %s end'%name
    for m in(a,b):
        if g.count(m)!=1:sys.exit('mkgalleri.py: the marker "'+m+'" is in index.html '+str(g.count(m))+' times, not once')
    return g[g.index('\n',g.index(a))+1:g.index(b)]
models=[grab('const clamp=','\n'),grab('function hash2(','\n'),grab('function mkCanvas(','\n'),grab('function rng(seed){','\n'),grab('function mat(c){','\n'),grab('function box(w,h,d){','\n'),grab('function cyl(a,b,h,n){','\n'),grab('function mesh(geo,m,x,y,z){','\n'),grab('function rotor(n,len,w,tip){','return r;}\n'),grab('function sh(g){','\n'),
        grab('const _bm=new THREE.Matrix4()','\n  return root;}\n'),grab('let BLOB=null;','return g;}\n'),part('legs'),part('gadda'),part('paint'),grab('function mkUnitMesh(u){'),grab("/* a part built in its parent's frame")]
code='const MATS=new Map(),GEOS=new Map(),TAU=Math.PI*2;\n'+''.join(models)
code+='const R3={lampMat:new THREE.MeshLambertMaterial({color:0xe8e4d0,emissive:0x3a3826})};\n'
cost=re.search(r'const CFG=ENEMY_CFG,COST=(\{[^}]*\})',g).group(1)  # the enemy planner's weights, not SVC_COST
krok=re.search(r"kind:'krok',name:'KROK '[^\n]*",g).group(0)
stats='\n'.join([stmt('const HOVER_Y='),stmt('const hov='),stmt('const ENEMY={'),stmt('const TYPES={'),stmt('const BJORN='),stmt('const ENG2='),stmt('const MG='),stmt('const ROCKET_EXT='),grab('const AA_SETUP=','\n'),stmt('const SCOOT='),stmt('const SIZE_ACC='),stmt('const KROK_COST='),stmt('const GADDA='),stmt('const CALLSIGN='),stmt('const callTag='),
                 'const COST='+cost+';','const KROK_SRC='+repr(krok)+';'])
src=open(os.path.join(here,'enhetsgalleri.src.html'),encoding='utf-8').read()
src=src.replace('/*GAME-MODELS*/',code).replace('/*GAME-STATS*/',stats)
out=sys.argv[1] if len(sys.argv)>1 else os.path.join(here,'enhetsgalleri.html')  # issue 295: CI builds to a temporary file
open(out,'w',encoding='utf-8').write(src)
print('ok',len(src))
