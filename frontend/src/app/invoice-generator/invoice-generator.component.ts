import { Component, ElementRef, OnInit, ViewChild } from '@angular/core';
import { jsPDF } from 'jspdf';
import html2canvas from 'html2canvas';
import { CommonModule } from '@angular/common';

interface InvoiceItem {
  purchaseID: any;
  websiteURL: string;
  purchaseDate: any;
  expiryDate: any;
  amount: number;
  name: string;
  email: string;

}

@Component({
  selector: 'app-invoice-generator',
  imports: [CommonModule],
  templateUrl: './invoice-generator.component.html',
  styleUrl: './invoice-generator.component.scss'
})


export class InvoiceGeneratorComponent implements OnInit {
  todayDate: string = '';

  invoiceItems: InvoiceItem[] = [
    {
      purchaseID: 1,
      websiteURL: 'https://www.example.com',
      purchaseDate: '2021-05-01',
      expiryDate: '2022-05-01',
      amount: 100,
      name: 'John Doe',
      email: 'testuser@gmail.com',
    }
  ];

  @ViewChild('invoice', { static: false }) invoiceElement!: ElementRef;
  @ViewChild('offscreenInvoice', { static: false }) offscreenInvoiceElement!: ElementRef;

  ngOnInit(): void {
    this.generateTodayDate();
    console.log('InvoiceGeneratorComponent initialized');
  }

  generateTodayDate(): void {
    const today = new Date();
    const dd = String(today.getDate()).padStart(2, '0');
    const mm = String(today.getMonth() + 1).padStart(2, '0');
    const yyyy = today.getFullYear();

    this.todayDate = `${mm}/${dd}/${yyyy}`;
  }

  downloadInvoice(): void {
    // Move the content to the offscreen container before rendering the PDF
    const offscreenElement = this.offscreenInvoiceElement.nativeElement;

    // Use html2canvas to capture the content of the offscreen container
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
      pdf.save('invoice.pdf');

      // Optionally, you can move the content back to its original position here if needed
    });
  }
}
