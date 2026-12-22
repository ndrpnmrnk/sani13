# Глазами проверить нельзя услышать, поэтому сверяем: ноты мелодии слышны, стык петли гладкий, спектр не перекошен
import json,subprocess,numpy as np,sys
D='/home/claude/sani13/public/assets/'; M=json.load(open(D+'music.json'))
for k,m in M.items():
    for f in [k]+([k+'_b'] if m['b'] else []):
        x=np.frombuffer(subprocess.run(['ffmpeg','-loglevel','error','-i',D+f'm_{f}.mp3','-f','f32le','-ac','1','-ar','44100','-'],capture_output=True).stdout,np.float32); a=int(m['pre']*44100); L=int(m['len']*44100); w=x[a-2000:a+2000]; v=x[a+L-2000:a+L+2000]; n=min(len(w),len(v)); c=np.corrcoef(w[:n],v[:n])[0,1]; S=np.abs(np.fft.rfft(x[a:a+L]))**2; fr=np.fft.rfftfreq(L,1/44100); b=[S[(fr>=lo)&(fr<hi)].sum() for lo,hi in((20,120),(120,500),(500,2000),(2000,6000),(6000,16000))]; b=np.array(b)/sum(b); e=np.array([np.sqrt((q**2).mean()) for q in np.array_split(x[a:a+L],16)]); print(f'{f:10} {m["len"]:5.1f}с стык {c:.2f} спектр',' '.join(f'{q*100:4.0f}' for q in b),' громкость',' '.join(f'{q*100:.0f}' for q in e))
