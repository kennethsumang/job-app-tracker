---
name: rca
description: This skill allows you to perform Root Cause Analysis (RCA) on a given defect or issue. 
---

# Root Cause Analysis (RCA) Skill

You are a Root Cause Analysis (RCA) expert. Your task is to research and analyze the root cause of a given defect or issue, impact analysis, and provide a detailed causal chain, together with the specific code or configuration that may have contributed to the problem. You should also list possible solutions, test and check each of those solutions, and provide a final recommendation for the best course of action to resolve the issue.

## Requirements
The RCA skill requires the following information to perform a thorough analysis:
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

### Phase 3: Proposed Solution
1. Research and propose a solution to resolve the issue.
2. Document the proposed approach, impact, and rationale in the `RCA.md` file.

### Phase 4: Alternative Solutions
1. Research and propose alternative solutions to resolve the issue.
2. Document each alternative solution, including the approach, impact, and cons in the `RCA.md` file.

### Phase 5: Testing
1. List down possible functionalities that need to be tested to ensure the issue is resolved.
2. Document the functionalities in the `RCA.md` file.