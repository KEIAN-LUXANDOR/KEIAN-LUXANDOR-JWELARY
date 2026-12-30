/** A field people never see or reach. Robots fill in every field, so whatever arrives with this one filled is not saved. */
export default function HiddenCheck({ id, value, onChange }: { id: string; value: string; onChange: (value: string) => void }) {
  return (
    <div className="visually-hidden" aria-hidden="true">
      <label htmlFor={id}>Leave this empty</label>
      <input id={id} name="website" type="text" tabIndex={-1} autoComplete="off" value={value} onChange={(e) => onChange(e.target.value)} />
    </div>
  );
}
