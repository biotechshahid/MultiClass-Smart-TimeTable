import { Class, PopulatedTimetableEntry, PeriodTimes } from '../types';
import { PERIODS } from '../constants';

// Since we are using a CDN, we declare the global variables from the window scope.
declare const jspdf: any;

export const generateTimetablePdf = (
  day: string,
  classes: Class[],
  timetableData: PopulatedTimetableEntry[],
  periodTimes: PeriodTimes
) => {
  const { jsPDF } = jspdf;
  const doc = new jsPDF({ orientation: 'landscape', unit: 'pt' });

  // Prepare head and body arrays for the autoTable plugin
  const head = [['Class', ...PERIODS.map(p => `Period ${p}\n${periodTimes[p] || ''}`)]];
  
  const body = classes.map(cls => {
    const row: any[] = [{ content: cls.name, styles: { fontStyle: 'bold' } }];
    PERIODS.forEach(period => {
      const entries = timetableData.filter(e => e.class.id === cls.id && e.period === period);
      
      const content = entries
        .map(entry => {
          const subjectName = entry.subject?.name || 'Unassigned';
          const profName = entry.professor?.name || 'N/A';
          const roomName = entry.room || 'N/A';
          return `${subjectName}\n${profName}\nRoom: ${roomName}`;
        })
        .join('\n\n'); // Add space between multiple entries
      
      // Use the color of the first subject with a color for the cell background
      const fillColor = entries.find(e => e.subject?.colorCode)?.subject?.colorCode || '#FFFFFF';

      row.push({
        content,
        styles: {
          fillColor,
          valign: 'top',
          halign: 'center',
          fontSize: 8,
        }
      });
    });
    return row;
  });

  // Set document title and generate the table
  doc.text(`Timetable for ${day}`, 40, 30);
  
  (doc as any).autoTable({
    head,
    body,
    startY: 40,
    theme: 'grid',
    headStyles: {
      fillColor: '#F1F5F9', // slate-100
      textColor: '#475569', // slate-600
      fontStyle: 'bold',
      halign: 'center',
      fontSize: 9,
    },
    styles: {
        lineWidth: 0.5,
        lineColor: '#CBD5E1', // slate-300
    },
    bodyStyles: {
      textColor: '#334155', // slate-700
    }
  });

  // Trigger the download
  doc.save(`timetable_${day.toLowerCase()}.pdf`);
};
