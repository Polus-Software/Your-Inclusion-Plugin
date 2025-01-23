import { bootstrapApplication } from '@angular/platform-browser';
import { provideHttpClient, withInterceptors } from '@angular/common/http';
import { provideRouter } from '@angular/router';
import { TranslateModule, TranslateLoader } from '@ngx-translate/core';
import { HttpClient } from '@angular/common/http';
import { AppComponent } from './app/app.component';
import { TranslateHttpLoader } from '@ngx-translate/http-loader';
import { routes } from './app/app.routes';
import { interceptorFn  } from './app/services/interceptor.service';

// Define a function to create the HttpLoader for translations
export function HttpLoaderFactory(http: HttpClient) {
  return new TranslateHttpLoader(http, './assets/Languages/', '.json');
}

// Bootstrap the application with necessary configurations
bootstrapApplication(AppComponent, {
  providers: [
    provideHttpClient(withInterceptors([interceptorFn])),
    provideRouter(routes),
    ...(TranslateModule.forRoot({
      loader: {
        provide: TranslateLoader,
        useFactory: HttpLoaderFactory,
        deps: [HttpClient],
      },
    }).providers || []),
  ],
})
  .catch((err) => console.error(err));
