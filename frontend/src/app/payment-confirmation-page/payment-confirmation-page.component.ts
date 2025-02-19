import { Component, inject, OnInit } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { CommonModule, Location } from '@angular/common';
import { TranslateModule, TranslateService } from '@ngx-translate/core';
import { LanguageService } from '../services/language-service.service';

@Component({
  selector: 'app-payment-confirmation-page',
  imports: [CommonModule, TranslateModule],
  templateUrl: './payment-confirmation-page.component.html',
  styleUrl: './payment-confirmation-page.component.scss'
})
export class PaymentConfirmationPageComponent implements OnInit {

  private router = inject(Router);
  private location = inject(Location);
  private route = inject(ActivatedRoute);
  private languageService = inject(LanguageService);
  private translate = inject(TranslateService);

  countdown: number = 3;
  timer: any;
  isSuccess: boolean = true;
  currentLanguage: string = localStorage.getItem('language') || 'en-US';

  ngOnInit(): void {

    this.route.queryParams.subscribe((params) => {
      const successParam = params['success'];
      if (successParam === 'true' || successParam === 'false') {
        this.isSuccess = successParam === 'true';
      } else {
        this.router.navigate([`/${this.currentLanguage}/home`])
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
          this.router.navigate([`/${this.currentLanguage}/generate-script`], {
            replaceUrl: true,
          }).then(() => {
            this.location.replaceState(`/${this.currentLanguage}/generate-script`);
          });
        } else {
          this.router.navigate([`/${this.currentLanguage}/purchase-plan`],{
            replaceUrl: true,
          }).then(()=>{
            this.location.replaceState(`/${this.currentLanguage}/purchase-plan`);
          })
        }
      }
    }, 1000);

    const savedLang = localStorage.getItem('language') || 'en-US';
    this.translate.setDefaultLang(savedLang);
    this.translate.use(savedLang);

    this.languageService.currentLanguage$.subscribe((lang) => {
      this.currentLanguage = lang;
    });
  }
redirectURL(){
  this.location.replaceState(`/${this.currentLanguage}/generate-script`);
}

}
