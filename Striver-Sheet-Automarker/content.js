// This script is our "agent" running on leetcode.com.
// It stays dormant until it receives a message.
chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
  
    // It checks if the message is the one it's waiting for.
    if (request.action === "fetchSolvedProblems") {
      console.log("Content script received a request to fetch problems for user:", request.username);
  
      // This is the special query language (GraphQL) LeetCode uses.
      // We are asking for the 'titleSlug' (the unique URL name) of all
      // recent accepted submissions for the given username.
      const graphqlQuery = {
        operationName: "recentAcSubmissions",
        query: `query recentAcSubmissions($username: String!, $limit: Int!) {
          recentAcSubmissionList(username: $username, limit: $limit) {
            titleSlug
          }
        }`,
        variables: {
          username: request.username,
          limit: 2000 // A high limit to get all problems
        }
      };
  
      // We use the browser's 'fetch' API to send the request to LeetCode's server.
      // Because this script is running ON leetcode.com, this request is authenticated
      // and will not be blocked.
      fetch('https://leetcode.com/graphql', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Accept': '*/*'
        },
        body: JSON.stringify(graphqlQuery)
      })
      .then(response => response.json())
      .then(data => {
        // The data comes back nested. We extract just the list of slugs.
        const solvedSlugs = data.data.recentAcSubmissionList.map(submission => submission.titleSlug);
        // We use a Set to automatically remove any duplicate problem slugs.
        const uniqueSolvedSlugs = [...new Set(solvedSlugs)];
        console.log("Found unique solved problems:", uniqueSolvedSlugs);
        // Send the clean list back to the popup script that asked for it.
        sendResponse({ solvedSlugs: uniqueSolvedSlugs });
      })
      .catch(error => {
        console.error("Error fetching LeetCode data:", error);
        sendResponse({ error: error.toString() });
      });
      
      // This is important! It tells Chrome to keep the message channel open
      // because we will be sending our response back later (asynchronously).
      return true;
    }
  });