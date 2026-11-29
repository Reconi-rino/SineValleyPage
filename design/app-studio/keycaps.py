"""Bake orthographic silicone keycaps with a common upper-left strip light.
Run with the destination directory as the sole argument. Requires NumPy and Pillow.
"""
from pathlib import Path
import sys
import numpy as np
from PIL import Image

def rounded_distance(x,y,w,h,r):
    dx,dy=np.abs(x)-w+r,np.abs(y)-h+r
    return np.hypot(np.maximum(dx,0),np.maximum(dy,0))+np.minimum(np.maximum(dx,dy),0)-r

def bake(dest):
    y,x=np.mgrid[-1:1:256j,-1.25:1.25:320j]
    edge=-rounded_distance(x,y,1.21,.95,.24)
    shoulder=np.clip(edge/.18,0,1)
    dish=np.exp(-1.3*((x/.95)**2+(y/.65)**2))
    height=.20*np.sin(shoulder*np.pi/2)-.066*dish
    dy,dx=np.gradient(height,.00784,.00784)
    light=(.88-.53*dx-.48*dy)/np.sqrt(1+dx*dx+dy*dy)
    grain=np.random.default_rng(94).normal(0,1.75,x.shape)
    strip=rounded_distance(x,y,.56,.085,.06)
    window=np.clip(.5-strip/.016,0,1)
    spread=np.exp(-1.35*((x/.99)**2+(y/.63)**2)) * shoulder
    alpha=np.uint8(255*np.clip(edge/.01+.5,0,1))
    palette={'lab':([207,207,195],[255,85,0]),'stage':([70,76,71],[0,210,160]),'vintage':([174,150,119],[196,106,40])}
    for name,(base,led) in palette.items():
        base,led=np.array(base),np.array(led)
        off=base*(.58+.46*light[...,None])+grain[...,None] - 9*dish[...,None]
        for active in [False,True]:
            rgb=off.copy()
            if active:
                strength=(.55+.43*spread)*shoulder
                rgb=rgb*(1-strength[...,None])+led*strength[...,None]
                rgb+=19*spread[...,None]
            frost=led*.68+255*.32 if active else base*.74
            rgb=rgb*(1-window[...,None])+frost*window[...,None]
            rim=np.exp(-((strip-.009)/.018)**2)
            rgb+=rim[...,None]*(-7+8*np.tanh(y/.05))[...,None]
            rgba=np.dstack((np.uint8(np.clip(rgb,0,255)),alpha))
            image=Image.fromarray(rgba).resize((160,128),Image.Resampling.LANCZOS)
            image.save(dest/f"keycap-{name}-{'on' if active else 'off'}.webp",quality=91,method=6)

if __name__=='__main__':
    bake(Path(sys.argv[1]))

