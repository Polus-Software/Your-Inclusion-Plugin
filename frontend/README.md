# Your Inclusion

## Getting Started

### Prerequisites

Ensure you have the following installed before proceeding:

- **Node.js v22+**
- **Angular CLI v19.0.2+**

---

## **Project Structure**

```plaintext
src/
│-- app/
│   ├── common/
│   │   ├── breadcrumb/
│   │   ├── info-card/
│   │   ├── pricing-card/
│   │   ├── purchase-plan-card/
│   ├── services/
│   │   ├── auth-guard.ts/
│   │   ├── auth-services.ts/
│   │   ├── data.service.service.ts/
│   │   ├── google-auth-services.ts/
│   │   ├── language-services.ts/
│   │   ├── shared-services.ts/
│   │   ├── spinner-services.ts/
│   │   ├── toast-service.ts/
│   │   ├── interceptor.ts/
│   ├── shared/
│   │   ├── footer/
│   │   ├── header/
│   │   ├── spinner/
│   │   ├── toast-component/
│   ├── about-page/
│   ├── admin-page/
│   │   ├── admin-dashboard/
│   │   ├── admin-header/
│   │   ├── admin-login/
│   │   ├── card/
│   │   ├── monthly-bar-chart/
│   │   ├── plugin-details/
│   │   ├── transaction-list/
│   │   ├── admin.interface.ts
│   │   ├── admin.service.ts
│   ├── configuration-ui/
│   ├── contact-page/
│   ├── create-new-password/
│   ├── forget-password/
│   ├── home/
│   ├── invoice-generator/
│   ├── landing-page/
│   ├── my-orders-section/
│   ├── my-profile/
│   ├── payment-cancelled/
│   ├── payment-confirmation-page/
│   ├── payment-initialized/
│   ├── pricing-page/
│   ├── purchase-plan/
│   ├── registration-page/
│   ├── script-generation-section/
│   ├── sign-in/
│   ├── website-url/
├── environments/
│   ├──environment.ts
│-- public/
│   ├── assets/
|   |   |──bootstrap
|   |   |──fontawesome
|   |   |──fonts
│   │   ├── Images/
│   │   ├── Languages/
│   │   │   ├── de-DE.json
│   │   │   ├── en-US.json
│   │   │──api.config.js
│   │   │──platform.js


```

## User Service Files

```plaintext

│   ├── services/
│   │   ├── auth-guard.ts/
│   │   ├── auth-services.ts/
│   │   ├── data.service.service.ts/
│   │   ├── google-auth-services.ts/
│   │   ├── language-services.ts/
│   │   ├── shared-services.ts/
│   │   ├── spinner-services.ts/
│   │   ├── toast-service.ts/
│   │   ├── interceptor.ts/

```
## Admin Service Files & Interface File

```

│   ├── admin-page/
│   │   ├── admin.interface.ts
│   │   ├── admin.service.ts


```


## Back-End Base URL

```plaintext

│-- public/
│   ├── assets/
│   │   │──api.config.js


To change the back-end connection: Modify the target Base URL:

private BASE_URL = 'https://jukebox.runasp.net'

```

## environment file

```
src/
│   ├── environments/
│       ├──environment.ts


Contains googleClientId &  inclusionScript

```


## Change website content

```plaintext
| -- public/
|    |-- assets/
|    |    | -- Images/
|    |  | -- Languages/
|    |  |     | -- de-DE.json/
|    |  |    | -- en-US.json/

Change existing content

| -- change the values corresponding to the keys on the language json file

Add new content

    | -- Add new key value pair on to the JSON
```

## Root component file

```plaintext
    | -- home/
```

### Dependencies

```plaintext
"@angular/common": "^19.0.0",
"@angular/compiler": "^19.0.0",
"@angular/core": "^19.0.0",
"@angular/forms": "^19.0.0",
"@angular/platform-browser": "^19.0.0",
"@angular/platform-browser-dynamic": "^19.0.0",
"@angular/router": "^19.0.0",
"@fortawesome/fontawesome-free": "^6.7.2",
"@ngx-translate/core": "^16.0.4",
"@ngx-translate/http-loader": "^16.0.1",
"@popperjs/core": "^2.11.8",
"apexcharts": "^4.4.0",
"bootstrap": "^5.3.3",
"html2canvas": "^1.4.1",
"jspdf": "^2.5.2",
"ng-apexcharts": "^1.15.0",
"rxjs": "~7.8.0",
"tslib": "^2.3.0",
"zone.js": "~0.15.0"
```
