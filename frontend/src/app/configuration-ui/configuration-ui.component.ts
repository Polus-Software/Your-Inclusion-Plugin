import { CommonModule, DatePipe } from '@angular/common';
import { Component, OnInit, OnDestroy } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { HeaderComponent } from "../shared/header/header.component";
import { BreadcrumbComponent } from "../common/breadcrumb/breadcrumb.component";
import { AuthService } from '../services/auth.service';
import { SharedServicesService } from '../services/shared-services.service';
import { ToastServiceService } from '../services/toast-service.service';
import { HttpClient } from '@angular/common/http';
import { TranslateModule } from '@ngx-translate/core';
import { LanguageService } from '../services/language-service.service';
import { Subscription } from 'rxjs';
import { DataService } from '../services/data.service.service';

interface PluginDetailsUpdate {
  Id: number;
  UserId: number;
  LanguageIsoCode: string;
  ColorCode: string;
}

interface Language {
  iSoCode: string;
  cultureName: string;
}


@Component({
  selector: 'app-configuration-ui',
  imports: [CommonModule, FormsModule, HeaderComponent, BreadcrumbComponent, TranslateModule],
  templateUrl: './configuration-ui.component.html',
  styleUrl: './configuration-ui.component.scss',
  providers: [DatePipe]
})
export class ConfigurationUIComponent implements OnInit, OnDestroy {

  isEditMode: boolean = false;
  purchaseID: number = 0;

  saveOrNextButton: string = 'configuration_UI.nextButton';
  goBackButton: string = 'configuration_UI.backButton';

  languages: Language[] = [];
  selectedLanguageId: any;

  pluginDetailsUpdate: PluginDetailsUpdate = {
    Id: 0,
    UserId: 0,
    LanguageIsoCode: "",
    ColorCode: ""
  };

  blueFilterLabel: string = '';
  contrastModeLabel: string = '';
  removeImagesLabel: string = '';
  fontSizeLabel: string = '';
  nightModeLabel: string = '';
  textSpacingLabel: string = '';
  lineHeightLabel: string = '';
  removeAudioLabel: string = '';
  highlightLinksLabel: string = '';
  highlightHeadersLabel: string = '';
  stopAnimationsLabel: string = '';
  zoomLabel: string = '';
  changeCursorSizeLabel: string = '';
  accessibleFontLabel: string = '';
  readAloudLabel: string = '';
  resetLabel: string = '';
  saveLabel: string = '';
  currentLanguage: string = 'en-US';
  translations: any = {};
  isPreviewVisible: boolean = true;

  isSectionVisible: boolean = false;
  webSiteURL: string = '<img src="assets/Images/icon-check.svg" alt="icon-check">';
  configuration: string = '2';
  buy: string = "3";
  isHtmlContent: boolean = true;

  colorDisplay: string = "#393636";
  colorCode: string = "#393636";

  selectedOption: string = 'default';
  isCustomFieldDisabled: boolean = true;

  $subscriptions: Subscription = new Subscription();

  constructor(
    private _http: HttpClient,
    private _authService: AuthService,
    private _sharedServicesService: SharedServicesService,
    private _route: ActivatedRoute,
    private _router: Router,
    private _toastService: ToastServiceService,
    private _languageService: LanguageService,
    private _dataService: DataService
  ) { }

  async ngOnInit() {
    await this.getlanguage();

    this.$subscriptions.add(
      this._route.queryParams.subscribe(params => {
        this.isEditMode = params['isEditMode'] === 'true';
        this.purchaseID = params['purchaseID'];
      })
    );

    if (this.isEditMode) {
      this.saveOrNextButton = 'configuration_UI.saveButton';
      this.setConfigurationDetails(this.purchaseID);
    }
    this.$subscriptions.add(
      this._languageService.currentLanguage$.subscribe((lang) => {
        this.currentLanguage = lang;
      })
    );
  }

  ngOnDestroy() {
    this.$subscriptions.unsubscribe();
  }

  backButton(): void {
    this.isEditMode
      ? this._router.navigate([`/${this.currentLanguage}/my-orders`])
      : this._router.navigate([`/${this.currentLanguage}/website-url`]);
  }

  onChange(): void {
    if (this.selectedOption === 'default') {
      this.colorDisplay = '#393636';
      this.colorCode = '#393636';
    }
    this.isCustomFieldDisabled = this.selectedOption !== 'custom';
  }

  openColorPicker(): void {
    document.getElementById('color-input')?.click();
  }

  openColorPickerFromHex(): void {
    document.getElementById('color-input')?.click();
  }

  updateColor(event: Event): void {
    const selectedColor = (event.target as HTMLInputElement).value;
    this.colorDisplay = selectedColor;
    this.colorCode = selectedColor;
  }

  getlanguage(): void {
    this.$subscriptions.add(
      this._dataService.getUserLanguage().subscribe({
        next: (response) => {
          if (response?.success && Array.isArray(response.data)) {
            this.languages = response.data;
            if (this.languages.length > 0) {
              this.selectedLanguageId = this.languages[0].iSoCode;
              this.changeLanguage();
            }
          } else {
            this._toastService.showToast(response?.message || "authorizationError.languageError", "error");
          }
        },
        error: () => {
          this._toastService.showToast("authorizationError.languageError", "error");
        }
      })
    );
  }

  setDataToSharedService(): void {
    const language = this.languages.find((lang) => lang.iSoCode === this.selectedLanguageId)?.iSoCode || '';
    this._sharedServicesService.setValue('LanguageIsoCode', language);
    this._sharedServicesService.setValue('ColorCode', this.colorCode);
    this._router.navigate([`/${this.currentLanguage}/purchase-plan`]);
  }

  updateConfigurationData() {
    const userProfile = JSON.parse(localStorage.getItem('userProfile') || '{}');

    if (!userProfile?.id) {
      this._toastService.showToast('authorizationError.userNotFound', 'error');
      this._authService.logout();
      return;
    }

    this.pluginDetailsUpdate = {
      Id: this.purchaseID,
      UserId: userProfile.id,
      LanguageIsoCode: this.selectedLanguageId,
      ColorCode: this.colorCode
    };

    this.$subscriptions.add(
      this._dataService.updatePluginDetails(this.pluginDetailsUpdate).subscribe({
        next: () => {
          this._toastService.showToast('toastMessages.configurationUI.success', 'success');
          this._router.navigate([`/${this.currentLanguage}/my-orders`]);
        },
        error: (error) => {
          this._toastService.showToast('toastMessages.configurationUI.error', 'error');
          console.error('Error updating plugin details:', error);
        }
      })
    );
  }

  saveDetails(): void {
    if (!this.isEditMode) {
      this.setDataToSharedService();
    } else {
      this.updateConfigurationData();
    }
  }

  setConfigurationDetails(purchaseID: number): void {
    this.$subscriptions.add(
      this._dataService.getPluginConfigurations(purchaseID).subscribe({
        next: (response) => {
          if (response?.success) {
            const { colorCode, languageIsoCode } = response.data;
            this.colorDisplay = colorCode;
            this.colorCode = colorCode;
            this.selectedLanguageId = languageIsoCode;

            if (colorCode === "#393636") {
              this.selectedOption = "default";
            } else {
              this.selectedOption = "custom";
              this.isCustomFieldDisabled = false;
            }
          } else {
            this._toastService.showToast(response?.message || "authorizationError.error", "error");
          }
        },
        error: () => {
          this._toastService.showToast("authorizationError.error", "error");
        }
      })
    );
  }

  // Language translation dictionary
  changeLanguage(): void {
    this.$subscriptions.add(
      this._http.get(`assets/Languages/${this.selectedLanguageId}.json`).subscribe((data: any) => {
        this.blueFilterLabel = data.BLUE_FILTER;
        this.contrastModeLabel = data.CONTRAST_MODES;
        this.removeImagesLabel = data.REMOVE_IMAGES;
        this.fontSizeLabel = data.FONT_SIZE;
        this.nightModeLabel = data.NIGHT_MODE;
        this.textSpacingLabel = data.TEXT_SPACING;
        this.lineHeightLabel = data.LINE_HEIGHT;
        this.removeAudioLabel = data.REMOVE_AUDIO;
        this.highlightLinksLabel = data.HIGHLIGHT_LINKS;
        this.highlightHeadersLabel = data.HIGHLIGHT_HEADERS;
        this.stopAnimationsLabel = data.STOP_ANIMATIONS;
        this.zoomLabel = data.ZOOM_TOGGLE;
        this.changeCursorSizeLabel = data.CURSOR_SIZE;
        this.accessibleFontLabel = data.ACCESSIBLE_FONT;
        this.readAloudLabel = data.READ_ALOUD;
        this.resetLabel = data.RESET;
        this.saveLabel = data.SAVE_SETTINGS;
      })
    );
  }

  closePreview(): void {
    this.isPreviewVisible = false;
  }

  togglePreview(): void {
    this.isPreviewVisible = !this.isPreviewVisible;
  }
}
