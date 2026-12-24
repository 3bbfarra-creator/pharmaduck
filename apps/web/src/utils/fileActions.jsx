import React from 'react';
import { FileText, Image as ImageIcon, FileSpreadsheet, File as FileIcon, FileArchive, FileVideo, FileAudio, Presentation } from 'lucide-react';
import { needsNetwork } from '@/lib/utils';

export const getFileIcon = (fileName = '', itemType = '') => {
  const name = fileName.toLowerCase();
  const type = itemType.toLowerCase();
  
  if (name.endsWith('.pdf') || type.includes('pdf')) return <FileText />;
  if (name.match(/\.(jpg|jpeg|png|gif|svg|webp)$/) || type.includes('image')) return <ImageIcon />;
  if (name.match(/\.(xls|xlsx|csv)$/) || type.includes('spreadsheet') || type.includes('excel')) return <FileSpreadsheet />;
  if (name.match(/\.(ppt|pptx)$/) || type.includes('presentation')) return <Presentation />;
  if (name.match(/\.(zip|rar|7z|tar)$/) || type.includes('archive') || type.includes('zip')) return <FileArchive />;
  if (name.match(/\.(mp4|mkv|avi)$/) || type.includes('video')) return <FileVideo />;
  if (name.match(/\.(mp3|wav|ogg)$/) || type.includes('audio')) return <FileAudio />;
  if (name.match(/\.(doc|docx|txt|rtf)$/) || type.includes('document') || type.includes('text')) return <FileText />;
  
  return <FileIcon />;
};

export const downloadFile = (url, fileName) => {
  if (needsNetwork()) return;   // offline: show the "this file needs internet" window instead
  if (!url) return;
  
  // Create a hidden anchor element to trigger the download
  const link = document.createElement('a');
  link.href = url;
  link.download = fileName || 'download';
  link.target = '_blank';
  link.rel = 'noopener noreferrer';
  
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  return true;   // it started
};