// =========================================================================
// ZIP File Exporter Utility
// Uses JSZip to package project files and trigger native browser download
// =========================================================================

import JSZip from 'jszip';
import { ProjectFile } from '../types';

export async function downloadProjectAsZip(projectTitle: string, files: ProjectFile[]): Promise<void> {
  const zip = new JSZip();

  // Add each file to the zip folder structure
  files.forEach((file) => {
    // Sanitize path (remove leading slash if present)
    const cleanPath = file.path.replace(/^\/+/, '');
    zip.file(cleanPath, file.content);
  });

  // Generate binary zip blob
  const content = await zip.generateAsync({ type: 'blob' });

  // Trigger download
  const sanitizedTitle = projectTitle.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '') || 'project';
  const fileName = `${sanitizedTitle}.zip`;

  const link = document.createElement('a');
  link.href = URL.createObjectURL(content);
  link.download = fileName;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(link.href);
}

export function copyToClipboard(text: string): Promise<boolean> {
  return navigator.clipboard
    .writeText(text)
    .then(() => true)
    .catch(() => false);
}
