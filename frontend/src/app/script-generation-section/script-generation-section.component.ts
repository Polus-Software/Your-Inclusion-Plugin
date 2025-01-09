import { Component, inject } from '@angular/core';
import { HeaderComponent } from "../shared/header/header.component";
import { ToastServiceService } from '../services/toast-service.service';

@Component({
  selector: 'app-script-generation-section',
  imports: [HeaderComponent],
  templateUrl: './script-generation-section.component.html',
  styleUrl: './script-generation-section.component.scss'
})
export class ScriptGenerationSectionComponent {

  private toastService = inject(ToastServiceService);

  scriptContent: string = `
  <link rel="stylesheet"
    href="https://your-inclusion.s3.ap-south-1.amazonaws.com/Your_Inclusion/plugin/dist/toolbar.css">
  <script src="https://your-inclusion.s3.ap-south-1.amazonaws.com/Your_Inclusion/plugin/dist/YourInclusion.js"
    defer></script>
 `

  copyContent() {
    navigator.clipboard.writeText(this.scriptContent).then(() => {
      this.toastService.showToast('Script copied to clipboard!', 'success');
    }).catch(err => {
      this.toastService.showToast('Failed to copy script!', 'error');
    });
  }
}
