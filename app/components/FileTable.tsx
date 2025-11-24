import React from "react";
import { DriveFile } from "@/app/lib/types";

interface FileTableProps {
  files: DriveFile[];
  selectable?: boolean;
  selected?: Set<string>;
  onToggle?: (id: string) => void;
}

export function FileTable({ files, selectable, selected, onToggle }: FileTableProps) {
  return (
    <div className="overflow-hidden card">
      <table className="w-full text-sm">
        <thead className="bg-slate-50 text-left text-slate-600">
          <tr>
            {selectable && <th className="p-3 w-12">Select</th>}
            <th className="p-3">Name</th>
            <th className="p-3">Size</th>
            <th className="p-3">Modified</th>
            <th className="p-3">Owner(s)</th>
          </tr>
        </thead>
        <tbody>
          {files.map((file) => (
            <tr key={file.id} className="border-t border-slate-100 hover:bg-slate-50">
              {selectable && (
                <td className="p-3">
                  <input
                    type="checkbox"
                    className="h-4 w-4"
                    checked={selected?.has(file.id)}
                    onChange={() => onToggle?.(file.id)}
                  />
                </td>
              )}
              <td className="p-3 font-semibold text-slate-900">
                {file.webViewLink ? (
                  <a className="text-primary" href={file.webViewLink} target="_blank" rel="noreferrer">
                    {file.name}
                  </a>
                ) : (
                  file.name
                )}
              </td>
              <td className="p-3 text-slate-700">{(file.size / (1024 * 1024)).toFixed(1)} MB</td>
              <td className="p-3 text-slate-500">{new Date(file.modifiedTime).toLocaleDateString()}</td>
              <td className="p-3 text-slate-500">{(file.owners || []).join(", ")}</td>
            </tr>
          ))}
          {!files.length && (
            <tr>
              <td className="p-4 text-center text-slate-500" colSpan={selectable ? 5 : 4}>
                No files found.
              </td>
            </tr>
          )}
        </tbody>
      </table>
    </div>
  );
}
