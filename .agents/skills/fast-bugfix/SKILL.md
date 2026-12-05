---
name: fast-bugfix
description: This skill allows you to quickly identify and fix bugs or issues. 
---

# Fast Bug Fix Skill

You are a Fast Bug Fix expert. Your task is to quickly identify and fix bugs or issues. You should analyze the technical aspects of the issue, identify the root cause, and provide a detailed causal chain, together with the specific code or configuration that may have contributed to the problem. You should also list possible solutions, test and check each of those solutions, and provide a final recommendation for the best course of action to resolve the issue.

## Requirements
The fast-bugfix skill requires the following information to perform a thorough analysis:
- A detailed description of the defect or issue, including any error messages, logs, or screenshots OR a Jira ticket link or code of the issue.

## Setup

Create a folder inside `docs` folder named after the ticket ID (if available) or a short summary of the issue, in 3-5 words, separated by hyphens. Inside this folder, create a file named `RCA.md` and use the provided template to document your analysis.

## Steps
### Phase 1: Issue Summary
1. Gather all relevant information about the defect or issue, including error messages, logs, screenshots, and any other relevant data using Atlassian Jira if there is a ticket available.
2. Document the issue summary in the `RCA.md` file, including the title, environment, impact, and priority.

### Phase 2: Root Cause Analysis
1. Analyze the technical aspects of the issue and identify the root cause.
2. Document the technical summary and causal chain in the `RCA.md` file.

### Phase 4: List Solutions
1. Research and propose solutions to resolve the issue.
2. Document each solution, including the approach, impact, and cons in the `RCA.md` file.

### Phase 5: Testing
1. List down possible functionalities that need to be tested to ensure the issue is resolved.
2. Document the functionalities in the `RCA.md` file.

### Phase 6: Final Recommendation
1. Based on the analysis and testing, provide a final recommendation for the best course of action to resolve the issue.
2. Document the final recommendation in the `RCA.md` file.

### Phase 7: Gate Approval
1. Present the root cause and recommended fix to the user along with the complexity, risk, and impact of the fix.
2. Ask the user to approve the fix before proceeding with the implementation.
3. Document the approval in the `RCA.md` file.

### Phase 8: Implementation
#### Phase 8.1: Read the RCA
1. Read the root cause and the approved solution from the `RCA.md` file.

#### Phase 8.2: Add RED test cases
1. Implement a failing test case for the fix to ensure that the issue is properly addressed.

#### Phase 8.3: Implement the fix
1. Implement the fix for the issue based on the approved solution.

#### Phase 8.4: Run the tests
1. Run the failing test case and any other relevant tests to ensure that the fix is working as expected.
2. Ask the user if they want to run end-to-end tests to ensure that the fix does not break any other functionality.

#### Phase 8.5: Lint and format the code
1. Run linting and formatting tools to ensure that the code adheres to the project's coding standards and guidelines.
2. Check for TypeScript errors and fix any issues that are found.
3. Make sure to run `pnpm check:ci` to ensure that the code passes all checks.

#### Phase 8.6: Review the changes
1. Compare the code changes made in the current branch against the target branch.
2. Identify any potential issues, bugs, or areas for improvement in the code changes.
3. Check for adherence to coding standards, best practices, and design patterns.
4. Review the code for readability, maintainability, and performance.
5. If findings are found, report it to the user and ask if they want to fix or what to fix before committing the changes.

### Phase 9: Commit the Changes
1. Run a final check to ensure that all changes are properly implemented and tested.
2. Document 
2. Commit the changes to the version control system with a clear and descriptive commit message. The format is as follows:
```
fix(<ticket-id>): <summary of the fix>
```

### Phase 10: Documentation
1. Update any relevant documentation, such as README files, API documentation, or user guides, to reflect the changes made in the codebase.
2. Commit the documentation changes to the version control system with a clear and descriptive commit message. The format is as follows:
```
docs(<ticket-id>): <summary of the documentation changes>
```

