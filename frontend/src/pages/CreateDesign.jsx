import { useState } from "react";
import { AlertCircle, ArrowRight, Compass } from "lucide-react";
import SiteForm from "../components/SiteForm.jsx";
import DesignPreview from "../components/DesignPreview.jsx";
import StudioLayout from "../components/StudioLayout.jsx";
import { generateDesign } from "../services/api.js";

export default function CreateDesign() {
  const [design, setDesign] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function handleGenerate(input) {
    setLoading(true);
    setError("");
    try {
      setDesign(await generateDesign(input));
    } catch (issue) {
      setError(issue.message || "Unable to generate this design. Check your connection and try again.");
    } finally {
      setLoading(false);
    }
  }

  return <StudioLayout backLink="/">
    <div className="page-content create-page">
      <div className="page-heading"><p className="eyebrow">DESIGN STUDIO <span>/</span> NEW PROJECT</p><h1>Start with the <em>site.</em></h1><p>Give us the basics. We’ll shape a plan around your plot.</p></div>
      <div className={`studio-grid ${design ? "has-design" : ""}`}>
        <SiteForm onGenerate={handleGenerate} loading={loading} />
        <section className="preview-column">
          {error && <div className="error-banner" role="alert"><AlertCircle size={18} /><div><strong>Design not generated</strong><span>{error}</span></div></div>}
          {design ? <DesignPreview design={design} /> : <div className="empty-preview">
            <div className="empty-art"><div className="empty-frame"><div /><div /><div /><div /></div><span className="empty-orbit" /></div>
            <p className="eyebrow">YOUR CANVAS IS READY</p><h2>Let’s find the shape<br />of your next idea.</h2><p>Enter your site details to generate a scaled floor plan and 3D building view.</p>
            <div className="empty-hint"><Compass size={15} /> Your 2D and 3D views use the same generated layout.</div>
          </div>}
          {design && <div className="design-note"><span>CONCEPT STUDY</span><span>Generated from site dimensions <ArrowRight size={13} /></span></div>}
        </section>
      </div>
    </div>
  </StudioLayout>;
}
