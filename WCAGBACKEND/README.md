# WCAG Compliance Checker - Developer Documentation

## Overview
This project is a **WCAG Compliance Checker** designed to check websites for WCAG accessibility compliance. The backend is powered by **Celery** for task queue management and **Uvicorn** to run a FastAPI server. It interacts with **Redis** for task management and **AI Server API** for accessibility analysis.

> **Note:** Ensure **Umbraco** is running to handle API requests properly. The WCAG scanner relies on this service for generating results.

## Requirements

Before starting the project, make sure to have the following software installed:
- **Python 3.8+**  
- **Redis** running on the specified host and port.
- **Umbraco** should be running for generating reports.
- **Google Chrome**  
  - Required for Selenium to control the browser for WCAG scanning  
  - Make sure **Chrome auto-updates are disabled** to avoid version mismatch with ChromeDriver  
- **ChromeDriver**  
  - The version of ChromeDriver must **exactly match** the installed version of Google Chrome  

## Setup Instructions


## 1. Install Dependencies

To install the necessary dependencies, make sure you are in the project directory, then run:

```bash
pip install -r requirements.txt
```

## 2. Configure the config.py File

Inside config.py, you’ll need to configure the following:

### AI Server API
AI_SERVER_API_URL = "http://yourdomain/api/generate"  # AI Server API URL for WCAG analysis.

### Domain Scan Result - Target Path

reports_dir = ./reports

- This is the directory where all WCAG domain scan reports will be saved.
- Make sure this path is accessible to the Umbraco server, so it can save the generated accessibility reports and also attach it send them via email.

### Redis Configuration
- REDIS_HOST = "3.128.232.229"  # Redis host IP address.
- REDIS_PORT = 6375  # Redis port.
- REDIS_PASSWORD = None  # Set a password for Redis if required.
- REDIS_DB = 0  # Redis database to use.
- REDIS_SCAN_FLAG_PREFIX = "scan_result:"  # Prefix for scan results stored in Redis.

### Celery Configuration
- CELERY_HOST = "3.128.232.229"  # CELERY host IP address.
- CELERY_PORT = 6375  # CELERY port.
- CELERY_DB = 0  # CELERY database to use.
- CELERY_RETRY_ON_STARTUP = True  # Ensures Celery retries tasks if a worker restarts before completing them
- CELERY_WORKER_CANCEL_LONG_RUNNING_TASKS_ON_CONNECTION_LOSS = False  
- CELERY_MAX_RETRY = 5            # Maximum number of retries for a failed task.
- CELERY_MAX_RETRY_DELAY = 5.0    # Delay in seconds before retrying a failed task.

### Threading Configuration

MAX_WORKERS = 10  # Number of concurrent workers for Celery. Adjust based on your system's resources.

### CORS Configuration
- ALLOWED_ORIGINS = ["http://yourdomain.com"]  # Allowed origins for CORS (Cross-Origin Resource Sharing).
- ALLOWED_METHODS = ["*"]  # Allowed HTTP methods.
- ALLOWED_HEADERS = ["Content-Type", "Authorization"]  # Allowed HTTP headers.
- ALLOW_CREDENTIALS = True  # Whether to allow credentials in requests.

### Notify Server Configeration

= NOTIFY_SERVER_ENDPOINT_URL = ["http://yourUmbracoDomain/api/WebsiteScanner/updateScanDetails"]

## 3.Run Celery Worker

To run Celery worker, use the following command in the terminal. This will start the task queue:

```bash
celery -A wcagscanner.celery_app worker --loglevel=info --pool=threads --concurrency=10
```

- loglevel=info specifies the log level (info).

- pool=threads uses threads for task execution.

- concurrency=10 sets the number of concurrent tasks Celery can run at a time. This should be adjusted based on the available CPU and memory on your machine. For better performance, increase the concurrency if you have more resources.

## 4. Run the FastAPI Server

To run the FastAPI server with Uvicorn, use the following command:

```bash
uvicorn wcagscanner:app --host 0.0.0.0 --port 8000
```

- host 0.0.0.0 allows the server to be accessed from any network interface.

- port 8000 specifies the port the FastAPI server will listen on.

- The FastAPI server will handle incoming requests and provide WCAG compliance reports.



## How It Works

### Redis Integration
- Celery uses **Redis** as a broker to manage tasks. The tasks are executed in parallel by **Celery workers**. - Make sure **Redis** is running and properly configured in the `config.py` file.

### AI Server API
The project sends requests to the **AI Server API** (configured in `config.py` under `AI Server_API_URL`) for WCAG analysis. Ensure that the **AI Server API service** is running and accessible.

### Concurrency
**Celery** runs tasks concurrently. You can modify the number of concurrent workers by changing the `--concurrency` flag in the Celery command. The value should be adjusted based on the available **system resources** (CPU and RAM). For example, setting `--concurrency=10` means **10 concurrent tasks** will be processed.

### CORS Configuration
The project includes a **CORS configuration** to allow cross-origin requests from any domain. You can modify the allowed origins, methods, and headers in the `config.py` file if you have specific security requirements.


# Umbraco Configuration

## User Manual: Configuring `appsettings.json` for Scan Functionality & Email Notifications

This guide will help you correctly configure the `appsettings.json` file to ensure smooth operation of the scanning features and email notifications in your application.

---

## 5. Scan Endpoints

Locate the section in your `appsettings.json` that looks like this:

```json
"FullScanUrl": "http://yourdomain.com:8000/scanfullpage",
"FreeScan": "http://yourdomain.com:8000/scan",
"ScanWithAI": "http://yourdomain.com:8000/scanwithai"
```

- FullScanUrl: Endpoint for a comprehensive page scan.

- FreeScan: Endpoint for a limited or trial scan.

- ScanWithAI: Endpoint for an AI-enhanced scan.

- Replace http://yourdomain.com with your actual domain or IP address.


## 6. Email Settings
```json
"EmailSettings": {
  "SmtpServer": "smtp.gmail.com",
  "SmtpPort": 587,
  "SenderEmail": "myinclusionpolus@gmail.com",
  "SenderName": "Your Inclusions",
  "SenderPassword": "password",
  "ReceiverEmail": "test@polussolutions.com"
}

```

- Replace the fields with your actual email credentials and SMTP configuration:

- SenderEmail: Email address used to send notifications.

- SenderPassword: App password or actual password (prefer secure handling).

- ReceiverEmail: Default recipient (can be dynamically overridden).

- SmtpServer: SMTP server address (e.g., smtp.gmail.com).

- SmtpPort: SMTP server port (typically 587 for TLS/STARTTLS).

## Troubleshooting

- If you encounter issues with the **Redis connection**, ensure that Redis is running and that the **host** and **port** are correctly configured in `config.py`.
- If the **AI Server API** is not reachable, verify that the **Umbraco service** is running and properly configured.


## Conclusion
This project provides an efficient way to check WCAG compliance for websites. By using **Celery** for task management and **FastAPI** for serving requests, the system can scale and handle large numbers of requests concurrently.

