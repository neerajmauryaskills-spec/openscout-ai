
import Link from "next/link";
import { NextRequest } from "next/server";

import {
  POST as runOpenScoutSearch,
} from "@/app/api/search/route";


export const instant = false;


type SearchProps = {
  searchParams: Promise<{
    q?: string;
  }>;
};


type Repo = {
  repository: string;
  github_url: string;
  description: string | null;
  openscout_score: number;
  metadata_score?: number;
  readme_evidence_score?: number;
  stars: number;
  forks: number;
  language: string | null;
  license: string;
  evidence_found: string[];
  not_verified?: string[];
  why_recommended: string[];
  rank: number;
};


const greetings = new Set([
  "hi",
  "hii",
  "hiii",
  "hello",
  "hey",
  "good morning",
  "good afternoon",
  "good evening",
]);


const helpQueries = new Set([
  "help",
  "what can you do",
  "what do you do",
  "what is openscout",
  "how does this work",
  "how do you work",
]);


function MessagePage({
  title,
  message,
}: {
  title: string;
  message: string;
}) {

  return (
    <main className="openscout-page">

      <nav className="navbar">

        <Link
          href="/"
          className="brand"
          style={{
            textDecoration: "none",
            color: "white",
          }}
        >
          <span className="brand-icon">◈</span>
          OpenScout AI
        </Link>

      </nav>


      <section
        style={{
          maxWidth: "780px",
          margin: "0 auto",
          padding: "90px 24px 130px",
        }}
      >

        <article className="repo-card">

          <span className="hero-badge">
            OPENSCOUT AI
          </span>

          <h1
            style={{
              fontSize: "42px",
              margin: "22px 0 15px",
            }}
          >
            {title}
          </h1>

          <p
            style={{
              color: "#969daa",
              lineHeight: 1.7,
            }}
          >
            {message}
          </p>


          <div
            className="example-list"
            style={{
              justifyContent: "flex-start",
              marginTop: "28px",
            }}
          >

            <Link
              href={
                "/search?q=" +
                encodeURIComponent(
                  "Find an open-source AI coding agent"
                )
              }
            >
              AI coding agent
            </Link>

            <Link
              href={
                "/search?q=" +
                encodeURIComponent(
                  "Find a RAG chatbot with Google Drive"
                )
              }
            >
              RAG chatbot
            </Link>

            <Link
              href={
                "/search?q=" +
                encodeURIComponent(
                  "Find a Python FastAPI SaaS starter"
                )
              }
            >
              FastAPI SaaS
            </Link>

          </div>


          <div
            style={{
              marginTop: "30px",
            }}
          >

            <Link
              href="/"
              style={{
                color: "#aa9cff",
              }}
            >
              ← New search
            </Link>

          </div>

        </article>

      </section>

    </main>
  );
}


export default async function SearchPage({
  searchParams,
}: SearchProps) {

  const params = await searchParams;

  const query =
    typeof params.q === "string"
      ? params.q.trim()
      : "";


  const normalised =
    query.toLowerCase();


  if (greetings.has(normalised)) {

    return (
      <MessagePage
        title="Hi! 👋"
        message="Tell me what you want to build. OpenScout will search GitHub and recommend open-source projects that may help you get started."
      />
    );

  }


  if (helpQueries.has(normalised)) {

    return (
      <MessagePage
        title="What OpenScout AI does"
        message="OpenScout discovers public GitHub repositories related to a software idea, evaluates repository signals and ranks useful projects worth exploring."
      />
    );

  }


  if (
    query.length < 3 ||
    !/[a-zA-Z]{3,}/.test(query)
  ) {

    return (
      <MessagePage
        title="Tell me what you want to build."
        message="Include a project type, technology, framework, integration or feature. For example: Find an open-source AI coding agent."
      />
    );

  }


  const request =
    new NextRequest(
      "http://openscout.local/api/search",
      {
        method: "POST",

        headers: {
          "Content-Type":
            "application/json",
        },

        body: JSON.stringify({
          query,
        }),
      }
    );


  const response =
    await runOpenScoutSearch(request);


  const data =
    await response.json();


  if (
    !response.ok ||
    data.type === "message"
  ) {

    return (
      <MessagePage
        title="OpenScout needs more information"
        message={
          data.message ||
          data.error ||
          "Please describe the software project you want to build."
        }
      />
    );

  }


  const results: Repo[] =
    data.results || [];


  if (!results.length) {

    return (
      <MessagePage
        title="No strong matches found"
        message="Try adding technologies, frameworks, integrations or required features to your project description."
      />
    );

  }


  return (
    <main className="openscout-page">

      <nav className="navbar">

        <Link
          href="/"
          className="brand"
          style={{
            textDecoration: "none",
            color: "white",
          }}
        >
          <span className="brand-icon">◈</span>
          OpenScout AI
        </Link>


        <div className="nav-links">

          <Link href="/">
            New Search
          </Link>

          <a
            href="https://github.com"
            target="_blank"
            rel="noreferrer"
          >
            GitHub
          </a>

        </div>

      </nav>


      <section className="results-section">

        <div
          className="results-heading"
          style={{
            paddingTop: "70px",
          }}
        >

          <div>

            <span>
              OPENSCOUT DISCOVERY
            </span>

            <h2>
              Best projects for your idea
            </h2>

            <p>
              “{query}”
            </p>

          </div>


          <div className="result-count">

            <strong>
              {results.length}
            </strong>

            <small>
              shortlisted
            </small>

          </div>

        </div>


        {typeof data.candidate_count ===
          "number" && (

          <div className="candidate-note">

            OpenScout considered{" "}

            <strong>
              {data.candidate_count}
            </strong>

            {" "}unique candidate repositories.

          </div>

        )}


        <div className="repository-list">

          {results.map((repo) => (

            <article
              key={repo.repository}
              className={
                repo.rank <= 3
                  ? "repo-card featured"
                  : "repo-card"
              }
            >

              <div className="repo-top">

                <div>

                  <div className="rank-label">

                    {repo.rank === 1
                      ? "🥇"
                      : repo.rank === 2
                      ? "🥈"
                      : repo.rank === 3
                      ? "🥉"
                      : `#${repo.rank}`}

                    {" "}

                    {repo.rank <= 3
                      ? "Top recommendation"
                      : "Ranked project"}

                  </div>


                  <h3>
                    {repo.repository}
                  </h3>


                  <p>
                    {repo.description ||
                      "No repository description available."}
                  </p>

                </div>


                <div className="score-box">

                  <strong>
                    {repo.openscout_score}
                  </strong>

                  <small>
                    OpenScout Score
                  </small>

                </div>

              </div>


              <div className="repo-facts">

                <span>
                  ★ {repo.stars.toLocaleString()}
                </span>

                <span>
                  ⑂ {repo.forks.toLocaleString()}
                </span>

                <span>
                  ◉ {repo.language || "Unknown"}
                </span>

                <span>
                  ◇ {repo.license || "Unknown"}
                </span>

              </div>


              <div className="evidence-section">

                <h4>
                  Evidence found
                </h4>

                <div className="tags">

                  {repo.evidence_found?.length
                    ? repo.evidence_found.map(
                        (item) => (

                          <span
                            className="tag verified"
                            key={item}
                          >
                            ✓ {item}
                          </span>

                        )
                      )
                    : (
                      <span className="tag unknown">
                        No direct requirement evidence
                      </span>
                    )}

                </div>

              </div>


              {!!repo.not_verified?.length && (

                <div className="evidence-section">

                  <h4>
                    Not yet verified
                  </h4>

                  <div className="tags">

                    {repo.not_verified.map(
                      (item) => (

                        <span
                          className="tag unknown"
                          key={item}
                        >
                          ? {item}
                        </span>

                      )
                    )}

                  </div>

                </div>

              )}


              <div className="recommendation-box">

                <h4>
                  Why OpenScout recommends it
                </h4>

                <ul>

                  {repo.why_recommended.map(
                    (reason) => (

                      <li key={reason}>
                        {reason}
                      </li>

                    )
                  )}

                </ul>

              </div>


              <div className="repo-actions">

                <a
                  href={repo.github_url}
                  target="_blank"
                  rel="noreferrer"
                >
                  View GitHub →
                </a>

              </div>

            </article>

          ))}

        </div>

      </section>

    </main>
  );
}
