import threading
import time
import json
import os
import re
import gzip
import datetime
import subprocess
import asyncio
import smtplib
import requests
import mimetypes
from email.message import EmailMessage
import concurrent.futures
from io import BytesIO
from selenium import webdriver
from selenium.webdriver.chrome.service import Service
from selenium.webdriver.support.ui import WebDriverWait
from selenium.webdriver.support import expected_conditions as EC
from selenium.webdriver.common.desired_capabilities import DesiredCapabilities
from selenium.webdriver.chrome.service import Service as ChromeService
from selenium.webdriver.common.by import By
from axe_selenium_python import Axe
from webdriver_manager.chrome import ChromeDriverManager
from bs4 import BeautifulSoup
from urllib.parse import urljoin, urlparse
from reportlab.lib.pagesizes import letter
from reportlab.pdfgen import canvas
from reportlab.lib.pagesizes import letter
from urllib.parse import urlparse
from fastapi import FastAPI, HTTPException
from pydantic import BaseModel
from fastapi.middleware.cors import CORSMiddleware
import uvicorn
from celery import Celery
import redis
import hashlib
from concurrent.futures import ThreadPoolExecutor
from urllib.parse import urlparse, urljoin, urldefrag
from fastapi.responses import JSONResponse

LAMBDA_API_URL = "http://10.199.100.80:11434/api/generate"
OPENAI_API_URL = "https://api.openai.com/v1/chat/completions"
OPENAI_API_KEY = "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"
PDF_REPORT = "wcag_report.pdf"
app = FastAPI()
active_scans = set()
lock = threading.Lock()
executor = ThreadPoolExecutor(max_workers=10)

# Email credentials
sender_email = "myinclusionpolus@gmail.com"
sender_password = "ulqjcyexbjpizoma"
SMTP_SERVER = "smtp.gmail.com"
SMTP_PORT = "587" 
RECEIVEREMAIL = "polusintegration.test@gmail.com"


# Redis Configuration
REDIS_HOST = "3.128.232.229"  
REDIS_PORT = 6375  
REDIS_PASSWORD = None  
REDIS_DB = 0  
REDIS_SCAN_FLAG_PREFIX = "scan_result:"

# Celery Setup
def make_celery():
    celery = Celery(
        "wcag_scanner",
        broker=f"redis://{REDIS_HOST}:{REDIS_PORT}/{REDIS_DB}",
        backend=f"redis://{REDIS_HOST}:{REDIS_PORT}/{REDIS_DB}",
        include=['redi'] 
    )
    return celery

celery_app = make_celery()

# Redis Client
redis_client = redis.Redis(
    host=REDIS_HOST, port=REDIS_PORT, password=REDIS_PASSWORD, db=REDIS_DB, decode_responses=True
)

# Check Redis Connection
try:
    redis_client.ping()
    print(" Connected to Redis!")
except Exception as e:
    print(f" Redis connection failed: {e}")
celery_app = make_celery()
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"], 
    allow_credentials=True,
    allow_methods=["*"], 
    allow_headers=["*"],  
)


def get_all_links(base_url, driver):
    """Crawl the website and collect all internal HTML links"""
    visited = set()
    to_visit = {base_url}
    all_pages = []

    skip_exts = ['.png', '.jpg', '.jpeg', '.gif', '.svg', '.pdf', '.zip', '.exe']

    while to_visit:
        url = to_visit.pop()
        if url in visited:
            continue
        visited.add(url)
        all_pages.append(url)

        try:
            driver.get(url)
            WebDriverWait(driver, 5).until(EC.presence_of_element_located((By.TAG_NAME, "body")))
            soup = BeautifulSoup(driver.page_source, "html.parser")

            for link in soup.find_all("a", href=True):
                href = link["href"]
                if href.startswith("#"):
                    continue

                full_url = urljoin(base_url, href)

                full_url, _ = urldefrag(full_url)

                parsed = urlparse(full_url)

                if parsed.netloc != urlparse(base_url).netloc:
                    continue
                if any(parsed.path.lower().endswith(ext) for ext in skip_exts):
                    continue

                if full_url in visited or full_url in to_visit:
                    continue

                to_visit.add(full_url)
            time.sleep(1)

        except Exception as e:
            print(f"[Failed to fetch] {url} — {e}")

    all_pages = sorted(all_pages, key=lambda x: (x != base_url, x))
    return all_pages


def analyze_page(url):
    """Runs axe-core and Lighthouse in parallel"""
    try:
        # Set Chrome options for fast loading
        options = webdriver.ChromeOptions()
        options.add_argument("--headless")
        options.add_argument("--disable-gpu")
        options.add_argument("--no-sandbox")
        options.add_argument("--disable-dev-shm-usage")
        options.add_argument("--blink-settings=imagesEnabled=false")  
        options.page_load_strategy = "eager"  

        service = Service(ChromeDriverManager().install())
        driver = webdriver.Chrome(service=service, options=options)

        driver.get(url)

        # Run Axe-core 
        def run_axe(driver):
            axe = Axe(driver)
            axe.inject()
            return axe.run()

        # Run Lighthouse 
        with concurrent.futures.ProcessPoolExecutor() as executor:
            lighthouse_future = executor.submit(run_lighthouse, url)
            axe_results = run_axe(driver)   
        driver.quit()
        violations = axe_results.get("violations", [])
        classified_issues, page_score = classify_issues(violations)

        return {
            "axe": axe_results,
            "lighthouse": lighthouse_future.result(),  
            "score": page_score,
        }

    except Exception as e:
        return {"error": str(e)}
def analyze_page_with_ai(url):
    """Runs axe-core and Lighthouse in parallel, then gets Llama AI suggestions."""
    try:
        driver = get_driver() 
        driver.get(url)

        def run_axe(driver):
            axe = Axe(driver)
            axe.inject()
            return axe.run()

        with concurrent.futures.ThreadPoolExecutor() as executor:
            lighthouse_future = executor.submit(run_lighthouse, url)
            axe_results = run_axe(driver)

        driver.quit()

        violations = axe_results.get("violations", [])

        classified_issues, page_score = classify_issues(violations)
        
        try:
            suggestions = generate_llama_suggestions(violations)
        except Exception as e:
            suggestions = {"error": str(e)}

        return {
            "axe": axe_results,
            "lighthouse": lighthouse_future.result(),
            "score": page_score,
            "suggestions": suggestions
        }

    except Exception as e:
        return {"error": str(e)}

    
    
def get_driver():
    options = webdriver.ChromeOptions()
    options.add_argument("--headless=new")  
    options.add_argument("--disable-gpu")
    options.add_argument("--no-sandbox")
    options.add_argument("--disable-dev-shm-usage")
    options.add_argument("--disable-software-rasterizer")
    options.add_argument("--disable-features=VizDisplayCompositor")
    options.add_argument("--disable-features=UseSkiaRenderer")
    options.page_load_strategy = "eager"
    service = Service(ChromeDriverManager().install())
    return webdriver.Chrome(service=service, options=options)    


def analyze_page_with_air(url):
    """Retrieve scan results from Redis or perform a fresh scan, then run AI analysis."""
    try:
        redis_key = generate_redis_key(url)
        cached_data = redis_client.get(redis_key)

        if cached_data:
            print(f" Using cached scan result for AI analysis: {url}")
            scan_results = json.loads(cached_data)
            print(f" Cached scan data: {scan_results}") 
        else:
            print(f" No cached scan found, performing a fresh scan: {url}")
            scan_results = analyze_page(url)

            if not isinstance(scan_results, dict) or "Issues" not in scan_results:
                return {"error": "Invalid scan results format."}

            redis_client.setex(redis_key, 180, json.dumps(scan_results, ensure_ascii=False))

        # 🔹 Extract all issues from different categories
        all_issues = []
        issues_data = scan_results.get("Issues", {})

        for severity, issues in issues_data.items():
            if isinstance(issues, list): 
                for issue in issues:
                    all_issues.append({
                        "severity": severity,
                        "description": issue.get("Description", "No description"),
                        "wcag": issue.get("WCAG Success Criteria", "No Specific WCAG Rule"),
                        "disability_affected": issue.get("Disability Affected", "Unknown")
                    })

        if not all_issues:
            print(" No violations detected, skipping AI analysis.")
            scan_results["AI Suggestions"] = "No accessibility issues detected."
            return scan_results
        scan_results["AI Suggestions"] = generate_llama_suggestions(all_issues)
        return scan_results

    except Exception as e:
        return {"error": str(e)}

def run_lighthouse(url):
    """Runs Google Lighthouse in an optimized way."""
    try:
        result = subprocess.run(
            [
                "lighthouse", url,
                "--only-categories=accessibility",
                "--quiet",
                "--output=json",
                "--chrome-flags=--headless --no-sandbox --disable-gpu --disable-dev-shm-usage",
                "--throttling-method=off", 
                "--disable-storage-reset",  
                "--max-wait-for-load=5000" 
            ],
            capture_output=True, text=True, timeout=15 
        )

        if result.returncode != 0:
            return {"error": f"Lighthouse failed: {result.stderr.strip()}"}

        return json.loads(result.stdout)
    
    except subprocess.TimeoutExpired:
        return {"error": "Lighthouse scan timed out (exceeded 15s)."}
    
    except json.JSONDecodeError:
        return {"error": "Invalid JSON output from Lighthouse."}
    
    except Exception as e:
        return {"error": str(e)}

def classify_issues(issues):
    """Classifies issues and calculates a WCAG score for the page."""
    severity_levels = {"critical": [], "serious": [], "moderate": [], "minor": []}
    score = 100 

    for issue in issues:
        impact = issue.get("impact", "minor")
        severity_levels[impact].append(issue)

        if impact == "critical":
            score -= 10
        elif impact == "serious":
            score -= 5
        elif impact == "moderate":
            score -= 3
        elif impact == "minor":
            score -= 1

    return severity_levels, max(score, 0) 

import requests

def generate_llama_suggestions(issues):
    """Uses a locally hosted Llama model to suggest short WCAG fixes in a structured JSON format."""
    
    if not issues:
        return []

    descriptions = "\n".join([
        f"- **Issue:** {issue.get('description', 'No description')}"
        for issue in issues[:15]  
    ])

    prompt = f"""
    You are an expert in web accessibility (WCAG). 
    For each issue below, provide:

    1. **A 1-line explanation of why it is a problem**
    2. **A short and practical fix (HTML/CSS/JS)**
    3. **Which types of disabilities are affected (e.g., visual, auditory, cognitive, motor impairments)**

    **Issues Found:**
    {descriptions}

    **Format the response exactly like this:**
    
- **Issue:** [Issue Description]
        - **Impact:** [Who is affected?]
        - **Fix:** [Quick solution]
        - **Affected:** [Types of disabilities]

    """

    payload = {
        "model": "llama3.1",
        "prompt": prompt,
        "temperature": 0.5,
        "stream": False
    }

    try:
        response = requests.post(LAMBDA_API_URL, json=payload)
        response_json = response.json()

        if "response" in response_json:
            structured_output = response_json["response"]

          
            return parse_ai_suggestions(structured_output)

        else:
            return [{"error": f" API Error: {response_json}"}]

    except Exception as e:
        return [{"error": f" API Request Failed: {str(e)}"}]    

def parse_ai_suggestions(ai_text):
    """Parses AI-generated accessibility suggestions into a structured JSON format."""
    
    pattern = (
        r"- \*\*Issue:\*\* (.*?)\n\s*"
        r"- \*\*Impact:\*\* (.*?)\n\s*"
        r"- \*\*Fix:\*\* (.*?)\n\s*"
        r"- \*\*Affected:\*\* (.*?)\n"
    )

    matches = re.findall(pattern, ai_text, re.DOTALL | re.MULTILINE)

    structured_data = [
        {
            "issue": match[0].strip(),
            "impact": match[1].strip(),
            "fix": match[2].strip(),
            "affected": match[3].strip()
        }
        for match in matches
    ]

    return structured_data



def wrap_text(text, max_words_per_line=10):
    """Wrap text to ensure no more than `max_words_per_line` words per row."""
    words = text.split()
    lines = [" ".join(words[i:i + max_words_per_line]) for i in range(0, len(words), max_words_per_line)]
    return lines

def generate_pdf_report(base_url, reports, recipient_email, sender_email, sender_password, user_id=None):
    """Generates a well-formatted and compressed WCAG report with word wrapping and AI suggestions."""

    # Ensure "reports/" directory exists
    reports_dir = r"\\Desktop-lmsg2an\d\reports"
    resolved_path = os.path.abspath(reports_dir)  
    os.makedirs(resolved_path, exist_ok=True)


    # Generate file name with today's date
    today = datetime.date.today().strftime("%Y-%m-%d")
    safe_url = re.sub(r'\W+', '_', base_url)  
    timestamp = datetime.datetime.now().strftime("%H%M%S")
    file_name = f"{safe_url}_{today}_{timestamp}.pdf"
    compressed_file_name = os.path.join(reports_dir, f"{file_name}.gz") 
    buffer = BytesIO()  
    c = canvas.Canvas(buffer, pagesize=letter)
    width, height = letter
    margin = 70  
    right_limit = width - margin  

    def add_text(text, y, font="Helvetica", size=12, bold=False, center=False, indent=0):
        """Handles text placement, wrapping by visual length, alignment, and long URL handling."""
        c.setFont("Helvetica-Bold" if bold else font, size)

        max_line_width = width - 2 * margin - indent 

        if text.startswith("http"):
            split_text = re.split(r'([/-])', text)
            combined_lines = []
            line = ""
            for part in split_text:
                if c.stringWidth(line + part, font, size) > max_line_width:
                    combined_lines.append(line)
                    line = part
                else:
                    line += part
            if line:
                combined_lines.append(line)
            wrapped_lines = combined_lines
        else:
            words = text.split()
            wrapped_lines = []
            line = ""
            for word in words:
                test_line = line + " " + word if line else word
                if c.stringWidth(test_line, font, size) > max_line_width:
                    wrapped_lines.append(line)
                    line = word
                else:
                    line = test_line
            if line:
                wrapped_lines.append(line)

        for line in wrapped_lines:
            if y < 80:
                c.showPage()
                add_border()
                y = height - 80

            x = (width - c.stringWidth(line, font, size)) / 2 if center else margin + indent
            c.drawString(x, y, line)
            y -= 22

        return y

    def add_border():
        """Draws a border around the content with padding."""
        border_margin = 30
        c.rect(margin - border_margin, border_margin, width - 2 * (margin - border_margin), height - 2 * border_margin)

    
    c.setFont("Helvetica-Bold", 18)

    y_position = height / 2 + 100  
    add_border()
    y_position = add_text("WCAG Accessibility Report for", y_position, bold=True, size=22, center=True)

    y_position = add_text(base_url, y_position, bold=True, size=14, center=True)

    # Calculate overall score
    total_score = 0
    page_count = 0

    for page, data in reports.items():
        violations = data.get("axe", {}).get("violations", [])

        violations.extend(check_html_lang(page))

        classified_issues, page_score = classify_issues(violations)
        total_score += page_score
        page_count += 1

    overall_score = total_score // page_count if page_count > 0 else 0

    # Display Overall Score
    y_position -= 50  
    add_text(f"Overall Site Score: {overall_score}/100", y_position, bold=True, size=26, center=True)

    c.showPage()  

    first_page = True

    for page, data in reports.items():
        if not first_page:
            c.showPage()
        else:
            first_page = False

        add_border()
        y_position = height - 80

        if page.startswith("http") and len(page) > 55:
            y_position = add_text("Page:", y_position, size=15)
            y_position = add_text(page, y_position, size=15)
            y_position -= 25
        else:
            y_position = add_text(f"Page: {page}", y_position, size=15)
            y_position -= 25 

        if "error" in data:
            y_position = add_text(f"Error: {data['error']}", y_position, size=14)
            continue

        violations = data.get("axe", {}).get("violations", [])
        classified_issues, page_score = classify_issues(violations)


        y_position = add_text(f"WCAG Score: {page_score}/100", y_position, bold=True, size=16)
        y_position -= 25  

        for severity, issues in classified_issues.items():
            y_position = add_text(f"🔹 {severity.capitalize()} Issues ({len(issues)}):", y_position, bold=True, size=14)

            for issue in issues:
                description = issue.get('description', 'No description available')
                y_position = add_text(f"- {description}", y_position, size=12, indent=15)
                y_position -= 10  

                if y_position < 80:
                    c.showPage()
                    add_border()
                    y_position = height - 80


        # AI Suggestions
        suggestions = data.get("suggestions", [])
        y_position = add_text("■ AI Suggestions:", y_position - 30, bold=True, size=14, indent=-5)

        if isinstance(suggestions, list) and suggestions:
            for suggestion in suggestions:
                if isinstance(suggestion, dict):  
                    y_position = add_text(f"-Issue: {suggestion.get('issue', 'No description')}", y_position, size=12, indent=15)
                    y_position -= 10 
                    
                    y_position = add_text(f"-Impact: {suggestion.get('impact', 'Unknown')}", y_position, size=12, indent=15)
                    y_position -= 10 
                    
                    y_position = add_text(f"-Fix: {suggestion.get('fix', 'No fix provided')}", y_position, size=12, indent=15)
                    y_position -= 10 
                    
                    y_position = add_text(f"-Affected: {suggestion.get('affected', 'No Specific WCAG Rule')}", y_position, size=12, indent=15)
                    y_position -= 10
                    
                    y_position -= 20  
                else:
                    y_position = add_text(f"- {suggestion}", y_position, size=12, indent=15)

                if y_position < 80:
                    c.showPage()
                    add_border()
                    y_position = height - 80
        else:
            y_position = add_text("-No AI suggestions available.", y_position, size=12, indent=15)

    # Save the PDF
    c.save()

    buffer.seek(0)
    pdf_content = buffer.getvalue()
    try:
        with gzip.open(compressed_file_name, "wb") as f:
            f.write(pdf_content)

        # --- Send Email with Report ---
        send_email_with_attachment(
            to_email="polusintegration.test@gmail.com",
            subject="WCAG Compliance Report",
            body="Please find the attached WCAG compliance report.",
            file_path=compressed_file_name,
            sender_email="myinclusionpolus@gmail.com",
            sender_password="ulqjcyexbjpizoma"
        )

        print(f"Report saved and emailed: {compressed_file_name}")
        full_report_path = os.path.join(resolved_path, f"{file_name}.gz")
        notify_server_of_report(base_url, full_report_path, status="success", user_id=user_id)
        
        return compressed_file_name 
    
    except Exception as e:
        notify_server_of_report(base_url, compressed_file_name, status="failure")
        return None
     
def notify_server_of_report(base_url, file_path, status, user_id, endpoint_url="http://10.199.100.56:44380/api/WebsiteScanner/updateScanDetails"):
    """
    Notifies an external server with the report metadata including status and user_id.
    """
    try:
        print(f" Notifying report for User ID: {user_id}") 
        payload = {
            "url": base_url,
            "ResultPath": os.path.basename(file_path) if file_path else None,
            "full_path": os.path.abspath(file_path) if file_path else None,
            "status": status,
            "id": user_id
        }

        response = requests.post(endpoint_url, json=payload, timeout=60)

        if response.status_code == 200:
            print(" Successfully notified the external server.")
            return True
        else:
            print(f" Server notification failed: {response.status_code} - {response.text}")
            return False

    except Exception as e:
        print(f" Exception while notifying server: {e}")
        return False



    
def check_html_lang(page_url):
    """Checks if the HTML <lang> attribute is valid. Returns a list of violations if any."""
    violations = []
    try:
        html_response = requests.get(page_url, timeout=10)
        html_soup = BeautifulSoup(html_response.text, 'html.parser')
        html_tag = html_soup.find('html')
        lang_value = html_tag.get('lang', '').strip().lower() if html_tag else ''

        if not lang_value or '-' not in lang_value:
            violations.append({
                "description": "Missing or incomplete 'lang' attribute. Use a valid format like 'en-US'.",
                "impact": "serious",
                "tags": ["lang", "wcag311", "wcag2aa"]
            })
    except Exception as lang_err:
        print(f"[Lang Check Failed - {page_url}] {lang_err}")
    
    return violations


def send_email_with_attachment(to_email, subject, body, file_path, sender_email, sender_password): 
    # Email credentials

    SMTP_SERVER = "smtp.gmail.com"
    SMTP_PORT = "587" 

    # Create email message
    msg = EmailMessage()
    msg["From"] = sender_email
    msg["To"] = to_email
    msg["Subject"] = subject
    msg.set_content(body)

    # Attach compressed file
    if os.path.exists(file_path):
        mime_type, _ = mimetypes.guess_type(file_path)
        mime_type = mime_type or "application/octet-stream"
        with open(file_path, "rb") as f:
            msg.add_attachment(f.read(), maintype=mime_type, subtype="gzip", filename=os.path.basename(file_path))
    else:
        print(f"Error: File '{file_path}' not found.")
        return

    # Send email
    try:
       with smtplib.SMTP(SMTP_SERVER, SMTP_PORT) as server:  
        server.starttls() 
        server.login(sender_email, sender_password)
        server.send_message(msg)
        print(f"Email sent successfully to {to_email}")
    except Exception as e:
        print(f"Email sending failed: {e}")


def analyze_entire_website(base_url, redis_key=None,user_id: str = None):
    """Scans first page immediately and then scans the entire site in parallel without ANY logging."""

    options = webdriver.ChromeOptions()
    options.add_argument("--headless=new")
    options.add_argument("--no-sandbox")
    options.add_argument("--disable-gpu")
    options.add_argument("--disable-dev-shm-usage")
    options.add_argument("--disable-extensions")
    options.add_argument("--disable-software-rasterizer")
    options.add_argument("--disable-3d-apis")
    options.add_argument("--disable-accelerated-2d-canvas")
    options.add_argument("--use-gl=swiftshader")
    options.add_argument("--disable-setuid-sandbox")
    options.add_argument("--disable-features=VizDisplayCompositor")
    options.add_argument("--blink-settings=imagesEnabled=false")
    options.add_argument("--log-level=3")
    options.add_argument("--silent")
    options.add_argument("--disable-logging")
    options.add_experimental_option("excludeSwitches", ["enable-automation", "enable-logging"])
    options.add_experimental_option("useAutomationExtension", False)
    caps = DesiredCapabilities.CHROME.copy()
    caps["pageLoadStrategy"] = "eager"
    options.set_capability("goog:loggingPrefs", {"performance": "OFF"})
    options.set_capability("pageLoadStrategy", "eager")
    options.page_load_strategy = "eager"

    service = Service(ChromeDriverManager().install(), log_path=os.devnull)

    with open(os.devnull, 'w') as devnull:
        driver = webdriver.Chrome(service=service, options=options)

        print(f" Crawling website: {base_url}")
        pages = get_all_links(base_url, driver)
        print(f"Found {len(pages)} pages.")
        driver.quit()

    full_site_report = {}
    total_pages = len(pages)
    pages_scanned = 0
    scan_start_time = time.time()

    if redis_key:
        redis_client.set(redis_key, json.dumps({
            "status": "in_progress",
            "progress": 0,
            "started_at": datetime.datetime.utcnow().isoformat(),
            "estimated_time_left": None
        }))

    if total_pages == 1:
        report = analyze_page_with_ai(pages[0])
        full_site_report[pages[0]] = report

        if redis_key:
            existing_data = json.loads(redis_client.get(redis_key) or "{}")
            existing_data.update({
                "status": "in_progress",
                "progress": 50,
                "estimated_time_left": 1,
            })
            redis_client.set(redis_key, json.dumps(existing_data))
    else:
        with concurrent.futures.ThreadPoolExecutor(max_workers=5) as executor:
            futures = {executor.submit(analyze_page_with_ai, page): page for page in pages}
            for future in concurrent.futures.as_completed(futures):
                page_url = futures[future]
                try:
                    full_site_report[page_url] = future.result()
                    pages_scanned += 1

                    if redis_key:
                        elapsed = time.time() - scan_start_time
                        avg_time_per_page = elapsed / pages_scanned
                        estimated_time_left = int(avg_time_per_page * (total_pages - pages_scanned))

                        existing_data = json.loads(redis_client.get(redis_key) or "{}")
                        existing_data.update({
                            "status": "in_progress",
                            "progress": int((pages_scanned / total_pages) * 100),
                            "estimated_time_left": estimated_time_left,
                        })
                        redis_client.set(redis_key, json.dumps(existing_data))

                except Exception as e:
                    print(f"Error scanning page {page_url}: {e}")
                    full_site_report[page_url] = {"error": str(e)}
    report_path = generate_pdf_report(base_url, full_site_report, PDF_REPORT, sender_email, sender_password, user_id=user_id)

    if report_path:
        notify_server_of_report(base_url, report_path, status="success", user_id=user_id)
    else:
        notify_server_of_report(base_url, None, status="failure", user_id=user_id)
        
    if redis_key:
        existing_data = json.loads(redis_client.get(redis_key) or "{}")
        existing_data.update({
            "status": "completed",
            "progress": 100,
            "estimated_time_left": 0
        })
        redis_client.set(redis_key, json.dumps(existing_data))

    print("Full site scan is done!")


def first_page_scan(base_url):
    """Scans only the exact base URL, ignoring subpages."""
    options = webdriver.ChromeOptions()
    options.add_argument("--headless")
    options.add_argument("--disable-gpu")  
    options.add_argument("--no-sandbox")  
    options.add_argument("--disable-extensions")  
    options.add_argument("--disable-dev-shm-usage")  
    options.add_argument("--blink-settings=imagesEnabled=false")
    caps = DesiredCapabilities.CHROME
    caps["pageLoadStrategy"] = "eager"
    service = Service(ChromeDriverManager().install())
    options.set_capability("goog:loggingPrefs", {"performance": "ALL"})
    options.set_capability("pageLoadStrategy", "eager")
    options.page_load_strategy = "eager"  

    driver = webdriver.Chrome(service=service, options=options)


    print(f" Crawling website: {base_url}")
    
    parsed_url = urlparse(base_url)
    base_domain = f"{parsed_url.scheme}://{parsed_url.netloc}"  
    
  
    if base_url.rstrip('/') != base_domain.rstrip('/'):
        print(f"Skipping analysis: {base_url} is not the base domain ({base_domain})")
        driver.quit()
        return
    
    print(f" Analyzing base domain: {base_url}")
    report = {base_url: analyze_page(base_url)}
 
    json_data = generate_json_report(base_url, report)
    print(f"First page scan completed!")

    driver.quit()
    return json_data  

def first_page_scan_with_ai(base_url):
    """Scans only the exact base URL, ignoring subpages."""
    options = webdriver.ChromeOptions()
    options.add_argument("--headless")
    options.add_argument("--disable-gpu")  
    options.add_argument("--no-sandbox")  
    options.add_argument("--disable-extensions")  
    options.add_argument("--disable-dev-shm-usage")  
    options.add_argument("--blink-settings=imagesEnabled=false")
    caps = DesiredCapabilities.CHROME
    caps["pageLoadStrategy"] = "eager"
    service = Service(ChromeDriverManager().install())
    options.set_capability("goog:loggingPrefs", {"performance": "ALL"})
    options.set_capability("pageLoadStrategy", "eager")
    options.page_load_strategy = "eager"  

    driver = webdriver.Chrome(service=service, options=options)


    print(f" Crawling website: {base_url}")
    
    parsed_url = urlparse(base_url)
    base_domain = f"{parsed_url.scheme}://{parsed_url.netloc}"  
    
    # Exact base domain
    if base_url.rstrip('/') != base_domain.rstrip('/'):
        print(f" Skipping analysis: {base_url} is not the base domain ({base_domain})")
        driver.quit()
        return
    
    print(f" Analyzing base domain: {base_url}")
    report = {base_url: analyze_page_with_ai(base_url)}
 
    json_data = generate_json_report(base_url, report)
    print(f"First page scan completed!")

    driver.quit()
    return json_data  

def generate_json_report(base_url, report):
    """Extracts only required details, grouping by issue severity, and saves structured JSON locally."""
    try:
        filename = "wcag_report_first_page.json"
        violations = report.get(base_url, {}).get("axe", {}).get("violations", [])
        wcag_score = report.get(base_url, {}).get("score", 0)

        compliance_status = "Compliant" if wcag_score >= 95 else "Not Compliant"
        classified_issues = {
            "Critical Issues": [],
            "Serious Issues": [],
            "Moderate Issues": [],
            "Minor Issues": []
        }

        disability_mapping = {
        # Motor Impairments
        "cat.keyboard": "Motor Impairment",
        "cat.keyboard-trap": "Motor Impairment",
        "cat.focus": "Motor Impairment",
        "cat.tabbing": "Motor Impairment",
        "cat.pointer": "Motor Impairment",
        "cat.drag-drop": "Motor Impairment",
        "cat.pointer-gestures": "Motor Disabilities",  
        "cat.pointer-cancellation": "Motor Disabilities", 
        "cat.motion-actuation": "Motor Disabilities",
        "cat.dragging-movements": "Motor Disabilities",  
        "cat.target-size-minimum": "Motor Disabilities",
        "cat.color-contrast": "Visual Disability",
        "cat.alternative-text": "Visual Disability",
        "cat.form-labels": "Visual Disability",

        # Sensory & Visual Impairments
        "cat.sensory-and-visual": "Visual Impairment",
        "cat.text-spacing": "Visual Impairment",
        "cat.layout-table": "Visual Impairment",
        "cat.table": "Visual Impairment",
        "cat.images": "Visual Impairment",
        "cat.zoom": "Visual Impairment",
        "cat.font-resize": "Visual Impairment",
        "cat.responsive-design": "Visual Impairment", 
        "cat.viewing-modes": "Visual Impairment",  
        "cat.contrast-ratio": "Visual Impairment",
        "cat.layout-table" : "Visual Impairment",
        "cat.focus-appearance": "Vision Impairments", 
        "cat.focus-not-obscured-minimum": "Vision Impairments",
        "cat.focus-not-obscured-enhanced": "Vision Impairments",
        "cat.focus-appearance-enhanced": "Vision Impairments",
        "cat.focus-appearance": "Vision Impairments",
        "cat.color-contrast": "Visual Disability",
        "cat.alternative-text": "Visual Disability",
        "cat.form-labels": "Visual Disability",

        # Color Blindness
        "cat.color": "Color Blindness",
        "cat.contrast": "Color Blindness",
        "cat.text-color": "Color Blindness",
        "cat.color-dependent": "Color Blindness",
        "cat.color-contrast": "Color Blindness", 
        "cat.icon-color": "Color Blindness",  
        "cat.color-contrast": "Color Blindness",
        "cat.contrast": "Color Blindness",
        "cat.contrast-ratio": "Color Blindness",
        

        # Screen Reader Users (Blind or Visually Impaired)
        "cat.aria": "Screen Reader Users",
        "cat.name-role-value": "Screen Reader Users",
        "cat.language": "Screen Reader Users",
        "cat.landmarks": "Screen Reader Users",
        "cat.headings": "Screen Reader Users",
        "cat.forms": "Screen Reader Users",
        "cat.label": "Screen Reader Users",
        "cat.labels": "Screen Reader Users",
        "cat.focus-visible": "Screen Reader Users",
        "cat.hidden-content": "Screen Reader Users",
        "cat.skip-to-content": "Screen Reader Users", 
        "cat.alt-text": "Screen Reader Users", 
        "cat.heading-structure": "Screen Reader Users", 
        "cat.aria": "Screen Reader Users", 
        "cat.alt-text": "Screen Reader Users",
        "cat.label": "Screen Reader Users",
        "cat.link-text": "Screen Reader Users",
        "cat.headings": "Screen Reader Users", 
        "cat.alt-text": "Screen Reader Users",  
        "cat.labels": "Screen Reader Users", 
        "cat.link-text": "Screen Reader Users",

        # Cognitive Disabilities
        "cat.text-alternatives": "Cognitive Disabilities",
        "cat.audio-description": "Cognitive Disabilities",
        "cat.media": "Cognitive Disabilities",
        "cat.autocomplete": "Cognitive Disabilities",
        "cat.autoplay": "Cognitive Disabilities",
        "cat.timeout": "Cognitive Disabilities",
        "cat.animations": "Cognitive Disabilities",
        "cat.readability": "Cognitive Disabilities",
        "cat.content-structure": "Cognitive Disabilities",
        "cat.navigation": "Cognitive Disabilities",
        "cat.complex-language": "Cognitive Disabilities",
        "cat.instructions": "Cognitive Disabilities",
        "cat.cognitive-load": "Cognitive Disabilities",
        "cat.error-identification": "Cognitive Disabilities",
        "cat.error-suggestions": "Cognitive Disabilities", 
        "cat.concrete-language": "Cognitive Disabilities", 
        "cat.accessible-authentication": "Cognitive Disabilities",
        "cat.status-messages": "Cognitive Disabilities",
        "cat.accessible-authentication-minimum": "Cognitive Disabilities",
        "cat.accessible-authentication-enhanced": "Cognitive Disabilities",
        "cat.readability": "Cognitive Disability",
        "cat.error-identification": "Cognitive Disability",
        "cat.input-assistance": "Cognitive Disability",


        # Blindness 
        "cat.screenreader": "Blindness",
        "cat.braille": "Blindness",
        "cat.audioDescriptions": "Blindness",
        "cat.textAlternatives": "Blindness",
        "cat.colorContrast": "Blindness",
        "cat.orientation": "Blindness",
        "cat.focusOrder": "Blindness",
        "cat.speechRecognition": "Blindness",
        "cat.uniqueIdAttributes": "Blindness",

        # Low Vision
        "cat.magnification": "Low Vision",
        "cat.highContrast": "Low Vision",
        "cat.resizableText": "Low Vision",
        "cat.colorContrast": "Low Vision",
        "cat.alternativeText": "Low Vision",
        "cat.focusVisible": "Low Vision",
        "cat.screenCustomization": "Low Vision",
        "cat.readingMode": "Low Vision",

        # Auditory Disabilities,

        "cat.captions-live": "Auditory Disabilities", 
        "cat.captions-pre-recorded": "Auditory Disabilities",  
        "cat.audio-description": "Auditory Disabilities",  
        "cat.media-alternative": "Auditory Disabilities",  
        "cat.sign-language": "Auditory Disabilities", 
        "cat.volume-control": "Auditory Disabilities", 
        "cat.no-background-audio": "Auditory Disabilities",  
        "cat.speech-alternative": "Auditory Disabilities",  
        "cat.transcripts": "Auditory Disabilities",  

        # Deafness

        "cat.captions": "Deafness",
        "cat.signLanguage": "Deafness",
        "cat.speechToText": "Deafness",
        "cat.notificationVisuals": "Deafness",
        "cat.soundAlternatives": "Deafness",
        "cat.audioDescriptions": "Deafness",




        # Hearing Impairment (Deaf & Hard of Hearing)
        "cat.audio-only": "Hearing Impairment",
        "cat.video-only": "Hearing Impairment",
        "cat.captions": "Hearing Impairment",
        "cat.transcripts": "Hearing Impairment",
        "cat.sign-language": "Hearing Impairment",
        "cat.audio-description": "Hearing Impairment",
        "cat.sound-indicators": "Hearing Impairment",

        # Seizure & Neurological Disorders
        "cat.flashing": "Seizure Risk",
        "cat.animations": "Seizure Risk",
        "cat.motion": "Seizure Risk",
        "cat.auto-motion": "Seizure Risk",
        "cat.parallax": "Seizure Risk",
        "cat.brightness": "Seizure Risk",
        "cat.flash": "Seizure Risk",  
        "cat.moving-content": "Seizure Risk",  
        "cat.stop-animations": "Seizure Risk",
        "cat.strobe": "Seizure Risk",  
        "cat.rapid-movement": "Seizure Risk",  
        "cat.blinking-content": "Seizure Risk",
        "cat.color-transitions": "Seizure Risk",
        "cat.high-frequency-flicker": "Seizure Risk",
        "cat.video-effects": "Seizure Risk",
        "cat.intense-light": "Seizure Risk",
        "cat.full-screen-flash": "Seizure Risk",
        "cat.pulsing-content": "Seizure Risk",

        # Situational Disabilities
        "cat.low-light": "Situational Disabilities",
        "cat.glare": "Situational Disabilities",
        "cat.touchscreen-issues": "Situational Disabilities",
        "cat.one-hand-use": "Situational Disabilities",
        "cat.background-noise": "Situational Disabilities",
        "cat.voice-control": "Situational Disabilities",
        "cat.small-screen": "Situational Disabilities",
        "cat.motion-environment": "Situational Disabilities",

        # Assistive Technology Users

        "cat.screen-readers": "Assistive Technology Users",
        "cat.braille-displays": "Assistive Technology Users",
        "cat.eye-tracking": "Assistive Technology Users",
        "cat.sip-and-puff": "Assistive Technology Users",
        "cat.voice-recognition": "Assistive Technology Users",
        "cat.keyboard-only": "Assistive Technology Users",
        "cat.switch-devices": "Assistive Technology Users",
        "cat.text-to-speech": "Assistive Technology Users",
        "cat.magnifiers": "Assistive Technology Users",
        "cat.aria-unique-id": "Assistive Technology Users",
        "cat.uniqueIdAttributes": "Assistive Technology Users",


         # General Categories
        "cat.accessible-form": "General Accessibility",
        "cat.error-identification": "General Accessibility",  
        "cat.error-suggestions": "General Accessibility",  
        "cat.language": "General Accessibility",  
        "cat.alt-text": "General Accessibility",
        "cat.text-format": "General Accessibility",  
        "cat.readable-fonts": "General Accessibility", 
        "cat.interactive-elements": "General Accessibility", 
        "cat.contrast-ratio": "General Accessibility",  
        "cat.tab-order": "General Accessibility", 
        "cat.accessible-navigation": "General Accessibility", 

        #Elderly Users
        "cat.large-text": "Elderly Users",
        "cat.slow-interactions": "Elderly Users",
        "cat.text-spacing": "Elderly Users",
        "cat.high-contrast": "Elderly Users",
        "cat.simple-navigation": "Elderly Users",
        "cat.focus-visible": "Elderly Users",
        "cat.touch-targets": "Elderly Users",
        "cat.mouse-friendly": "Elderly Users",
        "cat.keyboard-focus": "Elderly Users",
        "cat.tooltip-support": "Elderly Users",
        "cat.clear-feedback": "Elderly Users",
        "cat.error-identification": "Elderly Users",
        "cat.error-suggestions": "Elderly Users",
        "cat.large-text": "Elderly Users",
        "cat.slow-interactions": "Elderly Users",
        "cat.text-spacing": "Elderly Users",
        
        # Missing Categories Mapped

        "cat.error-prevention": "Cognitive Disabilities",
        "cat.device-sensors": "Motor Impairment",
        "cat.customization": "Cognitive Disabilities",
        "cat.multimedia": "Auditory Disabilities",
        "cat.keyboard-navigation": "Motor Impairment",
        "cat.dynamic-content": "Cognitive Disabilities",
        "cat.authentication": "Cognitive Disabilities",
        "cat.auto-updates": "Cognitive Disabilities",
        "cat.page-refresh": "Cognitive Disabilities",
        "cat.error-recovery": "Cognitive Disabilities",
        "cat.form-error-handling": "Cognitive Disabilities",
        "cat.tooltip": "Low Literacy / Non-Native Speakers",
        "cat.auto-correct": "Cognitive Disabilities",
        "cat.link-purpose": "Screen Reader Users",
        "cat.touch-target-size": "Motor Impairment",
        "cat.reflow": "Low Vision",
        "cat.touch-gestures": "Motor Impairment",
        "cat.loading-indicators": "Cognitive Disabilities",
        "cat.progress-indicators": "Cognitive Disabilities",
        "cat.text-overflow": "Low Vision",
        "cat.line-height": "Low Vision",
        "cat.sufficient-contrast": "Color Blindness",
        "cat.text-transform": "Cognitive Disabilities",
        "cat.page-titles": "Screen Reader Users",
        "cat.data-tables": "Screen Reader Users",
        "cat.fallback-content": "Auditory Disabilities",
        "cat.live-region-updates": "Screen Reader Users",
        "cat.button-labels": "Screen Reader Users",
        "cat.layout-consistency": "Cognitive Disabilities",
        "cat.redundant-links": "Cognitive Disabilities",
        "cat.keyboard-focus": "Motor Impairment",
        "cat.error-highlighting": "Cognitive Disabilities",
        "cat.tooltip-visibility": "Low Literacy / Non-Native Speakers",



        #Low Literacy
        "cat.simple-language": "Low Literacy / Non-Native Speakers",
        "cat.readability": "Low Literacy / Non-Native Speakers",
        "cat.tooltips": "Low Literacy / Non-Native Speakers",
        "cat.definitions": "Low Literacy / Non-Native Speakers",
        "cat.audio-support": "Low Literacy / Non-Native Speakers",
        "cat.content-structure": "Low Literacy / Non-Native Speakers",
        "cat.simplified-navigation": "Low Literacy / Non-Native Speakers",
        "cat.translations": "Low Literacy / Non-Native Speakers",
        "cat.iconography": "Low Literacy / Non-Native Speakers",
        "cat.text-to-speech": "Low Literacy / Non-Native Speakers",
        "cat.iconography": "Low Literacy / Non-Native Speakers",
        "cat.text-to-speech": "Low Literacy / Non-Native Speakers",
        "cat.simple-language": "Low Literacy / Non-Native Speakers",

        # Temporary Disabilities
        "cat.touch-friendly": "Temporary Disabilities",
        "cat.simplified-navigation": "Temporary Disabilities",
        "cat.keyboard-alternatives": "Temporary Disabilities",
        "cat.voice-control": "Temporary Disabilities",
        "cat.motion-reduction": "Temporary Disabilities",
        "cat.one-handed-use": "Temporary Disabilities",

        # Low Vision
        "cat.low-vision": "Low Vision",
        "cat.magnification": "Low Vision",
        "cat.zoom": "Low Vision",
        "cat.text-resize": "Low Vision",
        "cat.high-contrast": "Low Vision",
        "cat.enlarged-text": "Low Vision",
        "cat.color-enhancement": "Low Vision",
        "cat.alternative-text": "Low Vision",
        "cat.flexible-layouts": "Low Vision",
        "cat.responsive-text": "Low Vision",
        "cat.reduced-glare": "Low Vision",
        "cat.customizable-colors": "Low Vision",
        "cat.scalable-content": "Low Vision",

        # Best Practice

        "cat.semantics": "Best Practice",
        "cat.consistent-navigation": "Best Practice",
        "cat.responsive-design": "Best Practice",
        "cat.progressive-enhancement": "Best Practice",
        "cat.inclusive-design": "Best Practice"

     }



        # Define WCAG level mappings
        wcag_level_mapping = {
        # Level A
        "wcag111": "Level A",  # Non-text Content
        "wcag121": "Level A",  # Audio-only and Video-only (Prerecorded)
        "wcag122": "Level A",  # Captions (Prerecorded)
        "wcag123": "Level A",  # Audio Description or Media Alternative (Prerecorded)
        "wcag131": "Level A",  # Info and Relationships
        "wcag132": "Level A",  # Meaningful Sequence
        "wcag133": "Level A",  # Sensory Characteristics
        "wcag141": "Level A",  # Use of Color
        "wcag142": "Level A",  # Audio Control
        "wcag211": "Level A",  # Keyboard
        "wcag212": "Level A",  # No Keyboard Trap
        "wcag213": "Level A",  # Character Key Shortcuts
        "wcag221": "Level A",  # Timing Adjustable
        "wcag222": "Level A",  # Pause, Stop, Hide
        "wcag223": "Level A",  # Three Flashes or Below Threshold
        "wcag224": "Level A",  # Bypass Blocks
        "wcag225": "Level A",  # Page Titled
        "wcag226": "Level A",  # Focus Order
        "wcag227": "Level A",  # Link Purpose (In Context)
        "wcag228": "Level A",  # Multiple Ways
        "wcag229": "Level A",  # Headings and Labels
        "wcag231": "Level A",  # Language of Page
        "wcag241": "Level A",  # Parsing
        "wcag251": "Level A",  # Pointer Gestures
        "wcag252": "Level A",  # Pointer Cancellation
        "wcag253": "Level A",  # Motion Actuation
        "wcag326": "Level A",  # Consistent Help
        "wcag337": "Level A",  # Redundant Entry
        "wcag412": "Level A",  # Name, Role, Value
        "wcag111": "Level A",  # Non-text Content
        "wcag332": "Level A",  # Labels or Instructions
        "wcag244": "Level A",  # Link Purpose (In Context)
        "wcag2a" : "Level A",


        # Level AA
        "wcag143": "Level AA",  # Contrast (Minimum)
        "wcag243": "Level AA",  # Focus Visible
        "wcag244": "Level AA",  # Location
        "wcag245": "Level AA",  # Target Size (Minimum)
        "wcag246": "Level AA",  # Concurrent Input Mechanisms
        "wcag251": "Level AA",  # Pointer Gestures (Enhanced)
        "wcag252": "Level AA",  # Pointer Cancellation (Enhanced)
        "wcag253": "Level AA",  # Motion Actuation (Enhanced)
        "wcag261": "Level AA",  # Accessible Authentication (Minimum)
        "wcag271": "Level AA",  # Focus Appearance (Minimum)
        "wcag281": "Level AA",  # Status Messages
        "wcag311": "Level AA",  # Sign Language (Prerecorded)
        "wcag312": "Level AA",  # Extended Audio Description (Prerecorded)
        "wcag313": "Level AA",  # Audio Description (Prerecorded)
        "wcag2411": "Level AA",  # Focus Not Obscured (Minimum)
        "wcag257": "Level AA",  # Dragging Movements
        "wcag258": "Level AA",  # Target Size (Minimum)
        "wcag338": "Level AA",  # Accessible Authentication (Minimum)
        "wcag2311": "Level AA",
        "wcag2aa" : "Level AA",

        # Level AAA
        "wcag242": "Level AAA",  # Label in Name
        "wcag322": "Level AAA",  # Timing Adjustable (No Time Limits)
        "wcag323": "Level AAA",  # No Interruptions
        "wcag324": "Level AAA",  # Redundant Entry
        "wcag325": "Level AAA",  # Consistent Help
        "wcag326": "Level AAA",  # Error Prevention (All)
        "wcag331": "Level AAA",  # Identify Purpose
        "wcag332": "Level AAA",  # Consistent Help
        "wcag333": "Level AAA",  # Predictable Behavior
        "wcag334": "Level AAA",  # Error Prevention (All)
        "wcag341": "Level AAA",  # Identify Common Purpose
        "wcag511": "Level AAA",  # Timing Adjustable (Strict)
        "wcag521": "Level AAA",  # Re-authentication
        "wcag522": "Level AAA",  # Accessible Authentication (Enhanced)
        "wcag2412": "Level AAA",  # Focus Not Obscured (Enhanced)
        "wcag2413": "Level AAA",  # Focus Appearance (Enhanced)
        "wcag339": "Level AAA",  # Accessible Authentication (Enhanced)
    }

        for issue in violations:
            impact = issue.get("impact", "").lower()
            description = issue.get("description", "No description available")
            total_failing_elements = len(issue.get("nodes", []))

            wcag_criteria = [tag for tag in issue.get("tags", []) if "wcag" in tag]
            wcag_levels = list({wcag_level_mapping.get(tag, "Not Applicable") for tag in wcag_criteria})
            disabilities_affected = [disability_mapping.get(tag, tag) for tag in issue.get("tags", []) if tag in disability_mapping]

            if "Not Applicable" in wcag_levels:
                print(f"Missing WCAG Level for issue: {description}")

            issue_data = {
                "Description": description,
                "Total Failing Elements": total_failing_elements,
                "Disability Affected": ", ".join(disabilities_affected) if disabilities_affected else "General Accessibility",
                "WCAG Success Criteria": ", ".join(wcag_criteria) if wcag_criteria else "No Specific WCAG Rule",
                "WCAG Level": ", ".join(wcag_levels) if wcag_levels else "Not Applicable"
            }

            if impact == "critical":
                classified_issues["Critical Issues"].append(issue_data)
            elif impact == "serious":
                classified_issues["Serious Issues"].append(issue_data)
            elif impact == "moderate":
                classified_issues["Moderate Issues"].append(issue_data)
            elif impact == "minor":
                classified_issues["Minor Issues"].append(issue_data)
        try:
            html_response = requests.get(base_url, timeout=10)
            html_soup = BeautifulSoup(html_response.text, 'html.parser')
            html_tag = html_soup.find('html')

            if html_tag:
                lang_value = html_tag.get('lang', '').strip().lower()

                if not lang_value or '-' not in lang_value:
                    classified_issues["Serious Issues"].append({
                        "Description": "The HTML page should declare a valid and specific language like 'en-US' or 'fr-FR', not just 'en' or leave it empty.",
                        "Total Failing Elements": 1,
                        "Disability Affected": "Screen Reader Users, Cognitive Disabilities",
                        "WCAG Success Criteria": "wcag2aa, wcag311",
                        "WCAG Level": "Level A"
                    })
                    wcag_score = max(wcag_score - 5, 0) 
        except Exception as lang_err:
            print(f"Lang check failed: {lang_err}")

        extracted_data = {
            "success": True,
            "url": base_url,
            "WCAG Score": wcag_score,
            "Compliance Status": "Compliant" if wcag_score >= 95 else "Not Compliant",
            "AI Suggestions": report.get(base_url, {}).get("suggestions", "No suggestions available"),
            "Issues": classified_issues
        }

        return extracted_data

    except Exception as e:
        return {
            "success": False,
            "message": str(e)
        }
class ScanRequest(BaseModel):
    url: str
    id: int

def get_base_url(url):
    """Extracts the root URL (scheme + domain) from a full URL."""
    parsed_url = urlparse(url)
    return f"{parsed_url.scheme}://{parsed_url.netloc}/"   

async def run_in_executor(func, *args):
    """Run a blocking function in a separate thread to avoid blocking the main loop."""
    loop = asyncio.get_running_loop()
    return await loop.run_in_executor(executor, func, *args)

@app.post("/scan")
async def scan_website(request: ScanRequest):
    """Receives a URL, ensures it has HTTPS, extracts the base domain, and starts scanning."""
    try:
        if not request.url.startswith(("http://", "https://")):
            request.url = "https://" + request.url  

        root_url = get_base_url(request.url)
        print(f" Crawling website: {request.url}")

        scan_task = asyncio.create_task(run_in_executor(first_page_scan, root_url))
        scan_results = await scan_task  
        if scan_results is None:
            raise HTTPException(status_code=400, detail="Invalid URL or no scan data available.")

        redis_key = generate_redis_key(root_url)
        redis_client.setex(redis_key, 180, json.dumps(scan_results)) 
        redis_client.setex(redis_key + "_complete", 180, "true") 

        return scan_results  

    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))



@app.post("/scanwithai")
async def scan_websiteai(request: ScanRequest):
    """Receives a URL, retrieves cached scan results, ensures scan is complete, and sends them to AI."""
    try:
        if not request.url.startswith(("http://", "https://")):
            request.url = "https://" + request.url  

        root_url = get_base_url(request.url)
        print(f" Checking scan results for: {request.url}")
        print(f" Adjusting AI analysis to base domain: {root_url}")

        redis_key = generate_redis_key(root_url)

        for _ in range(12):  # Retry times
            cached_data = redis_client.get(redis_key)
            scan_complete = redis_client.get(redis_key + "_complete")

            if cached_data and scan_complete == b"true":
                print(f" Scan complete! Proceeding with AI analysis: {root_url}")
                raw_scan_results = json.loads(cached_data)
                break
            
            await asyncio.sleep(3) 

        if not cached_data:
            raise HTTPException(status_code=400, detail="Scan data unavailable after timeout.")
        results_with_ai = analyze_page_with_air(root_url)
        redis_client.delete(redis_key)
        redis_client.delete(redis_key + "_complete")  
        print(f" Cache cleared for {root_url}")

        return results_with_ai 

    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

def generate_redis_key(url):
    """Generate a hash-based Redis key to avoid storing URLs directly."""
    return f"{REDIS_SCAN_FLAG_PREFIX}{hashlib.md5(url.encode()).hexdigest()}"
    
@app.post("/scanfullpage")
async def scan_websitefull(request: ScanRequest):
    """Starts scan and immediately responds with 200 OK."""
    try:
        print("Received Request:", request.dict())

        if not request.url.startswith(("http://", "https://")):
            request.url = "https://" + request.url  

        task = background_scan.apply_async(args=[request.url, request.id])

        return {"success": True, "message": "Scan started", "task_id": task.id, "url": request.url}

    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@app.post("/scan/progress")
async def get_scan_progress(request: ScanRequest):
    try:
        url = request.url.strip()
        if not url.startswith(("http://", "https://")):
            url = "https://" + url

        redis_key = generate_redis_key(url)
        data = redis_client.get(redis_key)

        if data:
            try:
                data_json = json.loads(data)
                status = data_json.get("status", "unknown")
                progress = data_json.get("progress", 0)
                started_at = data_json.get("started_at", None)
                estimated_time_left = data_json.get("estimated_time_left", None)

                if started_at:
                    try:
                        started_at = datetime.datetime.fromisoformat(started_at).strftime("%Y-%m-%d %H:%M:%S")
                    except:
                        pass  

                return JSONResponse(content={
                    "success": True,
                    "url": url,
                    "hash": redis_key,
                    "status": status,
                    "progress": progress,
                    "started_at": started_at,
                    "estimated_time_left": estimated_time_left,
                    "message": "Scan metadata retrieved."
                })

            except json.JSONDecodeError:
                return JSONResponse(status_code=500, content={
                    "success": False,
                    "message": "Corrupted scan data in Redis.",
                    "hash": redis_key
                })

        return JSONResponse(status_code=404, content={
            "success": False,
            "url": url,
            "hash": redis_key,
            "message": "No scan found for this URL."
        })

    except Exception as e:
        return JSONResponse(status_code=500, content={
            "success": False,
            "message": f"Error: {str(e)}"
        })

def retry_failed_scans():
    """Restarts failed scans in parallel when the server is back online."""
    while True:
        failed_scans = redis_client.hgetall("failed_scans")
        if failed_scans:
            print(f"Retrying {len(failed_scans)} failed scans...")
        
        with concurrent.futures.ThreadPoolExecutor(max_workers=5) as executor:
            for url in failed_scans.keys():
                executor.submit(background_scan.apply_async, args=[url])  # 
                redis_client.hdel("failed_scans", url)  

        time.sleep(60)


@celery_app.task(bind=True, autoretry_for=(Exception,), retry_kwargs={"max_retries": 3, "countdown": 10})
def background_scan(self, url: str, user_id: str):
    redis_key = generate_redis_key(url)

    try:
        started_at = datetime.datetime.utcnow().isoformat()

        redis_client.set(redis_key, json.dumps({
            "status": "in_progress",
            "progress": 0,
            "started_at": started_at,
            "estimated_time_left": None,
            "user_id": user_id
        }))

        print(f" Starting scan for: {url}")
        analyze_entire_website(url, redis_key, user_id) 
        existing_data = json.loads(redis_client.get(redis_key))
        existing_data.update({
            "status": "completed",
            "progress": 100,
            "estimated_time_left": 0
        })

        redis_client.set(redis_key, json.dumps(existing_data))

    except Exception as e:
        print(f" Scan failed for {url}: {e}")
        redis_client.hset("failed_scans", url, str(e))

        # Load existing to retain started_at
        existing_data = redis_client.get(redis_key)
        existing_data = json.loads(existing_data) if existing_data else {}

        existing_data.update({
            "status": "failed",
            "progress": 0,
            "estimated_time_left": None,
            "started_at": existing_data.get("started_at"),
            "user_id": user_id
        })

        redis_client.set(redis_key, json.dumps(existing_data))
        raise self.retry(exc=e)

        
retry_thread = threading.Thread(target=retry_failed_scans, daemon=True)
retry_thread.start()       
REPORT_FILE = "wcag_report_first_page.json"
JSON_FILE_PATH = "wcag_report_first_page.json"  
@app.get("/get-wcag-report")
async def get_wcag_report():
    """Returns the WCAG JSON report if available."""
    
    # Check if the JSON file exists
    if not os.path.exists(JSON_FILE_PATH):
        raise HTTPException(status_code=404, detail="No report found. Run a scan first.")

    try:
        with open(JSON_FILE_PATH, "r", encoding="utf-8") as json_file:
            report_data = json.load(json_file)

        return {"success": True, "report": report_data}

    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Error reading JSON: {str(e)}")
    
if __name__ == "__main__":
    uvicorn.run(app, host="0.0.0.0", port=8000)

