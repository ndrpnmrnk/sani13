set -e; cd /tmp/film
[ v/outro.mp4 -nt v/outro_l.mp4 ] && ffmpeg -v error -y -i v/outro.mp4 -loop 1 -framerate 30 -t 6.9 -i logo.png -loop 1 -framerate 30 -t 6.9 -i url.png -filter_complex "[1:v]format=rgba,fade=t=in:st=0.35:d=0.8:alpha=1,scale=w='trunc(1920*(1.06-0.06*min(1,t/2.4))/2)*2':h='trunc(1080*(1.06-0.06*min(1,t/2.4))/2)*2':eval=frame:flags=bicubic[l];[2:v]format=rgba,fade=t=in:st=1.5:d=0.7:alpha=1[u];[0:v][l]overlay=(W-w)/2:(H-h)/2:shortest=1[a];[a][u]overlay=0:0:shortest=1,fade=t=out:st=6.25:d=0.6,format=yuv420p[v]" -map "[v]" -frames:v 207 -c:v libx264 -crf 16 -preset veryfast -profile:v high -g 30 -video_track_timescale 15360 -color_primaries bt709 -color_trc bt709 -colorspace bt709 -color_range tv v/outro_l.mp4
python3 - <<'P'
import sys; sys.path.insert(0,'/tmp/film'); from tl import CUT
open('/tmp/film/list.txt','w').write(''.join(f"file 'v/{'outro_l' if k=='outro' else k}.mp4'\n" for k,_ in CUT))
P
ffmpeg -v error -y -f concat -safe 0 -i list.txt -i mix.m4a -map 0:v -map 1:a -c copy -movflags +faststart sani13_trailer.mp4
ffprobe -v error -show_entries stream=codec_name,width,height,r_frame_rate,nb_frames,duration -of csv=p=0 sani13_trailer.mp4; ls -la sani13_trailer.mp4
