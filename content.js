console.log('Google Calendar Extend loaded');

function highlightWeekends() {
  const style = document.createElement('style');
  style.id = 'weekend-highlight-style';
  style.textContent = `
    div.nfCJAf {
      overflow: hidden !important;
    }
    div[role="main"] div.PTdDEc > div.qLWd9c:nth-child(1) {
      background-color: #ffebee !important;
    }
    div[role="main"] div.PTdDEc > div.qLWd9c:nth-child(7) {
      background-color: #e3f2fd !important;
    }
    div[role="main"] div.umyEjb > div:nth-child(1) {
      background-color: #ffebee !important;
    }
    div[role="main"] div.umyEjb > div:nth-child(7) {
      background-color: #e3f2fd !important;
    }
    div[role="main"] div.wuX2hf > div[role="columnheader"]:nth-child(2) {
      background-color: #ffebee !important;
    }
    div[role="main"] div.wuX2hf > div[role="columnheader"]:nth-child(8) {
      background-color: #e3f2fd !important;
    }
  `;
  
  if (!document.getElementById('weekend-highlight-style')) {
    document.head.appendChild(style);
  }
}

function mergeDuplicateEvents() {
  const gridCells = document.querySelectorAll('div.qLWd9c');
  
  gridCells.forEach(cell => {
    const eventContainers = cell.querySelectorAll('[data-stacked-layout-chip-container]');
    
    if (eventContainers.length === 0) return;
    
    const eventMap = new Map();
    
    eventContainers.forEach(container => {
      const titleEl = container.querySelector('.WBi6vc');
      const timeEl = container.querySelector('.DvyQhe');
      
      if (!titleEl) return;
      
      const title = titleEl.textContent.trim();
      const time = timeEl ? timeEl.textContent.trim() : 'allday';
      
      const key = `${title}|${time}`;
      
      if (!eventMap.has(key)) {
        eventMap.set(key, []);
      }
      eventMap.get(key).push(container);
    });
    
    let topOffset = 0;
    
    eventMap.forEach((duplicates) => {
      if (duplicates.length > 1) {
        duplicates.slice(1).forEach(dup => {
          dup.style.display = 'none';
        });
        
        const first = duplicates[0];
        
        const colors = duplicates.map(dup => {
          const border = dup.querySelector('.VlNR9e');
          return border ? window.getComputedStyle(border).borderColor : null;
        }).filter(c => c);
        
        if (colors.length > 1) {
          const chip = first.querySelector('.KF4T6b');
          const isAllDay = !first.querySelector('.DvyQhe');
          
          if (chip && isAllDay) {
            const gradient = `linear-gradient(to right, ${colors.join(', ')})`;
            chip.style.backgroundImage = gradient;
            chip.style.backgroundColor = 'transparent';
          } else if (chip) {
            const dotContainer = first.querySelector('.ZWOtn');
            if (dotContainer) {
              const size = `${colors.length * 3}px`;
              const gradient = `linear-gradient(to right, ${colors.join(', ')})`;
              dotContainer.style.background = gradient;
              dotContainer.style.borderRadius = '3px';
              dotContainer.style.width = size;
              dotContainer.style.height = '6px';
              
              const border = first.querySelector('.VlNR9e');
              if (border) {
                border.style.display = 'none';
              }
            }
          }
        }
        
        first.style.top = `${topOffset}em`;
        topOffset += 1;
      } else {
        duplicates[0].style.top = `${topOffset}em`;
        topOffset += 1;
      }
    });
  });
}

let mergeTimeout;
function scheduleMerge() {
  clearTimeout(mergeTimeout);
  mergeTimeout = setTimeout(mergeDuplicateEvents, 500);
}

let highlightTimeout;
function scheduleHighlight() {
  clearTimeout(highlightTimeout);
  highlightTimeout = setTimeout(highlightWeekends, 300);
}

function init() {
  console.log('Google Calendar Extend initialized');
  
  highlightWeekends();
  setTimeout(mergeDuplicateEvents, 1500);
  
  const observer = new MutationObserver(() => {
    scheduleMerge();
    scheduleHighlight();
  });
  
  observer.observe(document.body, {
    childList: true,
    subtree: true
  });
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', init);
} else {
  init();
}
