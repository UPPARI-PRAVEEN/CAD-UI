import { ArrowUpRight, ArrowRight, Layers3, Ruler, Sparkles } from "lucide-react";
import { Link } from "react-router-dom";
import StudioLayout from "../components/StudioLayout.jsx";

export default function Dashboard() {
  return <StudioLayout>
    <div className="page-content dashboard-page">
      <div className="welcome-row">
        <div><p className="eyebrow">YOUR DESIGN WORKSPACE</p><h1>Make room for <em>great ideas.</em></h1><p className="welcome-copy">Turn a few site details into a clear, dimensional starting point for your next project.</p></div>
        <Link className="primary-button" to="/create"><span className="plus-box"><ArrowUpRight size={16} /></span> New site design</Link>
      </div>
      <section className="hero-panel">
        <div className="hero-text">
          <span className="hero-kicker"><Sparkles size={14} /> A clearer way to start</span>
          <h2>From plot dimensions<br />to a place to imagine.</h2>
          <p>Generate a site-aware floor plan and explore its form in 3D. Adjust your inputs and see the design respond.</p>
          <Link to="/create" className="text-link">Start a new design <ArrowRight size={16} /></Link>
        </div>
        <div className="hero-art" aria-hidden="true">
          <div className="art-sun" />
          <div className="art-grid" />
          <div className="art-building"><div className="art-roof" /><div className="art-floor floor-one"><i /><i /><i /></div><div className="art-floor floor-two"><i /><i /><i /></div><div className="art-base" /></div>
          <div className="art-label art-label-top">SITE / 01 <span>DIMENSION STUDY</span></div>
          <div className="art-label art-label-bottom">NORTH ELEVATION <span>01 — 03</span></div>
        </div>
      </section>
      <div className="section-title-row"><div><p className="eyebrow">GETTING STARTED</p><h2>A thoughtful first step</h2></div><span className="muted-small">Three simple steps</span></div>
      <div className="steps-grid">
        <article className="step-card"><div className="step-icon"><Ruler size={19} /></div><span className="step-index">01 / INPUT</span><h3>Describe your site</h3><p>Enter your plot dimensions, building type, and room needs.</p></article>
        <article className="step-card"><div className="step-icon"><Layers3 size={19} /></div><span className="step-index">02 / GENERATE</span><h3>Build a starting plan</h3><p>Get a dimensioned floor plan with a corresponding building model.</p></article>
        <article className="step-card"><div className="step-icon"><ArrowUpRight size={19} /></div><span className="step-index">03 / EXPLORE</span><h3>See it from every side</h3><p>Switch between the technical plan and interactive 3D elevation.</p></article>
      </div>
      <footer className="dashboard-footer"><span>Made for early-stage spatial exploration.</span><Link to="/create">Create your first design <ArrowRight size={14} /></Link></footer>
    </div>
  </StudioLayout>;
}
