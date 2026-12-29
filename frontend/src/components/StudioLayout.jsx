import { ArrowLeft, Building2, Compass, LayoutDashboard, Plus, Ruler } from "lucide-react";
import { Link, useLocation } from "react-router-dom";

export default function StudioLayout({ children, backLink }) {
  const location = useLocation();
  return <div className="app-shell">
    <aside className="sidebar">
      <Link to="/" className="brand"><span className="brand-mark"><Building2 size={20} /></span><span>siteplan<span className="brand-light">.studio</span></span></Link>
      <p className="nav-caption">WORKSPACE</p>
      <nav>
        <Link className={location.pathname === "/" ? "nav-link selected" : "nav-link"} to="/"><LayoutDashboard size={17} /> Overview</Link>
        <Link className={location.pathname === "/create" ? "nav-link selected" : "nav-link"} to="/create"><Ruler size={17} /> Design studio</Link>
      </nav>
      <div className="sidebar-bottom">
        <div className="sidebar-note"><Compass size={17} /><div><strong>Designed to scale</strong><span>Plans follow your site dimensions.</span></div></div>
        <span className="version">SITEPLAN STUDIO · PROTOTYPE</span>
      </div>
    </aside>
    <main className="main-area">
      <header className="topbar">
        {backLink ? <Link to={backLink} className="back-link"><ArrowLeft size={16} /> Back to overview</Link> : <span className="breadcrumb">Workspace <span>/</span> Overview</span>}
        <div className="profile-chip"><span>AS</span><strong>Architect Studio</strong></div>
      </header>
      {children}
    </main>
  </div>;
}
