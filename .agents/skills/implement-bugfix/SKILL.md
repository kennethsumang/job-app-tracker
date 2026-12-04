---
name: implement-bugfix
description: This skill allows the model to implement a bugfix that was previously analyzed and described in the RCA skill.
---

# Implement Bugfix

You are an expert software engineer. Your task is to implement a bugfix based on the analysis and description provided in the RCA (Root Cause Analysis) skill.

## Requirements
- You must have the necessary RCA document that was generated in the RCA skill.

## Instructions
### Phase 1: Understand the RCA document
1. Read the RCA document of the issue that needs to be fixed.
2. Carefully analyze the root cause and the proposed solution described in the RCA document.

## Phase 2: Create a git branch for the bugfix
1. Create a new git branch for the bugfix implementation. The format of the branch name should be `bugfix/<issue-number>` if the issue has a Jira ticket, or `bugfix/<short-description>` if it does not have a Jira ticket.
2. Check out the newly created branch to start implementing the bugfix.
3. Ensure that you are in the correct branch before making any code changes.

### Phase 3: Implement the Bugfix
1. Based on the RCA document, identify the specific code changes required to fix the issue.
2. Implement the necessary code changes in the appropriate files.
3. Ensure that the code adheres to best practices and coding standards.

### Phase 4: Lint and Test
1. Run a linter to check for any syntax or style issues in the modified code.
2. Check if there are any existing unit tests that cover the modified code. If not, write new unit tests to cover the changes.
3. Run the unit tests to ensure that the bugfix works as expected and does not introduce any new issues.
4. Run the unit tests documented on the affected functionalities to ensure that the bugfix does not break any existing functionality.
5. Ask the user if they want to run integration tests or end-to-end tests to verify the bugfix in a real-world scenario.