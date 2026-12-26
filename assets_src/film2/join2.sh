set -e; cd /tmp/f2
ENC="-c:v libx264 -crf 14 -preset veryfast -profile:v high -g 30 -video_track_timescale 15360 -color_primaries bt709 -color_trc bt709 -colorspace bt709 -color_range tv"
N=$(ffprobe -v error -show_entries stream=nb_frames -of csv=p=0 v/final.mp4)
ffmpeg -v error -y -i v/final.mp4 -loop 1 -framerate 30 -t 10.4 -i logo.png -loop 1 -framerate 30 -t 10.4 -i url.png -filter_complex "[1:v]format=rgba,fade=t=in:st=2.95:d=0.55:alpha=1,scale=w='trunc(1920*(1.08-0.08*min(1,max(0,(t-2.9)/3))*(2-min(1,max(0,(t-2.9)/3))))/2)*2':h='trunc(1080*(1.08-0.08*min(1,max(0,(t-2.9)/3))*(2-min(1,max(0,(t-2.9)/3))))/2)*2':eval=frame:flags=bicubic[l];[2:v]format=rgba,fade=t=in:st=4.4:d=0.7:alpha=1[u];[0:v][l]overlay=(W-w)/2:(H-h)/2:shortest=1[a];[a][u]overlay=0:0:shortest=1,fade=t=out:st=9.75:d=0.5,format=yuv420p[v]" -map "[v]" -frames:v $N $ENC v/final_l.mp4
python3 - <<'P'
import sys; sys.path.insert(0,'/tmp/f2'); from tl import CUT
open('/tmp/f2/list.txt','w').write(''.join(f"file 'v/{'final_l' if k=='final' else k}.mp4'\n" for k,_,_ in CUT))
P
ffmpeg -v error -y -f concat -safe 0 -i list.txt -c copy master.mp4
ffprobe -v error -show_entries stream=nb_frames,duration -of csv=p=0 master.mp4; ls -la master.mp4
