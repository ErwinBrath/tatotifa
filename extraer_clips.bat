@echo off
if not exist assets mkdir assets
set INPUT=Screenrecorder-2026-12-30-22-14-19-301-1.mp4

ffmpeg -y -ss 00:00:02.0 -to 00:00:04.8 -i "%INPUT%" -c:v libx264 -crf 18 -preset fast -c:a aac assets\etapa1_arbol.mp4
ffmpeg -y -ss 00:00:00.0 -to 00:00:01.9 -i "%INPUT%" -c:v libx264 -crf 18 -preset fast -c:a aac assets\etapa2_jabali.mp4
ffmpeg -y -ss 00:00:07.8 -to 00:00:09.0 -i "%INPUT%" -c:v libx264 -crf 18 -preset fast -c:a aac assets\etapa3_ciervo.mp4
ffmpeg -y -ss 00:00:09.0 -to 00:00:10.1 -i "%INPUT%" -c:v libx264 -crf 18 -preset fast -c:a aac assets\etapa4_cocinar.mp4
ffmpeg -y -ss 00:00:04.8 -to 00:00:07.8 -i "%INPUT%" -c:v libx264 -crf 18 -preset fast -c:a aac assets\etapa5_refugio.mp4
ffmpeg -y -ss 00:00:10.1 -to 00:00:13.89 -i "%INPUT%" -c:v libx264 -crf 18 -preset fast -c:a aac assets\etapa6_bebida.mp4

echo Clips generados en assets\
pause
