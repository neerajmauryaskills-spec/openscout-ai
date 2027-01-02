"""Create one vertical MP4 from local footage with Python 3 and FFmpeg."""
import argparse
from pathlib import Path
import shutil
import subprocess


def has_audio(ffmpeg, path, start):
    result = subprocess.run([
        ffmpeg, "-nostdin", "-loglevel", "error", "-protocol_whitelist", "file",
        "-ss", str(start), "-i", str(path), "-map", "0:a:0",
        "-frames:a", "1", "-f", "s16le", "pipe:1",
    ], stdout=subprocess.PIPE, stderr=subprocess.DEVNULL)
    return result.returncode == 0 and bool(result.stdout)


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("video", type=Path)
    parser.add_argument("--start", type=int, default=0, help="First second")
    parser.add_argument("--length", type=int, choices=(15, 30, 60), default=15)
    parser.add_argument("--crop", action="store_true", help="Fill the frame by cropping the edges")
    parser.add_argument("--music", type=Path, help="Local soundtrack to replace video audio")
    parser.add_argument("--mix", action="store_true", help="Keep original audio under the music")
    parser.add_argument("--music-start", type=int, default=0)
    parser.add_argument("--volume", type=int, default=30, help="Music level in percent (1-100)")
    args = parser.parse_args()
    source = args.video.resolve()
    if not source.is_file() or source.suffix.lower() not in {".mov", ".mp4", ".mkv", ".webm", ".m4v"}:
        parser.error("Choose a local MP4, MOV, MKV, M4V or WebM file.")
    if args.start < 0:
        parser.error("Start must be zero or higher.")
    ffmpeg = shutil.which("ffmpeg")
    if not ffmpeg:
        parser.error("Install FFmpeg and add it to PATH. See README.txt.")
    output = source.with_name(f"{source.stem}-reel-{args.start}s-{args.length}s.mp4")
    if output.exists():
        parser.error(f"Rename the previous export first: {output}")

    fill = "scale=1080:1920:force_original_aspect_ratio=increase,crop=1080:1920,setsar=1"
    if args.crop:
        graph = f"[0:V:0]{fill}[v]"
    else:
        graph = (
            "[0:V:0]split[base][image];"
            f"[base]{fill},boxblur=24:2[background];"
            "[image]scale=1080:1920:force_original_aspect_ratio=decrease:"
            "force_divisible_by=2,setsar=1[front];"
            "[background][front]overlay=(W-w)/2:(H-h)/2:shortest=1[v]"
        )
    command = [
        ffmpeg, "-hide_banner", "-loglevel", "error", "-nostdin", "-n",
        "-protocol_whitelist", "file", "-ss", str(args.start), "-i", str(source),
    ]
    audio = "0:a:0?"
    if args.music:
        song = args.music.resolve()
        if not song.is_file() or song.suffix.lower() not in {".mp3", ".wav", ".m4a", ".ogg", ".flac"}:
            parser.error("Choose a local MP3, WAV, M4A, OGG or FLAC file.")
        if not 1 <= args.volume <= 100 or args.music_start < 0:
            parser.error("Use volume 1-100 and a non-negative song start.")
        if not has_audio(ffmpeg, song, args.music_start):
            parser.error("Cannot read audio at that song start. Check the file and time.")
        command += ["-protocol_whitelist", "file", "-ss", str(args.music_start),
                    "-i", str(song), "-shortest"]
        graph += f";[1:a:0]volume={args.volume / 100},apad[music]"
        audio = "[music]"
        if args.mix and has_audio(ffmpeg, source, args.start):
            graph += ";[0:a:0][music]amix=inputs=2:duration=longest:normalize=0,alimiter=limit=0.97:level=0[mixed]"
            audio = "[mixed]"
    command += [
        "-t", str(args.length), "-filter_complex", graph,
        "-map", "[v]", "-map", audio, "-map_metadata", "-1",
        "-r", "30", "-c:v", "libx264", "-preset", "veryfast", "-crf", "20",
        "-pix_fmt", "yuv420p", "-c:a", "aac", "-movflags", "+faststart",
        "-abort_on", "empty_output_stream", str(output),
    ]
    if subprocess.run(command).returncode:
        parser.error("Export failed. Check the start time, video format and FFmpeg build. A partial output may need removal.")
    print(f"Created {output}")


if __name__ == "__main__":
    main()
