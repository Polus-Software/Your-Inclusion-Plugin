import threading
import time
import json
import os
import re
import gzip
import datetime
import subprocess
import asyncio
import requests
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
import config
from fastapi import Header


app = FastAPI()
active_scans = set()
lock = threading.Lock()
executor = ThreadPoolExecutor(max_workers=10)


# Celery application setup for background WCAG scanning tasks
def make_celery():
    celery = Celery(
        "wcag_scanner",
        broker=f"redis://{config.CELERY_HOST}:{config.CELERY_PORT}/{config.CELERY_DB}",
        backend=f"redis://{config.CELERY_HOST}:{config.CELERY_PORT}/{config.CELERY_DB}",
        include=['wcagscanner'] 
    )
    # Configure retry behavior for broker connection
    celery.conf.update(
        broker_connection_retry_on_startup=config.CELERY_RETRY_ON_STARTUP,
        broker_connection_max_retries=config.CELERY_MAX_RETRY,
        broker_connection_retry_delay=config.CELERY_MAX_RETRY_DELAY
    )
    return celery

# Initialize Celery instance
celery_app = make_celery()

# Redis client used for caching, tracking scan states, and other temporary data storage
redis_client = redis.Redis(
    host=config.REDIS_HOST,
    port=config.REDIS_PORT,
    password=config.REDIS_PASSWORD,
    db=config.REDIS_DB,
    decode_responses=config.REDIS_DECODE_RESPONSE
)

# Check Redis Connection
try:
    redis_client.ping()

except Exception as e:
    pass


# CORS middleware configuration for API access control from allowed frontend origins
app.add_middleware(
    CORSMiddleware,
    allow_origins=config.ALLOWED_ORIGINS,
    allow_credentials=config.ALLOW_CREDENTIALS,
    allow_methods=config.ALLOWED_METHODS,
    allow_headers=config.ALLOWED_HEADERS,
)

# To get all internal HTML links from a website starting at the base URL
def get_all_links(base_url, driver):
    """Crawls the given website starting from base_url and returns all internal HTML page links."""
    
    visited = set() # Tracks already visited URLs to avoid repetition
    to_visit = {base_url} # Queue of URLs to visit, initialized with the base URL
    all_pages = []  # Final list of all collected internal pages

    skip_exts = ['.png', '.jpg', '.jpeg', '.gif', '.svg', '.pdf', '.zip', '.exe'] # File types to ignore

    while to_visit:
        url = to_visit.pop()
        if url in visited:
            continue
        visited.add(url)
        all_pages.append(url)

        try:
            driver.get(url)
            # Wait until <body> is loaded (basic check to confirm page load)
            WebDriverWait(driver, 5).until(EC.presence_of_element_located((By.TAG_NAME, "body")))
            soup = BeautifulSoup(driver.page_source, "html.parser")

            for link in soup.find_all("a", href=True):
                href = link["href"]
                if href.startswith("#"): # Skip in-page anchors
                    continue

                full_url = urljoin(base_url, href)

                full_url, _ = urldefrag(full_url) # Remove fragment identifiers


                parsed = urlparse(full_url)

                if parsed.netloc != urlparse(base_url).netloc:
                    continue
                
                 # Skip links to non-HTML resources
                if any(parsed.path.lower().endswith(ext) for ext in skip_exts):
                    continue

                if full_url in visited or full_url in to_visit:
                    continue

                to_visit.add(full_url)
            time.sleep(1)

        except Exception as e:
            pass
    
    # Sort pages: base_url appears first, followed by the rest alphabetically
    all_pages = sorted(all_pages, key=lambda x: (x != base_url, x))
    return all_pages

# To analyze a single webpage using both axe-core and Lighthouse in parallel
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

        # Inline function to run axe-core accessibility scan
        def run_axe(driver):
            axe = Axe(driver)
            axe.inject()
            return axe.run()

        # Run Lighthouse in a separate process to avoid blocking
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
    
# To analyze a webpage using axe-core and Lighthouse, and enhance results with AI suggestions    
def analyze_page_with_ai(url):
    """Runs axe-core and Lighthouse in parallel, then gets AI suggestions."""
    try:
        driver = get_driver() # Launch a headless browser instance
        driver.get(url)

        # Inline function to execute axe-core scan
        def run_axe(driver):
            axe = Axe(driver)
            axe.inject()
            return axe.run()

        # Run Lighthouse in parallel while axe-core runs on the main thread
        with concurrent.futures.ThreadPoolExecutor() as executor:
            lighthouse_future = executor.submit(run_lighthouse, url)
            axe_results = run_axe(driver)

        driver.quit()

        violations = axe_results.get("violations", [])

        classified_issues, page_score = classify_issues(violations)
        
         # Get AI-generated suggestions using AI model
        try:
            suggestions = generate_llama_suggestions(violations)
        except Exception as e:
            suggestions = {"error": str(e)} # If Llama fails, return the error in suggestions

        return {
            "axe": axe_results,
            "lighthouse": lighthouse_future.result(),
            "score": page_score,
            "suggestions": suggestions
        }

    except Exception as e:
        return {"error": str(e)}

    
# Create and return a headless Chrome WebDriver with optimized settings    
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

# To perform a scan using cache (Redis) and append AI-based suggestions
def analyze_page_with_air(url):
    """Retrieve scan results from Redis or perform a fresh scan, then run AI analysis."""
    try:
        redis_key = generate_redis_key(url)
        cached_data = redis_client.get(redis_key)

        if cached_data:
            # Use previously cached results
            scan_results = json.loads(cached_data)
           
        else:
            # Run a fresh scan and validate structure
            scan_results = analyze_page(url)

            if not isinstance(scan_results, dict) or "Issues" not in scan_results:
                return {"error": "Invalid scan results format."}
            
            # Cache the result for 3 minutes
            redis_client.setex(redis_key, 180, json.dumps(scan_results, ensure_ascii=False))

        #  Extract all issues from different categories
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
            
            scan_results["AI Suggestions"] = "No accessibility issues detected."
            return scan_results
        
        # Attach AI-generated suggestions to the scan report
        scan_results["AI Suggestions"] = generate_llama_suggestions(all_issues)
        return scan_results

    except Exception as e:
        return {"error": str(e)}

# Runs Google Lighthouse accessibility audit for the given URL and returns the results.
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

# Classifies accessibility issues by severity and calculates a WCAG score.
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

# Sends issues to Llama AI and gets suggestions for accessibility fixes.
def generate_llama_suggestions(issues):
    """Uses a locally hosted Llama model to suggest short WCAG fixes in a structured JSON format."""
    
    if not issues:
        return []

    descriptions = "\n".join([
        f"- **Issue:** {issue.get('description', 'No description')}"
        for issue in issues[:15]  # Limit to avoid overwhelming the AI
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
        response = requests.post(config.AI_SERVER_API_URL, json=payload)
        response_json = response.json()

        if "response" in response_json:
            structured_output = response_json["response"]

          
            return parse_ai_suggestions(structured_output)

        else:
            return [{"error": f" API Error: {response_json}"}]

    except Exception as e:
        return [{"error": f" API Request Failed: {str(e)}"}]    

# Parses Llama AI's accessibility suggestions into a structured JSON format.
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


# Wraps the input text into lines, ensuring no more than `max_words_per_line` words per line.
def wrap_text(text, max_words_per_line=10):
    """Wrap text to ensure no more than `max_words_per_line` words per row."""
    words = text.split()
    lines = [" ".join(words[i:i + max_words_per_line]) for i in range(0, len(words), max_words_per_line)]
    return lines

# Generates a well-formatted PDF WCAG accessibility report, including scores and AI suggestions.
def generate_pdf_report(base_url, reports, user_id=None):
    """Generates a well-formatted and compressed WCAG report with word wrapping and AI suggestions."""

    reports_dir = config.reports_dir
    resolved_path = os.path.abspath(reports_dir)    # Get the absolute path for the reports directory
    os.makedirs(resolved_path, exist_ok=True)


    # Generate file name with today's date
    today = datetime.date.today().strftime("%Y-%m-%d")
    safe_url = re.sub(r'\W+', '_', base_url)   # Clean the base URL to make it a safe filename. 
    timestamp = datetime.datetime.now().strftime("%H%M%S")
    file_name = f"{safe_url}_{today}_{timestamp}.pdf"
    compressed_file_name = os.path.join(reports_dir, f"{file_name}.gz") 
    buffer = BytesIO()  
    c = canvas.Canvas(buffer, pagesize=letter)
    width, height = letter
    margin = 70  
    right_limit = width - margin  

    # Adds text to the PDF with word wrapping, alignment, and URL handling.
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

        # Add wrapped lines to the PDF.
        for line in wrapped_lines:
            if y < 80:
                c.showPage()
                add_border()
                y = height - 80

            x = (width - c.stringWidth(line, font, size)) / 2 if center else margin + indent
            c.drawString(x, y, line)
            y -= 22

        return y

    # Draws a border around the content area of the PDF.
    def add_border():
        """Draws a border around the content with padding."""
        border_margin = 30  # Set the border margin.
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
        violations = data.get("axe", {}).get("violations", []) # Get WCAG violations.


        violations.extend(check_html_lang(page))  # Add additional issues if the lang attribute is missing.

        classified_issues, page_score = classify_issues(violations)  # Classify issues and calculate page score.
        total_score += page_score
        page_count += 1

    overall_score = total_score // page_count if page_count > 0 else 0 # Calculate the overall score.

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
        suggestions = data.get("suggestions", [])  # Get AI suggestions.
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

    buffer.seek(0) # Rewind the buffer to the beginning.
    pdf_content = buffer.getvalue()
    try:
        with gzip.open(compressed_file_name, "wb") as f:
            f.write(pdf_content)

        full_report_path = os.path.join(resolved_path, f"{file_name}.gz")    
        return compressed_file_name 
    
    except Exception as e:
        return None

# Notifies an external server about the completion of a report scan and sends metadata, including the status and user ID.     
def notify_server_of_report(base_url, file_path, status, user_id,accept_language=None, endpoint_url=config.NOTIFY_SERVER_ENDPOINT_URL):
    """
    Notifies an external server with the report metadata including status and user_id.
    """
    try:
        # Set up request headers and include the Accept-Language header if provided.
        headers = {}
        if accept_language:
            headers["Accept-Language"] = accept_language
        
        # Prepare the payload with the scan metadata.
        payload = {
            "url": base_url,
            "ResultPath": os.path.abspath(file_path) if file_path else None,
            "full_path": os.path.abspath(file_path) if file_path else None,
            "status": status,
            "id": user_id
        }

        # Send a POST request to notify the server.
        response = requests.post(endpoint_url, json=payload, headers=headers, timeout=60)

        if response.status_code == 200:
           
            return True
        else:
            return False

    except Exception as e:
        return False


# Checks if the HTML <lang> attribute is present and valid (e.g., 'en-US'). If not, returns a violation.
    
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
        pass
    
    return violations

# Scans the entire website, analyzes each page for accessibility, and generates a report.
def analyze_entire_website(base_url, redis_key=None,user_id: str = None, accept_language: str = None):
    """Scans first page immediately and then scans the entire site in parallel without ANY logging."""

    # Configure the Chrome WebDriver for headless browsing and performance optimization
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
        pages = get_all_links(base_url, driver)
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

    # If there's only one page, analyze it immediately and update the Redis key.
    if total_pages == 1:
        report = analyze_page_with_ai(pages[0])
        full_site_report[pages[0]] = report # Store the report

        if redis_key:
            existing_data = json.loads(redis_client.get(redis_key) or "{}")
            existing_data.update({
                "status": "in_progress",
                "progress": 50,
                "estimated_time_left": 1,
            })
            redis_client.set(redis_key, json.dumps(existing_data))
    else:
         # If there are multiple pages, scan them in parallel using ThreadPoolExecutor
        with concurrent.futures.ThreadPoolExecutor(max_workers=5) as executor:
            futures = {executor.submit(analyze_page_with_ai, page): page for page in pages}
            for future in concurrent.futures.as_completed(futures):
                page_url = futures[future]
                try:
                     # Store the results of the scanned page
                    full_site_report[page_url] = future.result()
                    pages_scanned += 1 # Increment the counter for pages scanned

                    # Update Redis with the current progress and estimated time left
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
                    full_site_report[page_url] = {"error": str(e)}
     # Generate a PDF report based on the full site analysis
    report_path = generate_pdf_report(base_url, full_site_report, user_id=user_id)

    # Notify the server with the result of the scan
    if report_path:
        notify_server_of_report(base_url, report_path, status="success", user_id=user_id, accept_language=accept_language)
    else:
        notify_server_of_report(base_url, None, status="failure", user_id=user_id, accept_language=accept_language)
    
    # Update Redis with the final status and completion details    
    if redis_key:
        existing_data = json.loads(redis_client.get(redis_key) or "{}")
        existing_data.update({
            "status": "completed",
            "progress": 100,
            "estimated_time_left": 0
        })
        redis_client.set(redis_key, json.dumps(existing_data))

# Perform WCAG accessibility scan only on the base URL    
def first_page_scan(base_url):
    """Scans only the exact base URL, ignoring subpages."""
    
    # Setup headless Chrome for minimal resource usage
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

    # Extract base domain from URL (e.g., https://example.com)
    parsed_url = urlparse(base_url)
    base_domain = f"{parsed_url.scheme}://{parsed_url.netloc}"  
    
  
    if base_url.rstrip('/') != base_domain.rstrip('/'):
       
        driver.quit()
        return
    
    
    report = {base_url: analyze_page(base_url)}
 
    json_data = generate_json_report(base_url, report)
    

    driver.quit()
    return json_data  

# Perform WCAG accessibility scan only on the base URL but uses AI-enhanced scanning logic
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
    parsed_url = urlparse(base_url)
    base_domain = f"{parsed_url.scheme}://{parsed_url.netloc}"  
    
    # Only proceed if URL is the base domain itself
    if base_url.rstrip('/') != base_domain.rstrip('/'):
        driver.quit()
        return
    
    # Perform AI-based analysis and generate report
    report = {base_url: analyze_page_with_ai(base_url)}
    json_data = generate_json_report(base_url, report)

    driver.quit()
    return json_data  

#Processes WCAG results to classify by severity, map to disabilities and WCAG levels, check <html lang> tag, and return structured first-page JSON report.
def generate_json_report(base_url, report):
    """Extracts only required details, grouping by issue severity, and saves structured JSON locally."""
    try:
        filename = "wcag_report_first_page.json"
        
        # Extract WCAG violations and score from the report
        violations = report.get(base_url, {}).get("axe", {}).get("violations", [])
        wcag_score = report.get(base_url, {}).get("score", 0)

        # Determine compliance status based on WCAG score
        compliance_status = "Compliant" if wcag_score >= 95 else "Not Compliant"
        
        # Container to group issues by severity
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

        # Iterate over each issue and classify them
        for issue in violations:
            impact = issue.get("impact", "").lower()
            description = issue.get("description", "No description available")
            total_failing_elements = len(issue.get("nodes", []))

            wcag_criteria = [tag for tag in issue.get("tags", []) if "wcag" in tag]
            wcag_levels = list({wcag_level_mapping.get(tag, "Not Applicable") for tag in wcag_criteria})
            disabilities_affected = [disability_mapping.get(tag, tag) for tag in issue.get("tags", []) if tag in disability_mapping]

           

            issue_data = {
                "Description": description,
                "Total Failing Elements": total_failing_elements,
                "Disability Affected": ", ".join(disabilities_affected) if disabilities_affected else "General Accessibility",
                "WCAG Success Criteria": ", ".join(wcag_criteria) if wcag_criteria else "No Specific WCAG Rule",
                "WCAG Level": ", ".join(wcag_levels) if wcag_levels else "Not Applicable"
            }
            
               # Append issue to correct severity group
            if impact == "critical":
                classified_issues["Critical Issues"].append(issue_data)
            elif impact == "serious":
                classified_issues["Serious Issues"].append(issue_data)
            elif impact == "moderate":
                classified_issues["Moderate Issues"].append(issue_data)
            elif impact == "minor":
                classified_issues["Minor Issues"].append(issue_data)
                
         # Additional check for HTML <html lang> tag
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
            pass

        extracted_data = {
            "success": True,
            "url": base_url,
            "WCAG Score": wcag_score,
            "Compliance Status": "Compliant" if wcag_score >= 95 else "Not Compliant",
            "AI Suggestions": report.get(base_url, {}).get("suggestions", []),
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

class Scan(BaseModel):
    url: str
   

# Function to extract the base URL from a full URL
def get_base_url(url):
    """Extracts the root URL (scheme + domain) from a full URL."""
    parsed_url = urlparse(url)
    return f"{parsed_url.scheme}://{parsed_url.netloc}/"   

async def run_in_executor(func, *args):
    """Run a blocking function in a separate thread to avoid blocking the main loop."""
    loop = asyncio.get_running_loop()
    return await loop.run_in_executor(executor, func, *args)
# API call to start a  WCAG scan for a given URL, caches results in Redis, and returns first-page report
@app.post("/scan")
async def scan_website(request: Scan):
    """Receives a URL, ensures it has HTTPS, extracts the base domain, and starts scanning."""
    try:
        if not request.url.startswith(("http://", "https://")):
            request.url = "https://" + request.url  

        root_url = get_base_url(request.url)
        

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


# API call t0 fetches cached scan results for a URL, waits if needed, analyzes with AI, and returns enhanced report
@app.post("/scanwithai")
async def scan_websiteai(request: Scan):
    """Receives a URL, retrieves cached scan results, ensures scan is complete, and sends them to AI."""
    try:
        if not request.url.startswith(("http://", "https://")):
            request.url = "https://" + request.url  

        root_url = get_base_url(request.url)
      

        redis_key = generate_redis_key(root_url)

        for _ in range(12):  # Retry times
            cached_data = redis_client.get(redis_key)
            scan_complete = redis_client.get(redis_key + "_complete")

            if cached_data and scan_complete == b"true":
               
                raw_scan_results = json.loads(cached_data)
                break
            
            await asyncio.sleep(3) 

        if not cached_data:
            raise HTTPException(status_code=400, detail="Scan data unavailable after timeout.")
        results_with_ai = analyze_page_with_air(root_url)
        redis_client.delete(redis_key)
        redis_client.delete(redis_key + "_complete")  
      

        return results_with_ai 

    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

# Function to generate a hash-based Redis key for storing scan results
def generate_redis_key(url):
    """Generate a hash-based Redis key to avoid storing URLs directly."""
    return f"{config.REDIS_SCAN_FLAG_PREFIX}{hashlib.md5(url.encode()).hexdigest()}"

# API call to start a full-page scan for a given URL, caches results in Redis, and returns first-page report    
@app.post("/scanfullpage")
async def scan_websitefull(request: ScanRequest, accept_language: str = Header(None, alias="Accept-Language")):
    """Starts scan and immediately responds with 200 OK."""
    try:
    

        if not request.url.startswith(("http://", "https://")):
            request.url = "https://" + request.url  

        task = background_scan.apply_async(args=[request.url, request.id, accept_language])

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

# Function to retry failed scans in parallel when the server is back online
def retry_failed_scans():
    """Restarts failed scans in parallel when the server is back online."""
    while True:
        failed_scans = redis_client.hgetall("failed_scans")
       
            
        
        with concurrent.futures.ThreadPoolExecutor(max_workers=5) as executor:
            for url in failed_scans.keys():
                executor.submit(background_scan.apply_async, args=[url, "system", "en"])
                redis_client.hdel("failed_scans", url)  

        time.sleep(60)

# Celery task to perform the background scan and update Redis with progress
@celery_app.task(bind=True, autoretry_for=(Exception,), retry_kwargs={"max_retries": 3, "countdown": 10})
def background_scan(self, url: str, user_id: str,accept_language: str = None):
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

     
        analyze_entire_website(url, redis_key, user_id, accept_language) 
        existing_data = json.loads(redis_client.get(redis_key))
        existing_data.update({
            "status": "completed",
            "progress": 100,
            "estimated_time_left": 0
        })

        redis_client.set(redis_key, json.dumps(existing_data))

    except Exception as e:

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
        notify_server_of_report(url, None, status="failure", user_id=user_id, accept_language=accept_language)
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

