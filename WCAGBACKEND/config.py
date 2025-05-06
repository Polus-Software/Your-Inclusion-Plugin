# config.py

# Domain Scan result Path
reports_dir = r"\\Desktop-lmsg2an\d\reports"

# Lambda API
AI_SERVER_API_URL = "http://10.199.100.80:11434/api/generate"

# Redis Configuration
REDIS_HOST = "192.168.239.129"
REDIS_PORT = 6379
REDIS_PASSWORD = None
REDIS_DB = 0
REDIS_SCAN_FLAG_PREFIX = "scan_result:"
REDIS_DECODE_RESPONSE = True


# Celery Configuration
CELERY_HOST = "192.168.239.129"
CELERY_PORT = 6379
CELERY_DB = 0
CELERY_RETRY_ON_STARTUP = True
CELERY_WORKER_CANCEL_LONG_RUNNING_TASKS_ON_CONNECTION_LOSS = True
CELERY_MAX_RETRY = 5
CELERY_MAX_RETRY_DELAY = 5.0

# Threading Configuration
MAX_WORKERS = 10

# CORS Configuration
ALLOWED_ORIGINS = ["*"]
ALLOWED_METHODS = ["*"]
ALLOWED_HEADERS = ["*"]
ALLOW_CREDENTIALS = True

# Notify Server API

NOTIFY_SERVER_ENDPOINT_URL = "http://10.199.100.56:44380/api/WebsiteScanner/updateScanDetails"
