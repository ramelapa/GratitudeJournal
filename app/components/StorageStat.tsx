import React from "react";

interface Props {
  label: string;
  value: string;
  helper?: string;
}

export function StorageStat({ label, value, helper }: Props) {
  return (
    <div className="card p-4 space-y-1">
      <p className="text-sm text-slate-500">{label}</p>
      <p className="text-2xl font-semibold">{value}</p>
      {helper && <p className="text-xs text-slate-500">{helper}</p>}
    </div>
  );
}
