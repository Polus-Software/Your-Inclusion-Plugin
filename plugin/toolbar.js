import CONFIG from "./config";
import language from './languages.json';


function YourInclusion(init) { 

    this.init = init || {};
    this.removedImages = [];
    this.imagesHidden = false;
    this.isMuted = false;  
    this.stateManager = this.createStateManager('AppState'); 
}

let isFirstInitRun = false;
function InitializePlugIn() {
    if (isFirstInitRun) return; 
    isFirstInitRun = true; 

    this.initRemoveImages();
    this.initNightModeFeature();
    this.initTextSpacingFeature();
    this.initLineHeightFeature();
    this.initResetFeature();
    this.initContrastFeature();
    this.initAudioRemoval();
    this.initHighlightButtons();
    this.initStopAnimationsButton();
    this.initZoomToggleFeature();
    this.initAccessibleFontToggle();
    this.initCursorSizeAdjustment();
    this.initKeyboardNavigation();
    this.initReadAloud();
    this.addStylesForHighlight();
    this.initBlueFilter();
    this.initSaveFeature(); 
    this.addSettingsButtonListener(); 
    this.addFontSizePopup();
    this.toggleAccessibility();
    this.easyLangButtonEnabled = false;
    this.elements = document.querySelectorAll('p');
    this.isFetchingEasyLanguage = false;
    this.currentLang = document.documentElement.lang;
    this.initEasyLanguage();
    this.injectGlobalGrayscaleStyle();
}



/*** Accessibilty added aria tag */
YourInclusion.prototype.toggleAccessibility = function () {
    const button = this.shadowRoot.querySelector("accessible-add-btn");

    if (button) {
        button.addEventListener("click", async () => {
            button.disabled = true;
            this.saveToolbarStateToSession(); // added this function to save state

            if (!this.accessibilityLabelsAdded) {
                await this.scanAndLabel(); 
                this.accessibilityLabelsAdded = true;
                this.setActiveButton("accessible-add-btn", true);
                this.makeInteractiveElementsAccessible();
                this.showToast(language[CONFIG.LANGUAGE]['SCREEN_READER_ADDED']);
                
            } else {
                this.removeAccessibilityLabels(); 
                this.accessibilityLabelsAdded = false;
                this.setActiveButton("accessible-add-btn", false);
                this.showToast(language[CONFIG.LANGUAGE]['SCREEN_READER_REMOVED']);
            }

            button.disabled = false;
        });
    }
};

 
YourInclusion.prototype.makeInteractiveElementsAccessible = function() {
    const elements = document.querySelectorAll(`
      div[onclick],
      span[onclick],
      div[onmousedown],
      span[onmousedown],
      div[onmouseup],
      span[onmouseup]
    `);
  
    elements.forEach(element => {
      if (element.hasAttribute('role') || 
          element.hasAttribute('aria-label') ||
          element.hasAttribute('tabindex')) {
        return;
      }
  
      // Store original state before modifying
      element.setAttribute('data-original-aria-label', 
        element.hasAttribute('aria-label') ? element.getAttribute('aria-label') : '');
      element.setAttribute('data-original-role', 
        element.hasAttribute('role') ? element.getAttribute('role') : '');
      element.setAttribute('data-original-tabindex', 
        element.hasAttribute('tabindex') ? element.getAttribute('tabindex') : '');
  
      // Add new attributes
      element.setAttribute('tabindex', '0');
      element.setAttribute('role', 'button');
      
      const labelText = element.textContent.trim() || 'Interactive element';
      element.setAttribute('aria-label', labelText);
  
      // Add keyboard support with tracking
      const handler = function(e) {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          element.click();
        }
      };
      element.addEventListener('keydown', handler);
      
      // Store reference to handler for later removal
      const eventKey = '_keydownListener_' + (element.id || Math.random().toString(36).substr(2, 9));
      element[eventKey] = handler;
    });
  };
// Add generic labels
YourInclusion.prototype.processElement = function(element) {
    const tag = element.tagName.toLowerCase();
    const hasAria = element.hasAttribute('aria-label') || element.hasAttribute('aria-labelledby');
    const isImg = tag === 'img';

    // Skip elements that already have proper accessibility attributes
    if ((isImg && element.hasAttribute('alt')) || (!isImg && hasAria)) return;

    
    if (tag === 'div' || tag === 'span') {
        const style = window.getComputedStyle(element);
        const hasClick = typeof element.onclick === 'function' || 
                        element.hasAttribute('onclick') || 
                        element.getAttribute('onmousedown') || 
                        element.getAttribute('onmouseup');
        
        const looksLikeButton = style.cursor === 'pointer' && 
                              (style.backgroundColor !== 'rgba(0, 0, 0, 0)' || 
                               style.border !== '0px none rgba(0, 0, 0, 0)');

        // If element behaves like a button but lacks accessibility attributes
        if ((hasClick || looksLikeButton) && 
            !element.hasAttribute('role') && 
            !element.hasAttribute('aria-label')) {
            
            // Set default button attributes
            element.setAttribute('data-original-aria-label', '');
            element.setAttribute('aria-label', 'Custom button');
            element.setAttribute('data-original-role', '');
            element.setAttribute('role', 'button');
            
            // Add tabindex if missing
            if (!element.hasAttribute('tabindex')) {
                element.setAttribute('data-original-tabindex', '');
                element.setAttribute('tabindex', '0');
            }
            
            // Add keyboard event support
            if (hasClick && !element._keydownListenerAdded) {
                element.addEventListener('keydown', function(e) {
                    if (e.key === 'Enter' || e.key === ' ') {
                        e.preventDefault();
                        this.click();
                    }
                });
                element._keydownListenerAdded = true;
            }
            return;
        }
    }

    let label = "";
    let role = "";

    switch (tag) {
        case 'button':
            label = "Button";
            role = "button";
            break;
        case 'a':
            label = "Link";
            role = "link";
            break;
        case 'input':
        case 'textarea':
        case 'select':
            label = "Input field";
            role = tag === 'input' ? element.type || "input" : tag;
            break;
        case 'img':
            label = "Image";
            role = "img";
            break;
        default:
            label = "Element";
    }

    if (isImg) {
        if (!element.hasAttribute('alt')) {
            element.setAttribute('data-original-alt', '');
            element.setAttribute('alt', label);
        }
    } else {
        if (!hasAria && label) {
            element.setAttribute('data-original-aria-label', '');
            element.setAttribute('aria-label', label);
        }
        if (role && !element.hasAttribute('role')) {
            element.setAttribute('data-original-role', '');
            element.setAttribute('role', role);
        }
    }

    // Add tabindex if it's an interactive element and doesn't have one
    const interactiveElements = ['button', 'a', 'input', 'textarea', 'select'];
    if (interactiveElements.includes(tag) && !element.hasAttribute('tabindex')) {
        element.setAttribute('data-original-tabindex', '');
        element.setAttribute('tabindex', '0');
    }
};



// Scan and label all relevant elements
YourInclusion.prototype.scanAndLabel = async function () {
    const allElements = document.querySelectorAll(`
        img:not([alt]),
        button:not([aria-label]):not([aria-labelledby]),
        a[href]:not([aria-label]):not([aria-labelledby]),
        input:not([aria-label]):not([aria-labelledby]):not([type="hidden"]),
        textarea:not([aria-label]):not([aria-labelledby]),
        select:not([aria-label]):not([aria-labelledby]),
        div[tabindex]:not([aria-label]):not([aria-labelledby]),
        span[tabindex]:not([aria-label]):not([aria-labelledby])
    `);

    for (let el of allElements) {
        this.processElement(el);
    }
};


YourInclusion.prototype.removeAccessibilityLabels = function () {
    const labeledElements = document.querySelectorAll(`
        img[alt],
        [aria-label],
        [role],
        [tabindex]
    `);

    for (let el of labeledElements) {
        const tag = el.tagName.toLowerCase();

        // Restore/remove alt
        if (tag === 'img' && el.hasAttribute('data-original-alt')) {
            const originalAlt = el.getAttribute('data-original-alt');
            if (originalAlt) {
                el.setAttribute('alt', originalAlt);
            } else {
                el.removeAttribute('alt');
            }
            el.removeAttribute('data-original-alt');
        }

        // Restore/remove aria-label
        if (el.hasAttribute('data-original-aria-label')) {
            const originalLabel = el.getAttribute('data-original-aria-label');
            if (originalLabel) {
                el.setAttribute('aria-label', originalLabel);
            } else {
                el.removeAttribute('aria-label');
            }
            el.removeAttribute('data-original-aria-label');
        }

        // Restore/remove role
        if (el.hasAttribute('data-original-role')) {
            const originalRole = el.getAttribute('data-original-role');
            if (originalRole) {
                el.setAttribute('role', originalRole);
            } else {
                el.removeAttribute('role');
            }
            el.removeAttribute('data-original-role');
        }

        // Remove tabindex only if we added it
        if (el.hasAttribute('data-original-tabindex')) {
            el.removeAttribute('tabindex');
            el.removeAttribute('data-original-tabindex');
        }
    }
};




/***Easy Language */
YourInclusion.prototype.initEasyLanguage = function () {

    const easyLangButton = document.querySelector('#easy-language-btn');
    if (easyLangButton) {
        easyLangButton.addEventListener('click', () => {
            this.saveToolbarStateToSession(); // added this function to save state
            if(this.isEasyLanguageProcessing()){
                return;
            }
            this.easyLangButtonEnabled = !this.easyLangButtonEnabled;
            if (this.easyLangButtonEnabled) {
                this.setActiveButton('easy-language-btn', true);
            } else {
                this.setActiveButton('easy-language-btn', false);
            }
            this.toggleEasyLanguage();
        })
    }

    this.elements.forEach((element) => {
        element.addEventListener('click', (event) => this.changeToEasyLang(event));
    })
}

YourInclusion.prototype.isEasyLanguageProcessing = function () {
    if(this.isFetchingEasyLanguage) {
        this.showToast(language[CONFIG.LANGUAGE]['SERVER_BUSY']);
        return true;
    }
}

YourInclusion.prototype.toggleEasyLanguage = function () {
    const simplifiedEls = document.querySelectorAll('.syi-easy-lang-duplicate-element');
    simplifiedEls.forEach(el => {
        if (this.easyLangButtonEnabled && el.innerHTML === el.dataset.originalText) {
            el.innerHTML = el.dataset.simplifiedText;
            el.style.background = "#CCFFCC";
        }
        if (!this.easyLangButtonEnabled && el.innerHTML === el.dataset.simplifiedText) {
            el.innerHTML = el.dataset.originalText;
            el.style.background = "transparent";
        }
    });
}

YourInclusion.prototype.resetEasyLanguage = function () {
    const originalEls = document.querySelectorAll('.syi-easy-lang-original');
    originalEls.forEach(el => {
        this.resetEasyLangSingleEl(el);
    });
}

YourInclusion.prototype.resetEasyLangSingleEl = function (element) {
    if (!element) return;
    element.style.display = "block";
    element.style.background = "transparent";
    element.classList.remove('syi-easy-lang-original');
    this.removeDuplicateEasyLangEl(element);
}

YourInclusion.prototype.clearEasyLang = function () {
    this.resetEasyLanguage();
    const easyLangButton = document.querySelector('#easy-language-btn');
    if (easyLangButton && this.easyLangButtonEnabled) {
        easyLangButton.click();
    }
}


YourInclusion.prototype.removeDuplicateEasyLangEl = function (element) {
    if (!element) return;
    const duplicateElement = element.nextElementSibling;
    if (duplicateElement && duplicateElement.classList.contains('syi-easy-lang-duplicate-element')) {
        duplicateElement.remove();
    }
}

YourInclusion.prototype.changeToEasyLang = async function (event) {
    const originalEl = event.target;
    if (originalEl.classList.contains('syi-easy-lang-original')) return;
    if (this.easyLangButtonEnabled) {        
        originalEl.classList.add('syi-easy-lang-original');
        originalEl.style.background = "#FFE082";
        const text = originalEl.textContent;
        const simplifiedText = await this.fetchEasyLanguage(text, originalEl);
        if (simplifiedText && simplifiedText !== text) {
            let duplicateElement = this.duplicateEasyLangEl(originalEl);
            this.attachEasyLangEl(originalEl, duplicateElement);
            this.hideOriginalElement(originalEl);
            if (duplicateElement) {
                this.insertSimplifiedText(duplicateElement, simplifiedText);                
            }
        }
    }
}

YourInclusion.prototype.hideOriginalElement = function (element) {    
    element.style.display = 'none';
}

YourInclusion.prototype.duplicateEasyLangEl = function (element) {
    if (!element) return;
    const duplicateElement = element.cloneNode(true);
    duplicateElement.classList.add('syi-easy-lang-duplicate-element');
    return duplicateElement;
}

YourInclusion.prototype.attachEasyLangEl = function (element, duplicateElement) {
    if (!element || !duplicateElement) return
    element.insertAdjacentElement('afterend', duplicateElement);
}

YourInclusion.prototype.insertSimplifiedText = function (element, simplifiedText) {
    if (!element) return;
    element.dataset.originalText = element.innerText;
    element.dataset.simplifiedText = simplifiedText;
    element.innerText = simplifiedText;
    element.style.background = "#CCFFCC";
}


YourInclusion.prototype.fetchEasyLanguage = async function (originalText, originalEl) {
    if (this.isEasyLanguageProcessing()) {
        this.resetEasyLangSingleEl(originalEl);
        return;
    }
    this.isFetchingEasyLanguage = true;

    try {
        this.createSpinner(originalEl);
        const apiUrl = `${CONFIG.URLS.BACKEND_AI}/api/SimplifyMiddleware/simplifyText`;
        const response = await fetch(apiUrl, {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify(originalText)
        });

        if (!response.ok) {
            throw new Error('Network response was not ok');
        }

        const data = await response.json();
        this.isFetchingEasyLanguage = false;
        return data.simplified_text;
    } catch (error) {
        console.log(error);
        this.showToast(language[CONFIG.LANGUAGE]['SERVER_BUSY']);
        this.resetEasyLangSingleEl(originalEl);
    } finally {
        this.isFetchingEasyLanguage = false;
        this.removeSpinner();
    }
}

YourInclusion.prototype.createSpinner = function (originalEl) {
    const circle = document.createElement('div');
    circle.classList.add('circle');
    originalEl.appendChild(circle);
}

YourInclusion.prototype.removeSpinner = function () {
    const circle = document.querySelector('.circle');
    if (circle) {
        circle.remove();
    }
}

// Method to start observing the lang attribute
YourInclusion.prototype.startObserving = function () {
    const observer = new MutationObserver((mutations) => {
        mutations.forEach((mutation) => {
            // Check if lang attribute changed
            if (mutation.type === 'attributes' && mutation.attributeName === 'lang') {
                this.onLangChange();
            }
        });
    });

    // Observe the <html> element for attribute changes
    observer.observe(document.documentElement, { attributes: true, attributeFilter: ['lang'] });
};

// Method to handle the change when lang attribute changes
YourInclusion.prototype.onLangChange = function () {
    const newLang = document.documentElement.lang;
    if (this.currentLang !== newLang) {
        console.log(`The lang attribute has changed from ${this.currentLang} to ${newLang}`);
        this.currentLang = newLang;
        this.resetEasyLanguage();
    }
};

// Method to stop observing
YourInclusion.prototype.stopObserving = function () {
    observer.disconnect();
};

/***  Generic Element Creator */

    YourInclusion.prototype.createEle = function (tag, attributes = {}, innerText = '') {
    const element = document.createElement(tag);

    for (const [key, value] of Object.entries(attributes)) {
        element.setAttribute(key, value);
    }

    if (innerText) {
        element.innerText = innerText;
    }

    return element;
}

/***  Specific Element Creators */

YourInclusion.prototype.createButton = function (id, text, icon = '') {
    const button = this.createBaseButton(id);
    const iconWrapper = this.createIconWrapper(icon, text || id);

    if (iconWrapper) {
        button.appendChild(iconWrapper); 
    }


    const checkmark = this.createCheckmarkFromLocal(`${CONFIG.URLS.BASE_URL}/assets/check.svg`); 
    button.appendChild(checkmark);

    if (text) {
        const textWrapper = this.createTextWrapper(text);
        button.appendChild(textWrapper); 
    }

    this.addProgressBar(button, id);
    
    return button;
};

YourInclusion.prototype.addProgressBar = function (button, id) {
    const { filledDashes, totalDashes } = this.getDashesForButton(id);

    if (totalDashes > 0) {
        const progressBar = this.createProgressBar(filledDashes, totalDashes);
        button.appendChild(progressBar);
    }
};
YourInclusion.prototype.getDashesForButton = function (id) {
    let filledDashes = 0;
    let totalDashes = 0;

    const state = this.stateManager.getState(); 

    switch (id) {
        case 'text-spacing-btn':
            filledDashes = state.textSpacingIncrement || 0;
            totalDashes = 3;
            break;
        case 'line-height-btn':
            filledDashes = state.lineHeightIncrement || 0;
            totalDashes = 3;
            break;
        case 'zoom-toggle-btn':
            filledDashes = state.zoomIncrement || 0;
            totalDashes = 3;
            break;
        case 'cursor-size-btn':
            filledDashes = state.cursorSizeIncrement || 0;
            totalDashes = 4;
            break;
        default:
            filledDashes = 0;
            totalDashes = 0;
            break;
    }

    return { filledDashes, totalDashes };
};
YourInclusion.prototype.createProgressBar = function (filledDashes, totalDashes) {
    const progressBarContainer = document.createElement('div');
    progressBarContainer.classList.add('syi-progress-bar-container');
    const progressBar = document.createElement('div');
    progressBar.classList.add('syi-progress-bar', 'dashed');

    for (let i = 0; i < totalDashes; i++) {
        const dash = document.createElement('div');
        dash.classList.add('dash');
        if (i < filledDashes) {
            dash.classList.add('active'); 
        }
        progressBar.appendChild(dash);
    }

    progressBarContainer.appendChild(progressBar);
    return progressBarContainer;
};
YourInclusion.prototype.updateZoomButtonProgressBar = function (id) {
    const zoomButton = this.shadowRoot.querySelector(`#${id}`);
    if (zoomButton) {
        const existingProgressBar = zoomButton.querySelector('.syi-progress-bar-container');
        if (existingProgressBar) {
            existingProgressBar.remove();
        }
        const { filledDashes, totalDashes } = this.getDashesForButton(id);
        const progressBar = this.createProgressBar(Math.min(filledDashes, totalDashes), totalDashes);
        zoomButton.appendChild(progressBar);
    }
};
YourInclusion.prototype.updateTextSpacingProgressBar = function (buttonId, incrementCount) {
    const button = this.shadowRoot.querySelector(buttonId);
    if (button) {
        const existingProgressBar = button.querySelector('.syi-progress-bar-container');
        if (existingProgressBar) {
            existingProgressBar.remove();
        }

        const totalDashes = 3; 

        const progressBar = this.createProgressBar(Math.min(incrementCount, totalDashes), totalDashes);
        button.appendChild(progressBar);
    }
};
YourInclusion.prototype.updateLineHeightProgressBar = function (buttonId, incrementCount) {
    const button = this.shadowRoot.querySelector(buttonId);
    if (button) {
     
        const existingProgressBar = button.querySelector('.syi-progress-bar-container');
        if (existingProgressBar) {
            existingProgressBar.remove();
        }

        const totalDashes = 3; 

        const progressBar = this.createProgressBar(Math.min(incrementCount, totalDashes), totalDashes);
        button.appendChild(progressBar);
    }
};
YourInclusion.prototype.updateCursorSizeProgressBar = function (buttonId, incrementCount) {
    const button = this.shadowRoot.querySelector(buttonId);
    if (button) {
        const existingProgressBar = button.querySelector('.syi-progress-bar-container');
        if (existingProgressBar) {
            existingProgressBar.remove();
        }
        const totalDashes = 4;  

        const progressBar = this.createProgressBar(Math.min(incrementCount, totalDashes), totalDashes);
        button.appendChild(progressBar) 
    }
};


// Function to create a checkmark from a local SVG file
YourInclusion.prototype.createCheckmarkFromLocal = function (svgPath) {
    const wrapper = document.createElement('div');
    wrapper.className = 'syi-checkmark-wrapper';
    wrapper.style.position = 'absolute';
    wrapper.style.top = '5px';
    wrapper.style.right = '5px';
    wrapper.style.width = '20px';
    wrapper.style.height = '20px'; 
    wrapper.style.borderRadius = '50%';
    wrapper.style.backgroundColor = '#EDEDED'; 
    wrapper.style.display = 'none'; 
    wrapper.style.alignItems = 'center';
    wrapper.style.justifyContent = 'center';
    this.fetchAndAppendSVG(svgPath, wrapper);

    return wrapper;
};




YourInclusion.prototype.createBaseButton = function (id) {
    const button = document.createElement('button');
    button.className = 'syi-toolbox-button';
    button.id = id;
    return button;
};

YourInclusion.prototype.createIconWrapper = function (iconUrl, altText) {
    if (!iconUrl) return null;

    const iconWrapper = document.createElement('div');
    iconWrapper.className = 'icon-wrapper';
    if (iconUrl.endsWith('.svg')) {
        this.fetchAndAppendSVG(iconUrl, iconWrapper);
    } else if (iconUrl.endsWith('.png') || iconUrl.endsWith('.jpg') || iconUrl.endsWith('.jpeg')) {
        const imgIcon = this.createImageIcon(iconUrl, altText);
        iconWrapper.appendChild(imgIcon);
    }

    return iconWrapper;
};

YourInclusion.prototype.fetchAndAppendSVG = function (icon, wrapper) {
    fetch(icon)
        .then(response => response.text())
        .then(svgContent => {
            const tempDiv = document.createElement('div');
            tempDiv.innerHTML = svgContent;

            const svgElement = tempDiv.querySelector('svg');
            if (svgElement) {
                svgElement.classList.add('button-icon'); 
                wrapper.appendChild(svgElement); 
            }
        })
};


YourInclusion.prototype.createImageIcon = function (src, alt) {
    const imgIcon = document.createElement('img');
    imgIcon.src = src;
    imgIcon.alt = alt;
    imgIcon.className = 'button-icon';
    return imgIcon;
};



YourInclusion.prototype.createTextWrapper = function (text) {
    const textWrapper = document.createElement('span');
    textWrapper.className = 'text-wrapper';
    textWrapper.textContent = text;
    return textWrapper;
};


YourInclusion.prototype.createButtonWithSVG = function (id, iconName, style = 'solid') {
    const button = document.createElement('button');
    button.className = 'header-btn';
    button.id = id;

    const icon = document.createElement('img');
    icon.src = `${CONFIG.URLS.BASE_URL}/assets/${iconName}`;

    icon.style.width = '14px';
    icon.style.height = '14px';

    button.appendChild(icon);
    return button;
};


    YourInclusion.prototype.createDiv = function(className, id = ''){
    const attributes = { class: className };
    if (id) attributes.id = id;
    return this.createEle('div', attributes);
}


    YourInclusion.prototype.createImage = function (src, alt, className) {
    return this.createEle('img', { src: src, alt: alt, class: className });
}


    YourInclusion.prototype.createHeading = function (level, text, className = '') {
    return this.createEle(`h${level}`, { class: className }, text);
}


/***  Create Toolbox */
YourInclusion.prototype.createToolbox = async function () {
    const host = document.querySelector('#syi-toolbox-host');

    // Ensure only one shadow root
    if (!host.shadowRoot) {
        const shadow = host.attachShadow({ mode: 'open' });

        const sheet = new CSSStyleSheet();
        const cssText = await fetch("https://yourinclusionweb.fibiweb.com/plugin/toolbar.css").then(res => res.text());
        await sheet.replace(cssText);

        // Fallback for unsupported browsers
        if (!('adoptedStyleSheets' in Document.prototype)) {
            const style = document.createElement('style');
            style.textContent = cssText;
            shadow.appendChild(style);
        } else {
            shadow.adoptedStyleSheets = [sheet];
        }

        const toolbox = this.createDiv('syi-toolbox hidden', 'syi-toolbox');
        const header = await this.createToolboxHeader();
        const body = await this.createToolboxBody();
        toolbox.appendChild(header);
        toolbox.appendChild(body);
        shadow.appendChild(toolbox);

        // Create and return buttons as well
        const sideButton = this.createSideButton();
        document.body.appendChild(sideButton);

        const extra = this.createExtralargeButton();
        document.body.appendChild(extra);

        this.shadowRoot = shadow;
        this.resetButtonStates();

        return { toolbox, sideButton, extra };
    } else {
        console.warn("Shadow root already exists on host.");
        return {};
    }
};

// Function to create the toolbox header
YourInclusion.prototype.createToolboxHeader = function () {
    const header = this.createDiv('syi-toolbox-header');
    const headerLeft = this.createHeaderLeftSection();
    const logo = this.createLogo();
    const title = this.createTitle(language[CONFIG.LANGUAGE]['SITE_TITLE']);
    const headerRight = this.createHeaderRightSection();

    header.appendChild(headerLeft);
    header.appendChild(logo);
    header.appendChild(title);
    header.appendChild(headerRight);

    return header;
};


YourInclusion.prototype.createHeaderLeftSection = function () {
    const headerLeft = this.createDiv('syi-toolbox-header-left');
    headerLeft.style.position = 'relative';
    headerLeft.style.bottom = '28%';

    
    const settingsButton = this.createButtonWithSVG('settings-btn', 'gear.svg', 'solid');
    settingsButton.style.fontSize = '14px';
    settingsButton.querySelector('img').style.filter = 'invert(2)';
    settingsButton.addEventListener('click', () => this.createSettingsPopup());
    headerLeft.appendChild(settingsButton);
    
    const resetButton = this.createButtonWithSVG('reset-btn', 'rotate-left.svg', 'solid');
    resetButton.style.fontSize = '14px';
    resetButton.querySelector('img').style.filter = 'invert(2)';
    resetButton.addEventListener('click', () => this.initResetFeature());
    headerLeft.appendChild(resetButton);
    

    return headerLeft;
};

YourInclusion.prototype.createHeaderRightSection = function () {
    const headerRight = this.createDiv('syi-toolbox-header-right');
    headerRight.style.position = 'relative';
    headerRight.style.bottom = '28%';

     
    const infoButton = this.createButtonWithSVG('info-btn', 'circle-info.svg', 'solid');
    infoButton.style.fontSize = '14px'  
    infoButton.querySelector('img').style.filter = 'invert(2)';
    infoButton.addEventListener('click', () => this.createInfoPopup());
    headerRight.appendChild(infoButton);
    
   
    const closeButton = this.createButtonWithSVG('close-btn', 'xmark.svg', 'solid');
    closeButton.style.fontSize = '14px';
    closeButton.querySelector('img').style.filter = 'invert(1)';
    closeButton.addEventListener('click', () => this.closeToolboxFromButton());
    headerRight.appendChild(closeButton);

    return headerRight;
};
YourInclusion.prototype.createInfoPopup = function () {
    this.closeAllPopups();
    if (document.querySelector('.syi-info-popup')) return;
    const popup = this.createDiv('syi-info-popup');
    const header = this.createDiv('syi-info-popup-header');
    header.innerHTML = `
        <span class="info-popup-title">${language[CONFIG.LANGUAGE]['INFO']}</span>
        <button id="close-info-popup" class="close-popup-btn">
          <img src="${CONFIG.URLS.BASE_URL}/assets/xmark.svg" alt="Close" style="width: 16px; height: 16px; filter: invert(1);">
        </button>
    `;
    const body = this.createDiv('syi-info-popup-body');
    body.innerHTML = `<p>${language[CONFIG.LANGUAGE]['INFO_TEXT']}</p>`;
    popup.appendChild(header);
    popup.appendChild(body);
    document.body.appendChild(popup);
    const closeButton = header.querySelector('#close-info-popup');
    closeButton.addEventListener('click', () => {
        popup.remove();
    });
};

YourInclusion.prototype.createExtralargeButton = function () {
    const button = document.createElement('div');
    button.classList.add('syi-extralargebutton');

    const icon = document.createElement('img');
    icon.src = `${CONFIG.URLS.BASE_URL}/assets/magnifying-glass-plus.svg`; 
    icon.alt = 'Zoom In';
    icon.style.width = '32px'; 
    icon.style.height = '32px';
    icon.style.filter = 'invert(1)'; 
    
    icon.setAttribute('aria-hidden', 'true'); 
    

    button.appendChild(icon);
    button.addEventListener('click', () => {
        event.stopPropagation();
        this.toggleExtralargeToolbox();
    });

    return button; 
};


YourInclusion.prototype.toggleExtralargeToolbox = function () {
    const toolboxBody = document.querySelector('.syi-toolbox-body');
    if (toolboxBody) {
        toolboxBody.classList.toggle('Large-mode');
    }

    const toggleClassForElements = (selector, className) => {
        document.querySelectorAll(selector).forEach(element => {
            element.classList.toggle(className);
        });
    };

    toggleClassForElements('.syi-toolbox-button span', 'Large-mode');
    toggleClassForElements('.syi-toolbox-button', 'Large-mode');
    toggleClassForElements('.syi-toolbox-title', 'Large-mode');
    toggleClassForElements('.syi-font-size-popup', 'Large-mode');
    toggleClassForElements('.syi-font-popup-header', 'Large-mode');
    toggleClassForElements('.syi-font-popup-btn', 'Large-mode');
    toggleClassForElements('.syi-font-popup-display', 'Large-mode');
    toggleClassForElements('.reset-popup-btn', 'Large-mode');
    toggleClassForElements('.syi-contrast-popup-title', 'Large-mode');
    toggleClassForElements('.syi-contrast-custom-colors label', 'Large-mode');
    toggleClassForElements('.syi-contrast-reset-button', 'Large-mode');
    toggleClassForElements('.switch-container p', 'Large-mode');
    toggleClassForElements('.syi-settings-popup h3', 'Large-mode');
    toggleClassForElements('.syi-settings-popup-body label', 'Large-mode');
    toggleClassForElements('.popup-reset', 'Large-mode');
    toggleClassForElements('.corner-svg-icon', 'Large-mode');
    toggleClassForElements('.syi-toolbox-button svg', 'Large-mode');
    toggleClassForElements('.read-aloud-toolbar', 'Large-mode');
    toggleClassForElements('.cursor-label', 'Large-mode');
    toggleClassForElements('.website-label', 'Large-mode');
    toggleClassForElements('.speed-label', 'Large-mode');
    toggleClassForElements('.volume-label', 'Large-mode');
    toggleClassForElements('.keyboard-popup', 'Large-mode');
    toggleClassForElements('.keyboard-popup-body', 'Large-mode');
    toggleClassForElements('.keyboard-popup-header h3', 'Large-mode');

    const isLargeMode = toolboxBody.classList.contains('Large-mode');

    const buttonIcon = document.querySelector('.syi-extralargebutton img');
    if (buttonIcon) {
        if (isLargeMode) {
            buttonIcon.src = `${CONFIG.URLS.BASE_URL}/assets/magnifying-glass-minus.svg`; 
            buttonIcon.alt = 'Zoom Out';
        } else {
            buttonIcon.src = `${CONFIG.URLS.BASE_URL}/assets/magnifying-glass-plus.svg`; 
            buttonIcon.alt = 'Zoom In';
        }
    }
    
    // Store the state in AppState
    this.stateManager.updateState({ isExtraLargeToolboxActive: isLargeMode });
};
  


  
YourInclusion.prototype.closeToolboxFromButton = function () {
    const toolbox = this.shadowRoot.querySelector('.syi-toolbox');
    const extra = document.querySelector('.syi-extralargebutton');
    if (toolbox) {
        toolbox.classList.remove('visible'); 
        extra.style.visibility = 'hidden';
        this.closeAllPopups();
    }
    const popup = this.shadowRoot.querySelector('#read-aloud-toolbar');
    if (popup) {
        popup.remove(); 
    }
    this.toggleSideButtonOnMobile(true);
};


// Function to create the toolbox logo
YourInclusion.prototype.createLogo = function () {
    const logo = document.createElement('img');
    logo.src = `${CONFIG.URLS.BASE_URL}/assets/image.png`;
    logo.alt = 'Logo';
    logo.className = 'syi-toolbox-logo';
    return logo;
};

// Function to create the toolbox title
YourInclusion.prototype.createTitle = function (text) {
    const title = document.createElement('h2');
    title.className = 'syi-toolbox-title';
    title.textContent = text;
    return title;
};


// Function to create the toolbox body with all buttons

YourInclusion.prototype.createToolboxBody = function (selectedLanguage = CONFIG.LANGUAGE) {
    const body = this.createDiv('syi-toolbox-body');

    const buttons = [
        { id: 'blue-filter-btn', textKey: 'BLUE_FILTER', iconClass: `${CONFIG.URLS.BASE_URL}/assets/BlueFilter-1.svg` },
        { id: 'contrast-btn', textKey: 'CONTRAST_MODES', iconClass: `${CONFIG.URLS.BASE_URL}/assets/contrast.svg` },
        { id: 'remove-images-btn', textKey: 'REMOVE_IMAGES', iconClass: `${CONFIG.URLS.BASE_URL}/assets/image-off.svg` },
        { id: 'font-size-btn', textKey: 'FONT_SIZE', iconClass: `${CONFIG.URLS.BASE_URL}/assets/fontsize.svg` },
        { id: 'night-mode-btn', textKey: 'NIGHT_MODE', iconClass: `${CONFIG.URLS.BASE_URL}/assets/mode-night.svg` },
        { id: 'accessible-font-btn', textKey: 'ACCESSIBLE_FONT', iconClass: `${CONFIG.URLS.BASE_URL}/assets/font-1.svg` },
        { id: 'text-spacing-btn', textKey: 'TEXT_SPACING', iconClass: `${CONFIG.URLS.BASE_URL}/assets/ri_text-spacing-2.svg` },
        { id: 'line-height-btn', textKey: 'LINE_HEIGHT', iconClass: `${CONFIG.URLS.BASE_URL}/assets/ri_line-height-1.svg` },
        { id: 'remove-audio-btn', textKey: 'REMOVE_AUDIO', iconClass: `${CONFIG.URLS.BASE_URL}/assets/mdi_mute-1.svg` },
        { id: 'highlight-links-btn', textKey: 'HIGHLIGHT_LINKS', iconClass: `${CONFIG.URLS.BASE_URL}/assets/link-1.svg` },
        { id: 'highlight-headers-btn', textKey: 'HIGHLIGHT_HEADERS', iconClass: `${CONFIG.URLS.BASE_URL}/assets/cil_header-1.svg` },
        { id: 'zoom-toggle-btn', textKey: 'ZOOM_TOGGLE', iconClass: `${CONFIG.URLS.BASE_URL}/assets/zoom-1.svg` },
        { id: 'stop-animations-btn', textKey: 'STOP_ANIMATIONS', iconClass: `${CONFIG.URLS.BASE_URL}/assets/stop-1.svg` },
        { id: 'cursor-size-btn', textKey: 'CURSOR_SIZE', iconClass: `${CONFIG.URLS.BASE_URL}/assets/cursor-1.svg` },
        { id: 'read-aloud-btn', textKey: 'READ_ALOUD', iconClass: `${CONFIG.URLS.BASE_URL}/assets/read-aloud.svg` },
        { id: 'keyboard-navigation-btn', textKey: 'KEYBOARD-NAVIGATION', iconClass: `${CONFIG.URLS.BASE_URL}/assets/keyboard.svg` },
        { id: 'easy-language-btn', textKey: 'EASY-LANGUAGE', iconClass: `${CONFIG.URLS.BASE_URL}/assets/simplify-new.svg` },
        { id: "accessible-add-btn", textKey: 'SCREEN-READER', iconClass: `${CONFIG.URLS.BASE_URL}/assets/screen.svg` },
        { id: 'save-settings-btn', textKey: 'SAVE_SETTINGS', iconClass: `${CONFIG.URLS.BASE_URL}/assets/save-1.svg` },
        { id: 'reset-btn1', textKey: 'RESET', iconClass: `${CONFIG.URLS.BASE_URL}/assets/reset-1.svg` },
        
        
    ];

    buttons.forEach(({ id, textKey, iconClass }) => {
        const buttonDiv = this.createDiv(id || textKey.toLowerCase());
        const buttonText = language[selectedLanguage][textKey] || textKey; 
        const button = this.createButton(id, buttonText, iconClass);
        buttonDiv.appendChild(button);
        body.appendChild(buttonDiv);
    });

    return body;
};

YourInclusion.prototype.initializeProperties = function () {
    this.isFontSizePopupActive = false;
    this.isSettingsPopupActive = false;
    this.isContrastPopupActive = false;
};


  /*** Check the status of each popup flag */
  YourInclusion.prototype.areAllPopupsInactive = function () {
    const state = this.stateManager.getState(); 

    const anyPopupActive = state.isFontSizePopupActive || state.isSettingsPopupActive || state.isContrastPopupActive;
    return !anyPopupActive;
};




/***  Initialize Toolbox */
YourInclusion.prototype.initializeAccessibilityToolbox = async function () {
    let host = document.querySelector('#syi-toolbox-host');
    if (!host) {
        host = document.createElement('div');
        host.id = 'syi-toolbox-host';
        document.body.appendChild(host);
    }

    const { toolbox, sideButton, extra } = await this.createToolbox();

    if (!sideButton || !toolbox || !extra) {
        console.error("Missing elements from createToolbox.");
        return;
    }

    const wrapper = this.createDiv('syi-toolbox-wrapper');
    wrapper.appendChild(sideButton);
    wrapper.appendChild(extra);
    document.body.appendChild(wrapper);

    let visibilityCounter = 0;

    sideButton.addEventListener('click', (event) => {
        event.stopPropagation();
        const isVisible = toolbox.classList.toggle('visible');
        extra.style.visibility = isVisible ? 'visible' : 'hidden';
        extra.style.opacity = isVisible ? '1' : '0';
        this.toggleSideButtonOnMobile(!isVisible);
        if (++visibilityCounter === 1) this.updateToolboxColor();
    });

    document.addEventListener('click', (event) => {
    const path = event.composedPath();  // includes shadow DOM elements

    if (
        toolbox.classList.contains('visible') &&
        this.areAllPopupsInactive() &&
        !path.includes(toolbox) &&
        !path.includes(sideButton)
    ) {
        toolbox.classList.remove('visible');
        extra.classList.remove('visible');
        extra.style.visibility = 'hidden';
        this.toggleSideButtonOnMobile(true);
    }
});


    this.initializeProperties();
    this.listenForControlOne(sideButton);
    this.initSpaUrlChangeWatcher();
    this.loadToolbarStateFromSession();
};




YourInclusion.prototype.listenForControlOne = function (sideButton) {   // To activate the toolbox using Control key and 1
    document.addEventListener('keydown', (event) => {
        if (event.ctrlKey && event.key === '1') {
            event.preventDefault(); 
            sideButton.click(); 
        }
    });
};

 YourInclusion.prototype.createStateManager= function(storageKey = 'AppState') { // To create a statemanger to store state of popups and function
    const defaultState = {
        isFontSizePopupActive: false,
        isSettingsPopupActive: false,
        isContrastPopupActive: false,
        zoomLevel: 1,
        zoomIncrement: 0, 
        textSpacing:0
    };
    if (!localStorage.getItem(storageKey)) {
        localStorage.setItem(storageKey, JSON.stringify(defaultState));
    }

    return {
        storageKey, 
        saveState(state) {
            localStorage.setItem(this.storageKey, JSON.stringify(state));
        },
        getState() {
            try {
                const state = JSON.parse(localStorage.getItem(this.storageKey));
                return state || defaultState;
            } catch (e) {
                console.log('Error parsing state from localStorage:', e);
            }
        },
        updateState(updates) {
            const currentState = this.getState();
            const updatedState = { ...currentState, ...updates };
            
            this.saveState(updatedState);
        },

        
        clearState() {
            localStorage.removeItem(this.storageKey);
        }
    };
}

/***
 * Create Side Button
 */
YourInclusion.prototype.createSideButton = function () {
    const existingSideButton = this.shadowRoot?.querySelector('openToolboxButton'); 
    if (existingSideButton) {
        existingSideButton.remove(); 
    }
    const sideButton = this.createSideButtonElement();
  const checkmark = this.createSideButtonCheckmark(`${CONFIG.URLS.BASE_URL}/assets/tick-white.svg`);
  sideButton.appendChild(checkmark);
    this.makeSideButtonDraggable(sideButton);
    document.body.appendChild(sideButton);
    
    return sideButton; 
};


YourInclusion.prototype.createSideButtonCheckmark = function (svgPath) {
    const wrapper = document.createElement('div');
    wrapper.className = 'syi-side-button-checkmark';
    wrapper.style.position = 'absolute';
    wrapper.style.top = '-4px';
    wrapper.style.right = '-3px'; 
    wrapper.style.width = '24px'; 
    wrapper.style.height = '24px';
    wrapper.style.borderRadius = '50%';
    wrapper.style.backgroundColor = 'rgb(0, 190, 86)';
    wrapper.style.display = 'flex'; 
    wrapper.style.visibility ="hidden"
    wrapper.style.alignItems = 'center';
    wrapper.style.justifyContent = 'center';
    wrapper.style.boxShadow = "-1px 4px 7px 0px rgb(0 0 0 / 35%)";
    this.fetchAndAppendSVG(svgPath, wrapper);
    return wrapper;
};

/***
 * Checkmark for Sidebutton
 */

YourInclusion.prototype.updateSideButtonState = function () {  
    const sideButton = this.shadowRoot.querySelector('#openToolboxButton');

    if (!sideButton) {
        return;
    }
    const isActive = Array.from(document.querySelectorAll('.syi-toolbox-button'))
        .some(button => button.dataset.active === 'true');

    const checkmark = sideButton.querySelector('.syi-side-button-checkmark');

    if (isActive) {
      
        if (checkmark) {
            checkmark.style.visibility = 'visible';
        }
        sideButton.style.border = '2px solid #28a745'; 
    } else {
      
        if (checkmark) {
            checkmark.style.visibility = 'hidden'; 
        }
        sideButton.style.border = 'none';
    }
};




YourInclusion.prototype.createSideButtonElement = function () {
    const sideButton = document.createElement('button');
    sideButton.id = 'openToolboxButton';
    sideButton.className = 'syi-side-button';
    sideButton.setAttribute('aria-label', 'Open Toolbox');
    sideButton.setAttribute('type', 'button');

    const buttonImage = this.createImage(
        `${CONFIG.URLS.BASE_URL}/assets/logoacc.png`,
        'Open Toolbox',
        'syi-side-button-image'
    );

    sideButton.appendChild(buttonImage);
    return sideButton;
};


YourInclusion.prototype.makeSideButtonDraggable = function (sideButton) {
    const shadowRoot = sideButton.getRootNode();
    sideButton.addEventListener('mousedown', (e) => this.startDragging(e, sideButton));
    document.addEventListener('mousemove', (e) => this.dragSideButton(e, sideButton));
    document.addEventListener('mouseup', () => this.stopDragging());
};

YourInclusion.prototype.startDragging = function (event, sideButton) {
    this.startX = event.clientX;
    this.startY = event.clientY;
    this.offsetX = event.clientX - sideButton.offsetLeft;
    this.offsetY = event.clientY - sideButton.offsetTop;
    this.pendingDrag = true;
    this.isDragging = false;
};

YourInclusion.prototype.dragSideButton = function (event, sideButton) {
    const moveX = Math.abs(event.clientX - this.startX);
    const moveY = Math.abs(event.clientY - this.startY);

    if (this.pendingDrag && (moveX > 15 || moveY > 15)) {
        this.isDragging = true;
        this.pendingDrag = false;
        document.body.style.cursor = 'move';
    }

    if (!this.isDragging) return;

    const windowWidth = window.innerWidth;
    const padding = 20;

    let x = event.clientX - this.offsetX;
    x = Math.max(padding, Math.min(x, windowWidth - sideButton.offsetWidth - padding));


    if (x + sideButton.offsetWidth / 2 < windowWidth / 2) {
        x = padding;
    } else {
        x = windowWidth - sideButton.offsetWidth - padding;
    }

    // Keep bottom fixed, remove top styling
    const currentBottom = parseInt(sideButton.style.bottom, 10) || 0;  
    const currentY = window.innerHeight - currentBottom - sideButton.offsetHeight;

   
    sideButton.style.top = ''; 
    sideButton.style.left = `${x}px`;
    sideButton.style.bottom = `${currentBottom}px`;  

    this.updateToolboxPosition(x, currentY, sideButton);
    this.closeAllPopups();
};



YourInclusion.prototype.stopDragging = function () {
    this.pendingDrag = false;
    this.isDragging = false;
    document.body.style.cursor = 'default';
};

YourInclusion.prototype.updateToolboxPosition = function (x, y, sideButton) {
    const toolbox = this.shadowRoot.querySelector('#syi-toolbox');
    if (!toolbox) return;

    const windowWidth = window.innerWidth;
    const windowHeight = window.innerHeight;
    const scrollY = window.scrollY;
    let toolboxLeft = x + sideButton.offsetWidth / 2 - toolbox.offsetWidth / 2;
    let toolboxTop = y - toolbox.offsetHeight - 60;
    toolboxLeft = Math.max(10, Math.min(toolboxLeft, windowWidth - toolbox.offsetWidth - 10));
    toolboxTop = Math.max(scrollY + 10, Math.min(toolboxTop, scrollY + windowHeight - toolbox.offsetHeight - 10));
    const isToolboxOnLeft = toolboxLeft + toolbox.offsetWidth / 2 < windowWidth / 2;
    if (toolboxLeft + toolbox.offsetWidth / 2 < windowWidth / 2) {
        toolbox.style.left = '10px';
        toolbox.style.right = 'auto';
    } else {
        toolbox.style.right = '10px';
        toolbox.style.left = 'auto';
    }

    toolbox.style.top = `${toolboxTop}px`;
    const sideButtonTop = toolboxTop + toolbox.offsetHeight + 10;
    const extralargeButton = document.querySelector('.syi-extralargebutton');
    if (extralargeButton) {
        if (isToolboxOnLeft) {
            extralargeButton.classList.add('toolbar-left');
        } else {
            extralargeButton.classList.remove('toolbar-left');
        }
    }

    // Update popup positions
    this.updatePopupPositions(isToolboxOnLeft);
};



/**
 * Updates the positions of all popups dynamically based on the toolbox location.
 * @param {boolean} isToolboxOnLeft 
 */

YourInclusion.prototype.updatePopupPositions = function (isToolboxOnLeft) {
    if (window.innerWidth <= 768) return;
    const popupConfigs = [
        { selector: '.syi-font-size-popup', left: isToolboxOnLeft ? '28%' : '72%' },
        { selector: '.syi-settings-popup', left: isToolboxOnLeft ? '32%' : '72%' },
        { selector: '.syi-contrast-popup', left: isToolboxOnLeft ? '30%' : '69%' },
    ];

    popupConfigs.forEach(({ selector, left }) => {
        const popup = this.shadowRoot.querySelector(selector);
        if (popup) {
            popup.style.setProperty('left', left, 'important');
        }
    });
}

/***  Blue Filter */
YourInclusion.prototype.initBlueFilter = function () {
    const blueFilterButton = this.shadowRoot.querySelector('#blue-filter-btn');

    if (blueFilterButton) {
        blueFilterButton.addEventListener('click', () => {
            const blueOverlay = document.querySelector('.syi-blue-overlay');

            if (blueOverlay) {
                blueOverlay.remove();
                setTimeout(() => this.saveToolbarStateToSession(), 1000); // added this function to save state
                this.setActiveButton('blue-filter-btn', false);
            } else {
                const newBlueOverlay = this.createDiv('syi-blue-overlay');
                document.documentElement.appendChild(newBlueOverlay);
                newBlueOverlay.classList.add('active');
                this.setActiveButton('blue-filter-btn', true);
                 this.saveToolbarStateToSession(); // added this function to save state
                
            }
        });
    }
};

/*** Remove images */
YourInclusion.prototype.initRemoveImages = function () {
     if (!this.shadowRoot) return;
    const removeImageButton = this.shadowRoot.querySelector('#remove-images-btn');
    if (removeImageButton) {
        removeImageButton.addEventListener('click', () => {
            this.toggleImages(); 
            this.setActiveButton('remove-images-btn'); 
            this.saveToolbarStateToSession(); 
        });
    }
};

YourInclusion.prototype.toggleImages = function () { // Code changed for better reliability
    const images = document.querySelectorAll(
        'img:not(.syi-toolbox-image):not(.syi-side-button-image):not(.syi-toolbox-logo):not(.header-btn img):not(.syi-extralargebutton img):not(.syi-font-size-popup img):not(.read-aloud-toolbar img):not(.syi-settings-popup img):not(#keyboard-navigation-popup img)'
    );

    const bgElements = document.querySelectorAll('*');

    const elementsWithBgImages = Array.from(bgElements).filter(el => {
        const style = getComputedStyle(el);
        return style.backgroundImage && style.backgroundImage.includes('url(');
    });

    const isAnyImageHidden = Array.from(images).some(img =>
        img.classList.contains('syi-hidden-image')
    );

    if (isAnyImageHidden) {
        images.forEach(img => {
            img.classList.remove('syi-hidden-image');
            img.removeAttribute('aria-hidden');
        });

        const allWithBgAttr = document.querySelectorAll('[data-original-bg]');
        allWithBgAttr.forEach(el => {
            const currentStyle = getComputedStyle(el).backgroundImage;
            const originalBg = el.getAttribute('data-original-bg');
            if (originalBg && currentStyle === 'none') {
                el.style.setProperty('background-image', originalBg, 'important');
                el.removeAttribute('data-original-bg');
                el.classList.remove('hidden-bg');
                el.removeAttribute('aria-hidden');
            }
        });

        this.imagesHidden = false;
    } else {
        images.forEach(img => {
            img.classList.add('syi-hidden-image');
            img.setAttribute('aria-hidden', 'true');
        });

        elementsWithBgImages.forEach(el => {
            const currentBg = getComputedStyle(el).backgroundImage;
            if (currentBg && currentBg.includes('url(')) {
                el.setAttribute('data-original-bg', currentBg);
                el.style.setProperty('background-image', 'none', 'important');
                el.classList.add('hidden-bg');
                el.setAttribute('aria-hidden', 'true');
            }
        });

        this.imagesHidden = true;
    }
};


/*** Font size setting PopuP */
YourInclusion.prototype.addFontSizePopup = function () {
    const fontSizeDiv = this.shadowRoot.querySelector('.font-size-btn');
    const toolbox = this.shadowRoot.querySelector('.syi-toolbox-body');

    if (!fontSizeDiv || !toolbox) return;

    this.isFontSizeChanged = false;
    this.isFontSizePopupActive = false;
    this.fontSizeChange = this.fontSizeChange || 0;

    fontSizeDiv.addEventListener('click', () => {
        this.saveToolbarStateToSession();
        let fontSizePopup = this.shadowRoot.querySelector('.syi-font-size-popup');

        if (!fontSizePopup) {
            fontSizePopup = document.createElement('div');
            fontSizePopup.className = 'syi-font-size-popup';

           fontSizePopup.innerHTML = `  
                <div class="syi-font-popup-header">
                    <span class="syi-font-popup-title">${language[CONFIG.LANGUAGE]['FONT_SIZE_SETTINGS']}</span>
                    <button id="close-font-popup" class="close-popup-btn"><img src="${CONFIG.URLS.BASE_URL}/assets/xmark.svg" alt="Close" style="width: 16px; height: 16px; filter: invert(1);"></button> 
                </div>
                <div class="syi-font-popup-content">
                    <button id="decrease-font-btn" class="syi-font-popup-btn" title="${language[CONFIG.LANGUAGE]['DECREASE FONT SIZE']}"><img src="${CONFIG.URLS.BASE_URL}/assets/minus.svg" alt="Close" style="width: 16px; height: 16px; filter: invert(1);"></button>
                    <span id="font-size-display" class="syi-font-popup-display">${this.fontSizeChange}</span>
                    <button id="increase-font-btn" class="syi-font-popup-btn"title="${language[CONFIG.LANGUAGE]['INCREASE FONT SIZE']}"><img src="${CONFIG.URLS.BASE_URL}/assets/plus.svg" alt="Close" style="width: 16px; height: 16px; filter: invert(1);"></button>
                </div>
                <div class="syi-popup-reset" style="padding: 10px;">
                    <button id="reset-font-btn" class="reset-popup-btn">${language[CONFIG.LANGUAGE]['RESET']}</button>
                </div>
            `;

            this.shadowRoot.appendChild(fontSizePopup);

            const decreaseButton = fontSizePopup.querySelector('#decrease-font-btn');
            const increaseButton = fontSizePopup.querySelector('#increase-font-btn');
            const resetButton = fontSizePopup.querySelector('#reset-font-btn');
            const fontSizeDisplay = fontSizePopup.querySelector('#font-size-display');
            const closeButton = fontSizePopup.querySelector('#close-font-popup');

          const pluginRoot = this.shadowRoot.host; 

            const allElements = Array.from(document.body.querySelectorAll('*')).filter(el => {
                return !pluginRoot.contains(el); 
            });
            

            if (!this.originalFontSizes) {
                this.originalFontSizes = new Map();
                allElements.forEach((element) => {
                    const computedStyle = window.getComputedStyle(element);
                    this.originalFontSizes.set(element, parseFloat(computedStyle.fontSize));
                });
            }

            const applyFontSizeChange = () => {
                allElements.forEach((element) => {
                    const originalSize = this.originalFontSizes.get(element);
                    if (originalSize) {
                        const newSize = originalSize + this.fontSizeChange;
                        const clampedSize = Math.min(Math.max(newSize, originalSize - 6), originalSize + 6);
                        element.style.fontSize = `${clampedSize}px`;
                    }
                });
            };

            const updateFontSizeDisplay = () => {
                fontSizeDisplay.textContent = this.fontSizeChange > 0
                    ? `+${this.fontSizeChange}`
                    : `${this.fontSizeChange}`;
                this.isFontSizeChanged = this.fontSizeChange !== 0;
            };

            decreaseButton.addEventListener('click', () => {
                this.saveToolbarStateToSession();
                if (this.fontSizeChange > -6) {
                    this.fontSizeChange -= 1;
                    applyFontSizeChange();
                    updateFontSizeDisplay();
                }
            });

            increaseButton.addEventListener('click', () => {
                this.saveToolbarStateToSession();
                if (this.fontSizeChange < 6) {
                    this.fontSizeChange += 1;
                    applyFontSizeChange();
                    updateFontSizeDisplay();
                }
            });

            resetButton.addEventListener('click', () => {
                this.saveToolbarStateToSession();
                allElements.forEach((element) => {
                    const original = this.originalFontSizes.get(element);
                    if (original) {
                        element.style.fontSize = `${original}px`;
                    }
                });
                this.fontSizeChange = 0;
                updateFontSizeDisplay();
            });

            closeButton.addEventListener('click', () => {
                fontSizePopup.remove();
                this.stateManager.updateState({ isFontSizePopupActive: false });
            });
        }

        // Toggle visibility logic
        if (fontSizePopup.style.display === 'block') {
            fontSizePopup.style.display = 'none';
            this.stateManager.updateState({ isFontSizePopupActive: false });
        } else {
            this.closeAllPopups();
            fontSizePopup.style.display = 'block';
            this.stateManager.updateState({ isFontSizePopupActive: true });

            const toolboxRect = toolbox.getBoundingClientRect();
            fontSizePopup.style.top = `${toolboxRect.top + 20}px`;
            fontSizePopup.style.left = `${toolboxRect.left + 20}px`;
        }

        const isExtraLargeToolboxActive = this.stateManager.getState().isExtraLargeToolboxActive;
        if (isExtraLargeToolboxActive) {
            const toggleClassForElements = (selector, className) => {
                this.shadowRoot.querySelectorAll(selector).forEach(element => {
                    element.classList.add(className);
                });
            };

            toggleClassForElements('.syi-font-size-popup', 'Large-mode');
            toggleClassForElements('.syi-font-popup-header', 'Large-mode');
            toggleClassForElements('.syi-font-popup-btn', 'Large-mode');
            toggleClassForElements('.syi-font-popup-display', 'Large-mode');
            toggleClassForElements('.reset-popup-btn', 'Large-mode');
        }
    });
};



// Apply font size change relative to original font sizes map
YourInclusion.prototype.applyFontSizeChange = function (change) {
  if (!this.originalFontSizes) return;

  this.originalFontSizes.forEach((originalSize, element) => {
    const newSize = originalSize + change;
    const clampedSize = Math.min(Math.max(newSize, originalSize - 6), originalSize + 6);
    element.style.fontSize = `${clampedSize}px`;
  });
};


/*** Function to check the flag and set the button state  */
YourInclusion.prototype.checkFontSizeChangeFlag = function () {
    this.setActiveButton('font-size-btn', this.isFontSizeChanged);
};

/*** Night Mode Feature */
YourInclusion.prototype.initNightModeFeature = function () {
    const nightModeButton = this.shadowRoot.querySelector('#night-mode-btn');
    if (nightModeButton) {
        nightModeButton.addEventListener('click', () => {
            this.toggleNightMode();
            this.saveToolbarStateToSession(); // added this function to save state
        });
    }
    const isNightModeEnabled = localStorage.getItem('syi-nightMode') === 'true';
    document.body.classList.toggle('syi-night-mode', isNightModeEnabled);
    this.setActiveButton('night-mode-btn', isNightModeEnabled);
};

YourInclusion.prototype.toggleNightMode = function () {
    
    const allElements = document.querySelectorAll(':not(button):not(input):not(.syi-toolbox):not(.syi-toolbox *):not(.syi-extralargebutton *):not(.syi-blue-overlay)'); // Extralarge button added 

    
    const isNightModeEnabled = document.body.classList.toggle('syi-night-mode');
    localStorage.setItem('syi-nightMode', isNightModeEnabled);

   
    allElements.forEach(element => {
        if (isNightModeEnabled) {
            element.classList.add('syi-night-mode');
        } else {
            element.classList.remove('syi-night-mode');
        }
    });
    this.setActiveButton('night-mode-btn', isNightModeEnabled);
};

/*** Text Spacing Feature */
YourInclusion.prototype.initTextSpacingFeature = function () {
    const textSpacingButton = this.shadowRoot.querySelector('#text-spacing-btn');
    if (textSpacingButton) {
        textSpacingButton.addEventListener('click', () => {
            this.toggleTextSpacing('text-spacing-btn');
            this.saveToolbarStateToSession(); 
        });
    }
};

YourInclusion.prototype.toggleTextSpacing = function (buttonId) {
    const spacingStates = ['normal', '0.1em', '0.2em', '0.3em'];

    if (this.currentTextSpacingIndex === undefined) {
        this.currentTextSpacingIndex = 0;
    }

    this.currentTextSpacingIndex = (this.currentTextSpacingIndex + 1) % spacingStates.length;
    this.applyTextSpacing(this.currentTextSpacingIndex, buttonId);
    this.stateManager.updateState({
        textSpacingIndex: this.currentTextSpacingIndex
    });
};
YourInclusion.prototype.applyTextSpacing = function (textSpacingIndex, buttonId = 'text-spacing-btn') {
    const spacingStates = ['normal', '0.1em', '0.2em', '0.3em'];
    const spacingLevel = spacingStates[textSpacingIndex];

    const elementsToAdjust = document.querySelectorAll(
        'body *:not(.syi-toolbox):not(.syi-toolbox *):not(.syi-checkmark-wrapper):not(.syi-checkmark-wrapper *):not(#keyboard-navigation-popup):not(.syi-extralargebutton *)'
    );

    elementsToAdjust.forEach(element => {
        element.style.setProperty('letter-spacing', spacingLevel, 'important')  // Added important for better reliability
    });
    this.updateTextSpacingProgressBar("#text-spacing-btn", textSpacingIndex);
    this.setActiveButton(buttonId, spacingLevel !== 'normal');
};





/*** Line Height Feature */
YourInclusion.prototype.initLineHeightFeature = function () {
    const lineHeightButton = this.shadowRoot.querySelector('#line-height-btn');
    if (lineHeightButton) {
        lineHeightButton.addEventListener('click', () => {
            this.toggleLineHeight('line-height-btn');
            this.saveToolbarStateToSession(); // added this function to save state
        });
    }
};


YourInclusion.prototype.toggleLineHeight = function (buttonId) {
    const lineHeightStates = ['normal', '1.5', '2', '2.5'];

    if (this.currentLineHeightIndex === undefined) {
        this.currentLineHeightIndex = 0;
    }

    this.currentLineHeightIndex = (this.currentLineHeightIndex + 1) % lineHeightStates.length;
    this.applyLineHeight(this.currentLineHeightIndex, buttonId);

    // Manage state persistence
    this.stateManager.updateState({
        lineHeightIndex: this.currentLineHeightIndex
    });
};

YourInclusion.prototype.applyLineHeight = function (lineHeightIndex, buttonId = 'line-height-btn') {
    const lineHeightStates = ['normal', '1.5', '2', '2.5'];
    const lineHeightLevel = lineHeightStates[lineHeightIndex];

    const elementsToAdjust = Array.from(document.querySelectorAll('body *'))
        .filter(element => {
            const isExcluded = element.closest('#syi-toolbox, .syi-popup, .syi-header, .syi-button, .syi-checkmark, #keyboard-navigation-popup');
            const hasTextContent = Array.from(element.childNodes).some(node => node.nodeType === Node.TEXT_NODE);
            return !isExcluded && hasTextContent;
        });

    elementsToAdjust.forEach(element => {
        element.style.setProperty('line-height', lineHeightLevel, 'important'); // Added important for better reliability
    });

    this.updateLineHeightProgressBar("#line-height-btn", lineHeightIndex);
    this.setActiveButton(buttonId, lineHeightLevel !== 'normal');
};

/*** Button Active */

YourInclusion.prototype.setActiveButton = function (activeButtonId, isActive = null) {
    const selector = activeButtonId.startsWith('#') ? activeButtonId : `#${activeButtonId}`;
    const button = this.shadowRoot.querySelector(selector)

    if (button) {
        const newState = isActive !== null ? isActive : button.dataset.active !== 'true';
        if (newState) {
            button.classList.add('active-button');
            button.dataset.active = 'true';
            const checkmark = button.querySelector('.syi-checkmark-wrapper');
            if (checkmark) {
                checkmark.style.display = 'flex';  
            }
        } else {
            button.classList.remove('active-button');
            button.dataset.active = 'false';
            const checkmark = button.querySelector('.syi-checkmark-wrapper');
            if (checkmark) {
                checkmark.style.display = 'none';
            }
        }
    }
    this.updateSideButtonState();
};


/***
 * Reset Active button
 */
YourInclusion.prototype.resetButtonStates = function () {
    
    const buttons = document.querySelectorAll('.syi-toolbox-button');
    buttons.forEach((button) => {
        
        button.classList.remove('active-button'); 
        button.removeAttribute('data-active'); 
    });
};

/*** Reset Function */

YourInclusion.prototype.initResetFeature = function () { 
    const resetButtons = this.shadowRoot.querySelectorAll('#reset-btn, #reset-btn1');

    resetButtons.forEach((button) => {
        button.addEventListener('click', () => { 
            this.resetToolbox();
            
        });
    });
};

YourInclusion.prototype.resetToolbox = function () {
    if(this.isEasyLanguageProcessing()){
        return;
    }
    this.clearEasyLang();
    this.closeAllPopups();
    this.removeAllHighlights();
    this.restoreDefaultFontStyles();
    this.removeBlueFilter();
    this.restoreImages();
    this.resetAudioSettings();
    this.resetNightMode();
    this.resetCursorSize();
    this.resetAccessibleFont();
    this.reEnableAnimations();
    this.resetContrastSettings();
    this.resetTextSpacing();
    this.resetLineHeight();
    this.resetZoomLevel();
    this.resetKeyboardNavigation();
    this.resetButtonStates();
    this.resetPopupSettings();
    this.clearStorage();
    this.updateSideButtonState();
    this.resetActiveButtons();
    this.resetReadAloud();
    this.validateAndStartPluginReset();
    this.progressBarReset();
    this.clearAllSelectionHighlight();
    this.resetExtralargeToolbox();
    this.resetAccessibility();
    this.showToast(language[CONFIG.LANGUAGE]['RESET_SETTINGS']);
    
};

YourInclusion.prototype.resetAccessibility = function () {
    const button = this.shadowRoot.querySelector('#accessible-add-btn');
    if (this.accessibilityLabelsAdded && button) {
        button.click();
    }
};

YourInclusion.prototype.resetExtralargeToolbox = function () {
    const toolboxBody = document.querySelector('.syi-toolbox-body');
    if (toolboxBody && toolboxBody.classList.contains('Large-mode')) {
        this.toggleExtralargeToolbox();
    }
};


YourInclusion.prototype.removeAllHighlights = function () {
    document.querySelectorAll('.highlight-links, .highlight-headers, .highlight-images').forEach((el) => {
        el.classList.remove('highlight-links', 'highlight-headers', 'highlight-images');
    });
};

YourInclusion.prototype.restoreDefaultFontStyles = function () {
    const fontPopup = document.querySelector('.syi-font-size-popup');
    const resetButton = fontPopup ? fontPopup.querySelector('.reset-popup-btn') : null;

    if (fontPopup && resetButton) {
        fontPopup.style.display = 'block';
        fontPopup.classList.add('visible');
        resetButton.click();
        setTimeout(() => {
            fontPopup.style.display = 'none';
            fontPopup.classList.remove('visible');
        }, 10); 
    }
};


YourInclusion.prototype.removeBlueFilter = function () {
    const blueOverlay = document.querySelector('.syi-blue-overlay');
    if (blueOverlay) blueOverlay.classList.remove('active');
    this.setActiveButton('blue-filter-btn', false);
};

YourInclusion.prototype.restoreImages = function () {
    const removeImageButton = this.shadowRoot.querySelector('#remove-images-btn');
    if (this.imagesHidden && removeImageButton) {
        removeImageButton.click();
    }
};

YourInclusion.prototype.resetAudioSettings = function () {
    const audioButton = this.shadowRoot.querySelector('#remove-audio-btn');
    if (audioButton) {
        const soundElements = document.querySelectorAll('audio, video');
        const isAlreadyMuted = Array.from(soundElements).every(el => el.muted);
        const isAudioButtonActive = audioButton.classList.contains('active') || audioButton.dataset.active === 'true';
        if (isAudioButtonActive) {
            audioButton.classList.remove('active'); 
            audioButton.dataset.active = 'false';  
        }
        if (isAlreadyMuted) {
            soundElements.forEach(el => el.muted = false);  
        }

    }
};

YourInclusion.prototype.resetNightMode = function () {
    const nightModeButton = this.shadowRoot.querySelector('#night-mode-btn');
    if (document.body.classList.contains('syi-night-mode') && nightModeButton) {
        nightModeButton.click();
    }
};

YourInclusion.prototype.resetCursorSize = function () {
    document.documentElement.style.cursor = 'auto';
    
    const button = this.shadowRoot.querySelector("cursor-size-btn");
    if (button) {
        const iconWrapper = document.createElement("div");
        iconWrapper.classList.add("icon-wrapper");

        fetch(`${CONFIG.URLS.BASE_URL}/assets/cursor-1.svg`)
            .then(response => response.text())
            .then(svgContent => {
                const parser = new DOMParser();
                const svgDoc = parser.parseFromString(svgContent, "image/svg+xml");
                const svgContentElement = svgDoc.querySelector("svg");
                svgContentElement.setAttribute("width", "27px");
                svgContentElement.setAttribute("height", "27px");
                iconWrapper.appendChild(svgContentElement);
                button.innerHTML = '';
                button.appendChild(iconWrapper);
                const label = document.createElement("span");
                label.classList.add("button-label");
                label.textContent = ` ${language[CONFIG.LANGUAGE]['CURSOR_SIZE']}`;
                button.appendChild(label);
                this.updateSvgColor(svgContentElement, this.selectedHeaderColor); 
            })
            .catch(error => console.error("Error fetching SVG:", error));
    }
};



YourInclusion.prototype.resetAccessibleFont = function () {
    document.body.classList.remove('syi-accessible-font');
};

YourInclusion.prototype.reEnableAnimations = function () {
    document.body.classList.remove('disable-animations');
    this.setActiveButton('stop-animations-btn', false);
};

YourInclusion.prototype.resetContrastSettings = function () {
    this.resetContrast();
    this.setActiveButton('contrast-btn', false);
};

YourInclusion.prototype.resetTextSpacing = function () {
    const elements = document.querySelectorAll('body *:not(.syi-toolbox):not(.syi-toolbox *)');
    elements.forEach((element) => {
        element.style.letterSpacing = 'normal';
    });
    this.currentTextSpacingIndex = 0;
    this.setActiveButton('text-spacing-btn', false);
};

YourInclusion.prototype.resetLineHeight = function () {
    const elements = document.querySelectorAll('body *:not(.syi-toolbox):not(.syi-toolbox *)');
    elements.forEach((element) => {
        element.style.lineHeight = 'normal';
    });
    this.currentLineHeightIndex = 0;
    this.setActiveButton('line-height-btn', false);
};

YourInclusion.prototype.resetZoomLevel = function () {
    this.applyZoom(1);
};

YourInclusion.prototype.resetKeyboardNavigation = function () {
    this.setActiveButton('keyboard-navigation-btn', false);
    this.hideKeyboardNavigationPopup();
};

YourInclusion.prototype.resetButtonStates = function () {
    const buttons = document.querySelectorAll('.syi-toolbox-button');
    buttons.forEach((button) => {
        
        button.classList.remove('active-button'); 
        button.removeAttribute('data-active'); 
    });
};

YourInclusion.prototype.resetPopupSettings = function () {
    const defaultSettings = { 
        color: this.selectedHeaderColor  , 
        language: CONFIG.LANGUAGE 
    };

    const shadow = this.shadowRoot;
    if (!shadow) return; 

    // Reset the popup header color
     const header = document.querySelector('.syi-popup-header');
    if (header) {
        header.style.backgroundColor = defaultSettings.color;
    }

    // Reset the color picker value
    const colorPicker = document.querySelector('.syi-color-picker');
    if (colorPicker) {
        const colorPickerInput = colorPicker.querySelector('#color-picker');
        if (colorPickerInput) {
            colorPickerInput.value = defaultSettings.color;
        }
    }

    // Reset the toolbox header color
    const toolboxHeader = document.querySelector('.syi-toolbox-header');
    if (toolboxHeader) {
        toolboxHeader.style.backgroundColor = defaultSettings.color;
    }

    // Reset the icons' colors
    const toolboxIcons = this.shadowRoot.querySelectorAll('#syi-toolbox-body svg');
    toolboxIcons.forEach(svg => {
        svg.style.fill = defaultSettings.color;
        svg.style.stroke = defaultSettings.color;

        const innerElements = svg.querySelectorAll('*');
        innerElements.forEach(inner => {
            inner.style.fill = defaultSettings.color;
            inner.style.stroke = defaultSettings.color;
        });
    });
     this.updateToolboxColor(null, defaultColor);
    // Reset the toolbox buttons
    const toolboxButtons = this.shadowRoot.querySelectorAll('.syi-toolbox-body .syi-toolbox-btn, .syi-toolbox-button');
    toolboxButtons.forEach(button => {
        button.style.backgroundColor = defaultSettings.color;
        button.style.borderColor = defaultSettings.color;
        button.style.color = defaultSettings.color;
    });

    // Reset the language selector
    const languageSelect = this.shadowRoot.querySelector('#language-select');
    if (languageSelect) {
        languageSelect.value = defaultSettings.language;
    }

    // Reset the CSS variable
    document.documentElement.style.setProperty('--bg-color', defaultSettings.color, 'important');
};

YourInclusion.prototype.clearStorage = function () {
    localStorage.clear();
    sessionStorage.clear();
};
YourInclusion.prototype.resetReadAloud = function () {
    this.disableDefaultClickToRead();
    this.disableCursorReadAloud();
    this.stopReadAloud();


    const toolbar = this.shadowRoot.querySelector('#read-aloud-toolbar');
    if (toolbar) {
        toolbar.remove();
    }

    const readAloudButton = this.shadowRoot.querySelector('#read-aloud-btn'); 
    if (readAloudButton) {
        this.setActiveButton(readAloudButton.id, false);
    }

    this.isReadAloudActive = false;
    this.isCursorReadAloudActive = false;
    this.currentSpeed = 1; 
    this.currentVolume = 1; 
    localStorage.setItem('readAloudActive', false);
};

YourInclusion.prototype.resetActiveButtons = function () {
    const buttons = document.querySelectorAll('.syi-toolbox-button');
    buttons.forEach(button => {
        button.classList.remove('active-button');
        button.dataset.active = 'false';

        const checkmark = button.querySelector('.syi-checkmark-wrapper');
        if (checkmark) {
            checkmark.style.display = 'none';
        }
    });
    this.updateSideButtonState();
};
YourInclusion.prototype.progressBarReset = function (){
    this.updateZoomButtonProgressBar('zoom-toggle-btn');
    this.updateTextSpacingProgressBar('text-spacing-btn', 0);
    this.updateLineHeightProgressBar('line-height-btn', 0);
    this.updateCursorSizeProgressBar('cursor-size-btn', 0);
};


/*** Contrast Mode */

YourInclusion.prototype.initContrastFeature = function () {
    const contrastButton = this.shadowRoot.querySelector('#contrast-btn');
    
    if (contrastButton) {
        contrastButton.addEventListener('click', () => { 
            const existingPopup = document.querySelector('#syi-contrast-popup');

            if (existingPopup) {
                existingPopup.remove(); 
                this.resetContrast();
                this.stateManager.updateState({ isContrastPopupActive: false });     
            } else {
                this.createContrastPopup(); 
            }
        });
    }
};


YourInclusion.prototype.createContrastPopup = function () {
    this.closeAllPopups(); 

    const existingPopup = this.shadowRoot.querySelector('#syi-contrast-popup');
    if (existingPopup) {
        existingPopup.remove();
        this.isContrastPopupActive = false;
        this.stateManager.updateState({ isContrastPopupActive: false });
        return;
    }

    const popup = document.createElement('div');
    popup.id = 'syi-contrast-popup';
    popup.className = 'syi-contrast-popup'; 

    const header = this.createContrastPopupHeader(language[CONFIG.LANGUAGE]['CONTRAST'], () => {
        popup.remove(); 
        this.isContrastPopupActive = false;
    });
    popup.appendChild(header);

    const body = document.createElement('div');
    body.className = 'syi-contrast-popup-body';

    this.addPresetModes(body);
    this.addCustomColorControls(body);

    const resetButton = document.createElement('button');
    resetButton.className = 'syi-contrast-reset-button';
    resetButton.textContent = language[CONFIG.LANGUAGE]['RESET_CONTRAST'];
    resetButton.addEventListener('click', () => this.resetContrast());
    body.appendChild(resetButton);

    const closeButton = document.createElement('button');
    closeButton.className = 'syi-contrast-close-button';
    closeButton.innerHTML = `<img src="${CONFIG.URLS.BASE_URL}/assets/xmark.svg" alt="Close" style="width: 16px; height: 16px; filter: invert(1);">`;
    closeButton.addEventListener('click', (event) => { 
        event.stopPropagation(); 
        popup.remove();
        this.saveToolbarStateToSession(); 
        this.stateManager.updateState({ isContrastPopupActive: false });       
    });
    body.appendChild(closeButton);

    popup.appendChild(body);

    const toolbox = this.shadowRoot.querySelector('.syi-toolbox');
    if (toolbox) {
        const toolboxRect = toolbox.getBoundingClientRect();
        const popupWidth = 400;

        popup.style.top = `${toolboxRect.top + window.scrollY}px`;
        popup.style.left = (toolboxRect.left < window.innerWidth / 2)
            ? `${toolboxRect.right + 10}px`
            : `${toolboxRect.left - popupWidth - 10}px`;
    }

    this.shadowRoot.appendChild(popup);

    const isToolboxOnLeft = this.determineToolboxPosition(popup);
    this.updatePopupPositions(isToolboxOnLeft);

    this.stateManager.updateState({ isContrastPopupActive: true });

    const isExtraLargeToolboxActive = this.stateManager.getState().isExtraLargeToolboxActive;
    if (isExtraLargeToolboxActive) {
        const toggleClassForElements = (selector, className) => {
            this.shadowRoot.querySelectorAll(selector).forEach(element => {
                element.classList.add(className);
            });
        };

        toggleClassForElements('.syi-contrast-popup-title', 'Large-mode');
        toggleClassForElements('.syi-contrast-custom-colors label', 'Large-mode');
        toggleClassForElements('.syi-contrast-reset-button', 'Large-mode');
        toggleClassForElements('.switch-container p', 'Large-mode');
    }
};

YourInclusion.prototype.createContrastPopupHeader = function (titleText, closeCallback) {
    const header = document.createElement('div');
    header.className = 'syi-contrast-popup-header'; 


    const title = document.createElement('h3');
    title.className = 'syi-contrast-popup-title'; 
    title.textContent = titleText;
    header.appendChild(title);

    return header;
};

YourInclusion.prototype.addPresetModes = function (container) {
    const switchContainer = document.createElement('div');
    switchContainer.className = 'switch-container';

    const label = document.createElement('p');
    label.textContent = language[CONFIG.LANGUAGE]['UNCOLORED_DISPLAY'];
    label.style.color = "#333333";
    label.style.fontWeight = 'bold';
    switchContainer.appendChild(label);

    const checkbox = document.createElement('input');
    checkbox.type = 'checkbox';
    checkbox.className = 'mz-switch-rounded';
    checkbox.id = 'mz-switch-rounded';

    const switchLabel = document.createElement('label');
    switchLabel.setAttribute('for', 'mz-switch-rounded');
    switchLabel.className = 'switch-label';

    // Check if <html> has grayscale class
    if (document.documentElement.classList.contains('grayscale')) {
        checkbox.checked = true;
    }

    switchContainer.appendChild(checkbox);
    switchContainer.appendChild(switchLabel);

    checkbox.addEventListener('change', (e) => {
        const isChecked = e.target.checked;
        this.toggleContrastMode(isChecked ? 'grayscale' : 'default', e.target);
    });

    container.appendChild(switchContainer);
    this.saveToolbarStateToSession();
};

YourInclusion.prototype.contrastModeActive = false;

YourInclusion.prototype.addCustomColorControls = function (container) {
    const customColorsSection = document.createElement('div');
    customColorsSection.className = 'syi-contrast-custom-colors';

    const predefinedColors = ['#F0F0F0', '#000000', '#F0E68C', '#ADD8E6', '#FFB6C1'];

    const bgLabel = document.createElement('label');
    bgLabel.textContent = language[CONFIG.LANGUAGE]['BACKGROUND'];

    const bgColorContainer = document.createElement('div');
    bgColorContainer.className = 'syi-color-picker-container';

    predefinedColors.forEach((color) => {
        const colorButton = document.createElement('button');
        colorButton.className = 'color-button';
        colorButton.style.backgroundColor = color;

        colorButton.addEventListener('click', () => {
            this.applyBackgroundColor(color);
            this.updateContrastFlag(true);
        });

        bgColorContainer.appendChild(colorButton);
    });

    const bgColorPicker = document.createElement('input');
    bgColorPicker.type = 'color';
    bgColorPicker.id = 'bg-color-picker';
    bgColorPicker.style.padding = "0";
    bgColorPicker.style.width = "revert";

    bgColorPicker.addEventListener('input', () => {
        const selectedColor = bgColorPicker.value;
        this.applyBackgroundColor(selectedColor);
        this.updateContrastFlag(true);
    });

    bgColorContainer.appendChild(bgColorPicker);
    customColorsSection.appendChild(bgLabel);
    customColorsSection.appendChild(bgColorContainer);

    const textLabel = document.createElement('label');
    textLabel.textContent = language[CONFIG.LANGUAGE]['TEXT_COLOR'];

    const textColorContainer = document.createElement('div');
    textColorContainer.className = 'syi-color-picker-container';

    predefinedColors.forEach((color) => {
        const colorButton = document.createElement('button');
        colorButton.className = 'color-button';
        colorButton.style.backgroundColor = color;
        colorButton.addEventListener('click', () => {
            this.applyCustomTextColor(color);
            this.updateContrastFlag(true);
        });
        textColorContainer.appendChild(colorButton);
    });

    const textColorPicker = document.createElement('input');
    textColorPicker.type = 'color';
    textColorPicker.id = 'text-color-picker';
    textColorPicker.style.padding = "0";
    textColorPicker.style.width = "revert";

    textColorPicker.addEventListener('input', () => {
        this.applyCustomTextColor(textColorPicker.value);
        this.updateContrastFlag(true);
    });

    textColorContainer.appendChild(textColorPicker);

    customColorsSection.appendChild(textLabel);
    customColorsSection.appendChild(textColorContainer);

    container.appendChild(customColorsSection);
};

YourInclusion.prototype.applyBackgroundColor = function (color) { 
    const elements = document.querySelectorAll(
        'body *:not(button):not(input):not(.syi-toolbox, .syi-toolbox *):not(.syi-contrast-popup, .syi-contrast-popup *):not(.syi-blue-overlay):not(.syi-extralargebutton):not(img):not(svg):not(video):not(.fa-2x):not(.fa-magnifying-glass-plus):not(.fa-solid)'
    );

    elements.forEach((element) => {
        element.style.background = color;
        element.style.backgroundColor = color;
    });
  this.injectGlobalBackgroundColor(color); // Added this function to inject global background color
    this.customBackgroundColor = color;
    this.saveToolbarStateToSession(); // Added this function to save state
    

};
YourInclusion.prototype.injectGlobalBackgroundColor = function (color) { // Added this function to inject global background color
    const id = 'yourinclusion-bg-style';
    let style = this.shadowRoot.querySelector(id);
    
    if (!style) {
        style = document.createElement('style');
        style.id = id;
        document.head.appendChild(style);
    }

    style.textContent = `
        app-compliant-tab, 
    app-compliant-tab *, 
    app-compliant-tab-table,
    app-compliant-tab-table *,
    input, 
    input[type="text"], 
    input[type="search"], 
    input[type="email"], 
    textarea {
        background-color: ${color} !important;
    }
    `;
};

YourInclusion.prototype.applyCustomTextColor = function (color) {
    if (color) {
        const excludeToolbarAndPopup = (element) => {
            return (
                !element.closest('.syi-toolbox') && 
                !element.closest('.syi-contrast-popup') 
            );
        };

       
        const textElements = document.querySelectorAll(
            'p, h1, h2, h3, h4, h5, h6, span, li, a,label,div' // added div also
        );

        textElements.forEach((element) => {
            if (excludeToolbarAndPopup(element)) {
                element.style.color = color; 
            }
        });

        this.customTextColor = color; 
        this.saveToolbarStateToSession(); // added this function to save state
    }
};
YourInclusion.prototype.injectGlobalGrayscaleStyle = function () {
    if (document.getElementById('yourinclusion-global-style')) return;

    const style = document.createElement('style');
    style.id = 'yourinclusion-global-style';
    style.textContent = `
        html.grayscale, body.grayscale {
            filter: grayscale(100%) !important;
        }
    `;
    document.head.appendChild(style);
};
YourInclusion.prototype.resetContrast = function () {
    // Remove grayscale class from <html> and <body>
    document.documentElement.classList.remove('grayscale');
    document.body.classList.remove('grayscale');

    // Remove other contrast classes and inline styles
    document.body.classList.remove('bright-contrast', 'reverse-contrast');
    document.body.style.background = '';
    document.body.style.backgroundColor = '';
    document.body.style.color = '';

    // Clear custom background and text color values
    this.customBackgroundColor = null;
    this.customTextColor = null;

    const bgColorPicker = this.shadowRoot.querySelector('#syi-bg-color-picker');
    const textColorPicker = this.shadowRoot.querySelector('#syi-text-color-picker');
    if (bgColorPicker) bgColorPicker.value = '';
    if (textColorPicker) textColorPicker.value = '';

    // Remove styles from content
    const allElements = document.querySelectorAll(
        '*:not(.syi-toolbox):not(.syi-toolbox *):not(.syi-contrast-popup):not(.syi-contrast-popup *)'
    );
    allElements.forEach((element) => {
        element.style.background = '';
        element.style.backgroundColor = '';
        element.style.color = '';
    });

    // Remove injected global background style
    const injectedStyle = this.shadowRoot.querySelector('#yourinclusion-bg-style');
    if (injectedStyle) injectedStyle.remove();

    // Also remove grayscale style if still present
    const globalStyle = document.getElementById('yourinclusion-global-style');
    if (globalStyle && !document.querySelector('.grayscale')) {
        // Optional: remove style or just ensure the class is removed
        // document.head.removeChild(globalStyle);
    }

    // Uncheck the grayscale toggle if present
    const checkbox = this.shadowRoot.querySelector('#mz-switch-rounded');
    if (checkbox) {
        checkbox.checked = false;
    }

    this.updateContrastFlag(false);
    this.saveToolbarStateToSession();
};

YourInclusion.prototype.toggleContrastMode = function (mode, target) {
    const html = document.documentElement;

    if (mode === 'grayscale') {
        html.classList.add('grayscale');
    } else {
        html.classList.remove('grayscale');
    }
    this.saveToolbarStateToSession();
};



YourInclusion.prototype.updateContrastButtonStates = function (clickedButton, isActive) {
    const buttons = document.querySelectorAll('.syi-contrast-mode-button');
    buttons.forEach((button) => {
        if (button === clickedButton && !isActive) {
            button.classList.add('active');
        } else {
            button.classList.remove('active');
        }
    });
};

YourInclusion.prototype.updateContrastFlag = function (state) {
    this.contrastModeActive = state;
    this.checkContrastFlagAndSetButton();
};

YourInclusion.prototype.checkContrastFlagAndSetButton = function () {
    this.setActiveButton('contrast-btn', this.contrastModeActive);
};


YourInclusion.prototype.setContrastMode = function (savedState) {
    if (!savedState) return;

    const { contrastMode, bgColor, textColor } = savedState;

    if (contrastMode) {
        document.body.classList.add(contrastMode);
    }

    if (bgColor) {
        document.body.style.backgroundColor = bgColor;
    }

    if (textColor) {
        const textElements = document.querySelectorAll(
            'p, h1, h2, h3, h4, h5, h6, span, li, a,label, button, input, textarea'
        );
        textElements.forEach((element) => {
            element.style.color = textColor;
        });
    }
};


// Save Function

// Save Toolbar State
YourInclusion.prototype.initSaveFeature = function () {
    const saveButton = this.shadowRoot.querySelector('#save-settings-btn');
    if (saveButton) {
        saveButton.addEventListener('click', () => {
            this.saveToolbarState();
        });
    }
};

YourInclusion.prototype.saveToolbarStateToSession = function () {  // Another function to save state so more relability when moving between pages
    if (!this.hasDelayedSaveDone) {
        this.hasDelayedSaveDone = true;
        // Delay the first save by 1 second
        setTimeout(() => {
            this.saveToolbarStateGeneric('session');
        }, 1000);
    } else {
        // Save immediately for all subsequent calls
        this.saveToolbarStateGeneric('session');
    }
};


YourInclusion.prototype.saveToolbarState = function () { // Another function to save state so more relability when moving between pages
    this.saveToolbarStateGeneric('local');
};

YourInclusion.prototype.saveToolbarStateGeneric = function (storageType = 'local') {
    const currentState = this.stateManager.getState();
    const isExtraLargeToolboxActive = currentState.isExtraLargeToolboxActive || false;

    const state = {
        easyLangButtonEnabled: this.easyLangButtonEnabled,
        blueFilterActive: document.querySelector('.syi-blue-overlay')?.classList.contains('active') || false,
        imagesHidden: this.imagesHidden || false,
        isMuted: this.isMuted || false,
        currentFontSize: this.getCurrentFontSize(),
        originalFontSize: this.originalFontSize || this.getCurrentFontSize(),
        fontSizeChange: this.fontSizeChange || 0,
        nightModeActive: document.body.classList.contains('syi-night-mode') || false,
        zoomLevel: currentState.zoomLevel || 1,
        textSpacingIndex: this.currentTextSpacingIndex || 0,
        lineHeightIndex: this.currentLineHeightIndex || 0,
        cursorSizeIndex: this.currentCursorSizeIndex || 0,
        accessibleFont: document.body.classList.contains('syi-accessible-font') || false,
        animationsDisabled: document.body.classList.contains('disable-animations') || false,
        contrastMode: this.getContrastMode(),
        customBackgroundColor: this.customBackgroundColor || null,
        customTextColor: this.customTextColor || null,
        activeButtons: this.getActiveButtons(),
        highlightedLinks: document.querySelector('.highlight-links') !== null,
        highlightedHeaders: document.querySelector('.highlight-headers') !== null,
        selectedHeaderColor: localStorage.getItem('popupHeaderColor') || null,
        popupLanguage: CONFIG.LANGUAGE || 'en-US',
        popupColor: this.shadowRoot.querySelector('#syi-color-picker')?.value || this.selectedHeaderColor,
        isExtraLargeToolboxActive: isExtraLargeToolboxActive,
        accessibilityLabelsAdded: this.accessibilityLabelsAdded || false
    };

    const storage = storageType === 'session' ? sessionStorage : localStorage;
    storage.setItem('toolbarState', JSON.stringify(state));                         // Save the state to the specified storage type

    if (storageType === 'local') {
        this.showToast(language[CONFIG.LANGUAGE]['SAVED_SETTINGS']);
    }
};


YourInclusion.prototype.showToast = function (message) {
    const existingToast = document.querySelector('.syi-toast-message');
    if (existingToast) {
        existingToast.remove();
    }

    let toast = document.createElement('div');
    toast.classList.add('syi-toast-message');
    toast.innerText = message;

    document.body.appendChild(toast);
    setTimeout(() => {
        toast.classList.add('hide');
        setTimeout(() => toast.remove(), 500);
    }, 5000);
};

YourInclusion.prototype.initUrlChangeWatcher = function () {  // New Function to watch URL changes for better reliability moving between pages
    let lastUrl = location.href;

    const checkUrlChange = () => {
        const currentUrl = location.href;
        if (currentUrl !== lastUrl) {
            lastUrl = currentUrl;
            this.loadToolbarStateFromSession(); 
        }
    };

    const originalPushState = history.pushState;
    const originalReplaceState = history.replaceState;

    history.pushState = function (...args) {
        originalPushState.apply(this, args);
        checkUrlChange();
    };

    history.replaceState = function (...args) {
        originalReplaceState.apply(this, args);
        checkUrlChange();
    };

 
    window.addEventListener('popstate', checkUrlChange);
    setInterval(checkUrlChange, 500); 
};

YourInclusion.prototype.initSpaUrlChangeWatcher = function () {
    let lastUrl = location.href;

    const checkUrlChange = () => {
        const currentUrl = location.href;
        if (currentUrl !== lastUrl) {
            lastUrl = currentUrl;

            setTimeout(() => {
                this.loadToolbarStateFromSession();


                // Restart read aloud if active
                if (this.isReadAloudActive) {
                    this.currentContentIndex = 0;
                    this.currentWordIndex = 0;
                    this.stopAllReadAloud();
                    this.enableDefaultClickToRead();
                    this.prepareContentToRead();
                    const currentElement = this.contentToRead?.[0];
                    if (currentElement) {
                        currentElement.scrollIntoView({ behavior: 'smooth', block: 'center' });
                    }
                }
            }, 1000); // Allow time for DOM to render
        }
    };
    

    const wrapHistoryMethod = (methodName) => {
        const original = history[methodName];
        history[methodName] = function (...args) {
            const result = original.apply(this, args);
            checkUrlChange();
            return result;
        };
    };

    wrapHistoryMethod('pushState');
    wrapHistoryMethod('replaceState');
    window.addEventListener('popstate', checkUrlChange);

    // Periodic fallback (optional)
    setInterval(checkUrlChange, 500);
};


// Load Toolbar State
YourInclusion.prototype.loadToolbarState = function () { //New Function to watch URL changes for better reliability moving between pages
    this.loadToolbarStateGeneric('local');
};

YourInclusion.prototype.loadToolbarStateFromSession = function () {
        this.loadToolbarStateGeneric('session');
    
};

YourInclusion.prototype.loadToolbarStateGeneric = function (storageType = 'local') {
    const storage = (storageType === 'session') ? sessionStorage : localStorage;
    const savedState = JSON.parse(storage.getItem('toolbarState')) || null;

    if (!savedState) { 
        return;
    }
// Restore Read Aloud State
const isReadAloudActive = localStorage.getItem('readAloudActive') === 'true';
if (isReadAloudActive) {
    this.isReadAloudActive = true;

    // Show the read aloud toolbar if not already present
    let toolbar = this.shadowRoot.querySelector('#read-aloud-toolbar');
    if (!toolbar) {
        this.createReadAloudToolbar();
    } else {
        toolbar.classList.remove('hidden');
    }

    this.setActiveButton('read-aloud-btn', true); 
}
     // Restore Accessible screen reader

    if (savedState.accessibilityLabelsAdded) {  // Code changed for better reliability
  let retryCount = 0;
  const maxRetries = 10;
  const retryInterval = 500; // ms

  const tryClickButton = () => {
    const accessibilityLabelsAddedButton = this.shadowRoot.querySelector('#accessible-add-btn');
    if (accessibilityLabelsAddedButton) {
      accessibilityLabelsAddedButton.click();
    } else if (retryCount < maxRetries) {
      retryCount++;
      setTimeout(tryClickButton, retryInterval);
    } 
  };

  tryClickButton();
}


    // Easy Language
     if (savedState.easyLangButtonEnabled) {
        this.easyLangButtonEnabled = true;
        this.setActiveButton('easy-language-btn', true);
    }
    
    // Restore Blue Filter  // Code changed for better reliability
setTimeout(() => {
    const savedState = JSON.parse(sessionStorage.getItem('toolbarState') || '{}');

    const blueOverlay = document.querySelector('.syi-blue-overlay.active');
    const blueFilterButton = this.shadowRoot.querySelector('#blue-filter-btn');
    const activeButtons = savedState.activeButtons || [];

    const shouldActivateBlueFilter =
        (savedState.blueFilterActive || activeButtons.includes('blue-filter-btn'));

    if (shouldActivateBlueFilter && !blueOverlay && blueFilterButton) {
      
        blueFilterButton.click();

        // Retry after 500ms if it didn't work
        setTimeout(() => {
            const overlayAfterRetry = document.querySelector('.syi-blue-overlay.active');
            if (!overlayAfterRetry) {
               
                blueFilterButton.click();
            }
        }, 500);
    }
}, 1000);





     // Restore Extra Large Toolbox Mode
     if (savedState.isExtraLargeToolboxActive) {
        this.toggleExtralargeToolbox(); 
        const extraLargeCheckbox = this.shadowRoot.querySelector('#extra-large-toolbox-checkbox');
        if (extraLargeCheckbox) {
            extraLargeCheckbox.checked = true;
        }
    }
    // Restore Image Visibility
    if (savedState.imagesHidden) {
        this.toggleImages(); 
        this.setActiveButton('remove-images-btn', true);
    }

    // Restore Audio Mute State
    const audioButton = this.shadowRoot.querySelector('#remove-audio-btn');

    if (audioButton) {
        const soundElements = document.querySelectorAll('audio, video');
        const isAlreadyMuted = Array.from(soundElements).every(el => el.muted);
        const toolbarState = window.toolbarState || {};
        const activeButtons = toolbarState.activeButtons || []; 

        const isAudioButtonInToolbar = activeButtons.includes('remove-audio-btn');

    if (isAudioButtonInToolbar) {
            const isAudioButtonActive = audioButton.classList.contains('active') || audioButton.dataset.active === 'true';
            if (!isAudioButtonActive && !isAlreadyMuted) {
                audioButton.click();
            }
        }
    }
     // Restore Highlight Links
     if (savedState.highlightedLinks) {
        this.highlightContent('links');
        this.setActiveButton('highlight-links-btn', true);
    }

    // Restore Highlight Headers
    if (savedState.highlightedHeaders) {
        this.highlightContent('headers');
        this.setActiveButton('highlight-headers-btn', true);
    }
    
    // Restore Night Mode 

    if (savedState.nightModeActive) {  // Code changed for better reliability
    let retries = 5;
    const retryDelay = 1000;

    const applyNightMode = () => {
        const nightModeButton = this.shadowRoot.querySelector('#night-mode-btn');

        if (nightModeButton) {
            nightModeButton.click();
            setTimeout(() => {
                const isApplied = document.body.classList.contains('syi-night-mode');
                if (!isApplied && retries > 0) {
                    retries--;
                    applyNightMode(); 
                }
            }, 300);
        } else if (retries > 0) {
            retries--;
            setTimeout(applyNightMode, retryDelay);
        }
    };

    setTimeout(applyNightMode, 2000); 
}
    // Restore Zoom Level
  if (savedState.zoomLevel) {
    this.zoomStates = this.zoomStates || [1, 1.1, 1.2, 1.3];

    const zoomLevel = parseFloat(savedState.zoomLevel);
    const zoomIndex = this.zoomStates.indexOf(zoomLevel);

    if (zoomIndex !== -1) {
        this.zoomIndex = zoomIndex;
    } else {
        this.zoomIndex = 0; 
    }
    this.applyZoom(zoomLevel);
    this.setActiveButton('zoom-toggle-btn', zoomLevel !== 1);
    this.updateZoomButtonProgressBar('zoom-toggle-btn');
}



    // Restore Text Spacing
    if (typeof savedState.textSpacingIndex !== 'undefined') {
        this.currentTextSpacingIndex = savedState.textSpacingIndex; 
        this.applyTextSpacing(this.currentTextSpacingIndex, 'text-spacing-btn'); 
    }

   // Restore Line Height
   if (typeof savedState.lineHeightIndex !== 'undefined') {
    this.currentLineHeightIndex = savedState.lineHeightIndex; 
    this.applyLineHeight(this.currentLineHeightIndex, 'line-height-btn'); 
}


    // Restore Cursor Size
    if (typeof savedState.cursorSizeIndex !== 'undefined') {
        this.currentCursorSizeIndex = savedState.cursorSizeIndex - 1; 
        this.toggleCursorSize('cursor-size-btn');
    }
    


    // Restore Font Size Logic
     if (savedState.fontSizeChange && savedState.fontSizeChange !== 0) {
    this.fontSizeChange = savedState.fontSizeChange;

    const allElements = document.body.querySelectorAll(
        '*:not(.syi-toolbox):not(.syi-toolbox *):not(.font-size-popup):not(.syi-font-size-popup *):not(.syi-toolbox label)'
    );
    this.setActiveButton('zoom-font-size-btn');

    allElements.forEach((element) => {
        const computedStyle = window.getComputedStyle(element);
        const originalSize = parseFloat(computedStyle.fontSize);
        const newSize = originalSize + this.fontSizeChange;
        const clampedSize = Math.min(Math.max(newSize, originalSize - 6), originalSize + 6);
        element.style.fontSize = `${clampedSize}px`;
    });
}
   

    // Restore Animations
    if (savedState.animationsDisabled) {
        document.body.classList.add('disable-animations');
        this.setActiveButton('stop-animations-btn', true);
    }

      // Restore Highlighted Links and Headers
   if (savedState.highlightedButtons) {  //Retry for better reliability
    const maxRetries = 5;
    let retryCount = 0;

    const tryHighlightButtons = () => {
        let allApplied = true;

        savedState.highlightedButtons.forEach((buttonId) => {
            const type = buttonId.includes('links') ? 'links' : 'headers';
            const alreadyApplied = document.body.classList.contains(`syi-highlight-${type}`);

            if (!alreadyApplied) {
                this.highlightContent(type);
                this.setActiveButton(buttonId, true);
                allApplied = false; // May need retry
            }
        });

        if (!allApplied && retryCount < maxRetries) {
            retryCount++;
            setTimeout(tryHighlightButtons, 400);
        }
    };

    tryHighlightButtons();
}


   // Restore Contrast Mode
if (savedState.contrastMode) {
    document.documentElement.classList.add(savedState.contrastMode);
}

   // Restore background color
   if (savedState.customBackgroundColor) {
    this.applyBackgroundColor(savedState.customBackgroundColor);
}

    // Restore accessible font state  //Added a check for better reliability
   if (savedState.accessibleFont) {
    const isFontAlreadyApplied = document.body.classList.contains('syi-accessible-font');

    if (!isFontAlreadyApplied) {
        const fontToggleButton = this.shadowRoot.querySelector('#accessible-font-btn');
        if (fontToggleButton) {
            fontToggleButton.click();
        }
    }
}
  // Restore Custom Text Color
  if (savedState.customTextColor) {
     const color = savedState.customTextColor; 
    const textElements = document.querySelectorAll(
        'p, h1, h2, h3, h4, h5, h6, span, li, a, label, button, input, textarea:not(.syi-toolbox):not(.syi-toolbox *)'
    );

    textElements.forEach((element) => {
        if (!element.closest('.syi-toolbox')) { 
            element.style.color = savedState.customTextColor; 
        }
    });
     this.customTextColor = color;
     if (storageType === 'session') {
            this.saveToolbarStateToSession();
        }
}


    // Activate Saved Buttons
    if (Array.isArray(savedState.activeButtons)) {
        savedState.activeButtons.forEach((buttonId) => this.setActiveButton(buttonId, true));
    }

    //Settings Popup save 
    if (savedState.popupLanguage) {
        CONFIG.LANGUAGE = savedState.popupLanguage;
        this.updateToolbarLanguage();
    }

 // Restore Popup Color
 if (savedState.popupColor) {
    const colorPicker = this.shadowRoot.querySelector('#syi-color-picker');
    if (colorPicker) {
        colorPicker.value = savedState.popupColor;
    }

    const popupHeader = document.querySelector('.syi-settings-popup-header');
    if (popupHeader) {
        popupHeader.style.backgroundColor = savedState.popupColor;
    }

    // Update the global CSS variable --bg-color
    document.documentElement.style.setProperty('--bg-color', savedState.popupColor, 'important');

    // Ensure Toolbox Icons are Styled
    const applyIconStyles = () => {
        const toolboxIcons = this.shadowRoot.querySelectorAll('.syi-toolbox-body svg');
        if (toolboxIcons.length > 0) {
            toolboxIcons.forEach(svg => {
                svg.style.fill = savedState.popupColor;
                svg.style.stroke = savedState.popupColor;
                svg.setAttribute('fill', savedState.popupColor);
                svg.setAttribute('stroke', savedState.popupColor);

                const innerElements = svg.querySelectorAll('*');
                innerElements.forEach(inner => {
                    inner.style.fill = savedState.popupColor;
                    inner.style.stroke = savedState.popupColor;
                    inner.setAttribute('fill', savedState.popupColor);
                    inner.setAttribute('stroke', savedState.popupColor);
                });
            });
        } 
    };
    
    // Check if icons exist; apply styles or wait for them to load
    if (document.querySelectorAll('.syi-toolbox-body svg').length === 0) {
        setTimeout(applyIconStyles, 500); 
    } else {
        applyIconStyles();
    }

    this.updateToolboxColor(popupHeader, savedState.popupColor);
}
};



// Helper Functions
// To apply the saved font size
YourInclusion.prototype.simulateFontSizeAdjustment = function (change) {
    const waitForElement = (selector, timeout = 5000) => {
        return new Promise((resolve, reject) => {
            const startTime = Date.now();

            const poll = () => {
                const element = document.querySelector(selector);
                if (element) {
                    resolve(element);
                } else if (Date.now() - startTime > timeout) {
                    reject(new Error(`Element with selector "${selector}" not found within timeout.`));
                } else {
                    setTimeout(poll, 100);
                }
            };

            poll();
        });
    };

    const performAdjustment = async () => {
        try {
            const toolbox = await waitForElement('.syi-toolbox');
            const fontSizeButton = await waitForElement('.font-size-btn');
            fontSizeButton.click();
            const fontSizePopup = await waitForElement('.syi-font-size-popup');
            if (fontSizePopup.style.display !== 'block') {
                throw new Error('Font size popup is not visible.');
            };
            const steps = Math.abs(change);
            const isIncrease = change > 0;

            if (steps === 0) {
                return;
            }

            const buttonSelector = isIncrease ? '#increase-font-btn' : '#decrease-font-btn';
            const adjustmentButton = fontSizePopup.querySelector(buttonSelector);

            if (!adjustmentButton) {
                throw new Error(`Button "${buttonSelector}" not found in the popup.`);
            }

            for (let i = 0; i < steps; i++) {
                adjustmentButton.click();
                
            }
            fontSizePopup.style.display = 'none';
            this.isFontSizePopupActive = false;
            
        } catch (error) {
            console.log('Error in simulateFontSizeAdjustment:');
        }
    };

    performAdjustment();
};


// Helper function to apply font size change
YourInclusion.prototype.applyFontSizeChange = function (change) {
    this.saveToolbarStateToSession(); // added this function to save state
    const allElements = document.body.querySelectorAll(
        '*:not(.syi-toolbox):not(.syi-toolbox *):not(.font-size-popup):not(.syi-font-size-popup *)'
    );

    if (!this.originalFontSizes) {
        return;
    }

    allElements.forEach((element) => {
        const originalSize = this.originalFontSizes.get(element);
        if (originalSize) {
            const newSize = originalSize + change;
            const clampedSize = Math.min(Math.max(newSize, originalSize - 6), originalSize + 6);
            element.style.fontSize = `${clampedSize}px`;
        }
    });
};



YourInclusion.prototype.getCurrentFontSize = function () {
    const allElements = document.querySelectorAll('body *:not(.syi-toolbox):not(.syi-toolbox *)');
    let totalFontSize = 0;
    let count = 0;

    allElements.forEach((element) => {
        const computedStyle = window.getComputedStyle(element);
        const fontSize = parseFloat(computedStyle.fontSize);

        if (fontSize) {
            totalFontSize += fontSize;
            count++;
        }
    });

    const averageFontSize = count > 0 ? totalFontSize / count : 16;

    return averageFontSize;
};


YourInclusion.prototype.getContrastMode = function () {
    const html = document.documentElement;

    if (html.classList.contains('grayscale')) {
        return 'grayscale';
    }

    // Add more modes as needed
    return 'default';
};

YourInclusion.prototype.getActiveButtons = function () {
    const buttons = Array.from(document.querySelectorAll('.syi-toolbox-button[data-active="true"]'));
    return buttons.map(button => button.id);
};


YourInclusion.prototype.getHighlightedButtons = function () {
    const highlighted = [];
    if (document.querySelectorAll('.highlight-links.active').length > 0) {
        highlighted.push('highlight-links-btn');
    }
    if (document.querySelectorAll('.highlight-headers.active').length > 0) {
        highlighted.push('highlight-headers-btn');
    }
    return highlighted;
};

YourInclusion.prototype.resetSettings = function () {
    localStorage.removeItem('toolbarState');
    this.resetToolbox();
};



// Setting button functions

YourInclusion.prototype.addSettingsButtonListener = function () {
    const settingsButton = this.shadowRoot.querySelector('#settings-btn'); 
    if (settingsButton) {
        settingsButton.addEventListener('click', () => {
            this.createSettingsPopup();
        });
    } 
};

YourInclusion.prototype.createSettingsPopup = function () {
    this.closeAllPopups();
    if (document.querySelector('.syi-settings-popup')) return;

    const popup = this.createPopupContainer();
    const header = this.createPopupHeader(language[CONFIG.LANGUAGE]['SETTINGS'], popup);
    const colorPicker = this.createColorPicker(header);
    const body = this.createPopupBody(header, colorPicker);
    popup.appendChild(header);
    popup.appendChild(body)

    document.body.appendChild(popup);

    this.stateManager.updateState({ isSettingsPopupActive: true });

    const isToolboxOnLeft = this.determineToolboxPosition(popup);
    this.updatePopupPositions(isToolboxOnLeft);
    const isExtraLargeToolboxActive = this.stateManager.getState().isExtraLargeToolboxActive;

    if (isExtraLargeToolboxActive) {
        const toggleClassForElements = (selector, className) => {
            document.querySelectorAll(selector).forEach(element => {
                element.classList.add(className);
            });
        };

        toggleClassForElements('.syi-settings-popup h3', 'Large-mode');
        toggleClassForElements('.syi-settings-popup-body label', 'Large-mode');
        toggleClassForElements('.popup-reset', 'Large-mode');
    }
};
YourInclusion.prototype.createPopupContainer = function () {
    const popup = this.createDiv('syi-settings-popup');
    popup.style.position = 'absolute';
    popup.style.top = '19%';
    return popup;
};

YourInclusion.prototype.createPopupHeader = function (titleText, popup) {
    const header = this.createDiv('syi-settings-popup-header');
    const headerTitle = this.createHeading(3, titleText, 'syi-settings-popup-title');
    const closeButton = this.createSettingsPopupCloseButton(popup);
    header.appendChild(headerTitle);
    header.appendChild(closeButton);
    return header;
};
YourInclusion.prototype.updateToolbarLanguage = function () {
    // Update header title
    const headerTitle = document.querySelector('.syi-toolbox-title');
    if (headerTitle) {
        headerTitle.innerText = language[CONFIG.LANGUAGE]['SITE_TITLE'];
    }

    // Update buttons dynamically
    const buttonsConfig = [
        { id: 'blue-filter-btn', textKey: 'BLUE_FILTER' },
        { id: 'contrast-btn', textKey: 'CONTRAST_MODES' },
        { id: 'remove-images-btn', textKey: 'REMOVE_IMAGES' },
        { id: 'font-size-btn', textKey: 'FONT_SIZE' },
        { id: 'night-mode-btn', textKey: 'NIGHT_MODE' },
        { id: 'text-spacing-btn', textKey: 'TEXT_SPACING' },
        { id: 'line-height-btn', textKey: 'LINE_HEIGHT' },
        { id: 'remove-audio-btn', textKey: 'REMOVE_AUDIO' },
        { id: 'highlight-links-btn', textKey: 'HIGHLIGHT_LINKS' },
        { id: 'highlight-headers-btn', textKey: 'HIGHLIGHT_HEADERS' },
        { id: 'stop-animations-btn', textKey: 'STOP_ANIMATIONS' },
        { id: 'zoom-toggle-btn', textKey: 'ZOOM_TOGGLE' },
        { id: 'cursor-size-btn', textKey: 'CURSOR_SIZE' },
        { id: 'accessible-font-btn', textKey: 'ACCESSIBLE_FONT' },
        { id: 'read-aloud-btn', textKey: 'READ_ALOUD' },
        { id: 'keyboard-navigation-btn', textKey: 'KEYBOARD-NAVIGATION'},
        { id: 'easy-language-btn', textKey: 'EASY-LANGUAGE'},
        { id: 'accessible-add-btn', textKey: 'SCREEN-READER'},
        { id: 'reset-btn1', textKey: 'RESET' },
        { id: 'save-settings-btn', textKey: 'SAVE_SETTINGS' },
    ];

    buttonsConfig.forEach(({ id, textKey }) => {
        const button = this.shadowRoot.querySelector(id);
        if (button) {
            const textWrapper = button.querySelector('.text-wrapper');
            if (textWrapper) {
                textWrapper.innerText = language[CONFIG.LANGUAGE][textKey] || textKey;
            }
        }
    });
    const superSizedTitle = document.querySelector('.syi-extralarge-title');
    if (superSizedTitle) {
        superSizedTitle.innerText = language[CONFIG.LANGUAGE]['SUPER_SIZED_WIDGET'] || 'Super Sized Widget';
    }
    const settingsPopup = document.querySelector('.syi-settings-popup');
    if (!settingsPopup) return;

    const popupTitle = settingsPopup.querySelector('.syi-settings-popup-title');
    if (popupTitle) {
        popupTitle.innerText = language[CONFIG.LANGUAGE]['SETTINGS'];
    }

    const languageLabel = settingsPopup.querySelector('label[for="language-select"]');
    if (languageLabel) {
        languageLabel.innerText = language[CONFIG.LANGUAGE]['SELECT_LANGUAGES'];
    }

    const colorPickerLabel = settingsPopup.querySelector('.syi-color-picker-label');
    if (colorPickerLabel) {
        colorPickerLabel.innerText = language[CONFIG.LANGUAGE]['PICK_COLOR'];
    }

    const resetButton = settingsPopup.querySelector('.popup-reset');
    if (resetButton) {
        resetButton.innerText = language[CONFIG.LANGUAGE]['RESET'];
    }

    const fontSizePopup = document.querySelector('.syi-font-size-popup');
    if (fontSizePopup) {
        fontSizePopup.remove();
    }

    const readAloudToolbar = this.shadowRoot.querySelector('#read-aloud-toolbar');
    if (readAloudToolbar) {
        readAloudToolbar.remove();
        this.createReadAloudToolbar(); 
    }
    const keyboardnavpopup = document.querySelector('#keyboard-navigation-popup');
    if (keyboardnavpopup) {
        keyboardnavpopup.remove();
        this.showKeyboardNavigationPopup();
    }
};

YourInclusion.prototype.createLanguageSelector = function () {
    const languageSelector = this.createDiv('popup-section');

    const languageLabel = this.createEle('label', { for: 'language-select' }, language[CONFIG.LANGUAGE]['SELECT_LANGUAGES']);
    const languageDropdown = this.createEle('select', { id: 'language-select',class: 'your-plugin' });

    languageDropdown.innerHTML = `
        <option value="en-US" ${CONFIG.LANGUAGE === 'en-US' ? 'selected' : ''}>English</option>
        <option value="de-DE" ${CONFIG.LANGUAGE === 'de-DE' ? 'selected' : ''}>German</option>
    `;

    languageDropdown.addEventListener('change', (event) => {
        CONFIG.LANGUAGE = event.target.value;
        this.updateToolbarLanguage();
    });

    languageSelector.appendChild(languageLabel);
    languageSelector.appendChild(languageDropdown);
    return languageSelector;
};

// Function to create the color picker
YourInclusion.prototype.createColorPicker = function (header) {
    const colorPicker = this.createDiv('popup-section');

    const colorLabel = this.createEle('label', { class: 'syi-color-picker-label' }, language[CONFIG.LANGUAGE]['PICK_COLOR']);

    const colorPickerContainer = this.createDiv('syi-color-picker-container');

    const savedColor = this.getSavedColor() || "#393636";
    const colorInput = this.createEle('input', { type: 'color', id: 'syi-color-picker', value: savedColor });
    const colorCodeInput = this.createEle('input', { 
        type: 'text', 
        id: 'color-code', 
        value: savedColor, 
        readonly: true, 
        class: 'syi-color-code-input' 
    });
    colorInput.addEventListener('input', (event) => {
        const selectedColor = event.target.value;
        this.updateToolboxColor(header, selectedColor); 
        colorCodeInput.value = selectedColor; 
        this.saveColor(selectedColor); 
        var Color = selectedColor;

    });
    colorPickerContainer.appendChild(colorInput);
    colorPickerContainer.appendChild(colorCodeInput);
    colorPicker.appendChild(colorLabel);
    colorPicker.appendChild(colorPickerContainer);

    return colorPicker;
};
YourInclusion.prototype.createPopupBody = function (header, colorPicker) {
    const body = this.createDiv('syi-settings-popup-body'); 

    
    const languageSelector = this.createLanguageSelector();
    const ColorPicker = this.createColorPicker();
    const resetbutton = this.createPopupResetButton(header, colorPicker);
    body.appendChild(languageSelector);
    body.appendChild(ColorPicker);
    body.appendChild(resetbutton);

    return body;
};


YourInclusion.prototype.getSavedColor = function () {
    return localStorage.getItem('selectedColor'); 
};

// Method to save the selected color
YourInclusion.prototype.saveColor = function (color) {
    localStorage.setItem('selectedColor', color); 
};



// Function to create the reset button
YourInclusion.prototype.createPopupResetButton = function (header, colorPicker) {
    const resetButton = this.createEle('button', { class: 'popup-reset' },  language[CONFIG.LANGUAGE]['RESET']);
    resetButton.style.color = 'white';

    resetButton.addEventListener('click', () => {
        this.resetPopupSettings(header, colorPicker);
    });

    return resetButton;
};

// Function to reset the popup settings
YourInclusion.prototype.resetPopupSettings = function (header, colorPicker) {

    const defaultSettings = (() => {
        const storedConfig = localStorage.getItem('config');
        if (storedConfig) {
            const config = JSON.parse(storedConfig);
            return { 
                color: config.colorCode || this.selectedHeaderColor, 
                language: config.languageIsoCode || CONFIG.LANGUAGE 
            };
        } else {
            return { 
                color: this.selectedHeaderColor, 
                language: CONFIG.LANGUAGE 
            };
        }
    })();

    // Reset the popup header color
    if (header) {
        header.style.backgroundColor = defaultSettings.color;
    }

    // Reset the color picker value
    if (colorPicker) {
        const colorPickerInput = colorPicker.querySelector('#syi-color-picker');
        if (colorPickerInput) {
            colorPickerInput.value = defaultSettings.color;
        }
    }

    // Reset the toolbox header color
    const toolboxHeader = document.querySelector('.syi-toolbox-header');
    if (toolboxHeader) {
        toolboxHeader.style.backgroundColor = defaultSettings.color;
    }

    // Reset the icons' colors
    const toolboxIcons = document.querySelectorAll('syi-toolbox-body svg');
    toolboxIcons.forEach(svg => {
        svg.style.fill = defaultSettings.color;
        svg.style.stroke = defaultSettings.color;

        const innerElements = svg.querySelectorAll('*');
        innerElements.forEach(inner => {
            inner.style.fill = defaultSettings.color;
            inner.style.stroke = defaultSettings.color;
        });
    });

    // Reset the toolbox buttons
    const toolboxButtons = this.shadowRoot.querySelectorAll('.syi-toolbox-body #syi-toolbox-btn, #syi-toolbox-button');
    toolboxButtons.forEach(button => {
        button.style.backgroundColor = defaultSettings.color;
        button.style.borderColor = defaultSettings.color;
        button.style.color = defaultSettings.color;
    });

    // Reset the language selector
    const languageSelect = this.shadowRoot.querySelector('#language-select');
    if (languageSelect) {
        languageSelect.value = defaultSettings.language;
    }
    const savedState = JSON.parse(localStorage.getItem('toolbarState')) || {};
    savedState.popupColor = defaultSettings.color;
    localStorage.setItem('toolbarState', JSON.stringify(savedState));

    // Reset the CSS variable
    document.documentElement.style.setProperty('--bg-color', defaultSettings.color, 'important');
};

YourInclusion.prototype.createSettingsPopupCloseButton = function (popup) {
    const closeButton = this.createEle('button', { class: 'popup-close' });
    const icon = this.createEle('img', { 
        src: `${CONFIG.URLS.BASE_URL}/assets/xmark.svg`,
        alt: 'Close',
        style: 'width: 16px; height: 16px; filter: invert(1);'
    });
    closeButton.appendChild(icon);
    closeButton.addEventListener('click', (event) => {
        event.stopPropagation();
        popup.remove();
        this.stateManager.updateState({ isSettingsPopupActive: false });
    });
    return closeButton;
};


// Function to update toolbox and popup colors dynamically
YourInclusion.prototype.updateToolboxColor = function (header, color) {
    const selectedColor = color || this.selectedHeaderColor || '#393636';

    if (header) {
        header.style.backgroundColor = selectedColor;
    }

    const toolboxHeaders = this.shadowRoot.querySelectorAll('.syi-toolbox-header, .syi-settings-popup-header');
    toolboxHeaders.forEach(header => {
        header.style.setProperty('background-color', selectedColor, 'important');
    });

    const toolboxIcons = this.shadowRoot.querySelectorAll('.syi-toolbox-body svg');
    toolboxIcons.forEach(svg => {
        svg.style.removeProperty('fill');
        svg.style.removeProperty('stroke');
        svg.style.fill = selectedColor;
        svg.style.stroke = selectedColor;

        const innerElements = svg.querySelectorAll('*');
        innerElements.forEach(inner => {
            inner.style.removeProperty('fill');
            inner.style.removeProperty('stroke');
            inner.style.fill = selectedColor;
            inner.style.stroke = selectedColor;
        });
    });

    const toolboxButtons = this.shadowRoot.querySelectorAll('.syi-toolbox-body .syi-toolbox-btn, .syi-toolbox-button');
    toolboxButtons.forEach(button => {
        button.style.backgroundColor = selectedColor;
        button.style.borderColor = selectedColor;
    });

    const root = document.documentElement; 
    root.style.setProperty('--bg-color', selectedColor, 'important')
    ;

    this.selectedHeaderColor = selectedColor; 
    this.saveToolbarStateToSession(); // added this function to save state

};

// Function to determine toolbox position
YourInclusion.prototype.determineToolboxPosition = function (popup) {
    const toolbox = this.shadowRoot.querySelector('.syi-toolbox');
    const toolboxRect = toolbox.getBoundingClientRect();
    const isToolboxOnLeft = toolboxRect.left < window.innerWidth / 2;

    popup.style.left = isToolboxOnLeft ? '28%' : '71%';
    return isToolboxOnLeft;
};



// Popup Close
YourInclusion.prototype.closeAllPopups = function (excludeSelector) {
    const popupSelectors = ['.syi-settings-popup', '.syi-contrast-popup', '.syi-font-size-popup']; 
     if (this.isReadAloudActive) {
        this.closeReadAloud();
    }
    popupSelectors.forEach((selector) => {
        if (selector !== excludeSelector) {
            const popup = document.querySelector(selector);
            if (popup) {
                if (!popup.matches('.syi-toolbox-body') && !popup.closest('.syi-toolbox-body')) {
                    if (selector === '.syi-font-size-popup') {
                        const closeButton = popup.querySelector('#close-font-popup');
                        if (closeButton) {
                            closeButton.addEventListener('click', (event) => {
                                event.stopPropagation(); 
                                popup.style.display = 'none';
                            });
                            closeButton.click(); 
                            this.stateManager.updateState({
                                    isFontSizePopupActive: false,
                                    isSettingsPopupActive: false,
                                    isContrastPopupActive: false,
                                });
                        }
                    } else {
                        popup.remove(); 
                    }
                }
            }
        }
    });
};

/***
 * Remove Audio
 */

YourInclusion.prototype.initAudioRemoval = function () {
    const audioRemovalButton = this.shadowRoot.querySelector('#remove-audio-btn');
    if (audioRemovalButton) {
        audioRemovalButton.addEventListener('click', () => {
            this.audioRemoval(false); 
            this.setActiveButton('remove-audio-btn', this.isMuted); 
            this.saveToolbarStateToSession(); // added this function to save state
        });

        // Restore state on initialization
        const savedState = JSON.parse(localStorage.getItem('toolbarState')) || {};
        if (savedState.isMuted) {
            this.isMuted = savedState.isMuted;
            this.audioRemoval(true); 
            this.setActiveButton('remove-audio-btn', this.isMuted); 
        }
    }
};


// Toggle Audio Mute/Unmute
YourInclusion.prototype.audioRemoval = function (applyOnly = false) {
    const soundElements = document.querySelectorAll('audio, video');
    if (!applyOnly) {
        this.isMuted = !this.isMuted; 
    }
    soundElements.forEach(element => {
        element.muted = this.isMuted; 
    });
    
};

/***
 * HightLight Functions
 */
YourInclusion.prototype.initHighlightButtons = function () {
    const highlightLinksButton = this.shadowRoot.querySelector('#highlight-links-btn');
    if (highlightLinksButton) {
        highlightLinksButton.addEventListener('click', () => {
            this.highlightContent('links');
            this.setActiveButton('highlight-links-btn');
            this.saveToolbarStateToSession(); // added this function to save state
        });
    }

    const highlightHeadersButton = this.shadowRoot.querySelector('#highlight-headers-btn');
    if (highlightHeadersButton) {
        highlightHeadersButton.addEventListener('click', () => {
            this.highlightContent('headers');
            this.setActiveButton('highlight-headers-btn');
             this.saveToolbarStateToSession(); // added this function to save state
        });
    }

    const highlightImagesButton = this.shadowRoot.querySelector('#highlight-images-btn');
    if (highlightImagesButton) {
        highlightImagesButton.addEventListener('click', () => {
            this.highlightContent('images');
            this.setActiveButton('highlight-images-btn');
        });
    }
};

YourInclusion.prototype.highlightContent = function (type) {
    const highlightClass = `highlight-${type}`;

    let selector;
    if (type === 'links') {
        selector = 'a';
    } else if (type === 'headers') {
        selector = 'h1, h2, h3, h4, h5, h6';
    } else if (type === 'images') {
        selector = 'img';
    } else {
        return;
    }

    // Select all elements of the given type
    const elements = document.querySelectorAll(selector);
    if (elements.length === 0) {
        return;
    }

    elements.forEach(element => {
        if (type === 'images') {
            const wrapperExists = element.parentNode.classList.contains(highlightClass);
            if (!wrapperExists) {
                const wrapper = document.createElement('div');
                wrapper.className = highlightClass;
                element.parentNode.insertBefore(wrapper, element);
                wrapper.appendChild(element);

                const altText = element.alt || 'No title available';
                const titleSpan = document.createElement('span');
                titleSpan.textContent = altText;
                wrapper.appendChild(titleSpan);
            } else {
                const wrapper = element.parentNode;
                wrapper.replaceWith(...wrapper.childNodes);
            }
        } else {
            element.classList.toggle(highlightClass);
        }
    }); 
};
YourInclusion.prototype.getHighlightedButtons = function () {
    const highlighted = [];
    const highlightButtons = document.querySelectorAll('.highlight-links, .highlight-headers, .highlight-images');
    highlightButtons.forEach((button) => {
        if (button.classList.contains('active')) {
            highlighted.push(button.id);
        }
    });
    return highlighted;
};

/***
 * Stop Animation
 */

// Stop Animation Functionality

// Restore Animation State on Load
YourInclusion.prototype.stopAnimations = function () {
    const isDisabled = document.body.classList.toggle('disable-animations'); 

    // Persist the state in localStorage
    localStorage.setItem('animationsDisabled', isDisabled);

    // Toggle the active button state using setActiveButton
    if (isDisabled) {
        this.setActiveButton('stop-animations-btn', true);  // Activate button
    } else {;
        this.setActiveButton('stop-animations-btn', false); 
       
    }
};

// Add Stop Animations Button Listener
YourInclusion.prototype.initStopAnimationsButton = function () {
    const stopAnimationsButton = this.shadowRoot.querySelector('#stop-animations-btn');
    if (stopAnimationsButton) {
        stopAnimationsButton.addEventListener('click', () => {
            this.stopAnimations();
            this.saveToolbarStateToSession(); // added this function to save state
        });
    }
};


// Initialize the app and restore state
YourInclusion.prototype.initialApp = function () {
    this.restoreAnimationState();
};

/***
 * Zoom
 */
YourInclusion.prototype.initZoomToggleFeature = function () {
    this.zoomStates = [1, 1.1, 1.2, 1.3]; 
    this.zoomIndex = 0; 

    const zoomToggleButton = this.shadowRoot.querySelector('#zoom-toggle-btn');
    if (zoomToggleButton) {
        zoomToggleButton.addEventListener('click', () => {
    this.toggleZoom();
    this.saveToolbarStateToSession(); // added this function to save state
});

    }
};

// Toggle Zoom Function
YourInclusion.prototype.toggleZoom = function () {
    this.zoomIndex = (this.zoomIndex + 1) % this.zoomStates.length; 
    const zoomLevel = this.zoomStates[this.zoomIndex];
    this.applyZoom(zoomLevel);
    localStorage.setItem('zoomLevel', zoomLevel);
    const currentState = this.stateManager.getState();
    let newZoomIncrement = currentState.zoomIncrement;
    if (zoomLevel === 1) {
        newZoomIncrement = 0; 
    } else {
        newZoomIncrement += 1; 
    }

    this.stateManager.updateState({
        zoomLevel: zoomLevel,
        zoomIncrement: newZoomIncrement
    });

    this.updateZoomButtonProgressBar('zoom-toggle-btn', this.zoomIndex);
    const isActive = zoomLevel !== 1; 

    this.setActiveButton('zoom-toggle-btn', isActive);
};

YourInclusion.prototype.applyZoom = function (zoomLevel) {
    const body = document.body;
    body.style.zoom = zoomLevel;
    const excludedElements = document.querySelectorAll('#syi-toolbox, #openToolboxButton, #read-aloud-toolbar');
    excludedElements.forEach(element => {
        
        element.style.zoom = 'none';
    });

};

// Save Zoom State
YourInclusion.prototype.saveZoomState = function (zoomLevel) {
    localStorage.setItem('zoomLevel', zoomLevel);
};


/***
 * Accessible Function
 */

YourInclusion.prototype.initAccessibleFontToggle = function () {
    const fontToggleButton = this.shadowRoot.querySelector('#accessible-font-btn');
    if (fontToggleButton) {
        fontToggleButton.addEventListener('click', () => {
            this.toggleAccessibleFont('accessible-font-btn');
            this.saveToolbarStateToSession(); // added this function to save state
            
        });
    } 
};

YourInclusion.prototype.toggleAccessibleFont = function (buttonId) {
    
    const isFontApplied = document.body.classList.toggle('syi-accessible-font');
    this.setActiveButton(buttonId, isFontApplied);
   
};


/***
 * Cursor Size
 */
YourInclusion.prototype.initCursorSizeAdjustment = function () {
    const cursorSizeButton = this.shadowRoot.querySelector('#cursor-size-btn');
    if (cursorSizeButton) {
        cursorSizeButton.addEventListener('click', () => {
            this.toggleCursorSize('cursor-size-btn');
            this.saveToolbarStateToSession(); // added this function to save state
        });
    }
};
YourInclusion.prototype.toggleCursorSize = function (buttonId) {
    const selectedColor = this.selectedHeaderColor || '#393636';
    const cursorSizes = [
        {
            size: 'normal',
            cursor: 'auto',
            label: language[CONFIG.LANGUAGE]['NORMAL'],
            icon: `${CONFIG.URLS.BASE_URL}/assets/normalicon.svg`,
        },
        {
            size: 'medium',
            cursor: `url('${CONFIG.URLS.BASE_URL}/assets/medium.svg') 0 0, auto`,
            label: language[CONFIG.LANGUAGE]['MEDIUM'],
            icon: `${CONFIG.URLS.BASE_URL}/assets/mediumicon.svg`,
        },
        {
            size: 'large',
            cursor: `url('${CONFIG.URLS.BASE_URL}/assets/large.svg') 0 0, auto`,
            label: language[CONFIG.LANGUAGE]['LARGE'],
            icon: `${CONFIG.URLS.BASE_URL}/assets/largeicon.svg`,
        },
        {
            size: 'medium_black',
            cursor: `url('${CONFIG.URLS.BASE_URL}/assets/black.svg') 0 0, auto`,
            label: language[CONFIG.LANGUAGE]['MEDIUM_BLACK'],
            icon: `${CONFIG.URLS.BASE_URL}/assets/mediumblackicon.svg`,
        },
        {
            size: 'large_black',
            cursor: `url('${CONFIG.URLS.BASE_URL}/assets/black_large.svg') 0 0, auto`,
            label: language[CONFIG.LANGUAGE]['LARGE_BLACK'],
            icon: `${CONFIG.URLS.BASE_URL}/assets/largeblackicon.svg`,
        },
    ];
    this.saveToolbarStateToSession(); // added this function to save state
    // Keep track of the current cursor size
    if (this.currentCursorSizeIndex === undefined) this.currentCursorSizeIndex = 0;
    this.currentCursorSizeIndex = (this.currentCursorSizeIndex + 1) % cursorSizes.length;
    const selectedCursor = cursorSizes[this.currentCursorSizeIndex];

    // Retrieve stored background color from local storage and set cursor color
    const storedConfig = JSON.parse(localStorage.getItem('config'));
    const cursorColor = storedConfig?.BACKGROUND_COLOR || selectedColor;

    // Apply the custom cursor globally
    document.documentElement.style.cursor = selectedCursor.cursor;

    // Exclude toolbox from cursor changes
    const toolbox = this.shadowRoot.querySelector('.syi-toolbox');
    if (toolbox) {
        toolbox.style.cursor = 'auto';
        const rect = toolbox.getBoundingClientRect();
        const style = document.documentElement.style;

        style.setProperty('--toolbox-top', `${rect.top}px`);
        style.setProperty('--toolbox-left', `${rect.left}px`);
        style.setProperty('--toolbox-width', `${rect.width}px`);
        style.setProperty('--toolbox-height', `${rect.height}px`);

    }
    const cursorExcludeStyle = this.shadowRoot.querySelector('#cursor-exclude-style');
    if (!cursorExcludeStyle) {
        const style = document.createElement('style');
        style.id = 'cursor-exclude-style';
        style.innerHTML = `
            .syi-toolbox {
                cursor: auto !important;
            }
            body {
                cursor: var(--cursor) !important;
            }
        `;
        document.head.appendChild(style);
    }
    const currentState = this.stateManager.getState();
    let newCursorSizeIncrement = currentState.cursorSizeIncrement || 0;

    // Reset the counter when 'normal' cursor size is selected
    if (selectedCursor.size === 'normal') {
        newCursorSizeIncrement = 0;
    } else {
        newCursorSizeIncrement += 1;
    }

    // Update the state with the new increment
    this.stateManager.updateState({ cursorSizeIncrement: newCursorSizeIncrement });

    // Handle the button update with the selected cursor and color
   const button = this.shadowRoot.querySelector("#cursor-size-btn");
if (button) {
    const selectedCursor = cursorSizes[this.currentCursorSizeIndex];

    fetch(selectedCursor.icon)
        .then(response => response.text())
        .then(svgContent => {
            const parser = new DOMParser();
            const svgDoc = parser.parseFromString(svgContent, "image/svg+xml");
            const svgElement = svgDoc.querySelector("svg");
            if (!svgElement) throw new Error("SVG not valid");

            svgElement.setAttribute("width", "27px");
            svgElement.setAttribute("height", "27px");
            svgElement.classList.add("button-icon");
            this.updateSvgColor(svgElement, cursorColor);

            // Create icon wrapper
            const iconWrapper = document.createElement("div");
            iconWrapper.classList.add("icon-wrapper");
            iconWrapper.appendChild(svgElement);

            // Store progress bar and checkmark if they exist
            const progressBar = button.querySelector('.syi-progress-bar-container');
            const checkmark = button.querySelector('.syi-checkmark-wrapper');

            // Clear button content but preserve progress/checkmark
            [...button.children].forEach(child => {
                if (
                    !child.classList.contains('syi-progress-bar-container') &&
                    !child.classList.contains('syi-checkmark-wrapper')
                ) {
                    button.removeChild(child);
                }
            });

            // Create label span
            const label = document.createElement('span');
            label.textContent = ` ${selectedCursor.label}`;
            label.classList.add('syi-button-label');

            // Rebuild button
            button.insertBefore(iconWrapper, progressBar || checkmark || null);
            button.insertBefore(label, progressBar || checkmark || null);

            // Style update
            button.style.color = cursorColor;

        })
        .catch(err => console.error("Icon fetch failed:", err));
}

        this.updateCursorSizeProgressBar("#cursor-size-btn", this.currentCursorSizeIndex);
    };

// Ensure updateSvgColor applies the color correctly
YourInclusion.prototype.updateSvgColor = function (svgElement, color) {
    if (!svgElement) return;
    svgElement.style.fill = color;
    svgElement.style.stroke = color;

    svgElement.querySelectorAll("path, rect, circle, polygon").forEach(path => {
        path.setAttribute("fill", color);
        path.setAttribute("stroke", color);
    });
    svgElement.querySelectorAll("*").forEach(element => {
        if (element.hasAttribute('fill')) element.setAttribute('fill', color);
        if (element.hasAttribute('stroke')) element.setAttribute('stroke', color);
    });
};



// Read Aloud
// Initialize Read Aloud Feature
YourInclusion.prototype.initReadAloud = function () {
    const readAloudBtn = this.shadowRoot.querySelector('#read-aloud-btn');
    if (readAloudBtn) {
        readAloudBtn.addEventListener('click', () => {
            this.toggleReadAloud('read-aloud-btn');
        });
    }
    this.currentSpeed = parseFloat(localStorage.getItem('readAloudSpeed')) || 1;
    this.currentVolume = parseFloat(localStorage.getItem('readAloudVolume')) || 1;
    this.readElementsCache = new WeakSet();
    const isReadAloudActive = localStorage.getItem('readAloudActive') === 'true';
    this.isReadingNow = false;
    if (isReadAloudActive) {
        this.enableDefaultClickToRead();
        this.createReadAloudToolbar(); 
        this.setActiveButton('read-aloud-btn', true);
    }
};

YourInclusion.prototype.toggleReadAloud = function (buttonId) {
    const toolbar = this.shadowRoot.querySelector('#read-aloud-toolbar');
    const isActive = this.isReadAloudActive || false;

    if (isActive) {
        this.closeReadAloud(); // Close the read-aloud toolbar and disable read-aloud features
        this.disableDefaultClickToRead(); 
        this.disableCursorReadAloud(); 
        this.stopAllReadAloud();  // Stop any ongoing read-aloud

        const popup = this.shadowRoot.querySelector('#read-aloud-toolbar');
        if (popup) {
            popup.remove(); 
        }

        this.setActiveButton(buttonId, false); 
        this.isReadAloudActive = false; 
        this.isCursorReadAloudActive = false;
        localStorage.setItem('readAloudActive', false); 

    } else {
        
        if (!toolbar) {
            this.createReadAloudToolbar(); 
        } else {
            toolbar.classList.remove('hidden'); 
        }

        this.enableDefaultClickToRead();
        this.disableCursorReadAloud();
        this.setActiveButton(buttonId, true); 

        this.isReadAloudActive = true; 
        this.isCursorReadAloudActive = false; 
        localStorage.setItem('readAloudActive', true); 
        
    }
};

// Create the Read Aloud Toolbar
YourInclusion.prototype.createReadAloudToolbar = function () {   // Removed toolbar check 
    
    // Check if the toolbar already exists
    const existingToolbar = this.shadowRoot.querySelector('#read-aloud-toolbar');
    if (existingToolbar) {
        return;
    }

    // Create toolbar wrapper
    const toolbar = document.createElement('div');
    toolbar.id = 'read-aloud-toolbar';
    toolbar.className = 'read-aloud-toolbar';

    // Toolbar Header
    const header = document.createElement('div');
    header.className = 'toolbar-header';

    const title = document.createElement('h5');
    title.className = 'toolbar-title';
    title.textContent = language[CONFIG.LANGUAGE]['READ-ALOUD'];

    const closeButton = document.createElement('button');
    closeButton.id = 'close-toolbar';
    closeButton.innerHTML = `<img src="${CONFIG.URLS.BASE_URL}/assets/xmark.svg" alt="Close" style="width: 16px; height: 16px; filter: invert(1);">`;
    closeButton.addEventListener('click', () => {
        event.stopPropagation();
        this.closeReadAloud();
        this.setActiveButton('read-aloud-btn', false);
    });

    header.appendChild(title);
    header.appendChild(closeButton);
    toolbar.appendChild(header);

    // Toolbar Controls
    const controls = document.createElement('div');
    controls.className = 'toolbar-controls';

    // Cursor Read Aloud Section
    const cursorSection = document.createElement('div');
    cursorSection.className = 'cursor-section';

    const cursorLabel = document.createElement('span');
    cursorLabel.className = 'cursor-label';
    cursorLabel.textContent = language[CONFIG.LANGUAGE]['CURSOR-READ-ALOUD'];

    const cursorToggleWrapper = document.createElement('div');
    cursorToggleWrapper.className = 'cursor-toggle-wrapper';

    const cursorInput = document.createElement('input');
    cursorInput.type = 'checkbox';
    cursorInput.id = 'cursor-read-aloud';
    cursorInput.className = 'hidden-toggle';
    cursorInput.style.visibility = "hidden";
    cursorInput.style.position = "absolute";

    const cursorSwitch = document.createElement('label');
    cursorSwitch.htmlFor = 'cursor-read-aloud';
    cursorSwitch.title = language[CONFIG.LANGUAGE]['CURSOR-SWITCH'];'Enable/Disable Cursor-based Read Aloud'; // Tooltip added
    cursorSwitch.className = 'switch';
    cursorInput.addEventListener('change', (event) => {
    const isChecked = event.target.checked; 
    if (isChecked) {
        this.enableCursorReadAloud(); 
        this.isCursorReadAloudActive = true; 
    } else {
        this.disableCursorReadAloud();
        this.isCursorReadAloudActive = false;
    }
});
    

    cursorToggleWrapper.appendChild(cursorInput);
    cursorToggleWrapper.appendChild(cursorSwitch);
    cursorSection.appendChild(cursorLabel);
    cursorSection.appendChild(cursorToggleWrapper);
    

    // Website Read Aloud Section
    const websiteSection = document.createElement('div');
    websiteSection.className = 'website-section';

    const websiteLabel = document.createElement('span');
    websiteLabel.className = 'website-label';
    websiteLabel.textContent = language[CONFIG.LANGUAGE]['WEBSITE-READ-ALOUD'];

    const playbackControls = document.createElement('div');
    playbackControls.className = 'playback-controls';

    const previousButton = document.createElement('button');
    previousButton.id = 'previous-line-btn';
    previousButton.textContent = '⏮';
    previousButton.title =  language[CONFIG.LANGUAGE]['READ PREVIOUS LINE']; // Tooltip added
    previousButton.addEventListener('click', this.readPreviousLine.bind(this));

    const playButton = document.createElement('button');
    playButton.id = 'play-read-btn';
    playButton.textContent = '▶';
    playButton.title = language[CONFIG.LANGUAGE]['PLAY / PAUSE WEBSITE READ ALOUD']; // Tooltip added
   playButton.addEventListener('click', (event) => {
    event.stopPropagation();

    if (this.isReadingNow) { // new flag to check if reading is in progress
        this.stopReadAloud();
        this.isReadingNow = false;
        playButton.textContent = '▶';
    } else {
        this.playReadAloud();
        this.isReadingNow = true;
        playButton.textContent = '⏸️';
        playButton.style.setProperty('color', 'black', 'important');
    }
});

    const stopButton = document.createElement('button');  
    stopButton.id = 'stop-read-btn';
    stopButton.textContent = '⏹';
     stopButton.title =language[CONFIG.LANGUAGE]['STOP READING'];  // Tooltip added
   stopButton.addEventListener('click', () => {  // Code to stop reading improved
    this.stopAllReadAloud();
    this.disableCursorReadAloud();
    this.isCursorReadAloudActive = false;

    // Reset cursor checkbox visually
    const cursorCheckbox = this.shadowRoot.querySelector('#cursor-read-aloud');
    if (cursorCheckbox) {
        cursorCheckbox.checked = false;
    }

    // Reset play button icon if needed
    if (playButton.textContent === '⏸️') {
        playButton.textContent = '▶';
    }
});

    const nextButton = document.createElement('button');
    nextButton.id = 'next-line-btn'; 
    nextButton.textContent = '⏭';
    nextButton.title = language[CONFIG.LANGUAGE]['READ NEXT LINE']; // Tooltip added
    nextButton.addEventListener('click', this.readNextLine.bind(this));

    playbackControls.appendChild(previousButton);
    playbackControls.appendChild(playButton);
    playbackControls.appendChild(stopButton);
    playbackControls.appendChild(nextButton);

    websiteSection.appendChild(websiteLabel);
    websiteSection.appendChild(playbackControls);

    // Speed Section
    const speedSection = document.createElement('div');
    speedSection.className = 'speed-section';

    const speedLabel = document.createElement('span');
    speedLabel.className = 'speed-label';
    speedLabel.textContent = language[CONFIG.LANGUAGE]['SPEED'];

    const speedWrapper = document.createElement('div');
    speedWrapper.className = 'speed-wrapper';

    const minusButton = document.createElement('button');
    minusButton.className = 'speed-minus';
    minusButton.title =language[CONFIG.LANGUAGE]['DECREASE READING SPEED'];  // Tooltip added

    const minusIcon = document.createElement('img');
    minusIcon.src = `${CONFIG.URLS.BASE_URL}/assets/minus.svg`;
    minusIcon.alt = 'Minus';
    minusIcon.style.width = '16px';
    minusIcon.style.height = '16px';
    minusIcon.style.filter = 'invert(1)';

    minusButton.appendChild(minusIcon);

    minusButton.addEventListener('click', () => {
        this.currentSpeed = Math.max(this.currentSpeed - 0.1, 0.5);
        speedDisplay.textContent = this.currentSpeed.toFixed(1);
    });

    const speedDisplay = document.createElement('span');
    speedDisplay.className = 'speed-display';
    speedDisplay.textContent = (this.currentSpeed || 1).toFixed(1);

    const plusButton = document.createElement('button');
    plusButton.className = 'speed-plus';
    plusButton.title = language[CONFIG.LANGUAGE]['INCREASE READING SPEED']; // Tooltip added

    const plusIcon = document.createElement('img');
    plusIcon.src = `${CONFIG.URLS.BASE_URL}/assets/plus.svg`;
    plusIcon.alt = 'Plus';
    plusIcon.style.width = '16px';
    plusIcon.style.height = '16px';
    plusIcon.style.filter = 'invert(1)'; 

    plusButton.appendChild(plusIcon);
    
    
    plusButton.addEventListener('click', () => {
        this.currentSpeed = Math.min(this.currentSpeed + 0.1, 2);
        speedDisplay.textContent = this.currentSpeed.toFixed(1);
    });

    speedWrapper.appendChild(minusButton);
    speedWrapper.appendChild(speedDisplay);
    speedWrapper.appendChild(plusButton);
    speedSection.appendChild(speedLabel);
    speedSection.appendChild(speedWrapper);

    // Volume Section
     this.currentVolume = 1;
    const volumeSection = document.createElement('div');
    volumeSection.className = 'volume-section';
    const volumeLabel = document.createElement('span');
    volumeLabel.className = 'volume-label';
    volumeLabel.textContent = language[CONFIG.LANGUAGE]['VOLUME'];
    const volumeWrapper = document.createElement('div');
    volumeWrapper.className = 'volume-wrapper';
    const volumeSlider = document.createElement('input');
  volumeSlider.type = 'range';
    volumeSlider.min = '0';
    volumeSlider.max = '1';
    volumeSlider.step = '0.1';
    volumeSlider.value = this.currentVolume || 1;
    volumeSlider.className = 'volume-slider';
     volumeSlider.title = language[CONFIG.LANGUAGE]['ADJUST VOLUME']; // Tooltip added
    const volumeDisplay = document.createElement('span');
    volumeDisplay.className = 'volume-display';
    volumeDisplay.textContent = `${Math.round((this.currentVolume || 1) * 100)}%`;

// Apply dynamic volume change while reading aloud

volumeSlider.addEventListener('input', (e) => {
this.currentVolume = parseFloat(e.target.value);
    volumeDisplay.textContent = `${Math.round(this.currentVolume * 100)}%`;
    const sliderPercentage = this.currentVolume * 100;
    volumeSlider.style.background = `linear-gradient(to right, #0078d7 ${sliderPercentage}%, #ddd ${sliderPercentage}%)`;
    // Apply live change by interrupting and restarting

    if (this.isReadAloudActive) {
        speechSynthesis.cancel();           
        this.readCurrentContent();          
    }

});
volumeWrapper.appendChild(volumeSlider);
volumeWrapper.appendChild(volumeDisplay);
volumeSection.appendChild(volumeLabel);
volumeSection.appendChild(volumeWrapper);
    const divider = () => {
        const div = document.createElement('div');
        div.className = 'vertical-divider';
        return div;
    };

    controls.appendChild(cursorSection);
    controls.appendChild(divider());
    controls.appendChild(websiteSection);
    controls.appendChild(divider());
    controls.appendChild(speedSection);
    controls.appendChild(divider());
    controls.appendChild(volumeSection);
    toolbar.appendChild(controls);
    document.body.appendChild(toolbar);
    const isExtraLargeToolboxActive = this.stateManager.getState().isExtraLargeToolboxActive;

    if (isExtraLargeToolboxActive) {
        const toggleClassForElements = (selector, className) => {
            document.querySelectorAll(selector).forEach(element => {
                element.classList.add(className);
            });
        };
        toggleClassForElements('.read-aloud-toolbar', 'Large-mode');
    toggleClassForElements('.cursor-label', 'Large-mode');
    toggleClassForElements('.website-label', 'Large-mode');
    toggleClassForElements('.speed-label', 'Large-mode');
    toggleClassForElements('.volume-label', 'Large-mode');
}

};
YourInclusion.prototype.closeReadAloud = function () {
    // Simulate clicking the Read Aloud button if it exists
    const readAloudButton = this.shadowRoot.querySelector('#read-aloud-btn');
    if (readAloudButton) {
        readAloudButton.click();
    }

    // Remove any highlights on the page
    const highlightedElements = document.querySelectorAll('.highlighted');
    highlightedElements.forEach(element => {
        element.classList.remove('highlighted');
    });

    const toolbar = this.shadowRoot.querySelector('#read-aloud-toolbar');
    if (toolbar) {
        toolbar.remove()
    }
    this.stopAllReadAloud(); // Function changed to stop all read aloud
    this.disableDefaultClickToRead(); // Function changed to stop all read aloud
    this.disableCursorReadAloud(); // Function changed to stop all read aloud

};


YourInclusion.prototype.createSliderControl = function (labelText, id, min, max, step, value, onInput) {
    const wrapper = document.createElement('div');
    wrapper.className = 'slider-wrapper';
    const label = document.createElement('label');
    label.htmlFor = id;
    label.className = 'slider-label';
    label.textContent = labelText;
    const input = document.createElement('input');
    input.type = 'range';
    input.id = id;
    input.min = min;
    input.max = max;
    input.step = step;
    input.value = value;
    input.addEventListener('input', onInput);
    wrapper.appendChild(label);
    wrapper.appendChild(input);

    return wrapper;
};

YourInclusion.prototype.highlightWord = function (element, start, length) { //Highlight Text removed and also cleartext also and highlight word reworked
    this.currentlyHighlightedElement = element;


    // Save original HTML only once
    if (!element.dataset.originalHTML) {
        element.dataset.originalHTML = element.innerHTML;
    } else {
        element.innerHTML = element.dataset.originalHTML;
    }

    let charIndex = 0;
    let highlightStart = start;
    let highlightEnd = start + length + 1;
    let started = false;
    let finished = false;

    function walk(node) {
        if (finished) return;

        if (node.nodeType === Node.TEXT_NODE) {
            const text = node.textContent;
            const textLength = text.length;
            const nodeStart = charIndex;
            const nodeEnd = nodeStart + textLength;

            // Check if this node contains the highlight range
            if (highlightEnd > nodeStart && highlightStart < nodeEnd) {
                const localStart = Math.max(highlightStart - nodeStart, 0);
                const localEnd = Math.min(highlightEnd - nodeStart, textLength);

                const beforeText = text.slice(0, localStart);
                const highlightText = text.slice(localStart, localEnd);
                const afterText = text.slice(localEnd);

                const parent = node.parentNode;

                if (beforeText) parent.insertBefore(document.createTextNode(beforeText), node);

                const span = document.createElement('span');
                span.className = 'syi-highlighted-word';
                span.style.backgroundColor = 'yellow';
                span.textContent = highlightText;
                parent.insertBefore(span, node);

                if (afterText) parent.insertBefore(document.createTextNode(afterText), node);

                parent.removeChild(node);

                // Continue walking if word spans multiple nodes
                if (nodeEnd >= highlightEnd) finished = true;
            }

            charIndex += textLength;
        } else if (node.nodeType === Node.ELEMENT_NODE) {
            for (const child of Array.from(node.childNodes)) {
                walk(child);
                if (finished) break;
            }
        }
    }

    walk(element);

    // Scroll into view if highlighted
    const highlightSpan = element.querySelector('.syi-highlighted-word');
    if (highlightSpan) {
        highlightSpan.scrollIntoView({ behavior: 'auto', block: 'center' });
        window.scrollBy(0, -50);
    }

    clearTimeout(this.clearHighlightTimeout);
    if (this.isReadAloudActive) {
        this.clearHighlightTimeout = setTimeout(() => {
            this.clearHighlight();
        }, 2000);
    }
};


YourInclusion.prototype.clearHighlight = function () { // Clear Highlight Functionality reworked
    if (this.currentlyHighlightedElement) {
        const el = this.currentlyHighlightedElement;

        if (el.dataset.originalHTML) {
            el.innerHTML = el.dataset.originalHTML;
            delete el.dataset.originalHTML;
        }

        el.style.backgroundColor = '';

        this.currentlyHighlightedElement = null;
    }

    clearTimeout(this.clearHighlightTimeout);
    this.clearHighlightTimeout = null;
};


// Enable Default Click-to-Read
YourInclusion.prototype.enableDefaultClickToRead = function () { // Code reworked for better reliability and performance
    if (!this.defaultClickToReadHandler) {
        this.defaultClickToReadHandler = (event) => {
            const el = event.currentTarget;

            const now = Date.now();
            const lastClickTime = el.getAttribute('data-last-click-time');
            const cooldown = 1000; 

            if (lastClickTime && now - parseInt(lastClickTime, 10) < cooldown) {
                return;
            }

            el.setAttribute('data-last-click-time', now); 

            if (this.readElementsCache?.has(el)) {
                this.readElementsCache.delete(el);
            }

            this.readElementContent(event);
        };
    }

    const elements = document.querySelectorAll('h1, h2, h3, h4, h5, h6, p, span, a, button, label, td, th, caption, blockquote, figcaption, article, section, aside');
    elements.forEach((element) => {
        element.addEventListener('click', this.defaultClickToReadHandler);
    });

    this.defaultClickToReadEnabled = true;
};



YourInclusion.prototype.disableDefaultClickToRead = function () {
    if (!this.defaultClickToReadHandler) return;

    const elements = document.querySelectorAll('h1, h2, h3, h4, h5, h6, p, span, a, button, label, td, th, caption, blockquote, figcaption, article, section, aside');
    elements.forEach((element) => {
        element.removeEventListener('click', this.defaultClickToReadHandler);
    });

    this.defaultClickToReadEnabled = false;
};



// Read Element Content with Highlighting
YourInclusion.prototype.readElementContent = function (event) {
    const element = event.target;
    if (element.closest('#read-aloud-toolbar') || element.tagName === 'BUTTON') {
        return;
    }
    if (this.readElementsCache.has(element)) {
        return;
    }
    this.readElementsCache.add(element);

    const text = element.innerText || element.value || '';
    const msg = new SpeechSynthesisUtterance(text);
    msg.volume = this.currentVolume || 1;
    msg.rate = this.currentSpeed || 1;

    const words = text.split(' ');
    let wordIndex = 0;

    msg.onboundary = (boundaryEvent) => {
        if (boundaryEvent.name === 'word') {
            const wordStart = boundaryEvent.charIndex;
            const wordLength = words[wordIndex]?.length || 0;
            this.highlightWord(element, wordStart, wordLength); //Changed to highlight word instead of text
            wordIndex++;
        }
    };

    msg.onend = () => {
        this.clearHighlight(element);
    };

    speechSynthesis.speak(msg);
};

// Play Entire Page Read Aloud with Highlighting
YourInclusion.prototype.playReadAloud = function () {   //Code reworked for better reliability and performance
    if (!this.isReadAloudActive) {
        this.isReadAloudActive = true;
        this.isReadingNow = true;
    }

    this.prepareContentToRead();

    // Scroll to current element instead of restarting
    const currentElement = this.contentToRead[this.currentContentIndex ?? 0];
    if (currentElement) {
        currentElement.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }

    this.readCurrentContent(); // Resume from saved index
};


YourInclusion.prototype.pauseReadAloud = function () {
    speechSynthesis.pause();  
    this.isReadAloudActive = false;
};

YourInclusion.prototype.readCurrentContent = function () {
    if (!this.isReadAloudActive) return;

    this.prepareContentToRead();

    if (this.currentContentIndex >= this.contentToRead.length) return;

    const currentElement = this.contentToRead[this.currentContentIndex];
    this.readElementsCache.add(currentElement);
    this.currentParagraphIndex = this.currentContentIndex; // keep everything in sync

    const text = currentElement.innerText.trim();
    const words = text.split(/\s+/);

    if (this.currentWordIndex >= words.length) {
        this.currentWordIndex = 0;
        this.currentContentIndex++;
        this.readCurrentContent();
        return;
    }

    const currentWord = words[this.currentWordIndex];
    const wordStartIndex = text.indexOf(currentWord);

    if (this.currentWordIndex >= words.length) {
        this.currentWordIndex = 0;
        this.currentContentIndex++;
        this.readCurrentContent();
        return;
    }
    

    this.highlightWord(currentElement, wordStartIndex, currentWord.length);

    const utterance = new SpeechSynthesisUtterance(currentWord);
    utterance.volume = this.currentVolume ?? 1;
    utterance.rate = this.currentSpeed || 1.5;

    utterance.onend = () => {
        this.clearHighlight(currentElement);
        this.currentWordIndex++;
        if (this.isReadAloudActive) {
            this.readCurrentContent();
        }
    };

    speechSynthesis.cancel();
    speechSynthesis.speak(utterance);
};


// You can style the highlighted element with CSS
YourInclusion.prototype.addStylesForHighlight = function() {
    const style = document.createElement('style');
    style.innerHTML = `
        .highlighted {
            background-color: yellow; /* Add any style you prefer */
            transition: background-color 0.3s ease;
        }
    `;
    document.head.appendChild(style);
};
// Cursor Read-Aloud Toggle
YourInclusion.prototype.toggleCursorReadAloud = function (toggleState) {
    if (toggleState) {
        this.disableDefaultClickToRead(); 
        this.enableCursorReadAloud();
        this.stopReadAloud();
        this.isCursorReadAloudActive = true;
    } else {
        this.disableCursorReadAloud(); 
        this.enableDefaultClickToRead(); 
        this.isCursorReadAloudActive = false;
    }
};

// Enable Cursor Read Aloud
YourInclusion.prototype.enableCursorReadAloud = function () {
    if (this.isCursorReadAloudActive) return;

    if (!this.readElementsCache) {
        this.readElementsCache = new Set();
    }

    const elements = document.querySelectorAll(
        'h1, h2, h3, h4, h5, h6, p, span, a, button, label, td, th, caption, blockquote, figcaption, article, section, aside'
    );
    this.cursorReadElements = elements;

    elements.forEach((element) => {
        let hoverTimeout;
        let hasRead = false;

        const readHandler = () => {
            if (hasRead) return;

            this.clearHighlight();
            this.readElementsCache.delete(element);

            if (!this.contentToRead || !this.contentToRead.length) {
                this.prepareContentToRead();
            }

            if (this.isReadingNow === true) {
                // Continuous reading mode
                const index = Array.from(this.contentToRead).indexOf(element);
                if (index !== -1) {
                    this.currentContentIndex = index;
                    this.currentWordIndex = 0;
                    element.scrollIntoView({ behavior: 'smooth', block: 'center' });
                    this.readCurrentContent();
                }
            } else {
                // Single read only
                this.singleReadOnHover(element);
            }

            hasRead = true;
        };

        const onMouseEnter = () => {
            hoverTimeout = setTimeout(readHandler, 1500);
        };

        const onMouseLeave = () => {
            clearTimeout(hoverTimeout);
            hasRead = false;
        };

        element.addEventListener('mouseenter', onMouseEnter);
        element.addEventListener('mouseleave', onMouseLeave);

        element.cursorReadAloudHandlers = {
            enter: onMouseEnter,
            leave: onMouseLeave
        };
    });

    this.isCursorReadAloudActive = true;
};


// Disable Cursor Read Aloud
YourInclusion.prototype.disableCursorReadAloud = function () {
    if (!this.isCursorReadAloudActive) return;

    if (this.cursorReadElements) {
        this.cursorReadElements.forEach((element) => {
            const handlers = element.cursorReadAloudHandlers;
            if (handlers) {
                element.removeEventListener('mouseenter', handlers.enter);
                element.removeEventListener('mouseleave', handlers.leave);
                delete element.cursorReadAloudHandlers;
            }
        });
    }

    this.resetReadProgress();              // Optional: reset any current reading state
    this.enableDefaultClickToRead();       // Restore default click reading if needed

    this.isCursorReadAloudActive = false;
};
YourInclusion.prototype.singleReadOnHover = function(element) {  // New Function for single read 
    if (!element) return;

    // If already reading this element, skip (optional)
    if (this.readElementsCache && this.readElementsCache.has(element)) return;

    if (!this.readElementsCache) this.readElementsCache = new Set();
    this.readElementsCache.add(element);

    const text = element.innerText || element.value || '';
    if (!text.trim()) return;

    const msg = new SpeechSynthesisUtterance(text);
    msg.volume = this.currentVolume || 1;
    msg.rate = this.currentSpeed || 1;

    const words = text.split(' ');
    let wordIndex = 0;

    msg.onboundary = (boundaryEvent) => {
        if (boundaryEvent.name === 'word') {
            const wordStart = boundaryEvent.charIndex;
            const wordLength = words[wordIndex]?.length || 0;
            this.highlightWord(element, wordStart, wordLength);
            wordIndex++;
        }
    };

    msg.onend = () => {
        this.clearHighlight(element);
    };

    speechSynthesis.speak(msg);
};

YourInclusion.prototype.prepareContentToRead = function () { // Prepare content to read 
    if (!this.contentToRead) {
        const elements = document.querySelectorAll('h1, h2, h3, h4, h5, h6, p, span, a, button, label, td, th, caption, blockquote, figcaption, article, section, aside');

        this.contentToRead = Array.from(elements).filter(el => {
            const text = el.innerText.trim();
            return text;
        });
    }

    if (!this.readElementsCache) {
        this.readElementsCache = new Set();
    }

    if (this.currentContentIndex === undefined) {
        this.currentContentIndex = 0;
        this.currentWordIndex = 0;
        this.currentParagraphIndex = 0;
    }
};

YourInclusion.prototype.readPreviousLine = function () {
    this.prepareContentToRead();

    if (this.currentParagraphIndex <= 0) return;

    speechSynthesis.cancel();

    if (this.readLineTimeout) {
        clearTimeout(this.readLineTimeout);
    }

    this.currentParagraphIndex--;
    this.currentContentIndex = this.currentParagraphIndex;
    this.currentWordIndex = 0;

    const currentElement = this.contentToRead[this.currentParagraphIndex];
    const text = currentElement.innerText.trim();

    if (!text) {
        this.readPreviousLine();
        return;
    }

    this.clearHighlight();

    this.readLineTimeout = setTimeout(() => {
        this.currentlyHighlightedElement = currentElement;
        currentElement.style.backgroundColor = 'yellow';

        const utterance = new SpeechSynthesisUtterance(text);
        utterance.volume = this.currentVolume || 1;
        utterance.rate = this.currentSpeed || 1;

        utterance.onerror = () => this.clearHighlight();

        utterance.onend = () => {
            clearTimeout(this.clearHighlightTimeout);
            this.clearHighlightTimeout = setTimeout(() => {
                this.clearHighlight();
            }, 500);

            if (this.isReadingNow && this.currentParagraphIndex < this.contentToRead.length - 1) {
                this.currentParagraphIndex++;
                this.readNextLine(); 
            }
        };

        speechSynthesis.speak(utterance);
    }, 400);
};


YourInclusion.prototype.readNextLine = function () {
    this.prepareContentToRead();

    if (this.currentParagraphIndex >= this.contentToRead.length - 1) return;

    speechSynthesis.cancel();

    if (this.readLineTimeout) {
        clearTimeout(this.readLineTimeout);
    }

    this.currentParagraphIndex++;
    this.currentContentIndex = this.currentParagraphIndex;
    this.currentWordIndex = 0;

    const currentElement = this.contentToRead[this.currentParagraphIndex];
    const text = currentElement.innerText.trim();

    if (!text) {
        this.readNextLine();s
        return;
    }

    this.clearHighlight();

    this.readLineTimeout = setTimeout(() => {
        this.currentlyHighlightedElement = currentElement;
        currentElement.style.backgroundColor = 'yellow';

        const utterance = new SpeechSynthesisUtterance(text);
        utterance.volume = this.currentVolume || 1;
        utterance.rate = this.currentSpeed || 1;

        utterance.onerror = () => this.clearHighlight();

        utterance.onend = () => {
            clearTimeout(this.clearHighlightTimeout);
            this.clearHighlightTimeout = setTimeout(() => {
                this.clearHighlight();
            }, 500);

           
            if (this.isReadingNow && this.currentParagraphIndex < this.contentToRead.length - 1) {
                this.currentParagraphIndex++;
                this.readNextLine(); 
            }
        };

        speechSynthesis.speak(utterance);
    }, 400);
};




YourInclusion.prototype.readCurrentLine = function () {
    const elements = document.querySelectorAll('h1, h2, h3, h4, h5, h6, p, span,  a, button, label, td, th, caption, blockquote, figcaption, article, section, aside'); // Added more elements to the selector

    if (!elements.length) {
        return;
    }

    if (
        this.currentParagraphIndex === undefined ||
        this.currentParagraphIndex >= elements.length
    ) {
        return;
    }

    const currentElement = elements[this.currentParagraphIndex];
    this.speakText(currentElement);
};

YourInclusion.prototype.speakText = function (element) {
    const text = element.innerText || '';
    const msg = new SpeechSynthesisUtterance(text);
    msg.volume = this.currentVolume || 1;
    msg.rate = this.currentSpeed || 1;
    speechSynthesis.cancel();
    speechSynthesis.speak(msg);
};


YourInclusion.prototype.resetReadProgress = function () {
    this.currentContentIndex = 0;
    this.currentWordIndex = 0;
    localStorage.removeItem('currentContentIndex');
    localStorage.removeItem('currentWordIndex');
    this.readElementsCache = new Set();

};

YourInclusion.prototype.allowReReadCurrentElement = function () { // Function added to allow re-reading of the current element
  
    if (!this.readElementsCache) {
        this.readElementsCache = new Set();
    }
    
    const currentElement = this.contentToRead?.[this.currentContentIndex];
    if (currentElement && this.readElementsCache.has(currentElement)) {
        this.readElementsCache.delete(currentElement);
    }
};


// Stop Read Aloud
YourInclusion.prototype.stopReadAloud = function () { 
    speechSynthesis.cancel();
    // this.currentContentIndex = 0;
    // this.currentWordIndex = 0;
    document.querySelectorAll('[data-original-text]').forEach((element) => {
        this.clearHighlight(element);
    });
    this.isReadAloudActive = false;
    this.isReadingNow = false;
    this.readElementsCache = new Set();
    localStorage.setItem('readAloudActive', false); 
};

YourInclusion.prototype.stopAllReadAloud = function () { //  Function changed so that current index reset to 0
    this.stopReadAloud();
    this.currentContentIndex = 0;
    this.currentParagraphIndex = 0;
    this.currentWordIndex = 0;
    this.contentToRead = null;
    localStorage.setItem('currentContentIndex', 0);
     localStorage.setItem('readAloudActive', false); 
};


// Keyboard Navigation
YourInclusion.prototype.initKeyboardNavigation = function () { // function split into two

    this._keyboardNavHandler = this.handleKeyboardNavigation.bind(this);

    const btn = this.shadowRoot.querySelector('#keyboard-navigation-btn');

    btn?.addEventListener('click', () =>{ 
    this.toggleKeyboardNavigation();
   this.saveToolbarStateToSession(); // added this function to save state
}
);
    document.addEventListener('keydown', (e) => {
    if ((e.altKey || e.ctrlKey) && e.key === '7') {  // Added Control + 7 to start keyboard navigation
        e.preventDefault();
        this.toggleKeyboardNavigation();
    }
});

      document.addEventListener('keydown', (e) => {  // To prevent default behavior of Alt key
        if (e.key === 'Alt') {
             e.preventDefault();
             }
             });
};

// Shared toggle helper
YourInclusion.prototype.toggleKeyboardNavigation = function () {
    this.keyboardNavigationActive = !this.keyboardNavigationActive;
    this.setActiveButton('keyboard-navigation-btn', this.keyboardNavigationActive);
 

    if (this.keyboardNavigationActive) {
        document.addEventListener('keydown', this._kbHandler, true);
        this.enableKeyboardNavigation();
        this.showKeyboardNavigationPopup();
    } else {
        document.removeEventListener('keydown', this._kbHandler, true);
        this.disableKeyboardNavigation();
        this.hideKeyboardNavigationPopup();
        this.clearAllSelectionHighlight();
    }
};


// Enable Keyboard Navigation
YourInclusion.prototype.enableKeyboardNavigation = function () {  // Function changed for better reliability
    document.addEventListener('keydown', this._keyboardNavHandler, true); 
    document.body.classList.add('keyboard-navigation-active');
};

// Disable Keyboard Navigation 
YourInclusion.prototype.disableKeyboardNavigation = function () {   // Function changed for better reliability
    document.removeEventListener('keydown', this._keyboardNavHandler, true); 
    document.body.classList.remove('keyboard-navigation-active');
    this.clearSelectionHighlight();
};



// Handle Keyboard Navigation
YourInclusion.prototype.handleKeyboardNavigation =  async  function (e) { // Detect keyboard layout removed
    if (!this.keyboardNavigationActive) return;
    const SELECTORS =
        'a[href], button, input, textarea, select, [tabindex]:not([tabindex="-1"])';
    const focusable = [...document.querySelectorAll(SELECTORS)]
        .filter((el) => !el.disabled && el.offsetParent !== null);

    let idx = focusable.indexOf(document.activeElement);

    const moveFocus = (step) => {
        if (!focusable.length) return;
        idx = (idx + step + focusable.length) % focusable.length;
        focusable[idx].focus();
        this.highlightSelection(focusable[idx]);
    };

    const key = {

        ArrowDown: () => moveFocus(+1),
        ArrowUp: ()   => moveFocus(-1),
        ArrowLeft: () => this.scrollPage('left'),
        ArrowRight:()=> this.scrollPage('right'),

 
        Enter:   () => document.activeElement?.click(),
        Escape:  () => this.hideKeyboardNavigationPopup(), // changed to call a different function for f2 to work correctly
        F2:      () => this.showKeyboardNavigationPopup(),

        KeyB: () => e.shiftKey
            ? this.shadowRoot.querySelector('#blue-filter-btn')?.click()
            : this.navigateToNextButton(),

        KeyK: () => e.shiftKey
            ? this.shadowRoot.querySelector('#accessible-font-btn')?.click()
            : this.navigateToNextLink(),

        KeyI: () => e.shiftKey
            ? this.shadowRoot.querySelector('#remove-images-btn')?.click()
            : this.shadowRoot.querySelector('#remove-audio-btn')?.click(),

        KeyA: () => e.shiftKey
            ? this.shadowRoot.querySelector('#stop-animations-btn')?.click()
            : this.scrollPage('left'),

        KeyR: () => e.shiftKey
            ? this.shadowRoot.querySelector('#reset-btn1')?.click()
            : this.shadowRoot.querySelector('#read-aloud-btn')?.click(),

        KeyP: () => e.shiftKey
            ? this.shadowRoot.querySelector('#highlight-links-btn')?.click()
            : this.increaseFontSize(),

        KeyM: () => e.shiftKey
            ? this.shadowRoot.querySelector('#highlight-headers-btn')?.click()
            : this.decreaseFontSize(),

        KeyC: () => e.shiftKey
            ? this.shadowRoot.querySelector('#contrast-btn')?.click()
            : this.shadowRoot.querySelector('#cursor-size-btn')?.click(),

        
        Equal: () => {
            if (e.shiftKey) {
                this.shadowRoot.querySelector('#zoom-toggle-btn')?.click();
            }
        },
        NumpadAdd: () => {
            this.shadowRoot.querySelector('#zoom-toggle-btn')?.click();
        },
        KeyV: () => {
        if (!e.shiftKey) {
            this.shadowRoot.querySelector('#remove-audio-btn')?.click();
        }
    },


        KeyN: () => e.shiftKey && this.shadowRoot.querySelector('#night-mode-btn')?.click(),
        KeyT: () => e.shiftKey && this.shadowRoot.querySelector('#text-spacing-btn')?.click(),

        KeyL: () => e.shiftKey
            ? this.shadowRoot.querySelector('#line-height-btn')?.click()
            : this.navigateToNextList(),

        KeyS: () => e.shiftKey
            ? this.shadowRoot.querySelector('#save-settings-btn')?.click()
            : this.scrollPage('down'),

        KeyF: () => e.shiftKey && this.navigateToNextFormField(),
        KeyE: () => this.navigateToNextInputField(),

        KeyD: () => e.shiftKey
            ? this.navigateToNextJumpTag()
            : this.scrollPage('right'),

        KeyW: () => { if (!e.shiftKey) this.scrollPage('up'); },

        KeyU: () => this.navigateToStart(), // Added the call to the navigateToStart function
        KeyG: () => this.navigateToNextImage(),
        KeyH: () => this.navigateToNextHeading(),
        KeyJ: () => this.navigateToNextListEntry(),
        KeyO: () => this.navigateToNextCombobox(),
        KeyQ: () => this.navigateToNextEmbedded(),
        Digit1: () => this.navigateHeading1(),
        Numpad1: () => this.navigateHeading1(),
        Digit2: () => this.navigateHeading2(),
        Numpad2: () => this.navigateHeading2(),
        Digit3: () => this.navigateHeading3(),
        Numpad3: () => this.navigateHeading3(),
        Digit4: () => this.navigateHeading4(),
        Numpad4: () => this.navigateHeading4(),
        Digit5: () => this.navigateHeading5(),
        Numpad5: () => this.navigateHeading5(),
        Digit6: () => this.navigateHeading6(),
        Numpad6: () => this.navigateHeading6(),

    };
    const fn = key[e.code];
    if (fn) {
        e.preventDefault();   
        fn(e);
    }
};


// Focus on an Element
YourInclusion.prototype.focusElement = function (element) {
    if (element) {
        element.focus();
        element.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }
};

// Scroll the Page
YourInclusion.prototype.scrollPage = function (direction) {
    const scrollAmount = 800; 
    const scrollOptions = {
        behavior: 'smooth',
        left: 0,
        top: 0,
    };
    const findScrollableContainer = () => {
        const scrollableSelectors = [
            'html',                     
            'body',                     
            '.scroll-container',        
            'router-outlet',           
            '.mat-sidenav-content',     
            '[class*="content"]',       
        ];
        for (const selector of scrollableSelectors) {
            const element = document.querySelector(selector);
            if (element && (element.scrollHeight > element.clientHeight || element.scrollWidth > element.clientWidth)) {
                return element; 
            }
        }
        return document.documentElement || document.body;
    };
    const scrollContainer = findScrollableContainer();

    if (!scrollContainer) {
        return;
    }
    switch (direction) {
        case 'up':
            scrollOptions.top = -scrollAmount;
            break;
        case 'down':
            scrollOptions.top = scrollAmount;
            break;
        case 'left':
            scrollOptions.left = -scrollAmount;
            break;
        case 'right':
            scrollOptions.left = scrollAmount;
            break;
        default:
            return;
    }
    try {
        scrollContainer.scrollBy(scrollOptions);
    } catch (error) {
        window.scrollBy(scrollOptions);
    }
};

    

// Function to clear all highlights
YourInclusion.prototype.clearAllSelectionHighlight = function () {
    const highlightedElements = document.querySelectorAll('.highlighted'); 
    highlightedElements.forEach(element => {
        element.classList.remove('highlighted'); 
        element.style.outline = ''; 
        element.style.backgroundColor = ''; 
    });
}

// Show Keyboard Shortcuts Popup
YourInclusion.prototype.showKeyboardNavigationPopup = function () { // F3 key was removed as it was not used and R key asssigned to read aloud
    const existingPopup = this.shadowRoot.querySelector('#keyboard-navigation-popup');
    
    if (existingPopup) return;

    const popup = document.createElement('div');
    popup.id = 'keyboard-navigation-popup';
    popup.className = 'keyboard-popup';

    const header = document.createElement('div');
    header.className = 'keyboard-popup-header';
    header.innerHTML = `<h3>${language[CONFIG.LANGUAGE]['INSTRUCTIONS FOR THE USE OF KEYBOARD SHORTCUTS']}</h3><button class="close-popup-btn"><img src="${CONFIG.URLS.BASE_URL}/assets/xmark.svg" alt="Close" style="width: 16px; height: 16px; filter: invert(1);"></button>`;
    header.querySelector('.close-popup-btn').addEventListener('click', (event) => {
        event.stopPropagation();
        popup.remove(); 
    });
    popup.appendChild(header);

    const shortcuts = [
        { key: 'Esc', action: language[CONFIG.LANGUAGE]['EXIT_WEB_PAGE_NAVIGATION']},
        { key: 'F2', action: language[CONFIG.LANGUAGE]['SHOW_THIS_GUIDE']},
        { key: 'Tab', action: language[CONFIG.LANGUAGE]['SELECT_NEXT_ITEM']},
        { key: 'Shift + Tab', action: language[CONFIG.LANGUAGE]['SELECT_PREVIOUS_ITEM']},
        { key: 'U', action: language[CONFIG.LANGUAGE]['RESET_FOCUS_TO_START'] },
        { key: 'H', action: language[CONFIG.LANGUAGE]['NEXT_HEADING'] },
        { key: 'G', action: language[CONFIG.LANGUAGE]['NEXT_IMAGE_GRAPHIC'] },
        { key: 'K', action: language[CONFIG.LANGUAGE]['NEXT_LINK'] },
        { key: 'L', action: language[CONFIG.LANGUAGE]['NEXT_LIST'] },
        { key: 'E', action: language[CONFIG.LANGUAGE]['NEXT_INPUT_FIELD'] },
        { key: 'J', action: language[CONFIG.LANGUAGE]['NEXT_LIST_ENTRY'] },
        { key: 'O', action: language[CONFIG.LANGUAGE]['NEXT_COMBOBOX'] },
        { key: 'Q', action: language[CONFIG.LANGUAGE]['NEXT_EMBEDDED_OBJECT'] },
        { key: 'P', action: language[CONFIG.LANGUAGE]['INCREASE_FONT_SIZE'] },
        { key: 'M', action: language[CONFIG.LANGUAGE]['DECREASE_FONT_SIZE'] },
        { key: 'C', action: language[CONFIG.LANGUAGE]['CURSOR_SIZE'] },
        { key: 'V', action: language[CONFIG.LANGUAGE]['REMOVE_AUDIO'] }, // changed to V key
        { key: '1', action: language[CONFIG.LANGUAGE]['HEADING_1'] },
        { key: '2', action: language[CONFIG.LANGUAGE]['HEADING_2'] },
        { key: '3', action: language[CONFIG.LANGUAGE]['HEADING_3'] },
        { key: '4', action: language[CONFIG.LANGUAGE]['HEADING_4'] },
        { key: '5', action: language[CONFIG.LANGUAGE]['HEADING_5'] },
        { key: '6', action: language[CONFIG.LANGUAGE]['HEADING_6'] },
        { key: 'R', action: language[CONFIG.LANGUAGE]['READ_ALOUD'] }, // changed to R key
        { key: 'Shift + D', action: language[CONFIG.LANGUAGE]['NEXT_JUMP_TAG'] },
        { key: 'Shift + F', action: language[CONFIG.LANGUAGE]['NEXT_FORM_FIELD'] },
        { key: 'Shift + B', action: language[CONFIG.LANGUAGE]['BLUE_FILTER'] },
        { key: 'Shift + I', action: language[CONFIG.LANGUAGE]['REMOVE_IMAGES'] },
        { key: 'Shift + P', action: language[CONFIG.LANGUAGE]['HIGHLIGHT_LINKS'] },
        { key: 'Shift + M', action: language[CONFIG.LANGUAGE]['HIGHLIGHT_HEADERS'] },
        { key: 'Shift + "+"', action: language[CONFIG.LANGUAGE]['ZOOM_TOGGLE'] }, // changed to Shift + "+" for zoom toggle
        { key: 'Shift + N', action: language[CONFIG.LANGUAGE]['NIGHT_MODE'] },
        { key: 'Shift + T', action: language[CONFIG.LANGUAGE]['TEXT_SPACING'] },
        { key: 'Shift + L', action: language[CONFIG.LANGUAGE]['LINE_HEIGHT'] },
        { key: 'Shift + A', action: language[CONFIG.LANGUAGE]['STOP_ANIMATIONS'] },
        { key: 'Shift + K', action: language[CONFIG.LANGUAGE]['ACCESSIBLE_FONT'] },
        { key: 'Shift + C', action: language[CONFIG.LANGUAGE]['CONTRAST'] },
        { key: 'Shift + S', action: language[CONFIG.LANGUAGE]['SAVE_SETTINGS'] },
        { key: 'Shift + R', action: language[CONFIG.LANGUAGE]['RESET'] },
        { key: 'CTRL + 7', action: language[CONFIG.LANGUAGE]['START_KEYBOARD_NAVIGATION'] }, // changed to CTRL + 7
            
    ];

    const body = document.createElement('div');
    body.className = 'keyboard-popup-body';

    shortcuts.forEach(({ key, action }) => {
        const item = document.createElement('div');
        item.className = 'shortcut-item';
        item.innerHTML = `<span class="shortcut-key">${key}</span>: ${action}`;
        body.appendChild(item);
    });

    popup.appendChild(body);
    document.body.appendChild(popup);
    const isExtraLargeToolboxActive = this.stateManager.getState().isExtraLargeToolboxActive;

    if (isExtraLargeToolboxActive) {
        const toggleClassForElements = (selector, className) => {
            document.querySelectorAll(selector).forEach(element => {
                element.classList.add(className);
            });
        };
    toggleClassForElements('.keyboard-popup', 'Large-mode');
    toggleClassForElements('.keyboard-popup-body', 'Large-mode');
    toggleClassForElements('.keyboard-popup-header h3', 'Large-mode'); 
}
};

// Hide Keyboard Shortcuts Popup
YourInclusion.prototype.hideKeyboardNavigationPopup = function () {
    const popup = this.shadowRoot.querySelector('#keyboard-navigation-popup');
    if (popup) {
        popup.remove();
    }
};
// Highlight Selection
YourInclusion.prototype.highlightSelection = function (element) {
    if (this.currentHighlight) {
        this.currentHighlight.classList.remove('keyboard-focus');
    }
    if (element) {
        element.classList.add('keyboard-focus');
        this.currentHighlight = element;
    }
};

// Clear Selection Highlight
YourInclusion.prototype.clearSelectionHighlight = function () {
    if (this.currentHighlight) {
        this.currentHighlight.classList.remove('keyboard-focus');
        this.currentHighlight = null;
    }
};

// Navigate to Next Element Helper
YourInclusion.prototype.navigateToNextElement = function (type) {
    const allElements = Array.from(document.querySelectorAll('*:not(.syi-toolbox):not(.syi-toolbox *):not(.font-size-popup):not(.syi-font-size-popup *):not(#keyboard-navigation-popup *)'));
    const current = document.activeElement;
    let currentIndex = allElements.indexOf(current);
    let nextIndex = -1;
    const types = Array.isArray(type) ? type : [type];
    const matchesType = (element) => types.includes(element.tagName.toLowerCase());

    // Check for Shift key press
    const isShiftPressed = event.shiftKey;

    // Find the next matching element
    for (let i = currentIndex + 1; i < allElements.length; i++) {
        if (matchesType(allElements[i])) {
            nextIndex = i;
            break;
        }
    }

    if (nextIndex === -1) {
        for (let i = 0; i <= currentIndex; i++) {
            if (matchesType(allElements[i])) {
                nextIndex = i;
                break;
            }
        }
    }

    if (nextIndex !== -1) {
        const targetElement = allElements[nextIndex];
        const previouslyHighlighted = document.querySelector('.highlighted');
        if (previouslyHighlighted) {
            previouslyHighlighted.classList.remove('highlighted');
        }
        if (['input', 'textarea', 'select'].includes(targetElement.tagName.toLowerCase()) && isShiftPressed) {
            targetElement.blur(); 

            
            setTimeout(() => {
                targetElement.focus(); 
                targetElement.classList.add('highlighted');
            }, 1000); 
        } else {
        
            if (!targetElement.hasAttribute('tabindex')) {
                targetElement.setAttribute('tabindex', '-1');
            }

            targetElement.focus();
            targetElement.classList.add('highlighted'); 
        }
    }
};

YourInclusion.prototype.navigateHeading1 = function () {
    this.navigateToNextElement('h1');
};
YourInclusion.prototype.navigateHeading2 = function () {
    this.navigateToNextElement('h2');
};
YourInclusion.prototype.navigateHeading3 = function () { // Fixed h3 navigation
    this.navigateToNextElement('h3');
};
YourInclusion.prototype.navigateHeading4 = function () {
    this.navigateToNextElement('h4');
};
YourInclusion.prototype.navigateHeading5 = function () {
    this.navigateToNextElement('h5');
};
YourInclusion.prototype.navigateHeading6 = function () {
    this.navigateToNextElement('h6');
};

YourInclusion.prototype.navigateToNextHeading = function () {
    this.navigateToNextElement(['h1', 'h2', 'h3', 'h4', 'h5', 'h6']);
};

YourInclusion.prototype.navigateToNextJumpTag = function () {
    this.navigateToNextElement('[id]');
};

YourInclusion.prototype.navigateToNextFormField = function () {
    this.navigateToNextElement('form'); 
};

YourInclusion.prototype.navigateToNextListEntry = function () { // Function changed to improve reliability
    this.navigateToNextElement(['ul', 'li', 'ol', 'li']);
};


YourInclusion.prototype.navigateToNextCombobox = function () {
    this.navigateToNextElement('select');
};

YourInclusion.prototype.navigateToNextEmbedded = function () {
    this.navigateToNextElement(['embed', 'object', 'iframe']);
};

YourInclusion.prototype.navigateToNextButton = function () {
    this.navigateToNextElement('button');
};

YourInclusion.prototype.navigateToNextLink = function () {
    this.navigateToNextElement('a');
};

YourInclusion.prototype.navigateToNextImage = function () {
    this.navigateToNextElement('img');
};
YourInclusion.prototype.navigateToNextList = function () {
    this.navigateToNextElement(['ul', 'ol']);
};
YourInclusion.prototype.navigateToNextInputField = function () {
    this.navigateToNextElement(['input', 'textarea', 'select']);
};


// Navigate to Start
YourInclusion.prototype.navigateToStart = function () {
    const isVisible = (el) => {
        const style = window.getComputedStyle(el);
        return (
            style &&
            style.display !== 'none' &&
            style.visibility !== 'hidden' &&
            style.opacity !== '0' &&
            el.offsetParent !== null &&
            el.offsetWidth > 0 &&
            el.offsetHeight > 0
        );
    };

    const findFirstVisibleElement = (parent) => {
        for (const child of parent.children) {
            if (isVisible(child)) {
                if (child.children.length > 0) {
                    const nested = findFirstVisibleElement(child);
                    if (nested) return nested;
                }
                return child;
            }
        }
        return null;
    };

    const target = findFirstVisibleElement(document.body);
    if (target) {
        target.scrollIntoView({ behavior: 'smooth', block: 'start' });
        target.focus?.();
        this.highlightSelection?.(target);
    } else {
        // Fallback if nothing found
        window.scrollTo({ top: 0, behavior: 'smooth' });
    }
};


YourInclusion.prototype.increaseFontSize = function () { 
    const fontSizeButton = this.shadowRoot.querySelector('#font-size-btn');
    if (fontSizeButton) {
        fontSizeButton.click();
        setTimeout(() => {
            const increaseButton = this.shadowRoot.querySelector('#increase-font-btn');
            if (increaseButton) {
                increaseButton.click();
                setTimeout(() => fontSizeButton.click(), 100); // Close the popup added
            }
        }, 100);
    }
};

YourInclusion.prototype.decreaseFontSize = function () {
    const fontSizeButton = this.shadowRoot.querySelector('#font-size-btn');
    if (fontSizeButton) {
        fontSizeButton.click();
        setTimeout(() => {
            const decreaseButton = this.shadowRoot.querySelector('#decrease-font-btn');
            if (decreaseButton) {
                decreaseButton.click();
        
                setTimeout(() => fontSizeButton.click(), 100); // Close the popup added
            }
        }, 100);
    }
};

YourInclusion.prototype.checkToolbarState = function () { 
    const storedState = localStorage.getItem('toolbarState');

    if (!storedState) {
        localStorage.removeItem('syi-nightMode');
        localStorage.removeItem('readAloudActive');
        const appState = JSON.parse(localStorage.getItem('AppState')) || {};
        const currentState = this.stateManager.getState() || {};
        delete currentState.isExtraLargeToolboxActive; 

        localStorage.setItem('AppState', JSON.stringify(currentState));
        return;
    }
    let toolbarState;
    try {
        toolbarState = JSON.parse(storedState);
    } catch (error) {
        return;
    }
    const activeButtons = Array.isArray(toolbarState.activeButtons) ? toolbarState.activeButtons : [];
    if (!activeButtons.includes("night-mode-btn")) {
        localStorage.removeItem('syi-nightMode');
    }
    if (!activeButtons.includes("read-aloud-btn")) {
        localStorage.removeItem('readAloudActive');
    }
};


// Initialize on Page Load and Validation
YourInclusion.prototype.fetchAndValidateLicense = async function () {
    const url = CONFIG.URLS.API_Endpoint;
    const payload = {
        websiteUrl: window.location.origin,
    };
    
    try {
        const response = await fetch(url, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify(payload),
        });

        if (!response.ok) {
           
            throw new Error(`HTTP error! Status: ${response.status}`);
            
        }

        const data = await response.json();
        this.apiJson = data;
        return this.apiJson;
    } catch (error) {
        throw error;
    }
};

YourInclusion.prototype.startPlugin = async function () { 
    this.checkToolbarState();
    this.initializeAccessibilityToolbox();

    setTimeout(() => {
        if (!this.isFirstInitRun) {
            this.isFirstInitRun = true; 
            InitializePlugIn.call(this); 
            this.loadToolbarState(); 
        }
    }, 500); 
      

};


YourInclusion.prototype.validateAndStartPlugin = async function () {    this.startPlugin(); return;
    let isLicenseValid = false;

    try {
        let apiJson;
        const storedLicense = sessionStorage.getItem('pluginLicense');
        if (storedLicense) {
            apiJson = JSON.parse(storedLicense);
            if (new Date(apiJson.expireDate) <= new Date()) {
                sessionStorage.removeItem('pluginLicense');
                apiJson = await this.fetchAndValidateLicense(); 
            }
        } else {
            apiJson = await this.fetchAndValidateLicense();
        }
        if (apiJson.isValid && new Date(apiJson.expireDate) > new Date()) {
            sessionStorage.setItem('pluginLicense', JSON.stringify(apiJson));
    
        }
        const storedConfig = localStorage.getItem('config');
        if (!storedConfig) {
            const config = {
                languageIsoCode: apiJson.languageIsoCode,
                colorCode: apiJson.colorCode,
            };
            localStorage.setItem('config', JSON.stringify(config));
            ;
        } 
        if (apiJson.isValid && new Date(apiJson.expireDate) > new Date()) {
            isLicenseValid = true;
        }
if (isLicenseValid) {
    this.startPlugin();
    const savedState = JSON.parse(localStorage.getItem('toolbarState')) || {};
    this.selectedHeaderColor = savedState.popupColor || localStorage.getItem('popupHeaderColor') || apiJson.colorCode || '#393636';
    this.resetSelectedColor = this.selectedHeaderColor;
    this.defaultLanguage = savedState.popupLanguage || localStorage.getItem('popupLanguage') || apiJson.languageIsoCode || 'en-US';
    document.documentElement.style.setProperty('--bg-color', this.selectedHeaderColor);

    let config = localStorage.getItem('config');
    if (config) {
        config = JSON.parse(config);
    } else {
        config = {
            BACKGROUND_COLOR: this.selectedHeaderColor,
            LANGUAGE: this.defaultLanguage
        };
    }
    CONFIG.LANGUAGE = this.defaultLanguage;
    config.BACKGROUND_COLOR = this.selectedHeaderColor;
    config.LANGUAGE = this.defaultLanguage;
    this.updateToolbarLanguage();
    localStorage.setItem('config', JSON.stringify(config));


}        
    } catch (error) {
        console.log("Error during license validation:", error);
    }

    
    return isLicenseValid;
};

// Used to check for liscence when plugin resets
YourInclusion.prototype.validateAndStartPluginReset = async function () {
    try {
        const apiJson = await this.fetchAndValidateLicense();
        if (!apiJson || !apiJson.isValid) {
            const toolbox = document.querySelector('.syi-toolbox');
            if (toolbox) {
                toolbox.remove();
            }
        
            const sideButtons = document.querySelectorAll('.syi-side-button'); 
            sideButtons.forEach(button => button.remove());
        }
        sessionStorage.setItem('pluginLicense', JSON.stringify(apiJson));
        const config = {
            languageIsoCode: apiJson.languageIsoCode || 'en-US',
            colorCode: apiJson.colorCode || '#393636',
        };
        
        localStorage.setItem('config', JSON.stringify(config));
        this.selectedHeaderColor = config.colorCode;
        this.defaultLanguage = config.languageIsoCode;
        document.documentElement.style.setProperty('--bg-color', this.selectedHeaderColor);
    
        this.updateToolbarLanguage();
    } catch (error) {
        console.log("Error during license validation and configuration:");
    }
};



YourInclusion.prototype.updateLanguageInConfig = function (apiLanguage) {
    let config = localStorage.getItem('config');
    
    if (config) {
        config = JSON.parse(config);
        config.LANGUAGE = apiLanguage;
        localStorage.setItem('config', JSON.stringify(config));
    }
};

YourInclusion.prototype.toggleSideButtonOnMobile = function (show) {
    const sideButton = this.shadowRoot.querySelector('#openToolboxButton');
    if (!sideButton) return;

    const isMobile = window.innerWidth <= 768;
    if (isMobile) {
        sideButton.style.display = show ? 'block' : 'none';
    }
};

document.addEventListener('DOMContentLoaded', () => {
    console.log("DOM fully loaded");

    // Step 1: Ensure Shadow Host exists before plugin initialization
    if (!document.querySelector('#syi-toolbox-host')) {
        const host = document.createElement('div');
        host.id = 'syi-toolbox-host';
        document.body.appendChild(host);
    }

    // Step 2: Safely initialize the plugin AFTER host is added
    setTimeout(() => {
        initializeInclusionPlugin();
    }, 0); // Optional delay
});

// Separate init logic for better control
async function initializeInclusionPlugin() {
    try {
        const plugin = new YourInclusion();
        const isLicenseValid = await plugin.validateAndStartPlugin();
        console.log("API URL:", CONFIG.URLS.API_Endpoint);

        // Optional: Test your API connectivity
        fetch(CONFIG.URLS.API_Endpoint + "/api-endpoint")
            .then(response => response.json())
            .then(data => console.log(data))
            .catch(error => console.log("Error fetching data:", error));

        if (!isLicenseValid) {
            console.warn("Plugin will not function due to invalid license.");
            return;
        }

        plugin.startObserving();
    } catch (err) {
        console.error("Plugin initialization failed:", err);
    }
}

