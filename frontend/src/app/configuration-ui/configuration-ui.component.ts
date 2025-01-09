import { CommonModule } from '@angular/common';
import { Component, inject } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { RouterLink, ActivatedRoute, Router } from '@angular/router';
import { HeaderComponent } from "../shared/header/header.component";
import { BreadcrumbComponent } from "../common/breadcrumb/breadcrumb.component";
import { AuthService } from '../services/auth.service';
import { SharedServicesService } from '../services/shared-services.service';
import { ToastServiceService } from '../services/toast-service.service';
import { HttpClient } from '@angular/common/http';

@Component({
  selector: 'app-configuration-ui',
  imports: [CommonModule, FormsModule, RouterLink, HeaderComponent, BreadcrumbComponent],
  templateUrl: './configuration-ui.component.html',
  styleUrl: './configuration-ui.component.scss'
})
export class ConfigurationUIComponent {

  isEditMode: boolean = false;
  purchaseID: number = 0;

  saveOrNextButton: string = 'Next';
  goBackButton: string = 'Back';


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
  blueFilterLabel: string = 'Blue Filter';
  contrastModeLabel: string = 'Contrast Modes';
  removeImagesLabel: string = 'Remove Images';
  fontSizeLabel: string = 'Font Size';
  nightModeLabel: string = 'Night Mode';
  textSpacingLabel: string = 'Text Spacing';
  lineHeightLabel: string = 'Line Height';
  removeAudioLabel: string = 'Remove Audio';
  highlightLinksLabel: string = 'Highlight Links';
  highlightHeadersLabel: string = 'Highlight Headers';
  stopAnimationsLabel: string = 'Stop Animations';
  zoomLabel: string = 'Zoom';
  changeCursorSizeLabel: string = 'Change Cursor Size';
  accessibleFontLabel: string = 'Accessible Font';
  readAloudLabel: string = 'Read Aloud';
  resetLabel: string = 'Reset';
  saveLabel: string = 'Save';

  
  translations: any = {};

  constructor(private http: HttpClient) {}

  ngOnInit(): void {
    this.getlanguage();

    // Capture query parameters from the URL
    this.route.queryParams.subscribe(params => {
      this.isEditMode = params['isEditMode'] === 'true';
      this.purchaseID = params['purchaseID'];
    });

    if (this.isEditMode) {
      this.saveOrNextButton = 'Save';
      this.setConfigurationDetails(this.purchaseID);
    }

    this.http.get('assets/languages.json').subscribe((data: any) => {
      this.translations = data;
      this.changeLanguage();
    });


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
    this.authService.getUserLanguage().subscribe((data: any) => {
      this.languages = data;
      if (this.languages.length > 0) {
        this.selectedLanguageId = this.languages[0].iSoCode;
      }
    });
  }

  setDataToSharedService() {
    this.sharedServicesService.setValue('LanguageIsoCode', this.languages.find((lang) => lang.iSoCode === this.selectedLanguageId)?.iSoCode);
    this.sharedServicesService.setValue('ColorCode', this.colorCode);
    this.router.navigate(['/purchase-plan']);
  }

  updateConfigurationData() {
    this.pluginDetailsUpdate = {
      "Id": this.purchaseID,
      "UserId": JSON.parse(localStorage.getItem('userProfile') || '{}').id,
      "LanguageIsoCode": this.selectedLanguageId,
      "ColorCode": this.colorCode
    }
    this.authService.updatePluginDetails(this.pluginDetailsUpdate).subscribe((response) => {
      this.toastService.showToast('Saved successfully', 'success');
      this.router.navigate(['/my-orders']);
    }, (error) => {
      this.toastService.showToast('Error occurred while saving', 'error');
    });
  }
  saveDetails() {
    if (!this.isEditMode) {
      this.setDataToSharedService();
    } else {
      this.updateConfigurationData();
      //this.router.navigate(['/my-orders']);
    }
  }

  setConfigurationDetails(purchaseID: number) {
    this.authService.getPluginConfigurations(purchaseID).subscribe((response) => {
      if (response.colorCode === "#393636") {
        this.selectedOption = "default";
      } else {
        this.selectedOption = "custom";
        this.isCustomFieldDisabled = false;
 
      }
      this.colorDisplay = response.colorCode;
      this.colorCode = response.colorCode;
      this.selectedLanguageId = response.languageIsoCode;
    });
  }
  
  // Language translation dictionary
  changeLanguage() {
    this.blueFilterLabel = this.translations[this.selectedLanguageId]['BLUE_FILTER'];
    this.contrastModeLabel = this.translations[this.selectedLanguageId]['CONTRAST_MODES'];
    this.removeImagesLabel = this.translations[this.selectedLanguageId]['REMOVE_IMAGES'];
    this.fontSizeLabel = this.translations[this.selectedLanguageId]['FONT_SIZE'];
    this.nightModeLabel = this.translations[this.selectedLanguageId]['NIGHT_MODE'];
    this.textSpacingLabel = this.translations[this.selectedLanguageId]['TEXT_SPACING'];


    this.lineHeightLabel = this.translations[this.selectedLanguageId]['LINE_HEIGHT'];
    this.removeAudioLabel = this.translations[this.selectedLanguageId]['REMOVE_AUDIO'];
    this.highlightLinksLabel = this.translations[this.selectedLanguageId]['HIGHLIGHT_LINKS'];
    this.highlightHeadersLabel = this.translations[this.selectedLanguageId]['HIGHLIGHT_HEADERS'];
    this.stopAnimationsLabel = this.translations[this.selectedLanguageId]['STOP_ANIMATIONS'];
    this.zoomLabel = this.translations[this.selectedLanguageId]['ZOOM_TOGGLE'];

    this.changeCursorSizeLabel = this.translations[this.selectedLanguageId]['CURSOR_SIZE'];
    this.accessibleFontLabel = this.translations[this.selectedLanguageId]['ACCESSIBLE_FONT'];
    this.readAloudLabel = this.translations[this.selectedLanguageId]['READ_ALOUD'];
    this.resetLabel = this.translations[this.selectedLanguageId]['RESET'];
    this.saveLabel = this.translations[this.selectedLanguageId]['SAVE_SETTINGS'];



    // this.textSpacinglabel = this.translations[this.selectedLanguageId]['SITE_TITLE'];

    // this.lineHeightlabel = this.translations[this.selectedLanguageId]['SETTINGS'];
    // this.contrastModelabel = this.translations[this.selectedLanguageId]['SELECT_LANGUAGES'];
    // this.removeImageslabel = this.translations[this.selectedLanguageId]['PICK_COLOR'];
    // this.fontSizelabel = this.translations[this.selectedLanguageId]['CONTRAST'];
    // this.nightModelabel = this.translations[this.selectedLanguageId]['UNCOLORED_DISPLAY'];
    // this.textSpacinglabel = this.translations[this.selectedLanguageId]['BACKGROUND'];

    // this.lineHeightlabel = this.translations[this.selectedLanguageId]['TEXT_COLOR'];
    // this.contrastModelabel = this.translations[this.selectedLanguageId]['RESET_CONTRAST'];
    // this.removeImageslabel = this.translations[this.selectedLanguageId]['FONT_SIZE_SETTINGS'];
    
  }
}
