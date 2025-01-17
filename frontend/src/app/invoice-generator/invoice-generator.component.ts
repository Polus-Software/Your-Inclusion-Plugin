import { ChangeDetectorRef, Component, ElementRef, inject, Input, OnInit, ViewChild } from '@angular/core';
import { jsPDF } from 'jspdf';
import html2canvas from 'html2canvas';
import { CommonModule } from '@angular/common';
import { Invoice } from '../my-orders-section/my-orders-section.component';

@Component({
  selector: 'app-invoice-generator',
  imports: [CommonModule],
  templateUrl: './invoice-generator.component.html',
  styleUrl: './invoice-generator.component.scss'
})


export class InvoiceGeneratorComponent implements OnInit {

  private cdr = inject(ChangeDetectorRef);

  todayDate: string = '';

  @ViewChild('sp-invoice', { static: false }) invoiceElement!: ElementRef;
  @ViewChild('offscreenInvoice', { static: false }) offscreenInvoiceElement!: ElementRef;

  @Input() invoiceData: Invoice | null = null;

  subTotal = 0;
  total = 0;
  tax = 0;

  ngOnInit(): void {
    this.generateTodayDate();
    if (this.invoiceData) {
      this.subTotal = this.invoiceData.amount;
      this.tax = this.subTotal * 0.19;
      this.total = this.subTotal + this.tax;
    }
  }

  generateTodayDate(): void {
    const today = new Date();
    const dd = String(today.getDate()).padStart(2, '0');
    const mm = String(today.getMonth() + 1).padStart(2, '0');
    const yyyy = today.getFullYear();

    this.todayDate = `${mm}/${dd}/${yyyy}`;
  }

  downloadInvoice(): void {
    const offscreenElement = this.offscreenInvoiceElement.nativeElement;
    html2canvas(offscreenElement, {
      scale: 3, // Increase scale for better resolution
      useCORS: true, // To handle cross-origin images
    }).then((canvas) => {
      const imgData = canvas.toDataURL('image/png');
      const pdf = new jsPDF('p', 'mm', 'a4');

      // Fit the image to the PDF
      const imgWidth = 210;
      const imgHeight = (canvas.height * imgWidth) / canvas.width;

      // Add image to the PDF and download it
      pdf.addImage(imgData, 'PNG', 0, 0, imgWidth, imgHeight);
      pdf.save('invoice_' + this.invoiceData?.invoiceNumber + '.pdf');
    });
  }
}
