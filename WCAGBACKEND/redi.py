import threading
import time
import json
import os
import re
import gzip
import datetime
import subprocess
import traceback
import asyncio
import smtplib
import requests
import mimetypes
from email.message import EmailMessage
import concurrent.futures
from io import BytesIO
from typing import Optional
from selenium import webdriver
from selenium.webdriver.chrome.service import Service
from selenium.webdriver.support.ui import WebDriverWait
from selenium.webdriver.support import expected_conditions as EC
from selenium.webdriver.common.desired_capabilities import DesiredCapabilities
from selenium.webdriver.common.by import By
from axe_selenium_python import Axe
from webdriver_manager.chrome import ChromeDriverManager
from bs4 import BeautifulSoup
from urllib.parse import urljoin, urlparse
from reportlab.lib.pagesizes import letter
from reportlab.pdfgen import canvas
from reportlab.lib.utils import simpleSplit
from reportlab.lib.pagesizes import letter
from reportlab.platypus import SimpleDocTemplate
from reportlab.lib.colors import black
from urllib.parse import urlparse
from multiprocessing import Process, Manager
from fastapi import FastAPI, HTTPException,BackgroundTasks
from pydantic import BaseModel
from fastapi.middleware.cors import CORSMiddleware
import uvicorn
from celery import Celery
from celery.result import AsyncResult
import redis
import hashlib
from concurrent.futures import ThreadPoolExecutor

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
RECEIVEREMAIL = "nivin@polussolutions.com"


# ✅ Redis Configuration
REDIS_HOST = "3.128.232.229"  
REDIS_PORT = 6375  
REDIS_PASSWORD = None  
REDIS_DB = 0  
REDIS_SCAN_FLAG_PREFIX = "scan_result:"

# ✅ Celery Setup
def make_celery():
    celery = Celery(
        "wcag_scanner",
        broker=f"redis://{REDIS_HOST}:{REDIS_PORT}/{REDIS_DB}",
        backend=f"redis://{REDIS_HOST}:{REDIS_PORT}/{REDIS_DB}",
    )
    return celery

celery_app = make_celery()

# ✅ Redis Client
redis_client = redis.Redis(
    host=REDIS_HOST, port=REDIS_PORT, password=REDIS_PASSWORD, db=REDIS_DB, decode_responses=True
)

# ✅ Check Redis Connection
try:
    redis_client.ping()
    print("✅ Connected to Redis!")
except Exception as e:
    print(f"❌ Redis connection failed: {e}")
celery_app = make_celery()
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"], 
    allow_credentials=True,
    allow_methods=["*"], 
    allow_headers=["*"],  
)

def get_all_links(base_url, driver):
    """Crawl the website and collect all internal links, ensuring polussolutions.com is first."""
    visited = set()
    to_visit = {base_url}
    all_pages = []

    while to_visit:
        url = to_visit.pop()
        visited.add(url)
        all_pages.append(url) 

        try:
            driver.get(url)
            WebDriverWait(driver, 5).until(EC.presence_of_element_located((By.TAG_NAME, "body")))
            soup = BeautifulSoup(driver.page_source, "html.parser")

            for link in soup.find_all("a", href=True):
                full_url = urljoin(base_url, link["href"])
                if urlparse(full_url).netloc == urlparse(base_url).netloc and full_url not in visited:
                    to_visit.add(full_url)
        except Exception as e:
            print(f"⚠️ Failed to fetch {url}: {e}")

    all_pages = sorted(all_pages, key=lambda x: (x != base_url, x))
    return all_pages

def analyze_page(url):
    """Runs axe-core and Lighthouse in parallel, then gets Llama AI suggestions."""
    try:
        # Set Chrome options for fast loading
        options = webdriver.ChromeOptions()
        options.add_argument("--headless")
        options.add_argument("--disable-gpu")
        options.add_argument("--no-sandbox")
        options.add_argument("--disable-dev-shm-usage")
        options.add_argument("--blink-settings=imagesEnabled=false")  # Disable images
        options.page_load_strategy = "eager"  # Load faster by skipping heavy resources

        service = Service(ChromeDriverManager().install())
        driver = webdriver.Chrome(service=service, options=options)

        driver.get(url)

        # Run Axe-core in a separate thread
        def run_axe(driver):
            axe = Axe(driver)
            axe.inject()
            return axe.run()

        # Run Lighthouse in parallel using multiprocessing (faster than threads)
        with concurrent.futures.ProcessPoolExecutor() as executor:
            lighthouse_future = executor.submit(run_lighthouse, url)
            axe_results = run_axe(driver)  # Run Axe-core while Lighthouse runs
        
        driver.quit()

        # Classify issues & generate WCAG score
        violations = axe_results.get("violations", [])
        classified_issues, page_score = classify_issues(violations)

        return {
            "axe": axe_results,
            "lighthouse": lighthouse_future.result(),  # Get parallel Lighthouse result
            "score": page_score,
        }

    except Exception as e:
        return {"error": str(e)}
def analyze_page_with_ai(url):
    """Runs axe-core and Lighthouse in parallel, then gets Llama AI suggestions."""
    try:
        driver = get_driver()  # Use a function to get WebDriver instance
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

        # Run Llama suggestions safely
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
    options.add_argument("--headless=new")  # Use new headless mode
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
            print(f"🔄 Using cached scan result for AI analysis: {url}")
            scan_results = json.loads(cached_data)
            print(f"🔍 Cached scan data: {scan_results}")  # Debugging print
        else:
            print(f"🚨 No cached scan found, performing a fresh scan: {url}")
            scan_results = analyze_page(url)

            if not isinstance(scan_results, dict) or "Issues" not in scan_results:
                return {"error": "Invalid scan results format."}

            redis_client.setex(redis_key, 180, json.dumps(scan_results, ensure_ascii=False))

        # 🔹 Extract all issues from different categories
        all_issues = []
        issues_data = scan_results.get("Issues", {})

        for severity, issues in issues_data.items():
            if isinstance(issues, list):  # Ensure it's a list
                for issue in issues:
                    all_issues.append({
                        "severity": severity,
                        "description": issue.get("Description", "No description"),
                        "wcag": issue.get("WCAG Success Criteria", "N/A"),
                        "disability_affected": issue.get("Disability Affected", "Unknown")
                    })

        if not all_issues:
            print("✅ No violations detected, skipping AI analysis.")
            scan_results["AI Suggestions"] = "No accessibility issues detected."
            return scan_results

        # 🔥 Send extracted issues to Llama for AI suggestions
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
                "--throttling-method=off",  # Disable network throttling for faster execution
                "--disable-storage-reset",  # Prevents clearing cache/cookies to speed up scanning
                "--max-wait-for-load=5000"  # Reduces max load wait time to 5s (default is 45s)
            ],
            capture_output=True, text=True, timeout=15  # Set timeout to prevent hanging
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
    score = 100  # Start at 100 and reduce based on violations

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
        for issue in issues[:10]  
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
            return [{"error": f"⚠️ API Error: {response_json}"}]

    except Exception as e:
        return [{"error": f"⚠️ API Request Failed: {str(e)}"}]    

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


def wrap_text(text, max_words_per_line=8):
    """Wrap text to ensure no more than `max_words_per_line` words per row."""
    words = text.split()
    lines = [" ".join(words[i:i + max_words_per_line]) for i in range(0, len(words), max_words_per_line)]
    return lines

def generate_pdf_report(base_url, reports,recipient_email, sender_email, sender_password):
    """Generates a well-formatted and compressed WCAG report with word wrapping and AI suggestions."""

    # Ensure "reports/" directory exists
    reports_dir = "reports"
    os.makedirs(reports_dir, exist_ok=True)

    # Generate file name with today's date
    today = datetime.date.today().strftime("%Y-%m-%d")
    safe_url = re.sub(r'\W+', '_', base_url)  # Replace special characters with "_"
    file_name = f"{safe_url}_{today}.pdf"
    compressed_file_name = os.path.join(reports_dir, f"{file_name}.gz")  
    buffer = BytesIO()  
    c = canvas.Canvas(buffer, pagesize=letter)
    width, height = letter
    margin = 50  
    right_limit = width - margin  

    def add_text(text, y, font="Helvetica", size=10, bold=False, max_width=right_limit - margin):
        """Handles text wrapping and ensures content doesn't overflow."""
        c.setFont("Helvetica-Bold" if bold else font, size)
        wrapped_text = simpleSplit(text, font, size, max_width)
        for line in wrapped_text:
            c.drawString(margin, y, line)
            y -= 15  
        return y  

    def add_border():
        """Draws a border around the content."""
        c.rect(margin - 10, 30, width - 2 * (margin - 10), height - 60)

    # Start first page with overall score
    c.setFont("Helvetica-Bold", 16)
    c.drawString(margin, height - 50, f"WCAG Accessibility Report for {base_url}")
    y_position = height - 80
    add_border()

    # Calculate overall score
    total_score = 0
    page_count = 0

    for page, data in reports.items():
        violations = data.get("axe", {}).get("violations", [])
        _, page_score = classify_issues(violations)
        total_score += page_score
        page_count += 1

    if page_count > 0:
        overall_score = total_score // page_count
    else:
        overall_score = "N/A"

    # Display overall score on the first page
    y_position = add_text("📊 Get Base URL Report", y_position - 30, bold=True, size=14)
    y_position = add_text(f"🏆 Overall Site Score: {overall_score}/100", y_position - 20, bold=True, size=14)

    # Start scanning each page
    first_page_done = False

    for page, data in reports.items():
        # Ensure first page is always base URL (without paths)
        if not first_page_done:
            page = base_url  
            first_page_done = True
        
        # Start a new page for every URL
        c.showPage()
        y_position = height - 80
        add_border()

        c.setFont("Helvetica-Bold", 14)
        y_position = add_text(f"📄 Page: {page}", y_position, bold=True)

        if "error" in data:
            y_position = add_text(f"⚠️ Error: {data['error']}", y_position - 20)
            continue

        violations = data.get("axe", {}).get("violations", [])
        classified_issues, page_score = classify_issues(violations)

        y_position = add_text(f"🔢 WCAG Score: {page_score}/100", y_position - 20, bold=True)

        for severity, issues in classified_issues.items():
            y_position = add_text(f"🔹 {severity.capitalize()} Issues ({len(issues)}):", y_position - 20, bold=True)

            for issue in issues:
                y_position = add_text(f"⚠️ {issue.get('description', 'No description available')}", y_position - 10)

        suggestions = data.get("suggestions", [])

        y_position = add_text("💡 AI Suggestions:", y_position - 20, bold=True)

        if isinstance(suggestions, list) and suggestions:
            for suggestion in suggestions:
                if isinstance(suggestion, dict):  
                    y_position = add_text(f"🔹 Issue: {suggestion.get('issue', 'No description')}", y_position - 10)
                    y_position = add_text(f"   🛑 Impact: {suggestion.get('impact', 'Unknown')}", y_position - 10)
                    y_position = add_text(f"   🛠️ Fix: {suggestion.get('fix', 'No fix provided')}", y_position - 10)
                    y_position = add_text(f"   👤 Affected: {suggestion.get('affected', 'N/A')}", y_position - 15)

                    if y_position < 50:  
                        c.showPage()
                        y_position = height - 80
                        add_border()
                else:
                    y_position = add_text(f"🔹 {suggestion}", y_position - 10)

                if y_position < 50:  
                    c.showPage()
                    y_position = height - 80
                    add_border()
        else:
            y_position = add_text("No AI suggestions available.", y_position - 10)

    c.save()
    
    # Get PDF content from memory
    buffer.seek(0)
    pdf_content = buffer.getvalue()
    
    # Compress the PDF
    with gzip.open(compressed_file_name, "wb") as f:
        f.write(pdf_content)

     # Send the email with the compressed report
    send_email_with_attachment(
        to_email="nivin@polussolutions.com",
        subject="WCAG Compliance Report",
        body="Please find the attached WCAG compliance report.",
        file_path=compressed_file_name,
        sender_email="myinclusionpolus@gmail.com",
        sender_password="ulqjcyexbjpizoma"
    )

    print(f"📄 Report saved: {compressed_file_name}")

    return compressed_file_name  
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
        print(f"⚠️ Error: File '{file_path}' not found.")
        return

    # Send email
    try:
       with smtplib.SMTP(SMTP_SERVER, SMTP_PORT) as server:  # Use TLS (STARTTLS)
        server.starttls()  # Upgrade connection to secure TLS
        server.login(sender_email, sender_password)
        server.send_message(msg)
        print(f"✅ Email sent successfully to {to_email}")
    except Exception as e:
        print(f"❌ Email sending failed: {e}")


def analyze_entire_website(base_url):
    """Scans first page immediately and then scans the entire site in parallel."""
    options = webdriver.ChromeOptions()
    options.add_argument("--headless")
    options.add_argument("--disable-gpu")  
    options.add_argument("--no-sandbox")  
    options.add_argument("--disable-extensions")  
    options.add_argument("--disable-software-rasterizer")
    options.add_argument("--disable-accelerated-2d-canvas")
    options.add_argument("--disable-dev-shm-usage")  
    options.add_argument("--use-gl=swiftshader")
    options.add_argument("--blink-settings=imagesEnabled=false")

    caps = DesiredCapabilities.CHROME  
    caps["pageLoadStrategy"] = "eager"  

    options.set_capability("goog:loggingPrefs", {"performance": "ALL"})
    options.set_capability("pageLoadStrategy", "eager")
    options.page_load_strategy = "eager"

    service = Service(ChromeDriverManager().install())
    driver = webdriver.Chrome(service=service, options=options)

    print(f"🔎 Crawling website: {base_url}")
    pages = get_all_links(base_url, driver)
    print(f"✅ Found {len(pages)} pages.")

    driver.quit()
    full_site_report = {}
    if len(pages) == 1:  # If only one page exists, analyze it
            print(f"📌 Single-page website detected: {base_url}")
            full_site_report[base_url] = analyze_page_with_ai(base_url)
    else:  # Otherwise, analyze all pages in parallel
            with concurrent.futures.ThreadPoolExecutor(max_workers=5) as executor:
                full_site_report = {page: executor.submit(analyze_page_with_ai, page).result() for page in pages[1:]}
    
    generate_pdf_report(base_url, full_site_report, PDF_REPORT, sender_email, sender_password)
    
    print("🚀 Full site scan is done!")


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


    print(f"🔎 Crawling website: {base_url}")
    
    parsed_url = urlparse(base_url)
    base_domain = f"{parsed_url.scheme}://{parsed_url.netloc}"  
    
    # Ensure we analyze only the exact base domain
    if base_url.rstrip('/') != base_domain.rstrip('/'):
        print(f"❌ Skipping analysis: {base_url} is not the base domain ({base_domain})")
        driver.quit()
        return
    
    print(f"📊 Analyzing base domain: {base_url}")
    report = {base_url: analyze_page(base_url)}
    
    # Generate JSON report and return it instead of saving
 
    json_data = generate_json_report(base_url, report)
    print(f"✅ First page scan completed!")

    driver.quit()
    return json_data  # 🔥 Now it returns JSON data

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


    print(f"🔎 Crawling website: {base_url}")
    
    parsed_url = urlparse(base_url)
    base_domain = f"{parsed_url.scheme}://{parsed_url.netloc}"  
    
    # Ensure we analyze only the exact base domain
    if base_url.rstrip('/') != base_domain.rstrip('/'):
        print(f"❌ Skipping analysis: {base_url} is not the base domain ({base_domain})")
        driver.quit()
        return
    
    print(f"📊 Analyzing base domain: {base_url}")
    report = {base_url: analyze_page_with_ai(base_url)}
    
    # Generate JSON report and return it instead of saving
 
    json_data = generate_json_report(base_url, report)
    print(f"✅ First page scan completed!")

    driver.quit()
    return json_data  # 🔥 Now it returns JSON data

def generate_json_report(base_url, report):
    """Extracts only required details, grouping by issue severity, and saves structured JSON locally."""
    try:
        filename = "wcag_report_first_page.json"
        violations = report.get(base_url, {}).get("axe", {}).get("violations", [])
    
        
        # Get WCAG score (default to 0 if not found)
        wcag_score = report.get(base_url, {}).get("score", 0)
        
        # Determine compliance status
        compliance_status = "Compliant" if wcag_score >= 95 else "Not Compliant"

        # Dictionary to store classified issues
        classified_issues = {
            "Critical Issues": [],
            "Serious Issues": [],
            "Moderate Issues": [],
            "Minor Issues": []
        }

        # Define disability mappings for better understanding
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

    



        # Categorize issues based on impact
        for issue in violations:
            impact = issue.get("impact", "").lower()
            description = issue.get("description", "No description available")
            total_failing_elements = len(issue.get("nodes", []))  # Count elements failing

            # Extract WCAG Success Criteria and WCAG Level
            wcag_criteria = [tag for tag in issue.get("tags", []) if "wcag" in tag]
            wcag_levels = list({wcag_level_mapping.get(tag, "Unknown Level") for tag in wcag_criteria})

            # Map disability categories using defined mapping
            disabilities_affected = [disability_mapping.get(tag, tag) for tag in issue.get("tags", []) if tag in disability_mapping]

            # Check if there are missing values for disabilities or WCAG level and print them
            if "Unknown Level" in wcag_levels:
                print(f"Missing WCAG Level for issue: {description}")

            # Organize details for each issue
            issue_data = {
                "Description": description,
                "Total Failing Elements": total_failing_elements,
                "Disability Affected": ", ".join(disabilities_affected) if disabilities_affected else "General Accessibility",
                "WCAG Success Criteria": ", ".join(wcag_criteria) if wcag_criteria else "N/A",
                "WCAG Level": ", ".join(wcag_levels) if wcag_levels else "Unknown Level"
            }

            # Assign issue to appropriate severity category
            if impact == "critical":
                classified_issues["Critical Issues"].append(issue_data)
            elif impact == "serious":
                classified_issues["Serious Issues"].append(issue_data)
            elif impact == "moderate":
                classified_issues["Moderate Issues"].append(issue_data)
            elif impact == "minor":
                classified_issues["Minor Issues"].append(issue_data)

        # Prepare final structured JSON response
        extracted_data = {
            "success": True,
            "url": base_url,
            "WCAG Score": wcag_score,
            "Compliance Status": compliance_status, 
            "AI Suggestions": report.get(base_url, {}).get("suggestions", "No suggestions available"),
            "Issues": classified_issues
        }

        return extracted_data  

    except Exception as e:
        return {
            "success": False,
            "message": str(e)
        }
# class UserProfile(BaseModel):
#     id: int
#     username: str
#     email: str
#     name: str

class ScanRequest(BaseModel):
    url: str
    # serProfile: Optional[UserProfile] 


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
        print(f"🔎 Crawling website: {request.url}")

        # Run scan in parallel
        scan_task = asyncio.create_task(run_in_executor(first_page_scan, root_url))

        # Store scan results in Redis (if needed)
        scan_results = await scan_task  # Wait for scan to complete
        if scan_results is None:
            raise HTTPException(status_code=400, detail="Invalid URL or no scan data available.")

        redis_key = generate_redis_key(root_url)
        redis_client.setex(redis_key, 180, json.dumps(scan_results))  # Store scan data
        redis_client.setex(redis_key + "_complete", 180, "true")  # Store scan complete flag ✅

        return scan_results  # Return scan results immediately

    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

import asyncio  # Import for retry delay

@app.post("/scanwithai")
async def scan_websiteai(request: ScanRequest):
    """Receives a URL, retrieves cached scan results, ensures scan is complete, and sends them to AI."""
    try:
        # Ensure HTTPS
        if not request.url.startswith(("http://", "https://")):
            request.url = "https://" + request.url  

        root_url = get_base_url(request.url)
        print(f"🔎 Checking scan results for: {request.url}")
        print(f"🌐 Adjusting AI analysis to base domain: {root_url}")

        redis_key = generate_redis_key(root_url)

        # Retry for 14 seconds if scan results are incomplete
        for _ in range(7):  # 7 retries (every 2 seconds)
            cached_data = redis_client.get(redis_key)
            scan_complete = redis_client.get(redis_key + "_complete")

            if cached_data and scan_complete == b"true":
                print(f"✅ Scan complete! Proceeding with AI analysis: {root_url}")
                raw_scan_results = json.loads(cached_data)
                break
            
            print(f"⏳ Waiting for scan to complete... Retrying in 2 seconds")
            await asyncio.sleep(2)  # Wait 2 seconds before retrying

        if not cached_data:
            raise HTTPException(status_code=400, detail="Scan data unavailable after timeout.")

        # 🔥 Send scan results to AI for accessibility suggestions
        results_with_ai = analyze_page_with_air(root_url)
        redis_client.delete(redis_key)
        redis_client.delete(redis_key + "_complete")  # Cleanup flag
        print(f"🗑️ Cache cleared for {root_url}")

        return results_with_ai  # Return JSON response with AI suggestions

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
            request.url = "https://" + request.url  # Default to HTTPS

        # Check if scan is already running
        if redis_client.hget("active_scans", request.url):
            return {"success": False, "message": "A scan is already running.", "url": request.url}

        # Start Celery background scan
        task = background_scan.delay(request.url)

        return {"success": True, "message": "Scan started", "task_id": task.id, "url": request.url}

    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@app.get("/scan/status/{task_id}")
async def get_scan_status(task_id: str):
    """Check the status of a scan task."""
    task = AsyncResult(task_id, app=celery_app)
    
def retry_failed_scans():
    """Restarts failed scans when the server is back online."""
    while True:
        failed_scans = redis_client.hgetall("failed_scans")
        for url, error in failed_scans.items():
            print(f"🔄 Retrying failed scan for: {url}")
            background_scan.delay(url)  # Resubmit scan task
            redis_client.hdel("failed_scans", url)  # Remove from failed scans
        time.sleep(60)  # Retry every 60 seconds

# Run this in a separate thread
import threading
threading.Thread(target=retry_failed_scans, daemon=True).start()

@celery_app.task(bind=True, autoretry_for=(Exception,), retry_kwargs={"max_retries": 3, "countdown": 10})
def background_scan(self, url: str):
    """Runs the scan in the background and retries on failure."""
    try:
        print(f"🔍 Starting scan for: {url}")

        # Mark scan as active in Redis
        redis_client.hset("active_scans", url, "in_progress")

        # Run scan
        analyze_entire_website(url)

        # Mark scan as completed
        redis_client.hset("active_scans", url, "completed")
        print(f"✅ Scan completed for: {url}")

    except Exception as e:
        print(f"❌ Scan failed for {url}: {e}")
        redis_client.hset("failed_scans", url, str(e))  # Store failed scan
        raise self.retry(exc=e)  # Retry scan

    finally:
        redis_client.hdel("active_scans", url)  # Ensure it's removed
        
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
        # Read JSON report from the file
        with open(JSON_FILE_PATH, "r", encoding="utf-8") as json_file:
            report_data = json.load(json_file)

        return {"success": True, "report": report_data}

    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Error reading JSON: {str(e)}")
    
# Run the API if this script is executed directly
if __name__ == "__main__":
    uvicorn.run(app, host="0.0.0.0", port=8000)

