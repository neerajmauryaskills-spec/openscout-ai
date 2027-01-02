OpenScout Reel Maker | Local starter
=====================================
Use your own footage or a clip you have permission to edit.
Install Python 3.9+ from https://www.python.org/downloads/ and a current
FFmpeg build with libx264 from https://ffmpeg.org/download.html.
Extract this ZIP. Open a terminal in the extracted folder and check
ffmpeg -version. Copy your clip here as input.mp4.

Windows:
  py reel.py "input.mp4" --start 0 --length 15
macOS or Linux:
  python3 reel.py "input.mp4" --start 0 --length 15

You may use another input file name in quotes. Start is in seconds.
Length is 15, 30 or 60 seconds, limited by the available footage.
The full picture sits on a blurred background. Add --crop to fill the
frame with a center crop instead. Review the framing before posting.
The new H.264 1080x1920 MP4 sits beside your input. Existing files are
never overwritten. Rename a previous export before repeating a command.
The script keeps the first audio track when present. It does not pick
highlights, remove pauses, transcribe audio or post to social networks.
For those editing tools visit https://www.openscoutai.online/reel-maker.
No network service or API key is used by this script.

Optional soundtrack
Copy music you own or have permission to publish into this folder.
MP3, WAV, FLAC, M4A and OGG are supported. Example for Windows:
  py reel.py "input.mp4" --music "song.mp3" --music-start 5 --volume 25 --mix
On macOS or Linux use python3 instead of py. This skips the first five
seconds of the song and mixes it at 25% with any original audio. Omit
--mix to replace the original. Volume accepts 1-100 (default 30).
Short songs end in silence on the music track. Longer songs stop with
the video. To keep video audio alone, omit all soundtrack options.
