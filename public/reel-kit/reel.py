"""Create one vertical MP4 from local footage with Python 3 and FFmpeg."""
import argparse
from pathlib import Path
import shutil
import subprocess


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("video", type=Path)
    parser.add_argument("--start", type=int, default=0, help="First second")
    parser.add_argument("--length", type=int, choices=(15, 30, 60), default=15)
    parser.add_argument("--crop", action="store_true", help="Fill the frame by cropping the edges")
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
        "-t", str(args.length), "-filter_complex", graph,
        "-map", "[v]", "-map", "0:a:0?", "-map_metadata", "-1",
        "-r", "30", "-c:v", "libx264", "-preset", "veryfast", "-crf", "20",
        "-pix_fmt", "yuv420p", "-c:a", "aac", "-movflags", "+faststart",
        "-abort_on", "empty_output_stream", str(output),
    ]
    if subprocess.run(command).returncode:
        parser.error("Export failed. Check the start time, video format and FFmpeg build. A partial output may need removal.")
    print(f"Created {output}")


if __name__ == "__main__":
    main()
