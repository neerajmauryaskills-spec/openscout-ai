
const examples = [
  "Find a RAG chatbot with Google Drive integration",
  "Find an open-source AI coding agent",
  "Find a React dashboard with authentication",
  "Find a Python FastAPI SaaS starter",
  "Find an open-source PDF question-answering system",
];

export default function Home() {
  return (
    <main className="openscout-page">

      <nav className="navbar">

        <div className="brand">
          <span className="brand-icon">◈</span>
          OpenScout AI
        </div>

        <div className="nav-links">
          <a href="#features">Features</a>
          <a href="#how">How it works</a>

          <a
            href="https://github.com"
            target="_blank"
            rel="noreferrer"
          >
            GitHub
          </a>
        </div>

      </nav>


      <section className="hero">

        <div className="hero-badge">
          AI research assistant for open-source software
        </div>

        <h1>
          Find the best open-source
          <span> projects for your idea.</span>
        </h1>

        <p className="hero-copy">
          Describe what you want to build.
          OpenScout AI searches GitHub, evaluates
          repository signals and ranks projects
          worth exploring before you build from scratch.
        </p>


        <form
          className="search-box"
          action="/search"
          method="GET"
        >

          <textarea
            name="q"
            placeholder="Example: Find a production-ready RAG chatbot with React, Python, PostgreSQL and Google Drive..."
            rows={3}
            required
          />

          <button type="submit">
            Find Projects →
          </button>

        </form>


        <p className="example-label">
          TRY AN EXAMPLE
        </p>


        <div className="example-list">

          {examples.map((example) => (

            <a
              key={example}
              href={
                "/search?q=" +
                encodeURIComponent(example)
              }
            >
              {example}
            </a>

          ))}

        </div>

      </section>


      <section
        className="features-section"
        id="features"
      >

        <div
          className="section-heading"
          id="how"
        >

          <span>
            HOW OPENSCOUT WORKS
          </span>

          <h2>
            From idea to reusable code.
          </h2>

          <p>
            OpenScout looks beyond GitHub stars
            to identify projects that better match
            what you actually want to build.
          </p>

        </div>


        <div className="feature-grid">

          <article>
            <div>01</div>
            <h3>Search GitHub</h3>
            <p>
              Discover relevant public repositories
              using multiple targeted searches.
            </p>
          </article>

          <article>
            <div>02</div>
            <h3>Analyse evidence</h3>
            <p>
              Review repository metadata,
              technologies, activity and licensing.
            </p>
          </article>

          <article>
            <div>03</div>
            <h3>Rank intelligently</h3>
            <p>
              Balance relevance and quality instead
              of sorting projects only by stars.
            </p>
          </article>

          <article>
            <div>04</div>
            <h3>Reuse smarter</h3>
            <p>
              Evaluate existing projects before
              building everything from scratch.
            </p>
          </article>

        </div>

      </section>

    </main>
  );
}
