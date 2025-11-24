import { DriveFile, DriveScanResult } from "@/app/lib/types";

export const mockFiles: DriveFile[] = [
  {
    id: "1",
    name: "Product-demo.mov",
    size: 1024 * 1024 * 150,
    mimeType: "video/quicktime",
    modifiedTime: new Date().toISOString(),
    webViewLink: "https://drive.google.com/file/1",
    owners: ["demo@cloudcleanr.com"]
  },
  {
    id: "2",
    name: "Pitch-deck.pdf",
    size: 1024 * 1024 * 8,
    mimeType: "application/pdf",
    modifiedTime: new Date().toISOString(),
    webViewLink: "https://drive.google.com/file/2",
    owners: ["demo@cloudcleanr.com"]
  },
  {
    id: "3",
    name: "Pitch-deck.pdf",
    size: 1024 * 1024 * 8,
    mimeType: "application/pdf",
    modifiedTime: new Date().toISOString(),
    webViewLink: "https://drive.google.com/file/3",
    owners: ["demo@cloudcleanr.com"]
  },
  {
    id: "4",
    name: "Engineering-notes.docx",
    size: 1024 * 1024 * 2,
    mimeType: "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
    modifiedTime: new Date().toISOString(),
    webViewLink: "https://drive.google.com/file/4",
    owners: ["demo@cloudcleanr.com"]
  }
];

export const mockScan: DriveScanResult = {
  totalStorage: 15 * 1024 * 1024 * 1024,
  usedStorage: 7 * 1024 * 1024 * 1024,
  largestFiles: mockFiles.sort((a, b) => b.size - a.size).slice(0, 20)
};
