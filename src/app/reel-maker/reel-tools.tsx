"use client";

import { useState } from "react";
import Link from "next/link";
import { Captions, Download, Film, Frame, Scissors, Terminal, Video } from "lucide-react";
import { Copy } from "../share";

const tools = [
  {
    name: "Auto-Editor", repo: "WyattBlue/auto-editor", branch: "master",
    task: "Auto cuts", icon: Scissors, setup: "Command line", license: "Unlicense",
    use: "Cut silent gaps from tutorials and talking-head recordings.",
    steps: "Download the release for your OS. Put auto-editor on your PATH, then run the example in your clip folder. Preview the cuts before adding captions.",
    command: "auto-editor input.mp4 --margin 0.2sec",
    app: "https://github.com/WyattBlue/auto-editor/releases/latest",
  },
  {
    name: "Clips AI", repo: "ClipsAI/clipsai", branch: "main",
    task: "Auto cuts", icon: Film, setup: "Python", license: "MIT",
    use: "Find short segments in long interviews and reframe speakers for 9:16.",
    steps: "Set up Clips AI, WhisperX and FFmpeg in a Python environment. Follow the README’s transcription and clip examples. Speaker-aware resizing requires a Hugging Face token and model access.",
  },
  {
    name: "Vibe", repo: "thewh1teagle/vibe", branch: "main",
    task: "Captions", icon: Captions, setup: "Desktop", license: "MIT",
    use: "Transcribe a finished clip locally and export timed SRT subtitles.",
    steps: "Get the app for Windows, macOS or Linux. Choose a transcription model, import your clip and export SRT. Proofread names and import the file into your video editor.",
    app: "https://github.com/thewh1teagle/vibe/releases/latest",
  },
  {
    name: "Whisper", repo: "openai/whisper", branch: "main",
    task: "Captions", icon: Terminal, setup: "Python", license: "MIT",
    use: "Generate subtitles for Hindi, English and other spoken languages.",
    steps: "Install FFmpeg and the openai-whisper Python package following the README. The first run downloads model weights. This command creates a subtitle file for your editor.",
    command: "whisper input.mp4 --model base --output_format srt",
  },
  {
    name: "Shotcut", repo: "mltframework/shotcut", branch: "master",
    task: "Edit & export", icon: Video, setup: "Desktop", license: "GPL-3.0",
    use: "Finish a reel manually with timeline edits, music and transitions.",
    steps: "Install the desktop editor, select a vertical video mode and import your clips. Review the timeline and export an MP4. Use music you have permission to publish.",
    app: "https://www.shotcut.org/download/",
  },
  {
    name: "MoviePy", repo: "Zulko/moviepy", branch: "master",
    task: "Edit & export", icon: Frame, setup: "Python", license: "MIT",
    use: "Automate recurring edits, overlays and batch exports with Python.",
    steps: "Install MoviePy in a virtual environment. Follow the current README examples for VideoFileClip, subclipping and write_videofile. Test one file before batching.",
    command: "python -m pip install moviepy",
  },
];

function Starter() {
  const [seconds, duration] = useState("15");
  const [start, seek] = useState("0");
  const [crop, frame] = useState(false);
  const [python, platform] = useState("py");
  const valid = /^\d{1,6}$/.test(start);
  const command = python + ' reel.py "input.mp4" --start ' + Number(start) +
    " --length " + seconds + (crop ? " --crop" : "");
  return (
    <section className="reel-starter">
      <div className="reel-demo" aria-hidden="true">
        <div className={crop ? "reel-screen fill" : "reel-screen"}>
          <div className="reel-picture"><i/><i/></div>
          <span>9:16</span><b>{seconds === "60" ? "01:00" : "00:"+seconds}</b>
        </div>
        <small>1080 × 1920 · MP4</small>
      </div>
      <div>
        <small>OPENSCOUT STARTER KIT · LOCAL EXPORT</small>
        <h2>Make a vertical clip</h2>
        <p>Choose the start and length. The script trims and reframes the clip, keeping its first audio track. It stops at the end of your footage.</p>
        <div className="reel-fields">
          <label>System
            <select value={python} onChange={e=>platform(e.target.value)}>
              <option value="py">Windows</option><option value="python3">Mac / Linux</option>
            </select>
          </label>
          <label>Start (sec)
            <input inputMode="numeric" maxLength={6} value={start} aria-invalid={!valid} onChange={e=>seek(e.target.value)}/>
          </label>
          <label>Length
            <select value={seconds} onChange={e=>duration(e.target.value)}>
              {["15","30","60"].map(n=><option key={n} value={n}>{n}s</option>)}
            </select>
          </label>
        </div>
        <div className="row chips">
          <button aria-pressed={!crop} onClick={()=>frame(false)}>Blurred background</button>
          <button aria-pressed={crop} onClick={()=>frame(true)}>Center crop</button>
        </div>
        <p>Install <a className="accent" href="https://www.python.org/downloads/">Python 3.9+</a> and <a className="accent" href="https://ffmpeg.org/download.html">FFmpeg</a> with libx264 on your PATH. Extract the ZIP, put <strong>input.mp4</strong> inside and run this in that folder.</p>
        {valid ? <pre>{command}</pre> : <p role="alert">Enter a whole start time from 0 to 999999 seconds.</p>}
        <div className="row">
          <a className="btn primary" href="/openscout-reel-kit.zip" download><Download/> Get starter ZIP</a>
          {valid && <Copy label="Copy command" text={()=>command}/>}
          <a className="accent" href="/reel-kit/reel.py" target="_blank" rel="noreferrer">View script</a>
        </div>
      </div>
    </section>
  );
}

export function ReelTools() {
  const [filter, select] = useState("All tools");
  const matches = tools.filter(t=>filter==="All tools" || t.task===filter || t.setup===filter);
  return <>
    <h2>Free GitHub video tools</h2>
    <p>New to editing? Choose Desktop for ready-made apps. Source ZIPs contain code and require setup. Cloud computing and model hosting may cost extra.</p>
    <div className="row chips" role="group" aria-label="Filter video tools">
      {["All tools","Auto cuts","Captions","Edit & export","Desktop","Python"].map(f=>
        <button key={f} aria-pressed={f===filter} onClick={()=>select(f)}>{f}</button>
      )}
      <a href="#starter">Make a 9:16 clip ↓</a>
    </div>
    <div className="discover-list">
      {matches.map(t=>{
        const url="https://github.com/"+t.repo;
        const Icon=t.icon;
        return <article key={t.repo} className="reel-project">
          <div className="row">
            <span className="discover-icon"><Icon aria-hidden="true"/></span>
            <div><h3>{t.name}</h3><small>{t.setup} · {t.license}</small></div>
          </div>
          <p>{t.use}</p>
          <div className="row">
            {t.app && <a className="btn primary" href={t.app} target="_blank" rel="noreferrer">Get app ↗</a>}
            <a className="btn" href={url+"/archive/refs/heads/"+t.branch+".zip"} aria-label={"Download "+t.name+" source ZIP"}><Download/> Source ZIP</a>
            <a className="accent" href={url} target="_blank" rel="noreferrer">GitHub ↗</a>
          </div>
          <details>
            <summary>Setup and Codex prompt</summary>
            <p>{t.steps}</p>
            {t.command && <pre>{t.command}</pre>}
            <div className="row">
              <a className="accent" href={url+"#readme"} target="_blank" rel="noreferrer">Official guide ↗</a>
              <Copy label="Copy Codex prompt" text={()=>[
                "Help me use "+t.name+" ("+url+") for this task: "+t.use,
                "Check the current official instructions and license. Ask which OS or cloud workspace I use, what clip I own and my desired output.",
                "Explain any dependencies, GPU, account, API or hosting costs. Give setup and an example using input.mp4. If this tool only handles part of the job, explain how to finish a 9:16 MP4 with FFmpeg.",
                "Keep originals untouched. Do not upload footage or install packages without asking me. Never request secrets in chat.",
              ].join("\n")}/>
            </div>
          </details>
        </article>;
      })}
    </div>
    <div id="starter"><Starter/></div>
    <Link className="accent" href="/search?q=video%20editing">Explore more video editing repositories →</Link>
  </>;
}
