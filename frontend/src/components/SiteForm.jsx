import { useState } from "react";
import { ArrowRight, LoaderCircle } from "lucide-react";

const initialForm = {
  project_name: "Maple Residence",
  site_length: "120",
  site_width: "80",
  unit: "ft",
  building_type: "residential",
  floors: "2",
  bedrooms: "3",
  bathrooms: "2",
};

export default function SiteForm({ onGenerate, loading }) {
  const [form, setForm] = useState(initialForm);
  const [validationError, setValidationError] = useState("");

  function update(event) {
    setForm({ ...form, [event.target.name]: event.target.value });
    setValidationError("");
  }

  function submit(event) {
    event.preventDefault();
    const width = Number(form.site_width);
    const length = Number(form.site_length);
    if (!form.project_name.trim() || width <= 0 || length <= 0) {
      setValidationError("Add a project name and positive site dimensions.");
      return;
    }
    onGenerate({
      ...form,
      project_name: form.project_name.trim(),
      site_width: width,
      site_length: length,
      floors: Number(form.floors),
      bedrooms: Number(form.bedrooms),
      bathrooms: Number(form.bathrooms),
    });
  }

  return (
    <form className="form-card" onSubmit={submit}>
      <div className="form-section-heading">
        <span className="step-number">01</span>
        <div><h2>Project details</h2><p>Set the essentials for your site plan.</p></div>
      </div>
      <label className="field-label" htmlFor="project_name">Project name</label>
      <input id="project_name" name="project_name" value={form.project_name} onChange={update} required maxLength={80} />

      <div className="field-label-row"><label className="field-label" htmlFor="site_width">Site dimensions</label>
        <select name="unit" aria-label="Measurement unit" value={form.unit} onChange={update}>
          <option value="ft">Feet</option><option value="m">Metres</option>
        </select>
      </div>
      <div className="dimension-fields">
        <label><span>Width</span><div className="input-suffix"><input id="site_width" name="site_width" type="number" min="1" max="500" step="any" value={form.site_width} onChange={update} required /><em>{form.unit}</em></div></label>
        <label><span>Length</span><div className="input-suffix"><input id="site_length" name="site_length" type="number" min="1" max="500" step="any" value={form.site_length} onChange={update} required /><em>{form.unit}</em></div></label>
      </div>

      <label className="field-label" htmlFor="building_type">Building type</label>
      <select id="building_type" name="building_type" value={form.building_type} onChange={update}>
        <option value="residential">Single-family home</option><option value="cottage">Cottage</option><option value="townhouse">Townhouse</option>
      </select>

      <div className="three-fields">
        <label><span>Floors</span><select name="floors" value={form.floors} onChange={update}>{[1, 2, 3, 4].map((n) => <option key={n}>{n}</option>)}</select></label>
        <label><span>Bedrooms</span><select name="bedrooms" value={form.bedrooms} onChange={update}>{[1, 2, 3, 4, 5, 6, 7, 8].map((n) => <option key={n}>{n}</option>)}</select></label>
        <label><span>Bathrooms</span><select name="bathrooms" value={form.bathrooms} onChange={update}>{[1, 2, 3, 4, 5, 6].map((n) => <option key={n}>{n}</option>)}</select></label>
      </div>
      {validationError && <p className="inline-error">{validationError}</p>}
      <button className="primary-button generate-button" type="submit" disabled={loading}>
        {loading ? <><LoaderCircle size={17} className="spin" /> Creating design…</> : <>Generate design <ArrowRight size={17} /></>}
      </button>
      <p className="form-footnote">Your design is generated from your dimensions. No account needed.</p>
    </form>
  );
}
