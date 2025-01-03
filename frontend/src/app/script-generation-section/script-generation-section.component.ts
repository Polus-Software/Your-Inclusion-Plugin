import { Component } from '@angular/core';
import { HeaderComponent } from "../shared/header/header.component";

@Component({
  selector: 'app-script-generation-section',
  imports: [HeaderComponent],
  templateUrl: './script-generation-section.component.html',
  styleUrl: './script-generation-section.component.scss'
})
export class ScriptGenerationSectionComponent {
  scriptContent: string = `
 var File = function(url, object){
   File.list = Array.isArray(File.list) ? File.list : [];
   File.progress = File.progress || 0;
 };
 var File = function(url, object){
   File.list = Array.isArray(File.list) ? File.list : [];
   File.progress = File.progress || 0;
 };
 `.repeat(4); 

  copyContent() {
    navigator.clipboard.writeText(this.scriptContent).then(() => {
      alert('Content copied to clipboard!');
    }).catch(err => {
      console.error('Failed to copy content: ', err);
    });
  }
}
