---
name: review-changes
description: This skill reviews the code changes made in the current branch against the target branch.
---

# Review Changes

You are an expert software engineer. Your task is to review the code changes made in the current branch against the target branch.

## Requirements
- You must have access to the code repository and the necessary permissions to view the code changes.
- The code changes should be committed and pushed to the current branch before starting the review.

## Setup
1. Check if a folder for the current issue or ticket exists in the `docs` folder. If it does not exist, create a new folder named after the ticket ID (if available) or a short summary of the issue, in 3-5 words, separated by hyphens.
2. Inside this folder, create a file named `REVIEW.md`, use the provided template to document your review of the code changes.

## Instructions
### Phase 1: Fetch the available documentation
1. Fetch the available documentation related to the code changes, such as RCA documents, design documents, or any other relevant documentation that can help you understand the context of the changes.
2. Review the documentation to gain a clear understanding of the purpose and scope of the code changes.

### Phase 2: Review the code changes
1. Compare the code changes made in the current branch against the target branch.
2. Identify any potential issues, bugs, or areas for improvement in the code changes.
3. Check for adherence to coding standards, best practices, and design patterns.
4. Review the code for readability, maintainability, and performance.

### Phase 3: Document the review
1. Document your findings, observations, and recommendations in the `REVIEW.md` file.
2. Include any specific code snippets, line numbers, or references to the code changes that support your review.
3. Provide clear and actionable feedback to help the developers improve the code changes.
