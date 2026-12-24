"""V7 ambient score. CLI arguments: cue JSON, output WAV."""
from pathlib import Path
import sys
import wave
import json
import numpy as np

source, dest = map(Path, sys.argv[1:])
cue=json.loads(source.read_text(encoding="utf-8"))
sr=48000
duration=cue['duration']
n=round(sr*duration)
audio=np.zeros((n,2),np.float32)
tau=2*np.pi
def ease(t):
    return .5-.5*np.cos(np.pi*np.clip(t,0,1))
# Same harmonic colours as the reference, with overlapping six-second changes.
# Each oscillator runs on an absolute clock. A held note crosses a boundary
# without a new attack or an abrupt phase change.
chords=[[146.83,220,277.18,329.63,440],
        [123.47,185,220,293.66,369.99],
        [98,146.83,220,246.94,329.63],
        [110,164.81,220,293.66,329.63]]
levels=[.131,.083,.079,.073,.059]
for onset in range(0,int(np.ceil(duration)),18):
    start=max(0,onset-6)
    stop=min(duration,onset+18)
    t=np.arange(start*sr,round(stop*sr))/sr
    w=np.ones(len(t))
    if onset:w*=ease((t-start)/6)
    if onset+18<duration:w*=1-ease((t-stop+6)/6)
    w*=.835+.128*np.sin(tau*.045*t)+.037*np.sin(tau*.016*t+.68)
    for j,f in enumerate(chords[(onset//18)%4]):
        ph=tau*f*t
        ph2=ph*(1+(0.00118 if j%2==0 else -.00105))+.57*j
        p=np.sin(ph)+.068*np.sin(2*ph)
        q=np.sin(ph2)+.068*np.sin(2*ph2)
        pan=.35+.075*j
        warm=ease((t-duration*cue['acts'][0])/10)
        open_up=ease((t-duration*cue['acts'][1])/15)
        amp=.55*levels[j]*w*(1-(.36 if j>=3 else 0)*(1-warm)+.09*open_up)
        audio[start*sr:round(stop*sr),0]+=amp*(p*(1-.5*pan)+q*.25)
        audio[start*sr:round(stop*sr),1]+=amp*(q*(.5+.5*pan)+p*.25)
# Low, soft air. Wider at major cuts. Avoid sharp high-frequency hisses.
rng=np.random.default_rng(712142026)
def air(length):
    freq=np.fft.rfftfreq(length,1/sr)
    spec=np.fft.rfft(rng.normal(size=length))
    spec*= (1-np.exp(-(freq/110)**2))*((1+(freq/465)**2)**-1.43+.048*np.exp(-((freq-1440)/880)**2))
    out=np.fft.irfft(spec,n=length)
    return out/np.std(out)
# Clip the tails at both edit boundaries, including very short preview exports.
def add(start, samples):
    lo, hi = max(0,start), min(n,start+len(samples))
    if hi>lo:
        audio[lo:hi] += samples[lo-start:hi-start]

for j,ts in enumerate(cue['transitions']):
    main=ts in cue['whooshes']
    dur=3.25 if main else 2.84
    idx=int((ts+.10-dur*.5)*sr)
    size=int(dur*sr)
    u=np.arange(size)/size
    env=(np.sin(np.pi*u)**2.3)*(.0059 if main else .0038)
    a=air(size)*env
    b=air(size)*env
    add(idx,np.column_stack([a*(1.05-.17*u),(.85*a+.45*b)*(.9+.15*u)]))
# A few rounded upper harmonics, no clicks, drum hits, or pauses for stamps.
for j,(ts,f) in enumerate(cue['chimes']):
    t=np.arange(4*sr)/sr
    env=ease(t/.29)*np.exp(-t/.87)*ease((4-t)/1.5)
    v=(np.sin(tau*f*t)+.042*np.sin(tau*2*f*t))*.0205*env
    idx=int(ts*sr)
    add(idx,v[:,None]*np.array([.94,1.04] if j%2 else [1.04,.94]))
# Soft paper rustle, without a transient.
for i,ts in enumerate(cue['folds']):
    r=int(1.55*sr)
    u=np.arange(r)/r
    crinkle=air(r)*np.sin(u*np.pi)**3*(.0017+.00055*np.cos(u*65))
    start=int(sr*(ts-.68))
    add(start,crinkle[:,None]*[.88,1])
# A gentle onset and full fade to silence.
attack, release = min(sr*3, n//4), min(sr*6, n//3)
audio[:attack]*=ease(np.arange(attack)/attack)[:,None]
audio[-release:]*=ease(np.arange(release)[::-1]/release)[:,None]
audio*=.932
if not np.max(np.abs(audio)) < .98:
    raise ValueError("Audio overload. Reduce simultaneous cues.")
with wave.open(str(dest),'wb') as out:
    out.setparams((2,2,sr,0,'NONE','NONE'))
    out.writeframes(np.round(audio*32767).astype('<i2').tobytes())
