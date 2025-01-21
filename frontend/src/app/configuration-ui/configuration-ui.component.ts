import { CommonModule } from '@angular/common';
import { Component, inject, OnInit } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { HeaderComponent } from "../shared/header/header.component";
import { BreadcrumbComponent } from "../common/breadcrumb/breadcrumb.component";
import { AuthService } from '../services/auth.service';
import { SharedServicesService } from '../services/shared-services.service';
import { ToastServiceService } from '../services/toast-service.service';
import { HttpClient } from '@angular/common/http';
import { TranslateModule, TranslateService } from '@ngx-translate/core';
import { LanguageService } from '../services/language-service.service';

@Component({
  selector: 'app-configuration-ui',
  imports: [CommonModule, FormsModule, HeaderComponent, BreadcrumbComponent, TranslateModule],
  templateUrl: './configuration-ui.component.html',
  styleUrl: './configuration-ui.component.scss'
})
export class ConfigurationUIComponent implements OnInit {

  isEditMode: boolean = false;
  purchaseID: number = 0;

  saveOrNextButton: string = 'configuration_UI.nextButton';
  goBackButton: string = 'configuration_UI.backButton';


  languages: { iSoCode: any; cultureName: string }[] = [];
  selectedLanguageId: any;

  pluginDetailsUpdate: any = {

    "Id": "",
    "UserId": "",
    "LanguageIsoCode": "",
    "ColorCode": ""

  }

  private authService = inject(AuthService);
  private sharedServicesService = inject(SharedServicesService);
  private route = inject(ActivatedRoute);
  private router = inject(Router);
  private toastService = inject(ToastServiceService);
  private languageService = inject(LanguageService);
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

  constructor(private http: HttpClient) { }

  async ngOnInit() {
    await this.getlanguage();

    // Capture query parameters from the URL
    this.route.queryParams.subscribe(params => {
      this.isEditMode = params['isEditMode'] === 'true';
      this.purchaseID = params['purchaseID'];
    });

    if (this.isEditMode) {
      this.saveOrNextButton = 'Save';
      this.setConfigurationDetails(this.purchaseID);
    }
    this.languageService.currentLanguage$.subscribe((lang) => {
      this.currentLanguage = lang;
    });


  }

  backButton() {
    this.isEditMode ? this.router.navigate([`/${this.currentLanguage}/my-orders`]) : this.router.navigate([`/${this.currentLanguage}/website-url`])
  }

  isSectionVisible = false;

  webSiteURL = '<img src="assets/Images/icon-check.svg" alt="icon-check">';
  configuration = '2';
  buy = "3"
  isHtmlContent = true;

  colorDisplay: string = "#393636";
  colorCode: string = "#393636";

  selectedOption: string = 'default';
  isCustomFieldDisabled: boolean = true;

  onChange() {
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

  getlanguage() {
    this.authService.getUserLanguage().subscribe({
      next: (response) => {
        if (response?.success && Array.isArray(response.data)) {
          this.languages = response?.data;
          if (this.languages.length > 0) {
            this.selectedLanguageId = this.languages[0].iSoCode;
            this.changeLanguage();
          }
        } else {
          this.toastService.showToast(response?.message || "authorizationError.languageError", "error");
        }
      },
      error: () => {
        this.toastService.showToast("authorizationError.languageError", "error");
      },
    });
  }

  setDataToSharedService() {
    this.sharedServicesService.setValue('LanguageIsoCode', this.languages.find((lang) => lang.iSoCode === this.selectedLanguageId)?.iSoCode);
    this.sharedServicesService.setValue('ColorCode', this.colorCode);
    this.router.navigate([`/${this.currentLanguage}/purchase-plan`]);
  }

  updateConfigurationData() {
    const userProfile = JSON.parse(localStorage.getItem('userProfile') || '{}');

    if (!userProfile?.id) {
      this.toastService.showToast('authorizationError.userNotFound', 'error');
      this.authService.logout();
      return;
    }

    this.pluginDetailsUpdate = {
      Id: this.purchaseID,
      UserId: userProfile.id,
      LanguageIsoCode: this.selectedLanguageId,
      ColorCode: this.colorCode
    };

    this.authService.updatePluginDetails(this.pluginDetailsUpdate).subscribe({
      next: (response) => {
        console.log('response', response)
        if (response?.success) {
          this.toastService.showToast('toastMessages.configurationUI.success', 'success');
          this.router.navigate([`/${this.currentLanguage}/my-orders`]);
        } else {
          this.toastService.showToast(response?.message || 'toastMessages.configurationUI.error', 'error');
        }
      },
      error: (error) => {        
        this.toastService.showToast('toastMessages.configurationUI.error', 'error');
      }
    });
  }

  saveDetails() {
    if (!this.isEditMode) {
      this.setDataToSharedService();
    } else {
      this.updateConfigurationData();
    }
  }

  setConfigurationDetails(purchaseID: number) {
    this.authService.getPluginConfigurations(purchaseID).subscribe({
      next: (response) => {
        if (response?.success) {
          const { colorCode, languageIsoCode } = response?.data;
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
          this.toastService.showToast(response?.message || "authorizationError.error", "error");
        }
      },
      error: () => {
        this.toastService.showToast("authorizationError.error", "error");
      },
    });
  }

  // Language translation dictionary
  changeLanguage() {
    this.http.get(`assets/Languages/${this.selectedLanguageId}.json`).subscribe((data: any) => {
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
    });

  }
}
