import { CommonModule } from '@angular/common';
import { Component, inject, Input, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { TranslateModule } from '@ngx-translate/core';

@Component({
  selector: 'app-breadcrumb',
  imports: [CommonModule, TranslateModule],
  templateUrl: './breadcrumb.component.html',
  styleUrl: './breadcrumb.component.scss'
})
export class BreadcrumbComponent implements OnInit {

  router = inject(Router);

  currentRoute: string = '';


  @Input() webSiteURL!: string;
  @Input() configuration!: string;
  @Input() buy!: string;
  @Input() isHtmlContent!: boolean;

  ngOnInit(): void {
    this.currentRoute = this.getRouteWithoutLanguage();
  }

  getRouteWithoutLanguage(): string {
    const urlSegments = this.router.url.split('/');
    return urlSegments.length > 2 ? `/${urlSegments.slice(2).join('/')}` : '/';
  }
}