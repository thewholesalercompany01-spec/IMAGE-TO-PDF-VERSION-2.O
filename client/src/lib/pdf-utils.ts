import { PDFDocument, PageSizes, rgb } from 'pdf-lib';
import type { ConversionOptions, MergeOptions } from '@shared/schema';

export async function imageToPdf(images: File[], options: ConversionOptions): Promise<Uint8Array> {
  const pdfDoc = await PDFDocument.create();
  
  const pageSize = getPageSize(options.pageSize);
  
  for (const imageFile of images) {
    if (!imageFile.type) {
      continue;
    }
    
    const imageBytes = await imageFile.arrayBuffer();
    let image;
    
    try {
      if (imageFile.type.includes('png')) {
        image = await pdfDoc.embedPng(imageBytes);
      } else if (imageFile.type.includes('jpeg') || imageFile.type.includes('jpg') || imageFile.type.includes('bmp')) {
        image = await pdfDoc.embedJpg(imageBytes);
      } else {
        continue;
      }
    } catch (error) {
      continue;
    }
    
    const page = pdfDoc.addPage(pageSize);
    const { width: pageWidth, height: pageHeight } = page.getSize();
    
    // Calculate scaling to fit image within page while maintaining aspect ratio
    const imageAspectRatio = image.width / image.height;
    const pageAspectRatio = pageWidth / pageHeight;
    
    let scaledWidth, scaledHeight;
    
    if (imageAspectRatio > pageAspectRatio) {
      // Image is wider relative to page
      scaledWidth = pageWidth * 0.9; // 90% of page width for margins
      scaledHeight = scaledWidth / imageAspectRatio;
    } else {
      // Image is taller relative to page
      scaledHeight = pageHeight * 0.9; // 90% of page height for margins
      scaledWidth = scaledHeight * imageAspectRatio;
    }
    
    // Center the image on the page
    const x = (pageWidth - scaledWidth) / 2;
    const y = (pageHeight - scaledHeight) / 2;
    
    page.drawImage(image, {
      x,
      y,
      width: scaledWidth,
      height: scaledHeight,
    });
  }
  
  return await pdfDoc.save();
}

export async function mergePdfs(pdfFiles: File[], options: MergeOptions): Promise<Uint8Array> {
  const mergedPdf = await PDFDocument.create();
  
  for (let i = 0; i < pdfFiles.length; i++) {
    const pdfBytes = await pdfFiles[i].arrayBuffer();
    const pdf = await PDFDocument.load(pdfBytes);
    const copiedPages = await mergedPdf.copyPages(pdf, pdf.getPageIndices());
    
    copiedPages.forEach((page) => {
      mergedPdf.addPage(page);
    });
    
    // Add bookmark if option is enabled
    if (options.addBookmarks) {
      // Note: pdf-lib doesn't have built-in bookmark support, 
      // but we can add metadata or use other approaches if needed
    }
  }
  
  // Set metadata
  if (options.preserveMetadata && pdfFiles.length > 0) {
    const firstPdfBytes = await pdfFiles[0].arrayBuffer();
    const firstPdf = await PDFDocument.load(firstPdfBytes);
    const metadata = {
      title: firstPdf.getTitle() || options.filename,
      author: firstPdf.getAuthor() || '',
      subject: firstPdf.getSubject() || '',
      creator: 'ConvertifyAJ',
    };
    
    mergedPdf.setTitle(metadata.title);
    mergedPdf.setAuthor(metadata.author);
    mergedPdf.setSubject(metadata.subject);
    mergedPdf.setCreator(metadata.creator);
  } else {
    mergedPdf.setTitle(options.filename);
    mergedPdf.setCreator('ConvertifyAJ');
  }
  
  return await mergedPdf.save();
}

export function getPageSize(size: string) {
  switch (size) {
    case 'Letter':
      return PageSizes.Letter;
    case 'Legal':
      return PageSizes.Legal;
    case 'A4':
    default:
      return PageSizes.A4;
  }
}

export function downloadBlob(blob: Blob, filename: string) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

export async function getImageDimensions(file: File): Promise<{ width: number; height: number }> {
  return new Promise((resolve) => {
    const img = new Image();
    img.onload = () => {
      resolve({ width: img.naturalWidth, height: img.naturalHeight });
    };
    img.src = URL.createObjectURL(file);
  });
}

export async function getPdfPageCount(file: File): Promise<number> {
  try {
    const arrayBuffer = await file.arrayBuffer();
    const pdf = await PDFDocument.load(arrayBuffer);
    return pdf.getPageCount();
  } catch (error) {
    console.error('Error reading PDF:', error);
    return 0;
  }
}

export function formatFileSize(bytes: number): string {
  if (bytes === 0) return '0 Bytes';
  const k = 1024;
  const sizes = ['Bytes', 'KB', 'MB', 'GB'];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
}
