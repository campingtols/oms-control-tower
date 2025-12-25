import * as XLSX from 'xlsx';
import { PDFDocument, rgb } from 'pdf-lib';

/**
 * Generates an internal dispatch manifest (Excel)
 */
export function generateDispatchManifestExcel(data: any[]): Buffer {
    const ws = XLSX.utils.json_to_sheet(data);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, "Manifest");

    const buf = XLSX.write(wb, { type: 'buffer', bookType: 'xlsx' });
    return buf;
}

/**
 * Generates a Stock-Out Manifest (PDF) example
 */
export async function generateStockOutManifestPDF(batchId: string, items: any[]): Promise<Uint8Array> {
    const pdfDoc = await PDFDocument.create();
    const page = pdfDoc.addPage([595, 842]); // A4

    const { width, height } = page.getSize();
    const fontSize = 12;

    page.drawText("Stock-Out Manifest: " + batchId, {
        x: 50,
        y: height - 4 * fontSize,
        size: 20,
        color: rgb(0, 0, 0),
    });

    // Simple list render
    let y = height - 100;
    items.forEach(item => {
        page.drawText(item.sku + " - Qty: " + item.qty, { x: 50, y, size: 12 });
        y -= 20;
    });

    return await pdfDoc.save();
}
