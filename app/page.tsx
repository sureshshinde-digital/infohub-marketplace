const industries = [
  "Healthcare & Life Sciences", "Information Technology", "Automotive & Transportation",
  "Chemicals & Materials", "Energy & Power", "Food & Agriculture",
  "Construction & Infrastructure", "Banking & Financial Services",
  "Consumer Goods & Retail", "Aerospace & Defense"
];

const reports = [
  { category: "HEALTHCARE & LIFE SCIENCES", title: "Global Digital Health Market", detail: "Market outlook, technology shifts and growth opportunities", price: "$39" },
  { category: "INFORMATION TECHNOLOGY", title: "Artificial Intelligence in Enterprise Market", detail: "Adoption trends, competitive landscape and forecasts", price: "$49" },
  { category: "ENERGY & POWER", title: "Global Battery Energy Storage Market", detail: "Demand outlook, applications and market opportunities", price: "$39" }
];

export default function Home() {
  return (
    <main>
      <div className="topbar"><span>Independent market intelligence for better decisions</span><span>Global Research Marketplace</span></div>
      <header className="nav wrap">
        <a className="brand" href="#"><span className="brand-mark">I</span><span>INFOHUB<small>GLOBAL MARKET INTELLIGENCE</small></span></a>
        <nav><a href="#reports">All Reports</a><a href="#industries">Industries</a><a href="#latest">Latest Reports</a><a href="#about">About Us</a><a href="#contact">Contact</a></nav>
        <a className="nav-cta" href="#reports">Explore Reports <span>↗</span></a>
      </header>

      <section className="hero wrap">
        <div className="hero-copy">
          <div className="eyebrow"><span className="pulse"/> MARKET INTELLIGENCE, MADE ACCESSIBLE</div>
          <h1>See the market.<br/><em>Understand what’s next.</em></h1>
          <p className="hero-sub">Actionable industry research and market insights to help businesses navigate change, identify opportunities and make confident decisions.</p>
          <div className="hero-actions"><a className="primary-btn" href="#reports">Explore research <span>↗</span></a><a className="text-btn" href="#industries">Browse industries <span>→</span></a></div>
          <div className="hero-proof"><div className="proof-icon">✳</div><span>Focused research across <b>10 key industries</b></span><span className="proof-line"/> <span>Built for decision-makers</span></div>
        </div>
        <div className="hero-art" aria-label="Abstract market intelligence illustration">
          <div className="orbit orbit-one"/><div className="orbit orbit-two"/><div className="orbit orbit-three"/>
          <div className="core"><span>IH</span><small>INSIGHT<br/>ENGINE</small></div>
          <div className="float-card card-top"><span className="mini-label">MARKET SIGNAL</span><b>Emerging trends</b><div className="bars"><i/><i/><i/><i/><i/><i/><i/></div></div>
          <div className="float-card card-bottom"><span className="mini-label">RESEARCH SCOPE</span><b>Global perspective</b><span className="card-dot">● &nbsp;10 industries</span></div>
          <span className="spark spark-a">✳</span><span className="spark spark-b">✦</span>
        </div>
      </section>

      <section className="trust-strip"><div className="wrap trust-inner"><span>RESEARCH THAT CONNECTS THE DOTS</span><b>Industry trends</b><b>Market opportunities</b><b>Strategic insights</b><b>Business decisions</b></div></section>

      <section className="section wrap" id="industries">
        <div className="section-head"><div><div className="eyebrow">EXPLORE BY SECTOR</div><h2>Research for every<br/><em>industry landscape.</em></h2></div><p>Navigate key sectors and discover the insights shaping tomorrow’s business environment.</p></div>
        <div className="industry-grid">{industries.map((name, i) => <a className="industry" href="#reports" key={name}><span className="industry-num">{String(i+1).padStart(2,"0")}</span><b>{name}</b><span className="industry-arrow">↗</span></a>)}</div>
      </section>

      <section className="reports-section" id="reports"><div className="wrap">
        <div className="section-head"><div><div className="eyebrow">CURATED INTELLIGENCE</div><h2>Featured <em>research.</em></h2></div><p>Explore selected market research designed to turn complex industries into clearer opportunities.</p></div>
        <div className="report-grid">{reports.map((r,i)=><article className="report-card" key={r.title}><div className="report-visual"><span>INFOHUB / RESEARCH {String(i+1).padStart(2,"0")}</span><div className="visual-orb"/><strong>{["DH","AI","ES"][i]}</strong><small>MARKET<br/>INSIGHTS</small></div><div className="report-info"><span className="report-cat">{r.category}</span><h3>{r.title}</h3><p>{r.detail}</p><div className="report-foot"><b>{r.price}</b><a href="#contact">View report <span>↗</span></a></div></div></article>)}</div>
        <p className="demo-note">Preview titles and prices are sample content for the website design. Final reports will be published through the INFOHUB admin dashboard.</p>
      </div></section>

      <section className="about wrap" id="about"><div className="about-symbol">I<span>H</span></div><div><div className="eyebrow">ABOUT INFOHUB</div><h2>Clarity in a<br/><em>changing world.</em></h2><p>INFOHUB is being built as a global marketplace for focused industry research. Our goal is to make relevant market intelligence easier to discover and access, so professionals and organizations can move from questions to informed decisions.</p><a className="text-btn" href="#contact">Connect with INFOHUB →</a></div></section>

      <section className="contact-band" id="contact"><div className="wrap contact-inner"><div><div className="eyebrow">START YOUR RESEARCH</div><h2>Better decisions begin<br/>with better <em>insights.</em></h2></div><div className="contact-side"><p>Have a question about INFOHUB or our research marketplace?</p><span>Official contact email will be published here once configured.</span></div></div></section>
      <footer className="footer wrap"><a className="brand" href="#"><span className="brand-mark">I</span><span>INFOHUB<small>GLOBAL MARKET INTELLIGENCE</small></span></a><span>© {new Date().getFullYear()} INFOHUB. All rights reserved.</span><span>Research. Insights. Better Decisions.</span></footer>
    </main>
  );
}