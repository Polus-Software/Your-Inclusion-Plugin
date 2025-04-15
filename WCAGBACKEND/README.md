# WCAG Compliance Checker - Developer Documentation

## Overview
This project is a **WCAG Compliance Checker** designed to check websites for WCAG accessibility compliance. The backend is powered by **Celery** for task queue management and **Uvicorn** to run a FastAPI server. It interacts with **Redis** for task management and **Lambda API** for accessibility analysis.

> **Note:** Ensure **Umbraco** is running to handle API requests properly. The WCAG scanner relies on this service for generating results.

## Requirements

Before starting the project, make sure to have the following software installed:
- **Python 3.8+**  
- **Redis** running on the specified host and port.
- **Umbraco** should be running for generating reports.

## Setup Instructions


### 1. Install Dependencies

To install the necessary dependencies, make sure you are in the project directory, then run:

```bash
pip install -r requirements.txt
```

### 2. Configure the config.py File

Inside config.py, you’ll need to configure the following:

# Lambda API
LAMBDA_API_URL = "http://10.199.100.80:11434/api/generate"  # Lambda API URL for WCAG analysis.

# Redis Configuration
REDIS_HOST = "3.128.232.229"  # Redis host IP address.
REDIS_PORT = 6375  # Redis port.
REDIS_PASSWORD = None  # Set a password for Redis if required.
REDIS_DB = 0  # Redis database to use.
REDIS_SCAN_FLAG_PREFIX = "scan_result:"  # Prefix for scan results stored in Redis.

# Threading Configuration
MAX_WORKERS = 10  # Number of concurrent workers for Celery. Adjust based on your system's resources.

# CORS Configuration
ALLOWED_ORIGINS = ["*"]  # Allowed origins for CORS (Cross-Origin Resource Sharing).
ALLOWED_METHODS = ["*"]  # Allowed HTTP methods.
ALLOWED_HEADERS = ["*"]  # Allowed HTTP headers.
ALLOW_CREDENTIALS = True  # Whether to allow credentials in requests.

### 3.Run Celery Worker

To run Celery worker, use the following command in the terminal. This will start the task queue:

```bash
celery -A wcagscanner.celery_app worker --loglevel=info --pool=threads --concurrency=10
```

- loglevel=info specifies the log level (info).

- pool=threads uses threads for task execution.

- concurrency=10 sets the number of concurrent tasks Celery can run at a time. This should be adjusted based on the available CPU and memory on your machine. For better performance, increase the concurrency if you have more resources.

### 4. Run the FastAPI Server

To run the FastAPI server with Uvicorn, use the following command:

```bash
uvicorn wcagscanner:app --host 0.0.0.0 --port 8000
```

- host 0.0.0.0 allows the server to be accessed from any network interface.

- port 8000 specifies the port the FastAPI server will listen on.

- The FastAPI server will handle incoming requests and provide WCAG compliance reports.

## How It Works

### Redis Integration
Celery uses **Redis** as a broker to manage tasks. The tasks are executed in parallel by **Celery workers**. Make sure **Redis** is running and properly configured in the `config.py` file.

### Lambda API
The project sends requests to the **Lambda API** (configured in `config.py` under `LAMBDA_API_URL`) for WCAG analysis. Ensure that the **Lambda API service** is running and accessible.

### Concurrency
**Celery** runs tasks concurrently. You can modify the number of concurrent workers by changing the `--concurrency` flag in the Celery command. The value should be adjusted based on the available **system resources** (CPU and RAM). For example, setting `--concurrency=10` means **10 concurrent tasks** will be processed.

### CORS Configuration
The project includes a **CORS configuration** to allow cross-origin requests from any domain. You can modify the allowed origins, methods, and headers in the `config.py` file if you have specific security requirements.

## Troubleshooting

- If you encounter issues with the **Redis connection**, ensure that Redis is running and that the **host** and **port** are correctly configured in `config.py`.
- If the **Lambda API** is not reachable, verify that the **Umbraco service** is running and properly configured.
umbraco
## Conclusion
This project provides an efficient way to check WCAG compliance for websites. By using **Celery** for task management and **FastAPI** for serving requests, the system can scale and handle large numbers of requests concurrently.

Feel free to fork this repository and contribute to its development!
