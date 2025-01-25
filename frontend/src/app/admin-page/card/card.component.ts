import { CommonModule } from '@angular/common';
import { Component, ContentChild, ElementRef, input, TemplateRef } from '@angular/core';

@Component({
  selector: 'app-card',
  imports: [CommonModule],
  templateUrl: './card.component.html',
  styleUrl: './card.component.scss'
})
export class CardComponent {
  cardTitle = input<string>();
  cardClass = input<string>();
  showContent = input(true);
  blockClass = input<string>();
  headerClass = input<string>();
  showHeader = input(true);
  padding = input(20);
  @ContentChild('headerOptionsTemplate') headerOptionsTemplate!: TemplateRef<ElementRef>;
  @ContentChild('headerTitleTemplate') headerTitleTemplate!: TemplateRef<ElementRef>;

}
