import { createSignal } from "solid-js";
import { Button, Card, Combobox, Field, NativeSelect, TextField } from "../../../../../packages/core/src/index";
import type { BlockMeta } from "../registry";

export const meta: BlockMeta = { title: "Address form", category: "Forms", description: "Shipping address with country combobox and native state select.", height: 640 };

const COUNTRIES = ["United States", "Canada", "United Kingdom", "Germany", "France", "Romania", "Japan", "Australia"].map((c) => ({ value: c.toLowerCase().replace(/ /g, "-"), label: c }));

export default function Form06() {
  const [country, setCountry] = createSignal<string | null>("united-states");
  const grid = { display: "grid", "align-items": "end", "grid-template-columns": "repeat(auto-fit, minmax(min(100%, 170px), 1fr))", gap: "var(--ds-space-3)" } as const;
  return (
    <div style={{ display: "grid", "place-items": "center", "min-height": "100%", padding: "var(--ds-space-8) clamp(var(--ds-space-4), 6cqi, var(--ds-space-8))", background: "var(--ds-bg-alt)", "box-sizing": "border-box" }}>
      <Card title="Shipping address" style={{ width: "100%", "max-width": "540px" }}>
        <form style={{ display: "grid", gap: "var(--ds-space-4)" }} onSubmit={(e) => e.preventDefault()}>
          <Combobox label="Country" options={COUNTRIES} value={country()} onChange={setCountry} placeholder="Search countries" />
          <TextField label="Street address" autocomplete="address-line1" placeholder="1600 Market St" />
          <TextField label="Apartment, suite, etc. (optional)" autocomplete="address-line2" />
          <div style={grid}>
            <TextField label="City" autocomplete="address-level2" />
            <Field label="State / Region">
              {(c) => <NativeSelect {...c} placeholder="Select" options={[{ value: "ca", label: "California" }, { value: "ny", label: "New York" }, { value: "tx", label: "Texas" }, { value: "wa", label: "Washington" }]} />}
            </Field>
          </div>
          <TextField label="Postal code" autocomplete="postal-code" style={{ "max-width": "200px" }} />
          <Button type="submit">Save address</Button>
        </form>
      </Card>
    </div>
  );
}
