"use client";
import Link from "next/link";
import { TrendingUp, ArrowUpRight } from "lucide-react";
import { useResults } from "./cards";
import { apps } from "./app-catalog";
import { ShareCard } from "./share-card";

const licenses = new Set(["MIT","Apache-2.0","BSD-2-Clause","BSD-3-Clause","ISC","GPL-2.0","GPL-3.0","AGPL-3.0","MPL-2.0"]);

export function DailyTools() {
  const { data } = useResults({updated:"1", stars:"1000", topic:"developer-tools", sort:"Most Stars"});
  const picks = data?.results.filter(r=>r.stars>=1000 && licenses.has(r.license)).sort((a,b)=>b.stars-a.stars).slice(0,3) ?? [];
  const tools = picks.length ? picks.map(r=>({
    id:r.repository, name:r.repository.split("/")[1], detail:r.description || r.language || r.repository,
    badge:"★ "+r.stars.toLocaleString("en-US")+" · "+r.license
  })) : [apps[0],apps[2],apps[6]].map(([name,paid,detail,id])=>({id,name,detail,badge:"Alternative to "+paid}));
  return <section className="daily">
    <div className="between">
      <h2><TrendingUp aria-hidden="true"/>{picks.length ? "Trending Free Tools Today" : "Free software picks"}</h2>
      <Link className="accent" href="/trending">All trends →</Link>
    </div>
    <p>{picks.length ? "Developer tools updated in the last 24 hours with 1,000+ stars and an open-source license. Ranked by total stars. Hosting may cost extra." : "Editor picks for notes, API testing and design. Check the license and hosting options before switching."}</p>
    <div className="grid">{tools.map(({id,name,detail,badge})=>
      <article className="panel" key={id}>
        <small className="accent">{badge}</small>
        <h3><Link href={"/repository/"+id} prefetch={false}>{name} <ArrowUpRight aria-hidden="true"/></Link></h3>
        <p>{detail}</p>
        <div className="between">
          <a href={"https://github.com/"+id}>GitHub ↗</a>
          <ShareCard id={id} detail={detail} badge={badge}/>
        </div>
      </article>)}</div>
  </section>;
}
