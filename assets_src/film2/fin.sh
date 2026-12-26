cd /tmp/f2; VF="gblur=sigma=52:sigmaV=1.2:steps=2:enable='eq(n\,1296)+eq(n\,1341)+eq(n\,1384)+eq(n\,1428)+eq(n\,1460)+eq(n\,1492)+eq(n\,1535)+eq(n\,1566)+eq(n\,1598)+eq(n\,1158)'"
P="-c:v libx264 -preset slow -b:v 10200k -maxrate 20000k -bufsize 30000k -profile:v high -pix_fmt yuv420p -g 60 -color_primaries bt709 -color_trc bt709 -colorspace bt709 -color_range tv -passlogfile /tmp/f2/pass"
ffmpeg -v error -y -i master.mp4 -vf "$VF" $P -pass 1 -an -f null /dev/null && ffmpeg -v error -y -i master.mp4 -i mix.m4a -map 0:v -map 1:a -vf "$VF" $P -pass 2 -c:a copy -movflags +faststart Sani13_trailer_2.mp4 && echo OK
ls -la Sani13_trailer_2.mp4; ffprobe -v error -show_entries stream=codec_name,width,height,r_frame_rate,duration,bit_rate -of csv=p=0 Sani13_trailer_2.mp4
