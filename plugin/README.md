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
- 📝 **Easy Language** – Simplifies paragraphs with **LLaMA 3.1 AI** (Annexure 1).  

---

## 🛠 Webpack Usage  

We use **Webpack** to bundle and optimize the plugin.  

### 🔹 Features Configured  
- **Entry Point**: `index.js` in `src/` folder.  
- **Output**: Bundled files in `dist/` folder.  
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

npm install

2️⃣ Install Webpack & CLI

npm install --save-dev webpack webpack-cli

3️⃣ Make Your Changes
- Modify the src/ files as needed.

4️⃣ Rebuild the Plugin
-Set up environment files:
-Update .env.development for development variables.
-Update .env.production for production variables.
-Update webpack.config.js to load the correct .env file based on the environment.
## Build the plugin:
### For development:
- npm run build:dev
### For production
-npm run build:prod


Bundles JavaScript & CSS.
Optimizes the output for production.
Places final files in dist/ folder.
5️⃣ Test Locally
Use the dist/ files for testing on different browsers and devices.

6️⃣ Deploy the Updated Plugin
Upload the dist/ folder to your website or application.


🛠 Error Handling
The toolbox automatically repositions if outside the visible area.
Prevents overlapping elements or positioning issues.

✅ Testing Guidelines
🌐 Cross-Browser Compatibility
Test on Chrome, Firefox, Safari, Edge for consistency.
📱 Responsive Behavior
Verify on desktop, tablet, and mobile.
🔄 Draggability
Ensure smooth dragging and proper alignment.
📏 Toolbox Positioning
Test different screen edges and orientations.
📄 Annexure 1: Easy Language Feature
The Easy Language feature simplifies website text using LLaMA 3.1 AI.

🔹 How It Works
User clicks a paragraph to simplify.
Plugin sends text to the Python backend via fetch().
Backend checks Redis cache (if enabled).
If no cache, sends to LLaMA API for simplification.
Returns simplified text and replaces original content.
🔧 Backend Setup
Prerequisites:

Python 3.x
Redis (optional)
Ollama API access
Backend Installation:

pip install requests flask flask_cors redis

Configuration:

Update config.json for Redis & Ollama settings.
Use Nginx to secure Ollama API access.
📢 Conclusion
The Your-Inclusion Plugin enhances website accessibility with a lightweight, customizable toolbox.
With multi-language support, AI-powered text simplification, and backend validation, it meets modern accessibility standards.

🌟 Key Features
✅ Save & Reset Options
✅ Backend Validation
✅ Responsive & Adaptive Design

Development Summary:
1️⃣ Install dependencies (npm install).
2️⃣ Install Webpack (npm install --save-dev webpack webpack-cli).
3️⃣ Modify src/ files.
4️⃣ Update .env files for environment settings.
5️⃣ Build (npm run build:dev or npm run build:prod).
6️⃣ Test & deploy.

🚀 This ensures the plugin is always optimized and ready for production.


