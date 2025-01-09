import { Component, inject, OnInit } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { CommonModule, Location } from '@angular/common';

@Component({
  selector: 'app-payment-confirmation-page',
  imports: [CommonModule],
  templateUrl: './payment-confirmation-page.component.html',
  styleUrl: './payment-confirmation-page.component.scss'
})
export class PaymentConfirmationPageComponent implements OnInit {


  countdown: number = 3;
  timer: any;
  isSuccess: boolean = true;

  private router = inject(Router);
  private location = inject(Location);
  private route = inject(ActivatedRoute);

  ngOnInit(): void {

    this.route.queryParams.subscribe((params) => {
      const successParam = params['success'];
      if (successParam === 'true' || successParam === 'false') {
        this.isSuccess = successParam === 'true';
      } else {
        this.router.navigate(['/']);
      }
    });

    this.route.queryParams.subscribe(params => {
      const flag = params['success'];
      this.isSuccess = flag === 'true';
    });

    this.timer = setInterval(() => {
      this.countdown--;

      document.getElementById("countdown")!.textContent = this.countdown.toString();

      if (this.countdown <= 0) {
        clearInterval(this.timer);
        if (this.isSuccess === true) {
          this.router.navigate(['/generate-script']).then(() => {
            this.location.replaceState('/generate-script');
          });
        } else {
          this.router.navigateByUrl('/purchase-plan');
        }
      }
    }, 1000);
  }

}
