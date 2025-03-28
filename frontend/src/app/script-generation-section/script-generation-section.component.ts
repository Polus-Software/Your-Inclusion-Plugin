import { Component, OnInit, OnDestroy } from '@angular/core';
import { Subscription } from 'rxjs';
import { HeaderComponent } from "../shared/header/header.component";
import { ToastServiceService } from '../services/toast-service.service';
import { LanguageService } from '../services/language-service.service';
import { TranslateModule } from '@ngx-translate/core';
import { environment } from '../../environments/environment';


@Component({
  selector: 'app-script-generation-section',
  imports: [HeaderComponent, TranslateModule],
  templateUrl: './script-generation-section.component.html',
  styleUrl: './script-generation-section.component.scss'
})
export class ScriptGenerationSectionComponent implements OnInit, OnDestroy {
  currentLanguage: string = 'en-US';
  scriptContent: string = '';

  private $subscriptions: Subscription = new Subscription();

  constructor(
    private _toastService: ToastServiceService,
    private _languageService: LanguageService,
  ) { }

  ngOnInit() {
    this.selectComponentLanguage();
    this.setPurchaseScript();
  }

  setPurchaseScript() {
    this.scriptContent = `<link rel="stylesheet" href="${environment.inclusionScript}/plugin/toolbar.css">
<script src="${environment.inclusionScript}/plugin/YourInclusion.js" defer></script>`
	}

  ngOnDestroy() {
    this.$subscriptions.unsubscribe();
  }

  selectComponentLanguage(): void {
    this.$subscriptions.add(
      this._languageService.currentLanguage$.subscribe((lang) => {
        this.currentLanguage = lang;
      })
    );
  }

  copyContent(): void {
    navigator.clipboard.writeText(this.scriptContent).then(() => {
      this._toastService.showToast('toastMessages.copyScript.success', 'success');
    }).catch(err => {
      this._toastService.showToast('toastMessages.copyScript.error', 'error');
    });
  }
}