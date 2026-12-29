"use client";

export type AccountOption = { id: string; name: string };

// Which account the journal shows: one name to open, rather than a row of buttons.
const AccountPicker = ({ value, options, onChange }: { value: string; options: AccountOption[]; onChange: (id: string) => void }) => (
    <select aria-label="Account" value={value} onChange={(e) => onChange(e.target.value)} className="sm:-ml-2 !w-auto [field-sizing:content] !max-w-[60vw] !border-0 !bg-transparent !p-0 !text-[17px] !font-medium !text-[var(--j-ink)]">
        {options.map((o) => (
            <option key={o.id} value={o.id}>
                {o.name}
            </option>
        ))}
    </select>
);

export default AccountPicker;
