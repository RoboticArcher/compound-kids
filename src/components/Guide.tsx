import { CircleHelp, ShieldAlert, ClipboardCheck, ArrowUpRight } from "lucide-react";
import { FORM, IRS, OFFICIAL, SITE_NAME } from "@/config/site";
import { Brand, Source } from "./Common";
import stats from "@data/stats.json";
import { dateLabel, money } from "@/lib/format";

export function Guide() {
  return (
    <div className="two-col block-section guide">
      <section id="claim">
        <h2>
          <ClipboardCheck /> How to claim
        </h2>
        <ol>
          <li>
            <h3>Get the official app</h3>
            <p>
              Start at <Source href={OFFICIAL}>trumpaccounts.gov</Source> for the official download. Verify
              your identity and authority to manage the account.
            </p>
          </li>
          <li>
            <h3>Claim each child’s account</h3>
            <p>
              Follow the app’s prompts for each child, even if Treasury enrolled them automatically. Check the
              balance and deposit history.
            </p>
          </li>
          <li>
            <h3>Request the federal $1,000</h3>
            <p>
              For an eligible U.S. citizen born in 2025–2028 with a valid SSN, elect the contribution on{" "}
              <Source href={FORM}>Form 4547</Source>. The election is separate from claiming the account.
            </p>
          </li>
        </ol>
        <a className="btn primary" href={OFFICIAL} target="_blank" rel="noopener noreferrer">
          Visit official site <ArrowUpRight size={18} />
        </a>
        <div className="notice">
          <ShieldAlert size={20} />
          Beware of scams. Never enter your child’s SSN on third-party sites or pay someone to claim an
          account.
        </div>
      </section>
      <section id="faq">
        <h2>
          <CircleHelp /> Frequently asked questions
        </h2>
        <details>
          <summary>Who can have a Trump Account?</summary>
          <p>
            Generally, a child with a valid SSN who will be under 18 at the end of the year the account is
            established. The $1,000 pilot has narrower requirements.{" "}
            <Source href={IRS}>IRS eligibility</Source>
          </p>
        </details>
        <details>
          <summary>How much can we contribute?</summary>
          <p>
            Family, friends and employers share a {money(stats.annualLimit)} annual limit per child. The
            employer tax exclusion is up to {money(stats.employerLimit)} per employee per year. The federal
            seed and qualified general contributions are outside the annual limit.{" "}
            <Source href={FORM}>IRS guidance</Source>
          </p>
        </details>
        <details>
          <summary>How is the money invested?</summary>
          <p>
            Eligible funds track broad U.S. equity indexes such as the {stats.index}, with an annual expense
            cap of {stats.expenseRatioCap}. Investments can lose value.{" "}
            <Source href={FORM}>Investment rules</Source>
          </p>
        </details>
        <details>
          <summary>What happens at age 18?</summary>
          <p>
            Traditional IRA rules generally apply beginning in the year the child turns 18. Withdrawals may
            incur taxes and penalties. <Source href={FORM}>Distribution rules</Source>
          </p>
        </details>
        <details>
          <summary>Does “deposited” mean my child got paid?</summary>
          <p>
            That status describes the program overall. Estimates assume other requirements are met. Use the
            official app to confirm your child’s deposits. Share prices are reference values and can change.
          </p>
        </details>
        <details>
          <summary>Why does my ZIP matter?</summary>
          <p>
            Some gifts use the neighborhood’s median family income. We use Census ZIP Code Tabulation Areas as
            an approximation. ZIPs may span county lines, so confirm borderline cases with the donor.
          </p>
        </details>
        <details>
          <summary>What information do you save?</summary>
          <p>
            {SITE_NAME} doesn’t save your entries. The browser requests a public file using the first three
            ZIP digits. Calculations run on your device.
          </p>
        </details>
      </section>
    </div>
  );
}

export function Footer() {
  return (
    <footer id="sources">
      <div className="wrap">
        <div className="flex flex-wrap gap-4 items-center justify-between">
          <Brand />
          <span>Last updated {dateLabel(stats.lastUpdated)}</span>
        </div>
        <p>
          {SITE_NAME} is an independent tracker with no government affiliation. Information is educational and
          does not constitute financial advice. Official program{" "}
          <Source href={OFFICIAL}>trumpaccounts.gov</Source>
        </p>
        <p>
          Pledge data partly from{" "}
          <Source href="https://eddywell.com/trump-accounts/pledges/">Eddywell</Source> (
          <Source href="https://creativecommons.org/licenses/by/4.0/">CC BY 4.0</Source>), adapted with
          eligibility rules and updates.
        </p>
        <div className="flex flex-wrap gap-x-5 gap-y-2 mt-4">
          <Source href="https://trumpaccountstracker.com/">trumpaccountstracker.com</Source>
          <Source href={IRS}>IRS</Source>
          <Source href="https://home.treasury.gov/">Treasury</Source>
          <Source href="https://investamerica.org/">Invest America</Source>
          <Source href="https://data.census.gov/table/ACSDT5Y2024.B19113">Census ACS 2020–24 · B19113</Source>
        </div>
      </div>
    </footer>
  );
}
