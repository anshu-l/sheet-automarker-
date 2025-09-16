// This function will fetch our local mapping file.
async function getProblemMapping() {
    const mappingURL = chrome.runtime.getURL('mapping.json');
    const response = await fetch(mappingURL);
    const mapping = await response.json();
    return mapping;
  }
  
  // Listen for the message from our popup script.
  chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
    if (request.action === "markProblems") {
      console.log("Striver content script received solved slugs:", request.solvedSlugs);
      
      // Use an async function to handle the entire process.
      const markTasks = async () => {
        const mapping = await getProblemMapping();
        const solvedSlugsSet = new Set(request.solvedSlugs);
        let problemsMarked = 0;
  
        // Find all the problem links on the page. They are inside 'td' elements.
        const allProblemLinks = document.querySelectorAll('td a');
  
        allProblemLinks.forEach(link => {
          const problemNameOnPage = link.textContent.trim();
  
          // Find the corresponding problem in our mapping file.
          const mappedProblem = mapping.find(p => p.problemName === problemNameOnPage);
  
          if (mappedProblem && solvedSlugsSet.has(mappedProblem.leetcodeSlug)) {
            // If we found a match and it's in our solved list, find its checkbox.
            // The checkbox is in the same table row <tr> as the link.
            const tableRow = link.closest('tr');
            if (tableRow) {
              const checkbox = tableRow.querySelector('input[type="checkbox"]');
              if (checkbox && !checkbox.checked) {
                // If the checkbox exists and isn't already checked, click it.
                checkbox.click();
                problemsMarked++;
              }
            }
          }
        });
        
        // Send the result back to the popup.
        sendResponse({ status: "success", marked: problemsMarked });
      };
  
      markTasks();
      return true; // Keep the message channel open for the async response.
    }
  });