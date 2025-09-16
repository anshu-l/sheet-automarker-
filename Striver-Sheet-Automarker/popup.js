document.addEventListener('DOMContentLoaded', function() {
    const syncButton = document.getElementById('syncBtn');
    const statusDiv = document.getElementById('status');
    const usernameInput = document.getElementById('username');
  
    syncButton.addEventListener('click', async function() {
      const username = usernameInput.value;
      if (!username) {
        statusDiv.textContent = 'Please enter your LeetCode username.';
        return;
      }
  
      statusDiv.textContent = 'Fetching solved problems from LeetCode...';
  
      // 1. Get solved problems from LeetCode (same as before).
      const [leetCodeTab] = await chrome.tabs.query({ active: true, url: "*://leetcode.com/*" });
      if (!leetCodeTab) {
        statusDiv.textContent = 'Error: Please open a LeetCode tab first.';
        return;
      }
      const leetCodeResponse = await chrome.tabs.sendMessage(leetCodeTab.id, {
        action: "fetchSolvedProblems",
        username: username
      });
  
      if (leetCodeResponse.error) {
        statusDiv.textContent = `Error: ${leetCodeResponse.error}`;
        return;
      }
      
      statusDiv.textContent = `Found ${leetCodeResponse.solvedSlugs.length} solved problems. Now marking them...`;
  
      // 2. Find the Striver A2Z Sheet tab.
      const [striverTab] = await chrome.tabs.query({ active: true, url: "*://takeuforward.org/strivers-a2z-dsa-course/strivers-a2z-dsa-course-sheet-2/" });
      if (!striverTab) {
        statusDiv.textContent = 'Error: Please open the Striver A2Z Sheet tab.';
        return;
      }
  
      // 3. Send the solved problems list to the Striver page content script.
      const striverResponse = await chrome.tabs.sendMessage(striverTab.id, {
        action: "markProblems",
        solvedSlugs: leetCodeResponse.solvedSlugs
      });
  
      if (striverResponse && striverResponse.status === "success") {
        statusDiv.textContent = `Success! Marked ${striverResponse.marked} new problems as done.`;
      } else {
        statusDiv.textContent = 'Something went wrong while marking problems.';
      }
    });
  });