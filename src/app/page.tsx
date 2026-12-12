import { regionalOffers } from "@/lib/regions";
import { ArrowRight, ChartNoAxesCombined, ShieldCheck } from "lucide-react";
import { SITE_TAGLINE, OFFICIAL } from "@/config/site";
import { dateLabel } from "@/lib/format";
import { Source } from "@/components/Common";
import { Header } from "@/components/Header";
import { Counters } from "@/components/Counters";
import { News } from "@/components/News";
import { Tools } from "@/components/Tools";
import { Tracker } from "@/components/Tracker";
import { Guide, Footer } from "@/components/Guide";
import stats from "@data/stats.json";

export default function Home() {
  const accent = SITE_TAGLINE.indexOf("every");
  return (
    <div id="overview">
      <a className="skip" href="#eligibility">
        Skip to eligibility
      </a>
      <Header />
      <main>
        <section className="hero">
          <div className="scenery" aria-hidden="true">
            <div className="stars" />
          </div>
          <div className="wrap relative">
            <div className="intro">
              <div className="byline flex items-center">
                <span>
                  <i />
                  Trump Accounts Tracker
                </span>{" "}
                Updated {dateLabel(stats.lastUpdated)}
              </div>
              <h1>
                {SITE_TAGLINE.slice(0, accent)}
                <br />
                <span>{SITE_TAGLINE.slice(accent)}</span>
              </h1>
              <p>
                Track Trump Account pledges, check what your child qualifies for, and see how their money
                could grow.
              </p>
              <div className="actions flex items-center">
                <a href="#eligibility" className="btn primary">
                  Check eligibility <ArrowRight size={19} />
                </a>
                <a href="#calculator" className="btn secondary">
                  <ChartNoAxesCombined size={20} /> Growth calculator
                </a>
              </div>
            </div>
            <Counters />
          </div>
        </section>
        <div className="wrap">
          <Tools
            news={<News />}
            disclaimer={
              <div className="notice">
                <ShieldCheck size={19} />
                <span>
                  Independent tracker. Not a government site or financial advice. Never enter an SSN on
                  third-party sites. Official site <Source href={OFFICIAL}>trumpaccounts.gov</Source>
                </span>
              </div>
            }
          />
          <Tracker areas={regionalOffers()} />
          <Guide />
        </div>
      </main>
      <Footer />
    </div>
  );
}
