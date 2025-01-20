import { Component, inject, OnInit } from '@angular/core';
import { HeaderComponent } from "../shared/header/header.component";
import { ToastServiceService } from '../services/toast-service.service';
import { LanguageService } from '../services/language-service.service';
import { TranslateModule, TranslateService } from '@ngx-translate/core';

@Component({
  selector: 'app-script-generation-section',
  imports: [HeaderComponent, TranslateModule],
  templateUrl: './script-generation-section.component.html',
  styleUrl: './script-generation-section.component.scss'
})
export class ScriptGenerationSectionComponent implements OnInit {

  private toastService = inject(ToastServiceService);
  private languageService = inject(LanguageService);
  private translate = inject(TranslateService);

  currentLanguage: string = 'en-US';

  ngOnInit() {
    const savedLang = localStorage.getItem('language') || 'en-US';
    this.translate.setDefaultLang(savedLang);
    this.translate.use(savedLang);

    this.languageService.currentLanguage$.subscribe((lang) => {
      this.currentLanguage = lang;
    });

  }

  scriptContent: string = `
  <link rel="stylesheet"
    href="https://your-inclusion.s3.ap-south-1.amazonaws.com/Your_Inclusion/plugin/dist/toolbar.css">
  <script src="https://your-inclusion.s3.ap-south-1.amazonaws.com/Your_Inclusion/plugin/dist/YourInclusion.js"
    defer></script>
 `

  copyContent() {
    navigator.clipboard.writeText(this.scriptContent).then(() => {
      this.toastService.showToast('toastMessages.copyScript.success', 'success');
    }).catch(err => {
      this.toastService.showToast('toastMessages.copyScript.error', 'error');
    });
  }
}
