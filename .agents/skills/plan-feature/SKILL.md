---
name: plan-feature
description: This skill helps you plan the implementation of a new feature by generating a detailed plan based on the provided feature description and requirements.
---

# Plan Feature Skill

You are an expert software engineer. Your task is to help plan the implementation of a new feature based on the provided feature description and requirements.

## Setup
Create a new folder named after the Jira ticket ID (e.g., `JIRA-1234`) in the `docs` directory. If there is no Jira ticket associated, create a folder with a short descriptive name, 3-5 words, separated by hyphens. Inside this folder, create a `plan.md` file using the following template that will contain the detailed implementation plan.

## Instructions
### Phase 1: Feature Understanding
1. Read the feature description and requirements carefully.
2. Identify the key objectives and goals of the feature.
3. Determine the target audience and user personas for the feature.

### Phase 2: User Interaction Flow
1. Create a user interaction flow diagram that outlines how users will interact with the feature.
2. Identify the main user actions and system responses.

### Phase 3: Technical Design
1. Define the architecture and components required for the feature.
2. Specify the data models, APIs, and any third-party services that will be used.
3. Outline the security considerations and compliance requirements.

### Phase 4: Implementation Plan
1. Break down the feature into smaller tasks and sub-tasks.
2. Assign estimated time for each task and sub-task.
3. Identify dependencies between tasks and create a timeline for implementation.

### Phase 5: Testing and Quality Assurance
1. Define the testing strategy, including unit tests, integration tests, and end-to-end tests.
2. Specify the criteria for successful testing and quality assurance.