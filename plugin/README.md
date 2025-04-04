# Your-Inclusion Plugin Developer Documentation  

## Overview  
The **Your-Inclusion Plugin** is a user-friendly accessibility tool designed to improve website inclusivity. It provides a **draggable side button** that opens a **dynamic toolbox** with accessibility features. The plugin is **lightweight, responsive, and customizable**, making it easy to integrate into various website designs.  

---

## 🔹 Core Features  

### 🖱️ Draggable Side Button  
- Floating button that users can reposition anywhere on the screen.  
- Triggers the opening or closing of the accessibility toolbox.  
- Dynamically updates its position to stay within the visible area.  

### 🛠️ Dynamic Toolbox  
- Customizable panel with accessibility tools.  
- Adjusts its position automatically to remain within the viewport.  
- Ensures seamless interaction without overlapping website elements.  

### 🎨 Customizable UI  
- The side button and toolbox styles can be modified to match website branding.  
- Supports custom icons and colors for enhanced visual appeal.  

### 📱 Responsive Design  
- Optimized for different screen sizes (desktop, tablet, and mobile).  
- Dynamically adjusts scrolling to maintain visibility and usability.  

---

## 🔗 Integration  

- The plugin can be integrated into any website by including the required JavaScript and CSS files.  
- Developers must initialize the plugin and specify configuration options, such as **IDs or classes** for the toolbox and side button.  

### 🌍 Multi-Language Support  
- Currently supports **English** and **German**.  
- Dynamically translates popup content based on the selected language.  

---

## 🚀 How to Add the Plugin to a Website  
1. **Purchase the plugin** to receive the script file.  
2. **Add the script** to the `<head>` tag of your website's HTML file.  
3. **The plugin is ready to use!**  

---

## 📌 Dynamic Positioning  
- The side button and toolbox **automatically reposition** to remain fully visible.  
- The toolbox aligns with the side button’s position based on screen space.  

---

## 📱 Responsive Behavior  
- Ensures **scaling and positioning** on all devices.  
- Elements dynamically adapt to changes in screen size and orientation.  

---

## 🎛️ Features  

The **Your-Inclusion Plugin** offers a wide range of accessibility features:  

- 🔵 **Blue Filter** – Reduces blue light for eye comfort.  
- 🖼️ **Remove Images** – Hides images to focus on text.  
- 🔠 **Font Size Adjustment** – Increases/decreases text size.  
- 🌙 **Night Mode** – Dark mode for reduced eye strain.  
- 📏 **Text and Line Spacing** – Adjusts spacing for better readability.  
- 🎨 **Contrast Adjustment** – Custom background/text colors.  
- ⚫ **Grayscale Mode** – Converts page to grayscale for colorblind users.  
- 🔇 **Audio Removal** – Mutes all audio content.  
- ⏸️ **Stop Animation** – Pauses moving elements.  
- 🔍 **Zoom** – Adjusts overall page zoom.  
- 📝 **Accessible Font** – Switches to a dyslexia-friendly font.  
- 🖱️ **Cursor Customization** – Offers multiple cursor styles.  
- ⌨️ **Keyboard Navigation** – Enables keyboard-only navigation.  
- 🔊 **Read Aloud** – Converts text into speech. 
- 🔎 **Extra Large Zoom** – Enlarges buttons and pop-ups for better accessibility. 
- 💾 **Save Settings** – Saves accessibility preferences.  
- 🔄 **Reset Settings** – Restores default values.  
- ✅ **Backend Validation** – Ensures secure storage of preferences.  
- 📝 **Easy Language** – Simplifies paragraphs with **LLaMA 3.1 AI**  

---

## 🛠 Webpack Usage  

We use **Webpack** to bundle and optimize the plugin. Plugin should be compiled before building the angular application, so that both plugin and angualr files will be available in the dist folder of angular application.

### 🔹 Features Configured  
- **Entry Point**: `toolbar.js` 
- **Output**: Bundled files in `frontend/src/plugins/` folder.  
- **Loaders**:  
  - Babel Loader – Transpiles ES6+ JavaScript to ES5.  
  - CSS Loader – Bundles CSS files.  
- **Plugins**:  
  - HTMLWebpackPlugin – Generates preview HTML.  
  - MiniCssExtractPlugin – Extracts CSS into separate files.  
- **Development Server**: Local server for testing.  

---

## 📂 Folder Structure  
```plaintext
plugin/
├── assets/
├── audio/
├── dist/
├── toolbar.css
├── YourInclusion.js
├── config.js
├── documentation.md
├── index.html
├── languages.json
├── package-lock.json
├── package.json
├── README.md
├── toolbar.css
├── toolbar.js
├── webpack.config.js
└── .gitignore


---
```

## 🔧 Building the Plugin  

### 1️⃣ Install Dependencies  
- Ensure **Node.js** and **npm** are installed.
- Then, navigate to the plugin folder:

```plaintext
npm install
```

2️⃣ Install Webpack & CLI

```plaintext
npm install --save-dev webpack webpack-cli
```

3️⃣ Make Your Changes
- Modify the API_ENDPOINT and BASE_URL in the .env files in the root folder as needed.

4️⃣ Rebuild the Plugin
-Set up environment files:
-Update .env.development for development variables.
-Update .env.production for production variables.
-Update webpack.config.js to load the correct .env file based on the environment.
## Build the plugin:
### For development:

```plaintext
npm run build:dev
``` 

### For production

```plaintext
npm run build:prod
``` 


- Bundles JavaScript & CSS.
- Optimizes the output for production.
- Places final files in dist/ folder.
- 5️⃣ Test Locally
- Use the dist/ files for testing on different browsers and devices.

- 6️⃣ Deploy the Updated Plugin
- Upload the dist/ folder to your website or application.


## 🛠 Error Handling
- The toolbox automatically repositions if outside the visible area.
- Prevents overlapping elements or positioning issues.

- ✅ Testing Guidelines
- 🌐 Cross-Browser Compatibility
- Test on Chrome, Firefox, Safari, Edge for consistency.
- 📱 Responsive Behavior
- Verify on desktop, tablet, and mobile.
- 🔄 Draggability
- Ensure smooth dragging and proper alignment.
- 📏 Toolbox Positioning
- Test different screen edges and orientations.

## Annexure 1: Easy Language Feature  
 
The **Your-Inclusion Plugin** includes an **Easy Language** feature that allows users to simplify any paragraph text on a website with a single click. When enabled, this feature processes text using the **Ollama API**, which utilizes the **LLaMA 3.1** model for text simplification.  
 
### **How It Works**  
 
1. **User Clicks on a Paragraph**  
   - The user selects a paragraph they want to simplify.  
 
2. **Plugin Sends Text to Backend**  
   - The plugin fetches the paragraph text and sends it to the Python backend via the **Fetch API**.  
 
3. **Backend Handles Text Simplification**  
   - The backend receives the text and checks **Redis** (if enabled) for cached results.  
   - If no cached result is found, the backend sends the request to the **LLaMA 3.1** model for text simplification.  
 
4. **Redis Caching (Optional)**  
   - If Redis is enabled, the simplified text is stored for future use, improving performance.  
 
5. **Simplified Text is Returned**  
   - The processed text replaces the original content on the webpage.  
 
6. **Language Change Handling**  
   - If the website’s language (from the `<html lang>` attribute) changes, the simplified text resets to the original content to maintain accessibility compliance.  
 
### **Key Features**  
 
✅ **Ollama API Integration**  
- Uses **LLaMA 3.1** for text simplification.  
 
✅ **Fetch API Communication**  
- The plugin sends requests to the **Python backend** for processing.  
 
✅ **Redis Caching (Optional)**  
- Stores simplified text for future retrieval to reduce processing time.  
 
✅ **Language Adaptation**  
- Automatically resets text when website language changes.  
 
---
 
## **Installation**  
 
### **Prerequisites**  
Ensure the following dependencies are installed before setting up the plugin:  
 
- **Python 3.x** (for backend processing)  
- **Redis Server** (Optional, for caching)  
- **Ollama API Access** (Using LLaMA 3.1 model)  
 
### **Backend Installation (Python)**  
 
1. Clone the Python backend repository.  
2. Install dependencies using `pip`:  
 
   ```sh
   pip install requests flask flask_cors hashlib json redis
   ```
   ### Redis Setup (Optional):

If you choose to use Redis caching, install Redis and configure the server. You can skip this step if you don't want Redis integration.

### Authentication Setup for Ollama:

Ollama itself does not have a built-in basic authentication mechanism. Therefore, configure **Nginx** to proxy requests to a local Ollama instance while restricting access to only a specific IP address. All other IP addresses will be denied access to the service.

Essentially, you cannot directly configure basic authentication within the Ollama application itself.

---

## Configuration

### Plugin Configuration:

`config.js`:

```js
URLS: {
    ...........,
    BACKEND_AI: "http://127.0.0.1:5000"
}
```

The `BACKEND_AI` configuration option should point to the path of the Python application.

### Example Setup:

#### Backend Configuration:

`config.json`

```json
{
    "redis": {
        "use_redis": true,
        "host": "10.199.100.100",
        "port": 6375,
        "password": "",
        "db": 0
    },
    "ollama": {
        "base_url": "http://10.199.100.80:11434/api/generate",
        "model": "llama3.1"
    }
}
```

The `config.json` file offers a configuration option (`use_redis`) to enable or disable Redis caching.

All other Redis and Ollama configurations can be added in the JSON file.

Ensure you have access to the **Ollama API**, which will interface with the **LLaMA 3.1** model.

## How It Works

### 1. User Clicks on Paragraph:

The user clicks on a paragraph of text that they wish to simplify.

### 2. Plugin Sends Text to Python Backend:

The plugin fetches the paragraph text and sends it to the Python backend via the fetch API.

### 3. Backend Handles Text Simplification:

The Python backend receives the text, checks Redis for any cached simplified text, and if not found, sends the request to the **LLaMA 3.1** model to simplify the text.

### 4. Redis Caching (Optional):

If Redis caching is enabled, the simplified text is saved in Redis with the original text as the key for future use.

### 5. Simplified Text is Returned:

The simplified text is sent back to the plugin and replaces the original text in the DOM.

---

## Conclusion

This **Easy Language** feature in the plugin simplifies text using the **LLaMA 3.1** model and supports optional **Redis caching** to improve performance. The backend Python server handles the communication with the LLaMA model. Redis caching ensures that repeated requests for the same text can be served quickly without reprocessing the text via LLaMA.
