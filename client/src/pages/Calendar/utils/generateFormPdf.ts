import jsPDF from 'jspdf';
import { DocumentForm } from '@/pages/Calendar/components/AppointmentDialog/TabComponents/documents/documentForms/types';

const formatSubmittedDate = (value?: string) => {
  if (!value) return 'N/A';

  const date = new Date(value);
  if (isNaN(date.getTime())) return value;

  const pad = (n: number) => String(n).padStart(2, '0');

  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(
    date.getDate(),
  )} ${pad(date.getHours())}:${pad(date.getMinutes())}:${pad(
    date.getSeconds(),
  )}`;
};

export function generateFormPdf(form: DocumentForm) {
  const doc = new jsPDF('p', 'mm', 'a4');

  const pageWidth = doc.internal.pageSize.getWidth();
  const pageHeight = doc.internal.pageSize.getHeight();

  const marginX = 15;
  const contentWidth = pageWidth - marginX * 2;

  let y = 18;

  /* ======================
     HEADER (Colored)
     ====================== */
  doc.setFillColor(245, 247, 250); // light gray-blue
  doc.rect(0, 0, pageWidth, 30, 'F');

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(16);
  doc.setTextColor(40, 40, 40);
  doc.text(form.formTitle || 'Form Submission', pageWidth / 2, 18, {
    align: 'center',
  });

  y = 38;

  /* ======================
     META INFO
     ====================== */
  doc.setFontSize(10);
  doc.setFont('helvetica', 'normal');
  doc.setTextColor(90);

  const submittedOn = formatSubmittedDate(form.createdAt || form.createdOnUtc);

  doc.text(`Status: ${form.status ?? '—'}`, marginX, y);
  doc.text(`Submitted On: ${submittedOn}`, pageWidth - marginX, y, {
    align: 'right',
  });

  y += 10;

  /* ======================
     SECTION TITLE
     ====================== */
  doc.setFillColor(235, 238, 242);
  doc.rect(marginX, y - 6, contentWidth, 8, 'F');

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(12);
  doc.setTextColor(50);
  doc.text('', marginX + 2, y);

  y += 10;

  /* ======================
     FORM FIELDS
     ====================== */
  form.formFields?.forEach((field) => {
    if (y > pageHeight - 30) {
      doc.addPage();
      y = 20;
    }

    const label = field.fieldName ?? '—';

    /* Question */
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(10);
    doc.setTextColor(60);
    doc.text(label, marginX, y);

    y += 5;

    /* ======================
       SIGNATURE FIELD
       ====================== */
    if (field.fieldType === 'signature' && field.value) {
      try {
        const parsed = JSON.parse(field.value);
        const imageBase64 = parsed?.signature;
        const signer = parsed?.signedBy || 'Unknown';
        const timestamp = parsed?.timestamp || '';

        if (imageBase64) {
          const imgWidth = 60;
          const imgHeight = 20;

          doc.addImage(imageBase64, 'PNG', marginX + 2, y, imgWidth, imgHeight);

          y += imgHeight + 3;
        }

        doc.setFont('helvetica', 'italic');
        doc.setFontSize(9);
        doc.setTextColor(100);
        doc.text(`Signed by: ${signer}`, marginX + 2, y);
        y += 4;

        if (timestamp) {
          doc.text(`Date: ${timestamp}`, marginX + 2, y);
          y += 4;
        }
      } catch {
        doc.setFontSize(10);
        doc.text('Signature captured', marginX + 2, y);
        y += 6;
      }
    } else {
      /* ======================
         NORMAL FIELD
         ====================== */
      let value = '—';

      if (field.value) {
        value = String(field.value);
      } else if (field.customListValues?.length) {
        value = field.customListValues.map((v) => v.value).join(', ');
      }

      doc.setFont('helvetica', 'normal');
      doc.setFontSize(10);
      doc.setTextColor(30);

      const wrappedText = doc.splitTextToSize(value, contentWidth - 6);
      doc.text(wrappedText, marginX + 2, y);

      y += wrappedText.length * 5;
    }

    /* Divider */
    y += 4;
    doc.setDrawColor(220);
    doc.line(marginX, y, marginX + contentWidth, y);
    y += 6;
  });

  /* ======================
     FOOTER
     ====================== */
  const pageCount = doc.getNumberOfPages();
  for (let i = 1; i <= pageCount; i++) {
    doc.setPage(i);
    doc.setFontSize(9);
    doc.setTextColor(130);
    doc.text(`Page ${i} of ${pageCount}`, pageWidth / 2, pageHeight - 10, {
      align: 'center',
    });
  }

  doc.save(`${form.formTitle || 'form'}.pdf`);
}
